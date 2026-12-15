import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { ClipboardList } from 'lucide-react';
import { $drawerOpen, $lastAdded, totalUnits, useQuote } from '@/lib/quote';

export default function QuoteCartButton() {
  const items = useQuote();
  const last = useStore($lastAdded);
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (!last) return;
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 700);
    return () => clearTimeout(t);
  }, [last?.at]);
  const lines = items.length;
  return (
    <button
      type="button"
      onClick={() => $drawerOpen.set(true)}
      className={`btn btn-secondary btn-sm relative gap-2 ${pulse ? 'border-accent!' : ''}`}
      aria-label={`Quote cart, ${lines} line${lines === 1 ? '' : 's'}`}
      title={lines ? `${lines} lines · ${totalUnits(items)} pcs` : 'Quote cart is empty'}
    >
      <ClipboardList size={16} strokeWidth={1.75} aria-hidden />
      <span className="hidden sm:inline">Quote</span>
      <span
        className={`num inline-flex h-5 min-w-5 items-center justify-center rounded-xs px-1 font-mono text-[11px] transition-colors ${
          lines ? 'bg-accent text-accent-fg' : 'bg-elevated text-fg-3'
        }`}
      >
        {lines}
      </span>
    </button>
  );
}
