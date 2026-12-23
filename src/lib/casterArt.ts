/**
 * Placeholder product illustration, drawn as an SVG string: a flat studio-style side view
 * matched to the mounting, wheel count, bracket finish and wheel colour. Shown in every
 * product frame until a photo is assigned in src/config/productImages.ts.
 */
import type { MountingType, TreadColor } from '@/types/catalog';

export interface CasterArt {
  mounting: MountingType | 'Wheel';
  finish: 'steel' | 'zinc' | 'black';
  tread: TreadColor;
  twin?: boolean;
  /** Die pressed fork (rounded, with a pressed rib) instead of a flat fabricated leg. */
  pressed?: boolean;
  diameterMm?: number;
}

/** [tread, tread edge, core] */
const TREAD: Record<TreadColor, [string, string, string]> = {
  red: ['#B3261E', '#8C1B15', '#D9DDE2'],
  blue: ['#2458A6', '#1A427F', '#D9DDE2'],
  ivory: ['#EFEDE4', '#C9C5B6', '#E3E0D4'],
  charcoal: ['#3A3F46', '#25292E', '#4B5159'],
  steel: ['#B4BBC3', '#8A939D', '#C9CED4'],
};
/** [face, shade, edge] */
const FINISH: Record<CasterArt['finish'], [string, string, string]> = {
  steel: ['#CDD3D9', '#AEB6BF', '#7C8691'],
  zinc: ['#D6D5CB', '#B9B7A9', '#87857A'],
  black: ['#3B4048', '#2A2E34', '#16191D'],
};
const LABEL: Record<TreadColor, string> = { red: 'red', blue: 'blue', ivory: 'white', charcoal: 'black', steel: 'stainless steel' };

const GROUND = 262;
const f = (n: number) => Math.round(n * 10) / 10;

function wheel(cx: number, cy: number, r: number, tread: TreadColor, back = false) {
  const [t, edge, core] = TREAD[tread];
  if (back) return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${edge}"/>`;
  return (
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r - 0.75)}" fill="${t}" stroke="${edge}" stroke-width="1.5"/>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.72)}" fill="${core}" stroke="${edge}" stroke-width="1.25"/>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.6)}" fill="none" stroke="${edge}" stroke-width="1" opacity="0.45"/>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.3)}" fill="#E9ECEF" stroke="#7C8691" stroke-width="1.25"/>`
  );
}

export function casterSvg(art: CasterArt): string {
  const d = Math.min(Math.max(art.diameterMm ?? 150, 50), 300);
  const wheelOnly = art.mounting === 'Wheel';
  const r = wheelOnly ? 96 : 56 + ((d - 50) / 250) * 18;
  const [face, shade, edge] = FINISH[art.finish];
  const st = `stroke="${edge}" stroke-width="1.5" stroke-linejoin="round"`;
  const ax = 186; // swivel axis
  const cx = wheelOnly ? 200 : ax + r * 0.42;
  const cy = GROUND - r;
  let s = `<ellipse cx="${f(cx)}" cy="${GROUND}" rx="${f(r * 1.25)}" ry="6" fill="#E3E7EC"/>`;

  if (wheelOnly) {
    s += wheel(cx, cy, r, art.tread);
    s += `<circle cx="${cx}" cy="${f(cy)}" r="11" fill="#FFFFFF" stroke="#7C8691" stroke-width="1.5"/>`;
  } else {
    const hb = cy - r - 8; // underside of the swivel head
    if (art.twin) s += wheel(cx + 20, cy, r, art.tread, true);
    s += wheel(cx, cy, r, art.tread);

    // Fork leg
    const legR = art.pressed ? 17 : 15;
    s += `<path d="M${ax - 36} ${f(hb)} H${ax + 36} L${f(cx + legR)} ${f(cy)} A${legR} ${legR} 0 0 1 ${f(cx - legR)} ${f(cy)} Z" fill="${face}" ${st}/>`;
    if (art.pressed) {
      s += `<path d="M${ax - 20} ${f(hb + 8)} H${ax + 20} L${f(cx + 6)} ${f(cy - 20)} H${f(cx - 6)} Z" fill="${shade}"/>`;
    } else {
      s += `<path d="M${ax - 36} ${f(hb)} L${f(cx - legR)} ${f(cy)} L${f(cx - legR + 6)} ${f(cy)} L${ax - 28} ${f(hb)} Z" fill="${shade}"/>`;
    }
    // Axle bolt
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="9" fill="${shade}" ${st}/>`;
    const hex = [0, 1, 2, 3, 4, 5].map((i) => `${f(cx + 5.5 * Math.cos((i * Math.PI) / 3))},${f(cy + 5.5 * Math.sin((i * Math.PI) / 3))}`).join(' ');
    s += `<polygon points="${hex}" fill="${face}" stroke="${edge}" stroke-width="1"/>`;

    // Swivel head: lower and upper raceway
    s += `<rect x="${ax - 40}" y="${f(hb - 9)}" width="80" height="10" rx="2" fill="${face}" ${st}/>`;
    s += `<rect x="${ax - 34}" y="${f(hb - 17)}" width="68" height="8" rx="2" fill="${shade}" ${st}/>`;
    const top = hb - 17;
    if (art.mounting === 'Plate') {
      s += `<rect x="${ax - 66}" y="${f(top - 9)}" width="132" height="9" rx="1.5" fill="${face}" ${st}/>`;
      for (const x of [ax - 54, ax + 42]) s += `<rect x="${x}" y="${f(top - 9)}" width="12" height="9" fill="${shade}" stroke="${edge}" stroke-width="1"/>`;
    } else if (art.mounting === 'Pin') {
      s += `<rect x="${ax - 22}" y="${f(top - 6)}" width="44" height="6" rx="1" fill="${face}" ${st}/>`;
      s += `<path d="M${ax - 11} ${f(top - 6)} V${f(top - 52)} L${ax - 7} ${f(top - 56)} H${ax + 7} L${ax + 11} ${f(top - 52)} V${f(top - 6)} Z" fill="${face}" ${st}/>`;
      s += `<rect x="${ax - 11}" y="${f(top - 44)}" width="22" height="4" fill="${shade}"/>`;
    } else {
      s += `<rect x="${ax - 18}" y="${f(top - 11)}" width="36" height="11" rx="1" fill="${face}" ${st}/>`;
      s += `<path d="M${ax - 7} ${f(top - 11)} v11 M${ax + 7} ${f(top - 11)} v11" stroke="${edge}" stroke-width="1"/>`;
      s += `<rect x="${ax - 8}" y="${f(top - 54)}" width="16" height="43" fill="${face}" ${st}/>`;
      for (let y = top - 49; y < top - 13; y += 5) s += `<path d="M${ax - 8} ${f(y + 2)} L${ax + 8} ${f(y - 1)}" stroke="${edge}" stroke-width="1"/>`;
    }
  }
  const label = wheelOnly
    ? `Illustration of an industrial wheel without bracket`
    : `Illustration of a ${art.twin ? 'twin' : 'single'} wheel ${art.mounting.toLowerCase()} type caster with ${LABEL[art.tread]} wheel`;
  // Stems need headroom; plate casters and loose wheels are cropped closer so they sit centred
  const box = art.mounting === 'Pin' || art.mounting === 'Stud' ? '36 22 336 252' : '58 66 280 210';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="block h-full w-full" role="img" aria-label="${label}">${s}</svg>`;
}
