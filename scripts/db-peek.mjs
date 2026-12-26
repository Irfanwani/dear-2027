#!/usr/bin/env node
/**
 * Quick local database inspector.
 *
 *   npm run db:studio            → counts + latest rows
 *   npm run db:studio letters    → all letters (tokens included)
 *   npm run db:studio wishes     → all wishes
 *   npm run db:studio orders     → all orders
 *   npm run db:studio unlock <token>   → move a letter's reveal_at into the past (local testing)
 *   npm run db:studio relock <token>   → reset reveal_at to its proper midnight
 */
import { createClient } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
let client;
if (url) {
  client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN || undefined });
} else {
  const dir = path.join(process.cwd(), ".data");
  fs.mkdirSync(dir, { recursive: true });
  client = createClient({ url: `file:${path.join(dir, "dear2027.db")}` });
}

const IST_OFFSET_MS = 330 * 60 * 1000;
function revealAtFor(year) {
  return new Date(Date.UTC(year, 0, 1, 0, 0, 0) - IST_OFFSET_MS).toISOString();
}

async function all(sql, args = []) {
  const rs = await client.execute({ sql, args });
  return rs.rows.map((row) => {
    const obj = {};
    for (const col of rs.columns) obj[col] = row[col];
    return obj;
  });
}

const [, , command = "summary", arg] = process.argv;

async function main() {
  if (command === "unlock") {
    if (!arg) throw new Error("Pass a token: npm run db:studio unlock <token>");
    const rows = await all("SELECT id, year, token, reveal_at FROM letters WHERE token = ?", [arg]);
    if (!rows[0]) throw new Error("No letter with that token");
    const past = new Date(Date.now() - 60_000).toISOString();
    await client.execute({ sql: "UPDATE letters SET reveal_at = ? WHERE token = ?", args: [past, arg] });
    console.log(`Unlocked letter ${rows[0].id} (token ${arg}) → reveal_at = ${past}`);
    return;
  }

  if (command === "relock") {
    if (!arg) throw new Error("Pass a token: npm run db:studio relock <token>");
    const rows = await all("SELECT id, year, token FROM letters WHERE token = ?", [arg]);
    if (!rows[0]) throw new Error("No letter with that token");
    const reveal = revealAtFor(Number(rows[0].year));
    await client.execute({ sql: "UPDATE letters SET reveal_at = ? WHERE token = ?", args: [reveal, arg] });
    console.log(`Relocked letter ${rows[0].id} → reveal_at = ${reveal}`);
    return;
  }

  if (command === "letters") {
    const rows = await all(
      "SELECT id, token, year, tier, kind, theme, sender_name, recipient_name, length(message) AS chars, reveal_at, payment_id, created_at FROM letters ORDER BY created_at DESC",
    );
    console.table(rows);
    return;
  }

  if (command === "wishes") {
    const rows = await all("SELECT id, year, text, author, created_at FROM wishes ORDER BY created_at DESC");
    console.table(rows);
    return;
  }

  if (command === "orders") {
    const rows = await all(
      "SELECT id, razorpay_order_id, razorpay_payment_id, amount, status, letter_id, created_at, paid_at FROM orders ORDER BY created_at DESC",
    );
    console.table(rows);
    return;
  }

  if (command === "recipients") {
    const rows = await all("SELECT id, letter_id, kind, email, status, error, created_at FROM recipients ORDER BY id DESC");
    console.table(rows);
    return;
  }

  // summary
  const [counts] = await all(
    "SELECT (SELECT COUNT(*) FROM letters) AS letters, (SELECT COUNT(*) FROM wishes) AS wishes, (SELECT COUNT(*) FROM orders) AS orders, (SELECT COUNT(*) FROM recipients) AS recipients",
  );
  console.log("Counts:", counts);
  console.log("\nLatest letters:");
  console.table(
    await all(
      "SELECT token, year, tier, kind, theme, sender_name, recipient_name, length(message) AS chars, reveal_at, created_at FROM letters ORDER BY created_at DESC LIMIT 10",
    ),
  );
  console.log("\nLatest wishes:");
  console.table(await all("SELECT text, author, created_at FROM wishes ORDER BY created_at DESC LIMIT 10"));
  console.log("\nLatest orders:");
  console.table(
    await all("SELECT id, razorpay_order_id, razorpay_payment_id, amount, status, letter_id, created_at FROM orders ORDER BY created_at DESC LIMIT 10"),
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
