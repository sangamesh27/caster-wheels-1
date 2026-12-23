import { useEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { MessageCircle, Trash2, X } from 'lucide-react';
import { whatsappLink } from '@/config/siteConfig';
import { $drawerOpen, clearQuote, quoteToWhatsAppText, removeItem, setQty, setVariant, totalUnits, useQuote } from '@/lib/quote';
import { QtyInput, VariantSelect } from './controls';

/** Slide-over quote list. A native modal dialog, so focus trapping and Esc come from the browser. */
export default function QuoteDrawer() {
  const open = useStore($drawerOpen);
  const items = useQuote();
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => $drawerOpen.set(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      aria-labelledby="quote-drawer-title"
      className="drawer m-0 ml-auto h-dvh max-h-none w-full max-w-[440px] bg-white p-0 backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <div className="on-dark flex items-center justify-between bg-navy px-5 py-4 text-white">
          <h2 id="quote-drawer-title" className="text-lg">Quote List ({items.length})</h2>
          <button type="button" className="rounded p-1.5 hover:bg-white/10" onClick={close} aria-label="Close quote list"><X size={20} aria-hidden /></button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-semibold">Your quote list is empty</p>
            <p className="mt-2 text-sm text-ink-2">Use the “+ Quote” button next to any model to collect the sizes you need, then send them as one inquiry.</p>
            <a href="/products" className="btn btn-red mt-5">View Products</a>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto">
              {items.map((i) => (
                <li key={i.key} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {i.skuId ? (
                        <a href={`/products/sku/${i.skuId}`} className="block font-semibold break-words hover:text-red">{i.modelNo}</a>
                      ) : (
                        <span className="block font-semibold break-words">{i.modelNo}</span>
                      )}
                      <p className="mt-0.5 text-[13px] text-ink-2">{i.description}</p>
                    </div>
                    <button type="button" className="shrink-0 rounded p-1.5 text-ink-3 hover:bg-soft hover:text-red" onClick={() => removeItem(i.key)} aria-label={`Remove ${i.modelNo}`}>
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    {i.variant && <VariantSelect label={`Configuration for ${i.modelNo}`} value={i.variant} onChange={(v) => setVariant(i.key, v)} className="flex-1" />}
                    <QtyInput label={`Quantity for ${i.modelNo}`} value={i.qty} onChange={(n) => Number.isFinite(n) && setQty(i.key, n)} className="field-sm w-20!" />
                    <span className="text-[13px] text-ink-2">pcs</span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-2.5 border-t border-line bg-soft px-5 py-4">
              <p className="flex justify-between text-sm">
                <span>{items.length} model{items.length === 1 ? '' : 's'}</span>
                <span className="num font-semibold">{totalUnits(items).toLocaleString('en-IN')} pcs</span>
              </p>
              <a href="/quote" className="btn btn-red w-full">Request a Quote</a>
              <a href={whatsappLink(quoteToWhatsAppText(items))} target="_blank" rel="noopener" className="btn btn-outline w-full">
                <MessageCircle size={16} aria-hidden /> Send List on WhatsApp
              </a>
              <button type="button" className="w-full pt-1 text-center text-[13px] text-ink-2 underline underline-offset-2 hover:text-red" onClick={() => { if (confirm('Remove all items from the quote list?')) clearQuote(); }}>
                Clear list
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
