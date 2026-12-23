/**
 * POST /api/rfq — quote requests (/quote), general inquiries (/contact)
 * and catalogue downloads (site-wide popup), told apart by `type`.
 *
 * A plain Netlify Function (the Astro site itself is fully static). Netlify bundles
 * it and serves it at /api/rfq via `config.path` below. Run locally with `npx netlify dev`.
 *
 * Delivery, in order of preference (see .env.example):
 *   1. RESEND_API_KEY            -> email via Resend HTTP API
 *   2. SMTP_HOST (+ nodemailer)  -> email via SMTP; nodemailer is loaded only if installed
 *   3. RFQ_WEBHOOK_URL           -> JSON POST to Zapier / Make / n8n / Apps Script
 *   none                         -> mock mode: logged to the server console, still returns ok
 * Any configured channel that fails returns 502 so the buyer is told to use WhatsApp/email.
 */
import { siteConfig } from '../../src/config/siteConfig.ts';

export const config = { path: '/api/rfq' };

const env = (k: string) => process.env[k] || '';

interface Item { modelNo: string; variant: string | null; qty: number; description: string }
type SubmissionType = 'rfq' | 'inquiry' | 'catalogue';
const REF_PREFIX: Record<SubmissionType, string> = { rfq: 'RFQ', inquiry: 'INQ', catalogue: 'CAT' };
const typeOf = (v: unknown): SubmissionType => (v === 'inquiry' || v === 'catalogue' ? v : 'rfq');

interface Payload {
  type: SubmissionType;
  subject?: string;
  buyer: { company: string; name: string; email: string; phone: string; city: string; notes: string };
  items: Item[];
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s-]{7,17}$/;
const clip = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

function parse(body: any): { data?: Payload; error?: string } {
  if (!body || typeof body !== 'object') return { error: 'Invalid request' };
  const type = typeOf(body.type);
  const b = body.buyer ?? {};
  const buyer = {
    company: clip(b.company, 120),
    name: clip(b.name, 80),
    email: clip(b.email, 120),
    phone: clip(b.phone, 20),
    city: clip(b.city, 120),
    notes: clip(b.notes, 2000),
  };
  if (buyer.name.length < 2) return { error: 'Contact name is required' };
  if (!EMAIL.test(buyer.email)) return { error: 'A valid email is required' };
  if (!PHONE.test(buyer.phone)) return { error: 'A valid phone number is required' };
  const rawItems: unknown[] = Array.isArray(body.items) ? body.items.slice(0, 300) : [];
  const items: Item[] = rawItems
    .map((i: any) => ({
      modelNo: clip(i?.modelNo, 60),
      variant: i?.variant ? clip(i.variant, 40) : null,
      qty: Math.min(100000, Math.max(1, Math.round(Number(i?.qty) || 1))),
      description: clip(i?.description, 200),
    }))
    .filter((i) => i.modelNo);
  if (type !== 'inquiry' && buyer.company.length < 2) return { error: 'Company name is required' };
  if (type === 'rfq') {
    if (buyer.city.length < 2) return { error: 'Delivery city is required' };
    if (!items.length) return { error: 'The quote cart is empty' };
  } else if (type === 'inquiry' && buyer.notes.length < 5) {
    return { error: 'Please describe your requirement' };
  }
  return { data: { type, subject: type === 'catalogue' ? 'Catalogue download' : clip(body.subject, 40) || undefined, buyer, items: type === 'rfq' ? items : [] } };
}

function render(p: Payload, ref: string) {
  const title = p.type === 'rfq' ? `${ref} — ${p.buyer.company} (${p.items.length} lines)` : `${ref} — ${p.buyer.name}${p.buyer.company ? `, ${p.buyer.company}` : ''}`;
  const rows: [string, string][] = [
    ['Company', p.buyer.company], ['Contact', p.buyer.name], ['Email', p.buyer.email], ['Phone / WhatsApp', p.buyer.phone],
    ['Delivery', p.buyer.city], ['Topic', p.subject ?? ''], ['Notes', p.buyer.notes],
  ];
  const filled = rows.filter(([, v]) => v);
  const text = [
    title, '',
    ...filled.map(([k, v]) => `${k}: ${v}`),
    ...(p.items.length ? ['', 'Items:', ...p.items.map((i, n) => `${n + 1}. ${i.modelNo} | ${i.variant ?? 'N/A'} | Qty ${i.qty}`)] : []),
    ...(p.items.length ? ['', `Total: ${p.items.reduce((a, i) => a + i.qty, 0)} pcs`] : []),
  ].join('\n');
  const cell = 'border:1px solid #CBD5E1;padding:6px 10px;font:13px/1.4 Arial,sans-serif;';
  const html = `<div style="font:14px/1.5 Arial,sans-serif;color:#1A2332">
<h2 style="font-size:18px;margin:0 0 12px">${esc(title)}</h2>
<table style="border-collapse:collapse;margin-bottom:16px">${filled
    .map(([k, v]) => `<tr><th style="${cell}background:#F1F5F9;text-align:left">${esc(k)}</th><td style="${cell}white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('')}</table>
${p.items.length ? `<table style="border-collapse:collapse"><tr>${['#', 'Model No', 'Configuration', 'Qty'].map((h) => `<th style="${cell}background:#1A2332;color:#fff;text-align:left">${h}</th>`).join('')}</tr>${p.items
    .map((i, n) => `<tr><td style="${cell}">${n + 1}</td><td style="${cell}font-family:monospace">${esc(i.modelNo)}</td><td style="${cell}">${esc(i.variant ?? 'N/A')}</td><td style="${cell}text-align:right">${i.qty}</td></tr>`)
    .join('')}</table>` : ''}
</div>`;
  return { subject: title, text, html };
}

async function deliver(p: Payload, ref: string): Promise<{ channel: string }> {
  const msg = render(p, ref);
  const to = siteConfig.contact.rfqRecipientEmail;

  const resendKey = env('RESEND_API_KEY');
  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env('RFQ_FROM_EMAIL') || `RFQ Website <onboarding@resend.dev>`,
        to: [to],
        reply_to: p.buyer.email,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return { channel: 'resend' };
  }

  const smtpHost = env('SMTP_HOST');
  if (smtpHost) {
    let nodemailer: any = null;
    try {
      // Optional dependency: `npm i nodemailer` to enable SMTP.
      const modName = 'nodemailer';
      nodemailer = await import(/* @vite-ignore */ modName);
    } catch {
      console.warn('[rfq] SMTP_HOST is set but nodemailer is not installed (npm i nodemailer). Falling through.');
    }
    if (nodemailer) {
      const transport = (nodemailer.default ?? nodemailer).createTransport({
        host: smtpHost,
        port: Number(env('SMTP_PORT') || 587),
        secure: Number(env('SMTP_PORT')) === 465,
        auth: env('SMTP_USER') ? { user: env('SMTP_USER'), pass: env('SMTP_PASS') } : undefined,
      });
      await transport.sendMail({
        from: env('RFQ_FROM_EMAIL') || env('SMTP_USER'),
        to,
        replyTo: p.buyer.email,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      });
      return { channel: 'smtp' };
    }
  }

  const hook = env('RFQ_WEBHOOK_URL');
  if (hook) {
    const res = await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref, receivedAt: new Date().toISOString(), ...p, subjectLine: msg.subject, text: msg.text }),
    });
    if (!res.ok) throw new Error(`Webhook ${res.status}`);
    return { channel: 'webhook' };
  }

  console.info(`[rfq] MOCK MODE (no RESEND_API_KEY / SMTP_HOST / RFQ_WEBHOOK_URL set)\n${msg.text}\n`);
  return { channel: 'mock' };
}

export default async (request: Request): Promise<Response> => {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'Use POST' });
  if (!request.headers.get('content-type')?.includes('application/json')) return json(415, { ok: false, error: 'Expected JSON' });
  const raw = await request.text();
  if (raw.length > 100_000) return json(413, { ok: false, error: 'Request too large' });
  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'Invalid JSON' });
  }
  const ref = `${REF_PREFIX[typeOf(body?.type)]}-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  // Honeypot: bots fill hidden fields. Pretend success, deliver nothing.
  if (body?.website) return json(200, { ok: true, ref });

  const { data, error } = parse(body);
  if (!data) return json(422, { ok: false, error });
  try {
    const { channel } = await deliver(data, ref);
    return json(200, { ok: true, ref, channel });
  } catch (err) {
    console.error('[rfq] delivery failed', err);
    return json(502, { ok: false, error: `We could not deliver your request. Please WhatsApp ${siteConfig.contact.phones[0]} or email ${siteConfig.contact.email}.` });
  }
};

