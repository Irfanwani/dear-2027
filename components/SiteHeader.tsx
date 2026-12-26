import Link from "next/link";
import { Logo } from "./Logo";
import { getTargetYear } from "@/lib/time";

export function SiteHeader() {
  const year = getTargetYear();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#05060f]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5">
        <Logo year={year} />

        <nav className="hidden items-center gap-7 text-sm font-medium text-mist sm:flex" aria-label="Main">
          <Link href="/#how" className="transition-colors hover:text-cream">
            How it works
          </Link>
          <Link href="/wall" className="transition-colors hover:text-cream">
            Wall of Hopes
          </Link>
          <Link href="/#pricing" className="transition-colors hover:text-cream">
            Pricing
          </Link>
        </nav>

        <Link href="/write" className="btn btn-gold btn-sm shrink-0">
          Write a letter
        </Link>
      </div>
    </header>
  );
}
