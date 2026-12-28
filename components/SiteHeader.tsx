import Link from "next/link";
import { countVisitors } from "@/lib/store";
import { getTargetYear } from "@/lib/time";
import { Logo } from "./Logo";
import { VisitorCount } from "./VisitorCount";

export async function SiteHeader() {
  const year = getTargetYear();

  let initialCount: number | null = null;
  try {
    initialCount = await countVisitors();
  } catch (err) {
    console.error("[header] visitor count unavailable", err);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#05060f]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5">
        <Logo year={year} />

        <nav
          className="hidden items-center gap-5 text-sm font-medium text-mist md:flex lg:gap-7"
          aria-label="Main"
        >
          <Link href="/#how" className="transition-colors hover:text-cream">
            How it works
          </Link>
          <Link href="/wall" className="transition-colors hover:text-cream">
            Wall of Hopes
          </Link>
          <Link href="/#pricing" className="transition-colors hover:text-cream">
            Free vs Unlocked
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <VisitorCount initialCount={initialCount} />
          <Link href="/write" className="btn btn-gold btn-sm shrink-0">
            <span className="sm:hidden">Write</span>
            <span className="hidden sm:inline">Write a letter</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
