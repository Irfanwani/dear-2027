"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarIcon,
  Check,
  Copy,
  Envelope,
  Shield,
  Sparkle,
  WhatsApp,
} from "./icons";
import { StoryCardButton } from "./StoryCardButton";
import {
  buildLetterUrl,
  recipientShareText,
  sealedSelfShareText,
  whatsappUrl,
} from "@/lib/share";
import type { LetterKind } from "@/lib/validation";

interface ShareToolsProps {
  token: string;
  kind: LetterKind;
  senderName: string;
  recipientName: string;
  year: number;
  siteUrl: string;
  calendarUrl: string;
}

export function ShareTools({
  token,
  kind,
  senderName,
  recipientName,
  year,
  siteUrl,
  calendarUrl,
}: ShareToolsProps) {
  const url = buildLetterUrl(token, siteUrl);
  const isSelf = kind === "self";
  const waHref = whatsappUrl(
    isSelf
      ? sealedSelfShareText(year, siteUrl)
      : recipientShareText({ senderName, year, token, siteUrl }),
  );

  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function copyLink() {
    setCopyFailed(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        throw new Error("Clipboard unavailable");
      }
      setCopied(true);
    } catch {
      try {
        const input = inputRef.current;
        if (!input) throw new Error("Missing input");
        input.focus();
        input.select();
        input.setSelectionRange(0, url.length);
        const ok = document.execCommand("copy");
        if (!ok) throw new Error("Copy command failed");
        setCopied(true);
      } catch {
        setCopyFailed(true);
      }
    }
    window.setTimeout(() => setCopied(false), 2400);
  }

  return (
    <section className="glass relative overflow-hidden rounded-[2rem] p-5 sm:p-7">
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(37,211,102,0.18),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="relative">
        <p className="eyebrow">Share the moment</p>
        <h2 className="mt-2 font-display text-[1.9rem] leading-tight text-cream">
          {isSelf ? (
            <>
              Challenge a friend to <span className="italic text-gold-soft">write theirs.</span>
            </>
          ) : (
            <>
              Send it to {recipientName ? recipientName : "them"}{" "}
              <span className="italic text-gold-soft">on WhatsApp.</span>
            </>
          )}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          {isSelf
            ? "This message shares the site — never your private letter. Your letter stays yours."
            : "This message includes their private sealed link. They'll see a locked envelope and a countdown until midnight."}
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-wa btn-lg flex-1"
          >
            <WhatsApp className="h-5 w-5" />
            {isSelf ? `Share Dear ${year} on WhatsApp` : `Send on WhatsApp`}
          </a>
          <StoryCardButton
            token={token}
            year={year}
            mode="share"
            className="btn btn-ghost btn-lg"
            noteClassName="mt-2 text-xs leading-relaxed text-mist sm:text-center"
          />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-mist-dim">
          The status card is a 1080×1920 story image with your name on it. On phones it opens your
          share sheet; on desktop it downloads so you can post it.
        </p>

        <div className="divider-gold my-6" />

        <div>
          <div className="field-label">
            <label htmlFor="private-link">Private letter link</label>
            <span className={`font-normal ${isSelf ? "text-gold-soft/90" : "text-mist"}`}>
              {isSelf ? "Keep this to yourself" : "Safe to forward"}
            </span>
          </div>
          <div className="flex items-stretch gap-2">
            <input
              ref={inputRef}
              id="private-link"
              readOnly
              value={url}
              onFocus={(event) => event.currentTarget.select()}
              className="field min-w-0 flex-1 !py-2.5 font-mono text-[0.78rem]"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={copyLink}
              className={`btn btn-sm shrink-0 ${
                copied ? "btn-gold" : "btn-ghost"
              } !rounded-2xl px-4`}
              aria-live="polite"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {copyFailed ? (
            <p className="mt-2 text-xs text-rose-200" role="alert">
              Couldn&apos;t copy automatically — tap the link box and copy it manually.
            </p>
          ) : null}
          <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-mist">
            <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
            {isSelf
              ? "Anyone with this link can open your letter at midnight — so don't post it publicly. We recommend saving it to your notes."
              : "Anyone with this link can open the letter after midnight, so send it only to the people it's meant for."}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          <Link
            href={`/l/${token}`}
            className="inline-flex items-center gap-2 font-semibold text-gold transition hover:text-gold-soft"
          >
            <Envelope className="h-4 w-4" />
            Preview the sealed envelope
          </Link>
          <a
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-semibold text-mist transition hover:text-cream"
          >
            <CalendarIcon className="h-4 w-4" />
            Add midnight to Google Calendar
          </a>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3">
          <Sparkle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <p className="text-xs leading-relaxed text-gold-soft/90">
            Midnight is more fun with company. Invite a friend to seal their own letter — or add a
            wish to the{" "}
            <Link href="/wall" className="font-semibold underline underline-offset-4">
              Wall of Hopes
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
