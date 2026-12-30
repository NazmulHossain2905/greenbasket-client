# GreenBasket Client – Smart Grocery Marketplace

## Overview
GreenBasket Client is a production-ready, modern, responsive Next.js application built with the App Router, TypeScript, Tailwind CSS, and Framer Motion. It delivers an immersive, feature-rich grocery shopping experience with real-time inventory browsing, advanced filtering, secure cart management, Stripe and Cash on Delivery checkout, order tracking, a Gemini-powered AI grocery assistant, and dedicated role-based dashboards for store managers and platform administrators.

## Live Demo
- **Frontend App:** [https://greenbasket-online.vercel.app/](https://greenbasket-online.vercel.app/)
- **Backend API:** [https://greenbasket-apis.vercel.app/](https://greenbasket-apis.vercel.app/)

## Screenshots
- **Homepage:** Grocery hero slides, featured products, special offers, and category grid.
- **Shop & Product Details:** Advanced search, category filters, pagination, stock indicators, and customer reviews.
- **Cart & Checkout:** Interactive quantity controls, delivery address form, and secure Stripe Checkout / COD options.
- **Customer Account & Orders:** Order history, tracking, live status updates, and profile management.
- **Dashboards:** Store manager inventory & order fulfillment dashboard + Admin platform analytics & manager approval console.

## Features
- **Smart Browsing & Search:** Instant product search, category filtering, sorting by price/popularity, and responsive pagination.
- **AI Grocery Assistant:** Interactive chatbot powered by Google Gemini, offering meal suggestions, grocery list generation, and alternative product recommendations grounded in the live product catalogue.
- **Cart & Secure Checkout:** Seamless cart management with automated subtotal/discount calculation and Stripe Checkout / Cash on Delivery.
- **Role-Based Dashboards:** 
  - *Customer:* Order tracking, cancellation, and profile management.
  - *Store Manager:* Store-assigned inventory management, image uploads, and order fulfillment.
  - *Admin:* Platform-wide analytics, manager approval & store assignment, and transaction oversight.

## Tech Stack
- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, Lucide React icons
- **Animations:** Framer Motion
- **Forms & Validation:** React Hook Form, Zod
- **Authentication:** BetterAuth (`better-auth`, `@better-auth/mongo-adapter`) with JWT plugin
- **State & UI Feedback:** Sonner (Toast notifications), Recharts (Analytics)
- **HTTP Client:** Fetch / Axios

## Project Architecture
GreenBasket Client acts as the primary user interface layer communicating with the decoupled Express.js REST API backend. Authentication is handled seamlessly using BetterAuth (storing sessions via MongoDB adapter and issuing short-lived JWTs). Client components securely pass `Bearer` tokens to the backend for authenticated operations while maintaining optimal client-side caching and responsive server-rendered views.

## Project Structure
```text
greenbasket-client/
├── src/
│   ├── app/                # Next.js App Router (pages, layouts, auth routes)
│   ├── components/         # Reusable UI components & feature widgets
│   ├── lib/                # Auth configuration (BetterAuth client & server)
│   └── types/              # TypeScript interfaces and types
├── public/                 # Static assets & icons
├── .env.local.example      # Environment variables template
├── package.json
└── tailwind.config.js
```

## Installation & Setup

### Prerequisites
- Node.js (v20 or higher)
- npm

### Clone Repository
```bash
git clone https://github.com/NazmulHossain2905/greenbasket-client
cd greenbasket-workspace/greenbasket-client
```

### Client Setup
```bash
npm install
cp .env.local.example .env.local
# Fill in required environment variables in .env.local
npm run dev
```

### Server Setup
*Note: Ensure the backend server (`greenbasket-server`) is running concurrently for full API integration.*
```bash
cd ../greenbasket-server
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

### Client Environment Variables (`greenbasket-client/.env.local`)
- `NEXT_PUBLIC_API_URL` — Backend REST API URL (e.g., `http://localhost:5000/api`)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth Client ID
- `BETTER_AUTH_SECRET` — Secret key for BetterAuth session encryption
- `BETTER_AUTH_URL` — Base URL for BetterAuth authentication (e.g., `http://localhost:3000`)
- `MONGODB_URI` — MongoDB connection string for BetterAuth adapter
- `DB_NAME` — Database name
- `GOOGLE_CLIENT_ID` — Google OAuth Client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth Client Secret

### Server Environment Variables (`greenbasket-server/.env`)
- `PORT` — Server port (e.g., `5000`)
- `NODE_ENV` — Environment (`development` or `production`)
- `MONGODB_URI` — MongoDB connection string
- `DB_NAME` — Database name
- `BETTER_AUTH_URL` — Client URL for JWKS key discovery
- `CLIENT_URL` — Frontend origin URL for CORS
- `SERVER_URL` — Backend server public URL
- `GEMINI_API_KEY` — Google Gemini API key for AI assistant
- `STRIPE_SECRET_KEY` — Stripe secret key for payment processing
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook signing secret
- `STRIPE_CURRENCY` — Default payment currency (e.g., `usd`)

## API Documentation

### API Base URL
`https://greenbasket-apis.vercel.app/api` (or `http://localhost:5000/api` locally)

### API Endpoints
- **Authentication:** Managed via BetterAuth (`/api/auth/*`) & backend token verification.
- **Products:** 
  - `GET /api/products` — Retrieve paginated, filtered, and sorted products.
  - `GET /api/products/:id` — Get product details.
  - `POST /api/products` — Create product (Manager/Admin).
  - `PATCH /api/products/:id` — Update product (Manager/Admin).
  - `DELETE /api/products/:id` — Delete product (Manager/Admin).
- **Categories:** `GET /api/categories`, `POST /api/categories`
- **Orders:** 
  - `POST /api/orders` — Create a new order (COD or Stripe initialization).
  - `GET /api/orders/my` — Get authenticated customer's orders.
  - `PATCH /api/orders/:id/status` — Update order status (Manager/Admin).
  - `PATCH /api/orders/:id/cancel` — Cancel pending order.
- **Payments:**
  - `POST /api/payments/stripe/checkout` — Create Stripe Checkout Session.
  - `GET /api/payments/stripe/status/:sessionId` — Verify payment status.
  - `POST /api/payments/stripe/webhook` — Secure Stripe webhook endpoint.
- **AI Assistant:**
  - `POST /api/ai/chat` — Gemini-powered grocery assistant with catalogue grounding.
- **Dashboard & Analytics:**
  - `GET /api/dashboard/manager` — Store-specific sales and inventory stats.
  - `GET /api/dashboard/admin` — Platform-wide statistics and revenue overview.

## Authentication & Authorization
- **Authentication:** BetterAuth handles secure scrypt password hashing, session cookies, and JWT generation.
- **Authorization:** Backend JWKS verification combined with strict role middleware (`admin`, `manager`, `customer`). Store managers are strictly restricted to their assigned store's products and orders.

## Database Schema
- **User:** Manages authentication profiles, roles (`admin`, `manager`, `customer`), and store assignments.
- **Store:** Represents grocery store locations managed by store managers.
- **Category:** Organizes grocery items into searchable departments.
- **Product:** Stores inventory, pricing, stock levels, and store association.
- **Order:** Tracks items, delivery address, payment method, order status, and customer reference.
- **Transaction:** Logs Stripe payment intents, statuses, and revenue records.

## Usage
1. Open the application in your browser (`http://localhost:3000`).
2. Register as a new customer or log in with demo credentials.
3. Browse the Shop page, filter by categories, and add items to your cart.
4. Interact with the AI Grocery Assistant for meal planning and recommendations.
5. Proceed to checkout, enter your delivery address, and choose Cash on Delivery or Stripe payment.
6. Track your orders in your profile dashboard.

## Testing
- **Frontend Lint & Build:**
  ```bash
  npm run lint
  npm run build
  ```

## Deployment
- **Frontend Hosting:** Deployed on Vercel (`https://greenbasket-online.vercel.app/`).
- **Backend Hosting:** Deployed on Vercel (`https://greenbasket-apis.vercel.app/`).

## Contributing
*This project was built as an academic assignment (Assignment 10, Category 07). Contributions are currently closed.*

## License
MIT License

## Author
Nazmul Hossain — [github.com/NazmulHossain2905](https://github.com/NazmulHossain2905)

## Acknowledgements
- Assignment 10, Category 07 requirements & specifications.
- OpenCode agent harness and tooling ecosystem.
