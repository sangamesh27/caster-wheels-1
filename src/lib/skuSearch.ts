import type { SkuRow } from '@/data/catalog';

const squash = (s: string) => s.toLowerCase().replace(/[×*]/g, 'x').replace(/\s+/g, '');

/**
 * Every word must match. "150" or "150mm" matches the wheel diameter exactly; "100x50" matches
 * the size in the model number or the wheel itself; anything else matches the model number
 * (current or original reference).
 */
export function matchesQuery(r: SkuRow, q: string): boolean {
  // Join "100 x 50" and "150 mm" before splitting into words
  const words = q.toLowerCase().replace(/[×*]/g, 'x').replace(/(\d)\s*x\s*(\d)/g, '$1x$2').replace(/(\d)\s+mm\b/g, '$1mm').split(/[\s,]+/).filter(Boolean);
  const hay = squash(`${r.modelNo} ${r.originalModelNo} ${r.diameterMm}x${r.widthMm}`);
  return words.every((w) => {
    const dia = w.match(/^(?:ø|dia)?(\d{2,3})(?:mm)?$/);
    if (dia) return r.diameterMm === Number(dia[1]);
    // A size must not match inside a longer number: "50x25" is not "150x25"
    if (/^\d+x\d/.test(w)) return new RegExp(`(^|\\D)${w.replace(/[^\dx+]/g, '').replace(/\+/g, '\\+')}`).test(hay);
    return hay.includes(w);
  });
}
