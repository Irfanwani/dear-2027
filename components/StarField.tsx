import type { CSSProperties } from "react";
import { seededDots } from "@/lib/og";

interface StarFieldProps {
  count?: number;
  seed?: number;
  className?: string;
}

/** Purely decorative, deterministic star layer. */
export function StarField({ count = 46, seed = 2027, className }: StarFieldProps) {
  const width = 1600;
  const height = 1000;
  const dots = seededDots(seed, count, width, height);

  return (
    <div className={className ? `star-field ${className}` : "star-field"} aria-hidden="true">
      {dots.map((dot, i) => {
        const style = {
          left: `${(dot.x / width) * 100}%`,
          top: `${(dot.y / height) * 100}%`,
          width: `${dot.size}px`,
          height: `${dot.size}px`,
          "--o": dot.opacity,
          "--dur": `${3 + ((i * 7) % 5)}s`,
          "--delay": `${((i * 13) % 40) / 10}s`,
        } as CSSProperties;
        return <span key={i} className="star" style={style} />;
      })}
    </div>
  );
}
