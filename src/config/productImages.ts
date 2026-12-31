/**
 * Photo registry. Every slot is null until its edited photo is ready; until then the
 * site draws a clean placeholder illustration in the same 4:3 frame. To add a photo:
 *   1. Drop the file in the matching folder under public/images/products/
 *   2. Replace `null` with its public path (paths start at /images/...)
 * See public/images/products/README.md for filenames and sizing.
 */
import type { CategorySlug, MountingType } from '@/types/catalog';

type Slot = string | null;

/** Home page hero banners, slides 1–3. */
export const heroImages: [Slot, Slot, Slot] = [
  '/images/products/series/ss-fabricated-pu-wheels-twin-plate.webp', // or '/images/products/hero/hero-1-ss304-fabricated.webp'
  null, // '/images/products/hero/hero-2-iso-manufacturing.webp'
  null, // '/images/products/hero/hero-3-complete-range.webp'
];

/** ISO 9001:2015 certificate scan: home page welcome section and /about. */
export const isoCertificateImage: Slot = null; // '/images/products/company/iso-9001-2015-certificate.webp'

/** One photo per product category: cards, category page, and every SKU in the category. */
export const categoryImages: Record<CategorySlug, Slot> = {
  'ss-fabricated-pu-wheels': '/images/products/series/ss-fabricated-pu-wheels-heavy-plate.webp',
  'ss-fabricated-uhmw-wheels': '/images/products/series/ss-fabricated-uhmw-wheels-heavy-plate.webp',
  'ss-fabricated-blue-antistatic-wheels': '/images/products/series/ss-fabricated-blue-antistatic-wheels-twin-plate.webp',
  'ss-die-pressed-pu-wheels': '/images/products/series/ss-die-pressed-pu-wheels-standard-plate.webp',
  'ss-die-pressed-pp-wheels': '/images/products/series/ss-die-pressed-pp-wheels-plate.webp',
  'ss-die-pressed-blue-antistatic-wheels': '/images/products/series/ss-die-pressed-blue-antistatic-wheels-plate.webp',
  'zinc-plated-pu-wheels': '/images/products/series/zinc-plated-pu-wheels-plate.webp',
  'zinc-plated-white-pp-wheels': '/images/products/series/zinc-plated-white-pp-wheels-plate.webp',
  'zinc-plated-blue-rubber-wheels': '/images/products/series/zinc-plated-blue-rubber-wheels-plate.webp',
  'high-temperature-casters': '/images/products/series/high-temperature-casters-phenolic-fabricated.webp',
  'powder-coated-casters': '/images/products/series/powder-coated-casters-fabricated.webp',
  'ss-die-pressed-nylon-uhmw-wheels': '/images/products/series/ss-die-pressed-uhmw-wheels-plate.webp',
};

export type ShowcaseKey =
  | 'ss-die-pressed-phenolic' | 'ss-fabricated-phenolic' | 'ss304-twin-wheel'
  | 'teflon-high-temp' | 'solid-ss304-tray-dryer' | 'standalone-wheels';

/** Products shown individually on the home page or as made-to-order items. */
export const showcaseImages: Record<ShowcaseKey, Slot> = {
  'ss-die-pressed-phenolic': '/images/products/series/high-temperature-casters-phenolic-die-pressed.webp',
  'ss-fabricated-phenolic': '/images/products/series/high-temperature-casters-phenolic-fabricated.webp',
  'ss304-twin-wheel': '/images/products/series/ss-fabricated-uhmw-wheels-twin-plate.webp',
  'teflon-high-temp': '/images/products/series/high-temperature-casters-teflon.webp',
  'solid-ss304-tray-dryer': '/images/products/series/high-temperature-casters-ss304.webp',
  'standalone-wheels': null, // '/images/products/series/standalone-wheels.webp'
};

/** Extra photo shown under the main one, for made-to-order items. */
export const showcaseExtraImages: Partial<Record<ShowcaseKey, { src: string; caption: string }>> = {
  'solid-ss304-tray-dryer': { src: '/images/products/series/high-temperature-casters-ss304-wheel-only.webp', caption: 'Wheel only' },
};

/** Photos per wheel material and bracket ("material/bracketKey"), for categories that mix several wheels. */
export const wheelTypeImages: Record<string, string> = {
  'phenolic/ss304-fab': '/images/products/series/high-temperature-casters-phenolic-fabricated.webp',
  'phenolic/ss304-dp': '/images/products/series/high-temperature-casters-phenolic-die-pressed.webp',
  'nylon/ss304-dp': '/images/products/series/ss-die-pressed-nylon-wheels-plate.webp',
  'uhmw/ss304-dp': '/images/products/series/ss-die-pressed-uhmw-wheels-plate.webp',
  'pvc/pc-dp': '/images/products/series/powder-coated-casters-die-pressed.webp',
  'pu/pc-fab': '/images/products/series/powder-coated-casters-fabricated.webp',
};

export type DutyKey = 'medium' | 'heavy' | 'twin' | 'standard' | 'heavyPlate';
export type DutyPhotos = Partial<Record<DutyKey, Partial<Record<MountingType, string>>>>;

/**
 * Photos per duty rating and mounting. Used on matching SKU pages
 * and in the duty picker on the category page. Missing entries fall back to the category photo.
 */
export const dutyImages: Partial<Record<CategorySlug, DutyPhotos>> = {
  'ss-fabricated-pu-wheels': {
    medium: { Plate: '/images/products/series/ss-fabricated-pu-wheels-medium-plate.webp', Pin: '/images/products/series/ss-fabricated-pu-wheels-medium-pin.webp', Stud: '/images/products/series/ss-fabricated-pu-wheels-medium-stud.webp' },
    heavy: { Plate: '/images/products/series/ss-fabricated-pu-wheels-heavy-plate.webp', Pin: '/images/products/series/ss-fabricated-pu-wheels-heavy-pin.webp', Stud: '/images/products/series/ss-fabricated-pu-wheels-heavy-stud.webp' },
    twin: { Plate: '/images/products/series/ss-fabricated-pu-wheels-twin-plate.webp', Pin: '/images/products/series/ss-fabricated-pu-wheels-twin-pin.webp', Stud: '/images/products/series/ss-fabricated-pu-wheels-twin-stud.webp' },
  },
  'ss-fabricated-uhmw-wheels': {
    medium: { Plate: '/images/products/series/ss-fabricated-uhmw-wheels-medium-plate.webp', Pin: '/images/products/series/ss-fabricated-uhmw-wheels-medium-pin.webp', Stud: '/images/products/series/ss-fabricated-uhmw-wheels-medium-stud.webp' },
    heavy: { Plate: '/images/products/series/ss-fabricated-uhmw-wheels-heavy-plate.webp', Pin: '/images/products/series/ss-fabricated-uhmw-wheels-heavy-pin.webp', Stud: '/images/products/series/ss-fabricated-uhmw-wheels-heavy-stud.webp' },
    twin: { Plate: '/images/products/series/ss-fabricated-uhmw-wheels-twin-plate.webp', Pin: '/images/products/series/ss-fabricated-uhmw-wheels-twin-pin.webp', Stud: '/images/products/series/ss-fabricated-uhmw-wheels-twin-stud.webp' },
  },
  'ss-fabricated-blue-antistatic-wheels': {
    medium: { Plate: '/images/products/series/ss-fabricated-blue-antistatic-wheels-medium-plate.webp', Pin: '/images/products/series/ss-fabricated-blue-antistatic-wheels-medium-pin.webp', Stud: '/images/products/series/ss-fabricated-blue-antistatic-wheels-medium-stud.webp' },
    heavy: { Plate: '/images/products/series/ss-fabricated-blue-antistatic-wheels-heavy-plate.webp', Pin: '/images/products/series/ss-fabricated-blue-antistatic-wheels-heavy-pin.webp', Stud: '/images/products/series/ss-fabricated-blue-antistatic-wheels-heavy-stud.webp' },
    twin: { Plate: '/images/products/series/ss-fabricated-blue-antistatic-wheels-twin-plate.webp', Pin: '/images/products/series/ss-fabricated-blue-antistatic-wheels-twin-pin.webp', Stud: '/images/products/series/ss-fabricated-blue-antistatic-wheels-twin-stud.webp' },
  },
  'ss-die-pressed-pu-wheels': {
    standard: { Plate: '/images/products/series/ss-die-pressed-pu-wheels-standard-plate.webp', Pin: '/images/products/series/ss-die-pressed-pu-wheels-standard-pin.webp', Stud: '/images/products/series/ss-die-pressed-pu-wheels-standard-stud.webp' },
    heavyPlate: { Plate: '/images/products/series/ss-die-pressed-pu-wheels-heavy-plate.webp' },
  },
  'zinc-plated-pu-wheels': {
    standard: { Plate: '/images/products/series/zinc-plated-pu-wheels-plate.webp', Pin: '/images/products/series/zinc-plated-pu-wheels-pin.webp' },
  },
};

export const dutyKey = (dutyRating: string): DutyKey | null =>
  /twin/i.test(dutyRating) ? 'twin'
    : /heavy duty/i.test(dutyRating) ? 'heavy'
    : /heavy plate/i.test(dutyRating) ? 'heavyPlate'
    : /medium/i.test(dutyRating) ? 'medium'
    : /standard/i.test(dutyRating) ? 'standard' : null;

/** Optional photo for one specific SKU, keyed by Model No. Wins over every other photo. */
export const skuImageOverrides: Record<string, string> = {
  // 'PU/SS304M/100X50/PT': '/images/products/skus/pu-ss304m-100x50-pt.webp',
};

export const skuImage = (sku: { modelNo: string; categorySlug: CategorySlug; dutyRating: string; mountingType: MountingType; materialKey: string; bracketKey: string }): Slot => {
  const duty = dutyKey(sku.dutyRating);
  return skuImageOverrides[sku.modelNo] ?? (duty && dutyImages[sku.categorySlug]?.[duty]?.[sku.mountingType])
    ?? wheelTypeImages[`${sku.materialKey}/${sku.bracketKey}`] ?? categoryImages[sku.categorySlug];
};
