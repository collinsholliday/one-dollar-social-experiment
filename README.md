# One Dollar Social Experiment

Mobile-first public social experiment with one-time $1 USD Stripe Checkout, a verified contribution counter, Chime instructions, and native share/copy interactions.

## Deploy

This project uses Vercel serverless functions. Connect this GitHub repository to Vercel and deploy the `main` branch.

## Required environment variables

Set these in Vercel Project Settings → Environment Variables for Production and Preview as appropriate:

- `STRIPE_SECRET_KEY` — Stripe secret key. Use a live-mode key only after your Stripe account and payment configuration are ready.
- `STRIPE_WEBHOOK_SECRET` — signing secret for the Stripe webhook endpoint `https://YOUR-DOMAIN/api/webhook`.
- `UPSTASH_REDIS_REST_URL` — Upstash Redis REST URL.
- `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis REST token.
- `STRIPE_PROFILE_ID` — Stripe `profile_` ID used as the MPP network ID.
- `MPP_API_CALL_AMOUNT` — explicitly chosen USD price for one paid agent API call (minimum $0.50 for card-based Shared Payment Tokens). Leave unset to keep the MPP endpoint disabled.

Create a free Upstash Redis database and copy its REST URL and token. Never put secrets in browser code or commit them to GitHub.

## Machine Payments Protocol (MPP)

A separate `/api/agent-payment` endpoint is scaffolded for Stripe MPP agent payments using Shared Payment Tokens (SPTs). It is deliberately disabled until `STRIPE_PROFILE_ID` and `MPP_API_CALL_AMOUNT` are configured. Set the call price explicitly; the Stripe MPP card minimum is $0.50 USD. This endpoint is separate from the human $1 Checkout flow and does not change its amount or create subscriptions. Stablecoin/Tempo payments are not enabled in this first version.

Stripe's current MPP guide: https://docs.stripe.com/payments/machine/mpp

## Stripe webhook

Create a webhook endpoint at `https://YOUR-DOMAIN/api/webhook` and subscribe to `checkout.session.completed`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.

The server creates a one-time Checkout Session for exactly $1.00 USD. The webhook verifies Stripe's signature and increments the counter only for paid, matching $1 sessions. Event IDs are deduplicated before counting.

## Important

The Chime handle is displayed as a manual payment option; those transfers cannot be automatically verified and are not included in the Stripe counter. The page is not a charity and contributions are not represented as tax-deductible donations.

A successful GitHub commit does not mean the site is deployed or live. Complete the hosting environment variables and webhook setup before advertising the live payment/counter features.