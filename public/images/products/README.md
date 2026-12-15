# Product photos

Until a photo is assigned, the site draws a technical schematic for each product, so nothing looks broken while photos are being edited.

## Folders

| Folder | Use | Example filename |
|---|---|---|
| `series/` | One main photo per series. Used for every SKU in that series. | `ss304-twin-pu.webp` |
| `skus/` | Optional photo for one specific SKU. Overrides the series photo. | `pu-ss304m-100x50-pt.webp` |
| `hero/` | Home page hero showcase. | `hero-caster.webp` |

## Photo spec

- **Aspect ratio 4:3** (e.g. 1600 × 1200 px). Other ratios still display in full but get letterboxed.
- Clean neutral or white studio background, or a transparent cutout (PNG/WebP with alpha). Transparent works best: it sits correctly on both the light and the dark theme.
- **WebP**, quality around 80, under about 200 KB per file.
- Shoot the caster at a three-quarter angle with the mounting top visible. Keep the same angle and lighting across a series.
- Filenames: lowercase, hyphens, no spaces. Name series photos after the series key.

## Series keys

Name series photos after these keys (for example `series/ss304-hd-pu.webp`):

```
ss304-fab-pu-plate      ss304-die-pressed-pu      zinc-die-pressed-pu
ss304-fab-pu-pin        ss304-die-pressed-pp      zinc-die-pressed-pp
ss304-fab-pu-stud       ss304-die-pressed-apu     zinc-die-pressed-br
ss304-hd-pu             ss304-die-pressed-uhmw    phenolic
ss304-twin-pu           ss304-die-pressed-nylon   powder-coated-pvc
ss304-uhmw                                        powder-coated-pu
ss304-twin-uhmw                                   teflon-high-temp
ss304-apu                                         solid-ss304-tray-dryer
ss304-twin-apu                                    standalone-wheels
```

## Assigning a photo

Edit `src/config/productImages.ts` and replace `null` with the path. The path starts at `/images/...`, not `public/`:

```ts
'ss304-hd-pu': '/images/products/series/ss304-hd-pu.webp',
```

For one SKU, add an entry keyed by its exact Model No:

```ts
export const skuImageOverrides: Record<string, string> = {
  'PU/SS304M/100X50/PT': '/images/products/skus/pu-ss304m-100x50-pt.webp',
};
```

If a path has a typo, the page falls back to the schematic rather than showing a broken image icon. Check the browser console for a 404 if a photo doesn't appear.
