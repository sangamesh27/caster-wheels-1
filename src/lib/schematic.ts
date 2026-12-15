/**
 * Technical schematic of a caster, drawn as an SVG string (side + front elevation).
 * Used as the placeholder until product photos are assigned in src/config/productImages.ts.
 *
 * Pure function with no DOM or React dependency: Astro pages inject it with `set:html`,
 * React islands with `dangerouslySetInnerHTML`. Line colours come from CSS custom
 * properties, so the drawing follows the active theme. No <defs>/ids are used,
 * so any number of drawings can share a page.
 */
import type { MountingType, TreadColor } from '@/types/catalog';

export interface SchematicSpec {
  mountingType: MountingType | 'Wheel';
  isTwin: boolean;
  tread: TreadColor;
  diameterMm?: number;
  widthMm?: string;
  totalHeightMm?: number;
  /** Small caption in the top-left corner (e.g. the model number). */
  label?: string;
}

const TREAD: Record<TreadColor, { fill: string; stroke: string }> = {
  red: { fill: '#DC2626', stroke: '#991B1B' },
  blue: { fill: '#2563EB', stroke: '#1E3A8A' },
  ivory: { fill: '#EDE8DA', stroke: '#A8A08A' },
  charcoal: { fill: '#3B424C', stroke: '#1F242B' },
  steel: { fill: '#A9B2BC', stroke: '#5D6772' },
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const f = (n: number) => Math.round(n * 10) / 10;

const GROUND = 258;
const LINE = 'var(--schem-line)';
const FAINT = 'var(--schem-faint)';
const FILL = 'var(--schem-fill)';
const ACCENT = 'var(--accent)';

/** Mounting top + swivel head centred on x=ax, head bottom at y=hb. Returns [svg, topY]. */
function mountTop(ax: number, hb: number, mounting: SchematicSpec['mountingType'], plateW: number): [string, number] {
  const headH = 13;
  const headY = hb - headH;
  let s = '';
  // Swivel head / ball raceway
  s += `<rect x="${f(ax - 34)}" y="${f(headY)}" width="68" height="${headH}" fill="${FILL}" stroke="${LINE}" stroke-width="1.25"/>`;
  s += `<line x1="${f(ax - 34)}" y1="${f(headY + headH / 2)}" x2="${f(ax + 34)}" y2="${f(headY + headH / 2)}" stroke="${FAINT}" stroke-width="0.75"/>`;
  for (let i = -3; i <= 3; i++) {
    s += `<circle cx="${f(ax + i * 8.5)}" cy="${f(headY + headH / 2)}" r="2.2" fill="none" stroke="${LINE}" stroke-width="0.75"/>`;
  }
  let top = headY;
  if (mounting === 'Plate') {
    const py = headY - 8;
    s += `<rect x="${f(ax - plateW / 2)}" y="${f(py)}" width="${f(plateW)}" height="8" fill="${FILL}" stroke="${LINE}" stroke-width="1.5"/>`;
    // Bolt hole centrelines
    for (const dx of [-plateW / 2 + 11, plateW / 2 - 11]) {
      s += `<line x1="${f(ax + dx)}" y1="${f(py - 7)}" x2="${f(ax + dx)}" y2="${f(py + 15)}" stroke="${ACCENT}" stroke-width="0.75" stroke-dasharray="6 2 1.5 2"/>`;
      s += `<line x1="${f(ax + dx - 3)}" y1="${f(py)}" x2="${f(ax + dx - 3)}" y2="${f(py + 8)}" stroke="${FAINT}" stroke-width="0.75"/>`;
      s += `<line x1="${f(ax + dx + 3)}" y1="${f(py)}" x2="${f(ax + dx + 3)}" y2="${f(py + 8)}" stroke="${FAINT}" stroke-width="0.75"/>`;
    }
    top = py;
  } else if (mounting === 'Pin') {
    const capY = headY - 6;
    s += `<rect x="${f(ax - 24)}" y="${f(capY)}" width="48" height="6" fill="${FILL}" stroke="${LINE}" stroke-width="1.25"/>`;
    const stemTop = capY - 44;
    s += `<path d="M${f(ax - 10)} ${f(capY)} V${f(stemTop + 3)} L${f(ax - 7)} ${f(stemTop)} H${f(ax + 7)} L${f(ax + 10)} ${f(stemTop + 3)} V${f(capY)} Z" fill="${FILL}" stroke="${LINE}" stroke-width="1.5"/>`;
    // Grip ring groove
    s += `<line x1="${f(ax - 10)}" y1="${f(stemTop + 12)}" x2="${f(ax + 10)}" y2="${f(stemTop + 12)}" stroke="${LINE}" stroke-width="0.75"/>`;
    s += `<line x1="${f(ax - 10)}" y1="${f(stemTop + 15)}" x2="${f(ax + 10)}" y2="${f(stemTop + 15)}" stroke="${LINE}" stroke-width="0.75"/>`;
    top = stemTop;
  } else if (mounting === 'Stud') {
    const capY = headY - 6;
    s += `<rect x="${f(ax - 24)}" y="${f(capY)}" width="48" height="6" fill="${FILL}" stroke="${LINE}" stroke-width="1.25"/>`;
    const nutY = capY - 9;
    s += `<rect x="${f(ax - 15)}" y="${f(nutY)}" width="30" height="9" fill="${FILL}" stroke="${LINE}" stroke-width="1.25"/>`;
    s += `<line x1="${f(ax - 5)}" y1="${f(nutY)}" x2="${f(ax - 5)}" y2="${f(capY)}" stroke="${FAINT}" stroke-width="0.75"/>`;
    s += `<line x1="${f(ax + 5)}" y1="${f(nutY)}" x2="${f(ax + 5)}" y2="${f(capY)}" stroke="${FAINT}" stroke-width="0.75"/>`;
    const rodTop = nutY - 38;
    s += `<rect x="${f(ax - 7)}" y="${f(rodTop)}" width="14" height="38" fill="${FILL}" stroke="${LINE}" stroke-width="1.5"/>`;
    for (let y = rodTop + 3; y < nutY - 1; y += 3.5) {
      s += `<line x1="${f(ax - 7)}" y1="${f(y + 2)}" x2="${f(ax + 7)}" y2="${f(y)}" stroke="${LINE}" stroke-width="0.6"/>`;
    }
    top = rodTop;
  }
  return [s, top];
}

export function schematicSvg(spec: SchematicSpec): string {
  const tread = TREAD[spec.tread] ?? TREAD.red;
  const d = spec.diameterMm ?? 100;
  const R = 50 + ((Math.min(Math.max(d, 50), 300) - 50) / 250) * 22;
  const wheelOnly = spec.mountingType === 'Wheel';

  // ---- Side elevation -------------------------------------------------------
  const ax = 138; // swivel axis
  const cx = wheelOnly ? ax : ax + R * 0.38; // swivel lead (offset)
  const cy = GROUND - R;
  const hb = cy - R - 14;
  let s = '';

  // Ground line + hatch
  s += `<line x1="18" y1="${GROUND}" x2="382" y2="${GROUND}" stroke="${LINE}" stroke-width="1"/>`;
  for (let x = 22; x < 382; x += 9) {
    s += `<line x1="${x}" y1="${GROUND + 1}" x2="${x - 6}" y2="${GROUND + 7}" stroke="${FAINT}" stroke-width="0.6"/>`;
  }

  // Swivel axis centreline
  if (!wheelOnly) {
    s += `<line x1="${ax}" y1="${f(hb - 80)}" x2="${ax}" y2="${GROUND + 10}" stroke="${FAINT}" stroke-width="0.6" stroke-dasharray="10 2.5 2 2.5"/>`;
  }

  // Wheel: tyre, tread ring, hub, bearing, axle
  const tw = R * 0.24;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${FILL}" stroke="${LINE}" stroke-width="1.5"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R - tw / 2)}" fill="none" stroke="${tread.fill}" stroke-width="${f(tw)}" opacity="0.88"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R - tw)}" fill="none" stroke="${tread.stroke}" stroke-width="0.75"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.5)}" fill="none" stroke="${LINE}" stroke-width="1"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.24)}" fill="none" stroke="${LINE}" stroke-width="0.75" stroke-dasharray="2 1.5"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="4.5" fill="${FILL}" stroke="${LINE}" stroke-width="1.25"/>`;
  // Wheel centre crosshair
  s += `<line x1="${f(cx - R - 8)}" y1="${f(cy)}" x2="${f(cx + R + 8)}" y2="${f(cy)}" stroke="${FAINT}" stroke-width="0.6" stroke-dasharray="10 2.5 2 2.5"/>`;
  s += `<line x1="${f(cx)}" y1="${f(cy - R - 8)}" x2="${f(cx)}" y2="${f(cy + R + 4)}" stroke="${FAINT}" stroke-width="0.6" stroke-dasharray="10 2.5 2 2.5"/>`;

  let topY = cy - R;
  if (!wheelOnly) {
    // Fork leg (side profile), drawn over the wheel
    s += `<path d="M${f(ax - 30)} ${f(hb)} H${f(ax + 30)} L${f(cx + 15)} ${f(cy)} A15 15 0 0 1 ${f(cx - 15)} ${f(cy)} Z" fill="${FILL}" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/>`;
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="6.5" fill="${FILL}" stroke="${LINE}" stroke-width="1.25"/>`;
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="2" fill="${LINE}"/>`;
    const [top, t] = mountTop(ax, hb, spec.mountingType, 112);
    s += top;
    topY = t;
  }

  // ---- Dimensions (side view) ----------------------------------------------
  const dimX = 38;
  s += `<line x1="${dimX - 6}" y1="${f(topY)}" x2="${f(ax - (wheelOnly ? R : 40))}" y2="${f(topY)}" stroke="${FAINT}" stroke-width="0.6"/>`;
  s += `<line x1="${dimX}" y1="${f(topY)}" x2="${dimX}" y2="${GROUND}" stroke="${ACCENT}" stroke-width="0.9"/>`;
  for (const y of [topY, GROUND]) {
    s += `<line x1="${dimX - 4}" y1="${f(y + 4)}" x2="${dimX + 4}" y2="${f(y - 4)}" stroke="${ACCENT}" stroke-width="1.25"/>`;
  }
  const midY = (topY + GROUND) / 2;
  if (spec.totalHeightMm) s += `<text x="${dimX - 7}" y="${f(midY)}" transform="rotate(-90 ${dimX - 7} ${f(midY)})" text-anchor="middle" class="schem-dim">H ${spec.totalHeightMm}</text>`;
  // Diameter leader
  const lx = cx + R * Math.cos(Math.PI / 4);
  const ly = cy + R * Math.sin(Math.PI / 4);
  const tx = cx + R + 26;
  s += `<path d="M${f(lx)} ${f(ly)} L${f(tx - 6)} ${f(ly + 18)} H${f(tx + 30)}" fill="none" stroke="${ACCENT}" stroke-width="0.9"/>`;
  s += `<circle cx="${f(lx)}" cy="${f(ly)}" r="1.8" fill="${ACCENT}"/>`;
  s += `<text x="${f(tx - 2)}" y="${f(ly + 14)}" class="schem-dim">Ø${spec.diameterMm ?? ''}</text>`;

  // ---- Front elevation -----------------------------------------------------
  const fx = 322;
  const widths = (spec.widthMm ?? '40').split('+').map((w) => Number.parseFloat(w) || 40);
  const wpx = widths.map((w) => Math.min(Math.max(w * 0.55, 12), 30));
  const gap = spec.isTwin ? 5 : 0;
  const totalW = wpx.reduce((a, b) => a + b, 0) + gap * (wpx.length - 1);
  let x0 = fx - totalW / 2;
  for (const w of wpx) {
    s += `<rect x="${f(x0)}" y="${f(cy - R)}" width="${f(w)}" height="${f(2 * R)}" rx="${f(Math.min(4, w / 4))}" fill="${tread.fill}" fill-opacity="0.88" stroke="${tread.stroke}" stroke-width="1"/>`;
    // Hub inside tread
    s += `<rect x="${f(x0 + w * 0.18)}" y="${f(cy - R * 0.5)}" width="${f(w * 0.64)}" height="${f(R)}" fill="${FILL}" stroke="${LINE}" stroke-width="0.9"/>`;
    x0 += w + gap;
  }
  if (!wheelOnly) {
    const legL = fx - totalW / 2 - 6;
    const legR = fx + totalW / 2 + 6;
    // Fork: top bridge + two legs to axle
    s += `<path d="M${f(legL - 4)} ${f(hb)} H${f(legR + 4)} V${f(cy + 8)} H${f(legR)} V${f(hb + 4)} H${f(legL)} V${f(cy + 8)} H${f(legL - 4)} Z" fill="${FILL}" stroke="${LINE}" stroke-width="1.25" stroke-linejoin="round"/>`;
    // Axle + nuts
    s += `<line x1="${f(legL - 9)}" y1="${f(cy)}" x2="${f(legR + 9)}" y2="${f(cy)}" stroke="${LINE}" stroke-width="2"/>`;
    s += `<rect x="${f(legL - 11)}" y="${f(cy - 5)}" width="6" height="10" fill="${FILL}" stroke="${LINE}" stroke-width="1"/>`;
    s += `<rect x="${f(legR + 5)}" y="${f(cy - 5)}" width="6" height="10" fill="${FILL}" stroke="${LINE}" stroke-width="1"/>`;
    s += `<line x1="${fx}" y1="${f(hb - 80)}" x2="${fx}" y2="${GROUND + 10}" stroke="${FAINT}" stroke-width="0.6" stroke-dasharray="10 2.5 2 2.5"/>`;
    s += mountTop(fx, hb, spec.mountingType, 92)[0];
  } else {
    s += `<line x1="${f(fx - totalW / 2 - 10)}" y1="${f(cy)}" x2="${f(fx + totalW / 2 + 10)}" y2="${f(cy)}" stroke="${LINE}" stroke-width="1.5"/>`;
  }
  // Width callout under front view
  if (spec.widthMm) {
    const wy = GROUND + 18;
    s += `<line x1="${f(fx - totalW / 2)}" y1="${wy}" x2="${f(fx + totalW / 2)}" y2="${wy}" stroke="${ACCENT}" stroke-width="0.9"/>`;
    for (const x of [fx - totalW / 2, fx + totalW / 2]) {
      s += `<line x1="${f(x - 3)}" y1="${wy + 3}" x2="${f(x + 3)}" y2="${wy - 3}" stroke="${ACCENT}" stroke-width="1.25"/>`;
    }
    s += `<text x="${fx}" y="${wy + 12}" text-anchor="middle" class="schem-dim">W ${esc(spec.widthMm)}</text>`;
  }

  // ---- Captions --------------------------------------------------------------
  s += `<text x="${ax}" y="${GROUND + 30}" text-anchor="middle" class="schem-cap">SIDE</text>`;
  if (!spec.widthMm) s += `<text x="${fx}" y="${GROUND + 30}" text-anchor="middle" class="schem-cap">FRONT</text>`;
  if (spec.label) s += `<text x="14" y="20" class="schem-label">${esc(spec.label)}</text>`;
  s += `<text x="386" y="20" text-anchor="end" class="schem-cap">SCHEMATIC · NTS</text>`;

  const title = `${spec.isTwin ? 'Twin' : 'Single'} wheel ${spec.mountingType === 'Wheel' ? 'wheel' : `${spec.mountingType.toLowerCase()}-mount caster`} schematic${spec.diameterMm ? `, ${spec.diameterMm} mm diameter` : ''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="schematic" role="img" aria-label="${esc(title)}">${s}</svg>`;
}
