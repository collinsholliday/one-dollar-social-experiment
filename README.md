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

Create a free Upstash Redis database and copy its REST URL and token. Never put secrets in browser code or commit them to GitHub.

## Stripe webhook

Create a webhook endpoint at `https://YOUR-DOMAIN/api/webhook` and subscribe to `checkout.session.completed`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.

The server creates a one-time Checkout Session for exactly $1.00 USD. The webhook verifies Stripe's signature and increments the counter only for paid, matching $1 sessions. Event IDs are deduplicated before counting.

## Important

The Chime handle is displayed as a manual payment option; those transfers cannot be automatically verified and are not included in the Stripe counter. The page is not a charity and contributions are not represented as tax-deductible donations.

A successful GitHub commit does not mean the site is deployed or live. Complete the hosting environment variables and webhook setup before advertising the live payment/counter features.