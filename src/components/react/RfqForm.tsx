import { useState, type InputHTMLAttributes } from 'react';
import type { QuoteItem } from '@/lib/quote';

export interface BuyerFields {
  company: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  notes: string;
}
export const emptyBuyer: BuyerFields = { company: '', name: '', email: '', phone: '', city: '', notes: '' };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s-]{7,17}$/;

export function validateBuyer(b: BuyerFields, opts: { requireCompany: boolean; requireCity: boolean }) {
  const e: Partial<Record<keyof BuyerFields, string>> = {};
  if (opts.requireCompany && b.company.trim().length < 2) e.company = 'Enter your company name';
  if (b.name.trim().length < 2) e.name = 'Enter a contact name';
  if (!EMAIL.test(b.email.trim())) e.email = 'Enter a valid email address';
  if (!PHONE.test(b.phone.trim())) e.phone = 'Enter a phone / WhatsApp number with country code';
  if (opts.requireCity && b.city.trim().length < 2) e.city = 'Enter the delivery city and state';
  if (b.notes.length > 2000) e.notes = 'Keep notes under 2000 characters';
  return e;
}

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok'; ref: string } | { kind: 'error'; message: string };

/** Shared form for /quote (kind=rfq, with items) and /contact (kind=inquiry). */
export default function RfqForm({
  kind,
  items = [],
  buyer,
  setBuyer,
  subject,
  onSent,
}: {
  kind: 'rfq' | 'inquiry';
  items?: QuoteItem[];
  buyer: BuyerFields;
  setBuyer: (b: BuyerFields) => void;
  subject?: string;
  onSent?: () => void;
}) {
  const [errors, setErrors] = useState<Partial<Record<keyof BuyerFields, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [website, setWebsite] = useState(''); // honeypot
  const isRfq = kind === 'rfq';

  const submit = async (ev: { preventDefault(): void }) => {
    ev.preventDefault();
    const e = validateBuyer(buyer, { requireCompany: isRfq, requireCity: isRfq });
    if (!isRfq && buyer.notes.trim().length < 5) e.notes = 'Tell us what you need';
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    if (isRfq && !items.length) {
      setStatus({ kind: 'error', message: 'Your quote cart is empty. Add SKUs from the Spec Finder first.' });
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          subject,
          buyer,
          website,
          items: items.map(({ modelNo, variant, qty, description }) => ({ modelNo, variant, qty, description })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || `Server returned ${res.status}`);
      setStatus({ kind: 'ok', ref: data.ref });
      onSent?.();
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Could not send. Please try WhatsApp or email.' });
    }
  };

  if (status.kind === 'ok') {
    return (
      <div className="border border-ok/40 bg-surface p-6">
        <p className="eyebrow text-ok!">Received</p>
        <p className="mt-1 text-lg font-semibold">{isRfq ? 'RFQ submitted' : 'Message sent'}</p>
        <p className="mt-2 text-sm text-fg-2">
          Reference <span className="sku font-medium text-fg">{status.ref}</span>. Our sales team replies within one working day
          {isRfq ? ' with pricing, lead time and freight.' : '.'}
        </p>
      </div>
    );
  }

  const field = (k: keyof BuyerFields, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}, required = true) => (
    <div>
      <label className="label" htmlFor={`f-${k}`}>{label}{required && <span className="text-accent"> *</span>}</label>
      <input
        id={`f-${k}`}
        className="field"
        value={buyer[k]}
        onChange={(e) => setBuyer({ ...buyer, [k]: e.target.value })}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `e-${k}` : undefined}
        {...props}
      />
      {errors[k] && <p id={`e-${k}`} className="mt-1 text-xs text-accent">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {field('company', 'Company name', { autoComplete: 'organization' }, isRfq)}
        {field('name', 'Contact person', { autoComplete: 'name' })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {field('phone', 'Phone / WhatsApp', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '+91 98xxx xxxxx' })}
        {isRfq && <div className="sm:col-span-2">{field('city', 'Delivery city / state', { autoComplete: 'address-level2' })}</div>}
      </div>
      <div>
        <label className="label" htmlFor="f-notes">{isRfq ? 'Notes (application, floor type, delivery date)' : 'Your requirement'}{!isRfq && <span className="text-accent"> *</span>}</label>
        <textarea
          id="f-notes"
          rows={4}
          className="field"
          value={buyer.notes}
          onChange={(e) => setBuyer({ ...buyer, notes: e.target.value })}
          aria-invalid={!!errors.notes}
        />
        {errors.notes && <p className="mt-1 text-xs text-accent">{errors.notes}</p>}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>
      {status.kind === 'error' && <p className="border border-accent/40 bg-accent-soft px-3 py-2 text-sm" role="alert">{status.message}</p>}
      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status.kind === 'sending'}>
        {status.kind === 'sending' ? 'Sending…' : isRfq ? `Submit RFQ (${items.length} line${items.length === 1 ? '' : 's'})` : 'Send inquiry'}
      </button>
    </form>
  );
}
