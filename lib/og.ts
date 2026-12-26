export interface StarDot {
  x: number;
  y: number;
  size: number;
  opacity: number;
}

/** Deterministic pseudo-random star positions for OG cards. */
export function seededDots(seed: number, count: number, width: number, height: number): StarDot[] {
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const dots: StarDot[] = [];
  for (let i = 0; i < count; i++) {
    dots.push({
      x: Math.round(rand() * width),
      y: Math.round(rand() * height),
      size: 2 + Math.round(rand() * 3),
      opacity: Number((0.2 + rand() * 0.55).toFixed(2)),
    });
  }
  return dots;
}
