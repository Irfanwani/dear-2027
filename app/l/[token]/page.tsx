import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Countdown } from "@/components/Countdown";
import { EnvelopeCard } from "@/components/EnvelopeCard";
import { RevealExperience } from "@/components/RevealExperience";
import { StarField } from "@/components/StarField";
import { ArrowRight, Clock, Lock, Sparkle } from "@/components/icons";
import { getSiteUrl } from "@/lib/site";
import {
  getLetterFullByToken,
  getLetterMetaByToken,
  type LetterFullRow,
  type LetterMetaRow,
} from "@/lib/store";
import { getTheme, themeVars } from "@/lib/themes";
import { formatIstDate, getTargetYear, isRevealed } from "@/lib/time";

export const dynamic = "force-dynamic";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

const loadMeta = cache(async (token: string): Promise<LetterMetaRow | null> => {
  try {
    return await getLetterMetaByToken(token);
  } catch (err) {
    console.error("[letter] meta lookup failed", err);
    return null;
  }
});

function audienceLabel(letter: LetterMetaRow): string {
  return letter.kind === "self" ? String(letter.year) : letter.recipient_name || "you";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  if (!TOKEN_PATTERN.test(token)) {
    return { title: "Letter not found", robots: { index: false, follow: false } };
  }
  const letter = await loadMeta(token);
  if (!letter) {
    return { title: "Letter not found", robots: { index: false, follow: false } };
  }

  const revealed = isRevealed(letter.reveal_at);
  const audience = audienceLabel(letter);
  const ogImage = `/api/og/letter/${letter.token}`;

  if (revealed) {
    const title =
      letter.kind === "self"
        ? `A letter from ${letter.sender_name} to ${letter.year}`
        : `A letter from ${letter.sender_name} for ${audience}`;
    const description = `The seal is broken — ${letter.sender_name}'s letter is open. Write your own letter to ${getTargetYear()} for free.`;
    return {
      title,
      description,
      robots: { index: false, follow: false },
      openGraph: {
        title,
        description,
        images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      },
      twitter: { card: "summary_large_image", title, description, images: [ogImage] },
    };
  }

  const title =
    letter.kind === "self"
      ? `${letter.sender_name} sealed a letter to ${letter.year}`
      : `${letter.sender_name} sealed a letter for ${audience}`;
  const description = `It stays locked until 12:00 AM IST on January 1, ${letter.year}. Peek at the sealed envelope and watch the countdown.`;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

function LockedLetterView({ letter, now }: { letter: LetterMetaRow; now: Date }) {
  const theme = getTheme(letter.theme);
  const isSelf = letter.kind === "self";
  const recipientLabel = isSelf ? "my future self" : letter.recipient_name || "you";
  const sealedOn = formatIstDate(letter.created_at, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="relative mx-auto max-w-3xl px-5 pb-16 pt-10 sm:pt-14">
      <div className="reveal-up text-center">
        <p
          className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.2em]"
          style={{ color: theme.accent }}
        >
          <Sparkle className="h-3.5 w-3.5" />
          A sealed letter · {letter.year}
        </p>
        <h1 className="mx-auto mt-4 max-w-2xl font-display text-[2.6rem] leading-[1.02] tracking-[-0.01em] sm:text-[3.4rem]">
          {isSelf
            ? `${letter.sender_name} wrote a letter to ${letter.year}.`
            : `${letter.sender_name} sealed a letter for you.`}
        </h1>
        <p
          className="mx-auto mt-4 max-w-lg text-base leading-relaxed"
          style={{ color: theme.muted }}
        >
          {isSelf
            ? `Sealed on ${sealedOn}. It stays locked until midnight — even ${letter.sender_name} can't peek.`
            : `Sealed on ${sealedOn}. The words inside stay hidden until midnight — no peeking, not even for ${letter.sender_name}.`}
        </p>
      </div>

      <div className="mx-auto mt-8 w-full max-w-[430px] px-2">
        <EnvelopeCard
          theme={theme}
          year={letter.year}
          recipientLabel={recipientLabel}
          title={isSelf ? `Dear ${letter.year}` : `Dear ${letter.recipient_name || "you"}`}
          preview="The words inside unlock at midnight."
          wiggle
        />
      </div>

      <div className="glass reveal-up delay-1 mx-auto mt-8 max-w-xl rounded-[2rem] p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span
            className="inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em]"
            style={{ color: theme.accent }}
          >
            <Clock className="h-3.5 w-3.5" />
            The seal breaks in
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[0.68rem] text-mist">
            <Lock className="h-3 w-3" />
            Locked
          </span>
        </div>
        <Countdown revealAt={letter.reveal_at} initialNow={now.getTime()} variant="large" />
        <p className="mt-4 text-center text-xs leading-relaxed text-mist">
          Opens automatically at 12:00 AM IST · Jan 1, {letter.year}. Keep this page open and the
          envelope unlocks right before your eyes.
        </p>
      </div>

      <dl className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-2.5 text-center">
        <div className="rounded-2xl border border-line bg-white/[0.03] px-2 py-3">
          <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-mist-dim">From</dt>
          <dd className="mt-1 truncate font-display text-lg text-cream">{letter.sender_name}</dd>
        </div>
        <div className="rounded-2xl border border-line bg-white/[0.03] px-2 py-3">
          <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-mist-dim">For</dt>
          <dd className="mt-1 truncate font-display text-lg text-cream">
            {isSelf ? "Future me" : letter.recipient_name || "You"}
          </dd>
        </div>
        <div className="rounded-2xl border border-line bg-white/[0.03] px-2 py-3">
          <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-mist-dim">
            Envelope
          </dt>
          <dd className="mt-1 truncate font-display text-lg text-cream">{theme.label}</dd>
        </div>
      </dl>

      <div className="reveal-up delay-2 mx-auto mt-8 max-w-xl text-center">
        <p className="text-sm" style={{ color: theme.muted }}>
          Want your own midnight moment?
        </p>
        <Link href="/write" className="btn btn-gold mt-3">
          Write a letter to {letter.year} — free
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export default async function LetterPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!TOKEN_PATTERN.test(token)) notFound();

  const letter = await loadMeta(token);
  if (!letter) notFound();

  const now = new Date();
  const revealed = isRevealed(letter.reveal_at, now);
  const theme = getTheme(letter.theme);

  // Defence in depth: the message only ever leaves the database once the reveal time has passed.
  let full: LetterFullRow | null = null;
  if (revealed) {
    try {
      full = await getLetterFullByToken(token);
    } catch (err) {
      console.error("[letter] full lookup failed", err);
    }
    if (!full) notFound();
  }

  return (
    <div
      className="theme-page min-h-[calc(100vh-68px)]"
      style={themeVars(theme)}
    >
      <StarField count={58} seed={letter.year * 31 + letter.id.length} />
      {revealed && full ? (
        <RevealExperience
          token={letter.token}
          themeId={theme.id}
          year={letter.year}
          nextYear={getTargetYear(now)}
          kind={full.kind === "self" ? "self" : "other"}
          senderName={full.sender_name}
          recipientName={full.recipient_name}
          message={full.message}
          createdAt={full.created_at}
          revealAt={full.reveal_at}
          siteUrl={getSiteUrl()}
        />
      ) : (
        <LockedLetterView letter={letter} now={now} />
      )}
    </div>
  );
}
