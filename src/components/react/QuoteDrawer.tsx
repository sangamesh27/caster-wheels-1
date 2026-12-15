import { useEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { Download, MessageCircle, Trash2, X } from 'lucide-react';
import { whatsappLink } from '@/config/siteConfig';
import {
  $drawerOpen, clearQuote, downloadCsv, quoteToWhatsAppText, removeItem, setQty, setVariant, totalUnits, useQuote,
} from '@/lib/quote';
import { QtyInput, VariantSelect } from './controls';

export default function QuoteDrawer() {
  const open = useStore($drawerOpen);
  const items = useQuote();
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') $drawerOpen.set(false);
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      lastFocus.current?.focus?.();
    };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={() => $drawerOpen.set(false)}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-drawer-title"
        tabIndex={-1}
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-line bg-surface shadow-2xl outline-none transition-transform duration-200 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="eyebrow">Request for Quotation</p>
            <h2 id="quote-drawer-title" className="text-lg">Quote Cart</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => $drawerOpen.set(false)} aria-label="Close quote cart">
            <X size={18} aria-hidden />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-3 px-5">
            <p className="text-fg-2">No items yet.</p>
            <p className="text-sm text-fg-3">Add SKUs from the Spec Finder with a bracket configuration and quantity. Your list is saved in this browser.</p>
            <a href="/products" className="btn btn-primary btn-sm mt-2">Open Spec Finder</a>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto">
              {items.map((i) => (
                <li key={i.key} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {i.skuId ? (
                        <a href={`/products/${i.skuId}`} className="sku block truncate text-[13px] font-medium hover:text-accent">{i.modelNo}</a>
                      ) : (
                        <span className="sku block truncate text-[13px] font-medium">{i.modelNo}</span>
                      )}
                      <p className="mt-0.5 truncate text-xs text-fg-3">{i.description}</p>
                    </div>
                    <button type="button" className="btn btn-ghost btn-xs shrink-0" onClick={() => removeItem(i.key)} aria-label={`Remove ${i.modelNo}`}>
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {i.variant ? (
                      <VariantSelect value={i.variant} onChange={(v) => setVariant(i.key, v)} className="flex-1" />
                    ) : (
                      <span className="flex-1 text-xs text-fg-3">Specialty item</span>
                    )}
                    <QtyInput value={i.qty} onChange={(n) => Number.isFinite(n) && setQty(i.key, n)} />
                    <span className="text-xs text-fg-3">pcs</span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-line bg-elevated px-5 py-4">
              <div className="flex justify-between text-sm">
                <span className="text-fg-2">{items.length} line{items.length === 1 ? '' : 's'}</span>
                <span className="num font-medium">{totalUnits(items).toLocaleString('en-IN')} pcs</span>
              </div>
              <a href="/quote" className="btn btn-primary w-full">Review &amp; Submit RFQ</a>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={whatsappLink(quoteToWhatsAppText(items))}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-secondary btn-sm"
                >
                  <MessageCircle size={14} aria-hidden /> WhatsApp
                </a>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadCsv(items)}>
                  <Download size={14} aria-hidden /> Export CSV
                </button>
              </div>
              <button
                type="button"
                className="w-full text-center text-xs text-fg-3 underline-offset-2 hover:text-fg hover:underline"
                onClick={() => { if (confirm('Remove all items from the quote cart?')) clearQuote(); }}
              >
                Clear cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
