"use client";

import { useId } from "react";
import { withAlpha } from "@/lib/envelope-svg";
import { themeVars, type LetterTheme } from "@/lib/themes";

interface EnvelopeCardProps {
  theme: LetterTheme;
  year: number;
  recipientLabel?: string;
  title?: string;
  preview?: string;
  open?: boolean;
  floating?: boolean;
  wiggle?: boolean;
  calling?: boolean;
  clickable?: boolean;
  onOpen?: () => void;
  className?: string;
}

function SparkGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z" fill="currentColor" />
    </svg>
  );
}

export function EnvelopeCard({
  theme,
  year,
  recipientLabel = "you",
  title,
  preview = "I hope this year kept every promise you made to yourself.",
  open = false,
  floating = false,
  wiggle = false,
  calling = false,
  clickable = false,
  onOpen,
  className = "",
}: EnvelopeCardProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const sealText = String(year).slice(-2);
  const heading = title ?? `Dear ${year}`;
  const interactive = Boolean(onOpen) || clickable;

  const classes = [
    "env-scene",
    open ? "is-open" : "",
    floating ? "is-floating" : "",
    wiggle ? "is-wiggle" : "",
    calling ? "is-calling" : "",
    interactive ? "is-clickable" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={classes}
      style={themeVars(theme)}
      onClick={onOpen}
      role={onOpen ? "button" : undefined}
      tabIndex={onOpen ? 0 : undefined}
      aria-label={onOpen ? "Break the seal and open the letter" : undefined}
      onKeyDown={
        onOpen
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpen();
              }
            }
          : undefined
      }
    >
      <div className="env-shadow" aria-hidden="true" />

      <div className="env-sparkles" aria-hidden="true">
        <span className="spark spark--1">
          <SparkGlyph />
        </span>
        <span className="spark spark--2">
          <SparkGlyph />
        </span>
        <span className="spark spark--3">
          <SparkGlyph />
        </span>
        <span className="spark spark--4">
          <SparkGlyph />
        </span>
      </div>

      <div className="env-float" aria-hidden="true">
        <div className="env">
          <div className="env-back" />
          <div className="env-lining" />

          <div className="env-letter">
            <span className="env-letter-kicker">To {recipientLabel}</span>
            <span className="env-letter-title">{heading}</span>
            <span className="env-letter-body">{preview}</span>
          </div>

          <div className="env-front">
            <svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={`front-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.envelope} />
                  <stop offset="55%" stopColor={theme.envelope} />
                  <stop offset="100%" stopColor={theme.envelope2} />
                </linearGradient>
              </defs>
              <path
                d="M0 0 L150 92 L300 0 L300 200 L0 200 Z"
                fill={`url(#front-${uid})`}
              />
              <path
                d="M0 0 L150 92 L300 0"
                fill="none"
                stroke={withAlpha(theme.ink, 0.14)}
                strokeWidth="1.2"
              />
              <rect
                x="5"
                y="-60"
                width="290"
                height="254"
                rx="14"
                fill="none"
                stroke={withAlpha(theme.accent, 0.24)}
                strokeWidth="1"
              />
            </svg>
          </div>

          <div className="env-flap">
            <svg viewBox="0 0 300 122" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={`flap-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.flap} />
                  <stop offset="100%" stopColor={theme.flap2} />
                </linearGradient>
              </defs>
              <path d="M0 0 H300 L150 122 Z" fill={`url(#flap-${uid})`} />
              <path
                d="M0 0 L150 122 L300 0"
                fill="none"
                stroke={withAlpha(theme.ink, 0.16)}
                strokeWidth="1.2"
              />
            </svg>
          </div>

          <div className="env-seal" aria-hidden="true">
            {sealText}
          </div>
        </div>
      </div>
    </div>
  );
}
