# Amazon.in Storefront

A React + TypeScript shopping storefront modeled on the Amazon.in experience. It includes product search, product detail pages, a cart, checkout, order history, and an admin dashboard for managing products and viewing sales analytics.

> **Unofficial project.** This is an educational clone. It is not affiliated with, endorsed by, or connected to Amazon. Amazon and the Amazon.in name and design belong to their owners. The `design/` folder holds saved reference pages used as the visual guide. Check licensing before any commercial use.

## Features

- **Storefront:** home page with category sections, search results, and product detail pages with reviews, wishlist, and "save for later".
- **Search:** keyword matching with stemming and synonym expansion (`src/utils/searchProducts.ts`).
- **Cart and checkout:** quantities, gift options, address entry, promo codes, optional GST invoice details, and payment by card, UPI, net banking, or cash on delivery.
- **Orders:** order confirmation page and order history.
- **Accounts:** sign up, sign in, and password reset. If Supabase is configured, sign-in goes through Supabase Auth. Otherwise accounts are stored in the browser.
- **Admin dashboard:** first-time admin setup, password-protected login, add/edit/delete products, sales analytics charts, and CSV export. The admin link is in the footer.

## Tech stack

- React 19 and TypeScript
- Vite 8
- Tailwind CSS 4
- `lucide-react` icons and `motion` animations

## Getting started

**Prerequisites:** [Node.js](https://nodejs.org/) (LTS) and npm.

```bash
git clone https://github.com/Kadari1Sanjay/amazon-website.git
cd amazon-website
npm install
npm run dev
```

Open <http://localhost:3000>.

## Environment variables

For local development, copy `.env.example` to `.env.local` (or to `secrets/.env`) and fill in the values you need. Every variable in the file is optional for running the app.

Vite only exposes variables prefixed with `VITE_` to the browser bundle, so treat every `VITE_` value as public.

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL. Enables Supabase Auth together with the anon key. |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable (anon) key. Safe for the browser. |
| `VITE_ADMIN_EMAIL` | Optional. Pre-fills the admin setup form. Not listed in `.env.example`. |

The remaining entries in `.env.example` (`SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `PAYMENT_SECRET_KEY`, `GEMINI_API_KEY`, `APP_URL`) are not read by the current frontend code. Never put private or service-role keys in a `VITE_` variable.

Environment files and common key formats (`.env*`, `secrets/`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.keystore`, `*.jks`, `credentials*.json`, `service-account*.json`, `.npmrc`) are listed in `.gitignore`. Do not commit real keys.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server on port 3000. |
| `npm run build` | Builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | Runs the TypeScript type check (`tsc --noEmit`). |

## First-time setup

- **Customers:** there is no seeded demo account. Create one from the Sign in page.
- **Admin:** open the admin dashboard from the footer link. On the first visit, create the single admin profile with a name, an email, and a password of at least 8 characters that includes letters and numbers. Only one admin profile is allowed per browser.

## How data is stored

This repository has no backend database. Cart, orders, accounts, product changes, and the admin profile are saved in the browser's `localStorage`. Data stays on the device where it was created.

**Security notes:** this is a demo. The admin password is hashed with PBKDF2-SHA256 (100,000 iterations) and a random salt. Customer account passwords use a simple non-cryptographic hash, so do not use real customer passwords with this code.

## Project structure

```text
src/
  App.tsx, main.tsx     App shell and routing between views
  pages/                Storefront and admin screens (home, search, product, cart,
                        checkout, orders, auth, admin)
  components/           Shared UI: header, footer, modals, admin analytics charts
  store/                Global state (StoreContext), saved to localStorage
  data/                 Product catalog
  lib/                  Supabase Auth helpers
  utils/                Search ranking and admin password hashing
  assets/images/        Product images
design/                 Saved reference pages of Amazon.in (desktop and mobile)
```

## License

No license has been chosen yet.
