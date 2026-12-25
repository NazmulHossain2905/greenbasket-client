# GreenBasket Client – Smart Grocery Marketplace & Delivery System (Frontend)

Live URL: _(deploy to Vercel and add the URL here)_
GitHub Repository: _(add your GitHub repository URL here)_

> Documentation map: start at `../docs/STATUS.md` for actual implementation status, `AGENTS.md` for engineering rules, and `../docs/ASSIGNMENT-10-REQUIREMENTS.md` for the plain-text assignment spec.

## Project Purpose

GreenBasket is an online grocery ordering and delivery platform. This repository contains the **Next.js frontend**: a responsive grocery marketplace where customers browse products, manage a shopping cart, place orders with Cash on Delivery or SSLCommerz online payment, and chat with an AI grocery assistant. It also includes role-based dashboards for Admins, Store Managers, and Customers.

## Key Features

- Responsive home page with 3 hero sliders, featured products, special offers, why-choose, how-it-works and category sections (Framer Motion animations)
- Shop page with product search, category filter, availability filter, sorting and pagination
- Protected product details page with redirect-back-after-login
- JWT authentication (email/password + Google Sign-In), forgot/reset password
- Customer dashboard: overview with charts, cart, checkout (COD + SSLCommerz), orders with cancel, profile
- Store Manager dashboard: overview with charts, product management (add/edit/delete with image upload), order status management, profile
- Admin dashboard: platform statistics with charts, manage store managers (activate/deactivate), manage transactions with status filter, profile
- AI Grocery Shopping Assistant (Google Gemini, via backend endpoint)
- Loading screens, skeleton loaders, custom 404 and error pages, empty states, toast notifications

## Technology Stack

- Next.js (App Router), JavaScript, React 19, Tailwind CSS v4 (current implementation; `AGENTS.md §2` specifies TypeScript, React Hook Form, and Zod as the target stack — see `docs/STATUS.md`)
- Native Fetch API, React Context API for auth + cart state
- Framer Motion, Lucide React, Sonner, Recharts

## NPM Packages Used

| Package | Purpose |
| --- | --- |
| next | Next.js framework (App Router) |
| react / react-dom | UI library |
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
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Client ID (public client ID only) |

Secrets (JWT secret, Gemini API key, SSLCommerz credentials, DB URI) live **only on the backend** — never exposed to the browser.

## Development Commands

```bash
npm run dev     # development server
npm run build   # production build
npm start       # run production build
npm run lint    # ESLint
```

## Google Sign-In Setup

1. Google Cloud Console → APIs & Services → Credentials → Create OAuth Client ID (Web application).
2. Add your frontend URL (e.g. `http://localhost:3000` and your Vercel URL) to **Authorized JavaScript origins**.
3. Copy the Client ID into `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (frontend) and `GOOGLE_CLIENT_ID` (backend).

## Deployment (Vercel)

1. Push this repository to GitHub and import it on Vercel.
2. Set `NEXT_PUBLIC_API_URL` (your deployed backend URL) and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
3. Deploy. All routes work on direct reload; logged-in sessions persist via the httpOnly cookie.
