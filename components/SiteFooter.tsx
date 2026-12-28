import Link from "next/link";
import { CONTACT_EMAIL, OWNER_NAME } from "@/lib/config";
import { getTargetYear } from "@/lib/time";
import { Logo } from "./Logo";

export function SiteFooter() {
  const targetYear = getTargetYear();
  const thisYear = targetYear - 1;

  return (
    <footer className="relative mt-24 border-t border-white/[0.07]">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo year={targetYear} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-mist">
              A letter to the future, sealed until midnight. Write to yourself or someone you love
              before {targetYear} begins.
            </p>
            <p className="mt-4 text-xs text-mist-dim">
              A little project by{" "}
              <a
                href="https://www.irfanwani.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="text-mist underline decoration-white/20 underline-offset-4 transition-colors hover:text-gold"
              >
                {OWNER_NAME}
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Explore</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-mist">
              <li>
                <Link href="/write" className="transition-colors hover:text-cream">
                  Write a letter
                </Link>
              </li>
              <li>
                <Link href="/wall" className="transition-colors hover:text-cream">
                  Wall of Hopes
                </Link>
              </li>
              <li>
                <Link href="/#how" className="transition-colors hover:text-cream">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="transition-colors hover:text-cream">
                  Free vs Unlocked
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Company</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-mist">
              <li>
                <Link href="/contact" className="transition-colors hover:text-cream">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-cream">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-cream">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refunds" className="transition-colors hover:text-cream">
                  No Payments &amp; Refunds
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="divider-gold mt-12" />

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-mist-dim sm:flex-row sm:items-center">
          <p>
            © {thisYear} Dear {targetYear} · Made with ♥ for midnight
          </p>
          <p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-gold">
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
