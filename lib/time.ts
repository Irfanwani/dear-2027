export const IST_TIME_ZONE = "Asia/Kolkata";
const IST_OFFSET_MS = 330 * 60 * 1000;

/** Current calendar year in IST. */
export function getIstYear(now: Date = new Date()): number {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  return ist.getUTCFullYear();
}

/**
 * The year the site is currently writing towards.
 * Between Jan 1 and Dec 31 it is always next year: writing on Dec 26, 2026
 * targets 2027; from the first second of Jan 1, 2027 it targets 2028.
 */
export function getTargetYear(now: Date = new Date()): number {
  return getIstYear(now) + 1;
}

/** Exact moment the vault opens: 00:00:00 IST on Jan 1 of `year`. */
export function getRevealAt(year: number): Date {
  // Jan 1 00:00 IST === Dec 31 18:30 UTC of the previous year.
  return new Date(Date.UTC(year, 0, 1, 0, 0, 0) - IST_OFFSET_MS);
}

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export function getRemaining(revealAtMs: number, nowMs: number): Remaining {
  const totalMs = Math.max(0, revealAtMs - nowMs);
  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, totalMs };
}

export function isRevealed(revealAtIso: string, now: Date = new Date()): boolean {
  return now.getTime() >= new Date(revealAtIso).getTime();
}

export function formatIstDate(
  input: string | Date,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-IN", { timeZone: IST_TIME_ZONE, ...opts }).format(date);
}

export function formatIstDateTime(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/** "12:00 AM IST · Jan 1, 2027" */
export function formatRevealHuman(year: number): string {
  return `12:00 AM IST · Jan 1, ${year}`;
}

/** Google Calendar all-day-ish event at midnight IST (18:30 UTC). */
export function googleCalendarUrl(input: {
  title: string;
  details: string;
  revealAtIso: string;
}): string {
  const start = new Date(input.revealAtIso);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: input.details,
    ctz: IST_TIME_ZONE,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function isoNoMs(date: Date = new Date()): string {
  return date.toISOString();
}
