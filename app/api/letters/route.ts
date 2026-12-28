import { deliverLetterEmails } from "@/lib/email";
import { getIpHash } from "@/lib/ip";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSiteUrl } from "@/lib/site";
import { createLetterFromDraft } from "@/lib/store";
import { getTargetYear } from "@/lib/time";
import { verifyUnlockToken } from "@/lib/unlock";
import { draftRequiresUnlock, validateDraft } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(error: string, status = 400, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error, ...extra }, { status });
}

export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.");
  }

  const record = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  try {
    const check = validateDraft(body);
    if (!check.ok) return fail(check.error, 400);
    const draft = check.draft;
    if (draft.website) return fail("Something went wrong. Please try again.", 400);

    const requiresUnlock = draftRequiresUnlock(draft);
    if (requiresUnlock && !verifyUnlockToken(record.unlockToken)) {
      return fail(
        "That envelope is unlocked by sharing Dear 2027 with a friend — it's free. Or switch back to the Midnight envelope.",
        403,
        { code: "UNLOCK_REQUIRED" },
      );
    }

    const ipHash = getIpHash(req);
    const rate = await checkRateLimit("letter", ipHash);
    if (!rate.ok) {
      return fail("You've sealed a lot of letters from this connection. Please try again in an hour.", 429);
    }

    const year = getTargetYear();
    const letter = await createLetterFromDraft(draft, {
      tier: requiresUnlock ? "unlocked" : "free",
      year,
      ipHash,
    });

    try {
      await deliverLetterEmails({ letter, emails: draft.emails, siteUrl: getSiteUrl() });
    } catch (err) {
      console.error("[api/letters] email delivery failed", err);
    }

    return Response.json({ token: letter.token }, { status: 201 });
  } catch (err) {
    console.error("[api/letters] unexpected error", err);
    return fail("Something went wrong while sealing your letter. Please try again.", 500);
  }
}
