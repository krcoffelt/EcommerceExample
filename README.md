# Evening Reset Co. - E-commerce Storefront

## Features

- Home, product listing, product detail, cart, checkout, and confirmation pages
- Real cart behavior with localStorage persistence
- Database-backed products, orders, and inventory (Prisma)
- Promo code handling (`RESET10`, `EVENING15`)
- Shipping and tax calculations from backend pricing logic
- Stripe Checkout integration when keys are configured
- Stripe webhook idempotency tracking + payment confirmation + inventory decrement
- Tokenized confirmation links and public-safe order lookup response
- URL-synced PLP search/filter/sort state for shareable deep links
- Product metadata + Product JSON-LD for SEO
- Client-side funnel analytics events (`view_product`, `add_to_cart`, `begin_checkout`, `checkout_redirect`, `purchase_confirmed`)
- Responsive UI with subtle motion and reusable components

## Tech

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma + SQLite (default local DB)
- Stripe SDK
- Zod validation

## Run locally

```bash
npm install
npx prisma generate
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env` and set values:

```bash
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
```

- If Stripe keys are blank, checkout still creates real orders and updates inventory using a non-Stripe fallback.
- If Stripe keys are set, `/api/checkout/submit` returns a Checkout URL and payment completion is finalized by `/api/webhooks/stripe`.
- Confirmation flow uses `order` and `token` query params and `/api/orders/:orderNumber?token=...`.

## Stripe webhook (optional)

For local development with Stripe:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
