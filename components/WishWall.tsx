"use client";

import { useRef, useState, type FormEvent } from "react";
import { Check, Plus, Sparkle, WhatsApp } from "./icons";
import { WishCard } from "./WishCard";
import { LIMITS } from "@/lib/config";
import { wallInviteText, whatsappUrl } from "@/lib/share";
import type { WishRow } from "@/lib/store";

interface WishWallProps {
  initialWishes: WishRow[];
  initialTotal: number;
  year: number;
  pageSize: number;
  siteUrl: string;
}

interface AlertState {
  type: "error" | "success";
  text: string;
}

export function WishWall({
  initialWishes,
  initialTotal,
  year,
  pageSize,
  siteUrl,
}: WishWallProps) {
  const [wishes, setWishes] = useState<WishRow[]>(initialWishes);
  const [total, setTotal] = useState(initialTotal);
  const [serverOffset, setServerOffset] = useState(initialWishes.length);
  const [hasMore, setHasMore] = useState(initialWishes.length < initialTotal);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setAlert(null);

    const trimmed = text.replace(/\s+/g, " ").trim();
    if (trimmed.length < 3) {
      setAlert({ type: "error", text: "Write at least a few words for your wish." });
      return;
    }
    if (trimmed.length > LIMITS.publicWishChars) {
      setAlert({
        type: "error",
        text: `Keep your wish under ${LIMITS.publicWishChars} characters.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          author: author.trim(),
          website: honeypotRef.current?.value ?? "",
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { wish?: WishRow; error?: string }
        | null;
      if (!res.ok || !data?.wish) {
        setAlert({
          type: "error",
          text: data?.error || "Couldn't pin your wish right now. Please try again.",
        });
        return;
      }
      const wish = data.wish;
      setWishes((prev) => [wish, ...prev.filter((w) => w.id !== wish.id)]);
      setTotal((prev) => prev + 1);
      setText("");
      setAuthor("");
      setAlert({
        type: "success",
        text: "Your wish is pinned to the wall ✨ Share it with a friend who needs a little hope.",
      });
    } catch {
      setAlert({
        type: "error",
        text: "Network hiccup — please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setLoadError(null);
    try {
      const res = await fetch(`/api/wishes?offset=${serverOffset}&limit=${pageSize}`);
      const data = (await res.json().catch(() => null)) as
        | { wishes?: WishRow[]; total?: number; hasMore?: boolean; error?: string }
        | null;
      if (!res.ok || !data?.wishes) {
        throw new Error(data?.error || "Couldn't load more wishes.");
      }
      const incoming = data.wishes;
      setWishes((prev) => {
        const known = new Set(prev.map((w) => w.id));
        return [...prev, ...incoming.filter((w) => !known.has(w.id))];
      });
      setServerOffset((prev) => prev + incoming.length);
      if (typeof data.total === "number") setTotal(data.total);
      setHasMore(Boolean(data.hasMore));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Couldn't load more wishes.");
    } finally {
      setLoadingMore(false);
    }
  }

  const shareHref = whatsappUrl(wallInviteText(year, siteUrl));

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,350px)_minmax(0,1fr)] lg:gap-10">
      {/* ------------------------------ Form ------------------------------ */}
      <div className="space-y-4 lg:sticky lg:top-24">
        <form onSubmit={handleSubmit} noValidate className="glass relative rounded-[2rem] p-5 sm:p-6">
          <p className="eyebrow">Add your wish</p>
          <h2 className="mt-2 font-display text-[1.9rem] leading-tight text-cream">
            Hoping for something in {year}?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mist">
            One line. A hundred and something strangers nodding along.
          </p>

          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="wish-website">Website</label>
            <input
              ref={honeypotRef}
              id="wish-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="mt-5">
            <div className="field-label">
              <label htmlFor="wish-text">Your wish</label>
              <span className="font-normal tabular-nums text-mist">
                {text.length}/{LIMITS.publicWishChars}
              </span>
            </div>
            <textarea
              id="wish-text"
              name="wish-text"
              className="field min-h-[112px]"
              rows={4}
              maxLength={LIMITS.publicWishChars}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={`e.g. More courage, less scrolling, and that trip I keep talking about.`}
            />
          </div>

          <div className="mt-4">
            <label className="field-label" htmlFor="wish-author">
              Display name <span className="font-normal text-mist-dim">Optional</span>
            </label>
            <input
              id="wish-author"
              name="wish-author"
              className="field"
              maxLength={LIMITS.wallAuthorChars}
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              placeholder="Anonymous"
              autoComplete="off"
            />
            <p className="field-hint mt-1.5">Leave it empty to stay anonymous.</p>
          </div>

          {alert ? (
            <div
              role={alert.type === "error" ? "alert" : "status"}
              className={`mt-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
                alert.type === "error"
                  ? "border-rose-300/35 bg-rose-400/10 text-rose-100"
                  : "border-emerald-300/35 bg-emerald-400/10 text-emerald-100"
              }`}
            >
              {alert.type === "success" ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Sparkle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{alert.text}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-gold mt-5 w-full"
          >
            {submitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#231804]/25 border-t-[#231804]" />
                Pinning your wish…
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Pin my wish
              </>
            )}
          </button>

          <p className="mt-3 text-center text-[0.7rem] leading-relaxed text-mist-dim">
            Wishes are public and appear as soon as you post. Never share private details.
          </p>
        </form>

        <div className="glass rounded-[1.6rem] p-5">
          <p className="text-sm font-semibold text-cream">Know someone who needs a little hope?</p>
          <p className="mt-1.5 text-xs leading-relaxed text-mist">
            Send them the wall — or better, challenge them to write a sealed letter for {year}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={shareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-wa btn-sm"
            >
              <WhatsApp className="h-4 w-4" />
              Share the wall
            </a>
          </div>
        </div>
      </div>

      {/* ------------------------------ Wall ------------------------------ */}
      <div>
        {wishes.length > 0 ? (
          <div className="columns-1 gap-4 sm:columns-2">
            {wishes.map((wish, index) => (
              <WishCard key={wish.id} wish={wish} index={index} />
            ))}
          </div>
        ) : (
          <div className="glass flex min-h-[280px] flex-col items-center justify-center rounded-[2rem] border-dashed p-8 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
              <Sparkle className="h-5 w-5" />
            </span>
            <p className="mt-4 font-display text-3xl text-cream">The wall is quiet for now.</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-mist">
              Be the first to leave a wish for {year}. Someone out there is hoping for the exact
              same thing you are.
            </p>
          </div>
        )}

        {wishes.length > 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3">
            {loadError ? (
              <p className="text-sm text-rose-200" role="alert">
                {loadError}
              </p>
            ) : null}
            {hasMore ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="btn btn-ghost"
              >
                {loadingMore ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/25 border-t-current" />
                    Gathering more wishes…
                  </>
                ) : (
                  <>Show more wishes</>
                )}
              </button>
            ) : (
              <p className="text-xs text-mist-dim">
                {total > 1
                  ? `That's all ${total} wishes for ${year} — for now. Add yours above ✨`
                  : `That's the whole wall so far. Add yours above ✨`}
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
