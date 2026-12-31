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
  'ss-fabricated-blue-antistatic-wheels': null, // '/images/products/series/ss-fabricated-blue-antistatic-wheels.webp'
  'ss-die-pressed-pu-wheels': null, // '/images/products/series/ss-die-pressed-pu-wheels.webp'
  'ss-die-pressed-pp-wheels': null, // '/images/products/series/ss-die-pressed-pp-wheels.webp'
  'ss-die-pressed-blue-antistatic-wheels': null, // '/images/products/series/ss-die-pressed-blue-antistatic-wheels.webp'
  'zinc-plated-pu-wheels': null, // '/images/products/series/zinc-plated-pu-wheels.webp'
  'zinc-plated-white-pp-wheels': null, // '/images/products/series/zinc-plated-white-pp-wheels.webp'
  'zinc-plated-blue-rubber-wheels': null, // '/images/products/series/zinc-plated-blue-rubber-wheels.webp'
  'high-temperature-casters': null, // '/images/products/series/high-temperature-casters.webp'
  'powder-coated-casters': null, // '/images/products/series/powder-coated-casters.webp'
  'ss-die-pressed-nylon-uhmw-wheels': null, // '/images/products/series/ss-die-pressed-nylon-uhmw-wheels.webp'
};

export type ShowcaseKey =
  | 'ss-die-pressed-phenolic' | 'ss-fabricated-phenolic' | 'ss304-twin-wheel'
  | 'teflon-high-temp' | 'solid-ss304-tray-dryer' | 'standalone-wheels';

/** Products shown individually on the home page or as made-to-order items. */
export const showcaseImages: Record<ShowcaseKey, Slot> = {
  'ss-die-pressed-phenolic': null, // '/images/products/series/ss-die-pressed-phenolic.webp'
  'ss-fabricated-phenolic': null, // '/images/products/series/ss-fabricated-phenolic.webp'
  'ss304-twin-wheel': '/images/products/series/ss-fabricated-uhmw-wheels-twin-plate.webp',
  'teflon-high-temp': null, // '/images/products/series/teflon-high-temp.webp'
  'solid-ss304-tray-dryer': null, // '/images/products/series/solid-ss304-tray-dryer.webp'
  'standalone-wheels': null, // '/images/products/series/standalone-wheels.webp'
};

export type DutyKey = 'medium' | 'heavy' | 'twin';
export type DutyPhotos = Partial<Record<DutyKey, Partial<Record<MountingType, string>>>>;

/**
 * Photos per duty rating and mounting, for the fabricated categories. Used on matching SKU pages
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
};

export const dutyKey = (dutyRating: string): DutyKey | null =>
  /twin/i.test(dutyRating) ? 'twin' : /heavy duty/i.test(dutyRating) ? 'heavy' : /medium/i.test(dutyRating) ? 'medium' : null;

/** Optional photo for one specific SKU, keyed by Model No. Wins over every other photo. */
export const skuImageOverrides: Record<string, string> = {
  // 'PU/SS304M/100X50/PT': '/images/products/skus/pu-ss304m-100x50-pt.webp',
};

export const skuImage = (sku: { modelNo: string; categorySlug: CategorySlug; dutyRating: string; mountingType: MountingType }): Slot => {
  const duty = dutyKey(sku.dutyRating);
  return skuImageOverrides[sku.modelNo] ?? (duty && dutyImages[sku.categorySlug]?.[duty]?.[sku.mountingType]) ?? categoryImages[sku.categorySlug];
};
