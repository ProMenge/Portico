# Portico

**An operations portal for small service firms: intake, AI triage, a client area with two-step login, and fixed-fee payments.**

> **Concept project.** Portico is not a real company and has no real clients.
> Every person, request, article and payment in this repository and on the demo
> site is invented, and the photos are AI-generated. Stripe runs in test mode only, and the app refuses live keys.
> It was built as a portfolio piece to show a complete, secure full-stack build.

![Portico home page](docs/screenshots/home.png)

![A request goes from the form to the ledger, gets a summary and a price, and is paid](docs/screenshots/loop.webp)

*Fifteen seconds of the 60-second [presentation video](video/presentation/). Real screens, demo data.*

## What it does

| Area | Features |
| --- | --- |
| **Public site** | Home, services and a journal whose articles the admin writes and publishes. |
| **Intake** | Request form with Cloudflare Turnstile, a honeypot field and a limit of five requests a day per email and per IP. Requests are saved to Supabase, and a Supabase Edge Function calls Claude to summarise and classify each one, within a daily call limit. |
| **Client area** | Email and password login, optional TOTP two-step verification (Supabase MFA), and a list of the client's own requests. Isolation is enforced by Postgres row-level security, not only by the app. |
| **Admin** | Request ledger with the AI summary, category, urgency and confidence; simple metrics (new this week, median first reply, money collected, requests by category); pricing and status changes; a Markdown editor to draft and publish articles. Admins must use 2FA. |
| **Billing** | Stripe Checkout in test mode. A signed webhook moves the request to *Paid* or *Payment failed*. |
| **Quality** | Nonce-based Content Security Policy and security headers, migrations and seed data, an RLS test script, an end-to-end test, and a daily keep-alive so the Supabase free project is not paused. |
| **n8n** | [`/n8n`](n8n/) holds an n8n workflow export that runs the same intake and triage flow with stock nodes. |

| Admin dashboard | Request detail | Client view (mobile) |
| --- | --- | --- |
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Admin request detail](docs/screenshots/admin-request.png) | ![Client request on mobile](docs/screenshots/portal-request-mobile.png) |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    V[Visitor] -->|form + Turnstile token| RF["/request"]
    C[Client] --> P["/portal"]
    A[Admin] --> AD["/admin"]
  end

  subgraph Vercel["Vercel · Next.js 16 (App Router)"]
    PX[proxy.ts<br/>CSP nonce · session refresh]
    RF --> SA[Server action<br/>zod · honeypot · rate limit]
    P --> RSC[Server Components]
    AD --> RSC
    WH["/api/stripe/webhook"]
    CR["/api/cron/keepalive"]
  end

  subgraph Supabase
    DB[(Postgres<br/>RLS · MFA-aware policies)]
    AU[Auth<br/>email + TOTP]
    EF[Edge Function<br/>triage-request]
  end

  SA -->|siteverify| TS[Cloudflare Turnstile]
  SA -->|insert| DB
  SA -.->|after response| EF
  EF -->|quota RPC| DB
  EF -->|structured output| CL[Claude API]
  EF -->|ai_* fields| DB
  RSC -->|user JWT, RLS applies| DB
  RSC --> AU
  P -->|Checkout session| ST[Stripe test mode]
  ST -->|signed events| WH -->|status = paid / failed| DB
  VC[Vercel Cron daily] --> CR
  GH[GitHub Actions every 3 days] --> CR
  CR -->|beat RPC| DB
```

**Request lifecycle:** `new` → `in_review` → `awaiting_payment` (when the admin sets a price) → `paid` (webhook) → `done`. A checkout that expires or fails moves the request to `payment_failed`, and the client can try again.

### Security notes

- **Content Security Policy** is built per request in [`proxy.ts`](proxy.ts) with a fresh nonce and `strict-dynamic`; it allows only Supabase, Turnstile and the Stripe Checkout redirect. Static headers (HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP) are set in [`next.config.ts`](next.config.ts).
- **Row-level security** is enabled on every table ([`supabase/migrations/…_rls.sql`](supabase/migrations/20261218000003_rls.sql)). Clients can read only their own requests and can change no columns. Admin access needs the `admin` role **and** an `aal2` session, checked by `is_admin()` in the database. A restrictive policy hides all rows from a user who enrolled 2FA but has not entered the code yet. Column grants limit what an admin can update to `status` and `price_cents`.
- **Secrets stay on the server.** The Supabase secret key is used only in server code marked `server-only`, the webhook route and the Edge Function. The Edge Function is called with a shared secret and compares it in constant time.
- **AI limits.** `consume_ai_quota()` counts calls per day, globally and per sender email, atomically in Postgres. The model output must match a JSON schema and is validated again with zod before it is stored. The request text is passed as data, and the prompt tells the model to ignore instructions inside it.
- **Payments.** Webhook signatures are verified, each event id is recorded once (replays are ignored), and a late `expired` event cannot undo a payment.

## Stack

Next.js 16 (App Router, Server Components, server actions, TypeScript, Tailwind CSS v4) · Supabase (Postgres, Auth with TOTP MFA, RLS, Edge Functions on Deno) · Stripe Checkout (test mode) · Cloudflare Turnstile · Claude API (`claude-opus-5-5` by default) · Vercel (hosting and cron). Every service is used within its free plan; the Claude API is billed per call and is capped by the daily limit.

The visual design system (type, colour, spacing, components) lives in [`/design`](design/).

## Repository layout

```
app/                  Routes: (public) site, (auth) login/signup/2FA, portal, admin, api
components/           UI components built on the design tokens
lib/                  Supabase clients, auth guards, Stripe, Turnstile, triage trigger
proxy.ts              Per-request CSP nonce and session refresh (Next.js 16 "proxy", formerly middleware)
supabase/migrations/  Schema, functions and RLS policies
supabase/seed.sql     Fictional articles and requests
supabase/functions/   triage-request Edge Function
scripts/              Demo users, RLS tests, webhook test, end-to-end test
n8n/                  Equivalent n8n workflow (JSON export)
design/               Design system tokens, component CSS and previews
```

## Run it locally

Requirements: Node 22+, Docker (for the local Supabase stack), and `psql` for the test scripts.

```bash
npm install
npx supabase start                 # local Postgres, Auth and Edge Runtime; applies migrations and seed
cp .env.example .env.local         # then paste the local keys printed by `supabase start`
npm run demo-users                 # creates the demo admin and client from DEMO_* in .env.local
npm run dev                        # http://localhost:3000
```

For local work, `.env.local` takes the URL and keys that `npx supabase status` prints, the Turnstile test keys already in `.env.example`, and a Stripe **test** secret key. Keep `DEMO_CLIENT_EMAIL=marina@example.com`: the seed data includes two requests for that address, and they are linked to the account when it is created.

To run the AI triage locally, put `TRIAGE_SECRET` and `ANTHROPIC_API_KEY` in `supabase/functions/.env` and run `npx supabase functions serve triage-request`. Without an API key, requests are saved and marked *AI skipped*.

### Tests

```bash
npm run typecheck
bash scripts/test-rls.sh           # 21 checks: anon, client, admin, with and without 2FA
npm run build && npm start         # then, in another terminal:
node scripts/test-webhook.mjs      # signed Stripe events → status changes, replay, late expiry
node scripts/e2e.cjs               # Playwright: pages, headers, intake, client isolation, admin 2FA flow
```

`test-webhook.mjs` expects `STRIPE_WEBHOOK_SECRET=whsec_localtestsecret` in `.env.local`. The E2E script needs a fresh seed (`npx supabase db reset && npm run demo-users`) and Playwright with Chromium.

## Deploy: what you need to set up

Everything below uses free plans. Do the steps in this order.

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com) (Free plan).
2. Link it and apply the schema:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push --remote --include-seed   # applies migrations and the sample data
   ```
3. **Authentication → URL Configuration**
   - Site URL: `https://<your-app>.vercel.app`
   - Redirect URLs: `https://<your-app>.vercel.app/auth/callback`
4. **Authentication → Sign In / Providers → Email**: leave email confirmation on.
5. **Authentication → Multi-Factor**: make sure **TOTP** is enabled (it is on by default).
6. Deploy the Edge Function and set its secrets:
   ```bash
   npx supabase functions deploy triage-request --no-verify-jwt
   npx supabase secrets set \
     ANTHROPIC_API_KEY=<your Claude API key> \
     TRIAGE_SECRET=<same value as in Vercel> \
     AI_DAILY_LIMIT=50 \
     AI_PER_EMAIL_DAILY_LIMIT=3
   # optional: AI_MODEL=claude-haiku-5-5 for the lowest cost (default is claude-opus-5-5)
   ```
   `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to Edge Functions automatically.
   The function enables Claude's server-side refusal fallback for Opus, Sonnet and Fable models; it is skipped for Haiku, which does not offer it.
7. Copy from **Project Settings → API Keys**: the project URL, the **publishable** key and the **secret** key.

### 2. Cloudflare Turnstile

In the Cloudflare dashboard, open **Turnstile → Add widget**, add your Vercel domain (and `localhost` for development), choose **Managed** mode, and copy the site key and the secret key.

### 3. Stripe (test mode)

1. In the Stripe dashboard, switch on **Test mode**.
2. **Developers → API keys**: copy the secret key (`sk_test_…`).
3. **Developers → Webhooks → Add endpoint**
   - URL: `https://<your-app>.vercel.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`
   - Copy the signing secret (`whsec_…`).

Test card: `4242 4242 4242 4242`, any future date, any CVC.

### 4. Vercel

Import the GitHub repository in Vercel (framework preset: Next.js) and add these environment variables for **Production** (and Preview if you use it):

| Variable | Where it comes from | Exposed to browser |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-app>.vercel.app` | yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (`sb_publishable_…`) | yes |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key | yes |
| `SUPABASE_SECRET_KEY` | Supabase secret key (`sb_secret_…`) | no |
| `TURNSTILE_SECRET_KEY` | Turnstile secret key | no |
| `STRIPE_SECRET_KEY` | Stripe test secret key (`sk_test_…`) | no |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (`whsec_…`) | no |
| `TRIAGE_SECRET` | A random string, e.g. `openssl rand -hex 32`; same value as the Supabase secret | no |
| `CRON_SECRET` | Another random string; Vercel sends it to the cron route automatically | no |

The Claude API key is **not** set in Vercel; only the Edge Function uses it.

`vercel.json` schedules the keep-alive cron once a day (the Hobby plan allows daily crons).

### 5. Demo accounts

From your machine, with `.env.local` pointing at the **production** Supabase project (URL and secret key) and the `DEMO_*` values filled in:

```bash
npm run demo-users
```

This creates a confirmed admin and a confirmed client and sets the admin role. The first time the admin signs in, the app asks them to set up TOTP. To make another existing user an admin, run in the SQL Editor:

```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'someone@example.com');
```

### 6. Backup keep-alive (optional)

Supabase pauses free projects after a week without activity. Vercel Cron already pings `/api/cron/keepalive` every day. As a backup, add two repository secrets in GitHub (**Settings → Secrets and variables → Actions**): `SITE_URL` (`https://<your-app>.vercel.app`) and `CRON_SECRET` (same value as in Vercel). The workflow in `.github/workflows/keepalive.yml` then pings every three days.

## Limits and known gaps

- The concept is single-firm: one team of admins and its clients, with no multi-tenant workspaces.
- Email delivery uses Supabase's built-in sender, which is rate limited on the free plan; configure SMTP for real use.
- The n8n workflow was written to match n8n's export format and has not been run on a live n8n instance.

## License

[MIT](LICENSE)
