import { LIMITS } from "@/lib/config";
import { getIpHash } from "@/lib/ip";
import { checkRateLimit } from "@/lib/rate-limit";
import { insertWish, listWishes } from "@/lib/store";
import { getTargetYear } from "@/lib/time";
import { validateWishInput } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(error: string, status = 400): Response {
  return Response.json({ error }, { status });
}

export async function GET(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    const offset = Math.max(0, Math.min(5000, Number.parseInt(url.searchParams.get("offset") || "0", 10) || 0));
    const limit = Math.max(
      1,
      Math.min(30, Number.parseInt(url.searchParams.get("limit") || String(LIMITS.wallPageSize), 10) || LIMITS.wallPageSize),
    );
    const year = getTargetYear();
    const { wishes, total } = await listWishes({ year, limit, offset });
    return Response.json({ wishes, total, hasMore: offset + wishes.length < total });
  } catch (err) {
    console.error("[api/wishes GET] error", err);
    return fail("Couldn't load the wall right now.", 500);
  }
}

export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.");
  }

  try {
    const check = validateWishInput(body);
    if (!check.ok) return fail(check.error, 400);
    if (check.website) return fail("Something went wrong. Please try again.", 400);

    const ipHash = getIpHash(req);
    const rate = await checkRateLimit("wish", ipHash);
    if (!rate.ok) return fail("You've added plenty of wishes — try again in an hour.", 429);

    const year = getTargetYear();
    const wish = await insertWish({
      year,
      text: check.text,
      author: check.author,
      ipHash,
    });
    return Response.json({ wish }, { status: 201 });
  } catch (err) {
    console.error("[api/wishes POST] error", err);
    return fail("Couldn't pin your wish right now. Please try again.", 500);
  }
}
