import { ClipboardList } from 'lucide-react';
import { $drawerOpen, useQuote } from '@/lib/quote';

export default function QuoteButton() {
  const n = useQuote().length;
  return (
    <button type="button" onClick={() => $drawerOpen.set(true)} className="btn btn-red btn-sm whitespace-nowrap" aria-label={`Quote list, ${n} item${n === 1 ? '' : 's'}`}>
      <ClipboardList size={16} aria-hidden />
      Quote List (<span className="num -mx-2">{n}</span>)
    </button>
  );
}
