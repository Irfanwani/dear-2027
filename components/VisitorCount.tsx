"use client";

import { useEffect, useState } from "react";
import { Users } from "./icons";

const VISITOR_STORAGE_KEY = "dear2027.visitor.v1";

interface VisitorCountProps {
  /** Server-rendered total so the badge is visible before hydration. */
  initialCount: number | null;
}

/**
 * Honest, first-party visitor counter.
 *
 * The first time this browser loads the site it POSTs so the server can record
 * a salted IP hash; after that it only reads the total. Nothing is faked — it
 * simply counts unique visitors so far.
 */
export function VisitorCount({ initialCount }: VisitorCountProps) {
  const [count, setCount] = useState<number | null>(initialCount);

  useEffect(() => {
    let cancelled = false;
    let alreadyCounted = false;
    try {
      alreadyCounted = Boolean(window.localStorage.getItem(VISITOR_STORAGE_KEY));
    } catch {
      alreadyCounted = false;
    }

    async function sync() {
      try {
        const res = await fetch("/api/visitors", {
          method: alreadyCounted ? "GET" : "POST",
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as { count?: unknown } | null;
        if (cancelled || !res.ok) return;
        const next = typeof data?.count === "number" ? data.count : NaN;
        if (!Number.isFinite(next) || next < 0) return;
        setCount(Math.floor(next));
        if (!alreadyCounted) {
          try {
            window.localStorage.setItem(VISITOR_STORAGE_KEY, "1");
          } catch {
            // Private modes may block storage; the server still counted the visit.
          }
        }
      } catch {
        // Network hiccup — keep whatever the server rendered (or hide the badge).
      }
    }

    void sync();
    return () => {
      cancelled = true;
    };
  }, []);

  if (count === null) return null;

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[0.7rem] font-medium tabular-nums text-mist sm:text-xs"
      title="People who have visited Dear 2027 so far"
    >
      <Users className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
      <span
        aria-label={`${count.toLocaleString("en-IN")} ${count === 1 ? "person has" : "people have"} visited Dear 2027 so far`}
      >
        {count.toLocaleString("en-IN")}
      </span>
      <span className="hidden md:inline" aria-hidden="true">
        visited
      </span>
    </span>
  );
}
