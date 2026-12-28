"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LIMITS, UNLOCK_TTL_DAYS } from "@/lib/config";
import { withAlpha } from "@/lib/envelope-svg";
import { unlockShareText, whatsappUrl } from "@/lib/share";
import { THEMES, getTheme, themeVars, type ThemeId } from "@/lib/themes";
import { formatRevealHuman } from "@/lib/time";
import { draftRequiresUnlock, validateDraft, type LetterKind, type NormalizedDraft } from "@/lib/validation";
import { EnvelopeCard } from "./EnvelopeCard";
import {
  ArrowUpRight,
  Check,
  Copy,
  Heart,
  Lock,
  Plus,
  Shield,
  Sparkle,
  Trash,
  User,
  WhatsApp,
  XIcon,
} from "./icons";

interface LetterComposerProps {
  defaultKind: LetterKind;
  defaultTheme?: ThemeId;
  year: number;
  revealAt: string;
  siteUrl: string;
  emailConfigured: boolean;
}

type Phase = "idle" | "sealing";

type ShareVia = "whatsapp" | "copy" | "share";

interface AlertState {
  type: "error" | "info" | "success";
  text: string;
}

const UNLOCK_STORAGE_KEY = "dear2027.unlock.v1";

function StepTitle({ step, title, subtitle }: { step: number; title: string; subtitle?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-display text-[0.95rem] leading-none text-gold">
        {step}
      </span>
      <div>
        <h2 className="font-display text-[1.55rem] leading-none text-cream">{title}</h2>
        {subtitle ? <p className="mt-1.5 text-sm leading-relaxed text-mist">{subtitle}</p> : null}
      </div>
    </div>
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function LetterComposer({
  defaultKind,
  defaultTheme = "midnight",
  year,
  siteUrl,
  emailConfigured,
}: LetterComposerProps) {
  const router = useRouter();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const unlockRef = useRef<HTMLDivElement>(null);
  const scrollOnOpenRef = useRef(false);

  const [kind, setKind] = useState<LetterKind>(defaultKind);
  const [senderName, setSenderName] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [emails, setEmails] = useState<string[]>([""]);
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState<ThemeId>(defaultTheme);
  const [addWish, setAddWish] = useState(false);
  const [wishText, setWishText] = useState("");
  const [showName, setShowName] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [alert, setAlert] = useState<AlertState | null>(null);

  // Share-to-unlock state
  const [unlocked, setUnlocked] = useState(false);
  const [unlockToken, setUnlockToken] = useState<string | null>(null);
  const [pendingTheme, setPendingTheme] = useState<ThemeId | null>(() =>
    getTheme(defaultTheme).unlock ? defaultTheme : null,
  );
  const [showUnlock, setShowUnlock] = useState(() => Boolean(getTheme(defaultTheme).unlock));
  const [sharedVia, setSharedVia] = useState<ShareVia | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  // Restore a previous share-to-unlock pass on this device.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(UNLOCK_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { token?: unknown; expiresAt?: unknown };
      const expiresMs = typeof parsed.expiresAt === "string" ? Date.parse(parsed.expiresAt) : NaN;
      if (typeof parsed.token === "string" && parsed.token && Number.isFinite(expiresMs) && expiresMs > Date.now()) {
        setUnlockToken(parsed.token);
        setUnlocked(true);
      } else {
        window.localStorage.removeItem(UNLOCK_STORAGE_KEY);
      }
    } catch {
      // Ignore unreadable storage — the user can simply share again.
    }
  }, []);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!showUnlock || !scrollOnOpenRef.current) return;
    scrollOnOpenRef.current = false;
    const node = unlockRef.current;
    if (!node) return;
    node.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  }, [showUnlock]);

  const selectedTheme = getTheme(theme);
  const charCount = message.length;
  const trimmedMessageLength = message.trim().length;
  const trimmedEmails = useMemo(() => emails.map((e) => e.trim()).filter(Boolean), [emails]);

  const requiresUnlock =
    !unlocked &&
    (selectedTheme.unlock ||
      trimmedMessageLength > LIMITS.freeMessageChars ||
      (kind === "other" && trimmedEmails.length > LIMITS.freeRecipients));

  const busy = phase !== "idle";
  const maxChars =
    unlocked || charCount > LIMITS.freeMessageChars
      ? LIMITS.unlockedMessageChars
      : LIMITS.freeMessageChars;
  const overFreeLimit = charCount > LIMITS.freeMessageChars;

  const cleanSender = senderName.trim() || "You";
  const cleanRecipient = recipientName.trim() || "you";

  function openUnlockPanel(scroll = true) {
    if (showUnlock && unlockRef.current) {
      if (scroll) {
        unlockRef.current.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "center",
        });
      }
      return;
    }
    scrollOnOpenRef.current = scroll;
    setShowUnlock(true);
  }

  function chooseKind(next: LetterKind) {
    if (next === kind) return;
    setKind(next);
    setEmails([""]);
    setAlert(null);
  }

  function chooseTheme(next: ThemeId) {
    setTheme(next);
    if (getTheme(next).unlock && !unlocked) {
      setPendingTheme(next);
      openUnlockPanel(true);
    }
  }

  function setEmailAt(index: number, value: string) {
    setEmails((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addEmail() {
    if (!unlocked) {
      setAlert({
        type: "info",
        text: `Adding more recipients is free — share Dear 2027 with a friend to unlock up to ${LIMITS.unlockedRecipients} recipients.`,
      });
      openUnlockPanel(true);
      return;
    }
    setEmails((prev) => (prev.length >= LIMITS.unlockedRecipients ? prev : [...prev, ""]));
  }

  function removeEmail(index: number) {
    setEmails((prev) => prev.filter((_, i) => i !== index));
  }

  function markShared(via: ShareVia) {
    setSharedVia(via);
    setAlert(null);
  }

  async function copyInvite() {
    const text = unlockShareText(siteUrl);
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-9999px";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setSharedVia("copy");
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2600);
    } else {
      setAlert({
        type: "error",
        text: "Couldn't copy automatically — share on WhatsApp instead.",
      });
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({
        title: "Dear 2027",
        text: unlockShareText(siteUrl),
      });
      markShared("share");
    } catch {
      // The person closed the share sheet — nothing to do, they can try again.
    }
  }

  async function fireUnlockConfetti() {
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: selectedTheme.confetti,
        disableForReducedMotion: true,
      });
    } catch {
      // Confetti is a nice-to-have.
    }
  }

  async function confirmUnlock() {
    if (!sharedVia || unlocking) return;
    setUnlocking(true);
    setAlert(null);
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ via: sharedVia }),
      });
      const data = (await res.json().catch(() => null)) as
        | { token?: string; expiresAt?: string; error?: string }
        | null;
      if (!res.ok || !data?.token || !data?.expiresAt) {
        setAlert({ type: "error", text: data?.error || "Couldn't unlock right now. Please try again." });
        return;
      }
      try {
        window.localStorage.setItem(
          UNLOCK_STORAGE_KEY,
          JSON.stringify({ token: data.token, expiresAt: data.expiresAt }),
        );
      } catch {
        // Storage can fail in private modes; the unlock still works for this session.
      }
      setUnlockToken(data.token);
      setUnlocked(true);
      setShowUnlock(false);
      setSharedVia(null);
      setCopiedInvite(false);
      if (pendingTheme) {
        setTheme(pendingTheme);
        setPendingTheme(null);
      }
      setAlert({
        type: "success",
        text: emailConfigured
          ? `Unlocked! All 5 envelopes, ${LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters and up to ${LIMITS.unlockedRecipients} recipients are yours — free.`
          : `Unlocked! All 5 envelopes and up to ${LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters are yours — free.`,
      });
      void fireUnlockConfetti();
    } catch {
      setAlert({ type: "error", text: "Network hiccup — please check your connection and try again." });
    } finally {
      setUnlocking(false);
    }
  }

  async function sealLetter(draft: NormalizedDraft) {
    setPhase("sealing");
    try {
      const res = await fetch("/api/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, unlockToken: unlocked && unlockToken ? unlockToken : undefined }),
      });
      const data = (await res.json().catch(() => null)) as
        | { token?: string; error?: string; code?: string }
        | null;
      if (res.ok && data?.token) {
        router.push(`/sealed/${data.token}`);
        return;
      }
      if (res.status === 403 && data?.code === "UNLOCK_REQUIRED") {
        try {
          window.localStorage.removeItem(UNLOCK_STORAGE_KEY);
        } catch {
          // ignore
        }
        setPhase("idle");
        setUnlocked(false);
        setUnlockToken(null);
        setSharedVia(null);
        if (getTheme(draft.theme).unlock) setPendingTheme(draft.theme);
        setAlert({
          type: "info",
          text: "Your unlock needs a quick refresh — share Dear 2027 with a friend again to re-unlock. It's free.",
        });
        openUnlockPanel(true);
        return;
      }
      setPhase("idle");
      setAlert({
        type: "error",
        text: data?.error || "We couldn't seal your letter. Please try again.",
      });
    } catch {
      setPhase("idle");
      setAlert({ type: "error", text: "Network hiccup — please check your connection and try again." });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setAlert(null);

    const check = validateDraft({
      senderName,
      kind,
      recipientName: kind === "other" ? recipientName : "",
      emails: trimmedEmails,
      message,
      theme,
      publicWish: addWish ? wishText : "",
      publicName: addWish && showName,
      website: honeypotRef.current?.value ?? "",
    });

    if (!check.ok) {
      setAlert({ type: "error", text: check.error });
      return;
    }

    const draft = check.draft;
    if (draft.website) return;

    if (draftRequiresUnlock(draft) && !unlocked) {
      if (getTheme(draft.theme).unlock) setPendingTheme(draft.theme);
      setAlert({
        type: "info",
        text: "One quick step: share Dear 2027 with a friend to unlock this letter — it's free.",
      });
      openUnlockPanel(true);
      return;
    }

    await sealLetter(draft);
  }

  let buttonContent: ReactNode;
  if (phase === "sealing") {
    buttonContent = (
      <>
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#231804]/25 border-t-[#231804]" />
        Sealing your letter…
      </>
    );
  } else if (requiresUnlock) {
    buttonContent = (
      <>
        <Sparkle className="h-4 w-4" />
        Unlock to seal — free
      </>
    );
  } else {
    buttonContent = (
      <>
        <Lock className="h-4 w-4" />
        Seal my letter — free
      </>
    );
  }

  const previewBadge = requiresUnlock
    ? "Share to unlock"
    : selectedTheme.unlock
      ? "Unlocked"
      : "Free";

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      {/* ---------------------------- Form ---------------------------- */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="glass relative space-y-9 rounded-[2rem] p-5 sm:p-7 md:p-8"
      >
        {/* Honeypot */}
        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input ref={honeypotRef} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Step 1 — Who */}
        <section className="space-y-5">
          <StepTitle step={1} title="Who is this letter for?" />

          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-white/[0.025] p-1.5">
            <button
              type="button"
              aria-pressed={kind === "self"}
              onClick={() => chooseKind("self")}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                kind === "self"
                  ? "bg-gradient-to-b from-gold-soft to-gold text-[#231804] shadow-[0_8px_24px_-10px_rgba(242,200,121,0.55)]"
                  : "text-mist hover:bg-white/[0.05] hover:text-cream"
              }`}
            >
              <User className="h-4 w-4" />
              Future me
            </button>
            <button
              type="button"
              aria-pressed={kind === "other"}
              onClick={() => chooseKind("other")}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                kind === "other"
                  ? "bg-gradient-to-b from-gold-soft to-gold text-[#231804] shadow-[0_8px_24px_-10px_rgba(242,200,121,0.55)]"
                  : "text-mist hover:bg-white/[0.05] hover:text-cream"
              }`}
            >
              <Heart className="h-4 w-4" />
              Someone special
            </button>
          </div>

          <p className="field-hint">
            {kind === "self"
              ? `A promise, a hope, or a note to the person you'll be this time next year.`
              : "A midnight surprise for your partner, best friend, or someone you're grateful for."}
          </p>

          <div className={`grid gap-4 ${kind === "other" ? "sm:grid-cols-2" : ""}`}>
            <div>
              <label className="field-label" htmlFor="senderName">
                From <span className="font-normal text-mist-dim">Required</span>
              </label>
              <input
                id="senderName"
                name="senderName"
                className="field"
                value={senderName}
                onChange={(event) => setSenderName(event.target.value)}
                maxLength={LIMITS.senderNameChars}
                placeholder="Your name"
                autoComplete="name"
              />
            </div>
            {kind === "other" ? (
              <div>
                <label className="field-label" htmlFor="recipientName">
                  To <span className="font-normal text-mist-dim">Optional</span>
                </label>
                <input
                  id="recipientName"
                  name="recipientName"
                  className="field"
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  maxLength={LIMITS.recipientNameChars}
                  placeholder="Their name"
                  autoComplete="off"
                />
              </div>
            ) : null}
          </div>

          {emailConfigured ? (
            <div>
              <div className="field-label">
                <label htmlFor="email-0">
                  {kind === "self" ? "Your email" : "Their email"}{" "}
                  <span className="font-normal text-mist-dim">Optional</span>
                </label>
              </div>
              <div className="space-y-2.5">
                {emails.map((value, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      id={`email-${index}`}
                      type="email"
                      inputMode="email"
                      autoComplete={kind === "self" ? "email" : "off"}
                      className="field"
                      placeholder={
                        index === 0
                          ? kind === "self"
                            ? "you@example.com"
                            : "their@example.com"
                          : "another@example.com"
                      }
                      value={value}
                      onChange={(event) => setEmailAt(index, event.target.value)}
                    />
                    {kind === "other" && emails.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeEmail(index)}
                        aria-label={`Remove email ${index + 1}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-mist transition hover:border-rose-300/40 hover:text-rose-200"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              {kind === "other" && emails.length < LIMITS.unlockedRecipients ? (
                <button
                  type="button"
                  onClick={addEmail}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold transition hover:text-gold-soft"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add another recipient
                  {unlocked ? (
                    <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider">
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-gold/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider">
                      <Lock className="h-2.5 w-2.5" />
                      Share to unlock
                    </span>
                  )}
                </button>
              ) : null}

              <p className="field-hint mt-2">
                {kind === "self"
                  ? "We'll email your sealed link right away, plus a midnight reminder when the seal breaks."
                  : emails.length > 1
                    ? "We'll email each of them a sealed link as soon as you seal it."
                    : "We'll email them a sealed link as soon as you seal it. No email? Share your link on WhatsApp after sealing."}
              </p>
            </div>
          ) : (
            <p className="field-hint rounded-2xl border border-line bg-white/[0.02] px-4 py-3">
              {kind === "self"
                ? "After sealing, you'll get a private link to save — open it at midnight to read your letter."
                : "After sealing, you'll get a private link to send them on WhatsApp — it stays sealed until midnight."}
            </p>
          )}
        </section>

        <div className="divider-gold" />

        {/* Step 2 — Message */}
        <section className="space-y-4">
          <StepTitle
            step={2}
            title="Write your letter"
            subtitle={
              kind === "self"
                ? "Don't overthink it. Write like no one's reading — because no one is, until midnight."
                : "Say the thing you'd usually save for a perfect moment. This is the perfect moment."
            }
          />

          <div>
            <div className="field-label">
              <label htmlFor="message">Your message</label>
              <span
                className={`font-normal tabular-nums ${
                  !unlocked && overFreeLimit ? "text-gold" : "text-mist"
                }`}
              >
                {charCount.toLocaleString("en-IN")} / {maxChars.toLocaleString("en-IN")}
              </span>
            </div>
            <textarea
              id="message"
              name="message"
              className="field min-h-[190px]"
              rows={8}
              maxLength={LIMITS.unlockedMessageChars}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={
                kind === "self"
                  ? `Dear ${year}, …\n\nWhat do you hope I remember about tonight? What are you promising me?`
                  : `Dear ${cleanRecipient}, …\n\nTell them what they mean to you, and what you're wishing for them in ${year}.`
              }
              aria-describedby="message-hint"
            />
            <div id="message-hint" className="mt-2 space-y-1.5">
              {unlocked ? (
                <p className="field-hint">
                  Up to {LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters unlocked — enjoy the
                  room.
                </p>
              ) : overFreeLimit ? (
                <>
                  <p className="text-xs leading-relaxed text-gold-soft">
                    Over {LIMITS.freeMessageChars} characters — share Dear 2027 with a friend to unlock up
                    to {LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters.
                  </p>
                  <button
                    type="button"
                    onClick={() => openUnlockPanel(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold underline decoration-gold/40 underline-offset-4 transition hover:text-gold-soft"
                  >
                    <Sparkle className="h-3.5 w-3.5" />
                    Share to unlock — free
                  </button>
                </>
              ) : (
                <p className="field-hint">
                  Up to {LIMITS.freeMessageChars} characters free ·{" "}
                  {LIMITS.unlockedMessageChars.toLocaleString("en-IN")} when you share Dear 2027 with a
                  friend.
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="divider-gold" />

        {/* Step 3 — Envelope */}
        <section className="space-y-5">
          <StepTitle
            step={3}
            title="Choose your envelope"
            subtitle="This is what they'll see before midnight — and what opens when the seal breaks."
          />

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {THEMES.map((item) => {
              const selected = theme === item.id;
              const locked = item.unlock && !unlocked;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseTheme(item.id)}
                  className={`group relative flex flex-col gap-2 rounded-2xl border p-2.5 text-left transition ${
                    selected
                      ? "border-gold/70 bg-gold/[0.08] shadow-[0_0_0_3px_rgba(242,200,121,0.12)]"
                      : "border-line bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]"
                  }`}
                >
                  <span
                    className="relative block h-14 w-full overflow-hidden rounded-xl"
                    style={{ background: `linear-gradient(135deg, ${item.envelope}, ${item.envelope2})` }}
                  >
                    <span
                      className="absolute inset-x-0 top-0 block h-1/2"
                      style={{
                        background: `linear-gradient(180deg, ${item.flap}, ${item.flap2})`,
                        clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                      }}
                    />
                    <span
                      className="absolute left-1/2 top-1/2 block h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${item.seal2}, ${item.seal})`,
                        boxShadow: "0 2px 5px rgba(0,0,0,0.45)",
                      }}
                    />
                    <span
                      className="absolute inset-1.5 block rounded-lg border"
                      style={{ borderColor: withAlpha(item.accent, 0.28) }}
                    />
                  </span>
                  <span className="flex w-full items-center justify-between gap-1">
                    <span className="text-[0.82rem] font-semibold text-cream">{item.label}</span>
                    {locked ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full border border-gold/35 bg-gold/10 px-1.5 py-0.5 text-[0.56rem] font-bold uppercase tracking-wider text-gold">
                        <Lock className="h-2.5 w-2.5" />
                        Share
                      </span>
                    ) : (
                      <span className="rounded-full border border-white/15 px-1.5 py-0.5 text-[0.56rem] font-semibold uppercase tracking-wider text-mist">
                        Free
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="field-hint">
            {unlocked ? (
              <>
                <strong className="font-semibold text-emerald-200">Unlocked on this device.</strong> All 5
                envelopes, {LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters
                {emailConfigured ? ` and up to ${LIMITS.unlockedRecipients} recipients` : ""} — free, for{" "}
                {UNLOCK_TTL_DAYS} days.
              </>
            ) : (
              <>
                Midnight is free forever. Share Dear 2027 with a friend to unlock Golden, Rosé, Emerald
                &amp; Aurora envelopes, {LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters
                {emailConfigured ? ` and up to ${LIMITS.unlockedRecipients} recipients` : ""} —{" "}
                <strong className="font-semibold text-gold-soft">free</strong>.
              </>
            )}
          </p>

          {!unlocked && showUnlock ? (
            <div
              ref={unlockRef}
              className="relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/[0.15] via-gold/[0.06] to-transparent p-4 sm:p-5"
            >
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gold/20 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <p className="eyebrow inline-flex items-center gap-1.5 !text-gold">
                    <Sparkle className="h-3.5 w-3.5" />
                    Share to unlock · free
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowUnlock(false)}
                    aria-label="Close unlock panel"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-mist transition hover:border-white/25 hover:text-cream"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="mt-2 font-display text-[1.7rem] leading-tight text-cream">
                  Unlock all 5 envelopes — free
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-mist">
                  Dear 2027 has no payments, ever. Share it with one friend who&apos;d love to write a
                  letter too. That unlocks the Golden, Rosé, Emerald &amp; Aurora envelopes,{" "}
                  {LIMITS.unlockedMessageChars.toLocaleString("en-IN")} characters
                  {emailConfigured ? ` and up to ${LIMITS.unlockedRecipients} email recipients` : ""} for{" "}
                  {UNLOCK_TTL_DAYS} days on this device.
                </p>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <a
                    href={whatsappUrl(unlockShareText(siteUrl))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => markShared("whatsapp")}
                    className="btn btn-gold btn-sm w-full"
                  >
                    <WhatsApp className="h-4 w-4" />
                    Share on WhatsApp
                  </a>
                  <button type="button" onClick={copyInvite} className="btn btn-ghost btn-sm w-full">
                    {copiedInvite ? (
                      <Check className="h-4 w-4 text-emerald-300" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copiedInvite ? "Invite copied!" : "Copy invite"}
                  </button>
                  {canNativeShare ? (
                    <button
                      type="button"
                      onClick={nativeShare}
                      className="btn btn-ghost btn-sm w-full sm:col-span-2"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                      Share with another app
                    </button>
                  ) : null}
                </div>

                {sharedVia ? (
                  <div className="mt-4 rounded-xl border border-gold/30 bg-black/25 p-3.5">
                    <p className="text-xs leading-relaxed text-gold-soft">
                      {sharedVia === "whatsapp"
                        ? "WhatsApp opened with your invite — send it to a friend."
                        : sharedVia === "copy"
                          ? "Invite copied — paste it to a friend."
                          : "Thanks for sharing!"}{" "}
                      Once it&apos;s sent, tap below and everything unlocks instantly.
                    </p>
                    <button
                      type="button"
                      onClick={confirmUnlock}
                      disabled={unlocking}
                      className="btn btn-gold btn-sm mt-3 w-full"
                    >
                      {unlocking ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#231804]/25 border-t-[#231804]" />
                          Unlocking…
                        </>
                      ) : (
                        <>
                          <Check className="h-4 w-4" />
                          I&apos;ve shared it — unlock everything
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-mist">
                    Pick WhatsApp or copy the invite first — then you can unlock everything.
                  </p>
                )}

                <p className="mt-3 flex items-start gap-1.5 text-[0.7rem] leading-relaxed text-mist-dim">
                  <Shield className="mt-0.5 h-3 w-3 shrink-0" />
                  Honor system — we never track who you share it with. The unlock lasts {UNLOCK_TTL_DAYS}{" "}
                  days on this device.
                </p>
              </div>
            </div>
          ) : null}
        </section>

        <div className="divider-gold" />

        {/* Step 4 — Wall wish */}
        <section className="space-y-4">
          <label className="flex cursor-pointer select-none items-start gap-3">
            <input
              type="checkbox"
              checked={addWish}
              onChange={(event) => setAddWish(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#f2c879]"
            />
            <span>
              <span className="block text-sm font-semibold text-cream">
                Add a wish to the public Wall of Hopes
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-mist">
                Optional. A short line shown publicly with your name or anonymously — never your
                letter.
              </span>
            </span>
          </label>

          {addWish ? (
            <div className="space-y-3 rounded-2xl border border-line bg-white/[0.025] p-4">
              <div>
                <div className="field-label">
                  <label htmlFor="publicWish">Your wish for {year}</label>
                  <span className="font-normal tabular-nums text-mist">
                    {wishText.length}/{LIMITS.publicWishChars}
                  </span>
                </div>
                <textarea
                  id="publicWish"
                  className="field min-h-[84px]"
                  maxLength={LIMITS.publicWishChars}
                  rows={3}
                  value={wishText}
                  onChange={(event) => setWishText(event.target.value)}
                  placeholder="e.g. More courage, less scrolling, and that trip I keep talking about."
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-mist">
                <input
                  type="checkbox"
                  checked={showName}
                  onChange={(event) => setShowName(event.target.checked)}
                  className="h-3.5 w-3.5 accent-[#f2c879]"
                />
                Show my name ({cleanSender}) — otherwise it appears as Anonymous
              </label>
            </div>
          ) : null}
        </section>

        {/* Submit */}
        <div className="space-y-4">
          {alert ? (
            <div
              role={alert.type === "error" ? "alert" : "status"}
              className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
                alert.type === "error"
                  ? "border-rose-300/35 bg-rose-400/10 text-rose-100"
                  : alert.type === "success"
                    ? "border-emerald-300/35 bg-emerald-400/10 text-emerald-100"
                    : "border-gold/35 bg-gold/10 text-gold-soft"
              }`}
            >
              {alert.text}
            </div>
          ) : null}

          <button type="submit" disabled={busy} className="btn btn-gold btn-lg w-full text-base">
            {buttonContent}
          </button>

          <p className="text-center text-xs leading-relaxed text-mist">
            {requiresUnlock
              ? "Share Dear 2027 with one friend — no payment, ever."
              : `No account needed · Opens ${formatRevealHuman(year)} · Private until then`}
          </p>

          <p className="text-center text-[0.7rem] leading-relaxed text-mist-dim">
            By sealing a letter you agree to our{" "}
            <Link href="/terms" className="underline underline-offset-2 hover:text-mist">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-mist">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </form>

      {/* --------------------------- Preview --------------------------- */}
      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="glass relative overflow-hidden rounded-[2rem] p-5 sm:p-6">
          <div className="mb-1 flex items-center justify-between gap-3">
            <span className="eyebrow !text-[0.62rem]">Live preview</span>
            <span
              className={`rounded-full border px-2.5 py-1 text-[0.7rem] ${
                requiresUnlock
                  ? "border-gold/40 bg-gold/10 text-gold-soft"
                  : "border-line text-mist"
              }`}
            >
              {selectedTheme.label} · {previewBadge}
            </span>
          </div>

          <div className="mx-auto max-w-[290px] px-1 py-3 lg:max-w-[320px]">
            <EnvelopeCard
              theme={selectedTheme}
              year={year}
              recipientLabel={kind === "self" ? "my future self" : cleanRecipient}
              title={kind === "self" ? `Dear ${year}` : `Dear ${cleanRecipient}`}
              preview={message.trim() || "Your words will live here, sealed until midnight."}
            />
          </div>

          <div className="divider-gold my-3" />

          <div className="hidden lg:block" style={themeVars(selectedTheme)}>
            <div className="letter-paper !rounded-2xl">
              <div className="letter-paper-inner p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="letter-kicker">
                    To {kind === "self" ? "future me" : cleanRecipient}
                  </span>
                  <span className="letter-kicker">{selectedTheme.label}</span>
                </div>
                <p className="mt-3 min-h-[5.4rem] overflow-hidden whitespace-pre-wrap break-words font-display text-[1.18rem] leading-snug [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:4] [color:var(--th-paper-ink)]">
                  {message.trim() ||
                    `Dear ${kind === "self" ? year : cleanRecipient}, …`}
                </p>
                <div className="mt-3 flex justify-end">
                  <span className="letter-sign">— {cleanSender}</span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-mist">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
            Sealed with a private link. Nobody can peek before midnight — not even you.
          </p>
        </div>
      </aside>
    </div>
  );
}
