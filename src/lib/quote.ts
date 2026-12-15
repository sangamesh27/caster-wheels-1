/**
 * RFQ quote cart. One nanostores atom shared by every island on the page
 * (header badge, drawer, catalogue rows, SKU page, /quote), persisted to
 * localStorage and synced across browser tabs via the `storage` event.
 */
import { atom } from 'nanostores';
import { useStore } from '@nanostores/react';
import { useEffect, useState } from 'react';
import { siteConfig, type BracketVariant } from '@/config/siteConfig';

export interface QuoteItem {
  /** modelNo + variant; one line per combination */
  key: string;
  skuId: string | null;
  modelNo: string;
  description: string;
  variant: BracketVariant | null;
  qty: number;
}

const STORAGE_KEY = 'rfq-cart-v1';
const MAX_QTY = 100000;

export const $quote = atom<QuoteItem[]>([]);
export const $drawerOpen = atom(false);
/** Increments on every add, so the header badge can pulse. */
export const $lastAdded = atom<{ modelNo: string; at: number } | null>(null);

const lineKey = (modelNo: string, variant: BracketVariant | null) => `${modelNo}::${variant ?? '-'}`;
const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));

function isItem(x: unknown): x is QuoteItem {
  const o = x as QuoteItem;
  return !!o && typeof o.modelNo === 'string' && typeof o.qty === 'number' && typeof o.key === 'string';
}

function read(): QuoteItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isItem) : [];
  } catch {
    return [];
  }
}

let started = false;
/** Loads the saved cart once per page. Safe to call from every island. */
export function initQuote() {
  if (started || typeof window === 'undefined') return;
  started = true;
  $quote.set(read());
  $quote.listen((items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage full or blocked: cart still works for this page view */
    }
  });
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) $quote.set(read());
  });
}

const EMPTY: QuoteItem[] = [];

/**
 * React hook: quote items. Returns [] for the first render so it matches the
 * server HTML, even when another island has already loaded the saved cart
 * (e.g. the drawer hydrating after the header button). Real items follow on mount.
 */
export function useQuote() {
  const items = useStore($quote);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    initQuote();
    setMounted(true);
  }, []);
  return mounted ? items : EMPTY;
}

export function addToQuote(item: Omit<QuoteItem, 'key' | 'qty'> & { qty?: number }) {
  initQuote();
  const key = lineKey(item.modelNo, item.variant);
  const qty = clampQty(item.qty ?? 1);
  const items = $quote.get();
  const existing = items.find((i) => i.key === key);
  $quote.set(
    existing
      ? items.map((i) => (i.key === key ? { ...i, qty: clampQty(i.qty + qty) } : i))
      : [...items, { ...item, key, qty }],
  );
  $lastAdded.set({ modelNo: item.modelNo, at: Date.now() });
}

export function setQty(key: string, qty: number) {
  $quote.set($quote.get().map((i) => (i.key === key ? { ...i, qty: clampQty(qty) } : i)));
}

/** Changing the variant may merge the line into an existing one with the same model + variant. */
export function setVariant(key: string, variant: BracketVariant) {
  const items = $quote.get();
  const item = items.find((i) => i.key === key);
  if (!item) return;
  const newKey = lineKey(item.modelNo, variant);
  if (newKey === key) return;
  const target = items.find((i) => i.key === newKey);
  if (target) {
    $quote.set(items.filter((i) => i.key !== key).map((i) => (i.key === newKey ? { ...i, qty: clampQty(i.qty + item.qty) } : i)));
  } else {
    $quote.set(items.map((i) => (i.key === key ? { ...i, key: newKey, variant } : i)));
  }
}

export function removeItem(key: string) {
  $quote.set($quote.get().filter((i) => i.key !== key));
}

export function clearQuote() {
  $quote.set([]);
}

export const totalUnits = (items: QuoteItem[]) => items.reduce((n, i) => n + i.qty, 0);

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------
const csvCell = (v: string | number) => {
  const s = String(v);
  // Neutralise spreadsheet formula injection, then quote.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function quoteToCsv(items: QuoteItem[]) {
  const rows = [
    ['#', 'Model No', 'Bracket Configuration', 'Quantity', 'Description'],
    ...items.map((i, n) => [n + 1, i.modelNo, i.variant ?? 'N/A', i.qty, i.description]),
  ];
  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function downloadCsv(items: QuoteItem[]) {
  const blob = new Blob(['﻿' + quoteToCsv(items)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rfq-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function quoteToWhatsAppText(items: QuoteItem[], buyer?: { company?: string; name?: string; city?: string; notes?: string }) {
  const lines = [`*RFQ — ${siteConfig.brandName}*`, ''];
  if (buyer?.company) lines.push(`Company: ${buyer.company}`);
  if (buyer?.name) lines.push(`Contact: ${buyer.name}`);
  if (buyer?.city) lines.push(`Delivery: ${buyer.city}`);
  if (buyer?.company || buyer?.name || buyer?.city) lines.push('');
  items.forEach((i, n) => {
    lines.push(`${n + 1}. ${i.modelNo}${i.variant ? ` | ${i.variant}` : ''} | Qty ${i.qty}`);
  });
  lines.push('', `Total: ${items.length} line${items.length === 1 ? '' : 's'}, ${totalUnits(items)} pcs`);
  if (buyer?.notes) lines.push('', `Notes: ${buyer.notes}`);
  lines.push('', 'Please share price, lead time and freight to the delivery location.');
  return lines.join('\n');
}
