import { useEffect, useId, useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import { whatsappLink, type BracketVariant } from '@/config/siteConfig';
import { $drawerOpen, addToQuote } from '@/lib/quote';
import { QtyInput, VariantPicker } from './controls';

interface Props {
  skuId: string | null;
  modelNo: string;
  description: string;
  /** Made-to-order items have no bracket configuration. */
  withVariant?: boolean;
  onAdded?: () => void;
}

/** Bracket configuration + quantity + add. Used on SKU pages, made-to-order cards and the spec table popup. */
export default function AddToQuote({ skuId, modelNo, description, withVariant = true, onAdded }: Props) {
  const id = useId();
  const [variant, setVariant] = useState<BracketVariant>('Swivel');
  const [qty, setQty] = useState(10);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 3000);
    return () => clearTimeout(t);
  }, [done]);

  const waText = `Hello, I'd like a quote for:\n${modelNo}${withVariant ? ` | ${variant}` : ` (${description})`} | Qty ${qty || 1}\n\nPlease share price and lead time.`;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        addToQuote({ skuId, modelNo, description, variant: withVariant ? variant : null, qty: qty || 1 });
        setDone(true);
        onAdded?.();
      }}
    >
      {withVariant && <VariantPicker value={variant} onChange={setVariant} name={`variant-${id}`} />}
      <div className="flex items-end gap-3">
        <div className="w-28">
          <label className="label" htmlFor={`qty-${id}`}>Quantity (pcs)</label>
          <QtyInput id={`qty-${id}`} value={qty} onChange={setQty} />
        </div>
        <button type="submit" className="btn btn-red flex-1">
          {done ? <><Check size={16} aria-hidden /> Added</> : 'Add to Quote List'}
        </button>
      </div>
      <p className="sr-only" role="status">{done ? `${modelNo} added to quote list` : ''}</p>
      {done && !onAdded && (
        <button type="button" className="link text-sm" onClick={() => $drawerOpen.set(true)}>View quote list</button>
      )}
      <a href={whatsappLink(waText)} target="_blank" rel="noopener" className="btn btn-outline w-full">
        <MessageCircle size={16} aria-hidden /> WhatsApp Inquiry
      </a>
    </form>
  );
}
