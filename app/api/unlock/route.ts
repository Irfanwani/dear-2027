import { issueUnlockToken } from "@/lib/unlock";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(error: string, status = 400): Response {
  return Response.json({ error }, { status });
}

/**
 * Share-to-unlock.
 *
 * Dear 2027 is free. Sharing the site with a friend unlocks the four designer
 * envelopes, 2,500 characters and up to 5 recipient emails for 30 days on this
 * device. Sharing is honor-based: the browser reports that a share happened
 * (the `via` hint is only logged, never tied to a person) and we issue a signed
 * token. Nothing about who you shared it with leaves your device.
 */
export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const record = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const via = typeof record.via === "string" ? record.via.slice(0, 24) : "unknown";
  if (!["whatsapp", "copy", "share"].includes(via)) {
    return fail("Choose how you'd like to share Dear 2027 first.");
  }

  try {
    const issued = issueUnlockToken();
    return Response.json(issued, { status: 201 });
  } catch (err) {
    console.error("[api/unlock] error", err);
    return fail("Couldn't unlock right now. Please try again.", 500);
  }
}
