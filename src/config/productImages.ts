/**
 * Product photo registry.
 *
 * Photos are still being edited. Until a path is set, <ProductVisual /> draws a
 * technical schematic matched to the product's mounting, wheel count and tread
 * material. To add a photo:
 *   1. Drop the file in public/images/products/{series|skus|hero}/
 *   2. Replace `null` with its public path below (paths start at /images/...)
 * See public/images/products/README.md for filenames and sizing.
 */

/** Hero showcase photo on the home page. */
export const heroImage: string | null = null;
// export const heroImage: string | null = '/images/products/hero/hero-caster.webp';

/** One photo per series. Keys must match `seriesKey` in src/data/catalog.json. */
export const seriesImages: Record<string, string | null> = {
  'ss304-fab-pu-plate': null, // '/images/products/series/ss304-fab-pu-plate.webp'
  'ss304-fab-pu-pin': null, // '/images/products/series/ss304-fab-pu-pin.webp'
  'ss304-fab-pu-stud': null, // '/images/products/series/ss304-fab-pu-stud.webp'
  'ss304-hd-pu': null, // '/images/products/series/ss304-hd-pu.webp'
  'ss304-twin-pu': null, // '/images/products/series/ss304-twin-pu.webp'
  'ss304-uhmw': null, // '/images/products/series/ss304-uhmw.webp'
  'ss304-twin-uhmw': null, // '/images/products/series/ss304-twin-uhmw.webp'
  'ss304-apu': null, // '/images/products/series/ss304-apu.webp'
  'ss304-twin-apu': null, // '/images/products/series/ss304-twin-apu.webp'
  'ss304-die-pressed-pu': null, // '/images/products/series/ss304-die-pressed-pu.webp'
  'ss304-die-pressed-pp': null, // '/images/products/series/ss304-die-pressed-pp.webp'
  'ss304-die-pressed-apu': null, // '/images/products/series/ss304-die-pressed-apu.webp'
  'ss304-die-pressed-uhmw': null, // '/images/products/series/ss304-die-pressed-uhmw.webp'
  'ss304-die-pressed-nylon': null, // '/images/products/series/ss304-die-pressed-nylon.webp'
  'zinc-die-pressed-pu': null, // '/images/products/series/zinc-die-pressed-pu.webp'
  'zinc-die-pressed-pp': null, // '/images/products/series/zinc-die-pressed-pp.webp'
  'zinc-die-pressed-br': null, // '/images/products/series/zinc-die-pressed-br.webp'
  phenolic: null, // '/images/products/series/phenolic.webp'
  'powder-coated-pvc': null, // '/images/products/series/powder-coated-pvc.webp'
  'powder-coated-pu': null, // '/images/products/series/powder-coated-pu.webp'
  'teflon-high-temp': null, // '/images/products/series/teflon-high-temp.webp'
  'solid-ss304-tray-dryer': null, // '/images/products/series/solid-ss304-tray-dryer.webp'
  'standalone-wheels': null, // '/images/products/series/standalone-wheels.webp'
};

/** Optional photo for one specific SKU, keyed by Model No. Wins over the series photo. */
export const skuImageOverrides: Record<string, string> = {
  // 'PU/SS304M/100X50/PT': '/images/products/skus/pu-ss304m-100x50-pt.webp',
};

/** Photo for a SKU: SKU override, then series photo, then null (schematic). */
export function resolveProductImage(sku: { modelNo?: string; seriesKey: string }): string | null {
  if (sku.modelNo && skuImageOverrides[sku.modelNo]) return skuImageOverrides[sku.modelNo];
  return seriesImages[sku.seriesKey] ?? null;
}
