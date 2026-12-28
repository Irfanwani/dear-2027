# Dear 2027 — Launch & Growth Playbook (free, share-driven)

**Status as of Mon 28 Dec 2026 (IST)**

- Live at **https://dear2027.irfanwani.dev** (Vercel production, GitHub `Irfanwani/dear-2027` auto-deploys on push to `main`)
- **Everything is free.** Razorpay/payments are gone: no checkout, no `/api/pay/*` routes, no payment keys, no payment records. Legal pages (`/privacy`, `/terms`, `/refunds`, `/contact`) all say so.
- **Working in production:** landing page, free letters, **share-to-unlock** (designer envelopes + 2,500 chars + up to 5 recipients, honor-based, 30-day pass), locked letter pages + countdown, reveal experience after midnight IST, Wall of Hopes, WhatsApp status cards, dynamic OG images, sealed-page share toolkit, **navbar visitor count**, legal pages, robots/sitemap, Vercel Analytics.
- **Database:** Turso Cloud (`database-cyan-pillar`) connected; `letters`, `recipients`, `wishes`, `visitors` tables.
- **Optional:** Resend email (sealed-link emails + midnight reminder). Not configured in production right now — the composer hides email fields and writers share private links manually; everything else works.

There are **4 days** to New Year (Dec 28, 29, 30, 31). The plan below is built for "no audience, WhatsApp-first" — and now every share is also the unlock mechanic.

---

## 1. How the free growth loop works

There is no ad budget and no revenue to chase this year. The goal this week is **reach + real letters + a living wall**, so that Dear 2028 launches with proof and an audience.

1. **Write → seal (free)** — anyone can write a Midnight letter up to 600 characters and get a private sealed link + status card.
2. **Want a designer envelope / longer letter / more recipients** — the composer opens the share panel: "Unlock all 5 envelopes — free". The writer sends the prefilled invite to a friend on WhatsApp (or copies it) and taps "I've shared it".
3. **The invite lands with a friend** — it asks them to write their own letter at the site URL (never a private link). That friend is now a visitor → sees the visitor count and the Wall of Hopes → writes their own → shares to unlock → loop repeats.
4. **The sealed link lands with a recipient** — they see a locked envelope + countdown until midnight → they want to write their own before the year turns.
5. **Wall of Hopes + visitor count + status cards** — zero-audience proof: the nav shows how many people have visited so far, the wall shows real hopes, and the status card puts the site in front of every WhatsApp contact without leaking anything private.

Your job every day until Jan 1: **start the loop with real people** and make sure nothing confuses them.

### Optional: turn on email (10 min, not required)

Without this, email fields are hidden, links are shared manually, and the landing/composer copy automatically omits the "up to 5 recipients" promise (the share-to-unlock still unlocks all 5 envelopes + 2,500 characters). With Resend, recipients get the sealed link by email, self-writers get a confirmation + midnight reminder, and the 5-recipient option appears everywhere.

1. Create a [Resend](https://resend.com) account → **Domains → Add Domain** → `irfanwani.dev`.
2. Add the DNS records Resend shows into **Vercel → Domains → irfanwani.dev → DNS Records** (don't touch existing records for `www` or `dear2027`). Wait for verification.
3. Create an API key → add env vars and redeploy:
   ```bash
   vercel env add RESEND_API_KEY production
   vercel env add EMAIL_FROM production    # e.g. Dear 2027 <letters@irfanwani.dev>
   vercel --prod
   ```
4. Test by sealing a letter to yourself with your email. (Midnight reminders use Resend `scheduled_at` and work now because Jan 1 is only days away. Up to 5 recipients applies on "Someone special" letters.)

### Optional: dedicated `UNLOCK_SECRET` (2 min)

Unlock passes are already signed with `IP_HASH_SALT` if `UNLOCK_SECRET` is unset. For cleaner separation, add a random secret:

```bash
vercel env add UNLOCK_SECRET production   # paste a long random string
vercel --prod
```

Changing it later just invalidates existing passes — people can share again.

---

## 2. Launch timeline (Dec 28 → Jan 1)

### Mon 28 Dec (today — seed the room)

- [ ] Run the production smoke test (section 5) and confirm `/api/pay/order` is 404, `/api/unlock` returns a pass, and the navbar visitor count is live.
- [ ] Add **8–10 genuine wishes** to the Wall from friends/family (ask them to post themselves — the wall must not look empty).
- [ ] Get **5–8 friends to seal letters** today. Ask them to use the share-to-unlock panel so the invite reaches at least one new person each.
- [ ] Write your own letter, **post the status card to WhatsApp Status** (tap "Share WhatsApp status card" on the sealed page).
- [ ] **DM 15–20 closest friends individually** (script below). Don't blast groups yet.

### Tue 29 – Wed 30 Dec (spread)

- [ ] Post **LinkedIn story**: "I built a small thing in a weekend: write a letter to 2027, sealed until midnight. Free, no signup." Include the site link and a screenshot of the sealed page / status card. Keep it human. Mention the fun bit: "designer envelopes unlock when you share it with a friend — no payments, it's free."
- [ ] Post **X/Twitter**: short thread (3–4 tweets) with screenshots of the envelope, status card, share-to-unlock panel and wall.
- [ ] **WhatsApp Status 2×/day** with the status card (fresh caption each time — copy bank below).
- [ ] Share in **5–8 relevant WhatsApp groups** where you're genuinely active (college, school, office, friends, family), with a one-line personal note. Ask the group admin if unsure. Never spam.
- [ ] **DM 10 more people per day** — people who post yearly reflections, couples, close friends who live far away, people going through a big year.
- [ ] Ask 3–5 friends to share their status card — social proof beats ads.
- [ ] Watch Vercel Analytics + `npm run db:prod -- summary`. Check the visitor count goes up by more than one per visitor (dedupe works) and that any new letters with designer themes have `tier = unlocked`.
- [ ] Post the **Wall of Hopes** on your status: "Look at what people are hoping for in 2027. Add yours."
- [ ] Optional: Indie Hackers / r/InternetIsBeautiful / relevant subreddits — read each community's self-promo rules first; frame as a free New Year tool you built, not an ad.

### Thu 31 Dec (the big day — it's now or never for this year)

- [ ] **Morning status:** "Tonight is the last night to write to 2027. It gets sealed at midnight." + status card.
- [ ] **Afternoon:** "X hours left" + a screenshot of the Wall.
- [ ] **7–9 PM:** DM everyone who liked/reacted your posts: "Hey, if you were going to write one — now's the time."
- [ ] **10–11 PM:** final call status + a personal note ("I just sealed mine — the envelope doesn't open until 12:00 AM.").
- [ ] Keep `npm run db:prod -- summary` and your DMs open. Be ready to help personally: "I shared but it didn't unlock" → ask them to reopen the share panel, tap WhatsApp or Copy invite, then "I've shared it". "I can't see the email option" → emails are off; share the private link manually or send the sealed link on WhatsApp.
- [ ] At **11:55 PM IST**, load the site on your phone to confirm everything's smooth.

### Fri 1 Jan 2027, 12:00 AM IST (the payoff)

- [ ] At midnight, the target year flips to 2028 automatically while the brand stays Dear 2027. Letters written for 2027 unlock: the countdown refreshes itself, the "Break the seal" button appears, confetti, letter, then "Write your own letter for next New Year".
- [ ] **Post right at midnight:** "The seals are breaking. If you wrote a letter tonight, open it now." + status card.
- [ ] Post the first reactions/screenshots (with permission).
- [ ] Morning of Jan 1: "Happy 2028. The wall is open — write your hope" (the site now writes for 2028).

---

## 3. Copy bank (edit so it sounds like you)

### WhatsApp Status captions

1. "I wrote a letter to 2027. It stays locked until 12:00 AM on Jan 1. Free to write one too → dear2027.irfanwani.dev"
2. "Some things are easier to write than say. Sealed until midnight → dear2027.irfanwani.dev"
3. "Writing to your future self is weirdly therapeutic. Free, takes 3 minutes → dear2027.irfanwani.dev"
4. "What are you hoping for in 2027? People are pinning one line each → dear2027.irfanwani.dev/wall"
5. "Last chance to write to 2027 before the year turns. It locks at midnight → dear2027.irfanwani.dev"
6. "No payments, no signup. Five envelope designs — share it with a friend and they're all yours → dear2027.irfanwani.dev"
7. (after sealing) "Sealed. Even I can't peek until Jan 1. → dear2027.irfanwani.dev"

### DM scripts (personal, not copy-paste spam)

**Close friend:**
> "Hey [name] — I built a small New Year thing called Dear 2027. You write a letter to your future self (or someone you love) and it stays sealed until 12 AM on Jan 1. It's completely free. Would love for you to try it and tell me what's confusing: dear2027.irfanwani.dev — and post a wish on the wall if you're up for it 🙂"

**For someone you love / long-distance friend:**
> "I just sealed a letter for you on Dear 2027 — you can't open it until midnight on Jan 1. Here's the envelope: [private link from the sealed page]. Write one back if you want → dear2027.irfanwani.dev"

**Group / community (only where allowed):**
> "Sharing a tiny project I built for New Year: Dear 2027 — write a letter to your future self, sealed until midnight on Jan 1. Free, no signup, 2 minutes. There are five envelope designs — the fancy ones unlock when you share the site with a friend, no payment. If you're up for it, add one line of hope to the Wall of Hopes too: dear2027.irfanwani.dev/wall. Feedback very welcome 🙏"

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
> It's completely free — no payments, no signup. The four designer envelopes, longer letters and multiple recipients unlock when you share the site with a friend. That's the whole business model: there isn't one.
>
> Try it before the year turns: https://dear2027.irfanwani.dev
>
> If you're on this app and up for it — seal a letter and reply with your favourite line you're hoping for in 2027. (I read everything.)

### X / Twitter thread

> 1/ I built a thing for New Year: **Dear 2027** — write a letter to your future self, sealed until 12:00 AM on Jan 1. It literally can't be opened before midnight. Free → dear2027.irfanwani.dev
> 2/ Pick an envelope, write your letter, seal it. You get a private link + a 1080×1920 status card for WhatsApp. Recipient sees a locked envelope and a countdown.
> 3/ It's free — no payments, no signup. Want one of the four designer envelopes (or 2,500 chars instead of 600)? Share the site with one friend and everything unlocks. Honor system.
> 4/ At midnight the seal breaks: confetti, envelope opens, letter. Built with Next.js + Turso. Every letter is server-gated — the locked page never receives the message.
> 5/ Also a Wall of Hopes: what's one line you're carrying into 2027? Add it → dear2027.irfanwani.dev/wall

### Instagram / WhatsApp story overlays

- "POV: you wrote a letter to yourself and now you have to wait until midnight on Jan 1"
- "12 hours left to write to 2027 → link in bio"
- "What are you hoping for in 2027? 👇 dear2027.irfanwani.dev/wall"
- "Free. No signup. Five envelopes. The fancy ones unlock when you share it with a friend."

---

## 4. Honest expectations (no revenue math this year)

Dear 2027 is free, so success this week is **not money** — it's:

| Scenario | Unique visitors | Letters sealed | Unlocked letters (from shares) | What it means |
| --- | --- | --- | --- | --- |
| Quiet launch (friends + status) | 100–350 | 25–80 | 5–25 | Real letters from real people, a wall that looks alive, your first share-driven signups |
| Good push (LinkedIn/X finds a small audience + WhatsApp) | 800–2,500 | 150–500 | 50–180 | Screenshots, reactions, and a warm audience for **Dear 2028** |
| One post takes off (unlikely but possible) | 10,000+ | 1,500+ | 400+ | The share loop is doing the work; protect uptime and moderation |

**Why the share-to-unlock loop is the right trade:** with payments removed, every designer-envelope writer becomes a distributor instead of a ₹49 transaction. With no audience, one friend sharing a status card is worth more than a checkout page.

**What actually moves the needle this week (ranked):**
1. **Personal DMs** — 1:1 invites from the maker convert far better than any feed post.
2. **Seeding the wall + letters** — nobody wants to be first; a full-looking wall and a non-zero visitor count build trust.
3. **Status card** — it puts the product in front of everyone who views your status, with zero link friction.
4. **Midnight timing** — Dec 31 evening is the only high-intent window; don't skip it.
5. **The share panel itself** — when someone picks a designer envelope, the invite is prefilled and one tap away. Don't bury it; in DMs, tell people the fancy envelopes unlock by sharing.

---

## 5. Operations, monitoring & verification

```bash
cd ~/personalprojects/dear-2027

npm run db:prod -- summary        # counts + latest letters/wishes + total visitors
npm run db:prod -- letters        # every letter (token, tier, theme, chars, reveal_at)
npm run db:prod -- wishes         # wall wishes
npm run db:prod -- recipients     # email delivery status (only if Resend enabled)
npm run db:prod -- visitors       # visitor hashes + first/last seen
```

### Production smoke checklist (run after deploy)

```bash
B=https://dear2027.irfanwani.dev
curl -s $B/api/visitors                         # {"count":N}
curl -s -D - -o /dev/null -X POST $B/api/pay/order -d '{}' -H 'Content-Type: application/json' | grep -i x-matched-path   # x-matched-path: /_not-found (payment routes are gone)
curl -s -X POST $B/api/letters -H 'Content-Type: application/json' \
  -d '{"senderName":"T","kind":"self","emails":[],"message":"hi","theme":"gold"}'   # 403 UNLOCK_REQUIRED
curl -s -X POST $B/api/unlock -H 'Content-Type: application/json' -d '{"via":"whatsapp"}'   # {"token":"u1.…","expiresAt":"…"}
# Golden letter with that token → 201 {"token":"…"}; open /l/<token> to confirm envelope + countdown, and grep the HTML to confirm the message is absent
```

- **Vercel Analytics:** Vercel → dear-2027 → Analytics (page views, top pages, referrers).
- **Vercel logs:** Vercel → dear-2027 → Logs (filter `/api/letters`, `/api/unlock`, `/api/visitors`).
- **Visitor count sanity check:** open the site in a normal window and an incognito window on the same connection — `POST /api/visitors` upserts by salted IP hash, so the total should increase by at most one. Use `npm run db:prod -- visitors` to inspect rows.
- **Unlock support runbook:** "I picked Golden but it asks me to share" → that's the free unlock step: tap **Share on WhatsApp** or **Copy invite**, send the invite to one friend, then tap **I've shared it — unlock everything**. On the same device it stays unlocked for 30 days. If the confirm step errors, check `/api/unlock` in Vercel logs (usually a network blip — try again).
- **"I got a 403 / my unlock vanished"** → the pass expired or storage was cleared; share again. Server-side check: `verifyUnlockToken` in `lib/unlock.ts`; tokens are signed with `UNLOCK_SECRET || IP_HASH_SALT`. Rotating the secret invalidates all passes.
- **Email support:** email fields are hidden unless `RESEND_API_KEY` is set in Vercel. If enabled and a recipient says nothing arrived, check `npm run db:prod -- recipients` (status/error) and ask them to use the private link from the sealed page instead.
- **Moderation:** public wishes appear immediately (rate-limited + link-filtered). If a wish is abusive, delete it from Turso (`wishes` table) or via the Turso dashboard. Letters are never public.

### Midnight watch (Dec 31 → Jan 1)

- Letters unlock when `reveal_at <= now`. `reveal_at` is fixed at first creation to `Jan 1, 2027 00:00:00 IST`.
- The countdown calls `router.refresh()` when it hits zero, so a page left open swaps to "Break the seal" without a manual reload.
- The target year flips from 2027 to 2028 at midnight IST (brand name stays "Dear 2027"); new letters written after midnight are for 2028.
- If traffic spikes at 11:59 PM, Vercel scales serverless functions automatically; the Turso free tier handles thousands of reads comfortably. If anything looks off, check Vercel Logs first.

---

## 6. After the ball drops

- Screenshot every heartfelt reaction/wish (with permission) — that's your marketing asset for **Dear 2028**.
- Post a thank-you on LinkedIn/X with real numbers (unique visitors, letters sealed, unlocked letters, wishes posted) — build in public works twice as well when it's honest.
- Keep the site live (it's free); letters remain readable forever.
- Before next year, consider: a Resend reminder cron (the `scheduled_at` ~30-day window doesn't cover a full year), an optional "notify me for Dear 2028" email capture, and turning on Resend if you want automatic recipient emails.
- Keep the free + share-to-unlock model for **Dear 2028** — it costs nothing to run and every visitor has a reason to bring one friend.

*— Built with love in a few days. Go get your first share. 🎇*
