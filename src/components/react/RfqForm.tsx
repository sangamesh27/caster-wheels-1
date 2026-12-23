import { useState, type InputHTMLAttributes } from 'react';
import type { QuoteItem } from '@/lib/quote';

export interface BuyerFields { company: string; name: string; email: string; phone: string; city: string; notes: string }
export const emptyBuyer: BuyerFields = { company: '', name: '', email: '', phone: '', city: '', notes: '' };
export type SubmissionType = 'rfq' | 'inquiry' | 'catalogue';
type Errors = Partial<Record<keyof BuyerFields, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s-]{7,17}$/;

/** Same rules as netlify/functions/rfq.mts. */
export function validateBuyer(b: BuyerFields, type: SubmissionType): Errors {
  const e: Errors = {};
  if (b.name.trim().length < 2) e.name = 'Enter your name';
  if (type !== 'inquiry' && b.company.trim().length < 2) e.company = 'Enter your company name';
  if (!PHONE.test(b.phone.trim())) e.phone = 'Enter a valid phone number';
  if (!EMAIL.test(b.email.trim())) e.email = 'Enter a valid email address';
  if (type === 'rfq' && b.city.trim().length < 2) e.city = 'Enter the delivery city and state';
  if (type === 'inquiry' && b.notes.trim().length < 5) e.notes = 'Tell us what you need';
  if (b.notes.length > 2000) e.notes = 'Keep this under 2000 characters';
  return e;
}

/** `rejected` = the server refused the details; otherwise delivery failed. */
export class SubmitError extends Error {
  rejected: boolean;
  constructor(message: string, rejected: boolean) { super(message); this.rejected = rejected; }
}

export async function submitToSales(type: SubmissionType, buyer: BuyerFields, website: string, extra: { subject?: string; items?: QuoteItem[] } = {}): Promise<string> {
  let res: Response;
  try {
    res = await fetch('/api/rfq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type, buyer, website, subject: extra.subject,
        items: (extra.items ?? []).map(({ modelNo, variant, qty, description }) => ({ modelNo, variant, qty, description })),
      }),
    });
  } catch {
    throw new SubmitError('Could not send. Check your connection, or reach us on WhatsApp or phone.', false);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new SubmitError(data.error || 'Could not send. Please reach us on WhatsApp or phone.', res.status === 422);
  return data.ref;
}

export function TextField({ id, label, value, onChange, error, required = true, ...props }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; required?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'id'>) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}{required ? <span className="text-red"> *</span> : <span className="font-normal text-ink-3"> (optional)</span>}</label>
      <input id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-required={required} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error && <p id={`${id}-error`} className="mt-1 text-[13px] text-red">{error}</p>}
    </div>
  );
}

/** Hidden field that only bots fill in. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  );
}

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok'; ref: string } | { kind: 'error'; message: string };

/** Form for /quote (rfq, with items) and /contact (inquiry). */
export default function RfqForm({ type, items = [], buyer, setBuyer, subject, onSent }: {
  type: 'rfq' | 'inquiry';
  items?: QuoteItem[];
  buyer: BuyerFields;
  setBuyer: (b: BuyerFields) => void;
  subject?: string;
  onSent?: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [website, setWebsite] = useState('');
  const isRfq = type === 'rfq';

  const submit = async (ev: { preventDefault(): void }) => {
    ev.preventDefault();
    const e = validateBuyer(buyer, type);
    setErrors(e);
    const first = (['name', 'company', 'phone', 'email', 'city', 'notes'] as const).find((k) => e[k]);
    if (first) { document.getElementById(`f-${first}`)?.focus(); return; }
    if (isRfq && !items.length) { setStatus({ kind: 'error', message: 'Your quote list is empty. Add at least one model first.' }); return; }
    setStatus({ kind: 'sending' });
    try {
      const ref = await submitToSales(type, buyer, website, { subject, items });
      setStatus({ kind: 'ok', ref });
      onSent?.();
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Could not send.' });
    }
  };

  if (status.kind === 'ok') {
    return (
      <div className="rounded border border-ok bg-white p-5" role="status">
        <p className="font-head text-lg font-bold text-ok">{isRfq ? 'Quote request sent' : 'Inquiry sent'}</p>
        <p className="mt-1 text-ink-2">Your reference is <strong className="text-ink">{status.ref}</strong>. Our sales team will contact you.</p>
      </div>
    );
  }

  const bind = (k: keyof BuyerFields) => ({ id: `f-${k}`, value: buyer[k], error: errors[k], onChange: (v: string) => setBuyer({ ...buyer, [k]: v }) });
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Name" autoComplete="name" {...bind('name')} />
        <TextField label="Company Name" autoComplete="organization" required={isRfq} {...bind('company')} />
        <TextField label="Phone Number" type="tel" autoComplete="tel" {...bind('phone')} />
        <TextField label="Email Address" type="email" autoComplete="email" {...bind('email')} />
        {isRfq && <div className="sm:col-span-2"><TextField label="Delivery City / State" autoComplete="address-level2" {...bind('city')} /></div>}
      </div>
      <div>
        <label className="label" htmlFor="f-notes">{isRfq ? 'Notes' : 'Your Requirement'}{isRfq ? <span className="font-normal text-ink-3"> (optional)</span> : <span className="text-red"> *</span>}</label>
        <textarea id="f-notes" rows={isRfq ? 3 : 5} className="field" value={buyer.notes} onChange={(e) => setBuyer({ ...buyer, notes: e.target.value })}
          placeholder="Application, floor type, load per trolley, required date" aria-invalid={!!errors.notes} aria-describedby={errors.notes ? 'f-notes-error' : undefined} />
        {errors.notes && <p id="f-notes-error" className="mt-1 text-[13px] text-red">{errors.notes}</p>}
      </div>
      <Honeypot value={website} onChange={setWebsite} />
      {status.kind === 'error' && <p className="rounded border border-red bg-red-soft px-3 py-2 text-sm" role="alert">{status.message}</p>}
      <button type="submit" className="btn btn-red w-full sm:w-auto" disabled={status.kind === 'sending'}>
        {status.kind === 'sending' ? 'Sending…' : isRfq ? 'Submit Quote Request' : 'Send Inquiry'}
      </button>
    </form>
  );
}
