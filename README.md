# DUFFTY Parfums — e-commerce shop + back office

A full-stack, production-style online perfume shop built for a fragrance brand launching in Germany: a trilingual storefront (German, English, French), a back office for the shop manager, and a REST + real-time API, with payments, transactional emails, SEO and marketing tracking.

**Live demo:** [Shop](https://duffty-web.vercel.app) · API health: [duffty-api.onrender.com/health](https://duffty-api.onrender.com/health)

> The API runs on a free hosting plan and sleeps when idle, so the first visit can take ~40 seconds to load products. The back office isn't public; see the screenshots below.

![Shop home page](docs/screenshots/shop-home.jpg)

## Highlights

**Storefront**
- German / English / French on every URL (`/de`, `/en`, `/fr`) with `hreflang`; the first visit picks the language from the visitor's country (Vercel geo header), then the browser language.
- Product pages with sizes, price per 100 ml (German price law), scent-note pyramid, scent profile, reviews with star breakdown and a sticky add-to-cart bar.
- Catalogue filters and search, wishlist, cart drawer with free-shipping progress, coupons, customer accounts and guest checkout.
- Stripe Checkout (card, PayPal, Klarna, Apple Pay, Google Pay, SEPA) or bank transfer, with stock reserved during payment.
- German/EU compliance: consent banner that gates every tracker, newsletter double opt-in, self-hosted fonts, VAT shown everywhere, legal checkout wording.
- SEO and sharing: server-rendered link previews for social crawlers, `sitemap.xml`, product feeds for Google Shopping and Meta.

**Back office**
- Dashboard with revenue chart, to-do list, top products and low-stock alerts.
- Order workflow: mark paid, ship with DHL tracking (customer is emailed), refund through Stripe, invoices and packing slips, Excel export.
- Live new-order notifications over socket.io.
- Product editor with texts in three languages, image upload, scent notes and a Google preview; inline price and stock editing.
- Reviews moderation, customers, discount codes, newsletter, messages, homepage and legal-page content.
- Marketing settings: Meta Pixel with server-side Conversions API, GA4 and Google Tag Manager, all managed without code.
- Role-based access: superadmin, admin, manager, editor.

## Screenshots

| Catalogue | Product page |
|---|---|
| ![Catalogue](docs/screenshots/shop-catalogue.jpg) | ![Product page](docs/screenshots/shop-product.jpg) |

| Back office dashboard | Order detail |
|---|---|
| ![Dashboard](docs/screenshots/admin-dashboard.jpg) | ![Order detail](docs/screenshots/admin-order.jpg) |

| Orders | Product editor | Marketing & tracking |
|---|---|---|
| ![Orders](docs/screenshots/admin-orders.jpg) | ![Product editor](docs/screenshots/admin-product.jpg) | ![Marketing settings](docs/screenshots/admin-marketing.jpg) |

<img src="docs/screenshots/shop-mobile.jpg" alt="Shop on mobile (German)" width="260">

## Tech stack

| Layer | Technology |
|---|---|
| API | Node.js 22, Express 5 (native ES modules), Mongoose 8, socket.io, node-cron jobs, Sharp image processing, Nodemailer |
| Data | MongoDB Atlas, images stored in GridFS |
| Shop & back office | React 19, Vite, Redux Toolkit, React Router 7, Bootstrap 5 + SCSS modules, Recharts |
| Integrations | Stripe Checkout + webhooks, Meta Pixel + Conversions API, GA4, Google Tag Manager, SMTP |
| Hosting | Render (API, Frankfurt), Vercel (shop + back office, plus 3 serverless functions), MongoDB Atlas |
| Quality | Vitest + Supertest (35 tests across the three apps), ESLint |

## Architecture

```
duffty-api/     Express REST + socket.io + cron jobs        → Render (Frankfurt)
duffty-web/     Shop (DE / EN / FR), SPA + 3 Vercel functions → Vercel
duffty-admin/   Back office (orders, products, content…)   → Vercel
render.yaml     Render Blueprint for the API
```

```
Browser ──▶ duffty-web (Vercel) ──fetch──▶ duffty-api (Render) ──▶ MongoDB Atlas (images in GridFS)
              │  /api/geo   country → language            │──▶ Stripe Checkout + webhook
              │  /api/meta  link previews for crawlers     │──▶ SMTP (order / shipping / newsletter emails)
              │  /api/feed  /sitemap.xml, /feeds/*.xml     │──▶ Meta Conversions API (server-side Purchase)
Staff ────▶ duffty-admin (Vercel) ──fetch + socket.io──────┘
```

## Run locally

Requirements: Node 22+ and a local MongoDB (`brew services start mongodb-community`).

```bash
cd duffty-api   && npm i && cp .env.example .env   # fill MONGODB_URI=mongodb://127.0.0.1:27017/duffty_local, JWT_SECRET=anything
npm run seed -- --reset      # demo catalogue, orders, content + admin@duffty.de / Duffty!2026
npm run dev                  # http://localhost:4000

cd ../duffty-web   && npm i && cp .env.example .env && npm run dev   # http://localhost:5173
cd ../duffty-admin && npm i && cp .env.example .env && npm run dev   # http://localhost:5174
```

Tests: `npm test` in each app (the API tests use the `duffty_test` database on the local MongoDB). Lint: `npm run lint`.

## Where things are

| API (`duffty-api/src`) | |
|---|---|
| `models/schema/*Schema.js`, `models/index.js` | one schema per file, exported as `xxxCollection` |
| `services/databaseApi/<Entity>/<verbNoun>.js` | one data function per file, re-exported from `index.js` |
| `services/orderFlow/` | checkout → stock reservation → payment → paid / cancel / ship / refund |
| `services/mailApi/` | email layout + texts in the 3 languages (`texts.js`) |
| `services/stripeApi/`, `metaApi/`, `mediaApi/` | one folder per integration |
| `api/*.js` (public) · `api/admin/*.js` (staff) | routers, mounted in `api/index.js` (public routes before `authStaff`) |
| `middleware/` | `auth.js` (Bearer JWT), `requireRoles.js`, `validateObjectId.js`, `errorHandler.js`, `socket.js` |
| `helpers/roles.js` | the role list: superadmin, admin, manager, editor |
| `helpers/pricing.js` | totals, shipping zones, coupons, VAT (unit tested) |
| `scheduler/jobs/` | cancel abandoned checkouts and unpaid bank transfers; review-request emails |
| `scripts/seed.js`, `scripts/createAdmin.js` | demo data, first admin |

| Web apps (`src/`) | |
|---|---|
| `store/*Slice.js` | Redux Toolkit slices (cart, auth, settings…) |
| `api/client.js` + `api/*.js` | fetch wrapper (throws on non-2xx) + one function per call |
| `components/<Name>/<Name>.jsx + .module.scss` | components with their own SCSS module |
| `pages/`, `layouts/`, `routes.jsx` | pages, layouts, route objects (admin routes carry `roles`) |
| `styles/_variables.scss`, `global.scss` | design tokens + utilities. Check here before inventing a class |
| `duffty-web/src/i18n/{de,en,fr}.js` | every shop text. Add a key to all 3 files |
| `duffty-web/src/helpers/tracking.js` | pixels + e-commerce events (consent-gated) |

Import aliases: `@components @pages @layouts @store @api @i18n/@context @helpers @styles`.

**Playbook "add a product field":** `productSchema.js` → (data functions accept the whole object) → admin `ProductEdit.jsx` input → shop `Product.jsx` display → translation keys if it has a label.

## Languages
- Every shop URL is under `/de`, `/en` or `/fr` (with `hreflang` for Google).
- On a first visit, `/` chooses the language in this order:
  1. the visitor's saved choice
  2. their country (Vercel geo header): DE/AT/CH → de, FR/BE/MA… → fr, others → en
  3. the browser language
  4. German
- The switcher in the header and footer remembers the choice.
- Content edited in the back office has DE / EN / FR tabs, and an empty language falls back to German.

## Deploy

1. **Atlas:** create a new project, a free M0 cluster in Frankfurt and a database user, and allow network access from `0.0.0.0/0`. Copy the connection string, ending with `/duffty`.
2. **Render:** New → Blueprint → this repo (`render.yaml`). Fill in the variables:
   - `MONGODB_URI`
   - `SHOP_URL` and `ADMIN_URL`: the Vercel URLs
   - `API_URL`: the Render URL
   - `CORS_ORIGIN`: shop and admin URLs, separated by a comma
   - `STRIPE_*` and `SMTP_*`
3. **Seed production once.** In the Render shell, run `SEED_ADMIN_EMAIL=you@… SEED_ADMIN_PASSWORD='…' npm run seed:prod -- --no-orders`. This loads the catalogue and content without demo orders.
4. **Vercel:** create two projects, `duffty-web` and `duffty-admin`, each with its folder as the root directory.
   - Set `VITE_API_URL` on both.
   - Also set `VITE_SHOP_URL` on the admin.
5. **Stripe:** Developers → Webhooks → add `https://<api>/api/webhooks/stripe`.
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
   - Put the signing secret in `STRIPE_WEBHOOK_SECRET`.
   - Turn on PayPal, Klarna, Apple Pay, Google Pay and SEPA under Settings → Payment methods.
6. **Domain:** add `duffty.de` on the shop project and `admin.duffty.de` on the admin project, then update `SHOP_URL`, `ADMIN_URL` and `CORS_ORIGIN` on Render.

## Before going live (Germany)
- [ ] Impressum, Datenschutz, AGB and Widerrufsbelehrung: the demo texts are templates with `[placeholders]`. Use a legal-text service (IT-Recht Kanzlei, Händlerbund, eRecht24).
- [ ] Company data under Settings → Store (it appears on invoices and in emails).
- [ ] Register with **LUCID** (Verpackungsregister) before shipping packages.
- [ ] If you sell to other EU countries above €10k/year: register for the VAT One-Stop-Shop (OSS).
- [ ] Cosmetics: the EU CPNP notification and a safety assessment are required for perfumes placed on the EU market.
- [ ] Replace the demo products and photos (images were cut from the mockups and are low resolution).
- [ ] Delete the demo coupons, or keep `WILLKOMMEN10` for the newsletter.
- [ ] Hosting: Vercel Hobby is for non-commercial use only, so a live shop should be on Vercel Pro.
