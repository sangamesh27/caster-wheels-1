import { useEffect, useRef, useState } from 'react';
import { Download, MessageCircle, X } from 'lucide-react';
import { siteConfig, whatsappLink } from '@/config/siteConfig';
import { emptyBuyer, Honeypot, submitToSales, SubmitError, TextField, validateBuyer, type BuyerFields } from './RfqForm';

type Status = 'idle' | 'sending' | 'done' | 'error';

/**
 * Site-wide catalogue popup. Any link with [data-open-catalogue] opens it; those links point to
 * /contact?subject=catalogue, so they still work before this island loads or without JavaScript.
 */
export default function CatalogueModal({ pdfAvailable }: { pdfAvailable: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [buyer, setBuyer] = useState<BuyerFields>(emptyBuyer);
  const [errors, setErrors] = useState<Partial<Record<keyof BuyerFields, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !(e.target as Element).closest?.('[data-open-catalogue]')) return;
      e.preventDefault();
      document.dispatchEvent(new CustomEvent('close-menus'));
      if (!ref.current?.open) ref.current?.showModal();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const submit = async (ev: { preventDefault(): void }) => {
    ev.preventDefault();
    const e = validateBuyer(buyer, 'catalogue');
    setErrors(e);
    const first = (['name', 'company', 'phone', 'email'] as const).find((k) => e[k]);
    if (first) { document.getElementById(`cat-${first}`)?.focus(); return; }
    setStatus('sending');
    try {
      await submitToSales('catalogue', buyer, website);
      setStatus('done');
    } catch (err) {
      // A delivery problem on our side shouldn't stop the buyer getting the PDF.
      if (pdfAvailable && !(err instanceof SubmitError && err.rejected)) { setStatus('done'); return; }
      setMessage(err instanceof Error ? err.message : 'Could not send.');
      setStatus('error');
    }
  };

  const bind = (k: keyof BuyerFields) => ({ id: `cat-${k}`, value: buyer[k], error: errors[k], onChange: (v: string) => setBuyer({ ...buyer, [k]: v }) });
  return (
    <dialog
      ref={ref}
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
      aria-labelledby="catalogue-title"
      className="m-auto w-[calc(100%-2rem)] max-w-[480px] rounded-md bg-white p-0 shadow-xl backdrop:bg-black/60"
    >
      <div className="on-dark flex items-center justify-between gap-4 bg-red px-5 py-3.5 text-white">
        <h2 id="catalogue-title" className="text-base">Fill the details and Download Catalogue</h2>
        <button type="button" className="shrink-0 rounded p-1 hover:bg-red-dark" onClick={() => ref.current?.close()} aria-label="Close"><X size={22} aria-hidden /></button>
      </div>
      <div className="p-5">
        {status === 'done' ? (
          <div className="py-4 text-center" role="status">
            <p className="font-head text-lg font-bold">Thank you, {buyer.name.trim()}.</p>
            {pdfAvailable ? (
              <>
                <p className="mt-1 text-ink-2">Your catalogue is ready.</p>
                <a href={siteConfig.brochurePdfUrl} download className="btn btn-red mt-5"><Download size={18} aria-hidden /> Download Catalogue (PDF)</a>
              </>
            ) : (
              <>
                <p className="mt-1 text-ink-2">We have your request. Our sales team will send the catalogue to {buyer.email.trim()}.</p>
                <a href={whatsappLink(`Hello ${siteConfig.brandName}, please send me the product catalogue. ${buyer.name.trim()}, ${buyer.company.trim()}`)} target="_blank" rel="noopener" className="btn btn-outline mt-5">
                  <MessageCircle size={18} aria-hidden /> Get it on WhatsApp
                </a>
              </>
            )}
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <TextField label="Name" autoComplete="name" {...bind('name')} />
            <TextField label="Company Name" autoComplete="organization" {...bind('company')} />
            <TextField label="Phone Number" type="tel" autoComplete="tel" {...bind('phone')} />
            <TextField label="Email Address" type="email" autoComplete="email" {...bind('email')} />
            <Honeypot value={website} onChange={setWebsite} />
            {status === 'error' && <p className="rounded border border-red bg-red-soft px-3 py-2 text-sm" role="alert">{message}</p>}
            <button type="submit" className="btn btn-red w-full" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Submit'}</button>
          </form>
        )}
      </div>
    </dialog>
  );
}
