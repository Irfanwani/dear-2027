import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Countdown } from "@/components/Countdown";
import { EnvelopeCard } from "@/components/EnvelopeCard";
import { ShareTools } from "@/components/ShareTools";
import { StarField } from "@/components/StarField";
import {
  ArrowRight,
  Check,
  Clock,
  Heart,
  Lock,
  Sparkle,
  User,
} from "@/components/icons";
import { buildLetterUrl, maskEmail } from "@/lib/share";
import { getSiteUrl } from "@/lib/site";
import { getLetterMetaByToken, listRecipients, type RecipientRow } from "@/lib/store";
import { getTheme } from "@/lib/themes";
import { formatRevealHuman, googleCalendarUrl, isRevealed } from "@/lib/time";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your letter is sealed",
  robots: { index: false, follow: false },
};

interface StatusLine {
  tone: "ok" | "warn" | "info";
  text: string;
}

function buildStatusLines(
  kind: string,
  recipientName: string,
  recipients: RecipientRow[],
): StatusLine[] {
  const lines: StatusLine[] = [];
  const emailsOf = (rows: RecipientRow[]) => rows.map((r) => maskEmail(r.email)).join(", ");

  if (kind === "self") {
    const confirmations = recipients.filter((r) => r.kind === "confirmation");
    const reminders = recipients.filter((r) => r.kind === "reminder");
    const sent = confirmations.filter((r) => r.status === "sent");
    const failed = confirmations.filter((r) => r.status === "failed");
    const scheduled = reminders.filter((r) => r.status === "sent");

    if (sent.length > 0) {
      lines.push({ tone: "ok", text: `Confirmation email sent to ${emailsOf(sent)}.` });
    }
    if (scheduled.length > 0) {
      lines.push({
        tone: "ok",
        text: `Midnight reminder scheduled for ${emailsOf(scheduled)} — right when the seal breaks.`,
      });
    }
    if (failed.length > 0) {
      lines.push({
        tone: "warn",
        text: `We couldn't email ${emailsOf(failed)}. Save your private link below so you don't lose it.`,
      });
    }
    if (lines.length === 0) {
      lines.push({
        tone: "info",
        text: "No email added — copy your private link below and save it somewhere safe.",
      });
    }
  } else {
    const sent = recipients.filter((r) => r.kind === "recipient" && r.status === "sent");
    const failed = recipients.filter((r) => r.kind === "recipient" && r.status === "failed");
    if (sent.length > 0) {
      lines.push({
        tone: "ok",
        text: `Sealed link emailed to ${emailsOf(sent)}.`,
      });
    }
    if (failed.length > 0) {
      lines.push({
        tone: "warn",
        text: `We couldn't email ${emailsOf(failed)}. Share the private link below directly instead.`,
      });
    }
    if (lines.length === 0) {
      lines.push({
        tone: "info",
        text: `No email sent — copy the private link below and send it to ${recipientName || "them"} on WhatsApp.`,
      });
    }
  }
  return lines;
}

export default async function SealedPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(token)) notFound();

  const now = new Date();
  let letter = null;
  try {
    letter = await getLetterMetaByToken(token);
  } catch (err) {
    console.error("[sealed] lookup failed", err);
  }
  if (!letter) notFound();
  if (isRevealed(letter.reveal_at, now)) redirect(`/l/${letter.token}`);

  let recipients: RecipientRow[] = [];
  try {
    recipients = await listRecipients(letter.id);
  } catch (err) {
    console.error("[sealed] recipients lookup failed", err);
  }

  const siteUrl = getSiteUrl();
  const isSelf = letter.kind === "self";
  const theme = getTheme(letter.theme);
  const recipientLabel = isSelf ? "my future self" : letter.recipient_name || "you";
  const heading = isSelf
    ? `Your letter to ${letter.year} is sealed.`
    : letter.recipient_name
      ? `Your letter for ${letter.recipient_name} is sealed.`
      : "Your sealed letter is ready.";
  const statusLines = buildStatusLines(letter.kind, letter.recipient_name, recipients);
  const calendarUrl = googleCalendarUrl({
    title: `Your letter to ${letter.year} opens ✨`,
    details: `Break the seal on Dear ${letter.year}: ${buildLetterUrl(letter.token, siteUrl)}`,
    revealAtIso: letter.reveal_at,
  });

  return (
    <section className="relative overflow-hidden py-10 sm:py-14">
      <StarField count={40} seed={99} />
      <div className="relative mx-auto max-w-3xl px-5">
        <div className="reveal-up text-center">
          <p className="eyebrow inline-flex items-center gap-2">
            <Sparkle className="h-3.5 w-3.5" />
            Sealed &amp; signed
          </p>
          <h1 className="mt-4 font-display text-[2.6rem] leading-[1.02] tracking-[-0.01em] text-cream sm:text-[3.4rem]">
            {heading}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-mist">
            Locked away until <span className="font-semibold text-gold-soft">{formatRevealHuman(letter.year)}</span>.
            Even you can&apos;t peek — that&apos;s the whole point.
          </p>
        </div>

        {/* Sealed letter card */}
        <div className="reveal-up delay-1 glass relative mt-9 overflow-hidden rounded-[2.2rem] p-5 sm:p-8">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(242,200,121,0.2),transparent_65%)]"
            aria-hidden="true"
          />
          <div className="relative grid items-center gap-6 sm:grid-cols-[minmax(0,255px)_minmax(0,1fr)] sm:gap-8">
            <div className="mx-auto w-full max-w-[250px] px-2">
              <EnvelopeCard
                theme={theme}
                year={letter.year}
                recipientLabel={recipientLabel}
                title={isSelf ? `Dear ${letter.year}` : `Dear ${letter.recipient_name || "you"}`}
                preview="A few words, locked until midnight."
                calling
              />
            </div>

            <div className="min-w-0">
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-line bg-white/[0.03] px-4 py-3">
                  <dt className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-mist-dim">
                    From
                  </dt>
                  <dd className="mt-1 truncate font-display text-xl text-cream">{letter.sender_name}</dd>
                </div>
                <div className="rounded-2xl border border-line bg-white/[0.03] px-4 py-3">
                  <dt className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-mist-dim">
                    For
                  </dt>
                  <dd className="mt-1 truncate font-display text-xl text-cream">
                    {isSelf ? "Future me" : letter.recipient_name || "Someone special"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-2xl border border-line bg-black/25 p-4">
                <div className="mb-3 flex items-center justify-between text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-mist">
                  <span>The seal breaks in</span>
                  <Clock className="h-3.5 w-3.5 text-gold" />
                </div>
                <Countdown
                  revealAt={letter.reveal_at}
                  initialNow={now.getTime()}
                  variant="default"
                />
                <p className="mt-3 text-center text-[0.72rem] text-mist-dim">
                  Opens automatically at 12:00 AM IST · Jan 1, {letter.year}
                </p>
              </div>
            </div>
          </div>

          <div className="divider-gold my-6" />

          <ul className="relative space-y-2.5">
            {statusLines.map((line, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    line.tone === "ok"
                      ? "border-emerald-300/35 bg-emerald-400/10 text-emerald-200"
                      : line.tone === "warn"
                        ? "border-amber-300/35 bg-amber-400/10 text-amber-200"
                        : "border-line text-mist"
                  }`}
                >
                  {line.tone === "ok" ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                </span>
                <span className={line.tone === "warn" ? "text-amber-100/90" : "text-cream-dim"}>
                  {line.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Share toolkit */}
        <div className="reveal-up delay-2 mt-5">
          <ShareTools
            token={letter.token}
            kind={isSelf ? "self" : "other"}
            senderName={letter.sender_name}
            recipientName={letter.recipient_name}
            year={letter.year}
            siteUrl={siteUrl}
            calendarUrl={calendarUrl}
          />
        </div>

        {/* While you wait */}
        <div className="reveal-up delay-3 mt-5 grid gap-3 sm:grid-cols-2">
          <Link href="/wall" className="glass card-hover group rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
                <Heart className="h-4 w-4" />
              </span>
              <ArrowRight className="h-4 w-4 text-mist transition-transform group-hover:translate-x-1" />
            </div>
            <p className="mt-3 font-display text-xl text-cream">Add a wish to the Wall of Hopes</p>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              One line about what you&apos;re hoping for in {letter.year}. Anonymous if you like.
            </p>
          </Link>
          <Link
            href={`/write?to=${isSelf ? "other" : "self"}`}
            className="glass card-hover group rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200/30 bg-rose-300/10 text-rose-200">
                {isSelf ? <Heart className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </span>
              <ArrowRight className="h-4 w-4 text-mist transition-transform group-hover:translate-x-1" />
            </div>
            <p className="mt-3 font-display text-xl text-cream">
              {isSelf
                ? "Write one for someone you love"
                : "Write one to your future self"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              {isSelf
                ? `A midnight surprise for your partner, best friend, or mom — locked until ${letter.year}.`
                : `Seal a promise to yourself for ${letter.year} — free, and only you can open it.`}
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
