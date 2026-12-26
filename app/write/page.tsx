import type { Metadata } from "next";
import { LetterComposer } from "@/components/LetterComposer";
import { StarField } from "@/components/StarField";
import { Clock, Lock, Sparkle, WhatsApp } from "@/components/icons";
import { isEmailConfigured } from "@/lib/email";
import { isDemoPaymentsEnabled, isRazorpayConfigured } from "@/lib/razorpay";
import { getSiteUrl } from "@/lib/site";
import { isThemeId, type ThemeId } from "@/lib/themes";
import { formatRevealHuman, getRevealAt, getTargetYear } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const year = getTargetYear();
  const title = `Write a letter to ${year}`;
  const description = `Write a letter to your future self or someone special. It stays sealed until 12:00 AM IST on January 1, ${year}. Free to write — premium envelopes from ₹49.`;
  return {
    title,
    description,
    alternates: { canonical: "/write" },
    openGraph: {
      title,
      description,
      url: "/write",
      images: [
        {
          url: "/api/og",
          width: 1200,
          height: 630,
          alt: `Write a letter to ${year} — Dear ${year}`,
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

export default async function WritePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const toParam = typeof params.to === "string" ? params.to : "";
  const themeParam = typeof params.theme === "string" ? params.theme : "";

  const defaultKind = toParam === "other" ? "other" : "self";
  const defaultTheme: ThemeId = isThemeId(themeParam) ? themeParam : "midnight";

  const year = getTargetYear();
  const revealAt = getRevealAt(year);

  return (
    <div className="relative overflow-hidden">
      <StarField count={42} seed={314} />
      <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-10 sm:pt-14">
        <header className="reveal-up mx-auto max-w-2xl text-center">
          <p className="eyebrow inline-flex items-center gap-2">
            <Sparkle className="h-3.5 w-3.5" />
            Write a letter · Opens Jan 1, {year}
          </p>
          <h1 className="mt-4 font-display text-[2.9rem] leading-[0.98] tracking-[-0.015em] text-cream sm:text-6xl">
            Dear <span className="text-gold-gradient italic">{year},</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-mist">
            Start with a blank page. End with a sealed envelope. It takes two minutes — and future
            you will be grateful at midnight.
          </p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-mist">
            <li className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-gold" />
              Private until midnight
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gold" />
              Opens {formatRevealHuman(year)}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <WhatsApp className="h-3.5 w-3.5 text-gold" />
              Shareable on WhatsApp
            </li>
          </ul>
        </header>

        <div className="reveal-up delay-1 mt-10">
          <LetterComposer
            defaultKind={defaultKind}
            defaultTheme={defaultTheme}
            year={year}
            revealAt={revealAt.toISOString()}
            siteUrl={getSiteUrl()}
            payments={{
              configured: isRazorpayConfigured(),
              demo: isDemoPaymentsEnabled(),
            }}
            emailConfigured={isEmailConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
