/**
 * The 12 product categories: dropdown, footer, cards and /products/[category] pages.
 * No catalogue import here, so React islands can use it without bundling catalog.json.
 * SKUs are assigned to a slug by CATEGORY_RULES in scripts/build-catalog.mjs.
 */
import type { CategorySlug, MaterialKey } from '@/types/catalog';
import type { CasterArt } from '@/lib/casterArt';
import type { ShowcaseKey } from '@/config/productImages';

export interface Category {
  slug: CategorySlug;
  title: string;
  /** Range line on cards, e.g. duty and mounting options. */
  range: string;
  bracket: string;
  wheel: string;
  materials: MaterialKey[];
  art: CasterArt;
  /** Models from these categories are listed on this page too. */
  alsoLists?: CategorySlug[];
  /** Show one photo card per wheel type above the table. */
  byWheelType?: boolean;
  /** Always name the bracket on those cards, e.g. "PVC, Die Pressed". */
  nameBracket?: boolean;
  /** Made-to-order items listed under the SKU table. */
  madeToOrder?: ShowcaseKey[];
}

const FABRICATED = 'AISI 304 stainless steel plate, cut, formed and welded. Built in medium duty, heavy duty and twin wheel series.';
const SS_PRESSED = 'Press-formed AISI 304 stainless steel fork and top. Lighter than the fabricated series, with the same corrosion resistance.';
const ZINC_PRESSED = 'Press-formed mild steel fork and top, zinc plated for dry indoor use.';

export const categories: Category[] = [
  {
    slug: 'ss-fabricated-pu-wheels',
    title: 'SS Fabricated Caster On PU Wheels',
    range: 'Medium, Heavy & Twin Duty in Plate, Pin and Stud',
    bracket: FABRICATED,
    wheel: 'Polyurethane (PU) tread. Quiet, non-marking and abrasion resistant on epoxy and smooth concrete floors.',
    materials: ['pu'],
    art: { mounting: 'Plate', finish: 'steel', tread: 'red' },
  },
  {
    slug: 'ss-fabricated-uhmw-wheels',
    title: 'SS Fabricated Caster On UHMW Wheels',
    range: 'Medium, Heavy & Twin Duty in Plate, Pin and Stud',
    bracket: FABRICATED,
    wheel: 'Solid UHMW polyethylene. Low rolling resistance, and does not absorb moisture in wet wash-down areas.',
    materials: ['uhmw'],
    art: { mounting: 'Plate', finish: 'steel', tread: 'ivory' },
  },
  {
    slug: 'ss-fabricated-blue-antistatic-wheels',
    title: 'SS Fabricated Caster On Blue Antistatic Wheels',
    range: 'Medium, Heavy & Twin Duty in Plate, Pin and Stud',
    bracket: FABRICATED,
    wheel: 'Blue antistatic polyurethane (APU). Dissipates static charge to the floor; non-marking.',
    materials: ['apu'],
    art: { mounting: 'Plate', finish: 'steel', tread: 'blue' },
  },
  {
    slug: 'ss-die-pressed-pu-wheels',
    title: 'SS Die Pressed Caster On PU Wheels',
    range: 'Plate, Stud and Pin',
    bracket: SS_PRESSED,
    wheel: 'Polyurethane (PU) tread. Quiet, non-marking and abrasion resistant.',
    materials: ['pu'],
    art: { mounting: 'Stud', finish: 'steel', tread: 'red', pressed: true },
  },
  {
    slug: 'ss-die-pressed-pp-wheels',
    title: 'SS Die Pressed Caster On Polypropylene Wheels',
    range: 'Plate',
    bracket: SS_PRESSED,
    wheel: 'Solid polypropylene (PP). Economical, chemical and moisture resistant, with low rolling effort.',
    materials: ['pp'],
    art: { mounting: 'Plate', finish: 'steel', tread: 'ivory', pressed: true },
  },
  {
    slug: 'ss-die-pressed-blue-antistatic-wheels',
    title: 'SS Die Pressed Caster On Blue Antistatic PU Wheels',
    range: 'Plate',
    bracket: SS_PRESSED,
    wheel: 'Blue antistatic polyurethane (APU). Dissipates static charge to the floor; non-marking.',
    materials: ['apu'],
    art: { mounting: 'Plate', finish: 'steel', tread: 'blue', pressed: true },
  },
  {
    slug: 'zinc-plated-pu-wheels',
    title: 'Zinc Plated Die Pressed Caster On PU Wheels',
    range: 'Plate and Pin',
    bracket: ZINC_PRESSED,
    wheel: 'Polyurethane (PU) tread. Quiet, non-marking and abrasion resistant.',
    materials: ['pu'],
    art: { mounting: 'Plate', finish: 'zinc', tread: 'red', pressed: true },
  },
  {
    slug: 'zinc-plated-white-pp-wheels',
    title: 'Zinc Plated Die Pressed Caster On White Polypropylene',
    range: 'Plate',
    bracket: ZINC_PRESSED,
    wheel: 'White polypropylene (PP). Economical, moisture resistant, with low rolling effort on smooth floors.',
    materials: ['pp'],
    art: { mounting: 'Plate', finish: 'zinc', tread: 'ivory', pressed: true },
  },
  {
    slug: 'zinc-plated-blue-rubber-wheels',
    title: 'Zinc Plated Die Pressed Caster On Blue Rubber Wheels',
    range: 'Plate',
    bracket: ZINC_PRESSED,
    wheel: 'Blue rubber (BR). Soft tread that cushions shock and vibration; non-marking on tiled and finished floors.',
    materials: ['br'],
    art: { mounting: 'Plate', finish: 'zinc', tread: 'blue', pressed: true },
  },
  {
    slug: 'high-temperature-casters',
    title: 'SS Caster Wheels For High Temperature',
    range: 'Phenolic, Teflon, Solid SS304, Nylon and UHMW Wheels',
    bracket: 'AISI 304 stainless steel, in fabricated and die pressed versions.',
    wheel: 'Phenolic (PN) in the standard range. High-temperature Teflon and solid SS304 tray dryer wheels are made to order. Nylon and UHMW suit lower temperatures: check the limit for each wheel.',
    materials: ['phenolic', 'uhmw', 'nylon'],
    alsoLists: ['ss-die-pressed-nylon-uhmw-wheels'],
    byWheelType: true,
    art: { mounting: 'Plate', finish: 'steel', tread: 'charcoal' },
    madeToOrder: ['teflon-high-temp', 'solid-ss304-tray-dryer'],
  },
  {
    slug: 'powder-coated-casters',
    title: 'Powder Coated Caster',
    range: 'Die Pressed PVC and Fabricated PU',
    bracket: 'Powder coated steel: die pressed for PVC wheels, fabricated for PU wheels.',
    wheel: 'PVC for light furniture and racks. Polyurethane (PU) for heavier trolleys.',
    materials: ['pvc', 'pu'],
    byWheelType: true,
    nameBracket: true,
    art: { mounting: 'Plate', finish: 'black', tread: 'red' },
  },
  {
    slug: 'ss-die-pressed-nylon-uhmw-wheels',
    title: 'SS Die Pressed Nylon & UHMW / Standalone Wheels',
    range: 'SS Die Pressed Nylon, SS Die Pressed UHMW and loose wheels',
    bracket: SS_PRESSED,
    wheel: 'Solid nylon or UHMW polyethylene. Wheels are also supplied loose, without brackets.',
    materials: ['nylon', 'uhmw'],
    byWheelType: true,
    art: { mounting: 'Plate', finish: 'steel', tread: 'ivory', pressed: true },
    madeToOrder: ['standalone-wheels'],
  },
];

const bySlug = new Map<string, Category>(categories.map((c) => [c.slug, c]));
export const getCategory = (slug: string) => bySlug.get(slug);
export const categoryHref = (slug: CategorySlug) => `/products/${slug}`;
