# Dear 2027

**Write a letter to the future, sealed until midnight.**

Live at **[dear2027.irfanwani.dev](https://dear2027.irfanwani.dev)**

Dear 2027 lets anyone write a letter to their future self or someone special. The letter stays locked behind a live countdown and unlocks at **12:00 AM IST on January 1** — the target year flips automatically at midnight IST (the 2027 edition becomes a 2028 edition while keeping the brand name).

Built with Next.js 16 (App Router) + Turso (libSQL) + Razorpay, styled with Tailwind CSS v4 and zero JS animation libraries (CSS-only envelope + canvas-confetti).

---

## What's inside

| Area | Details |
| --- | --- |
| **Write & seal** | Free: Midnight envelope, 600 characters, 1 optional email. Premium (₹49 launch price, regular ₹99): 4 extra envelopes (Golden, Rosé, Emerald, Aurora), 2,500 characters, up to 5 recipient emails. |
| **Midnight reveal** | Letters are stored server-side and **never sent to the browser before `reveal_at`**. Locked pages only receive envelope metadata (`getLetterMetaByToken`); the full letter is fetched only after the reveal time (`getLetterFullByToken`). At zero, the countdown calls `router.refresh()` and the server swaps in the reveal experience: break the seal → confetti → open envelope → letter. |
| **Sharing loop** | Prefilled WhatsApp share messages, a downloadable 1080×1920 WhatsApp status card (`/api/story/[token]`), dynamic OG images for the site and every letter (`/api/og`, `/api/og/letter/[token]`), a public Wall of Hopes, and next-action CTAs after sealing/reading. Self-letter shares point at the site URL and never leak the private link. |
| **Wall of Hopes** | Public wish wall at `/wall` — short wishes (≤200 chars), optional display name, pagination, rate-limited, link/spam filtering. |
| **Payments** | Razorpay Orders API + Checkout. The order row stores the validated premium draft; the client claim (`POST /api/letters` with `orderId`) verifies the HMAC signature, re-fetches the payment from Razorpay and checks order/amount/INR/status before creating the letter. A Razorpay webhook (`/api/pay/webhook`) fulfils the letter even if the buyer closes the tab. Fulfilment is idempotent (`ord_${orderId}`). |
| **Email (optional)** | Resend HTTP API. Self letters send a confirmation with the locked link plus a scheduled midnight reminder (`scheduled_at`). Recipient letters email the sealed link. Emails never contain the letter's text. If no email key is set, everything still works and users share links manually. |
| **Legal & trust** | `/privacy`, `/terms`, `/refunds`, `/contact` — ready for Razorpay's website review. Contact: Irfan Wani · irfanwani347@gmail.com. |
| **Ops** | `robots.txt` (disallows `/api/`, `/sealed/`, `/l/`), dynamic sitemap, 404/error pages, Vercel Analytics (cookie-free), hashed-IP rate limiting, honeypot field, DB inspector scripts. |

## Tech stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, React 19) + TypeScript
- **Styling:** Tailwind CSS v4, custom design tokens in `app/globals.css`, Google Fonts via `next/font` (Instrument Serif, Manrope, Caveat); local TTFs in `assets/fonts/` for `next/og` images
- **Database:** Turso / libSQL via `@libsql/client` (local SQLite file in `.data/dear2027.db` for dev; Turso Cloud in production)
- **Payments:** Razorpay (no SDK — direct REST + HMAC verification)
- **Email:** Resend REST API
- **Hosting:** Vercel (project `dear-2027`, auto-deploys from `main`)

---

## Local development

```bash
npm install
cp .env.example .env.local
# For local testing without Razorpay, add this line to .env.local:
# PAYMENTS_DEMO=true
npm run dev
```

Open http://localhost:3000.

- With `PAYMENTS_DEMO=true`, premium checkout is simulated locally: `POST /api/pay/order` creates a demo order and the claim path marks it paid. **Never set `PAYMENTS_DEMO` in production.**
- Without Razorpay keys (and without demo mode), the free flow works normally and premium checkout returns `503 PAYMENTS_NOT_CONFIGURED`; the composer tells the user premium isn't live and suggests the free envelope.
- Local database: `.data/dear2027.db` (created lazily, schema auto-migrates via `ensureSchema()`).

### Handy scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:studio` | Local DB summary (counts + latest rows) |
| `npm run db:studio letters\|wishes\|orders\|recipients` | Inspect a table |
| `npm run db:studio unlock <token>` | **Local testing only** — move a letter's `reveal_at` into the past to preview the reveal experience |
| `npm run db:studio relock <token>` | Reset `reveal_at` back to its midnight |
| `npm run db:prod -- summary` | Same inspector against the **production** Turso DB (pulls prod env into `.data/.env.production` via Vercel CLI) |

## Environment variables

Copy `.env.example` and fill in as needed. All are set in Vercel for the production project; secrets live only in Vercel, never in the repo.

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://dear2027.irfanwani.dev` — used in share links, OG tags, emails, story cards. |
| `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` | Production | Injected automatically by the Turso Vercel Marketplace integration (`database-cyan-pillar`). Local dev uses the SQLite file instead. |
| `IP_HASH_SALT` | Production | Random string; salts IP hashes used for rate limiting. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | For payments | Razorpay Dashboard → Account & Settings → API Keys. Without them premium checkout is disabled gracefully. |
| `RAZORPAY_WEBHOOK_SECRET` | Recommended | Webhook secret for `https://dear2027.irfanwani.dev/api/pay/webhook` (events: `payment.captured`, `order.paid`). Without it the webhook returns 503 and the browser-claim flow still fulfils letters. |
| `RESEND_API_KEY` / `EMAIL_FROM` | Optional | Resend → verify `irfanwani.dev` domain, then set `EMAIL_FROM="Dear 2027 <letters@irfanwani.dev>"` (or any verified sender). Without these, emails are skipped. |
| `PAYMENTS_DEMO` | Never in prod | Local-only simulated payments. |

## Payment flow (how money turns into a sealed letter)

1. **Compose** — the writer picks a premium envelope, writes >600 chars, or adds >1 email. `LetterComposer` detects `requiresPremium`.
2. **Order** — `POST /api/pay/order` validates the full draft, rate-limits, creates a row in `orders` (with the normalized draft JSON), creates a Razorpay order for 4900 paise (₹49), and returns `{ orderId, razorpayOrderId, keyId, amount, currency }`.
3. **Checkout** — Razorpay Checkout opens in the browser. On `handler`, the client calls `POST /api/letters { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }`.
4. **Verify & fulfil** — `claimPremiumOrder` checks the HMAC-SHA256 signature, fetches the payment from Razorpay (`/v1/payments/:id`), confirms order id, amount, currency and `captured|authorized`, marks the order paid, and calls `createLetterFromOrder` (deterministic letter id `ord_${orderId}`, idempotent).
5. **Webhook safety net** — if the browser closes before step 3, Razorpay calls `POST /api/pay/webhook`; the route verifies `X-Razorpay-Signature`, checks the order/amount/currency, marks it paid and fulfils the same idempotent letter. If the writer added no emails, the payer's email from Razorpay is used to send them their private link.
6. **Emails** — Resend sends the sealed link (and the scheduled midnight reminder for self letters). Failures are recorded on `recipients` rows and never block sealing.
7. **Free path** — `POST /api/letters` without `orderId` validates the draft, rejects anything premium with `402 PREMIUM_REQUIRED`, rate-limits and creates a free letter.

If a paid order still fails to produce a letter, find the order with `npm run db:prod -- orders`, look up the draft, and use the contact email (`irfanwani347@gmail.com`) — the Refund Policy covers manual fixes/refunds.

## Project structure

```
app/
  page.tsx                  Landing (hero, countdown, how it works, themes, pricing, wall preview, FAQ)
  write/page.tsx            Composer host (?to=self|other, ?theme=gold|rose|emerald|aurora|midnight)
  sealed/[token]/page.tsx   Post-seal success page + share toolkit (never renders the message)
  l/[token]/page.tsx        Letter page: locked envelope+countdown or revealed letter (server-gated)
  wall/page.tsx             Wall of Hopes
  privacy|terms|refunds|contact/page.tsx
  api/letters/route.ts      Create free letter or claim a paid order
  api/pay/order/route.ts    Create Razorpay order + store draft
  api/pay/webhook/route.ts  Razorpay webhook fulfilment safety net
  api/wishes/route.ts       Wall of Hopes GET/POST
  api/og/route.tsx          Site OG image (1200×630)
  api/og/letter/[token]/route.tsx  Per-letter OG image (meta only)
  api/story/[token]/route.tsx      WhatsApp status card (1080×1920)
components/                 LetterComposer, RevealExperience, ShareTools, EnvelopeCard, Countdown, WishWall, …
lib/
  config.ts themes.ts time.ts site.ts tokens.ts
  db.ts store.ts            libSQL client, lazy schema, all queries
  validation.ts             zod schemas + normalize/validate drafts
  razorpay.ts               Orders/payments REST, HMAC signature + webhook verification
  fulfillment.ts            Idempotent paid-order → letter
  email.ts                  Resend templates + delivery
  share.ts                  Client-safe share texts/URL builders
  og.ts og-fonts.ts envelope-svg.ts ip.ts rate-limit.ts
scripts/db-peek.mjs         DB inspector / local unlock helper
assets/fonts/               TTFs used by next/og routes
```

## Deploying

The repo is connected to Vercel (`irfanwanis-projects/dear-2027`): pushing to `main` deploys production to https://dear2027.irfanwani.dev. To deploy manually from the CLI: `vercel --prod`.

```bash
# GitHub remote
origin  https://github.com/Irfanwani/dear-2027 (private)

# Vercel project
vercel link            # already linked (.vercel/project.json is gitignored)
vercel --prod          # manual production deploy
vercel env ls          # view env vars
```

Infrastructure currently attached:

- **Domain:** `dear2027.irfanwani.dev` (CNAME on Vercel DNS for `irfanwani.dev`)
- **Database:** Turso Cloud via Vercel Marketplace — resource `database-cyan-pillar` (free plan)
- **Analytics:** Vercel Analytics (`@vercel/analytics` in the root layout)

## Known limits / good next steps

- **Resend scheduled reminders** work for reveal times inside Resend's scheduling window (currently Jan 1, 2027 is only days away, so fine). For most of 2027 the reminder scheduling will fail gracefully (`recipients.status = failed`); the confirmation email still sends. A cron-based reminder (e.g. Vercel Cron hitting an authenticated route near midnight IST) would be the robust long-term fix.
- **Rate limiting** is in-memory per serverless instance; good enough for launch traffic, not a hard guarantee. Turso-backed limits would be stricter.
- **Razorpay keys** need to be added in Vercel for Premium to go live (see `LAUNCH.md`).
- **Refunds** are handled manually via Razorpay dashboard (no refund API yet) — the Refund Policy describes the process.

## License

Private project by [Irfan Wani](https://www.irfanwani.dev) · hello: irfanwani347@gmail.com
