# Dear 2027 — Launch & Growth Playbook

**Status as of Sat 26 Dec 2026 (evening IST)**

- Live at **https://dear2027.irfanwani.dev** (Vercel production, GitHub `Irfanwani/dear-2027` auto-deploys on push to `main`)
- **Working in production right now:** landing page, free letters, locked letter pages + countdown, reveal experience after midnight IST, Wall of Hopes, WhatsApp status cards, dynamic OG images, sealed-page share toolkit, legal pages, robots/sitemap, Vercel Analytics
- **Database:** Turso Cloud (`database-cyan-pillar`) connected, schema created, smoke-tested and cleaned
- **Not live yet:** Premium payments — the Razorpay keys aren't added, so premium checkout is deliberately disabled and the composer tells people to use the free envelope. Everything else works.
- **Optional:** Resend email (sealed-link emails + midnight reminder) — site works without it, users share links manually.

There are **~5 days** to New Year. Plan below is built for "no audience, WhatsApp-first".

---

## 1. Turn on payments (30–45 min, do this first)

You need a Razorpay account with live API keys. I can't create or KYC the account for you.

1. **Razorpay account & KYC** — sign up / log in at [dashboard.razorpay.com](https://dashboard.razorpay.com). Complete business KYC (individual/proprietor is fine: PAN, bank account, business type "Individual", category something like "Digital products / Content / Lifestyle"). Live-mode activation can take a few hours to a day, so start now.
2. **Website verification** — in Razorpay, add your website `https://dear2027.irfanwani.dev`. These live pages are what their review team looks for:
   - Pricing: `/#pricing`
   - Terms: `/terms`
   - Privacy: `/privacy`
   - Refund & Cancellation: `/refunds`
   - Contact: `/contact` (Irfan Wani · irfanwani347@gmail.com)
3. **Generate live API keys** — Dashboard → Account & Settings → API Keys → Generate Live Key. Copy the Key ID and Key Secret.
4. **Add keys to Vercel** (never paste them into chat or commit them):
   ```bash
   cd ~/personalprojects/dear-2027
   vercel env add RAZORPAY_KEY_ID production       # paste Key ID when prompted
   vercel env add RAZORPAY_KEY_SECRET production   # paste Key Secret when prompted
   ```
5. **Webhook (safety net so a closed tab never loses a paid letter)** — Razorpay Dashboard → Account & Settings → Webhooks → Add New Webhook:
   - URL: `https://dear2027.irfanwani.dev/api/pay/webhook`
   - Events: `payment.captured`, `order.paid`
   - Copy the webhook secret, then:
   ```bash
   vercel env add RAZORPAY_WEBHOOK_SECRET production
   ```
6. **Redeploy** so the new env vars take effect:
   ```bash
   vercel --prod
   ```
7. **Test with real money (₹49)** — open your own site, write a >600 char letter with the Golden envelope, pay via UPI with your own account, then:
   - You land on `/sealed/<token>` for a Golden premium letter.
   - `npm run db:prod -- orders` shows the order `paid` with `letter_id` set.
   - Open `https://dear2027.irfanwani.dev/api/pay/order` via the composer in an incognito window / different network to confirm checkout opens for real users.
   - Refund your test ₹49 from the Razorpay dashboard (or leave it — you earned it).
   - Double-check `vercel env ls` does **not** list `PAYMENTS_DEMO` for Production.

**Do not launch the paid push until a real ₹49 test succeeds.**

> Razorpay charges roughly ~2% + GST per transaction (varies by method; check current pricing). On ₹49 that's under ₹1.50 — the price is fine.

### Optional: turn on email (10 min, worth it)

Without this, letter links are shared manually — fine. With Resend, recipients get the sealed envelope link and self-writers get a confirmation + midnight reminder.

1. Create a [Resend](https://resend.com) account → **Domains → Add Domain** → `irfanwani.dev`.
2. Add the DNS records Resend shows into **Vercel → Domains → irfanwani.dev → DNS Records** (don't touch existing records for `www` or `dear2027`). Wait for verification.
3. Create an API key → add env vars and redeploy:
   ```bash
   vercel env add RESEND_API_KEY production
   vercel env add EMAIL_FROM production    # e.g. Dear 2027 <letters@irfanwani.dev>
   vercel --prod
   ```
4. Test by sealing a letter to yourself with your email. (Midnight reminders are scheduled via Resend `scheduled_at` and work now because Jan 1 is only days away.)

---

## 2. Launch timeline (Dec 26 → Jan 1)

The product's built-in loop: **write → seal → share status card / private link → recipient sees a locked envelope + countdown → they want to write their own before midnight** → Wall of Hopes keeps the front page alive. Your job is to start that loop with real people every day.

### Tonight — Sat 26 Dec (seed the room)

- [ ] Add **8–10 genuine wishes** to the Wall from friends/family (ask them to post themselves — the wall must not look empty on day one).
- [ ] Get **5–8 friends to seal letters** tonight. Share your /sealed page screenshot in a group.
- [ ] Write your own letter to yourself and **post the status card to WhatsApp Status** (tap "Share WhatsApp status card" on the sealed page after sealing).
- [ ] **DM 15–20 closest friends individually.** Personal invites convert best (script below). Don't blast groups yet.
- [ ] Make sure Razorpay KYC is submitted.

### Sun 27 – Mon 28 Dec (soft launch, fix friction)

- [ ] Post **LinkedIn story #1**: "I built a small thing in a weekend: write a letter to 2027, sealed until midnight." Include the site link and a screenshot of the sealed page. Tag nothing, keep it human.
- [ ] Post **X/Twitter**: short thread (3–4 tweets) with screenshots of the envelope, status card and wall.
- [ ] Ask 3 friends to share their status card — social proof beats ads.
- [ ] Watch Vercel Analytics + `npm run db:prod -- summary`. Fix whatever confuses people (watch where DMs ask questions).
- [ ] Turn on Razorpay live keys + run the ₹49 test as soon as KYC clears.

### Tue 29 – Wed 30 Dec (spread)

- [ ] **WhatsApp Status 2×/day** with the status card (add a fresh caption each time — copy bank below).
- [ ] Share in **5–8 relevant WhatsApp groups** where you're genuinely active (college, school, office, friends, family), with a one-line personal note. Ask the group admin if unsure. Never spam.
- [ ] **DM 10 more people per day** — especially people who post yearly reflections, couples, close friends who live far away, people going through a big year.
- [ ] Post the **Wall of Hopes** on your status: "Look at what people are hoping for in 2027. Add yours."
- [ ] If your LinkedIn post did okay, post a follow-up: "X letters sealed, Y wishes on the wall — here's the funniest one" (screenshot).
- [ ] Optional: Indie Hackers / r/InternetIsBeautiful / r/IndiaSpeaks / relevant subreddits — read each community's self-promo rules first; frame as a free New Year tool you built, not an ad.

### Thu 31 Dec (the big day — it's now or never for this year)

- [ ] **Morning status:** "Tonight is the last night to write to 2027. It gets sealed at midnight." + status card.
- [ ] **Afternoon:** "X hours left" + a screenshot of the Wall.
- [ ] **7–9 PM:** DM everyone who liked/reacted your posts: "Hey, if you were going to write one — now's the time."
- [ ] **10–11 PM:** final call status + a personal note ("I just sealed mine — the envelope doesn't open until 12:00 AM.").
- [ ] Have Razorpay dashboard, `npm run db:prod -- summary`, and your email open. Be ready to answer payment DMs personally ("paid but no letter" → check `orders`, resend link).
- [ ] At **11:55 PM IST**, load the site on your phone to confirm everything's smooth.

### Fri 1 Jan 2027, 12:00 AM IST (the payoff)

- [ ] At midnight, the target year flips to 2028 automatically, while the brand stays Dear 2027. Letters written for 2027 unlock: the countdown refreshes itself, the "Break the seal" button appears, confetti, letter, then "Write your own letter for next New Year".
- [ ] **Post right at midnight:** "The seals are breaking. If you wrote a letter tonight, open it now." + status card.
- [ ] Post the first reactions/screenshots (with permission).
- [ ] Morning of Jan 1: "Happy 2028. The wall is open — write your hope" (the site now writes for 2028).

---

## 3. Copy bank (edit so it sounds like you)

### WhatsApp Status captions

1. "I wrote a letter to 2027. It stays locked until 12:00 AM on Jan 1. You can write one too → dear2027.irfanwani.dev"
2. "Some things are easier to write than say. Sealed until midnight → dear2027.irfanwani.dev"
3. "Writing to your future self is weirdly therapeutic. Free, takes 3 minutes → dear2027.irfanwani.dev"
4. "What are you hoping for in 2027? People are pinning one line each → dear2027.irfanwani.dev/wall"
5. "Last chance to write to 2027 before the year turns. It locks at midnight → dear2027.irfanwani.dev"
6. (after sealing) "Sealed. Even I can't peek until Jan 1. → dear2027.irfanwani.dev"

### DM scripts (personal, not copy-paste spam)

**Close friend:**
> "Hey [name] — I built a small New Year thing called Dear 2027. You write a letter to your future self (or someone you love) and it stays sealed until 12 AM on Jan 1. Would love for you to try it and tell me what's confusing: dear2027.irfanwani.dev — and post a wish on the wall if you're up for it 🙂"

**For someone you love / long-distance friend:**
> "I just sealed a letter for you on Dear 2027 — you can't open it until midnight on Jan 1. Here's the envelope: [private link from the sealed page]. Write one back if you want → dear2027.irfanwani.dev"

**Group / community (only where allowed):**
> "Sharing a tiny project I built for New Year: Dear 2027 — write a letter to your future self, sealed until midnight on Jan 1. Free, no signup, 2 minutes. If you're up for it, add one line of hope to the Wall of Hopes too: dear2027.irfanwani.dev/wall. Feedback very welcome 🙏"

### LinkedIn post

> **I built a small thing for New Year: a letter that stays locked until midnight.**
>
> We make resolutions in a rush on Dec 31 and forget them by Feb. So I built **Dear 2027** — you write a letter to your future self (or someone you love). It gets sealed behind a countdown and can't be opened by anyone — including you — until 12:00 AM IST on Jan 1.
>
> A few details I loved building:
> ✉️ Five envelope designs, opening animation, confetti at midnight
> 🧱 Letters are stored server-side and literally never sent to the browser before midnight
> 📲 A 1080×1920 WhatsApp status card so people can share without leaking a private letter
> 🌠 A public Wall of Hopes for the resolutions you *are* willing to say out loud
>
> It's free to write. Try it before the year turns: https://dear2027.irfanwani.dev
>
> If you're on this app and up for it — seal a letter and reply with your favourite line you're hoping for in 2027. (I read everything.)

### X / Twitter thread

> 1/ I built a thing for New Year: **Dear 2027** — write a letter to your future self, sealed until 12:00 AM on Jan 1. It literally can't be opened before midnight. Free → dear2027.irfanwani.dev
> 2/ Pick an envelope, write your letter, seal it. You get a private link + a 1080×1920 status card for WhatsApp. Recipient sees a locked envelope and a countdown.
> 3/ At midnight the seal breaks: confetti, envelope opens, letter. Built with Next.js + Turso + Razorpay. Every letter is server-gated — the locked page never receives the message.
> 4/ Also a Wall of Hopes: what's one line you're carrying into 2027? Add it → dear2027.irfanwani.dev/wall

### Instagram / WhatsApp story overlays

- "POV: you wrote a letter to yourself and now you have to wait until midnight on Jan 1"
- "12 hours left to write to 2027 → link in bio"
- "What are you hoping for in 2027? 👇 dear2027.irfanwani.dev/wall"

---

## 4. Revenue math (honest)

Premium is ₹49 (regular ₹99). There's no ad budget. With no audience, think in **visitors → letters → paid letters**:

| Scenario | Visitors | Start a letter (~15–25%) | Paid conversion of letters (3–8%) | Revenue @ ₹49 |
| --- | --- | --- | --- | --- |
| Quiet launch (friends + status) | 150–400 | 30–90 | 1–6 | **₹49–₹294** |
| Good push (LinkedIn/X finds a small audience + WhatsApp) | 1,000–2,500 | 200–550 | 8–30 | **₹392–₹1,470** |
| One post takes off (unlikely but possible) | 10,000+ | 1,500+ | 50–120 | **₹2,450–₹5,880** |

Realistic expectation for this week with zero audience: **₹0–₹1,000**, plus free user feedback, WhatsApp share UGC, and a working product you can re-launch bigger for **Dear 2028** (where 51 weeks of runway + an email list changes the math completely). Costs today: ₹0 hosting (Vercel Hobby + Turso free), Razorpay takes ~2% + GST per paid letter.

**What actually moves the needle this week (ranked):**
1. **Personal DMs** — 1:1 invites from the maker convert far better than any feed post.
2. **Seeding the wall + letters** — nobody wants to be first; a full-looking wall builds trust.
3. **Status card** — it puts the product in front of everyone who views your status, with zero link friction.
4. **Midnight timing** — Dec 31 evening is the only high-intent window; don't skip it.
5. **Premium placement** — premium is an upgrade for people already writing long letters; don't oversell it. The free product drives word of mouth, which is the actual growth engine.

---

## 5. Operations & monitoring

```bash
cd ~/personalprojects/dear-2027

npm run db:prod -- summary        # counts + latest letters/wishes/orders
npm run db:prod -- orders         # payment + fulfilment status
npm run db:prod -- letters        # every letter (token, theme, chars, payment id)
npm run db:prod -- wishes         # wall wishes
npm run db:prod -- recipients     # email delivery status (if Resend enabled)
```

- **Vercel Analytics:** Vercel → dear-2027 → Analytics (page views, top pages, referrers).
- **Vercel logs:** Vercel → dear-2027 → Logs (filter `/api/letters`, `/api/pay`).
- **Payment support runbook:** buyer says "money deducted but no letter" → `npm run db:prod -- orders` → if order is `paid` with `letter_id`, open `.data/.env.production`-connected script or Turso dashboard to fetch the letter token, or `npm run db:prod -- letters` and match `payment_id`; send `https://dear2027.irfanwani.dev/l/<token>`. If order is `created` with no `razorpay_payment_id`, verify in Razorpay dashboard → if captured, mark/fulfil manually from the stored draft or refund.
- **Refund:** Razorpay dashboard → Payments → select payment → Refund. Refunds are manual by design; the policy says 5–7 business days.
- **Moderation:** public wishes appear immediately (rate-limited + link-filtered). If a wish is abusive, delete it from Turso (`wishes` table) or via Turso dashboard.

### Midnight watch (Dec 31 → Jan 1)

- Letters unlock when `reveal_at <= now`. `reveal_at` is fixed at first creation to `Jan 1, 2027 00:00:00 IST`.
- The countdown calls `router.refresh()` when it hits zero, so a page left open swaps to "Break the seal" without a manual reload.
- The target year flips from 2027 to 2028 at midnight IST (brand name stays "Dear 2027"); new letters written after midnight are for 2028.
- If traffic spikes at 11:59 PM, Vercel scales serverless functions automatically; the Turso free tier handles thousands of reads comfortably. If anything looks off, check Vercel Logs first.

---

## 6. After the ball drops

- Screenshot every heartfelt reaction/wish (with permission) — that's your marketing asset for **Dear 2028**.
- Post a thank-you on LinkedIn/X with real numbers (letters sealed, wishes posted, countries) — build in public works twice as well when it's honest.
- Keep the site live (it's free); letters remain readable forever.
- Before next year, add the two things that were out of scope this week: a reminder cron (Resend `scheduled_at` has a ~30-day limit, so longer-range reminders need a daily cron) and a real email capture / "notify me for Dear 2028" hook.

*— Built with love in a few days. Go get your first ₹49. 🎇*
