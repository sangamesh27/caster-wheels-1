# Product photos

Until a photo is assigned, the site draws a clean placeholder illustration in the same frame.

| Folder | Use | Example filename |
|---|---|---|
| `hero/` | Three home page banners | `hero-1-ss304-fabricated.webp` |
| `series/` | One photo per product category, plus home page and made-to-order products | `ss-fabricated-pu-wheels.webp` |
| `skus/` | Optional photo for one specific SKU. Overrides the category photo. | `pu-ss304m-100x50-pt.webp` |
| `company/` | ISO 9001:2015 certificate scan | `iso-9001-2015-certificate.webp` |

## Photo spec

- **4:3** (e.g. 1600 × 1200 px) on a white background. Other ratios show in full with white margins. The certificate can be any ratio.
- WebP, quality around 80, under about 200 KB.
- Lowercase filenames, hyphens, no spaces.

## Assigning a photo

Every slot is listed in `src/config/productImages.ts` with its suggested filename. Replace `null` with the path, starting at `/images/...`:

```ts
'ss-fabricated-pu-wheels': '/images/products/series/ss-fabricated-pu-wheels.webp',
```

For one SKU, add its exact Model No to `skuImageOverrides`:

```ts
'PU/SS304M/100X50/PT': '/images/products/skus/pu-ss304m-100x50-pt.webp',
```

If a product photo path is wrong, the page falls back to the illustration.
