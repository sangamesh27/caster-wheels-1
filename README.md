# Apex Caster Industries website (placeholder brand)

Astro 7 + React islands + Tailwind v4. All pages are prerendered; only `/api/rfq` runs on the server.

## Commands

| Command | What it does |
|---|---|
| `npm run build:catalog` | Reads `Kingcraft_Caster_Models_Catalog.xlsx` (project root or `/data`), sheet **All Models** → writes `src/data/catalog.json` + `src/types/catalog.ts`. Stops with an error on missing columns, duplicate Model Nos or unknown wheel materials. |
| `npm run dev` | Dev server |
| `npm run build` | Type check (`astro check`) + production build |
| `node dist/server/entry.mjs` | Run the built site (set `PORT`, `HOST`) |

> The committed catalogue is **sample data** (a yellow PREVIEW banner shows on every page). Run `npm run build:catalog` with the real spreadsheet before launch. The banner disappears automatically.

## Where to edit

| What | File |
|---|---|
| Brand name, phone, WhatsApp, emails, address, GSTIN, default theme | `src/config/siteConfig.ts` |
| Product photos | `src/config/productImages.ts` + `public/images/products/README.md` |
| Wheel material hardness / temperature / floor data | `MATERIALS` in `scripts/build-catalog.mjs`, then re-run `build:catalog` |
| Series grouping rules | `seriesKeyFor()` in `scripts/build-catalog.mjs` |
| Home page series cards, specialty products | `src/data/catalog.ts` |
| Industries, construction notes | `src/data/content.ts` |
| Theme colours | `src/styles/global.css` |
| Brochure PDF | put it at `public/brochure/product-catalog.pdf` |
| Production domain | `site` in `astro.config.mjs` |

## RFQ delivery

Copy `.env.example` to `.env` and set one of `RESEND_API_KEY`, `SMTP_HOST` (also `npm i nodemailer`) or `RFQ_WEBHOOK_URL`. With none set, submissions are logged to the server console (mock mode) and the buyer still sees a reference number.

## Hosting

Uses `@astrojs/node` (standalone). For Vercel, Netlify or Cloudflare, swap the adapter in `astro.config.mjs`. Nothing else changes.
