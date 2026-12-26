"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getRemaining } from "@/lib/time";

interface CountdownProps {
  revealAt: string;
  initialNow: number;
  variant?: "default" | "compact" | "large";
  className?: string;
}

export function Countdown({ revealAt, initialNow, variant = "default", className = "" }: CountdownProps) {
  const revealMs = useMemo(() => new Date(revealAt).getTime(), [revealAt]);
  const [now, setNow] = useState(initialNow);
  const refreshed = useRef(false);
  const router = useRouter();

  useEffect(() => {
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= revealMs && !refreshed.current) {
        refreshed.current = true;
        router.refresh();
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [revealMs, router]);

  const remaining = getRemaining(revealMs, now);
  const cells = [
    { label: "Days", value: remaining.days },
    { label: "Hours", value: remaining.hours },
    { label: "Minutes", value: remaining.minutes },
    { label: "Seconds", value: remaining.seconds },
  ];

  const variantClass =
    variant === "compact" ? " countdown--compact" : variant === "large" ? " countdown--large" : "";

  return (
    <div
      className={`countdown${variantClass}${className ? ` ${className}` : ""}`}
      role="timer"
      aria-label={`${remaining.days} days, ${remaining.hours} hours and ${remaining.minutes} minutes until midnight`}
    >
      {cells.map((cell) => (
        <div className="cd-cell" key={cell.label}>
          <span className="cd-num">{String(cell.value).padStart(2, "0")}</span>
          <span className="cd-unit">{cell.label}</span>
        </div>
      ))}
    </div>
  );
}
