import { useState } from 'react';
import { Download, MessageCircle, Trash2 } from 'lucide-react';
import { whatsappLink } from '@/config/siteConfig';
import { clearQuote, downloadCsv, quoteToWhatsAppText, removeItem, setQty, setVariant, totalUnits, useQuote } from '@/lib/quote';
import { QtyInput, VariantSelect } from './controls';
import RfqForm, { emptyBuyer, type BuyerFields } from './RfqForm';

export default function QuotePage() {
  const items = useQuote();
  const [buyer, setBuyer] = useState<BuyerFields>(emptyBuyer);
  const [sent, setSent] = useState(false);

  const wa = whatsappLink(
    quoteToWhatsAppText(items, { company: buyer.company, name: buyer.name, city: buyer.city, notes: buyer.notes }),
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      <section aria-labelledby="bom-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="eyebrow">Step 1</p>
            <h2 id="bom-title" className="text-xl">Bill of materials</h2>
          </div>
          {items.length > 0 && (
            <div className="flex gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadCsv(items)}>
                <Download size={14} aria-hidden /> Export CSV
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { if (confirm('Remove all items?')) clearQuote(); }}>
                Clear
              </button>
            </div>
          )}
        </div>
        {items.length === 0 ? (
          <div className="border border-dashed border-line-strong bg-surface p-10 text-center">
            <p className="font-medium">{sent ? 'RFQ sent. Your cart has been cleared.' : 'Your quote cart is empty.'}</p>
            <p className="mt-1 text-sm text-fg-2">Use the Spec Finder to add SKUs with a bracket configuration and quantity.</p>
            <a href="/products" className="btn btn-primary btn-sm mt-4">Open Spec Finder</a>
          </div>
        ) : (
          <div className="overflow-x-auto border border-line bg-surface">
            <table className="w-full min-w-[640px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-line-strong bg-elevated text-left font-mono text-[10.5px] uppercase tracking-wider text-fg-2">
                  <th className="w-10 px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">Model No</th>
                  <th className="px-3 py-2 font-medium">Configuration</th>
                  <th className="px-3 py-2 text-right font-medium">Qty (pcs)</th>
                  <th className="w-10 px-3 py-2"><span className="sr-only">Remove</span></th>
                </tr>
              </thead>
              <tbody>
                {items.map((i, n) => (
                  <tr key={i.key} className="border-b border-line">
                    <td className="num px-3 py-2 font-mono text-fg-3">{n + 1}</td>
                    <td className="px-3 py-2">
                      {i.skuId ? (
                        <a href={`/products/${i.skuId}`} className="sku font-medium hover:text-accent">{i.modelNo}</a>
                      ) : (
                        <span className="sku font-medium">{i.modelNo}</span>
                      )}
                      <span className="block text-[11px] text-fg-3">{i.description}</span>
                    </td>
                    <td className="px-3 py-2">
                      {i.variant ? <VariantSelect value={i.variant} onChange={(v) => setVariant(i.key, v)} size="md" className="field-sm w-48" /> : <span className="text-fg-3">—</span>}
                    </td>
                    <td className="px-3 py-2 text-right"><QtyInput value={i.qty} onChange={(q) => Number.isFinite(q) && setQty(i.key, q)} className="w-20!" /></td>
                    <td className="px-3 py-2">
                      <button type="button" className="btn btn-ghost btn-xs" onClick={() => removeItem(i.key)} aria-label={`Remove ${i.modelNo}`}>
                        <Trash2 size={14} aria-hidden />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-elevated">
                  <td colSpan={3} className="px-3 py-2 text-right text-fg-2">{items.length} line{items.length === 1 ? '' : 's'} · total</td>
                  <td className="num px-3 py-2 text-right font-mono font-semibold">{totalUnits(items).toLocaleString('en-IN')}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="rfq-title" className="lg:sticky lg:top-24 lg:self-start">
        <div className="border border-line bg-surface p-5">
          <p className="eyebrow">Step 2</p>
          <h2 id="rfq-title" className="mb-4 text-xl">Your details</h2>
          <RfqForm kind="rfq" items={items} buyer={buyer} setBuyer={setBuyer} onSent={() => { setSent(true); clearQuote(); }} />
          {items.length > 0 && (
            <div className="mt-5 border-t border-line pt-5">
              <p className="mb-2 text-sm text-fg-2">Prefer WhatsApp? Send the full list to our sales desk in one tap.</p>
              <a href={wa} target="_blank" rel="noopener" className="btn btn-secondary w-full">
                <MessageCircle size={16} aria-hidden /> Send Quote via WhatsApp
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
