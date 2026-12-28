import { createHmac, timingSafeEqual } from "node:crypto";
import { UNLOCK_TTL_DAYS } from "./config";

/**
 * Share-to-unlock tokens.
 *
 * Dear 2027 is free. The Midnight envelope works for everyone right away; the
 * four designer envelopes, 2,500 characters and up to 5 email recipients are
 * unlocked by sharing the site with a friend. Sharing is honor-based — we never
 * track who you send it to — so the server simply issues a short-lived signed
 * token when the browser says a share happened, and checks it before sealing
 * an unlocked letter.
 *
 * Token format: `u1.<expiry unix seconds>.<base64url HMAC-SHA256>`
 */

const VERSION = "u1";

function unlockSecret(): string {
  return (
    process.env.UNLOCK_SECRET ||
    process.env.IP_HASH_SALT ||
    "dear-2027-local-unlock-secret"
  );
}

function sign(payload: string): string {
  return createHmac("sha256", unlockSecret()).update(payload).digest("base64url");
}

export interface UnlockToken {
  token: string;
  expiresAt: string;
}

export function issueUnlockToken(now: Date = new Date()): UnlockToken {
  const expiresAtSeconds =
    Math.floor(now.getTime() / 1000) + UNLOCK_TTL_DAYS * 24 * 60 * 60;
  const payload = `${VERSION}.${expiresAtSeconds}`;
  return {
    token: `${payload}.${sign(payload)}`,
    expiresAt: new Date(expiresAtSeconds * 1000).toISOString(),
  };
}

export function verifyUnlockToken(token: unknown, now: Date = new Date()): boolean {
  if (typeof token !== "string" || token.length === 0 || token.length > 200) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [version, expRaw, signature] = parts;
  if (version !== VERSION || !/^\d{9,12}$/.test(expRaw)) return false;
  const expiresAtSeconds = Number(expRaw);
  if (expiresAtSeconds * 1000 < now.getTime()) return false;

  const expected = sign(`${version}.${expRaw}`);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
