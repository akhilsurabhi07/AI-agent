# ReShire — apply on autopilot

A Next.js (App Router) web app + backend for the four-agent flow:
**Match score → Resume tailor → Assisted auto-apply → Tracker**, powered by Groq,
with Free / Pro / Gold plan gating. Built to plug into your existing site at reshire.in.

## Run it

```bash
npm install
cp .env.example .env.local      # fill in keys (or leave blank for demo mode)
npm run dev                     # http://localhost:3000
```

It runs **out of the box in demo mode** with seeded jobs and a deterministic
match scorer, so you can click the whole flow before wiring real credentials.
Add a `GROQ_API_KEY` to switch every agent to live Groq output.

## How the four agents map to code

| Agent | Where | Groq? |
|---|---|---|
| Job search | `app/api/jobs/route.js` | generates/searches listings (swap in your real feed) |
| Match / ATS score | `app/api/match/route.js` | scores fit + reasons + gaps |
| Resume tailor | `app/api/tailor/route.js` | rewrites resume, **no fabrication** prompt |
| Auto-apply | `components/ApplyAnimation.js` + tracker | assisted apply with the animated sequence |
| Tracker | `components/Tracker.js` | kanban, auto-updates on apply |

The Groq key lives only in server-side API routes (`lib/groq.js`) and is never
shipped to the browser.

## The match score is a *gate*, not just a number

The threshold slider (in `components/Onboarding.js`) decides what auto-apply
touches. Jobs below it are skipped — this is the deliberate guardrail against
spray-and-pray applying, which hurts the candidate and the platform.

## Plans & gating

`lib/plans.js` is the single source of truth:

- **Free** — match score, 5/month. The hook.
- **Pro (₹299)** — unlimited match + resume tailor. "Apply smarter, yourself."
- **Gold (₹599)** — all four incl. auto-apply + tracker. "We apply for you."

Prices are placeholders — tune against your token costs and market.

Gating is enforced **both** in the UI (locks/upgrade prompts) **and** server-side
in the API routes (e.g. `/api/tailor` returns HTTP 402 without a Pro+ plan). Never
trust a plan value sent from the browser.

## Connecting to your website (reshire.in)

The plan a user is on must come from *your* site, not the browser:

1. User signs in on reshire.in. Your server mints a short-lived **signed JWT**:
   `{ userId, plan: "free" | "pro" | "gold", exp }`.
2. The app/extension sends that token to `POST /api/verify-plan`.
3. That route verifies the signature with `RESHIRE_PLAN_SECRET` and returns the
   trusted plan. Replace the `verifyToken` stub there with real JWT verification
   (e.g. the `jose` package). The included stub accepts `demo:free|pro|gold`.

Set `RESHIRE_SITE_URL` for sign-in redirects.

## Payments

`components/PricingTiers.js` has the upgrade flow stubbed. In production:
choosing a paid plan opens **Razorpay** (recommended for India — UPI autopay)
or Stripe checkout → your server records the subscription → mints the plan token →
the app calls `verifyPlan(token)`. Search for `TODO` to find the swap points.

## Plugging in real jobs

`app/api/jobs/route.js` returns seeded/Groq-generated listings. Replace the body
with an adapter to your listings source (your DB, a partner feed, or your own
crawler that respects each site's terms).

## Important: auto-apply scope

This app implements **assisted** auto-apply (prepare + animate + submit with the
user in the loop). Fully automated submission across third-party job boards
(LinkedIn, Naukri, etc.) typically violates their terms of service and risks the
user's account. Keep a human sign-off step; it's safer for users and for you.

## Chrome extension

This web app is the brain. The extension is a thin client that:
- reuses the same API routes (`/api/match`, `/api/tailor`),
- calls `/api/verify-plan` with the user's token to unlock features,
- and renders a side panel (`chrome.sidePanel`, Manifest V3) instead of a popup
  so it persists while the agent works.

## Stack

Next.js 14 · React 18 · server-side Groq (OpenAI-compatible endpoint) · localStorage
for client state (swap for your DB when you wire accounts).
