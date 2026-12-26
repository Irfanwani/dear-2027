import type { Metadata } from "next";
import Link from "next/link";
import { StarField } from "@/components/StarField";
import { ArrowRight, Clock, Heart, MailIcon, Shield, Sparkle } from "@/components/icons";
import { CONTACT_EMAIL, OWNER_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Irfan Wani about Dear 2027 — support, payment questions, privacy requests and feedback.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="relative overflow-hidden">
      <StarField count={34} seed={808} />
      <div className="relative mx-auto max-w-4xl px-5 pb-10 pt-12 sm:pt-16">
        <header className="reveal-up mx-auto max-w-2xl text-center">
          <p className="eyebrow inline-flex items-center gap-2">
            <Sparkle className="h-3.5 w-3.5" />
            Say hello
          </p>
          <h1 className="mt-4 font-display text-[2.9rem] leading-[1.0] tracking-[-0.01em] text-cream sm:text-5xl">
            Talk to a <span className="text-gold-gradient italic">real human.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-mist">
            Dear 2027 is built and looked after by one person — {OWNER_NAME}. Questions, bugs, payment
            hiccups, privacy requests or a kind word: everything lands in the same inbox.
          </p>
        </header>

        <div className="reveal-up delay-1 mt-10 grid gap-5 md:grid-cols-[1.15fr_0.85fr]">
          <div className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(242,200,121,0.2),transparent_65%)]"
              aria-hidden="true"
            />
            <div className="relative">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
                <MailIcon className="h-5 w-5" />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-mist-dim">
                Email
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-1 block break-all font-display text-[1.7rem] leading-tight text-cream transition-colors hover:text-gold-soft sm:text-[2rem]"
              >
                {CONTACT_EMAIL}
              </a>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                We usually reply within 24–48 hours (IST). For payment issues, include your Razorpay
                payment ID or the email you used and we&rsquo;ll sort it faster.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={`mailto:${CONTACT_EMAIL}?subject=Dear%202027%20—%20Hello`} className="btn btn-gold">
                  <MailIcon className="h-4 w-4" />
                  Write an email
                </a>
                <Link href="/#faq" className="btn btn-ghost">
                  Read the FAQ
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="glass rounded-[2rem] p-6 sm:p-8">
            <p className="eyebrow">Who&rsquo;s behind this</p>
            <p className="mt-3 font-display text-[1.8rem] leading-tight text-cream">
              {OWNER_NAME}
            </p>
            <p className="mt-1 text-sm text-mist">Maker of Dear 2027 · India</p>
            <div className="divider-gold my-5" />
            <ul className="space-y-3 text-sm text-mist">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                Replies within 24–48 hours, usually sooner.
              </li>
              <li className="flex items-start gap-2.5">
                <Heart className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                Feedback and ideas for next year&rsquo;s edition are very welcome.
              </li>
              <li className="flex items-start gap-2.5">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                Privacy or data deletion requests are handled within 7 days.
              </li>
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-mist-dim">
              You can also find {OWNER_NAME} at{" "}
              <a
                href="https://www.irfanwani.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="link-gold"
              >
                irfanwani.dev
              </a>
              .
            </p>
          </div>
        </div>

        <div className="reveal-up delay-2 mt-5 grid gap-3 sm:grid-cols-3">
          <Link href="/refunds" className="glass card-hover rounded-2xl p-5">
            <p className="font-display text-xl text-cream">Payment issue?</p>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              Check our Refund &amp; Cancellation Policy for how we fix double charges or missing
              letters.
            </p>
          </Link>
          <Link href="/privacy" className="glass card-hover rounded-2xl p-5">
            <p className="font-display text-xl text-cream">Privacy questions?</p>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              What we store, who can see your letter, and how to have it deleted.
            </p>
          </Link>
          <Link href="/terms" className="glass card-hover rounded-2xl p-5">
            <p className="font-display text-xl text-cream">The fine print</p>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              Terms of Service for using Dear 2027, free or Premium.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
