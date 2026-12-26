import { execute, query } from "./db";
import { getRevealAt } from "./time";
import { newId, newToken } from "./tokens";
import type { LetterTier, NormalizedDraft } from "./validation";

export interface LetterMetaRow {
  id: string;
  token: string;
  year: number;
  theme: string;
  tier: string;
  kind: string;
  sender_name: string;
  recipient_name: string;
  reveal_at: string;
  created_at: string;
  public_wish: string | null;
  public_author: string | null;
}

export interface LetterFullRow extends LetterMetaRow {
  message: string;
  ip_hash: string | null;
  payment_id: string | null;
}

export interface RecipientRow {
  id: number;
  letter_id: string;
  kind: string;
  email: string;
  status: string;
  error: string | null;
  created_at: string;
}

export interface WishRow {
  id: string;
  year: number;
  text: string;
  author: string | null;
  created_at: string;
}

export interface OrderRow {
  id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount: number;
  status: string;
  draft: string;
  letter_id: string | null;
  ip_hash: string | null;
  created_at: string;
  paid_at: string | null;
}

const LETTER_META_COLS =
  "id, token, year, theme, tier, kind, sender_name, recipient_name, reveal_at, created_at, public_wish, public_author";

export async function createLetterFromDraft(
  draft: NormalizedDraft,
  opts: {
    tier: LetterTier;
    year: number;
    ipHash: string | null;
    paymentId: string | null;
    id?: string;
    token?: string;
    createdAt?: Date;
  },
): Promise<LetterMetaRow> {
  const now = opts.createdAt ?? new Date();
  const createdAt = now.toISOString();
  const revealAt = getRevealAt(opts.year).toISOString();
  const id = opts.id ?? newId("l_");
  const token = opts.token ?? newToken(18);
  const publicWish = draft.publicWish || null;
  const publicAuthor = publicWish && draft.publicName ? draft.senderName : null;

  await execute(
    `INSERT INTO letters
      (id, token, year, theme, tier, kind, sender_name, recipient_name, message, public_wish, public_author, ip_hash, payment_id, reveal_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      token,
      opts.year,
      draft.theme,
      opts.tier,
      draft.kind,
      draft.senderName,
      draft.recipientName,
      draft.message,
      publicWish,
      publicAuthor,
      opts.ipHash,
      opts.paymentId,
      revealAt,
      createdAt,
    ],
  );

  if (publicWish) {
    try {
      await insertWish({
        year: opts.year,
        text: publicWish,
        author: publicAuthor,
        ipHash: opts.ipHash,
      });
    } catch (err) {
      console.error("[store] failed to mirror public wish from letter", err);
    }
  }

  return {
    id,
    token,
    year: opts.year,
    theme: draft.theme,
    tier: opts.tier,
    kind: draft.kind,
    sender_name: draft.senderName,
    recipient_name: draft.recipientName,
    reveal_at: revealAt,
    created_at: createdAt,
    public_wish: publicWish,
    public_author: publicAuthor,
  };
}

export async function getLetterMetaByToken(token: string): Promise<LetterMetaRow | null> {
  if (!token) return null;
  const rows = await query<LetterMetaRow>(
    `SELECT ${LETTER_META_COLS} FROM letters WHERE token = ? LIMIT 1`,
    [token],
  );
  return rows[0] ?? null;
}

export async function getLetterFullByToken(token: string): Promise<LetterFullRow | null> {
  if (!token) return null;
  const rows = await query<LetterFullRow>(`SELECT * FROM letters WHERE token = ? LIMIT 1`, [token]);
  return rows[0] ?? null;
}

export async function getLetterMetaById(id: string): Promise<LetterMetaRow | null> {
  const rows = await query<LetterMetaRow>(
    `SELECT ${LETTER_META_COLS} FROM letters WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function listRecipients(letterId: string): Promise<RecipientRow[]> {
  return query<RecipientRow>(`SELECT * FROM recipients WHERE letter_id = ? ORDER BY id ASC`, [
    letterId,
  ]);
}

export async function insertRecipient(input: {
  letterId: string;
  kind: "recipient" | "confirmation" | "reminder";
  email: string;
  status: "sent" | "failed" | "skipped";
  error?: string | null;
}): Promise<void> {
  await execute(
    `INSERT INTO recipients (letter_id, kind, email, status, error, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.letterId,
      input.kind,
      input.email,
      input.status,
      input.error ? input.error.slice(0, 300) : null,
      new Date().toISOString(),
    ],
  );
}

export async function countLettersForYear(year: number): Promise<number> {
  const rows = await query<{ n: number | bigint }>(`SELECT COUNT(*) AS n FROM letters WHERE year = ?`, [
    year,
  ]);
  return Number(rows[0]?.n ?? 0);
}

export async function countLettersByIpSince(ipHash: string, sinceIso: string): Promise<number> {
  const rows = await query<{ n: number | bigint }>(
    `SELECT COUNT(*) AS n FROM letters WHERE ip_hash = ? AND created_at > ?`,
    [ipHash, sinceIso],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function countOrdersByIpSince(ipHash: string, sinceIso: string): Promise<number> {
  const rows = await query<{ n: number | bigint }>(
    `SELECT COUNT(*) AS n FROM orders WHERE ip_hash = ? AND created_at > ?`,
    [ipHash, sinceIso],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function countWishesForYear(year: number): Promise<number> {
  const rows = await query<{ n: number | bigint }>(`SELECT COUNT(*) AS n FROM wishes WHERE year = ?`, [
    year,
  ]);
  return Number(rows[0]?.n ?? 0);
}

export async function countWishesByIpSince(ipHash: string, sinceIso: string): Promise<number> {
  const rows = await query<{ n: number | bigint }>(
    `SELECT COUNT(*) AS n FROM wishes WHERE ip_hash = ? AND created_at > ?`,
    [ipHash, sinceIso],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function listWishes(opts: {
  year: number;
  limit: number;
  offset: number;
}): Promise<{ wishes: WishRow[]; total: number }> {
  const wishes = await query<WishRow>(
    `SELECT id, year, text, author, created_at FROM wishes
     WHERE year = ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [opts.year, opts.limit, opts.offset],
  );
  const total = await countWishesForYear(opts.year);
  return { wishes, total };
}

export async function insertWish(input: {
  year: number;
  text: string;
  author: string | null;
  ipHash: string | null;
}): Promise<WishRow> {
  const id = newId("w_");
  const createdAt = new Date().toISOString();
  await execute(
    `INSERT INTO wishes (id, year, text, author, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [id, input.year, input.text, input.author, input.ipHash, createdAt],
  );
  return { id, year: input.year, text: input.text, author: input.author, created_at: createdAt };
}

export async function createOrder(input: {
  id: string;
  razorpayOrderId: string;
  amount: number;
  draft: NormalizedDraft;
  ipHash: string | null;
}): Promise<OrderRow> {
  const createdAt = new Date().toISOString();
  await execute(
    `INSERT INTO orders (id, razorpay_order_id, amount, status, draft, ip_hash, created_at)
     VALUES (?, ?, ?, 'created', ?, ?, ?)`,
    [input.id, input.razorpayOrderId, input.amount, JSON.stringify(input.draft), input.ipHash, createdAt],
  );
  return {
    id: input.id,
    razorpay_order_id: input.razorpayOrderId,
    razorpay_payment_id: null,
    amount: input.amount,
    status: "created",
    draft: JSON.stringify(input.draft),
    letter_id: null,
    ip_hash: input.ipHash,
    created_at: createdAt,
    paid_at: null,
  };
}

export async function getOrderById(id: string): Promise<OrderRow | null> {
  const rows = await query<OrderRow>(`SELECT * FROM orders WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function getOrderByRazorpayOrderId(razorpayOrderId: string): Promise<OrderRow | null> {
  const rows = await query<OrderRow>(
    `SELECT * FROM orders WHERE razorpay_order_id = ? LIMIT 1`,
    [razorpayOrderId],
  );
  return rows[0] ?? null;
}

export async function markOrderPaid(orderId: string, paymentId: string): Promise<void> {
  await execute(
    `UPDATE orders SET status = 'paid', razorpay_payment_id = ?, paid_at = ? WHERE id = ?`,
    [paymentId, new Date().toISOString(), orderId],
  );
}

export async function setOrderLetter(orderId: string, letterId: string): Promise<void> {
  await execute(`UPDATE orders SET letter_id = ? WHERE id = ?`, [letterId, orderId]);
}
