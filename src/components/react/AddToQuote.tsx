import { useEffect, useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import { whatsappLink, type BracketVariant } from '@/config/siteConfig';
import { $drawerOpen, addToQuote } from '@/lib/quote';
import { QtyInput, VARIANTS } from './controls';

interface Props {
  skuId: string | null;
  modelNo: string;
  description: string;
  /** Specialty items have no bracket configuration. */
  withVariant?: boolean;
}

/** Bracket configuration + quantity + add, for SKU detail pages and specialty products. */
export default function AddToQuote({ skuId, modelNo, description, withVariant = true }: Props) {
  const [variant, setVariant] = useState<BracketVariant>('Swivel');
  const [qty, setQty] = useState(10);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 2500);
    return () => clearTimeout(t);
  }, [done]);

  const waText = `Hello, I'd like a quote for:\n${modelNo}${withVariant ? ` | ${variant}` : ''} | Qty ${qty}\n\nPlease share price and lead time.`;

  return (
    <div className="space-y-4">
      {withVariant && (
        <fieldset>
          <legend className="label">Bracket configuration</legend>
          <div className="grid grid-cols-3 border border-line-strong">
            {VARIANTS.map((v, i) => (
              <button
                key={v}
                type="button"
                aria-pressed={variant === v}
                onClick={() => setVariant(v)}
                className={`min-h-11 px-2 py-2 text-[13px] leading-tight ${i ? 'border-l border-line-strong' : ''} ${
                  variant === v ? 'bg-inverse font-medium text-fg-inverse' : 'bg-surface text-fg-2 hover:text-fg'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex items-end gap-2">
        <div>
          <label className="label" htmlFor={`qty-${modelNo}`}>Quantity (pcs)</label>
          <QtyInput id={`qty-${modelNo}`} value={qty} onChange={setQty} size="md" label="Quantity" />
        </div>
        <button
          type="button"
          className={`btn flex-1 ${done ? 'btn-secondary text-ok' : 'btn-primary'}`}
          onClick={() => {
            addToQuote({ skuId, modelNo, description, variant: withVariant ? variant : null, qty: Number.isFinite(qty) ? qty : 1 });
            setDone(true);
          }}
        >
          {done ? <><Check size={16} aria-hidden /> Added to quote</> : 'Add to Quote'}
        </button>
      </div>
      {done && (
        <button type="button" className="text-sm text-link underline underline-offset-2" onClick={() => $drawerOpen.set(true)}>
          View quote cart
        </button>
      )}
      <a href={whatsappLink(waText)} target="_blank" rel="noopener" className="btn btn-secondary w-full">
        <MessageCircle size={16} aria-hidden /> WhatsApp inquiry for this SKU
      </a>
    </div>
  );
}
