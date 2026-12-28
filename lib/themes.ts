import type { CSSProperties } from "react";

export type ThemeId = "midnight" | "gold" | "rose" | "emerald" | "aurora";

export interface LetterTheme {
  id: ThemeId;
  label: string;
  /** True when the envelope is unlocked by sharing Dear 2027 with a friend. */
  unlock: boolean;
  blurb: string;
  /** Page / ambient background */
  bg: string;
  bg2: string;
  glow1: string;
  glow2: string;
  /** Text on the dark themed surface */
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  /** Envelope */
  envelope: string;
  envelope2: string;
  flap: string;
  flap2: string;
  lining: string;
  seal: string;
  seal2: string;
  sealInk: string;
  /** Letter paper */
  paper: string;
  paper2: string;
  paperInk: string;
  paperMuted: string;
  /** Confetti + story card */
  confetti: string[];
  storyFrom: string;
  storyTo: string;
}

export const THEMES: LetterTheme[] = [
  {
    id: "midnight",
    label: "Midnight",
    unlock: false,
    blurb: "Classic navy & starlight",
    bg: "#05060f",
    bg2: "#0b1030",
    glow1: "rgba(108,130,255,0.35)",
    glow2: "rgba(244,201,122,0.16)",
    ink: "#f7f1e5",
    muted: "#a9b2d6",
    accent: "#f2c879",
    accent2: "#8fa8ff",
    envelope: "#151d45",
    envelope2: "#0b1029",
    flap: "#202a5e",
    flap2: "#121940",
    lining: "#2b356e",
    seal: "#b3323f",
    seal2: "#e0565f",
    sealInk: "#ffe9d6",
    paper: "#f8f1e2",
    paper2: "#efe4ce",
    paperInk: "#1e1b16",
    paperMuted: "#6e6355",
    confetti: ["#f2c879", "#8fa8ff", "#ffffff", "#e0565f", "#7fe0c4"],
    storyFrom: "#070a1c",
    storyTo: "#1a2456",
  },
  {
    id: "gold",
    label: "Golden",
    unlock: true,
    blurb: "Black tie & warm gold foil",
    bg: "#0d0903",
    bg2: "#241505",
    glow1: "rgba(255,190,80,0.3)",
    glow2: "rgba(255,120,60,0.14)",
    ink: "#fff4dc",
    muted: "#c9b48c",
    accent: "#ffd27a",
    accent2: "#ff9e4f",
    envelope: "#2c1d07",
    envelope2: "#160d02",
    flap: "#3e2909",
    flap2: "#281805",
    lining: "#5b3d10",
    seal: "#8e1f1f",
    seal2: "#c43a32",
    sealInk: "#ffe9c7",
    paper: "#fff7e8",
    paper2: "#f3e3c4",
    paperInk: "#2a1c08",
    paperMuted: "#7b633c",
    confetti: ["#ffd27a", "#ff9e4f", "#fff4dc", "#c43a32", "#ffe9a8"],
    storyFrom: "#1a0f03",
    storyTo: "#3a2208",
  },
  {
    id: "rose",
    label: "Rosé",
    unlock: true,
    blurb: "Soft blush & midnight wine",
    bg: "#12060d",
    bg2: "#35101f",
    glow1: "rgba(255,120,160,0.28)",
    glow2: "rgba(255,180,140,0.14)",
    ink: "#fff0f1",
    muted: "#d6a9b4",
    accent: "#ffb3c1",
    accent2: "#ffd9a8",
    envelope: "#3a1226",
    envelope2: "#1f0813",
    flap: "#4c1832",
    flap2: "#310f20",
    lining: "#6e2748",
    seal: "#a82a4a",
    seal2: "#db4a6e",
    sealInk: "#ffe6ec",
    paper: "#fff4f0",
    paper2: "#f6ded8",
    paperInk: "#33121d",
    paperMuted: "#855766",
    confetti: ["#ffb3c1", "#ffd9a8", "#fff0f1", "#db4a6e", "#ffe6ec"],
    storyFrom: "#1d0811",
    storyTo: "#4a152b",
  },
  {
    id: "emerald",
    label: "Emerald",
    unlock: true,
    blurb: "Deep forest & quiet luxury",
    bg: "#03100c",
    bg2: "#082a22",
    glow1: "rgba(80,220,180,0.26)",
    glow2: "rgba(240,210,130,0.14)",
    ink: "#eefbf4",
    muted: "#9cc5b5",
    accent: "#9ce8c8",
    accent2: "#f1d48a",
    envelope: "#0c2c24",
    envelope2: "#051712",
    flap: "#123b30",
    flap2: "#0b261f",
    lining: "#1d5646",
    seal: "#8c6a24",
    seal2: "#c79a3c",
    sealInk: "#fff3d4",
    paper: "#f4f8ec",
    paper2: "#e4edd8",
    paperInk: "#14251e",
    paperMuted: "#5e7469",
    confetti: ["#9ce8c8", "#f1d48a", "#eefbf4", "#c79a3c", "#7fe0c4"],
    storyFrom: "#03110d",
    storyTo: "#0c3228",
  },
  {
    id: "aurora",
    label: "Aurora",
    unlock: true,
    blurb: "Violet skies & northern lights",
    bg: "#080518",
    bg2: "#1b0f4a",
    glow1: "rgba(120,100,255,0.35)",
    glow2: "rgba(70,230,210,0.22)",
    ink: "#f3f0ff",
    muted: "#b6b0de",
    accent: "#c6b8ff",
    accent2: "#7ff0dd",
    envelope: "#1a1550",
    envelope2: "#0b0826",
    flap: "#252069",
    flap2: "#171246",
    lining: "#38318f",
    seal: "#5b3fd6",
    seal2: "#8f72ff",
    sealInk: "#f1ecff",
    paper: "#f7f3ff",
    paper2: "#e7e0fa",
    paperInk: "#1a153a",
    paperMuted: "#6a6394",
    confetti: ["#c6b8ff", "#7ff0dd", "#f3f0ff", "#ff9edb", "#ffe08a"],
    storyFrom: "#090620",
    storyTo: "#221560",
  },
];

export const THEME_IDS = THEMES.map((t) => t.id) as [ThemeId, ...ThemeId[]];

const THEME_MAP: Record<ThemeId, LetterTheme> = THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<ThemeId, LetterTheme>,
);

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && value in THEME_MAP;
}

export function getTheme(id: string | null | undefined): LetterTheme {
  return id && isThemeId(id) ? THEME_MAP[id] : THEME_MAP.midnight;
}

export function isUnlockTheme(id: string | null | undefined): boolean {
  return getTheme(id).unlock;
}

/** CSS custom properties consumed by `.env-scene`, `.letter-paper`, etc. */
export function themeVars(theme: LetterTheme): CSSProperties {
  return {
    "--th-bg": theme.bg,
    "--th-bg2": theme.bg2,
    "--th-glow1": theme.glow1,
    "--th-glow2": theme.glow2,
    "--th-ink": theme.ink,
    "--th-muted": theme.muted,
    "--th-accent": theme.accent,
    "--th-accent2": theme.accent2,
    "--th-env": theme.envelope,
    "--th-env2": theme.envelope2,
    "--th-flap": theme.flap,
    "--th-flap2": theme.flap2,
    "--th-lining": theme.lining,
    "--th-seal": theme.seal,
    "--th-seal2": theme.seal2,
    "--th-seal-ink": theme.sealInk,
    "--th-paper": theme.paper,
    "--th-paper2": theme.paper2,
    "--th-paper-ink": theme.paperInk,
    "--th-paper-muted": theme.paperMuted,
  } as CSSProperties;
}
