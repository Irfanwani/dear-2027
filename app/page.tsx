import Link from "next/link";
import { Countdown } from "@/components/Countdown";
import { EnvelopeCard } from "@/components/EnvelopeCard";
import { StarField } from "@/components/StarField";
import { WishCard } from "@/components/WishCard";
import {
  ArrowRight,
  Check,
  Clock,
  Envelope,
  Feather,
  Heart,
  Lock,
  PenLine,
  Shield,
  Sparkle,
  User,
} from "@/components/icons";
import { CONTACT_EMAIL, LIMITS, UNLOCK_TTL_DAYS } from "@/lib/config";
import { isEmailConfigured } from "@/lib/email";
import { getSiteUrl } from "@/lib/site";
import {
  countLettersForYear,
  countWishesForYear,
  listWishes,
  type WishRow,
} from "@/lib/store";
import { THEMES, getTheme } from "@/lib/themes";
import { formatRevealHuman, getRevealAt, getTargetYear } from "@/lib/time";

export const dynamic = "force-dynamic";

async function loadLandingData(year: number): Promise<{
  letterCount: number;
  wishCount: number;
  wishes: WishRow[];
}> {
  try {
    const [letterCount, wishCount, wishList] = await Promise.all([
      countLettersForYear(year),
      countWishesForYear(year),
      listWishes({ year, limit: LIMITS.landingWishes, offset: 0 }),
    ]);
    return { letterCount, wishCount, wishes: wishList.wishes };
  } catch (err) {
    console.error("[landing] data load failed", err);
    return { letterCount: 0, wishCount: 0, wishes: [] };
  }
}

export default async function HomePage() {
  const now = new Date();
  const year = getTargetYear(now);
  const prevYear = year - 1;
  const revealAt = getRevealAt(year);
  const { letterCount, wishCount, wishes } = await loadLandingData(year);
  const siteHost = getSiteUrl().replace(/^https?:\/\//, "");
  // Only promise email features when a mail provider is actually configured.
  const emailOn = isEmailConfigured();
  const unlockedChars = LIMITS.unlockedMessageChars.toLocaleString("en-IN");

  const steps = [
    {
      icon: <PenLine className="h-5 w-5" />,
      title: "Write it out",
      body: "A promise, a memory, a thank-you, or the thing you've never said. Free to write, no account needed.",
    },
    {
      icon: <Envelope className="h-5 w-5" />,
      title: "Seal it",
      body: `Pick an envelope — Midnight is free, or invite a friend to unlock all five — and we lock your words behind a live countdown until 12:00 AM IST on January 1, ${year}.`,
    },
    {
      icon: <Sparkle className="h-5 w-5" />,
      title: "Midnight opens it",
      body: emailOn
        ? "The wax seal breaks the second the new year begins. Read it yourself, or let it land in their inbox at midnight."
        : "The wax seal breaks the second the new year begins. Open it yourself, or share the private link so they open it at midnight.",
    },
  ];

  const faqs: { q: string; a: React.ReactNode }[] = [
    {
      q: "When exactly does my letter open?",
      a: `At 12:00 AM IST on January 1, ${year} — midnight between ${prevYear} and ${year}. If you're on the page when the countdown hits zero, the envelope unlocks right in front of you. ${emailOn ? "Every email contains" : "Your private link contains"} the letter and stays locked until then.`,
    },
    {
      q: "Can I really not peek before midnight?",
      a: "Nope. The letter is locked on our side until the reveal time. The envelope page only shows who it's from and who it's for — never the words inside. Not even you can sneak a look.",
    },
    {
      q: "How will my recipient get it?",
      a: emailOn
        ? "Add their email while writing and we'll send them a private sealed link straight away, or copy the link and send it on WhatsApp yourself. Either way, it stays locked until midnight."
        : "After sealing, you'll get a private link to send them yourself — on WhatsApp or anywhere else. The letter stays locked until midnight.",
    },
    {
      q: "Is Dear 2027 really free?",
      a: `Yes — completely. There's no payment, no checkout and no account. The Midnight envelope seals letters up to ${LIMITS.freeMessageChars} characters to one recipient for free. Share Dear 2027 with a friend and you also unlock all 5 designer envelopes and up to ${unlockedChars} characters${emailOn ? ` and up to ${LIMITS.unlockedRecipients} recipient emails` : ""} — still free.`,
    },
    {
      q: "How do I unlock the other envelopes?",
      a: `Pick a designer envelope while writing — or go past ${LIMITS.freeMessageChars} characters${emailOn ? " or add a second recipient" : ""} — and a share panel appears. Send your invite to a friend on WhatsApp or copy it, tap "I've shared it", and everything unlocks on this device for ${UNLOCK_TTL_DAYS} days. Sharing is honor-based: we never track who you send it to.`,
    },
    {
      q: "What if I miss midnight?",
      a: "Nothing is lost. Your private link opens the letter the moment it's unlocked and keeps working afterwards — read it at 12:01 AM, on New Year's morning, or whenever you're ready.",
    },
    {
      q: "What happens to my data?",
      a: (
        <>
          Letters stay private and are never shown publicly. Only a short wish you explicitly choose
          to add appears on the Wall of Hopes. We store your letter and the names you give us
          {emailOn ? ", plus an optional email address if you ask us to deliver it" : ""}; we keep only a
          hashed IP address to prevent spam. Read our{" "}
          <Link href="/privacy" className="link-gold">
            Privacy Policy
          </Link>{" "}
          or write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="link-gold">
            {CONTACT_EMAIL}
          </a>{" "}
          to have your letter deleted.
        </>
      ),
    },
  ];

  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="relative overflow-hidden pb-20 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
        <StarField count={54} seed={2027} />
        <div
          className="pointer-events-none absolute -top-44 right-[-12%] h-[540px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(108,130,255,0.2),transparent_68%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-5">
          <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
            <div className="reveal-up">
              <p className="eyebrow flex items-center gap-2">
                <Sparkle className="h-3.5 w-3.5" />
                New Year&apos;s Eve {prevYear} → {year}
              </p>
              <h1 className="mt-5 font-display text-[3.1rem] leading-[0.95] tracking-[-0.015em] text-cream sm:text-6xl lg:text-[4.65rem]">
                Write a letter to <span className="text-gold-gradient italic">{year}.</span>
                <br className="hidden sm:block" />{" "}
                <span className="text-cream/95">We&apos;ll keep it</span>{" "}
                <span className="italic text-gold-soft">sealed</span>{" "}
                <span className="text-cream/95">until midnight.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-mist sm:text-lg">
                Pour your hopes, promises, or unsaid words into a letter. It stays locked in a golden
                envelope and opens the moment {year} begins — for you, or for someone you love.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/write" className="btn btn-gold btn-lg">
                  Write your letter — free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="#how" className="btn btn-ghost btn-lg">
                  See how it works
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mist">
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4 text-gold" />
                  No account needed
                </span>
                <span className="hidden text-mist-dim sm:inline">·</span>
                <span>Free to write · Share with a friend to unlock every envelope</span>
              </div>

              {letterCount > 0 || wishCount > 0 ? (
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.07] px-4 py-2 text-xs font-medium text-gold-soft">
                  <Sparkle className="h-3.5 w-3.5" />
                  {letterCount > 0
                    ? `${letterCount} ${letterCount === 1 ? "letter" : "letters"} sealed`
                    : null}
                  {letterCount > 0 && wishCount > 0 ? " · " : null}
                  {wishCount > 0
                    ? `${wishCount} ${wishCount === 1 ? "wish" : "wishes"} on the wall`
                    : null}
                  {` for ${year}`}
                </p>
              ) : null}
            </div>

            <div className="reveal-up delay-2 relative">
              <div className="relative mx-auto max-w-[420px]">
                <div className="glass relative overflow-hidden rounded-[2.2rem] p-6 sm:p-8">
                  <div
                    className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(242,200,121,0.22),transparent_65%)]"
                    aria-hidden="true"
                  />
                  <div className="relative mb-1 flex items-center justify-between">
                    <span className="eyebrow !text-[0.62rem]">For your future self</span>
                    <span className="rounded-full border border-line px-2.5 py-1 text-[0.68rem] text-mist">
                      Sealed · {year}
                    </span>
                  </div>
                  <div className="relative mx-auto max-w-[330px] py-3">
                    <EnvelopeCard
                      theme={getTheme("midnight")}
                      year={year}
                      recipientLabel="my future self"
                      title={`Dear ${year}`}
                      preview="I hope you kept the promise. I hope you're proud of the night it started."
                      floating
                    />
                  </div>
                  <div className="relative mt-3 rounded-2xl border border-line bg-black/20 p-3.5">
                    <div className="mb-2.5 flex items-center justify-between text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-mist">
                      <span>The vault opens at midnight IST</span>
                      <Clock className="h-3.5 w-3.5 text-gold" />
                    </div>
                    <Countdown
                      revealAt={revealAt.toISOString()}
                      initialNow={now.getTime()}
                      variant="compact"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- Two audiences --------------------------- */}
      <section className="relative mx-auto max-w-6xl px-5 py-6 sm:py-10">
        <div className="grid gap-5 md:grid-cols-2">
          <Link href="/write?to=self" className="glass card-hover group rounded-[1.8rem] p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
                <User className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-line px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-mist">
                Future me
              </span>
            </div>
            <h2 className="mt-5 font-display text-[1.9rem] leading-tight text-cream">
              A letter to the person you&apos;ll be in {year}.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
              What do you hope {year}-you remembers about tonight? What are you leaving behind in{" "}
              {prevYear}? Write it down before the year turns.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold">
              Start writing
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            href="/write?to=other"
            className="glass card-hover group rounded-[1.8rem] p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-rose-200/30 bg-rose-300/10 text-rose-200">
                <Heart className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-line px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-mist">
                Someone special
              </span>
            </div>
            <h2 className="mt-5 font-display text-[1.9rem] leading-tight text-cream">
              A midnight surprise for someone you love.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
              Tell them what they mean to you before the countdown ends. A sealed note for your
              partner, best friend, or mom — opening at midnight.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold">
              Write theirs
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>

      {/* ------------------------------ How it works ------------------------------ */}
      <section id="how" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] text-cream sm:text-5xl">
            Written tonight. <span className="text-gold-gradient italic">Opened at midnight.</span>
          </h2>
          <p className="mt-4 text-mist">Three small steps, one very good moment.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="glass card-hover relative rounded-[1.7rem] p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
                  {step.icon}
                </span>
                <span className="font-display text-4xl text-white/10">0{index + 1}</span>
              </div>
              <h3 className="mt-5 font-display text-2xl text-cream">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ Envelopes ------------------------------ */}
      <section className="relative mx-auto max-w-6xl px-5 py-8 sm:py-12">
        <div className="glass relative overflow-hidden rounded-[2.2rem] p-6 sm:p-10">
          <div
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(242,200,121,0.16),transparent_65%)]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Five envelopes</p>
              <h2 className="mt-3 font-display text-4xl leading-[1.05] text-cream sm:text-5xl">
                One midnight. <span className="italic text-gold-soft">Pick your vibe.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-mist">
              Midnight is free forever. Share Dear 2027 with a friend to unlock Golden, Rosé, Emerald
              &amp; Aurora — plus {unlockedChars} characters
              {emailOn ? ` and up to ${LIMITS.unlockedRecipients} recipients` : ""}, still free.
            </p>
          </div>
          <div className="relative mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
            {THEMES.map((item) => (
              <Link key={item.id} href={`/write?theme=${item.id}`} className="group block text-center">
                <div className="px-2 transition-transform duration-500 group-hover:-translate-y-1.5">
                  <EnvelopeCard
                    theme={item}
                    year={year}
                    recipientLabel="you"
                    title={`Dear ${year}`}
                    preview={item.blurb}
                  />
                </div>
                <p className="mt-3 font-display text-xl text-cream">{item.label}</p>
                <p className="mt-0.5 text-xs text-mist">
                  {item.unlock ? "Free · share to unlock" : "Free forever"}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ Free vs Unlocked ------------------------------ */}
      <section id="pricing" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Free, in every way</p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] text-cream sm:text-5xl">
            No payments.{" "}
            <span className="text-gold-gradient italic">Just share the love.</span>
          </h2>
          <p className="mt-4 text-mist">
            Dear 2027 is completely free. Send it to one friend who&apos;d love to write a letter too,
            and every envelope unlocks.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl items-start gap-5 md:grid-cols-2">
          {/* Free */}
          <div className="glass rounded-[2rem] p-7 sm:p-8">
            <p className="eyebrow !text-mist">Free forever</p>
            <div className="mt-4 flex items-end gap-2">
              <span className="font-display text-6xl leading-none text-cream">₹0</span>
              <span className="pb-1 text-sm text-mist">no account needed</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              For a note to yourself — or one special person.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-cream-dim">
              {[
                "Midnight envelope (navy & starlight)",
                `Letter up to ${LIMITS.freeMessageChars} characters`,
                "Sealed private link — share on WhatsApp",
                ...(emailOn ? ["Email delivery to one address"] : []),
                "Optional wish on the Wall of Hopes",
                `Opens ${formatRevealHuman(year)}`,
              ].map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link href="/write" className="btn btn-ghost mt-8 w-full">
              Write for free
            </Link>
          </div>

          {/* Unlocked */}
          <div className="relative overflow-hidden rounded-[2rem] border border-gold/45 bg-[linear-gradient(160deg,rgba(48,34,12,0.55),rgba(12,12,28,0.92))] p-7 shadow-[0_30px_80px_-34px_rgba(242,200,121,0.35)] sm:p-8">
            <div
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(242,200,121,0.25),transparent_65%)]"
              aria-hidden="true"
            />
            <div className="relative flex items-center justify-between gap-3">
              <p className="eyebrow">Share to unlock</p>
              <span className="rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-gold-soft">
                1 share unlocks all
              </span>
            </div>
            <div className="relative mt-4 flex flex-wrap items-end gap-x-3 gap-y-1">
              <span className="font-display text-6xl leading-none text-gold-gradient">₹0</span>
              <span className="pb-1 text-sm text-mist">share with 1 friend</span>
            </div>
            <p className="relative mt-3 text-sm leading-relaxed text-mist">
              Everything in Free, plus the whole stationery cupboard:
            </p>
            <ul className="relative mt-6 space-y-3 text-sm text-cream-dim">
              {[
                "4 designer envelopes — Golden, Rosé, Emerald & Aurora",
                `Letter up to ${unlockedChars} characters`,
                ...(emailOn ? [`Send to up to ${LIMITS.unlockedRecipients} people at once`] : []),
                `Unlocked for ${UNLOCK_TTL_DAYS} days on your device`,
                "Honor system — we never track who you share it with",
              ].map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Sparkle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link href="/write?theme=gold" className="btn btn-gold relative mt-8 w-full">
              Unlock all envelopes — free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="relative mt-3 flex items-center justify-center gap-2 text-center text-xs text-mist">
              <Shield className="h-3.5 w-3.5 text-gold" />
              No payments, ever · No card details asked
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------ Wall preview ------------------------------ */}
      <section className="relative mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Wall of Hopes</p>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] text-cream sm:text-5xl">
              What everyone&apos;s{" "}
              <span className="italic text-gold-soft">carrying into {year}.</span>
            </h2>
          </div>
          <Link href="/wall" className="btn btn-ghost btn-sm">
            Visit the wall
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {wishes.length > 0 ? (
          <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {wishes.map((wish, index) => (
              <WishCard key={wish.id} wish={wish} index={index} />
            ))}
          </div>
        ) : (
          <div className="glass mt-8 flex flex-col items-start justify-between gap-5 rounded-[1.8rem] p-7 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-2xl text-cream">
                The wall is waiting for its first wish.
              </p>
              <p className="mt-1.5 text-sm text-mist">
                Leave a line about what you&apos;re hoping for in {year} — anonymously or with your
                name.
              </p>
            </div>
            <Link href="/wall" className="btn btn-gold btn-sm shrink-0">
              Add your wish
            </Link>
          </div>
        )}
      </section>

      {/* ------------------------------ FAQ ------------------------------ */}
      <section id="faq" className="relative mx-auto max-w-3xl scroll-mt-24 px-5 py-16 sm:py-20">
        <div className="text-center">
          <p className="eyebrow">Good questions</p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] text-cream sm:text-5xl">
            Everything you&apos;re <span className="italic text-gold-soft">wondering.</span>
          </h2>
        </div>
        <div className="glass mt-10 rounded-[1.8rem] px-6 py-2 sm:px-8">
          {faqs.map((faq) => (
            <details key={faq.q} className="faq-item">
              <summary>
                <span>{faq.q}</span>
                <span className="faq-icon" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="faq-answer">{faq.a}</div>
            </details>
          ))}
        </div>
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-mist-dim">
          <Feather className="h-3.5 w-3.5" />
          Still curious? Write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-mist underline underline-offset-4 hover:text-gold">
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>

      {/* ------------------------------ Final CTA ------------------------------ */}
      <section className="relative mx-auto max-w-6xl px-5 py-10 sm:py-16">
        <div className="relative overflow-hidden rounded-[2.4rem] border border-gold/25 bg-[linear-gradient(150deg,rgba(20,26,64,0.9),rgba(8,10,28,0.92))] px-6 py-12 text-center sm:px-10 sm:py-16">
          <StarField count={36} seed={77} />
          <div
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(108,130,255,0.25),transparent_65%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(242,200,121,0.2),transparent_65%)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-2xl">
            <p className="eyebrow">Don&apos;t let midnight surprise you</p>
            <h2 className="mt-4 font-display text-4xl leading-[1.04] text-cream sm:text-[3.4rem]">
              {year} will arrive either way.{" "}
              <span className="text-gold-gradient italic">What will you tell it?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-mist">
              It takes two minutes tonight, and future you will be grateful at midnight.
            </p>
            <div className="mx-auto mt-7 max-w-md">
              <Countdown revealAt={revealAt.toISOString()} initialNow={now.getTime()} />
            </div>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/write" className="btn btn-gold btn-lg">
                Write your letter — free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/wall" className="btn btn-ghost btn-lg">
                See the wall of hopes
              </Link>
            </div>
            <p className="mt-5 text-xs text-mist-dim">
              Free forever · No payments, ever · {siteHost}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
