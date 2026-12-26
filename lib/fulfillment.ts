import { deliverLetterEmails } from "./email";
import { getSiteUrl } from "./site";
import {
  createLetterFromDraft,
  getLetterMetaById,
  setOrderLetter,
  type LetterMetaRow,
  type OrderRow,
} from "./store";
import { getTargetYear } from "./time";
import { validateDraft } from "./validation";

/**
 * Turn a paid order into a sealed premium letter, exactly once.
 * Safe to call again with the same order (idempotent via deterministic id).
 */
export async function createLetterFromOrder(
  order: OrderRow,
  opts: { fallbackEmail?: string | null } = {},
): Promise<LetterMetaRow> {
  const letterId = `ord_${order.id}`;
  const existing = await getLetterMetaById(letterId);
  if (existing) {
    if (order.letter_id !== existing.id) await setOrderLetter(order.id, existing.id);
    return existing;
  }

  let parsedDraft: unknown;
  try {
    parsedDraft = JSON.parse(order.draft);
  } catch {
    throw new Error("Stored draft is unreadable");
  }
  const check = validateDraft(parsedDraft);
  if (!check.ok) throw new Error(`Stored draft is invalid: ${check.error}`);

  const year = getTargetYear(new Date(order.created_at));
  let letter: LetterMetaRow;
  try {
    letter = await createLetterFromDraft(check.draft, {
      tier: "premium",
      year,
      ipHash: order.ip_hash,
      paymentId: order.razorpay_payment_id,
      id: letterId,
    });
  } catch (err) {
    const raced = await getLetterMetaById(letterId);
    if (raced) {
      if (order.letter_id !== raced.id) await setOrderLetter(order.id, raced.id);
      return raced;
    }
    throw err;
  }

  await setOrderLetter(order.id, letter.id);

  try {
    await deliverLetterEmails({
      letter,
      emails: check.draft.emails,
      siteUrl: getSiteUrl(),
      fallbackEmail: opts.fallbackEmail ?? null,
    });
  } catch (err) {
    console.error("[fulfillment] email delivery failed", err);
  }

  return letter;
}
