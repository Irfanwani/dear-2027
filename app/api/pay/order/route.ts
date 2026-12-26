import { PREMIUM_PRICE_PAISE } from "@/lib/config";
import { getIpHash } from "@/lib/ip";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createRazorpayOrder,
  isDemoPaymentsEnabled,
  isRazorpayConfigured,
} from "@/lib/razorpay";
import { createOrder } from "@/lib/store";
import { newId } from "@/lib/tokens";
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

  try {
    const check = validateDraft(body);
    if (!check.ok) return fail(check.error, 400);
    const draft = check.draft;
    if (draft.website) return fail("Something went wrong. Please try again.", 400);
    if (!draftRequiresPremium(draft)) {
      return fail("This letter doesn't need Premium — you can seal it for free.", 400);
    }

    const ipHash = getIpHash(req);
    const rate = await checkRateLimit("order", ipHash);
    if (!rate.ok) {
      return fail("Too many checkout attempts. Please try again in an hour.", 429);
    }

    const orderId = newId("o_");
    const amount = PREMIUM_PRICE_PAISE;

    if (isDemoPaymentsEnabled()) {
      const demoRzpId = `order_demo_${orderId}`;
      await createOrder({ id: orderId, razorpayOrderId: demoRzpId, amount, draft, ipHash });
      return Response.json({
        orderId,
        razorpayOrderId: demoRzpId,
        amount,
        currency: "INR",
        demo: true,
      });
    }

    if (!isRazorpayConfigured()) {
      return fail(
        "Premium checkout isn't live yet. Pick the free Midnight envelope to seal your letter for free.",
        503,
        { code: "PAYMENTS_NOT_CONFIGURED" },
      );
    }

    const rzpOrder = await createRazorpayOrder({
      amount,
      receipt: `d27_${orderId}`.slice(0, 40),
      notes: { orderId, product: "premium_letter" },
    });

    await createOrder({
      id: orderId,
      razorpayOrderId: rzpOrder.id,
      amount,
      draft,
      ipHash,
    });

    return Response.json({
      orderId,
      razorpayOrderId: rzpOrder.id,
      keyId: process.env.RAZORPAY_KEY_ID,
      amount,
      currency: "INR",
      demo: false,
    });
  } catch (err) {
    console.error("[api/pay/order] error", err);
    return fail("We couldn't start checkout. Please try again in a moment.", 500);
  }
}
