import { deliverLetterEmails } from "@/lib/email";
import { createLetterFromOrder } from "@/lib/fulfillment";
import { getIpHash } from "@/lib/ip";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  fetchRazorpayPayment,
  isDemoPaymentsEnabled,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "@/lib/razorpay";
import { getSiteUrl } from "@/lib/site";
import {
  createLetterFromDraft,
  getLetterMetaById,
  getOrderById,
  markOrderPaid,
} from "@/lib/store";
import { getTargetYear } from "@/lib/time";
import { draftRequiresPremium, validateDraft } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(error: string, status = 400, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error, ...extra }, { status });
}

export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.");
  }

  const record = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  try {
    // Premium claim: a Razorpay order id is present instead of a raw draft.
    if (typeof record.orderId === "string" && record.orderId.length > 0) {
      return await claimPremiumOrder(record);
    }

    // Free letter creation.
    const check = validateDraft(body);
    if (!check.ok) return fail(check.error, 400);
    const draft = check.draft;
    if (draft.website) return fail("Something went wrong. Please try again.", 400);
    if (draftRequiresPremium(draft)) {
      return fail(
        "This letter uses Premium touches. Complete the ₹49 payment to seal it, or switch to the free Midnight envelope.",
        402,
        { code: "PREMIUM_REQUIRED" },
      );
    }

    const ipHash = getIpHash(req);
    const rate = await checkRateLimit("letter", ipHash);
    if (!rate.ok) {
      return fail("You've sealed a lot of letters from this connection. Please try again in an hour.", 429);
    }

    const year = getTargetYear();
    const letter = await createLetterFromDraft(draft, {
      tier: "free",
      year,
      ipHash,
      paymentId: null,
    });

    try {
      await deliverLetterEmails({ letter, emails: draft.emails, siteUrl: getSiteUrl() });
    } catch (err) {
      console.error("[api/letters] email delivery failed", err);
    }

    return Response.json({ token: letter.token }, { status: 201 });
  } catch (err) {
    console.error("[api/letters] unexpected error", err);
    return fail("Something went wrong while sealing your letter. Please try again.", 500);
  }
}

async function claimPremiumOrder(body: Record<string, unknown>): Promise<Response> {
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  if (!/^o_[a-f0-9]{16}$/.test(orderId)) {
    return fail("We couldn't find that order. Please start checkout again.", 404);
  }

  const order = await getOrderById(orderId);
  if (!order) return fail("We couldn't find that order. Please start checkout again.", 404);

  // Already fulfilled — return the same letter (idempotent retries).
  if (order.letter_id) {
    const existing = await getLetterMetaById(order.letter_id);
    if (existing) return Response.json({ token: existing.token }, { status: 200 });
  }

  const demoOrder = order.razorpay_order_id.startsWith("order_demo_");
  if (demoOrder) {
    if (!isDemoPaymentsEnabled()) {
      return fail(
        "Online payments aren't live yet. Pick the free Midnight envelope to seal your letter for free.",
        503,
        { code: "PAYMENTS_NOT_CONFIGURED" },
      );
    }
    if (order.status !== "paid") {
      const demoPaymentId = `pay_demo_${order.id}`;
      await markOrderPaid(order.id, demoPaymentId);
      order.status = "paid";
      order.razorpay_payment_id = demoPaymentId;
    }
    const letter = await createLetterFromOrder(order);
    return Response.json({ token: letter.token }, { status: 201 });
  }

  if (!isRazorpayConfigured()) {
    return fail(
      "Online payments aren't live yet. Pick the free Midnight envelope to seal your letter for free.",
      503,
      { code: "PAYMENTS_NOT_CONFIGURED" },
    );
  }

  let fallbackEmail: string | null = null;
  if (order.status !== "paid") {
    const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
    const rzpOrderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id : "";
    const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";

    if (!paymentId || !rzpOrderId || !signature) {
      return fail("Payment details are missing. Please try again.", 400);
    }
    if (rzpOrderId !== order.razorpay_order_id) {
      return fail("That payment doesn't match this order. Please start checkout again.", 400);
    }
    if (!verifyRazorpaySignature({ orderId: rzpOrderId, paymentId, signature })) {
      return fail("We couldn't verify that payment. If money was deducted, please contact us.", 400);
    }

    let payment = null;
    try {
      payment = await fetchRazorpayPayment(paymentId);
    } catch (err) {
      console.error("[api/letters] razorpay payment fetch error", err);
    }

    if (
      !payment ||
      payment.order_id !== order.razorpay_order_id ||
      Number(payment.amount) !== Number(order.amount) ||
      payment.currency !== "INR" ||
      !["captured", "authorized"].includes(payment.status)
    ) {
      return fail(
        "We couldn't confirm that payment yet. If money was deducted, please try again in a moment.",
        400,
      );
    }

    await markOrderPaid(order.id, paymentId);
    order.status = "paid";
    order.razorpay_payment_id = paymentId;
    fallbackEmail = payment.email ?? null;
  }

  const letter = await createLetterFromOrder(order, { fallbackEmail });
  return Response.json({ token: letter.token }, { status: 201 });
}
