"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app error]", error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <p className="eyebrow">A little hiccup</p>
      <h1 className="mt-4 font-display text-4xl leading-tight text-cream sm:text-5xl">
        Something went wrong on our side.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-mist">
        Your letter is safe. Please try again in a moment — if it keeps happening, refresh the page.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-gold">
          Try again
        </button>
        <Link href="/" className="btn btn-ghost">
          Back home
        </Link>
      </div>
    </section>
  );
}
