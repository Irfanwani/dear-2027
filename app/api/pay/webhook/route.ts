import { createLetterFromOrder } from "@/lib/fulfillment";
import {
  isRazorpayWebhookConfigured,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";
import { getOrderByRazorpayOrderId, markOrderPaid } from "@/lib/store";

/**
 * Razorpay webhook — the safety net behind the browser checkout flow.
 *
 * If the buyer pays but closes the tab before the client-side claim reaches
 * /api/letters, Razorpay still calls this endpoint and we create the Premium
 * letter here (idempotent: the same deterministic letter id is used, so if the
 * client claim also runs only one letter is ever created).
 *
 * Setup: Razorpay Dashboard → Account & Settings → Webhooks → add
 *   https://dear2027.irfanwani.dev/api/pay/webhook
 * with events `payment.captured` and `order.paid`, then set RAZORPAY_WEBHOOK_SECRET.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function ok(extra: Record<string, unknown> = {}): Response {
  return Response.json({ ok: true, ...extra }, { status: 200 });
}

function ignored(reason: string): Response {
  return Response.json({ ok: true, ignored: reason }, { status: 200 });
}

interface WebhookPayment {
  id?: unknown;
  order_id?: unknown;
  amount?: unknown;
  currency?: unknown;
  status?: unknown;
  email?: unknown;
}

export async function POST(req: Request): Promise<Response> {
  if (!isRazorpayWebhookConfigured()) {
    return Response.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    console.warn("[pay/webhook] invalid signature");
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: unknown;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  const body = (event && typeof event === "object" ? event : {}) as {
    event?: unknown;
    payload?: { payment?: { entity?: WebhookPayment } };
  };
  const eventName = typeof body.event === "string" ? body.event : "";

  // We only fulfil on captured/authorised payments; every other event is acknowledged.
  if (!["payment.captured", "payment.authorized", "order.paid"].includes(eventName)) {
    return ignored(`event ${eventName || "unknown"}`);
  }

  const payment = body.payload?.payment?.entity;
  if (!payment || typeof payment !== "object") return ignored("no payment entity");

  const paymentId = typeof payment.id === "string" ? payment.id : "";
  const rzpOrderId = typeof payment.order_id === "string" ? payment.order_id : "";
  const currency = typeof payment.currency === "string" ? payment.currency : "";
  const status = typeof payment.status === "string" ? payment.status : "";
  const amount = Number(payment.amount);
  const payerEmail = typeof payment.email === "string" ? payment.email : null;

  if (!paymentId || !rzpOrderId) return ignored("missing payment or order id");
  if (!["captured", "authorized"].includes(status)) return ignored(`payment status ${status}`);

  try {
    const order = await getOrderByRazorpayOrderId(rzpOrderId);
    if (!order) {
      console.warn("[pay/webhook] unknown order", rzpOrderId, eventName);
      return ignored("unknown order");
    }
    if (order.razorpay_order_id.startsWith("order_demo_")) return ignored("demo order");

    if (currency !== "INR" || amount !== Number(order.amount)) {
      console.error(
        "[pay/webhook] amount/currency mismatch",
        rzpOrderId,
        { currency, amount, expected: order.amount },
      );
      return ignored("amount mismatch");
    }

    if (order.status !== "paid" || order.razorpay_payment_id !== paymentId) {
      await markOrderPaid(order.id, paymentId);
      order.status = "paid";
      order.razorpay_payment_id = paymentId;
    }

    const letter = await createLetterFromOrder(order, { fallbackEmail: payerEmail });
    return ok({ letterId: letter.id, event: eventName });
  } catch (err) {
    // 500 makes Razorpay retry the webhook later.
    console.error("[pay/webhook] fulfilment failed", rzpOrderId, err);
    return Response.json({ error: "Fulfilment failed" }, { status: 500 });
  }
}
