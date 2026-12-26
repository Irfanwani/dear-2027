import Link from "next/link";

interface LogoProps {
  year: number;
  className?: string;
}

export function Logo({ year, className = "" }: LogoProps) {
  const seal = String(year).slice(-2);
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label={`Dear ${year} — home`}
    >
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fbe6bd,#e5b35f_65%,#c9923f)] font-display text-[0.95rem] leading-none text-[#3a2506] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_3px_8px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:rotate-[-8deg]">
        {seal}
      </span>
      <span className="font-display text-[1.4rem] leading-none tracking-tight text-cream">
        Dear <span className="text-gold-gradient italic">{year}</span>
      </span>
    </Link>
  );
}
