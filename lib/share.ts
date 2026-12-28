/** Client-safe share copy. Every outgoing message points people to the site — never a private letter. */

function trimBase(siteUrl: string): string {
  return siteUrl.replace(/\/+$/, "");
}

export function buildLetterUrl(token: string, siteUrl: string): string {
  return `${trimBase(siteUrl)}/l/${token}`;
}

/** "I sealed a letter to 2027" invite used for self letters (never leaks the private link). */
export function sealedSelfShareText(year: number, siteUrl: string): string {
  return `I just sealed a letter to ${year} ✨ It stays locked until midnight on Jan 1. Write yours before the year turns: ${trimBase(siteUrl)}`;
}

/** Sent to a recipient: their private sealed-letter link. */
export function recipientShareText(input: {
  senderName: string;
  year: number;
  token: string;
  siteUrl: string;
}): string {
  const url = buildLetterUrl(input.token, input.siteUrl);
  return `${input.senderName} sealed a letter for you that opens at midnight on Jan 1, ${input.year} ✨ Peek at the sealed envelope: ${url}`;
}

/** General invite to write a letter — used on reveal pages and the wall. */
export function inviteShareText(year: number, siteUrl: string): string {
  return `I wrote a letter to ${year} that stayed sealed until midnight. You should write one too — it's free and takes two minutes: ${trimBase(siteUrl)}`;
}

/** Invite to the public Wall of Hopes. */
export function wallInviteText(year: number, siteUrl: string): string {
  return `I just added my wish for ${year} to the Wall of Hopes ✨ What are you hoping for? Add yours: ${trimBase(siteUrl)}/wall`;
}

/** Share-to-unlock invite: asks a friend to write their own letter. Never includes a private link. */
export function unlockShareText(siteUrl: string): string {
  return `I'm writing a letter to 2027 that stays sealed until midnight on Jan 1 ✨ Write yours too — it's free and takes two minutes: ${trimBase(siteUrl)}`;
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return "•••";
  const head = local.slice(0, Math.min(2, local.length));
  return `${head}${"•".repeat(Math.max(2, Math.min(4, local.length - head.length)))}@${domain}`;
}
