import type { CSSProperties } from "react";
import { WALL_ACCENTS } from "@/lib/config";
import type { WishRow } from "@/lib/store";
import { getTheme } from "@/lib/themes";
import { formatIstDate } from "@/lib/time";

interface WishCardProps {
  wish: Pick<WishRow, "text" | "author" | "created_at">;
  index?: number;
}

export function WishCard({ wish, index = 0 }: WishCardProps) {
  const accent = getTheme(WALL_ACCENTS[index % WALL_ACCENTS.length]);
  const style = { "--wc-accent": accent.accent } as CSSProperties;

  return (
    <article className="wish-card mb-4" style={style}>
      <div className="wish-quote" aria-hidden="true">
        &ldquo;
      </div>
      <p className="wish-text">{wish.text}</p>
      <footer className="relative z-[1] mt-4 flex items-center justify-between gap-3 text-xs">
        <span className="font-semibold text-cream-dim">&mdash; {wish.author || "Anonymous"}</span>
        <span className="text-mist-dim">
          {formatIstDate(wish.created_at, { day: "numeric", month: "short" })}
        </span>
      </footer>
    </article>
  );
}
