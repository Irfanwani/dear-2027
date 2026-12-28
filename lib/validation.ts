import { z } from "zod";
import { LIMITS } from "./config";
import { THEME_IDS, getTheme, type ThemeId } from "./themes";

export type LetterKind = "self" | "other";
export type LetterTier = "free" | "unlocked";

const LINK_PATTERN =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|in|net|org|io|co|me|app|dev|xyz|link|site|shop|store|club|live|online|info|biz)\b)/i;
const BLOCKED_PATTERN =
  /\b(fuck\w*|shit\w*|bitch\w*|asshole\w*|bastard\w*|dick\w*|pussy\w*|cunt\w*|slut\w*|whore\w*|rap(?:e|ing|ist)\w*|nigg\w*|faggot\w*|porn\w*|xxx|nude\w*|sex\w*|kys)\b/i;

export function cleanName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkPublicWishText(
  raw: unknown,
  opts: { min?: number; max?: number } = {},
): { ok: true; text: string } | { ok: false; error: string } {
  const min = opts.min ?? LIMITS.publicWishMinChars;
  const max = opts.max ?? LIMITS.publicWishChars;
  const text = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  if (text.length < min) return { ok: false, error: `Write at least ${min} characters for your wish.` };
  if (text.length > max) return { ok: false, error: `Keep your wish under ${max} characters.` };
  if (LINK_PATTERN.test(text)) return { ok: false, error: "Links aren't allowed on the Wall of Hopes." };
  if (BLOCKED_PATTERN.test(text)) {
    return { ok: false, error: "Let's keep the wall warm and friendly — please reword that." };
  }
  return { ok: true, text };
}

const draftSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(1, "Add your name so they know who it's from.")
    .max(LIMITS.senderNameChars, `Keep your name under ${LIMITS.senderNameChars} characters.`),
  kind: z.enum(["self", "other"], { error: "Choose who this letter is for." }),
  recipientName: z
    .string()
    .trim()
    .max(LIMITS.recipientNameChars, `Keep the name under ${LIMITS.recipientNameChars} characters.`)
    .optional()
    .default(""),
  emails: z
    .array(
      z
        .string()
        .trim()
        .email("That email address doesn't look right.")
        .max(254, "That email address is too long."),
    )
    .max(LIMITS.unlockedRecipients, `You can add up to ${LIMITS.unlockedRecipients} email addresses.`)
    .optional()
    .default([]),
  message: z
    .string()
    .trim()
    .min(2, "Write at least a couple of words.")
    .max(
      LIMITS.unlockedMessageChars,
      `Keep your letter under ${LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters.`,
    ),
  theme: z.enum(THEME_IDS, { error: "Pick one of the envelopes." }),
  publicWish: z
    .string()
    .trim()
    .max(LIMITS.publicWishChars, `Keep your wish under ${LIMITS.publicWishChars} characters.`)
    .optional()
    .default(""),
  publicName: z.boolean().optional().default(false),
  website: z.string().max(200).optional().default(""),
});

export interface NormalizedDraft {
  senderName: string;
  kind: LetterKind;
  recipientName: string;
  emails: string[];
  message: string;
  theme: ThemeId;
  publicWish: string;
  publicName: boolean;
  /** Honeypot field — must always be empty for real humans. */
  website: string;
}

export type DraftResult =
  | { ok: true; draft: NormalizedDraft }
  | { ok: false; error: string; field?: string };

export function validateDraft(input: unknown): DraftResult {
  const rawObj: Record<string, unknown> =
    input && typeof input === "object" ? (input as Record<string, unknown>) : {};

  const rawEmails = Array.isArray(rawObj.emails)
    ? rawObj.emails.filter((e): e is string => typeof e === "string")
    : [];

  const prepared = {
    ...rawObj,
    senderName: typeof rawObj.senderName === "string" ? cleanName(rawObj.senderName) : rawObj.senderName,
    recipientName:
      typeof rawObj.recipientName === "string" ? cleanName(rawObj.recipientName) : rawObj.recipientName,
    emails: rawEmails.map((e) => e.trim()).filter(Boolean),
    message:
      typeof rawObj.message === "string" ? rawObj.message.replace(/\r\n/g, "\n").trim() : rawObj.message,
    theme: rawObj.theme === undefined || rawObj.theme === "" ? "midnight" : rawObj.theme,
    publicWish: typeof rawObj.publicWish === "string" ? rawObj.publicWish.trim() : rawObj.publicWish,
    publicName: Boolean(rawObj.publicName),
    website: typeof rawObj.website === "string" ? rawObj.website : "",
  };

  const parsed = draftSchema.safeParse(prepared);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message ?? "Please check your letter and try again.", field: issue?.path?.[0]?.toString() };
  }

  const data = parsed.data;
  const emails = Array.from(new Set(data.emails.map((e) => e.toLowerCase())));

  if (data.kind === "self" && emails.length > 1) {
    return { ok: false, error: "A letter to yourself only needs one email — yours.", field: "emails" };
  }

  let publicWish = "";
  if (data.publicWish.length > 0) {
    const wishCheck = checkPublicWishText(data.publicWish);
    if (!wishCheck.ok) return { ok: false, error: wishCheck.error, field: "publicWish" };
    publicWish = wishCheck.text;
  }

  return {
    ok: true,
    draft: {
      senderName: data.senderName.replace(/\s+/g, " ").trim(),
      kind: data.kind,
      recipientName: data.kind === "self" ? "" : data.recipientName.replace(/\s+/g, " ").trim(),
      emails,
      message: data.message,
      theme: data.theme,
      publicWish,
      publicName: publicWish ? data.publicName : false,
      website: data.website,
    },
  };
}

/** True when the draft uses anything that needs share-to-unlock. */
export function draftRequiresUnlock(draft: NormalizedDraft): boolean {
  if (getTheme(draft.theme).unlock) return true;
  if (draft.message.length > LIMITS.freeMessageChars) return true;
  if (draft.kind === "other" && draft.emails.length > LIMITS.freeRecipients) return true;
  return false;
}

export type WishResult =
  | { ok: true; text: string; author: string | null; website: string }
  | { ok: false; error: string; field?: string };

export function validateWishInput(input: unknown): WishResult {
  const rawObj: Record<string, unknown> =
    input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const textCheck = checkPublicWishText(
    typeof rawObj.text === "string" ? rawObj.text.replace(/\s+/g, " ") : "",
    { min: 3, max: LIMITS.publicWishChars },
  );
  if (!textCheck.ok) return { ok: false, error: textCheck.error, field: "text" };

  let author: string | null = null;
  if (typeof rawObj.author === "string" && rawObj.author.trim().length > 0) {
    const clean = cleanName(rawObj.author);
    if (clean.length > LIMITS.wallAuthorChars) {
      return { ok: false, error: `Keep your name under ${LIMITS.wallAuthorChars} characters.`, field: "author" };
    }
    if (LINK_PATTERN.test(clean) || BLOCKED_PATTERN.test(clean)) {
      return { ok: false, error: "Please use a simpler display name.", field: "author" };
    }
    author = clean;
  }

  return {
    ok: true,
    text: textCheck.text,
    author,
    website: typeof rawObj.website === "string" ? rawObj.website : "",
  };
}
