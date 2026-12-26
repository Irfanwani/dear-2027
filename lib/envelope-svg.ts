import type { LetterTheme } from "./themes";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function withAlpha(color: string, alpha: number): string {
  if (color.startsWith("rgba") || color.startsWith("rgb")) return color;
  const [r, g, b] = hexToRgb(color);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Decorative envelope illustration (no text) as an SVG data URI for OG/story cards. */
export function envelopeSvgDataUri(theme: LetterTheme): string {
  const accentLine = withAlpha(theme.accent, 0.35);
  const accentSoft = withAlpha(theme.accent, 0.22);
  const sealRing = withAlpha(theme.sealInk, 0.5);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 264" width="360" height="264">
  <defs>
    <linearGradient id="eb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${theme.envelope}"/>
      <stop offset="1" stop-color="${theme.envelope2}"/>
    </linearGradient>
    <linearGradient id="ef" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${theme.flap}"/>
      <stop offset="1" stop-color="${theme.flap2}"/>
    </linearGradient>
    <linearGradient id="es" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${theme.seal2}"/>
      <stop offset="1" stop-color="${theme.seal}"/>
    </linearGradient>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
  </defs>
  <circle cx="180" cy="146" r="134" fill="${withAlpha(theme.accent, 0.10)}"/>
  <g filter="url(#sh)">
    <rect x="12" y="20" width="336" height="222" rx="18" fill="url(#eb)" stroke="${accentLine}" stroke-width="1.6"/>
    <rect x="26" y="34" width="308" height="194" rx="10" fill="none" stroke="${accentSoft}" stroke-width="1.2"/>
    <path d="M12 38 H348 L180 154 Z" fill="url(#ef)" stroke="${accentSoft}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="180" cy="142" r="30" fill="url(#es)" stroke="${withAlpha("#ffffff", 0.25)}" stroke-width="1.6"/>
    <circle cx="180" cy="142" r="22" fill="none" stroke="${sealRing}" stroke-width="1.3" stroke-dasharray="3 4"/>
    <path d="M180 130 L187 142 L180 154 L173 142 Z" fill="${theme.sealInk}" opacity="0.92"/>
  </g>
  <g fill="${theme.accent}">
    <path d="M50 22 L53 31 L62 34 L53 37 L50 46 L47 37 L38 34 L47 31 Z" opacity="0.9"/>
    <path d="M318 62 L320 67 L325 69 L320 71 L318 76 L316 71 L311 69 L316 67 Z" opacity="0.6"/>
    <path d="M44 186 L46 191 L51 193 L46 195 L44 200 L42 195 L37 193 L42 191 Z" opacity="0.5"/>
  </g>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Small four-point sparkle as SVG data URI (rendered as <img> in OG cards). */
export function sparkleSvgDataUri(color: string, opacity = 1): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z" fill="${color}" opacity="${opacity}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
