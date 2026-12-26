import { CONTACT_EMAIL, OWNER_NAME } from "./config";
import { insertRecipient, type LetterMetaRow } from "./store";
import { formatRevealHuman } from "./time";

function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

interface SendArgs {
  to: string;
  subject: string;
  html: string;
  text: string;
  scheduledAt?: string;
}

interface SendResult {
  status: "sent" | "failed" | "skipped";
  error?: string;
}

async function sendViaResend(args: SendArgs): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { status: "skipped" };
  const from = process.env.EMAIL_FROM || "Dear 2027 <onboarding@resend.dev>";

  const payload: Record<string, unknown> = {
    from,
    to: [args.to],
    subject: args.subject,
    html: args.html,
    text: args.text,
    reply_to: CONTACT_EMAIL,
  };
  if (args.scheduledAt) payload.scheduled_at = args.scheduledAt;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as
      | { id?: string; message?: string; error?: { message?: string } }
      | null;
    if (!res.ok) {
      const message = data?.message || data?.error?.message || `Resend error ${res.status}`;
      console.error("[email] send failed", args.to, res.status, message);
      return { status: "failed", error: message };
    }
    return { status: "sent" };
  } catch (err) {
    console.error("[email] network error", err);
    return { status: "failed", error: "network error" };
  }
}

function emailLayout(opts: {
  preheader: string;
  heading: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  afterHtml?: string;
  footerHtml: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(opts.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f4eee2;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(opts.preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4eee2;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;">
            <tr>
              <td style="padding:0 8px 20px 8px;text-align:center;">
                <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:0.02em;color:#171a36;">
                  Dear <span style="color:#b8892f;font-style:italic;">${new Date().getFullYear() + 1}</span>
                </div>
              </td>
            </tr>
            <tr>
              <td style="background:#fffdf8;border:1px solid #e6dac2;border-radius:20px;padding:38px 34px;">
                <div style="font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#b8892f;font-weight:700;margin-bottom:14px;">
                  A sealed letter
                </div>
                <h1 style="margin:0 0 18px 0;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:30px;line-height:1.18;color:#171a36;">
                  ${escapeHtml(opts.heading)}
                </h1>
                <div style="font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.65;color:#403a31;">
                  ${opts.bodyHtml}
                </div>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:28px 0 22px 0;">
                  <tr>
                    <td style="border-radius:999px;background:#14162f;">
                      <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;padding:14px 28px;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;font-weight:600;color:#f6e7c4;text-decoration:none;border-radius:999px;">
                        ${escapeHtml(opts.ctaLabel)}
                      </a>
                    </td>
                  </tr>
                </table>
                ${
                  opts.afterHtml
                    ? `<div style="font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6;color:#7a6f5d;">${opts.afterHtml}</div>`
                    : ""
                }
              </td>
            </tr>
            <tr>
              <td style="padding:20px 16px 0 16px;text-align:center;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#8c8170;">
                ${opts.footerHtml}
                <br />
                Questions? Write to <a href="mailto:${CONTACT_EMAIL}" style="color:#8c8170;">${CONTACT_EMAIL}</a>
                <br />
                Dear ${new Date().getFullYear() + 1} · by ${OWNER_NAME}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function recipientLabel(letter: LetterMetaRow): string {
  return letter.kind === "self" ? "your future self" : letter.recipient_name || "you";
}

function recipientEmail(letter: LetterMetaRow, url: string): { html: string; text: string; subject: string } {
  const sender = escapeHtml(letter.sender_name);
  const toName = letter.recipient_name ? ` ${escapeHtml(letter.recipient_name)}` : "";
  const year = letter.year;
  const when = formatRevealHuman(year);
  const subject = `${letter.sender_name} sealed a letter for you`;
  const bodyHtml = `
    <p style="margin:0 0 14px 0;">Hi${toName},</p>
    <p style="margin:0 0 14px 0;"><strong>${sender}</strong> wrote you a letter for ${year} — and locked it inside a sealed envelope.</p>
    <p style="margin:0 0 14px 0;">It opens at <strong>${when}</strong>. Until then, even we can't peek.</p>
  `;
  const html = emailLayout({
    preheader: `${letter.sender_name} sealed a letter for you — it opens at midnight on Jan 1, ${year}.`,
    heading: `${letter.sender_name} sealed a letter for you.`,
    bodyHtml,
    ctaLabel: "Peek at the sealed envelope",
    ctaUrl: url,
    afterHtml: "Impatient? You can watch the countdown until midnight. We won't tell. 😉",
    footerHtml: `You're receiving this because ${sender} chose to send you a sealed letter on Dear ${year}. Your email is only used to deliver this letter.`,
  });
  const text = [
    `Hi${letter.recipient_name ? ` ${letter.recipient_name}` : ""},`,
    "",
    `${letter.sender_name} wrote you a letter for ${year} — and locked it inside a sealed envelope.`,
    `It opens at ${when}. Until then, even we can't peek.`,
    "",
    `Peek at the sealed envelope: ${url}`,
    "",
    `You're receiving this because ${letter.sender_name} chose to send you a sealed letter on Dear ${year}.`,
    `Questions? ${CONTACT_EMAIL}`,
  ].join("\n");
  return { html, text, subject };
}

function senderConfirmationEmail(
  letter: LetterMetaRow,
  url: string,
  reminderScheduled: boolean,
): { html: string; text: string; subject: string } {
  const year = letter.year;
  const when = formatRevealHuman(year);
  const subject = `Your letter to ${year} is sealed`;
  const bodyHtml = `
    <p style="margin:0 0 14px 0;">It's official — your words are locked away until <strong>${when}</strong>.</p>
    <p style="margin:0 0 14px 0;">Keep this private link safe. It's the only key to your envelope.</p>
  `;
  const afterHtml = reminderScheduled
    ? "We'll send you a nudge at midnight, right when the seal breaks."
    : "Set a reminder for midnight — future you will thank you.";
  const html = emailLayout({
    preheader: `Sealed until ${when}. Save your private link.`,
    heading: `Your letter to ${year} is sealed.`,
    bodyHtml,
    ctaLabel: "View my sealed envelope",
    ctaUrl: url,
    afterHtml,
    footerHtml: `You wrote this letter to ${recipientLabel(letter)} on Dear ${year}. This private link is the only way to open it.`,
  });
  const text = [
    `Your letter to ${year} is sealed.`,
    "",
    `It's locked away until ${when}.`,
    "Keep this private link safe — it's the only key to your envelope.",
    "",
    `View your sealed envelope: ${url}`,
    "",
    reminderScheduled
      ? "We'll send you a nudge at midnight, right when the seal breaks."
      : "Set a reminder for midnight — future you will thank you.",
    `Questions? ${CONTACT_EMAIL}`,
  ].join("\n");
  return { html, text, subject };
}

function reminderEmail(letter: LetterMetaRow, url: string): { html: string; text: string; subject: string } {
  const year = letter.year;
  const subject = `Midnight is here — your letter to ${year} is unlocked`;
  const bodyHtml = `
    <p style="margin:0 0 14px 0;">The wait is over. ${year} is here, and the seal on your letter has broken.</p>
    <p style="margin:0 0 14px 0;">Your words from the other side of midnight are waiting for you.</p>
  `;
  const html = emailLayout({
    preheader: `Your letter to ${year} is unlocked.`,
    heading: `${year} is here. Break the seal.`,
    bodyHtml,
    ctaLabel: "Open my letter",
    ctaUrl: url,
    afterHtml: "Happy New Year. ✨",
    footerHtml: `You scheduled this midnight reminder when you sealed your letter on Dear ${year}.`,
  });
  const text = [
    `${year} is here. Break the seal.`,
    "",
    "The wait is over. Your letter is unlocked and waiting for you.",
    "",
    `Open your letter: ${url}`,
    "",
    "Happy New Year!",
    `Questions? ${CONTACT_EMAIL}`,
  ].join("\n");
  return { html, text, subject };
}

/**
 * Fire all emails for a freshly sealed letter. Failures are logged and stored
 * on the letter's recipient rows; they never block sealing.
 */
export async function deliverLetterEmails(args: {
  letter: LetterMetaRow;
  emails: string[];
  siteUrl: string;
  /** Payer email from Razorpay, used only when the writer added no emails of their own. */
  fallbackEmail?: string | null;
}): Promise<void> {
  if (!isEmailConfigured()) return;
  const { letter, emails, siteUrl } = args;
  const fallbackEmail = args.fallbackEmail?.trim() || "";
  const url = `${siteUrl.replace(/\/+$/, "")}/l/${letter.token}`;
  const revealAtMs = new Date(letter.reveal_at).getTime();
  const now = Date.now();
  const canScheduleReminder = revealAtMs > now + 2 * 60 * 1000;

  const jobs: Promise<void>[] = [];

  if (letter.kind === "self") {
    const email = emails[0] || fallbackEmail;
    if (!email) return;
    jobs.push(
      (async () => {
        const confirm = senderConfirmationEmail(letter, url, canScheduleReminder);
        const confirmation = await sendViaResend({
          to: email,
          subject: confirm.subject,
          html: confirm.html,
          text: confirm.text,
        });
        await insertRecipient({
          letterId: letter.id,
          kind: "confirmation",
          email,
          status: confirmation.status,
          error: confirmation.error,
        });

        if (canScheduleReminder) {
          const reminder = reminderEmail(letter, url);
          const scheduled = await sendViaResend({
            to: email,
            subject: reminder.subject,
            html: reminder.html,
            text: reminder.text,
            scheduledAt: new Date(revealAtMs).toISOString(),
          });
          await insertRecipient({
            letterId: letter.id,
            kind: "reminder",
            email,
            status: scheduled.status,
            error: scheduled.error,
          });
        }
      })(),
    );
  } else {
    for (const email of emails) {
      jobs.push(
        (async () => {
          const msg = recipientEmail(letter, url);
          const result = await sendViaResend({
            to: email,
            subject: msg.subject,
            html: msg.html,
            text: msg.text,
          });
          await insertRecipient({
            letterId: letter.id,
            kind: "recipient",
            email,
            status: result.status,
            error: result.error,
          });
        })(),
      );
    }

    // No recipient emails were added: send the payer their own copy of the
    // private link so a closed tab never loses a paid letter.
    if (emails.length === 0 && fallbackEmail) {
      jobs.push(
        (async () => {
          const confirm = senderConfirmationEmail(letter, url, false);
          const confirmation = await sendViaResend({
            to: fallbackEmail,
            subject: confirm.subject,
            html: confirm.html,
            text: confirm.text,
          });
          await insertRecipient({
            letterId: letter.id,
            kind: "confirmation",
            email: fallbackEmail,
            status: confirmation.status,
            error: confirmation.error,
          });
        })(),
      );
    }
  }

  await Promise.allSettled(jobs);
}
