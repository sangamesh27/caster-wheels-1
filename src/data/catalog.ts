/**
 * Typed access to the generated catalogue (src/data/catalog.json) plus hand-written
 * content that isn't in the spreadsheet: home-page series groups and specialty products.
 */
import raw from './catalog.json';
import type { Catalog, MaterialKey, MaterialSpec, MountingType, SeriesKey, Sku, TreadColor } from '@/types/catalog';
import type { SchematicSpec } from '@/lib/schematic';

export const catalog = raw as unknown as Catalog;
export const skus: Sku[] = catalog.skus;
export const materials = catalog.materials;
export const seriesList = catalog.series;
export const isSampleData = catalog.meta.isSample;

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

export const schematicForSku = (s: Sku, withLabel = false): SchematicSpec => ({
  mountingType: s.mountingType,
  isTwin: s.isTwin,
  tread: materials[s.materialKey]?.tread ?? 'red',
  diameterMm: s.diameterMm,
  widthMm: s.widthMm,
  totalHeightMm: s.totalHeightMm || undefined,
  label: withLabel ? s.modelNo : undefined,
});

/** Same series, sorted by diameter then mounting. */
export const relatedSkus = (s: Sku) =>
  skus
    .filter((o) => o.seriesKey === s.seriesKey && o.id !== s.id)
    .sort((a, b) => a.diameterMm - b.diameterMm || a.mountingType.localeCompare(b.mountingType));

// ---------------------------------------------------------------------------
// Home-page series groups. Each links to a pre-filtered Spec Finder view.
// ---------------------------------------------------------------------------
export interface SeriesGroup {
  slug: string;
  title: string;
  summary: string;
  seriesKeys: SeriesKey[] | string[];
  visual: { mountingType: MountingType; isTwin: boolean; materialKey: MaterialKey; diameterMm: number; widthMm: string };
}

export const seriesGroups: SeriesGroup[] = [
  {
    slug: 'ss304-fabricated-pu',
    title: 'SS304 Fabricated PU',
    summary: 'Welded AISI 304 brackets with polyurethane wheels in plate, pin and stud mount. The default choice for pharma, food and cleanroom trolleys.',
    seriesKeys: ['ss304-fab-pu-plate', 'ss304-fab-pu-pin', 'ss304-fab-pu-stud', 'ss304-hd-pu'],
    visual: { mountingType: 'Plate', isTwin: false, materialKey: 'pu', diameterMm: 125, widthMm: '38' },
  },
  {
    slug: 'ss304-twin-wheel',
    title: 'SS304 Twin Wheel Heavy Duty',
    summary: 'Two wheels per fork split the load and reduce floor pressure. For transformer, die and machine-moving trolleys up to the top of the range.',
    seriesKeys: ['ss304-twin-pu', 'ss304-twin-uhmw', 'ss304-twin-apu'],
    visual: { mountingType: 'Plate', isTwin: true, materialKey: 'pu', diameterMm: 200, widthMm: '50+50' },
  },
  {
    slug: 'ss304-uhmw',
    title: 'SS304 UHMW-PE',
    summary: 'Ultra-high molecular weight polyethylene treads roll easily on kota stone and rough concrete and shrug off wash-down water.',
    seriesKeys: ['ss304-uhmw', 'ss304-twin-uhmw', 'ss304-die-pressed-uhmw'],
    visual: { mountingType: 'Plate', isTwin: false, materialKey: 'uhmw', diameterMm: 150, widthMm: '50' },
  },
  {
    slug: 'antistatic-pu',
    title: 'Blue Antistatic PU',
    summary: 'Conductive blue PU tread bleeds static charge to ESD flooring. For electronics assembly, solvent handling and sterile areas.',
    seriesKeys: ['ss304-apu', 'ss304-twin-apu', 'ss304-die-pressed-apu'],
    visual: { mountingType: 'Pin', isTwin: false, materialKey: 'apu', diameterMm: 100, widthMm: '38' },
  },
  {
    slug: 'ss304-die-pressed',
    title: 'SS304 Die Pressed',
    summary: 'Press-formed stainless brackets for light trolleys, racks and equipment. Lower cost than fabricated, same corrosion resistance.',
    seriesKeys: ['ss304-die-pressed-pu', 'ss304-die-pressed-pp', 'ss304-die-pressed-apu', 'ss304-die-pressed-uhmw', 'ss304-die-pressed-nylon'],
    visual: { mountingType: 'Stud', isTwin: false, materialKey: 'pp', diameterMm: 75, widthMm: '25' },
  },
  {
    slug: 'zinc-die-pressed',
    title: 'Zinc Plated Die Pressed',
    summary: 'Zinc-passivated mild steel brackets for dry indoor use: warehousing, retail fixtures, workshop trolleys and material handling.',
    seriesKeys: ['zinc-die-pressed-pu', 'zinc-die-pressed-pp', 'zinc-die-pressed-br'],
    visual: { mountingType: 'Plate', isTwin: false, materialKey: 'br', diameterMm: 100, widthMm: '38' },
  },
  {
    slug: 'powder-coated-high-temp',
    title: 'Powder Coated & High-Temp',
    summary: 'Powder coated fabricated brackets with phenolic, PVC or PU wheels, plus Teflon and solid SS304 wheels for ovens and tray dryers.',
    seriesKeys: ['phenolic', 'powder-coated-pvc', 'powder-coated-pu'],
    visual: { mountingType: 'Plate', isTwin: false, materialKey: 'phenolic', diameterMm: 200, widthMm: '50' },
  },
];

export function groupStats(g: SeriesGroup) {
  const keys = new Set<string>(g.seriesKeys);
  const items = skus.filter((s) => keys.has(s.seriesKey));
  const loads = items.flatMap((s) => [s.dynamicLoadKg, s.staticLoadKg]).filter((n): n is number => n != null);
  const dias = [...new Set(items.map((s) => s.diameterMm))].sort((a, b) => a - b);
  const mats = [...new Set(items.map((s) => s.materialKey))];
  return {
    skuCount: items.length,
    minLoadKg: loads.length ? Math.min(...loads) : null,
    maxLoadKg: loads.length ? Math.max(...loads) : null,
    minDia: dias[0] ?? null,
    maxDia: dias.at(-1) ?? null,
    materials: mats.map((m) => materials[m]).filter(Boolean) as MaterialSpec[],
  };
}

export const groupHref = (g: SeriesGroup) => `/products?series=${g.seriesKeys.join(',')}`;

// ---------------------------------------------------------------------------
// Specialty products (not in the spreadsheet; quoted on request)
// ---------------------------------------------------------------------------
export interface SpecialtyProduct {
  key: string;
  seriesKey: string;
  title: string;
  quoteCode: string;
  summary: string;
  specs: [string, string][];
  applications: string;
  visual: { mountingType: MountingType | 'Wheel'; isTwin: boolean; tread: TreadColor; diameterMm: number; widthMm: string };
}

export const specialtyProducts: SpecialtyProduct[] = [
  {
    key: 'teflon-high-temp',
    seriesKey: 'teflon-high-temp',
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
    visual: { mountingType: 'Plate', isTwin: false, tread: 'ivory', diameterMm: 100, widthMm: '38' },
  },
  {
    key: 'solid-ss304-tray-dryer',
    seriesKey: 'solid-ss304-tray-dryer',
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
    visual: { mountingType: 'Plate', isTwin: false, tread: 'steel', diameterMm: 125, widthMm: '40' },
  },
  {
    key: 'standalone-wheels',
    seriesKey: 'standalone-wheels',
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
    visual: { mountingType: 'Wheel', isTwin: false, tread: 'red', diameterMm: 150, widthMm: '50' },
  },
];

/** Filter facet values in catalogue order. */
export const DIAMETER_STEPS = [50, 65, 75, 100, 125, 150, 200, 250, 300];
export const formatKg = (n: number | null | undefined) => (n == null ? '—' : n.toLocaleString('en-IN'));
export const tempRange = (m: MaterialSpec) => `${m.tempMinC > 0 ? '+' : ''}${m.tempMinC} °C to +${m.tempMaxC} °C`;
