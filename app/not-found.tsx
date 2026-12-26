import Link from "next/link";
import { StarField } from "@/components/StarField";
import { ArrowRight, Sparkle } from "@/components/icons";
import { getTargetYear } from "@/lib/time";

export default function NotFound() {
  const year = getTargetYear();
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden py-16">
      <StarField count={44} seed={404} />
      <div className="relative mx-auto max-w-xl px-5 text-center">
        <p className="eyebrow inline-flex items-center gap-2">
          <Sparkle className="h-3.5 w-3.5" />
          404 · Lost in the mail
        </p>
        <h1 className="mt-4 font-display text-5xl leading-[0.98] tracking-[-0.01em] text-cream sm:text-6xl">
          This page got sealed in the{" "}
          <span className="text-gold-gradient italic">wrong envelope.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-mist">
          The link may be broken or the page moved. Your letter to {year} is still waiting to be
          written.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/write" className="btn btn-gold">
            Write a letter to {year}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/" className="btn btn-ghost">
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
