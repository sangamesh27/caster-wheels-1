import { useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { dutyKey, type DutyPhotos } from '@/config/productImages';
import type { SkuRow } from '@/data/catalog';
import type { MountingType } from '@/types/catalog';
import { matchesQuery } from '@/lib/skuSearch';
import AddToQuote from './AddToQuote';

const kg = (n: number | null) => n?.toLocaleString('en-IN') ?? '—';
const DUTY_LABEL: Record<string, string> = { 'Twin Duty (Extra Heavy)': 'Twin Duty' };

function Tabs({ label, options, value, onChange }: { label: string; options: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-[13px] font-semibold text-ink-2" aria-hidden>{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            onClick={() => onChange(v)}
            className={`min-h-10 rounded border px-4 text-sm font-semibold ${value === v ? 'border-red bg-red text-white' : 'border-line-2 bg-white text-ink hover:border-navy'}`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A wheel type card: filters to its models, or links to a made-to-order item. */
export interface WheelType { label: string; note: string; temp: string; src: string; ids?: string[]; href?: string }

/** Category spec table with duty / mounting tabs, quick search and per-row "+ Quote". */
export default function SkuTable({ rows, photos, wheelTypes = [] }: { rows: SkuRow[]; photos?: DutyPhotos; wheelTypes?: WheelType[] }) {
  const [duty, setDuty] = useState('All');
  const [mount, setMount] = useState('All');
  const [wheel, setWheel] = useState('All');
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<SkuRow | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const filters = useRef<HTMLDivElement>(null);

  const duties = useMemo(() => [...new Set(rows.map((r) => r.dutyRating as string))], [rows]);
  const mounts = useMemo(() => ['Plate', 'Pin', 'Stud'].filter((m) => rows.some((r) => r.mountingType === m)), [rows]);
  const stocked = wheelTypes.filter((t) => t.ids);
  const typeOf = useMemo(() => new Map(wheelTypes.flatMap((t) => (t.ids ?? []).map((id) => [id, t] as const))), [wheelTypes]);
  const visible = useMemo(
    () => rows.filter((r) => (duty === 'All' || r.dutyRating === duty) && (mount === 'All' || r.mountingType === mount) && (wheel === 'All' || typeOf.get(r.id)?.label === wheel) && matchesQuery(r, q)),
    [rows, duty, mount, wheel, typeOf, q],
  );
  // Every duty and mounting that has a photo, grouped by duty
  const photoGroups = duties.flatMap((d) => {
    const set = photos?.[dutyKey(d) ?? 'medium'];
    const cards = dutyKey(d) && set ? mounts.flatMap((m) => (set[m as MountingType] ? [{ mount: m, src: set[m as MountingType]! }] : [])) : [];
    return cards.length ? [{ duty: d, label: DUTY_LABEL[d] ?? d, cards }] : [];
  });
  const scrollToFilters = () =>
    filters.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const showType = (d: string, m: string) => { setDuty(d); setMount(m); setQ(''); scrollToFilters(); };
  const showWheel = (label: string) => { setWheel(label); setDuty('All'); setMount('All'); setQ(''); scrollToFilters(); };
  const reset = () => { setDuty('All'); setMount('All'); setWheel('All'); setQ(''); };

  return (
    <div>
      {wheelTypes.length > 0 && (
        <div className="mb-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3" role="group" aria-label="Wheel types">
          {wheelTypes.map((t) => {
            const on = wheel === t.label;
            const cls = `block overflow-hidden rounded-md border bg-white text-center ${on ? 'border-red ring-1 ring-red' : 'border-line hover:border-red'}`;
            const body = (
              <>
                <img src={t.src} alt="" width={1600} height={827} loading="lazy" decoding="async" className="block h-auto w-full" />
                <span className={`block border-t px-2 py-2.5 ${on ? 'border-red bg-red text-white' : 'border-line text-navy'}`}>
                  <span className="block font-head text-[13px] font-bold sm:text-[15px]">{t.label}</span>
                  <span className={`block text-[13px] ${on ? 'text-white' : 'text-ink-2'}`}>{t.temp}, {t.note}</span>
                </span>
              </>
            );
            return t.href
              ? <a key={t.label} href={t.href} className={cls}>{body}</a>
              : <button key={t.label} type="button" aria-pressed={on} onClick={() => showWheel(t.label)} className={cls}>{body}</button>;
          })}
        </div>
      )}
      {photoGroups.length > 0 && (
        <div className="mb-10 space-y-7">
          {photoGroups.map((g) => (
            <div key={g.duty} role="group" aria-label={g.label}>
              <h3 className="mb-3 text-lg text-navy">{g.label}</h3>
              <div className="grid grid-cols-3 gap-2 sm:gap-5">
                {g.cards.map((c) => {
                  const on = duty === g.duty && mount === c.mount;
                  return (
                    <button key={c.mount} type="button" aria-pressed={on} aria-label={`Show ${g.label} ${c.mount} Type models`} onClick={() => showType(g.duty, c.mount)}
                      className={`overflow-hidden rounded-md border bg-white text-center ${on ? 'border-red ring-1 ring-red' : 'border-line hover:border-red'}`}>
                      <img src={c.src} alt="" width={1600} height={827} loading="lazy" decoding="async" className="block h-auto w-full" />
                      <span className={`block border-t px-1 py-2 font-head text-[13px] font-bold sm:py-2.5 sm:text-[15px] ${on ? 'border-red bg-red text-white' : 'border-line text-navy'}`}>{c.mount} Type</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
      <div ref={filters} className="mb-4 flex scroll-mt-20 flex-wrap items-end gap-x-8 gap-y-4">
        {stocked.length > 1 && <Tabs label="Wheel Type" value={wheel} onChange={setWheel} options={[['All', 'All'], ...stocked.map((t): [string, string] => [t.label, t.label])]} />}
        {duties.length > 1 && <Tabs label="Duty Rating" value={duty} onChange={setDuty} options={[['All', 'All'], ...duties.map((d): [string, string] => [d, DUTY_LABEL[d] ?? d])]} />}
        {mounts.length > 1 && <Tabs label="Mounting Type" value={mount} onChange={setMount} options={[['All', 'All'], ...mounts.map((m): [string, string] => [m, `${m} Type`])]} />}
        <div className="w-full sm:w-64 lg:ml-auto">
          <label htmlFor="table-search" className="mb-1.5 block text-[13px] font-semibold text-ink-2">Search model or diameter</label>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" aria-hidden />
            <input id="table-search" type="search" className="field min-h-10! pl-9!" placeholder="100mm or 100X50" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" spellCheck={false} />
          </div>
        </div>
      </div>

      <p className="mb-2 text-sm text-ink-2" role="status">Showing {visible.length} of {rows.length} models{mounts.length === 1 ? `, all ${mounts[0].toLowerCase()} type` : ''}</p>

      {visible.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="font-semibold">No models match this selection.</p>
          <button type="button" className="btn btn-outline btn-sm mt-3" onClick={reset}>Show all models</button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded border border-line" tabIndex={0} role="region" aria-label="Specification table">
          <table className={`data-table min-w-[1080px] ${stocked.length ? 'lg:[&_td]:px-2 lg:[&_th]:px-2' : ''}`}>
            <thead>
              <tr>
                <th scope="col" className="col-first">Model No</th>
                {stocked.length > 0 && <><th scope="col">Wheel</th><th scope="col">Max Temp</th></>}
                <th scope="col">Dia (mm)</th>
                <th scope="col">Width (mm)</th>
                <th scope="col">Plate / Pin / Stud Size</th>
                <th scope="col">Bolt Spacing / Height</th>
                <th scope="col">Hole Size</th>
                <th scope="col">Total Height</th>
                <th scope="col">Dynamic (KG)</th>
                <th scope="col">Static (KG)</th>
                <th scope="col">Bearing</th>
                <th scope="col" className="col-action">Quote</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td className="col-first"><a href={`/products/sku/${r.id}`} className="font-semibold text-navy underline decoration-line-2 underline-offset-3 hover:text-red hover:decoration-red">{r.modelNo}</a></td>
                  {stocked.length > 0 && <><td>{typeOf.get(r.id)?.label}</td><td className="whitespace-nowrap">{typeOf.get(r.id)?.temp.replace('Up to ', '')}</td></>}
                  <td>{r.diameterMm}</td>
                  <td>{r.widthMm}</td>
                  <td>{r.mountSize || '—'}</td>
                  <td>{r.boltSpacingOrHeight || '—'}</td>
                  <td>{r.holeSizeMm || '—'}</td>
                  <td>{r.totalHeightMm || '—'}</td>
                  <td>{kg(r.dynamicLoadKg)}</td>
                  <td className="font-semibold">{kg(r.staticLoadKg)}</td>
                  <td>{r.wheelBearing || '—'}</td>
                  <td className="col-action">
                    <button type="button" className="rounded bg-red px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-white hover:bg-red-dark" aria-label={`Add ${r.modelNo} to quote list`}
                      onClick={() => { setPicked(r); dialog.current?.showModal(); }}>
                      + Quote
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <dialog
        ref={dialog}
        onClose={() => setPicked(null)}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        aria-labelledby="add-title"
        className="m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-md bg-white p-0 shadow-xl backdrop:bg-black/50"
      >
        {picked && (
          <>
            <div className="on-dark flex items-start justify-between gap-4 bg-navy px-5 py-3.5 text-white">
              <div>
                <h2 id="add-title" className="text-base break-words">{picked.modelNo}</h2>
                <p className="text-[13px] text-slate-300">{picked.description}</p>
              </div>
              <button type="button" className="shrink-0 rounded p-1 hover:bg-white/10" onClick={() => dialog.current?.close()} aria-label="Close"><X size={20} aria-hidden /></button>
            </div>
            <div className="p-5">
              <AddToQuote key={picked.id} skuId={picked.id} modelNo={picked.modelNo} description={picked.description} onAdded={() => setTimeout(() => dialog.current?.close(), 700)} />
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
