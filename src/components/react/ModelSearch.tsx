import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { SkuRow } from '@/data/catalog';
import { getCategory } from '@/data/categories';
import { matchesQuery } from '@/lib/skuSearch';

const PAGE = 20;

/** Jump bar on /products: finds any SKU by model number, old reference or size. Supports ?q= links. */
export default function ModelSearch({ rows }: { rows: SkuRow[] }) {
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setQ(new URLSearchParams(location.search).get('q') ?? ''), []);
  useEffect(() => setLimit(PAGE), [q]);
  const active = q.trim().length > 0;
  const hits = useMemo(() => (active ? rows.filter((r) => matchesQuery(r, q)) : []), [rows, q, active]);

  return (
    <div>
      <form role="search" className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (hits.length === 1) location.href = `/products/sku/${hits[0].id}`; }}>
        <div className="relative flex-1">
          <label htmlFor="model-search" className="sr-only">Search all {rows.length} models by Model No or size</label>
          <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" aria-hidden />
          <input id="model-search" type="search" className="field min-h-12! pl-11!" placeholder={`Search all ${rows.length} models by Model No or size`} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" spellCheck={false} />
        </div>
      </form>
      <p className="mt-2 text-sm text-ink-2" role="status">
        {active ? `${hits.length} model${hits.length === 1 ? '' : 's'} found` : 'Try PU/SS304HD, 150mm or 100X50'}
      </p>
      {hits.length > 0 && (
        <div className="mt-3 overflow-x-auto rounded border border-line">
          <table className="data-table min-w-[760px]">
            <thead><tr><th scope="col" className="col-first">Model No</th><th scope="col" className="text-left!">Category</th><th scope="col">Size (mm)</th><th scope="col">Mounting</th><th scope="col">Total Height</th><th scope="col">Static (KG)</th></tr></thead>
            <tbody>
              {hits.slice(0, limit).map((r) => (
                <tr key={r.id}>
                  <td className="col-first"><a className="font-semibold text-navy underline decoration-line-2 underline-offset-3 hover:text-red" href={`/products/sku/${r.id}`}>{r.modelNo}</a></td>
                  <td className="text-cell"><a className="hover:text-red" href={`/products/${r.categorySlug}`}>{getCategory(r.categorySlug)?.title}</a></td>
                  <td>{r.diameterMm} × {r.widthMm}</td>
                  <td>{r.mountingType}</td>
                  <td>{r.totalHeightMm || '—'}</td>
                  <td className="font-semibold">{r.staticLoadKg?.toLocaleString('en-IN') ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {hits.length > limit && <button type="button" className="btn btn-outline btn-sm mt-3" onClick={() => setLimit(hits.length)}>Show all {hits.length} models</button>}
    </div>
  );
}
