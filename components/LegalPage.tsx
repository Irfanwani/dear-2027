import type { ReactNode } from "react";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/config";
import { StarField } from "./StarField";

interface LegalPageProps {
  eyebrow: string;
  title: string;
  updated: string;
  children: ReactNode;
}

export function LegalPage({ eyebrow, title, updated, children }: LegalPageProps) {
  return (
    <div className="relative overflow-hidden">
      <StarField count={30} seed={515} />
      <div className="relative mx-auto max-w-3xl px-5 pb-10 pt-12 sm:pt-16">
        <header className="reveal-up">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 font-display text-[2.7rem] leading-[1.0] tracking-[-0.01em] text-cream sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-xs text-mist-dim">Last updated: {updated}</p>
        </header>
        <div className="prose-legal glass reveal-up delay-1 mt-8 rounded-[2rem] p-6 sm:p-10">
          {children}
        </div>
        <p className="mt-6 text-center text-xs leading-relaxed text-mist-dim">
          Questions about this page?{" "}
          <Link href="/contact" className="link-gold">
            Contact us
          </Link>{" "}
          or email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="link-gold">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
