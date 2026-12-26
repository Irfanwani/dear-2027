"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Sparkle, WhatsApp } from "./icons";
import { EnvelopeCard } from "./EnvelopeCard";
import { inviteShareText, whatsappUrl } from "@/lib/share";
import { getTheme, type ThemeId } from "@/lib/themes";
import { formatIstDate } from "@/lib/time";
import type { LetterKind } from "@/lib/validation";

interface RevealExperienceProps {
  token: string;
  themeId: ThemeId;
  year: number;
  nextYear: number;
  kind: LetterKind;
  senderName: string;
  recipientName: string;
  message: string;
  createdAt: string;
  revealAt: string;
  siteUrl: string;
}

async function fireConfetti(colors: string[]) {
  try {
    const { default: confetti } = await import("canvas-confetti");
    const base = { colors, disableForReducedMotion: true, zIndex: 80 };
    confetti({
      ...base,
      particleCount: 75,
      spread: 75,
      origin: { x: 0.5, y: 0.42 },
      startVelocity: 40,
      scalar: 0.95,
    });
    window.setTimeout(() => {
      confetti({
        ...base,
        particleCount: 55,
        angle: 60,
        spread: 62,
        origin: { x: 0, y: 0.72 },
        startVelocity: 50,
      });
    }, 180);
    window.setTimeout(() => {
      confetti({
        ...base,
        particleCount: 55,
        angle: 120,
        spread: 62,
        origin: { x: 1, y: 0.72 },
        startVelocity: 50,
      });
    }, 330);
  } catch {
    // Confetti is purely decorative.
  }
}

export function RevealExperience({
  token,
  themeId,
  year,
  nextYear,
  kind,
  senderName,
  recipientName,
  message,
  createdAt,
  revealAt,
  siteUrl,
}: RevealExperienceProps) {
  const theme = getTheme(themeId);
  const isSelf = kind === "self";
  const storageKey = `dear-revealed-${token}`;

  const [opened, setOpened] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const freshOpenRef = useRef(false);
  const letterRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  // Returning readers shouldn't have to break the seal again.
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(storageKey) === "1") {
        setOpened(true);
        setShowLetter(true);
      }
    } catch {
      // Session storage might be disabled (private mode) — start sealed.
    }
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
    };
  }, [storageKey]);

  useEffect(() => {
    if (!showLetter || !freshOpenRef.current) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => {
      letterRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    }, 180);
    timersRef.current.push(id);
    return () => window.clearTimeout(id);
  }, [showLetter]);

  const breakSeal = useCallback(() => {
    setOpened((wasOpened) => {
      if (wasOpened) return wasOpened;
      freshOpenRef.current = true;
      try {
        window.sessionStorage.setItem(storageKey, "1");
      } catch {
        // Ignore storage failures.
      }
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      if (!reduce) void fireConfetti(theme.confetti);
      const id = window.setTimeout(() => setShowLetter(true), reduce ? 80 : 1000);
      timersRef.current.push(id);
      return true;
    });
  }, [storageKey, theme.confetti]);

  const recipientLabel = isSelf ? "my future self" : recipientName || "you";
  const envelopeTitle = isSelf ? `Dear ${year}` : `Dear ${recipientName || "you"}`;
  const sealedOn = formatIstDate(createdAt, { day: "numeric", month: "long", year: "numeric" });
  const openedOn = formatIstDate(revealAt, { day: "numeric", month: "long", year: "numeric" });

  const heading = isSelf ? `You made it to ${year}.` : `${senderName} sealed this for you.`;
  const intro = isSelf
    ? `A letter from the person who sealed it on ${sealedOn} — waiting for exactly this moment.`
    : `It's midnight, ${year} is here, and the seal is yours to break.`;
  const writeLabel = nextYear > year ? `Write a letter to ${nextYear}` : "Write your own letter";
  const shareHref = whatsappUrl(inviteShareText(year, siteUrl));

  return (
    <div className="relative mx-auto max-w-3xl px-5 pb-16 pt-10 sm:pt-14">
      <div className="reveal-up text-center">
        <p
          className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.2em]"
          style={{ color: theme.accent }}
        >
          <Sparkle className="h-3.5 w-3.5" />
          {opened ? `The seal is broken · Jan 1, ${year}` : `Midnight · Jan 1, ${year}`}
        </p>
        <h1 className="mx-auto mt-4 max-w-2xl font-display text-[2.6rem] leading-[1.02] tracking-[-0.01em] sm:text-[3.5rem]">
          {heading}
        </h1>
        <p
          className="mx-auto mt-4 max-w-lg text-base leading-relaxed"
          style={{ color: theme.muted }}
        >
          {opened ? "The words inside are yours now. Take your time." : intro}
        </p>
      </div>

      <div className="mx-auto mt-8 w-full max-w-[420px] px-2">
        <EnvelopeCard
          theme={theme}
          year={year}
          recipientLabel={recipientLabel}
          title={envelopeTitle}
          preview={`A letter from ${senderName}.`}
          open={opened}
          calling={!opened}
          clickable={!opened}
          onOpen={opened ? undefined : breakSeal}
        />
      </div>

      {!opened ? (
        <div className="reveal-up delay-2 mt-8 text-center">
          <button type="button" onClick={breakSeal} className="btn btn-gold btn-lg">
            <Sparkle className="h-4 w-4" />
            Break the seal
          </button>
          <p className="mt-3 text-xs" style={{ color: theme.muted }}>
            Or tap the envelope. Happy New Year ✨
          </p>
        </div>
      ) : !showLetter ? (
        <p className="mt-8 text-center text-sm" style={{ color: theme.muted }} role="status">
          Breaking the wax seal…
        </p>
      ) : null}

      {showLetter ? (
        <div ref={letterRef} className="scroll-mt-24">
          <article className="letter-reveal mt-8 sm:mt-10">
            <div className="letter-paper">
              <div className="letter-paper-inner px-6 py-9 sm:px-12 sm:py-14">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="letter-kicker">To {recipientLabel}</span>
                  <span className="letter-kicker">From {senderName}</span>
                </div>

                <div className="letter-body mt-8">{message}</div>

                <div className="mt-10 flex flex-col items-end gap-0.5">
                  <span className="letter-kicker">With love,</span>
                  <span className="letter-sign">&mdash; {senderName}</span>
                </div>

                <div className="divider-gold mt-8" />
                <p
                  className="mt-4 text-center text-[0.68rem] uppercase tracking-[0.14em]"
                  style={{ color: "var(--th-paper-muted)" }}
                >
                  Sealed {sealedOn} · Opened {openedOn}
                </p>
              </div>
            </div>
          </article>

          <section className="glass reveal-up mt-6 overflow-hidden rounded-[2rem] p-6 text-center sm:p-8">
            <p className="eyebrow inline-flex items-center gap-2" style={{ color: theme.accent }}>
              <Heart className="h-3.5 w-3.5" />
              Keep the magic going
            </p>
            <h2 className="mx-auto mt-3 max-w-lg font-display text-3xl leading-tight text-cream sm:text-4xl">
              Someone in your contacts needs a{" "}
              <span className="text-gold-gradient italic">midnight surprise.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist">
              Write a letter for next New Year, or send Dear {year} to a friend who&apos;d love a
              little midnight magic.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/write" className="btn btn-gold">
                {writeLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={shareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-wa"
              >
                <WhatsApp className="h-4 w-4" />
                Share on WhatsApp
              </a>
              <Link href="/wall" className="btn btn-ghost">
                Wall of Hopes
              </Link>
            </div>
            <p className="mt-4 text-xs text-mist-dim">
              Bookmark this page to re-read your letter anytime.
            </p>
          </section>
        </div>
      ) : null}
    </div>
  );
}
