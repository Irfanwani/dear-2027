"use client";

import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CONTACT_EMAIL, LIMITS, PREMIUM_MRP_INR, PREMIUM_PRICE_INR } from "@/lib/config";
import { withAlpha } from "@/lib/envelope-svg";
import { THEMES, getTheme, themeVars, type ThemeId } from "@/lib/themes";
import { formatRevealHuman } from "@/lib/time";
import { draftRequiresPremium, validateDraft, type LetterKind, type NormalizedDraft } from "@/lib/validation";
import { EnvelopeCard } from "./EnvelopeCard";
import {
  Heart,
  Lock,
  Plus,
  Shield,
  Sparkle,
  Trash,
  User,
  XIcon,
} from "./icons";

interface LetterComposerProps {
  defaultKind: LetterKind;
  defaultTheme?: ThemeId;
  year: number;
  revealAt: string;
  siteUrl: string;
  payments: { configured: boolean; demo: boolean };
  emailConfigured: boolean;
}

interface RazorpaySuccessResponse {
  razorpay_payment_id?: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: (payload: unknown) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

type Phase = "idle" | "order" | "checkout" | "sealing";

interface AlertState {
  type: "error" | "info" | "success";
  text: string;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpay = "true";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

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

export function LetterComposer({
  defaultKind,
  defaultTheme = "midnight",
  year,
  revealAt,
  payments,
  emailConfigured,
}: LetterComposerProps) {
  const router = useRouter();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const paidRef = useRef(false);
  const claimingRef = useRef(false);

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

  const selectedTheme = getTheme(theme);
  const charCount = message.length;
  const trimmedMessageLength = message.trim().length;
  const trimmedEmails = useMemo(() => emails.map((e) => e.trim()).filter(Boolean), [emails]);

  const requiresPremium =
    selectedTheme.premium ||
    trimmedMessageLength > LIMITS.freeMessageChars ||
    (kind === "other" && trimmedEmails.length > LIMITS.freeRecipients);

  const premiumUnavailable = requiresPremium && !payments.configured && !payments.demo;
  const busy = phase !== "idle";
  const maxChars = requiresPremium ? LIMITS.premiumMessageChars : LIMITS.freeMessageChars;

  const cleanSender = senderName.trim() || "You";
  const cleanRecipient = recipientName.trim() || "you";

  function chooseKind(next: LetterKind) {
    if (next === kind) return;
    setKind(next);
    setEmails([""]);
    setAlert(null);
  }

  function setEmailAt(index: number, value: string) {
    setEmails((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addEmail() {
    setEmails((prev) => (prev.length >= LIMITS.premiumRecipients ? prev : [...prev, ""]));
  }

  function removeEmail(index: number) {
    setEmails((prev) => prev.filter((_, i) => i !== index));
  }

  async function sealFree(draft: NormalizedDraft) {
    setPhase("sealing");
    try {
      const res = await fetch("/api/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await res.json().catch(() => null)) as
        | { token?: string; error?: string; code?: string }
        | null;
      if (res.ok && data?.token) {
        router.push(`/sealed/${data.token}`);
        return;
      }
      if (res.status === 402 && data?.code === "PREMIUM_REQUIRED") {
        setPhase("idle");
        await startPremiumCheckout(draft);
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

  async function claimPremium(payload: Record<string, unknown>) {
    setPhase("sealing");
    try {
      const res = await fetch("/api/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as
        | { token?: string; error?: string; code?: string }
        | null;
      if (res.ok && data?.token) {
        router.push(`/sealed/${data.token}`);
        return;
      }
      claimingRef.current = false;
      setPhase("idle");
      setAlert({
        type: "error",
        text:
          data?.error ||
          `We couldn't confirm your payment. If money was deducted, write to ${CONTACT_EMAIL} and we'll fix it right away.`,
      });
    } catch {
      claimingRef.current = false;
      setPhase("idle");
      setAlert({
        type: "error",
        text: `We couldn't confirm your payment. If money was deducted, write to ${CONTACT_EMAIL} and we'll fix it right away.`,
      });
    }
  }

  async function startPremiumCheckout(draft: NormalizedDraft) {
    setPhase("order");
    setAlert(null);
    try {
      const res = await fetch("/api/pay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await res.json().catch(() => null)) as
        | {
            orderId?: string;
            razorpayOrderId?: string;
            keyId?: string;
            amount?: number;
            currency?: string;
            demo?: boolean;
            error?: string;
            code?: string;
          }
        | null;

      if (!res.ok || !data?.orderId) {
        setPhase("idle");
        setAlert({
          type: data?.code === "PAYMENTS_NOT_CONFIGURED" ? "info" : "error",
          text: data?.error || "We couldn't start checkout. Please try again.",
        });
        return;
      }

      if (data.demo) {
        await new Promise((resolve) => window.setTimeout(resolve, 700));
        await claimPremium({ orderId: data.orderId, demo: true });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setPhase("idle");
        setAlert({
          type: "error",
          text: "Couldn't load Razorpay checkout. Check your connection and try again.",
        });
        return;
      }

      setPhase("checkout");
      paidRef.current = false;
      claimingRef.current = false;

      const checkout = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: `Dear ${year}`,
        description: "Premium sealed letter",
        order_id: data.razorpayOrderId,
        prefill: { name: draft.senderName },
        notes: { orderId: data.orderId },
        theme: { color: "#f2c879" },
        handler: (response: RazorpaySuccessResponse) => {
          paidRef.current = true;
          claimingRef.current = true;
          setPhase("sealing");
          void claimPremium({
            orderId: data.orderId,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: () => {
            if (!claimingRef.current && !paidRef.current) {
              setPhase("idle");
              setAlert({
                type: "info",
                text: "Payment cancelled — your letter isn't sealed yet. Try again, or pick the free Midnight envelope.",
              });
            }
          },
        },
      });

      checkout.on("payment.failed", (payload: unknown) => {
        if (claimingRef.current) return;
        const description = (payload as { error?: { description?: string } } | null)?.error
          ?.description;
        setPhase("idle");
        setAlert({
          type: "error",
          text:
            description ||
            "The payment didn't go through. Nothing was charged — please try again.",
        });
      });

      checkout.open();
    } catch {
      setPhase("idle");
      setAlert({
        type: "error",
        text: "We couldn't start checkout. Please check your connection and try again.",
      });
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

    if (draftRequiresPremium(draft)) {
      await startPremiumCheckout(draft);
    } else {
      await sealFree(draft);
    }
  }

  let buttonContent: ReactNode;
  if (phase === "order") {
    buttonContent = (
      <>
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#231804]/25 border-t-[#231804]" />
        Opening secure checkout…
      </>
    );
  } else if (phase === "checkout") {
    buttonContent = (
      <>
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#231804]/25 border-t-[#231804]" />
        Waiting for payment…
      </>
    );
  } else if (phase === "sealing") {
    buttonContent = (
      <>
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#231804]/25 border-t-[#231804]" />
        Sealing your letter…
      </>
    );
  } else if (requiresPremium) {
    buttonContent = (
      <>
        <Sparkle className="h-4 w-4" />
        Seal with Premium — ₹{PREMIUM_PRICE_INR}
        <span className="ml-1 text-[0.78em] font-medium opacity-55 line-through">
          ₹{PREMIUM_MRP_INR}
        </span>
      </>
    );
  } else {
    buttonContent = (
      <>
        <Lock className="h-4 w-4" />
        Seal my letter — Free
      </>
    );
  }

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

              {kind === "other" && emails.length < LIMITS.premiumRecipients ? (
                <button
                  type="button"
                  onClick={addEmail}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold transition hover:text-gold-soft"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add another recipient
                  <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider">
                    Premium
                  </span>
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
                  charCount > maxChars
                    ? "text-rose-300"
                    : charCount > LIMITS.freeMessageChars
                      ? "text-gold"
                      : "text-mist"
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
              maxLength={LIMITS.premiumMessageChars}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={
                kind === "self"
                  ? `Dear ${year}, …\n\nWhat do you hope I remember about tonight? What are you promising me?`
                  : `Dear ${cleanRecipient}, …\n\nTell them what they mean to you, and what you're wishing for them in ${year}.`
              }
              aria-describedby="message-hint"
            />
            <p id="message-hint" className="field-hint mt-2">
              {charCount > LIMITS.freeMessageChars
                ? `Over ${LIMITS.freeMessageChars} characters — Premium unlocks up to ${LIMITS.premiumMessageChars.toLocaleString("en-IN")} characters.`
                : `Up to ${LIMITS.freeMessageChars} characters free · ${LIMITS.premiumMessageChars.toLocaleString("en-IN")} with Premium.`}
            </p>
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
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTheme(item.id)}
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
                    {item.premium ? (
                      <span className="rounded-full border border-gold/35 bg-gold/10 px-1.5 py-0.5 text-[0.56rem] font-bold uppercase tracking-wider text-gold">
                        Prem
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
            Midnight is free.{" "}
            <strong className="font-semibold text-gold-soft">Premium (₹{PREMIUM_PRICE_INR})</strong>{" "}
            unlocks Golden, Rosé, Emerald &amp; Aurora envelopes, 2,500 characters and up to{" "}
            {LIMITS.premiumRecipients} recipients.
          </p>

          {premiumUnavailable ? (
            <div
              role="status"
              className="flex items-start gap-3 rounded-2xl border border-gold/35 bg-gold/[0.08] px-4 py-3 text-sm leading-relaxed text-gold-soft"
            >
              <Shield className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Premium checkout isn&apos;t open yet. Pick the free{" "}
                <button
                  type="button"
                  onClick={() => setTheme("midnight")}
                  className="font-semibold underline underline-offset-4"
                >
                  Midnight envelope
                </button>{" "}
                and keep your letter under {LIMITS.freeMessageChars} characters to seal it for free.
              </span>
            </div>
          ) : null}

          {payments.demo ? (
            <p className="field-hint rounded-2xl border border-sky-400/25 bg-sky-400/[0.06] px-4 py-3 text-sky-100/80">
              Demo mode is on: Premium checkout is simulated locally and no real payment is taken.
            </p>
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
              role="alert"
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

          <button
            type="submit"
            disabled={busy || premiumUnavailable}
            className="btn btn-gold btn-lg w-full text-base"
          >
            {buttonContent}
          </button>

          <p className="text-center text-xs leading-relaxed text-mist">
            {requiresPremium
              ? `Secure checkout via Razorpay · UPI, cards & netbanking · One-time ₹${PREMIUM_PRICE_INR}`
              : `No account needed · Opens ${formatRevealHuman(year)} · Private until then`}
          </p>

          {premiumUnavailable ? (
            <p className="text-center text-xs leading-relaxed text-gold-soft/90">
              Premium isn&apos;t available right now — switch to the free Midnight envelope to seal
              your letter.
            </p>
          ) : null}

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
            <span className="rounded-full border border-line px-2.5 py-1 text-[0.7rem] text-mist">
              {selectedTheme.label}
              {selectedTheme.premium ? " · Premium" : " · Free"}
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
