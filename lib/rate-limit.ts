import { countLettersByIpSince, countOrdersByIpSince, countWishesByIpSince } from "./store";

const HOUR_MS = 60 * 60 * 1000;

const LIMITS: Record<"letter" | "order" | "wish", number> = {
  letter: 40,
  order: 40,
  wish: 20,
};

/** Lightweight DB-backed hourly rate limit keyed by hashed IP. */
export async function checkRateLimit(
  kind: "letter" | "order" | "wish",
  ipHash: string,
): Promise<{ ok: boolean }> {
  const since = new Date(Date.now() - HOUR_MS).toISOString();
  const count =
    kind === "letter"
      ? await countLettersByIpSince(ipHash, since)
      : kind === "order"
        ? await countOrdersByIpSince(ipHash, since)
        : await countWishesByIpSince(ipHash, since);
  return { ok: count < LIMITS[kind] };
}
