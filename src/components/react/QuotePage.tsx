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

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      <section aria-labelledby="list-title">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="list-title" className="text-xl text-navy">Selected Models</h2>
          {items.length > 0 && (
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => downloadCsv(items)}><Download size={15} aria-hidden /> Export CSV</button>
              <button type="button" className="btn btn-sm text-ink-2 hover:text-red" onClick={() => { if (confirm('Remove all items from the quote list?')) clearQuote(); }}>Clear list</button>
            </div>
          )}
        </div>
        {items.length === 0 ? (
          <div className="card bg-soft p-10 text-center">
            <p className="font-semibold">{sent ? 'Your request has been sent and the list is cleared.' : 'Your quote list is empty.'}</p>
            <p className="mt-1 text-ink-2">Open a product category and use “+ Quote” next to the models you need.</p>
            <a href="/products" className="btn btn-red mt-5">View All Products</a>
          </div>
        ) : (
          <div className="overflow-x-auto rounded border border-line">
            <table className="data-table min-w-[640px]">
              <thead>
                <tr><th scope="col" className="w-12">No.</th><th scope="col" className="col-first">Model No</th><th scope="col">Configuration</th><th scope="col">Qty (pcs)</th><th scope="col" className="w-12"><span className="sr-only">Remove</span></th></tr>
              </thead>
              <tbody>
                {items.map((i, n) => (
                  <tr key={i.key}>
                    <td>{n + 1}</td>
                    <td className="text-cell">
                      {i.skuId ? <a href={`/products/sku/${i.skuId}`} className="font-semibold text-navy hover:text-red">{i.modelNo}</a> : <span className="font-semibold">{i.modelNo}</span>}
                      <span className="block text-[13px] text-ink-2">{i.description}</span>
                    </td>
                    <td>{i.variant ? <VariantSelect label={`Configuration for ${i.modelNo}`} value={i.variant} onChange={(v) => setVariant(i.key, v)} className="min-w-44" /> : '—'}</td>
                    <td><QtyInput label={`Quantity for ${i.modelNo}`} value={i.qty} onChange={(q) => Number.isFinite(q) && setQty(i.key, q)} className="field-sm mx-auto w-24!" /></td>
                    <td><button type="button" className="rounded p-1.5 text-ink-3 hover:text-red" onClick={() => removeItem(i.key)} aria-label={`Remove ${i.modelNo}`}><Trash2 size={16} aria-hidden /></button></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={3} className="text-right!">Total quantity</td><td className="font-semibold">{totalUnits(items).toLocaleString('en-IN')}</td><td /></tr></tfoot>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="details-title" className="card self-start p-5 sm:p-6">
        <h2 id="details-title" className="mb-4 text-xl text-navy">Your Details</h2>
        <RfqForm type="rfq" items={items} buyer={buyer} setBuyer={setBuyer} onSent={() => { setSent(true); clearQuote(); }} />
        {items.length > 0 && (
          <div className="mt-5 border-t border-line pt-5">
            <a href={whatsappLink(quoteToWhatsAppText(items, buyer))} target="_blank" rel="noopener" className="btn btn-outline w-full">
              <MessageCircle size={16} aria-hidden /> Send List on WhatsApp
            </a>
          </div>
        )}
      </section>
    </div>
  );
}
