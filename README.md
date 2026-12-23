# Apex Caster Industries website (placeholder brand)

Astro 7 + React islands + Tailwind v4. The site is fully static; the only server code is the form endpoint, a Netlify Function in `netlify/functions/rfq.mts` served at `/api/rfq`.

## Commands

| Command | What it does |
|---|---|
| `npm run build:catalog` | Reads `caster_wheels_catalog*.csv` (any letter case) from the project root or `/data` and writes `src/data/catalog.json` + `src/types/catalog.ts`. Stops with an error on missing columns, duplicate Model Nos, unknown wheel materials or rows that fit none of the 12 categories. |
| `npm run dev` | Dev server (no API, so forms show an error) |
| `npm run build` | Type check (`astro check`) + production build |
| `npx netlify dev` | Runs the site locally **with** `/api/rfq` |

To update products: Google Sheets → **All Models** tab → File → Download → CSV, replace the file in the project root, run `npm run build:catalog`. Model Nos still ending in `/PU` are rewritten to start with `PU/`.

## Where to edit

| What | File |
|---|---|
| Brand name, phones, WhatsApp, emails, address, social links | `src/config/siteConfig.ts` |
| Product photos, hero banners, ISO certificate | `src/config/productImages.ts` + `public/images/products/README.md` |
| The 12 categories: titles, construction text | `src/data/categories.ts` |
| Which SKU goes in which category | `CATEGORY_RULES` in `scripts/build-catalog.mjs` |
| Wheel hardness / temperature data | `MATERIALS` in `scripts/build-catalog.mjs`, then `npm run build:catalog` |
| Made-to-order products (Teflon, tray dryer, loose wheels) | `src/data/catalog.ts` |
| Industry recommendations, construction notes | `src/data/content.ts` |
| Colours, fonts, buttons, tables | `src/styles/global.css` |
| Catalogue PDF | `public/brochure/product-catalog.pdf` |
| Production domain | `site` in `astro.config.mjs` |

## Form delivery

Quote requests, inquiries and catalogue requests all post to `/api/rfq` with `type` set to `rfq`, `inquiry` or `catalogue`. Copy `.env.example` to `.env` and set one of `RESEND_API_KEY`, `SMTP_HOST` (also `npm i nodemailer`) or `RFQ_WEBHOOK_URL`. **With none set, submissions are only written to the server log**, although the visitor still sees a confirmation.

## Hosting

Deployed on **Netlify** via `netlify.toml`: Netlify runs `npm run build`, publishes `dist/` and deploys the function. Set the form variables under Site configuration → Environment variables. The static pages can be hosted anywhere; only the form endpoint is Netlify-specific.
