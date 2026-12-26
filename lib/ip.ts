import { createHash } from "node:crypto";

export function getClientIp(req: Request): string {
  const headers = req.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    headers.get("x-real-ip")?.trim() ||
    headers.get("cf-connecting-ip")?.trim() ||
    "0.0.0.0"
  );
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || "dear-2027-local-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export function getIpHash(req: Request): string {
  return hashIp(getClientIp(req));
}
