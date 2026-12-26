import type { Metadata } from "next";
import Link from "next/link";
import { StarField } from "@/components/StarField";
import { WishWall } from "@/components/WishWall";
import { Sparkle } from "@/components/icons";
import { LIMITS } from "@/lib/config";
import { getSiteUrl } from "@/lib/site";
import { listWishes, type WishRow } from "@/lib/store";
import { getTargetYear } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const year = getTargetYear();
  const title = `Wall of Hopes for ${year}`;
  const description = `Read what people are hoping for in ${year} — then pin your own wish. One line, anonymously if you like.`;
  return {
    title,
    description,
    alternates: { canonical: "/wall" },
    openGraph: {
      title,
      description,
      url: "/wall",
      images: [
        {
          url: "/api/og",
          width: 1200,
          height: 630,
          alt: `Wall of Hopes — Dear ${year}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/api/og"],
    },
  };
}

export default async function WallPage() {
  const year = getTargetYear();
  let wishes: WishRow[] = [];
  let total = 0;

  try {
    const result = await listWishes({ year, limit: LIMITS.wallPageSize, offset: 0 });
    wishes = result.wishes;
    total = result.total;
  } catch (err) {
    console.error("[wall] failed to load wishes", err);
  }

  return (
    <div className="relative overflow-hidden">
      <StarField count={40} seed={404} />
      <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-12 sm:pt-16">
        <header className="reveal-up mx-auto max-w-2xl text-center">
          <p className="eyebrow inline-flex items-center gap-2">
            <Sparkle className="h-3.5 w-3.5" />
            Wall of Hopes · {year}
          </p>
          <h1 className="mt-4 font-display text-[2.8rem] leading-[0.98] tracking-[-0.015em] text-cream sm:text-6xl">
            What are you <span className="text-gold-gradient italic">hoping for</span> in {year}?
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-mist">
            Small promises, big dreams, quiet resolutions. Pin one line for the year ahead — and see
            what everyone else is carrying into {year}.
          </p>
          {total > 0 ? (
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.07] px-4 py-1.5 text-xs font-medium text-gold-soft">
              <Sparkle className="h-3.5 w-3.5" />
              {total} {total === 1 ? "wish" : "wishes"} pinned for {year}
            </p>
          ) : null}
        </header>

        <div className="reveal-up delay-1 mt-10">
          <WishWall
            initialWishes={wishes}
            initialTotal={total}
            year={year}
            pageSize={LIMITS.wallPageSize}
            siteUrl={getSiteUrl()}
          />
        </div>

        <div className="reveal-up delay-2 glass mt-12 flex flex-col items-center justify-between gap-5 rounded-[2rem] p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <div>
            <p className="eyebrow">Beyond the wall</p>
            <h2 className="mt-2 font-display text-3xl leading-tight text-cream">
              Some things are too personal to post.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-mist">
              Write them in a sealed letter instead — for yourself, or someone you love. No one
              reads a word until midnight on January 1, {year}.
            </p>
          </div>
          <Link href="/write" className="btn btn-gold btn-lg shrink-0">
            Write a letter — free
          </Link>
        </div>
      </div>
    </div>
  );
}
