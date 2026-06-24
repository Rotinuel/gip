# Signal — AI-Assisted Forex Signal Platform

Next.js 16 (App Router, Bun, plain JS) · Supabase · Paystack · WhatsApp Cloud API.

Indicator-driven signal generation (RSI, MACD, SMA) with honest, explainable confidence
scoring — not a black box, not a "99% accuracy" claim.

## Stack

- **Runtime**: Bun
- **Frontend**: Next.js 16, Tailwind v4 (purple / gold / lemon-green theme)
- **Auth**: Custom JWT (`jose`) via `proxy.js` (Next.js 16's root-level route protection), bcrypt password hashing
- **Database**: Supabase (Postgres + RLS)
- **Market data**: Twelve Data API
- **Signals**: `technicalindicators` npm package (RSI, MACD, SMA, EMA)
- **Billing**: Paystack (recurring subscriptions, ₦)
- **Alerts**: WhatsApp Cloud API

## 1. Install

```bash
bun install
```

## 2. Set up Supabase

1. Create a project at supabase.com.
2. Open the SQL Editor and run `supabase/schema.sql` in full.
3. Copy your Project URL and `service_role` key into `.env.local`.

## 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in:
- `JWT_SECRET`, `CRON_SECRET` — any long random strings (`openssl rand -hex 32`)
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- `TWELVE_DATA_API_KEY` — free tier at twelvedata.com
- `PAYSTACK_SECRET_KEY` and your three plan codes (create recurring plans in the Paystack dashboard first, in ₦10,000 / ₦25,000 / ₦50,000)
- `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` — from your Meta developer app

## 4. Run locally

```bash
bun run dev
```

Visit `http://localhost:3000`.

## 5. Wire up the cron jobs

Candle ingestion and signal generation are exposed as protected API routes
(`/api/cron/fetch-candles`, `/api/cron/generate-signals`), called with a bearer token
matching `CRON_SECRET`. Two corresponding Bun scripts are included so you can drive them
from any scheduler:

```bash
bun run scripts/run-candle-fetch.js
bun run scripts/run-signal-gen.js
```

**On a VPS / Fly.io** (recommended, since you're also self-hosting the app): add both as
cron entries, e.g.:

```cron
*/5 * * * * cd /app && bun run scripts/run-candle-fetch.js >> /var/log/candles.log 2>&1
*/5 * * * * sleep 60 && cd /app && bun run scripts/run-signal-gen.js >> /var/log/signals.log 2>&1
```

**On Vercel**: use Vercel Cron (`vercel.json`) pointing at the two API routes directly
instead of the Bun scripts, with the `Authorization` header set.

## 6. Paystack webhook

In the Paystack dashboard, set your webhook URL to:

```
https://yourdomain.com/api/paystack/webhook
```

This keeps `subscriptions.status` in sync automatically on payment and cancellation events.

## How signals are generated

`lib/indicators.js` computes RSI(14), MACD(12,26,9), and SMA(20/50) from the last 100
candles per pair. Each indicator casts one vote (BUY/SELL/neutral). Direction is whichever
side has more votes; **confidence is the literal percentage of indicators that agreed** —
e.g. if RSI and MACD both say BUY but SMA disagrees, that's 67%, not a number invented to
sound impressive. This is the same honesty principle from the original product brief:
no fabricated accuracy claims.

## What's stubbed vs. real

- **Real and working**: auth, trial/subscription gating, indicator math, signal storage,
  dashboard UI, Paystack initialize + webhook handling, WhatsApp send helper.
- **Needs your API keys to go live**: Twelve Data (market data), Paystack (real plan
  codes + secret key), WhatsApp Cloud API (phone number ID + access token from Meta).
- **Not built (flagged in the original plan as "add later")**: copy trading, the AI chat
  assistant, automated trade execution, broker integration. The signal engine here is
  intentionally rule-based and transparent rather than an opaque ML model — that was a
  deliberate choice, not a missing piece.

## Legal note

Add a clear "not financial advice" disclaimer in your terms (already in the UI). Nigeria's
SEC has been tightening oversight on fintech/trading apps — get a quick legal review before
charging real money, even for a signals-only product.
# gip
