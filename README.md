# BikriNest — Community Buy & Sell Marketplace (Web)

BikriNest is a community marketplace where people buy and sell pre-owned products.
Buyers browse moderated listings from verified sellers, pay securely with Stripe,
track orders, and review sellers. Sellers (after admin approval) manage listings
and sales. Admins manage users, sellers, applications, listings, categories,
orders, transactions, and reviews.

## Tech stack

- Next.js 16 (App Router, JavaScript/JSX), React 19, Tailwind CSS v4
- Better Auth (MongoDB adapter, email/password + Google OAuth, JWT plugin)
- MongoDB as the shared database with the Express API (`api/` repo)
- shadcn-style UI primitives (Radix alert-dialog), lucide-react icons, sonner toasts
- ImgBB for image uploads, Stripe Checkout (handled by the API)

## NPM packages used

See `package.json`: `next`, `react`, `react-dom`, `better-auth`,
`@better-auth/mongo-adapter`, `mongodb`, `lucide-react`, `sonner`,
`framer-motion`, `@radix-ui/react-alert-dialog`, `class-variance-authority`,
`clsx`, `tailwind-merge`, `tailwindcss`, `eslint`.

## Local development

```bash
cd web
npm install
cp .env.example .env   # or create .env with the variables below
npm run dev            # http://localhost:3000
```

Run the API (`api/` folder) on port 8000 at the same time.

## Environment variables (names only — never commit secrets)

Frontend `web/.env`:

```
BETTER_AUTH_URL=
BETTER_AUTH_SECRET=
NEXT_PUBLIC_SERVER_URL=
NEXT_PUBLIC_BETTER_AUTH_URL=
MONGODB_URI=
MONGODB_DB_NAME=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_IMGBB_API_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
CHATBOT_REQUIRE_AUTH=true
```

For production, point `BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`, and
`NEXT_PUBLIC_SERVER_URL` at the deployed web/API origins — never localhost.
`MONGODB_URI` and the Google secret are server-only (used by the Next server
runtime for Better Auth); no secret is prefixed with `NEXT_PUBLIC_` except the
publishable Stripe key and the (client-used) ImgBB key.

## Seed data & test accounts

```bash
cd web
node --env-file=.env scripts/seed.mjs
```

This idempotently creates marketplace categories, sample listings, and test
accounts through Better Auth sign-up (roles are then applied server-side).

#### Demo accounts (for evaluation only — not production credentials)

All demo accounts use the shared demo password **`BikriNest@123`**. Never reuse
these on a real deployment.

| Email | Role |
| --- | --- |
| admin@bikrinest.demo | Admin |
| samiul@bikrinest.demo | User (buyer) |
| nusrat.buyer@bikrinest.demo | User (buyer) |
| rahim@bikrinest.demo | User (buyer) |
| mehedi@bikrinest.demo | Seller (approved) |
| sadia@bikrinest.demo | Seller (approved) |
| imran@bikrinest.demo | Seller (approved) |
| farhan@bikrinest.demo | Seller (approved) |
| nusrat@bikrinest.demo | Seller (approved) |
| arif@bikrinest.demo | Seller (approved) |
| tanvir@bikrinest.demo | Seller (approved) |

### Creating/promoting the first admin

Public registration can only create buyers (`user`) or pending sellers.
To bootstrap an admin: register normally, then in MongoDB set that user's
`role` field to `"admin"` in the `user` collection of the `MONGODB_DB_NAME`
database (or run the seed, which does this for `admin@bikrinest.demo`).

## Roles & dashboards

- Buyer: `/dashboard/user` (orders, wishlist, reviews, become-a-seller, profile)
- Approved seller: `/dashboard/seller` (listings, sales, purchases, profile).
  Pending sellers land on the buyer dashboard with a pending-application card
  (full buyer access, no seller tools); rejected applicants are normal buyers
  with a rejection notice and resubmission link in the buyer dashboard.
- Admin: `/dashboard/admin` (users, sellers, applications, listings,
  categories, orders, transactions, reviews)

Sellers also have full buyer capabilities via *My Purchases* and the buyer
order pages.

## Advanced search (how it works)

All searching happens on the Express/MongoDB backend (`GET /api/listings`):

- `search=` — word-boundary (optional-plural) match over listing `title`,
  `description`, **and category name**, so `phone` finds Mobile Phones
  listings without matching `headphone`, and `fashion` finds Fashion listings
- `category=` — category id (or name, resolved server-side)
- `condition=` — `new | like-new | used | refurbished`
- `location=` — case-insensitive location match
- `minPrice=` / `maxPrice=` — MongoDB `$gte` / `$lte` range on `price`
- `sortBy=price&order=asc|desc`, `sortBy=newest`, `sortBy=popular`
- `page=` / `limit=` — pagination with `{ total, totalPages }` metadata

Only approved, available listings are returned. The browse page debounces
text input and syncs URL parameters with results.

## Authentication, JWT & authorization

- Better Auth issues a short-lived JWT (`/api/auth/token`, issuer = audience =
  the web app URL, 15 min expiry, `exp` enforced by `jose`).
- The Express API verifies tokens with `jose` against the JWKS endpoint,
  rejects missing/invalid tokens with **401**, then loads the user from
  MongoDB and applies role middleware (`verifyAdmin`; `verifyUser` for
  buyer-capable accounts — buyers *and* sellers of any approval status;
  `verifyApprovedSeller` for seller-only endpoints) returning
  **403** when permission is lacking. Banned users are rejected too.
- Ownership is checked on every protected operation (own listings, own
  orders, own wishlist/reviews). Role/price/status values from request
  bodies are never trusted for protected fields.

## AI shopping assistant

The floating **BikriNest Assistant** (bottom-right on every page) is backed by
the server route `POST /api/chat` (`src/app/api/chat/route.js`):

- Requires a signed-in session by default (`CHATBOT_REQUIRE_AUTH=true`).
- Parses product keywords, category, budget, condition, and location from the
  message (with prior-turn context for follow-ups), retrieves **real approved
  listings** from the Express API, applies a final relevance guard (e.g.
  headphones/TVs are never returned for a phone request, over-budget items are
  dropped), and only then asks Gemini to explain the retrieved results.
- `GEMINI_API_KEY` stays server-side (`.env`/`.env.local`, never `NEXT_PUBLIC_`).
  Listing cards in the chat link to the real `/listings/<id>` pages. If nothing
  matches, the assistant says so and shows no product cards.

## MongoDB analytics

Dashboard statistics are computed server-side with aggregation pipelines
(`$match`, `$group`, `$lookup`, `$sort`, `$dateToString` monthly trends):
buyer spend from paid orders, seller revenue/listings-by-status/monthly
sales, and platform totals, revenue trends, and category popularity for
admins. No dashboard totals are calculated from frontend-loaded arrays.

## Payments (Stripe test mode)

Payments are one-time, dynamic Checkout Sessions created by the API using
the listing price read from MongoDB (`price_data`/`product_data`). Listing
prices are stored and displayed in Bangladeshi Taka (BDT, `৳`); the API
converts major units to Stripe minor units (×100) and charges in BDT.
Checkout is prefilled with the signed-in buyer's name/email via a reusable
Stripe Customer stored server-side (falling back to `customer_email`).
There are **no webhooks**: after returning from Stripe, the app posts the session
id to `POST /api/payments/verify`, which re-retrieves the session from
Stripe with the server secret key and checks buyer, amount, and currency
before marking the order paid and the listing sold. In Stripe test mode use
card `4242 4242 4242 4242` with any future expiry/CVC on the hosted checkout.

## Build & lint

```bash
npm run lint
npm run build
npm run start
```

## Deployment

- Live website URL: https://bikri-nest.vercel.app
- Client repository: https://github.com/sayemeen-islam/bikri-nest
- Server repository: https://github.com/sayemeen-islam/bikri-nest-server

Deploy `web/` to Vercel (or any Next.js host) and `api/` separately; set the
production environment variables above on both. See the API README in the
`api/` folder for backend variables and endpoint documentation.
