import { getIpHash } from "@/lib/ip";
import { countVisitors, recordVisitor } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(error: string, status = 400): Response {
  return Response.json({ error }, { status });
}

/** Total unique visitors so far. */
export async function GET(): Promise<Response> {
  try {
    const count = await countVisitors();
    return Response.json({ count });
  } catch (err) {
    console.error("[api/visitors GET] error", err);
    return fail("Couldn't load the visitor count right now.", 500);
  }
}

/**
 * Count this visitor once. We only store a salted hash of the IP address — no
 * raw IPs, no cookies, no cross-site tracking — so repeat visits don't inflate
 * the total.
 */
export async function POST(req: Request): Promise<Response> {
  try {
    const count = await recordVisitor(getIpHash(req));
    return Response.json({ count });
  } catch (err) {
    console.error("[api/visitors POST] error", err);
    return fail("Couldn't load the visitor count right now.", 500);
  }
}
