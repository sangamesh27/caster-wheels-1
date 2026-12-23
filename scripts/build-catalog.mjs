#!/usr/bin/env node
/**
 * Catalogue CSV -> static catalogue.
 *
 *   npm run build:catalog                     # finds caster_wheels_catalog*.csv in ./ or ./data/
 *   npm run build:catalog -- path/to/file.csv
 *
 * Google Sheets -> File -> Download -> CSV, with the "All Models" tab open. The name Google
 * gives it ("Caster_Wheels_Catalog - All Models.csv") is picked up as-is; case is ignored.
 *
 * Writes:
 *   src/data/catalog.json   every SKU + per-material technical data + series summary
 *   src/types/catalog.ts    TypeScript types for the above
 *
 * Fails (exit 1) on missing columns, duplicate Model Nos, rows without a model number or rows
 * that fit none of the 12 product categories, so a bad spreadsheet never silently ships.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const NAME_RE = /^caster_wheels_catalog.*\.csv$/i;
const EXPECTED_SKUS = 424;

// ---------------------------------------------------------------------------
// Locate the CSV
// ---------------------------------------------------------------------------
const argPath = process.argv[2];
const searchDirs = [ROOT, resolve(ROOT, 'data')];
const found = argPath
  ? [resolve(process.cwd(), argPath)].filter((p) => existsSync(p))
  : searchDirs.flatMap((d) => (existsSync(d) ? readdirSync(d).filter((n) => NAME_RE.test(n)).map((n) => resolve(d, n)) : []));
if (found.length > 1) {
  console.error(`\n✖ More than one catalogue file found. Keep one, or pass the path explicitly:\n  ${found.join('\n  ')}\n`);
  process.exit(1);
}
const inputPath = found[0];
if (!inputPath) {
  console.error(`\n✖ Catalogue CSV not found${argPath ? `: ${argPath}` : ` in:\n  ${searchDirs.join('\n  ')}`}`);
  console.error('\nExport the "All Models" tab as CSV, name it caster_wheels_catalog.csv, put it in the project root or /data, and run again.\n');
  process.exit(1);
}

/**
 * RFC 4180 CSV parser: quoted fields, "" escapes, commas and line breaks inside quotes,
 * CRLF / LF / CR line endings, optional BOM. Every value stays text.
 * @param {string} src
 * @returns {string[][]}
 */
function parseCsv(src) {
  const s = src.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const endCell = () => { row.push(cell); cell = ''; };
  const endRow = () => { endCell(); rows.push(row); row = []; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (s[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === ',') endCell();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      endRow();
    } else cell += c;
  }
  if (quoted) throw new Error('unterminated quoted value');
  if (cell !== '' || row.length) endRow();
  return rows;
}

/** @type {string[][]} */
let table;
try {
  table = parseCsv(readFileSync(inputPath, 'utf8'));
} catch (err) {
  console.error(`✖ Could not parse ${basename(inputPath)}: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
const [headerRow = [], ...body] = table;
const headers = headerRow.map((h) => h.trim());
/** @type {Record<string, string>[]} */
const rawRows = body.map((cells) => Object.fromEntries(headers.map((h, i) => [h, cells[i] ?? ''])));

// ---------------------------------------------------------------------------
// Column mapping (header match ignores case, spacing and punctuation differences)
// ---------------------------------------------------------------------------
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
const COLUMNS = {
  modelNo: 'Model No (Updated)',
  originalModelNo: 'Original Model No',
  bracketCategory: 'Bracket Category',
  dutyRating: 'Duty Rating',
  wheelMaterial: 'Wheel Material',
  mountingType: 'Mounting Type',
  diameterMm: 'Dia (mm)',
  widthMm: 'Width (mm)',
  mountSize: 'Plate / Pin / Stud Size',
  boltSpacingOrHeight: 'Bolt Spacing / Pin-Stud Height',
  holeSizeMm: 'Hole Size (mm)',
  totalHeightMm: 'Total Height (mm)',
  dynamicLoadKg: 'Dynamic Load (KG)',
  staticLoadKg: 'Static / Load Capacity (KG)',
  wheelBearing: 'Wheel Bearing',
  brochurePage: 'Brochure Page',
};
const headerByNorm = new Map(headers.map((h) => [norm(h), h]));
/** @type {Record<string, string>} */
const colMap = {};
const missing = [];
for (const [field, label] of Object.entries(COLUMNS)) {
  const h = headerByNorm.get(norm(label));
  if (h) colMap[field] = h;
  else missing.push(label);
}
if (missing.length) {
  console.error(`✖ Missing column(s) in ${basename(inputPath)}: ${missing.join(', ')}`);
  console.error(`  Found: ${headers.join(' | ')}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Value helpers
// ---------------------------------------------------------------------------
const str = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const EMPTY = new Set(['', '-', '—', '–', 'na', 'n/a', 'nil', 'none']);
/** "1,950 kg" -> 1950, "" / "-" / "N/A" -> null */
const num = (v) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const s = str(v);
  if (EMPTY.has(s.toLowerCase())) return null;
  const m = s.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
};
const text = (v) => {
  const s = str(v);
  return EMPTY.has(s.toLowerCase()) ? '' : s;
};
/**
 * Model numbers always lead with PU for polyurethane wheels. Rows still ending in "/PU" are
 * rewritten (SS304M/50X25/PT/PU -> PU/SS304M/50X25/PT). A formula exported as text falls back to
 * the original reference. Only a final "/PU" segment moves: /APU, /UHMW, /PP, /PN, /BR, /Nylon
 * and /PVC are left as they are.
 */
const isFormula = (v) => /^[=#]/.test(str(v));
function normalizeModelNo(updated, original) {
  let m = text(updated);
  if (!m || isFormula(m)) m = isFormula(original) ? '' : text(original);
  if (!/\/PU$/i.test(m)) return m;
  const stem = m.replace(/\/PU$/i, '');
  return /^PU\//i.test(stem) ? stem : `PU/${stem}`;
}
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\+/g, '-plus-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// ---------------------------------------------------------------------------
// Wheel material technical data.
// Defaults from typical manufacturer data — verify against the printed brochure
// and edit here; values flow to every SKU page, the guide matrix and filters.
// ---------------------------------------------------------------------------
const MATERIALS = {
  pu: {
    key: 'pu', label: 'Polyurethane (PU)', short: 'PU',
    hardness: '90–95 Shore A', tempMinC: -10, tempMaxC: 70,
    floors: 'Epoxy, PU-coated and cleanroom floors; smooth concrete',
    properties: 'Quiet, non-marking, high abrasion resistance, good chemical resistance',
    tread: 'red',
  },
  apu: {
    key: 'apu', label: 'Blue Antistatic PU (APU)', short: 'APU',
    hardness: '90–95 Shore A', tempMinC: -10, tempMaxC: 70,
    floors: 'ESD-protected and conductive floors; electronics assembly, pharma cleanrooms',
    properties: 'Dissipates static charge to floor; non-marking',
    tread: 'blue',
  },
  uhmw: {
    key: 'uhmw', label: 'UHMW-PE', short: 'UHMW',
    hardness: '75 Shore D', tempMinC: -40, tempMaxC: 120,
    floors: 'Kota stone, rough and uneven concrete, wet wash-down areas',
    properties: 'Very low rolling resistance, impact resistant, does not absorb moisture',
    tread: 'ivory',
  },
  pp: {
    key: 'pp', label: 'Polypropylene (PP)', short: 'PP',
    hardness: '65–70 Shore D', tempMinC: -20, tempMaxC: 60,
    floors: 'Smooth, clean indoor floors; light trolleys',
    properties: 'Economical, chemical and moisture resistant, low rolling effort',
    tread: 'ivory',
  },
  nylon: {
    key: 'nylon', label: 'Nylon (PA6)', short: 'NY',
    hardness: '75–80 Shore D', tempMinC: -40, tempMaxC: 80,
    floors: 'Smooth steel and concrete floors; oily environments',
    properties: 'High load for size, oil and solvent resistant, low rolling resistance',
    tread: 'ivory',
  },
  phenolic: {
    key: 'phenolic', label: 'Phenolic (PN)', short: 'PN',
    hardness: '85 Shore D', tempMinC: -30, tempMaxC: 260,
    floors: 'Ovens, bakeries, heat-treatment and paint-shop floors',
    properties: 'Heat resistant, rigid, oil and grease resistant',
    tread: 'charcoal',
  },
  br: {
    key: 'br', label: 'Blue Rubber (BR)', short: 'BR',
    hardness: '70 Shore A', tempMinC: -20, tempMaxC: 70,
    floors: 'Tiled, wooden and finished floors; hospitals and offices',
    properties: 'Soft, cushions shock and vibration, non-marking',
    tread: 'blue',
  },
  pvc: {
    key: 'pvc', label: 'PVC', short: 'PVC',
    hardness: '80–85 Shore A', tempMinC: -10, tempMaxC: 55,
    floors: 'Smooth indoor floors; light furniture and racks',
    properties: 'Quiet, economical, non-marking',
    tread: 'charcoal',
  },
};

/** @returns {keyof typeof MATERIALS | null} */
function materialKey(raw) {
  const s = raw.toLowerCase();
  if (/antistatic|\bapu\b/.test(s)) return 'apu';
  if (/uhmw/.test(s)) return 'uhmw';
  if (/polypropylene|\(pp\)|^pp$/.test(s)) return 'pp';
  if (/phenolic|\(pn\)/.test(s)) return 'phenolic';
  if (/blue rubber|\(br\)|rubber/.test(s)) return 'br';
  if (/nylon/.test(s)) return 'nylon';
  if (/pvc/.test(s)) return 'pvc';
  if (/polyurethane|\(pu\)|^pu$/.test(s)) return 'pu';
  return null;
}

function bracketKey(raw) {
  const s = raw.toLowerCase();
  const pressed = /die\s*press/.test(s);
  if (/ss\s*304|stainless/.test(s)) return pressed ? 'ss304-dp' : 'ss304-fab';
  if (/zinc/.test(s)) return 'zinc-dp';
  if (/powder/.test(s)) return pressed ? 'pc-dp' : 'pc-fab';
  return slugify(raw);
}

// ---------------------------------------------------------------------------
// Series assignment — keys must match src/config/productImages.ts
// ---------------------------------------------------------------------------
const SERIES_LABELS = {
  'ss304-fab-pu-plate': 'SS304 Fabricated PU — Plate Mount',
  'ss304-fab-pu-pin': 'SS304 Fabricated PU — Pin Mount',
  'ss304-fab-pu-stud': 'SS304 Fabricated PU — Stud Mount',
  'ss304-hd-pu': 'SS304 Heavy Duty PU',
  'ss304-twin-pu': 'SS304 Twin Wheel PU',
  'ss304-uhmw': 'SS304 UHMW-PE',
  'ss304-twin-uhmw': 'SS304 Twin Wheel UHMW-PE',
  'ss304-apu': 'SS304 Blue Antistatic PU',
  'ss304-twin-apu': 'SS304 Twin Wheel Antistatic PU',
  'ss304-die-pressed-pu': 'SS304 Die Pressed PU',
  'ss304-die-pressed-pp': 'SS304 Die Pressed PP',
  'ss304-die-pressed-apu': 'SS304 Die Pressed Antistatic PU',
  'ss304-die-pressed-uhmw': 'SS304 Die Pressed UHMW',
  'ss304-die-pressed-nylon': 'SS304 Die Pressed Nylon',
  'zinc-die-pressed-pu': 'Zinc Plated Die Pressed PU',
  'zinc-die-pressed-pp': 'Zinc Plated Die Pressed PP',
  'zinc-die-pressed-br': 'Zinc Plated Die Pressed Blue Rubber',
  phenolic: 'SS304 Phenolic (High Temp)',
  'powder-coated-pvc': 'Powder Coated PVC',
  'powder-coated-pu': 'Powder Coated PU',
};

function seriesKeyFor({ bracket, material, mounting, duty, isTwin }) {
  const heavy = /heavy/i.test(duty) && !isTwin;
  if (bracket === 'ss304-fab') {
    if (material === 'pu') {
      if (isTwin) return 'ss304-twin-pu';
      if (heavy) return 'ss304-hd-pu';
      return `ss304-fab-pu-${mounting.toLowerCase()}`;
    }
    if (material === 'uhmw') return isTwin ? 'ss304-twin-uhmw' : 'ss304-uhmw';
    if (material === 'apu') return isTwin ? 'ss304-twin-apu' : 'ss304-apu';
  }
  if (bracket === 'ss304-dp' && ['pu', 'pp', 'apu', 'uhmw', 'nylon'].includes(material)) {
    return `ss304-die-pressed-${material}`;
  }
  if (bracket === 'zinc-dp' && ['pu', 'pp', 'br'].includes(material)) return `zinc-die-pressed-${material}`;
  if (material === 'phenolic') return 'phenolic';
  if ((bracket === 'pc-fab' || bracket === 'pc-dp') && (material === 'pvc' || material === 'pu')) {
    return `powder-coated-${material}`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Product category (one per SKU) — slugs must match src/data/categories.ts
// ---------------------------------------------------------------------------
const CATEGORY_RULES = {
  'ss304-fab': { pu: 'ss-fabricated-pu-wheels', uhmw: 'ss-fabricated-uhmw-wheels', apu: 'ss-fabricated-blue-antistatic-wheels' },
  'ss304-dp': {
    pu: 'ss-die-pressed-pu-wheels', pp: 'ss-die-pressed-pp-wheels', apu: 'ss-die-pressed-blue-antistatic-wheels',
    nylon: 'ss-die-pressed-nylon-uhmw-wheels', uhmw: 'ss-die-pressed-nylon-uhmw-wheels',
  },
  'zinc-dp': { pu: 'zinc-plated-pu-wheels', pp: 'zinc-plated-white-pp-wheels', br: 'zinc-plated-blue-rubber-wheels' },
};
const CATEGORY_SLUGS = [
  ...new Set(Object.values(CATEGORY_RULES).flatMap((r) => Object.values(r))), 'high-temperature-casters', 'powder-coated-casters',
];
function categoryFor(bracket, material) {
  if (material === 'phenolic') return 'high-temperature-casters';
  if (bracket === 'pc-fab' || bracket === 'pc-dp') return 'powder-coated-casters';
  return CATEGORY_RULES[bracket]?.[material] ?? null;
}

// ---------------------------------------------------------------------------
// Map rows
// ---------------------------------------------------------------------------
const errors = [];
const warnings = [];
const skus = [];
const seenModel = new Map();
const seenId = new Set();

rawRows.forEach((r, i) => {
  const rowNo = i + 2; // header is row 1
  const get = (f) => r[colMap[f]];
  const originalRaw = get('originalModelNo');
  const modelNo = normalizeModelNo(get('modelNo'), originalRaw);
  if (modelNo && modelNo !== text(get('modelNo'))) warnings.push(`Row ${rowNo}: Model No "${text(get('modelNo'))}" normalized to "${modelNo}"`);
  if (!modelNo) {
    // Fully blank rows are fine to skip; partially filled rows are an error.
    if (Object.values(r).some((v) => str(v) !== '')) errors.push(`Row ${rowNo}: missing Model No (Updated)`);
    return;
  }
  if (seenModel.has(modelNo)) {
    errors.push(`Row ${rowNo}: duplicate Model No "${modelNo}" (first seen row ${seenModel.get(modelNo)})`);
    return;
  }
  seenModel.set(modelNo, rowNo);

  const wheelMaterial = text(get('wheelMaterial'));
  const bracketCategory = text(get('bracketCategory'));
  const dutyRating = text(get('dutyRating'));
  const mountingRaw = text(get('mountingType'));
  const mountingType = /stud/i.test(mountingRaw) ? 'Stud' : /pin/i.test(mountingRaw) ? 'Pin' : /plate/i.test(mountingRaw) ? 'Plate' : mountingRaw;
  const widthMm = text(get('widthMm')).replace(/\s*\+\s*/g, '+');
  const isTwin = /twin/i.test(dutyRating) || widthMm.includes('+');

  const mKey = materialKey(wheelMaterial);
  if (!mKey) errors.push(`Row ${rowNo} (${modelNo}): unknown Wheel Material "${wheelMaterial}" — add it to MATERIALS in scripts/build-catalog.mjs`);
  if (!['Plate', 'Pin', 'Stud'].includes(mountingType)) warnings.push(`Row ${rowNo} (${modelNo}): unexpected Mounting Type "${mountingRaw}"`);
  const bKey = bracketKey(bracketCategory);

  let seriesKey = mKey ? seriesKeyFor({ bracket: bKey, material: mKey, mounting: mountingType, duty: dutyRating, isTwin }) : null;
  if (!seriesKey) {
    seriesKey = `${bKey}-${mKey ?? slugify(wheelMaterial)}`;
    warnings.push(`Row ${rowNo} (${modelNo}): no series rule for ${bracketCategory} + ${wheelMaterial}; using "${seriesKey}". Add it to productImages.ts if it should have a photo.`);
  }

  const categorySlug = categoryFor(bKey, mKey);
  if (mKey && !categorySlug) errors.push(`Row ${rowNo} (${modelNo}): ${bracketCategory} + ${wheelMaterial} fits no product category — add it to CATEGORY_RULES`);

  let id = slugify(modelNo);
  if (seenId.has(id)) {
    let n = 2;
    while (seenId.has(`${id}-${n}`)) n++;
    warnings.push(`Row ${rowNo}: slug "${id}" collides with another model; using "${id}-${n}"`);
    id = `${id}-${n}`;
  }
  seenId.add(id);

  const diameterMm = num(get('diameterMm'));
  const totalHeightMm = num(get('totalHeightMm'));
  if (diameterMm == null) errors.push(`Row ${rowNo} (${modelNo}): Dia (mm) is not a number`);
  if (totalHeightMm == null) warnings.push(`Row ${rowNo} (${modelNo}): Total Height (mm) is blank`);
  const dynamicLoadKg = num(get('dynamicLoadKg'));
  const staticLoadKg = num(get('staticLoadKg'));
  if (dynamicLoadKg == null && staticLoadKg == null) warnings.push(`Row ${rowNo} (${modelNo}): no load rating`);

  skus.push({
    id,
    modelNo,
    originalModelNo: isFormula(originalRaw) ? modelNo : text(originalRaw) || modelNo,
    categorySlug,
    seriesKey,
    bracketCategory,
    bracketKey: bKey,
    dutyRating,
    wheelMaterial,
    materialKey: mKey ?? 'pu',
    mountingType,
    isTwin,
    diameterMm: diameterMm ?? 0,
    widthMm,
    mountSize: text(get('mountSize')),
    boltSpacingOrHeight: text(get('boltSpacingOrHeight')),
    holeSizeMm: text(get('holeSizeMm')),
    totalHeightMm: totalHeightMm ?? 0,
    dynamicLoadKg,
    staticLoadKg,
    wheelBearing: text(get('wheelBearing')),
    brochurePage: num(get('brochurePage')) ?? 0,
  });
});

if (errors.length) {
  console.error(`\n✖ ${errors.length} error(s) in ${basename(inputPath)}:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Series summary
// ---------------------------------------------------------------------------
const seriesMap = new Map();
for (const s of skus) {
  let g = seriesMap.get(s.seriesKey);
  if (!g) {
    g = {
      key: s.seriesKey,
      categorySlug: s.categorySlug,
      label: SERIES_LABELS[s.seriesKey] ?? `${s.bracketCategory} ${s.wheelMaterial}`,
      bracketCategory: s.bracketCategory,
      materialKey: s.materialKey,
      mountingTypes: [],
      isTwin: s.isTwin,
      skuCount: 0,
      diameters: [],
      minLoadKg: null,
      maxLoadKg: null,
      sampleSkuId: s.id,
    };
    seriesMap.set(s.seriesKey, g);
  }
  g.skuCount++;
  if (!g.mountingTypes.includes(s.mountingType)) g.mountingTypes.push(s.mountingType);
  if (!g.diameters.includes(s.diameterMm)) g.diameters.push(s.diameterMm);
  const lo = s.dynamicLoadKg ?? s.staticLoadKg;
  const hi = s.staticLoadKg ?? s.dynamicLoadKg;
  if (lo != null) g.minLoadKg = g.minLoadKg == null ? lo : Math.min(g.minLoadKg, lo);
  if (hi != null) g.maxLoadKg = g.maxLoadKg == null ? hi : Math.max(g.maxLoadKg, hi);
}
const series = [...seriesMap.values()].map((g) => ({ ...g, diameters: g.diameters.sort((a, b) => a - b) }));

// ---------------------------------------------------------------------------
// Write outputs
// ---------------------------------------------------------------------------
const catalog = {
  meta: { source: basename(inputPath), skuCount: skus.length },
  materials: MATERIALS,
  series,
  skus,
};
mkdirSync(resolve(ROOT, 'src/data'), { recursive: true });
mkdirSync(resolve(ROOT, 'src/types'), { recursive: true });
writeFileSync(resolve(ROOT, 'src/data/catalog.json'), JSON.stringify(catalog, null, 1) + '\n');

const uniq = (f) => [...new Set(skus.map(f))].filter(Boolean).sort();
const union = (vals) => (vals.length ? vals.map((v) => JSON.stringify(v)).join(' | ') : 'string');
const types = `// AUTO-GENERATED by scripts/build-catalog.mjs from ${basename(inputPath)} — do not edit by hand.
// Re-run \`npm run build:catalog\` after changing the spreadsheet.

export type MaterialKey = ${union(Object.keys(MATERIALS))};
export type TreadColor = 'red' | 'blue' | 'ivory' | 'charcoal' | 'steel';
export type MountingType = 'Plate' | 'Pin' | 'Stud';
export type BracketCategory = ${union(uniq((s) => s.bracketCategory))};
export type DutyRating = ${union(uniq((s) => s.dutyRating))};
export type WheelMaterial = ${union(uniq((s) => s.wheelMaterial))};
export type CategorySlug = ${union(CATEGORY_SLUGS)};
export type SeriesKey = ${union(series.map((s) => s.key).sort())};

export interface MaterialSpec {
  key: MaterialKey;
  label: string;
  short: string;
  hardness: string;
  tempMinC: number;
  tempMaxC: number;
  floors: string;
  properties: string;
  tread: TreadColor;
}

export interface Sku {
  id: string;
  modelNo: string;
  originalModelNo: string;
  categorySlug: CategorySlug;
  seriesKey: SeriesKey;
  bracketCategory: BracketCategory;
  bracketKey: string;
  dutyRating: DutyRating;
  wheelMaterial: WheelMaterial;
  materialKey: MaterialKey;
  mountingType: MountingType;
  isTwin: boolean;
  diameterMm: number;
  /** e.g. "25" or "25+25" for twin wheels */
  widthMm: string;
  mountSize: string;
  boltSpacingOrHeight: string;
  holeSizeMm: string;
  totalHeightMm: number;
  dynamicLoadKg: number | null;
  staticLoadKg: number | null;
  wheelBearing: string;
  brochurePage: number;
}

export interface SeriesSummary {
  key: SeriesKey;
  categorySlug: CategorySlug;
  label: string;
  bracketCategory: BracketCategory;
  materialKey: MaterialKey;
  mountingTypes: MountingType[];
  isTwin: boolean;
  skuCount: number;
  diameters: number[];
  minLoadKg: number | null;
  maxLoadKg: number | null;
  sampleSkuId: string;
}

export interface Catalog {
  meta: { source: string; skuCount: number };
  materials: Record<MaterialKey, MaterialSpec>;
  series: SeriesSummary[];
  skus: Sku[];
}
`;
writeFileSync(resolve(ROOT, 'src/types/catalog.ts'), types);

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
if (warnings.length) {
  console.warn(`\n⚠ ${warnings.length} warning(s):`);
  for (const w of warnings.slice(0, 40)) console.warn(`  - ${w}`);
  if (warnings.length > 40) console.warn(`  … and ${warnings.length - 40} more`);
}
console.log(`\n✔ ${skus.length} SKUs in ${series.length} series from ${basename(inputPath)}\n`);
for (const slug of CATEGORY_SLUGS) console.log(`  ${slug.padEnd(40)} ${String(skus.filter((s) => s.categorySlug === slug).length).padStart(4)} SKUs`);
console.log('\n  → src/data/catalog.json\n  → src/types/catalog.ts\n');
if (skus.length !== EXPECTED_SKUS) {
  console.warn(`⚠ Expected ${EXPECTED_SKUS} SKUs, got ${skus.length}. If the range changed, update EXPECTED_SKUS.`);
}
