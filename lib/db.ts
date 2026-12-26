import { createClient, type Client, type InValue, type ResultSet } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

const globalStore = globalThis as unknown as {
  __dear2027Client?: Client;
  __dear2027Schema?: Promise<void>;
};

function localDbUrl(): string {
  const dir = path.join(process.cwd(), ".data");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return `file:${path.join(dir, "dear2027.db")}`;
}

function getClient(): Client {
  if (!globalStore.__dear2027Client) {
    const remoteUrl = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
    const onVercel = Boolean(process.env.VERCEL);
    if (onVercel && !remoteUrl) {
      throw new Error(
        "Database is not configured. Connect Turso to this Vercel project and set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.",
      );
    }
    const url = remoteUrl || localDbUrl();
    globalStore.__dear2027Client = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });
  }
  return globalStore.__dear2027Client;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS letters (
    id TEXT PRIMARY KEY,
    token TEXT NOT NULL UNIQUE,
    year INTEGER NOT NULL,
    theme TEXT NOT NULL,
    tier TEXT NOT NULL,
    kind TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    recipient_name TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    public_wish TEXT,
    public_author TEXT,
    ip_hash TEXT,
    payment_id TEXT,
    reveal_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_letters_year ON letters(year)`,
  `CREATE INDEX IF NOT EXISTS idx_letters_ip ON letters(ip_hash, created_at)`,
  `CREATE TABLE IF NOT EXISTS recipients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    letter_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    email TEXT NOT NULL,
    status TEXT NOT NULL,
    error TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_recipients_letter ON recipients(letter_id)`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    razorpay_order_id TEXT NOT NULL UNIQUE,
    razorpay_payment_id TEXT,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'created',
    draft TEXT NOT NULL,
    letter_id TEXT,
    ip_hash TEXT,
    created_at TEXT NOT NULL,
    paid_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_ip ON orders(ip_hash, created_at)`,
  `CREATE TABLE IF NOT EXISTS wishes (
    id TEXT PRIMARY KEY,
    year INTEGER NOT NULL,
    text TEXT NOT NULL,
    author TEXT,
    ip_hash TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_wishes_year_created ON wishes(year, created_at)`,
];

async function ensureSchema(): Promise<void> {
  if (!globalStore.__dear2027Schema) {
    globalStore.__dear2027Schema = (async () => {
      const client = getClient();
      for (const sql of SCHEMA) {
        await client.execute(sql);
      }
    })().catch((err) => {
      globalStore.__dear2027Schema = undefined;
      throw err;
    });
  }
  await globalStore.__dear2027Schema;
}

function rowsToObjects<T>(rs: ResultSet): T[] {
  const cols = rs.columns;
  return rs.rows.map((row) => {
    const obj: Record<string, unknown> = {};
    const named = row as unknown as Record<string, unknown>;
    const indexed = row as unknown as ArrayLike<unknown>;
    for (let i = 0; i < cols.length; i++) {
      const col = cols[i];
      obj[col] = named[col] !== undefined ? named[col] : indexed[i];
    }
    return obj as T;
  });
}

export async function query<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  await ensureSchema();
  const rs = await getClient().execute({ sql, args });
  return rowsToObjects<T>(rs);
}

export async function execute(
  sql: string,
  args: InValue[] = [],
): Promise<{ rowsAffected: number }> {
  await ensureSchema();
  const rs = await getClient().execute({ sql, args });
  return { rowsAffected: Number(rs.rowsAffected ?? 0) };
}
