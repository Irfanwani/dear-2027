# Dear 2027

**Write a letter to the future, sealed until midnight.**

Live at **[dear2027.irfanwani.dev](https://dear2027.irfanwani.dev)**

Dear 2027 lets anyone write a letter to their future self or someone special. The letter stays locked behind a live countdown and unlocks at **12:00 AM IST on January 1** — the target year flips automatically at midnight IST (the 2027 edition becomes a 2028 edition while keeping the brand name).

**Dear 2027 is completely free.** There are no payments, no checkout and no account. Every envelope, longer letters and multiple recipients unlock when you share the site with a friend.

Built with Next.js 16 (App Router) + Turso (libSQL) + Tailwind CSS v4, with a CSS-only envelope and lazy `canvas-confetti`.

---

## What's inside

| Area | Details |
| --- | --- |
| **Write & seal (free)** | Midnight envelope, up to 600 characters, 1 optional email recipient, optional wish on the Wall of Hopes. |
| **Share to unlock** | Share Dear 2027 with one friend (WhatsApp invite, copy invite, or the native share sheet) and confirm — unlocks all 5 envelopes (Golden, Rosé, Emerald, Aurora + Midnight), up to 2,500 characters and up to 5 email recipients for 30 days on that device. Free. |
| **Midnight reveal** | Letters are stored server-side and **never sent to the browser before `reveal_at`**. Locked pages only receive envelope metadata (`getLetterMetaByToken`); the full letter is fetched only after the reveal time (`getLetterFullByToken`). At zero, the countdown calls `router.refresh()` and the server swaps in the reveal experience: break the seal → confetti → open envelope → letter. |
| **Sharing loop** | Prefilled WhatsApp messages, a downloadable 1080×1920 WhatsApp status card (`/api/story/[token]`), dynamic OG images for the site and every letter (`/api/og`, `/api/og/letter/[token]`), a public Wall of Hopes, and next-action CTAs after sealing/reading. Self-letter shares point at the site URL and never leak the private link. |
| **Visitor count** | The navbar shows how many people have visited the site so far (`visitors` table, salted IP hash, counted once per visitor, never faked — it starts at 0 and counts real visits). |
| **Wall of Hopes** | Public wish wall at `/wall` — short wishes (≤200 chars), optional display name, pagination, rate-limited, link/spam filtering. |
| **Email (optional)** | Resend HTTP API. Self letters send a confirmation with the locked link plus a scheduled midnight reminder (`scheduled_at`). Recipient letters email the sealed link. Emails never contain the letter's text. If no email key is set, the email fields are hidden, users share links manually, and the landing/composer copy drops recipient-email promises automatically. |
| **Legal & trust** | `/privacy`, `/terms`, `/refunds` (No Payments & Refunds), `/contact` — all state clearly that Dear 2027 is free with no payments. Contact: Irfan Wani · irfanwani347@gmail.com. |
| **Ops** | `robots.txt` (disallows `/api/`, `/sealed/`, `/l/`), dynamic sitemap, 404/error pages, Vercel Analytics (cookie-free), DB-backed hashed-IP rate limiting, honeypot field, DB inspector scripts. |

## Tech stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, React 19) + TypeScript
- **Styling:** Tailwind CSS v4, custom design tokens in `app/globals.css`, Google Fonts via `next/font` (Instrument Serif, Manrope, Caveat); local TTFs in `assets/fonts/` for `next/og` images
- **Database:** Turso / libSQL via `@libsql/client` (local SQLite file in `.data/dear2027.db` for dev; Turso Cloud in production)
- **Email (optional):** Resend REST API
- **Hosting:** Vercel (project `dear-2027`, auto-deploys from `main`)

No payment SDKs, no payment keys, no payment routes.

---

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

- Local database: `.data/dear2027.db` (created lazily, schema auto-migrates via `ensureSchema()`).
- Everything works without any external keys: the share-to-unlock pass is signed with `UNLOCK_SECRET || IP_HASH_SALT || "dear-2027-local-unlock-secret"`, and emails are skipped when `RESEND_API_KEY` is unset.
- To test the unlock flow locally: open `/write`, pick Golden (or type >600 characters, or add a second recipient on a letter to someone special), share/copy the invite, and tap **I've shared it — unlock everything**.

### Handy scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:studio` | Local DB summary (counts + latest rows) |
| `npm run db:studio letters\|wishes\|recipients\|visitors` | Inspect a table |
| `npm run db:studio unlock <token>` | **Local testing only** — move a letter's `reveal_at` into the past to preview the reveal experience |
| `npm run db:studio relock <token>` | Reset `reveal_at` back to its midnight |
| `npm run db:prod -- summary` | Same inspector against the **production** Turso DB (pulls prod env into `.data/.env.production` via Vercel CLI) |
| `npm run db:prod -- letters\|wishes\|recipients\|visitors` | Inspect a production table |

## Environment variables

Copy `.env.example` and fill in as needed.

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://dear2027.irfanwani.dev` — used in share links, OG tags, emails, story cards. |
| `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` | Production | Injected automatically by the Turso Vercel Marketplace integration (`database-cyan-pillar`). Local dev uses the SQLite file instead. |
| `IP_HASH_SALT` | Production | Long random string; salts IP hashes used for rate limiting and the unique visitor count. |
| `UNLOCK_SECRET` | Optional | Dedicated HMAC secret for share-to-unlock passes. Falls back to `IP_HASH_SALT` when unset. Changing it invalidates existing passes (users can share again). |
| `RESEND_API_KEY` / `EMAIL_FROM` | Optional | Resend → verify `irfanwani.dev` domain, then set `EMAIL_FROM="Dear 2027 <letters@irfanwani.dev>"`. Without these, email fields are hidden and emails are skipped. |

## How share-to-unlock works

Dear 2027 is free, so there is nothing to pay for. The only "gate" is sharing the site with a friend — and it is honor-based. We never track who you send it to or record your contacts.

1. **Compose** — the writer picks a designer envelope, goes past 600 characters, or adds more than one recipient (for "someone special" letters). The composer marks the draft as needing unlock (`requiresUnlock`) and opens the gold share panel: **Unlock all 5 envelopes — free**.
2. **Share** — the writer taps **Share on WhatsApp** (`wa.me` with a prefilled invite to write a letter, never a private link), **Copy invite** (clipboard with a fallback), or the native share sheet when available. After any share action, the confirm button (**I've shared it — unlock everything**) becomes available.
3. **Issue a pass** — the confirm button calls `POST /api/unlock { via }`. The server issues a signed pass: `u1.<expiry unix>.<base64url HMAC-SHA256>`, valid for `UNLOCK_TTL_DAYS` (30) days. The `via` hint is only validated, never tied to a person.
4. **Remember it** — the browser stores `{ token, expiresAt }` in `localStorage` under `dear2027.unlock.v1` (confetti + success message fire on unlock). On later visits, a non-expired pass restores the unlocked composer (all 5 envelopes, 2,500 characters, up to 5 recipients). Clearing site data (or the 30-day expiry) simply asks the writer to share again.
5. **Server enforcement** — `POST /api/letters` validates the draft, then checks `draftRequiresUnlock(draft)` (unlock theme OR message > 600 chars OR kind `other` with > 1 email). If the draft needs unlock and `unlockToken` isn't a valid, unexpired signature, it returns **403 `{ code: "UNLOCK_REQUIRED" }`**. Otherwise it seals the letter with `tier: "free" | "unlocked"`.
6. **Recovery** — if the client ever gets `403 UNLOCK_REQUIRED` (expired/tampered pass, clock skew), it clears local storage, relocks the composer, reopens the share panel and asks the writer to share again.

## How the visitor count works

The pill in the site header (a people icon + real count, e.g. **1,234 visited** on desktop, **1,234** on small screens) is a first-party count of unique visitors so far — no third-party widget and no invented starting number.

- **Table:** `visitors (visitor_hash PRIMARY KEY, first_seen, last_seen)` in the same libSQL database.
- **Hash:** `visitor_hash` is the salted SHA-256 IP hash (`getIpHash(req)`); raw IPs are never stored.
- **API:** `POST /api/visitors` upserts the visitor (`ON CONFLICT DO UPDATE last_seen`) and returns the total; `GET /api/visitors` returns the total. Repeat POSTs from the same connection do not inflate the count.
- **Browser dedupe:** `VisitorCount` stores `dear2027.visitor.v1` in `localStorage`; the first visit POSTs, later visits only GET, so switching networks on the same browser doesn't double-count either.
- **Rendering:** `SiteHeader` is an async server component that reads `countVisitors()` (wrapped in try/catch so a DB hiccup never breaks a page) and passes `initialCount` to the client badge, which then syncs with the API and updates live. If the DB and API are both unavailable the badge simply hides.
- **Bot/abuse surface:** the endpoint is cheap and idempotent per IP; like all visitor counters it can be inflated by someone with many IPs, so treat it as a social-proof metric, not analytics.

## Project structure

```
app/
  page.tsx                  Landing (hero, how it works, envelopes, free vs unlocked, wall preview, FAQ)
  write/page.tsx            Composer host (?to=self|other, ?theme=gold|rose|emerald|aurora|midnight)
  sealed/[token]/page.tsx   Post-seal success page + share toolkit (never renders the message)
  l/[token]/page.tsx        Letter page: locked envelope+countdown or revealed letter (server-gated)
  wall/page.tsx             Wall of Hopes
  privacy|terms|refunds|contact/page.tsx
  api/letters/route.ts      Create a free or unlocked letter (token-gated)
  api/unlock/route.ts       Issue a signed share-to-unlock pass
  api/visitors/route.ts     Visitor count GET/POST
  api/wishes/route.ts       Wall of Hopes GET/POST
  api/og/route.tsx          Site OG image (1200×630)
  api/og/letter/[token]/route.tsx  Per-letter OG image (meta only)
  api/story/[token]/route.tsx      WhatsApp status card (1080×1920)
components/                 LetterComposer, RevealExperience, ShareTools, VisitorCount, SiteHeader, EnvelopeCard, Countdown, WishWall, …
lib/
  config.ts themes.ts time.ts site.ts tokens.ts
  db.ts store.ts            libSQL client, lazy schema, all queries (including visitors)
  validation.ts             zod schemas + normalize/validate drafts + draftRequiresUnlock
  unlock.ts                 HMAC-signed share-to-unlock passes (issue/verify)
  email.ts                  Resend templates + delivery
  share.ts                  Client-safe share texts/URL builders (incl. unlockShareText)
  og.ts og-fonts.ts envelope-svg.ts ip.ts rate-limit.ts
scripts/db-peek.mjs         DB inspector / local unlock helper
assets/fonts/               TTFs used by next/og routes
```

## Deploying

The repo is connected to Vercel (`irfanwanis-projects/dear-2027`): pushing to `main` deploys production to https://dear2027.irfanwani.dev. To deploy manually from the CLI: `vercel --prod`.

```bash
# GitHub remote (public)
origin  https://github.com/Irfanwani/dear-2027

# Vercel project
vercel link            # already linked (.vercel/project.json is gitignored)
vercel --prod          # manual production deploy
vercel env ls          # view env vars
```

Infrastructure currently attached:

- **Domain:** `dear2027.irfanwani.dev` (CNAME on Vercel DNS for `irfanwani.dev`)
- **Database:** Turso Cloud via Vercel Marketplace — resource `database-cyan-pillar` (free plan)
- **Analytics:** Vercel Analytics (`@vercel/analytics` in the root layout) — cookie-free page views, separate from the navbar visitor count

## Known limits / good next steps

- **Share-to-unlock is honor-based, not DRM.** Anyone who can call `POST /api/unlock` can get a pass without actually sharing; that's intentional — the product is free and the gate is a gentle growth loop. There is nothing of monetary value to protect.
- **Unlock passes live in `localStorage`.** They last 30 days on one device/browser. Clearing site data or switching devices asks for a share again. That's expected.
- **Visitor count** is per salted IP hash plus browser local storage: two people behind the same home/office IP count once, the same person switching networks on one browser counts once. It's social proof, not analytics.
- **Resend scheduled reminders** work for reveal times inside Resend's scheduling window (currently Jan 1, 2027 is only days away, so fine). For most of 2027 the reminder scheduling will fail gracefully (`recipients.status = failed`); the confirmation email still sends. A cron-based reminder near midnight IST would be the robust long-term fix.
- **Email delivery is optional and currently off unless `RESEND_API_KEY` is set.** Without it the composer hides email fields and writers share private links manually; the share-to-unlock limits still apply to message length and envelopes.
- **Rate limiting** is DB-backed hourly counts keyed by salted IP hash (40 letters/hour, 20 wishes/hour). Good enough for launch traffic, not a hard guarantee.

## License

Project by [Irfan Wani](https://www.irfanwani.dev) · hello: irfanwani347@gmail.com
