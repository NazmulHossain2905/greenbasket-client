# GreenBasket Client – Smart Grocery Marketplace & Delivery System (Frontend)

Live URL: _(deploy to Vercel and add the URL here)_
GitHub Repository: _(add your GitHub repository URL here)_

> Documentation map: start at `../docs/STATUS.md` for actual implementation status, `AGENTS.md` for engineering rules, and `../docs/ASSIGNMENT-10-REQUIREMENTS.md` for the plain-text assignment spec.

## Project Purpose

GreenBasket is an online grocery ordering and delivery platform. This repository contains the **Next.js frontend**: a responsive grocery marketplace where customers browse products, manage a shopping cart, place orders with Cash on Delivery or Stripe Checkout online payment, and chat with an AI grocery assistant. It also includes role-based dashboards for Admins, Store Managers, and Customers.

## Key Features

- Responsive home page with 3 hero sliders, featured products, special offers, why-choose, how-it-works and category sections (Framer Motion animations)
- Shop page with product search, category filter, availability filter, sorting and pagination
- Protected product details page with redirect-back-after-login
- BetterAuth authentication (email/password + Google OAuth redirect flow), forgot/reset password, role and pending-manager hooks
- Customer dashboard: overview with charts, cart, checkout (COD + Stripe Checkout), orders with cancel, profile; read-only `/payment/success`, `/payment/fail`, `/payment/cancel` result pages
- Store Manager dashboard: overview with charts, product management (add/edit/delete with image upload), order status management, profile
- Admin dashboard: platform statistics with charts, manage store managers (approve with store assignment / reject / activate / deactivate), manage transactions with status filter, profile
- AI Grocery Shopping Assistant (Google Gemini, via backend endpoint)
- Loading screens, skeleton loaders, custom 404 and error pages, empty states, toast notifications

## Technology Stack

- Next.js (App Router), React 19, Tailwind CSS v4, TypeScript auth modules (`src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts`); application pages are currently JavaScript (`AGENTS.md §2` also targets React Hook Form and Zod — see `docs/STATUS.md`)
- BetterAuth (`better-auth` + `@better-auth/mongo-adapter`) for cookie-backed sessions
- Native Fetch API, React Context API for auth + cart state
- Framer Motion, Lucide React, Sonner, Recharts

## NPM Packages Used

| Package | Purpose |
| --- | --- |
| next | Next.js framework (App Router) |
| react / react-dom | UI library |
| better-auth, @better-auth/mongo-adapter, mongodb | Client-hosted BetterAuth sessions and MongoDB adapter |
| tailwindcss, @tailwindcss/turbopack | Utility-first CSS with the Turbopack CSS pipeline |
| typescript, @types/react, @types/node | Type checking for auth modules |
| framer-motion | Hero slider + section entrance + hover animations |
| lucide-react | Icon set |
| sonner | Toast notifications |
| recharts | Dashboard charts (line / bar / pie) |

## Installation

```bash
git clone <repository-url>
cd greenbasket-client
npm install
cp .env.local.example .env.local   # then edit the values
npm run dev
```

The app starts on `http://localhost:3000`. The backend server must be running (see the greenbasket-server repository).

## Environment Variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL, e.g. `http://localhost:5000` |
| `BETTER_AUTH_SECRET` | Server-only BetterAuth signing/encryption secret (generate with `openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Public client origin, e.g. `http://localhost:3000` |
| `MONGODB_URI`, `DB_NAME` | MongoDB connection shared with the Express backend |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Server-only Google OAuth credentials for BetterAuth |

Only `NEXT_PUBLIC_*` values reach the browser; `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, and `MONGODB_URI` are server-side Next.js variables and must never be committed. All other secrets (Gemini API key, Stripe secret and webhook signing keys) live only in the Express backend; no Stripe keys are needed in this frontend.

**Backend authentication:** BetterAuth's `jwt()` plugin issues a short-lived JWT at `/api/auth/token` (`GET`), and `src/lib/getClientToken.ts` attaches it as `Authorization: Bearer` on Express API calls. Express verifies it against `/api/auth/jwks` using `jose` — no shared secret or BetterAuth package on the server.

## Development Commands

```bash
npm run dev     # development server
npm run build   # production build
npm start       # run production build
npm run lint    # ESLint
```

## Google Sign-In Setup

Google sign-in is handled by BetterAuth inside this Next.js app. The Express backend has no Google OAuth code.

1. Google Cloud Console → APIs & Services → Credentials → Create OAuth Client ID (Web application).
2. Add `http://localhost:3000` (and your deployed URL) to **Authorized JavaScript origins**.
3. Add `http://localhost:3000/api/auth/callback/google` (and the deployed equivalent) to **Authorized redirect URIs**.
4. Copy the Client ID into `GOOGLE_CLIENT_ID` and the Client Secret into `GOOGLE_CLIENT_SECRET` in `greenbasket-client/.env.local`. Both are server-only variables — never prefix them with `NEXT_PUBLIC_`.

## Deployment (Vercel)

1. Push this repository to GitHub and import it on Vercel.
2. Set `NEXT_PUBLIC_API_URL` (your deployed backend URL), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (deployed client URL), `MONGODB_URI`, `DB_NAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
3. Deploy. All routes work on direct reload; logged-in sessions persist via the httpOnly cookie.
