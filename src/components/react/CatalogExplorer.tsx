import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Check, LayoutGrid, Rows3, Search, SlidersHorizontal, X } from 'lucide-react';
import { materials, seriesList, skus } from '@/data/catalog';
import type { BracketVariant } from '@/config/siteConfig';
import type { MaterialKey, MountingType, Sku, TreadColor } from '@/types/catalog';
import { addToQuote } from '@/lib/quote';
import { QtyInput, VARIANTS, VariantSelect } from './controls';
import ProductVisual from './ProductVisual';

// ---------------------------------------------------------------------------
// Facets
// ---------------------------------------------------------------------------
type Basis = 'dynamic' | 'static';
type SortKey = 'catalog' | 'modelNo' | 'diameterMm' | 'totalHeightMm' | 'dynamicLoadKg' | 'staticLoadKg';
interface Filters {
  q: string;
  material: Set<string>;
  bracket: Set<string>;
  mount: Set<string>;
  duty: Set<string>;
  dia: Set<string>;
  bearing: Set<string>;
  series: Set<string>;
  minLoad: number;
  basis: Basis;
}
type FacetName = 'material' | 'bracket' | 'mount' | 'duty' | 'bearing' | 'dia';

const SWATCH: Record<TreadColor, string> = {
  red: '#DC2626', blue: '#2563EB', ivory: '#EDE8DA', charcoal: '#3B424C', steel: '#A9B2BC',
};
const BRACKET_ORDER = ['SS304 Fabricated', 'SS304 Die Pressed', 'Zinc Plated Die Pressed', 'Powder Coated Fabricated', 'Powder Coated Die Pressed'];
const DUTY_ORDER = ['Medium Duty', 'Heavy Duty', 'Twin Duty (Extra Heavy)', 'Standard', 'Heavy Plate', 'Standard / Heavy Plate'];
const MOUNT_ORDER: MountingType[] = ['Plate', 'Pin', 'Stud'];
const orderBy = (order: string[]) => (a: string, b: string) => {
  const ia = order.indexOf(a), ib = order.indexOf(b);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
};

const uniq = <T,>(arr: T[]) => [...new Set(arr)];
const FACET_VALUES: Record<FacetName, string[]> = {
  material: (Object.keys(materials) as MaterialKey[]).filter((k) => skus.some((s) => s.materialKey === k)),
  bracket: uniq(skus.map((s) => s.bracketCategory as string)).sort(orderBy(BRACKET_ORDER)),
  mount: uniq(skus.map((s) => s.mountingType as string)).sort(orderBy(MOUNT_ORDER)),
  duty: uniq(skus.map((s) => s.dutyRating as string)).sort(orderBy(DUTY_ORDER)),
  bearing: uniq(skus.map((s) => s.wheelBearing).filter(Boolean)).sort((a, b) => a.localeCompare(b)),
  dia: uniq(skus.map((s) => s.diameterMm)).sort((a, b) => a - b).map(String),
};
const FACET_LABEL: Record<FacetName, string> = {
  material: 'Wheel Material', bracket: 'Bracket Category', mount: 'Mounting Type', duty: 'Duty Rating', bearing: 'Wheel Bearing', dia: 'Wheel Diameter (mm)',
};
const facetValue = (s: Sku, f: FacetName): string =>
  f === 'material' ? s.materialKey : f === 'bracket' ? s.bracketCategory : f === 'mount' ? s.mountingType : f === 'duty' ? s.dutyRating : f === 'bearing' ? s.wheelBearing : String(s.diameterMm);
const valueLabel = (f: FacetName, v: string) => (f === 'material' ? materials[v as MaterialKey]?.label ?? v : f === 'dia' ? `Ø${v}` : v);

const MAX_LOAD = Math.max(...skus.flatMap((s) => [s.dynamicLoadKg ?? 0, s.staticLoadKg ?? 0]));
const seriesLabel = new Map(seriesList.map((s) => [s.key as string, s.label]));
const loadFor = (s: Sku, b: Basis) => (b === 'dynamic' ? s.dynamicLoadKg ?? s.staticLoadKg : s.staticLoadKg ?? s.dynamicLoadKg);

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, '');
const haystack = new Map(
  skus.map((s) => [
    s.id,
    squash([s.modelNo, s.originalModelNo, s.wheelMaterial, materials[s.materialKey]?.short, s.bracketCategory, s.mountingType, `${s.diameterMm}x${s.widthMm}`, s.wheelBearing].join(' ')),
  ]),
);

const emptyFilters = (): Filters => ({
  q: '', material: new Set(), bracket: new Set(), mount: new Set(), duty: new Set(), dia: new Set(), bearing: new Set(), series: new Set(), minLoad: 0, basis: 'dynamic',
});

function matches(s: Sku, f: Filters, except?: FacetName) {
  if (f.series.size && !f.series.has(s.seriesKey)) return false;
  for (const name of ['material', 'bracket', 'mount', 'duty', 'bearing', 'dia'] as FacetName[]) {
    if (name === except) continue;
    const set = f[name];
    if (set.size && !set.has(facetValue(s, name))) return false;
  }
  if (f.minLoad > 0 && (loadFor(s, f.basis) ?? 0) < f.minLoad) return false;
  if (f.q) {
    const h = haystack.get(s.id)!;
    for (const tok of f.q.toLowerCase().split(/\s+/).filter(Boolean)) if (!h.includes(tok)) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// URL <-> filters
// ---------------------------------------------------------------------------
const LIST_PARAMS: (FacetName | 'series')[] = ['material', 'bracket', 'mount', 'duty', 'bearing', 'dia', 'series'];
function readUrl(): { f: Filters; view: 'table' | 'grid'; variant: BracketVariant } {
  const p = new URLSearchParams(location.search);
  const f = emptyFilters();
  f.q = p.get('q') ?? '';
  for (const k of LIST_PARAMS) {
    const v = p.get(k);
    if (v) f[k] = new Set(v.split(',').filter(Boolean));
  }
  f.minLoad = Math.max(0, Number(p.get('minload')) || 0);
  f.basis = p.get('basis') === 'static' ? 'static' : 'dynamic';
  const variant = (VARIANTS as readonly string[]).includes(p.get('variant') ?? '') ? (p.get('variant') as BracketVariant) : 'Swivel';
  return { f, view: p.get('view') === 'grid' ? 'grid' : 'table', variant };
}
function writeUrl(f: Filters, view: string, variant: BracketVariant) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  for (const k of LIST_PARAMS) if (f[k].size) p.set(k, [...f[k]].join(','));
  if (f.minLoad) p.set('minload', String(f.minLoad));
  if (f.basis === 'static') p.set('basis', 'static');
  if (view === 'grid') p.set('view', 'grid');
  if (variant !== 'Swivel') p.set('variant', variant);
  const qs = p.toString();
  history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
const TABLE_PAGE = 100;
const GRID_PAGE = 36;

export default function CatalogExplorer() {
  const [f, setF] = useState<Filters>(emptyFilters);
  const [view, setView] = useState<'table' | 'grid'>('table');
  const [variant, setDefaultVariant] = useState<BracketVariant>('Swivel');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'catalog', dir: 1 });
  const [limit, setLimit] = useState(TABLE_PAGE);
  const [showFilters, setShowFilters] = useState(false);
  const ready = useRef(false);

  // Apply URL state after hydration (the static HTML is the unfiltered catalogue).
  useEffect(() => {
    const s = readUrl();
    setF(s.f);
    setView(s.view);
    setDefaultVariant(s.variant);
    ready.current = true;
  }, []);
  useEffect(() => {
    if (ready.current) writeUrl(f, view, variant);
  }, [f, view, variant]);
  useEffect(() => setLimit(view === 'grid' ? GRID_PAGE : TABLE_PAGE), [f, view, sort]);

  const results = useMemo(() => {
    const out = skus.filter((s) => matches(s, f));
    const { key, dir } = sort;
    if (key === 'catalog') return out; // spreadsheet / brochure order
    return out.sort((a, b) => {
      const va = a[key], vb = b[key];
      if (typeof va === 'string' || typeof vb === 'string') return String(va).localeCompare(String(vb), undefined, { numeric: true }) * dir;
      return ((va ?? -1) - (vb ?? -1)) * dir || a.modelNo.localeCompare(b.modelNo);
    });
  }, [f, sort]);

  const counts = useMemo(() => {
    const c = {} as Record<FacetName, Map<string, number>>;
    for (const name of Object.keys(FACET_VALUES) as FacetName[]) {
      const m = new Map<string, number>();
      for (const s of skus) if (matches(s, f, name)) m.set(facetValue(s, name), (m.get(facetValue(s, name)) ?? 0) + 1);
      c[name] = m;
    }
    return c;
  }, [f]);

  const toggle = (name: FacetName | 'series', v: string) =>
    setF((prev) => {
      const next = new Set(prev[name]);
      next.has(v) ? next.delete(v) : next.add(v);
      return { ...prev, [name]: next };
    });
  const activeCount =
    (f.q ? 1 : 0) + f.material.size + f.bracket.size + f.mount.size + f.duty.size + f.bearing.size + f.dia.size + (f.series.size ? 1 : 0) + (f.minLoad ? 1 : 0);
  const clearAll = () => setF((p) => ({ ...emptyFilters(), basis: p.basis }));
  const sortBy = (key: SortKey) =>
    setSort((s) => (s.key !== key ? { key, dir: key === 'modelNo' ? 1 : -1 } : s.dir === (key === 'modelNo' ? 1 : -1) ? { key, dir: s.dir === 1 ? -1 : 1 } : { key: 'catalog', dir: 1 }));

  const visible = results.slice(0, limit);

  return (
    <div className="grid gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
      {/* ------------------------------------------------------------------ Sidebar */}
      <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`} aria-label="Filters">
        <div className="space-y-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
          <div>
            <label htmlFor="sku-search" className="label">Search Model No</label>
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-3" aria-hidden />
              <input
                id="sku-search"
                type="search"
                className="field sku pl-8 text-[13px]"
                placeholder="PU/SS304, UHMW, 100X50…"
                value={f.q}
                onChange={(e) => setF((p) => ({ ...p, q: e.target.value }))}
                autoComplete="off"
                spellCheck={false}
              />
            </div>
          </div>

          <fieldset className="border-t border-line pt-4">
            <legend className="eyebrow mb-2">Bracket Variant (for Add to Quote)</legend>
            <div className="grid grid-cols-1 gap-1">
              {VARIANTS.map((v) => (
                <label key={v} className="flex cursor-pointer items-center gap-2 text-[13px]">
                  <input type="radio" name="variant" className="accent-(--accent)" checked={variant === v} onChange={() => setDefaultVariant(v)} />
                  {v}
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-fg-3">Every series is built in all three configurations.</p>
          </fieldset>

          {(['material', 'bracket', 'mount', 'duty', 'bearing'] as FacetName[]).map((name) => (
            <fieldset key={name} className="border-t border-line pt-4">
              <legend className="eyebrow mb-2">{FACET_LABEL[name]}</legend>
              <ul className="space-y-0.5">
                {FACET_VALUES[name].map((v) => {
                  const n = counts[name].get(v) ?? 0;
                  const on = f[name].has(v);
                  return (
                    <li key={v}>
                      <label className={`flex cursor-pointer items-center gap-2 py-0.5 text-[13px] ${!n && !on ? 'text-fg-3' : ''}`}>
                        <input type="checkbox" className="accent-(--accent)" checked={on} disabled={!n && !on} onChange={() => toggle(name, v)} />
                        {name === 'material' && (
                          <span className="inline-block h-2.5 w-2.5 shrink-0 border border-line-strong" style={{ background: SWATCH[materials[v as MaterialKey].tread] }} aria-hidden />
                        )}
                        <span className="flex-1 leading-tight">{valueLabel(name, v)}</span>
                        <span className="num font-mono text-[11px] text-fg-3">{n}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ))}

          <fieldset className="border-t border-line pt-4">
            <legend className="eyebrow mb-2">{FACET_LABEL.dia}</legend>
            <div className="grid grid-cols-3 gap-1">
              {FACET_VALUES.dia.map((v) => {
                const n = counts.dia.get(v) ?? 0;
                const on = f.dia.has(v);
                return (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={on}
                    disabled={!n && !on}
                    onClick={() => toggle('dia', v)}
                    className={`num h-8 border font-mono text-[12px] transition-colors disabled:opacity-35 ${
                      on ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface hover:border-line-strong'
                    }`}
                    title={`${n} SKUs`}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="border-t border-line pt-4">
            <legend className="eyebrow mb-2">Minimum Load per Caster</legend>
            <div className="mb-2 grid grid-cols-2 border border-line p-0.5 text-[12px]">
              {(['dynamic', 'static'] as Basis[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={f.basis === b}
                  onClick={() => setF((p) => ({ ...p, basis: b }))}
                  className={`h-7 capitalize ${f.basis === b ? 'bg-inverse text-fg-inverse' : 'text-fg-2'}`}
                >
                  {b}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={MAX_LOAD}
              step={10}
              value={f.minLoad}
              onChange={(e) => setF((p) => ({ ...p, minLoad: Number(e.target.value) }))}
              className="w-full accent-(--accent)"
              aria-label="Minimum load in kg"
            />
            <div className="mt-1 flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={MAX_LOAD}
                step={10}
                className="field field-sm num w-24 text-right"
                value={f.minLoad || ''}
                placeholder="0"
                onChange={(e) => setF((p) => ({ ...p, minLoad: Math.max(0, e.target.valueAsNumber || 0) }))}
                aria-label="Minimum load in kg"
              />
              <span className="text-[12px] text-fg-3">kg and above</span>
            </div>
          </fieldset>

          {activeCount > 0 && (
            <button type="button" className="btn btn-secondary btn-sm w-full" onClick={clearAll}>
              Clear all filters
            </button>
          )}
        </div>
      </aside>

      {/* ------------------------------------------------------------------ Results */}
      <section aria-label="Results" className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-secondary btn-sm lg:hidden" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
            <SlidersHorizontal size={14} aria-hidden /> Filters{activeCount ? ` (${activeCount})` : ''}
          </button>
          <p className="text-sm text-fg-2" aria-live="polite">
            <span className="num font-semibold text-fg">{results.length}</span> of <span className="num">{skus.length}</span> SKUs
          </p>
          <div className="ml-auto flex items-center gap-2">
            {view === 'grid' && (
              <select
                className="field field-sm w-auto"
                aria-label="Sort by"
                value={`${sort.key}:${sort.dir}`}
                onChange={(e) => {
                  const [key, dir] = e.target.value.split(':');
                  setSort({ key: key as SortKey, dir: Number(dir) as 1 | -1 });
                }}
              >
                <option value="catalog:1">Catalogue order</option>
                <option value="modelNo:1">Model No A–Z</option>
                <option value="diameterMm:1">Diameter ↑</option>
                <option value="diameterMm:-1">Diameter ↓</option>
                <option value="dynamicLoadKg:-1">Dynamic load ↓</option>
                <option value="staticLoadKg:-1">Static load ↓</option>
              </select>
            )}
            <div className="flex border border-line bg-surface p-0.5" role="group" aria-label="View">
              <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')} className={`flex h-7 items-center gap-1.5 px-2.5 text-[12px] ${view === 'table' ? 'bg-inverse text-fg-inverse' : 'text-fg-2'}`}>
                <Rows3 size={14} aria-hidden /> Spec Table
              </button>
              <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={`flex h-7 items-center gap-1.5 px-2.5 text-[12px] ${view === 'grid' ? 'bg-inverse text-fg-inverse' : 'text-fg-2'}`}>
                <LayoutGrid size={14} aria-hidden /> Grid
              </button>
            </div>
          </div>
        </div>

        {activeCount > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {f.q && <Chip onRemove={() => setF((p) => ({ ...p, q: '' }))}>“{f.q}”</Chip>}
            {f.series.size > 0 && (
              <Chip onRemove={() => setF((p) => ({ ...p, series: new Set() }))}>
                Series: {[...f.series].map((k) => seriesLabel.get(k) ?? k).join(', ')}
              </Chip>
            )}
            {(['material', 'bracket', 'mount', 'duty', 'bearing', 'dia'] as FacetName[]).flatMap((name) =>
              [...f[name]].map((v) => (
                <Chip key={`${name}-${v}`} onRemove={() => toggle(name, v)}>{valueLabel(name, v)}</Chip>
              )),
            )}
            {f.minLoad > 0 && <Chip onRemove={() => setF((p) => ({ ...p, minLoad: 0 }))}>≥ {f.minLoad.toLocaleString('en-IN')} kg {f.basis}</Chip>}
            <button type="button" onClick={clearAll} className="px-1 text-[12px] text-fg-3 underline-offset-2 hover:text-fg hover:underline">Clear all</button>
          </div>
        )}

        {results.length === 0 ? (
          <div className="border border-dashed border-line-strong bg-surface p-10 text-center">
            <p className="font-medium">No SKUs match these filters.</p>
            <p className="mt-1 text-sm text-fg-2">Remove a filter, or send us your load, floor and mounting details for a recommendation.</p>
            <div className="mt-4 flex justify-center gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearAll}>Clear filters</button>
              <a href="/contact?subject=recommendation" className="btn btn-primary btn-sm">Ask an engineer</a>
            </div>
          </div>
        ) : view === 'table' ? (
          <SpecTable rows={visible} sort={sort} onSort={sortBy} defaultVariant={variant} />
        ) : (
          <div className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((s) => <SkuCard key={s.id} s={s} defaultVariant={variant} />)}
          </div>
        )}

        {results.length > limit && (
          <div className="mt-4 flex items-center justify-center gap-3">
            <span className="num text-sm text-fg-3">Showing {limit} of {results.length}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLimit(results.length)}>Show all</button>
          </div>
        )}
      </section>
    </div>
  );
}

function Chip({ children, onRemove }: { children: ReactNode; onRemove: () => void }) {
  return (
    <span className="inline-flex h-7 items-center gap-1 border border-line bg-surface pl-2 pr-1 text-[12px]">
      {children}
      <button type="button" onClick={onRemove} className="p-0.5 text-fg-3 hover:text-fg" aria-label="Remove filter">
        <X size={12} aria-hidden />
      </button>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Add-to-quote cluster (used by table rows and cards)
// ---------------------------------------------------------------------------
function AddCluster({ s, defaultVariant, compact = false }: { s: Sku; defaultVariant: BracketVariant; compact?: boolean }) {
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState<BracketVariant>(defaultVariant);
  const [done, setDone] = useState(false);
  useEffect(() => setVariant(defaultVariant), [defaultVariant]);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1400);
    return () => clearTimeout(t);
  }, [done]);
  const add = (e: MouseEvent) => {
    e.stopPropagation();
    addToQuote({
      skuId: s.id,
      modelNo: s.modelNo,
      description: `${s.bracketCategory} · ${materials[s.materialKey]?.short ?? s.wheelMaterial} · Ø${s.diameterMm}×${s.widthMm} · ${s.mountingType}`,
      variant,
      qty: Number.isFinite(qty) ? qty : 1,
    });
    setDone(true);
  };
  return (
    <div className={`flex items-center gap-1.5 ${compact ? '' : 'justify-end'}`} onClick={(e) => e.stopPropagation()}>
      <VariantSelect value={variant} onChange={setVariant} className="w-[7.5rem]" />
      <QtyInput value={qty} onChange={setQty} />
      <button type="button" onClick={add} className={`btn btn-sm min-w-[4.5rem] ${done ? 'btn-secondary text-ok' : 'btn-primary'}`} aria-label={`Add ${s.modelNo} to quote`}>
        {done ? <><Check size={14} aria-hidden /> Added</> : 'Add'}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Engineering spec table
// ---------------------------------------------------------------------------
function SpecTable({ rows, sort, onSort, defaultVariant }: {
  rows: Sku[]; sort: { key: SortKey; dir: 1 | -1 }; onSort: (k: SortKey) => void; defaultVariant: BracketVariant;
}) {
  const Th = ({ k, children, className = '' }: { k?: SortKey; children: ReactNode; className?: string }) => (
    <th
      scope="col"
      className={`sticky top-0 z-10 border-b border-line-strong bg-elevated px-2.5 py-2 text-left font-mono text-[10.5px] font-medium uppercase tracking-wider whitespace-nowrap text-fg-2 ${className}`}
      aria-sort={k && sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
    >
      {k ? (
        <button type="button" onClick={() => onSort(k)} className="inline-flex items-center gap-1 uppercase hover:text-fg">
          {children}
          {sort.key === k && (sort.dir === 1 ? <ArrowUp size={11} aria-hidden /> : <ArrowDown size={11} aria-hidden />)}
        </button>
      ) : children}
    </th>
  );
  return (
    <div className="max-h-[calc(100vh-9rem)] overflow-auto border border-line bg-surface">
      <table className="w-full min-w-[1320px] border-collapse text-[13px]">
        <thead>
          <tr>
            <Th k="modelNo" className="left-0 z-20">Model No</Th>
            <Th>Wheel</Th>
            <Th>Bracket</Th>
            <Th>Mount</Th>
            <Th k="diameterMm" className="text-right">Ø mm</Th>
            <Th className="text-right">W mm</Th>
            <Th>Plate / Stem</Th>
            <Th>Bolt Sp. / Ht.</Th>
            <Th className="text-right">Hole</Th>
            <Th k="totalHeightMm" className="text-right">H mm</Th>
            <Th k="dynamicLoadKg" className="text-right">Dyn kg</Th>
            <Th k="staticLoadKg" className="text-right">Stat kg</Th>
            <Th>Bearing</Th>
            <Th className="text-right">Add to Quote</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const m = materials[s.materialKey];
            const href = `/products/${s.id}`;
            return (
              <tr
                key={s.id}
                className="group cursor-pointer border-b border-line hover:bg-elevated"
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('a,button,input,select')) return;
                  location.href = href;
                }}
              >
                <td className="sticky left-0 z-[1] whitespace-nowrap border-r border-line bg-surface px-2.5 py-1.5 group-hover:bg-elevated">
                  <a href={href} className="sku font-medium text-fg hover:text-accent">{s.modelNo}</a>
                  {s.isPuPrefixed && <span className="sku block text-[10.5px] text-fg-3">ref {s.originalModelNo}</span>}
                </td>
                <td className="whitespace-nowrap px-2.5 py-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border border-line-strong" style={{ background: SWATCH[m.tread] }} aria-hidden />
                    <span className="font-mono text-[12px]">{m.short}</span>
                  </span>
                  <span className="block text-[11px] text-fg-3">{m.hardness}</span>
                </td>
                <td className="whitespace-nowrap px-2.5 py-1.5 text-[12px] leading-tight">
                  {s.bracketCategory}
                  <span className="block text-[11px] text-fg-3">{s.dutyRating}</span>
                </td>
                <td className="px-2.5 py-1.5 text-[12px]">{s.mountingType}</td>
                <td className="num px-2.5 py-1.5 text-right font-mono font-medium">{s.diameterMm}</td>
                <td className="num px-2.5 py-1.5 text-right font-mono">{s.widthMm}</td>
                <td className="num whitespace-nowrap px-2.5 py-1.5 font-mono text-[12px]">{s.mountSize || '—'}</td>
                <td className="num whitespace-nowrap px-2.5 py-1.5 font-mono text-[12px]">{s.boltSpacingOrHeight || '—'}</td>
                <td className="num px-2.5 py-1.5 text-right font-mono text-[12px]">{s.holeSizeMm || '—'}</td>
                <td className="num px-2.5 py-1.5 text-right font-mono">{s.totalHeightMm || '—'}</td>
                <td className="num px-2.5 py-1.5 text-right font-mono">{s.dynamicLoadKg?.toLocaleString('en-IN') ?? '—'}</td>
                <td className="num px-2.5 py-1.5 text-right font-mono font-medium">{s.staticLoadKg?.toLocaleString('en-IN') ?? '—'}</td>
                <td className="min-w-[9rem] px-2.5 py-1.5 text-[12px] leading-tight text-fg-2">{s.wheelBearing || '—'}</td>
                <td className="px-2.5 py-1.5">
                  <AddCluster s={s} defaultVariant={defaultVariant} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Technical grid card
// ---------------------------------------------------------------------------
function SkuCard({ s, defaultVariant }: { s: Sku; defaultVariant: BracketVariant }) {
  const m = materials[s.materialKey];
  return (
    <article className="flex flex-col bg-surface">
      <a href={`/products/${s.id}`} className="block border-b border-line">
        <ProductVisual
          spec={{ mountingType: s.mountingType, isTwin: s.isTwin, tread: m.tread, diameterMm: s.diameterMm, widthMm: s.widthMm, totalHeightMm: s.totalHeightMm || undefined }}
          seriesKey={s.seriesKey}
          modelNo={s.modelNo}
          alt={`${s.modelNo} caster`}
        />
      </a>
      <div className="flex flex-1 flex-col p-4">
        <a href={`/products/${s.id}`} className="sku text-[14px] font-medium hover:text-accent">{s.modelNo}</a>
        <p className="mt-0.5 text-[12px] text-fg-3">{s.bracketCategory} · {s.dutyRating}</p>
        <dl className="mt-3 grid grid-cols-3 border-y border-line text-[12px]">
          <div className="border-r border-line py-1.5 pr-2"><dt className="text-fg-3">Ø × W</dt><dd className="num font-mono">{s.diameterMm}×{s.widthMm}</dd></div>
          <div className="border-r border-line px-2 py-1.5"><dt className="text-fg-3">Dyn kg</dt><dd className="num font-mono">{s.dynamicLoadKg?.toLocaleString('en-IN') ?? '—'}</dd></div>
          <div className="py-1.5 pl-2"><dt className="text-fg-3">Stat kg</dt><dd className="num font-mono">{s.staticLoadKg?.toLocaleString('en-IN') ?? '—'}</dd></div>
        </dl>
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="badge"><span className="inline-block h-2 w-2" style={{ background: SWATCH[m.tread] }} aria-hidden />{m.short} · {m.hardness}</span>
          <span className="badge">{s.mountingType}</span>
          <span className="badge num">H {s.totalHeightMm}</span>
        </div>
        <div className="mt-auto pt-4">
          <AddCluster s={s} defaultVariant={defaultVariant} compact />
        </div>
      </div>
    </article>
  );
}

