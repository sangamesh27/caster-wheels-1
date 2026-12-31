/**
 * Typed access to the generated catalogue (src/data/catalog.json) plus hand-written
 * content that isn't in the spreadsheet: made-to-order products.
 */
import raw from './catalog.json';
import type { Catalog, MaterialSpec, Sku } from '@/types/catalog';
import type { CasterArt } from '@/lib/casterArt';
import type { ShowcaseKey } from '@/config/productImages';
import { getCategory } from '@/data/categories';

export const catalog = raw as unknown as Catalog;
export const skus: Sku[] = catalog.skus;
export const materials = catalog.materials;
export const seriesList = catalog.series;

const byId = new Map(skus.map((s) => [s.id, s]));
export const getSku = (id: string) => byId.get(id);

/** Higher of dynamic/static, used for "up to X kg" claims. */
export const peakLoad = (s: Sku) => Math.max(s.staticLoadKg ?? 0, s.dynamicLoadKg ?? 0) || null;

export const catalogStats = (() => {
  const loads = skus.flatMap((s) => [s.dynamicLoadKg, s.staticLoadKg]).filter((n): n is number => n != null);
  const dias = [...new Set(skus.map((s) => s.diameterMm))].sort((a, b) => a - b);
  return {
    skuCount: skus.length,
    seriesCount: seriesList.length,
    minLoadKg: loads.length ? Math.min(...loads) : 0,
    maxLoadKg: loads.length ? Math.max(...loads) : 0,
    diameters: dias,
    minDia: dias[0] ?? 0,
    maxDia: dias.at(-1) ?? 0,
  };
})();

/** SKUs listed on a category page: its own, then any it also lists from other categories. */
export const skusInCategory = (slug: string) =>
  [slug, ...(getCategory(slug)?.alsoLists ?? [])].flatMap((c) => skus.filter((s) => s.categorySlug === c));

export function categoryStats(slug: string) {
  const items = skusInCategory(slug);
  const loads = items.map(peakLoad).filter((n): n is number => n != null);
  const dias = items.map((s) => s.diameterMm);
  return { skuCount: items.length, minDia: Math.min(...dias), maxDia: Math.max(...dias), maxLoadKg: Math.max(...loads) };
}

/** Same category, duty and mounting: the other sizes a buyer would compare. */
export const relatedSkus = (s: Sku) =>
  skus.filter((o) => o.id !== s.id && o.categorySlug === s.categorySlug && o.dutyRating === s.dutyRating && o.mountingType === s.mountingType && o.bracketKey === s.bracketKey);

const finishFor = (s: Sku): CasterArt['finish'] => (s.bracketKey === 'zinc-dp' ? 'zinc' : s.bracketKey.startsWith('pc-') ? 'black' : 'steel');
export const artForSku = (s: Sku): CasterArt => ({
  mounting: s.mountingType,
  twin: s.isTwin,
  finish: finishFor(s),
  tread: materials[s.materialKey].tread,
  pressed: s.bracketKey.endsWith('-dp'),
  diameterMm: s.diameterMm,
});

/** The fields the spec table and search islands need (keeps page weight down). */
export type SkuRow = Pick<Sku, 'id' | 'modelNo' | 'originalModelNo' | 'categorySlug' | 'dutyRating' | 'mountingType' | 'diameterMm' | 'widthMm' | 'mountSize'
  | 'boltSpacingOrHeight' | 'holeSizeMm' | 'totalHeightMm' | 'dynamicLoadKg' | 'staticLoadKg' | 'wheelBearing'> & { description: string };
export const skuDescription = (s: Sku) =>
  `${s.bracketCategory} · ${materials[s.materialKey].short} · Ø${s.diameterMm}×${s.widthMm} mm · ${s.mountingType}`;
export const toRow = (s: Sku): SkuRow => ({
  id: s.id, modelNo: s.modelNo, originalModelNo: s.originalModelNo, categorySlug: s.categorySlug, dutyRating: s.dutyRating, mountingType: s.mountingType,
  diameterMm: s.diameterMm, widthMm: s.widthMm, mountSize: s.mountSize, boltSpacingOrHeight: s.boltSpacingOrHeight, holeSizeMm: s.holeSizeMm,
  totalHeightMm: s.totalHeightMm, dynamicLoadKg: s.dynamicLoadKg, staticLoadKg: s.staticLoadKg, wheelBearing: s.wheelBearing, description: skuDescription(s),
});

// ---------------------------------------------------------------------------
// Specialty products (not in the spreadsheet; quoted on request)
// ---------------------------------------------------------------------------
export interface SpecialtyProduct {
  key: ShowcaseKey;
  title: string;
  quoteCode: string;
  summary: string;
  specs: [string, string][];
  applications: string;
  art: CasterArt;
}

export const specialtyProducts: SpecialtyProduct[] = [
  {
    key: 'teflon-high-temp',
    title: 'High-Temp Teflon (PTFE) Casters',
    quoteCode: 'SPL/PTFE-HT',
    summary: 'PTFE wheels on SS304 brackets for oven trolleys and autoclave racks where PU and nylon soften.',
    specs: [
      ['Wheel', 'PTFE (Teflon)'],
      ['Bracket', 'AISI 304, fabricated'],
      ['Operating temp', 'up to +260 °C'],
      ['Bearing', 'Plain bore / SS sleeve'],
      ['Sizes', '75–150 mm, on request'],
    ],
    applications: 'Bakery ovens, sterilisation autoclaves, curing ovens',
    art: { mounting: 'Plate', finish: 'steel', tread: 'ivory' },
  },
  {
    key: 'solid-ss304-tray-dryer',
    title: 'Solid SS304 Tray Dryer Wheels',
    quoteCode: 'SPL/SS304-TD',
    summary: 'Machined solid stainless wheels for tray dryer trolleys in pharma and food plants. No elastomer to degrade or shed particles.',
    specs: [
      ['Wheel', 'Solid AISI 304, machined'],
      ['Bracket', 'AISI 304, fabricated'],
      ['Operating temp', 'up to +300 °C'],
      ['Bearing', 'SS ball bearing / bush'],
      ['Sizes', '100–150 mm, on request'],
    ],
    applications: 'Tray dryers, FBD trolleys, ovens, GMP wash areas',
    art: { mounting: 'Plate', finish: 'steel', tread: 'steel' },
  },
  {
    key: 'standalone-wheels',
    title: 'Standalone Industrial Wheels',
    quoteCode: 'SPL/WHEEL',
    summary: 'Replacement wheels without brackets in PU, UHMW, nylon, PP and phenolic, bored to your axle size.',
    specs: [
      ['Wheel', 'PU, UHMW, Nylon, PP, Phenolic'],
      ['Bore', 'To customer axle size'],
      ['Bearing', 'Ball, roller or plain bore'],
      ['Sizes', '50–300 mm'],
      ['MOQ', 'On request'],
    ],
    applications: 'Spares for existing trolleys, OEM machine builders',
    art: { mounting: 'Wheel', finish: 'steel', tread: 'red' },
  },
];

export const formatKg = (n: number | null | undefined) => (n == null ? '—' : n.toLocaleString('en-IN'));
const signed = (t: number) => (t > 0 ? `+${t}` : t < 0 ? `−${Math.abs(t)}` : '0');
export const tempRange = (m: Pick<MaterialSpec, 'tempMinC' | 'tempMaxC'>) => `${signed(m.tempMinC)} °C to ${signed(m.tempMaxC)} °C`;
