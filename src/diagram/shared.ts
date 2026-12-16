// Shared diagram colours + SVG drawing helpers (spec §10, PLAN CP3b).
// Pure string builders: presentation attributes + literal hex only (CP5 PNG export reuses these strings).

export const COLOURS = {
  ground: '#0B1F2A',
  panel: '#10303F',
  border: '#2E5566',
  text: '#EAF2F4',
  muted: '#9FB7C0',
  accent: '#FF8A3D',
  chartreuse: '#C8F25A',
  current: '#4FC3F7',
  warn: '#F2C14E',
  danger: '#FF5F7E',
  /** I4: danger-level TEXT in SVG/canvas (≥ 4.5:1 on water #123A4B and panel); strokes keep `danger`. */
  dangerText: '#FF7A90',
  // drawing-only tones
  metal: '#C9D3D8',
  metalDark: '#6F8790',
  leader: '#A8DCEB',
  wire: '#8FA3AB',
  water: '#123A4B',
  seabed: '#1C3A44',
  sand: '#3B5560',
  reef: '#2E5566',
  coral: '#E07A5F',
  lead: '#5C6B73',
  white: '#FFFFFF',
} as const;

export const SYSTEM_FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

/** Round to 1 dp so strings are stable for change detection. */
export function n(x: number): number {
  return Math.round(x * 10) / 10;
}

const XML_ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => XML_ESC[c]!);
}

export function svgRoot(o: { idPrefix: string; w: number; h: number; label: string; defs: string; body: string }): string {
  const label = esc(o.label);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}" width="${o.w}" height="${o.h}" role="img" ` +
    `aria-label="${label}" font-family="${esc(SYSTEM_FONT)}">` +
    `<title>${label}</title><defs>${o.defs}</defs>` +
    `<rect x="0" y="0" width="${o.w}" height="${o.h}" fill="${COLOURS.panel}"/>${o.body}</svg>`
  );
}

export function grad2(id: string, c1: string, c2: string, vertical = true): string {
  const end = vertical ? 'x2="0" y2="1"' : 'x2="1" y2="0"';
  return `<linearGradient id="${id}" x1="0" y1="0" ${end}><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
}

export function text(
  x: number,
  y: number,
  s: string,
  o: { size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number } = {},
): string {
  const { size = 15, fill = COLOURS.text, anchor = 'start', weight = 400 } = o;
  return `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
}

export function line(x1: number, y1: number, x2: number, y2: number, stroke: string, w = 1.5, dash = ''): string {
  const d = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${w}"${d} stroke-linecap="round"/>`;
}

/** Vertical dimension line with end ticks; label left or right of the middle. */
export function dimV(x: number, y1: number, y2: number, label: string, side: 'l' | 'r', gap = 6): string {
  const c = COLOURS.muted;
  const mid = (y1 + y2) / 2 + 4;
  const tx = side === 'l' ? x - gap : x + gap;
  return (
    line(x, y1, x, y2, c, 1) +
    line(x - 4, y1, x + 4, y1, c, 1) +
    line(x - 4, y2, x + 4, y2, c, 1) +
    text(tx, mid, label, { size: 15, fill: COLOURS.text, anchor: side === 'l' ? 'end' : 'start' })
  );
}

/** Horizontal dimension line with end ticks; label above the middle. */
export function dimH(y: number, x1: number, x2: number, label: string, above = 5): string {
  const c = COLOURS.muted;
  return (
    line(x1, y, x2, y, c, 1) +
    line(x1, y - 4, x1, y + 4, c, 1) +
    line(x2, y - 4, x2, y + 4, c, 1) +
    text((x1 + x2) / 2, y - above, label, { size: 15, anchor: 'middle' })
  );
}

/** "Not to scale" break on a vertical line. */
export function breakMark(x: number, y: number): string {
  return (
    `<rect x="${n(x - 9)}" y="${n(y - 4)}" width="18" height="8" fill="${COLOURS.panel}"/>` +
    line(x - 9, y - 1, x + 9, y - 7, COLOURS.muted, 1.5) +
    line(x - 9, y + 7, x + 9, y + 1, COLOURS.muted, 1.5)
  );
}

/** Circle hook hanging from its eye at (x, y); the point turns inward. */
export function circleHook(x: number, y: number, size: number, facing: 'l' | 'r'): string {
  const r = size * 0.28;
  const yb = y + size * 0.6;
  const dir = facing === 'r' ? 1 : -1;
  const x2 = x + dir * 2 * r;
  const sweep = facing === 'r' ? 0 : 1;
  const d = `M${n(x)} ${n(y + 3)} L${n(x)} ${n(yb)} A${n(r)} ${n(r)} 0 0 ${sweep} ${n(x2)} ${n(yb)} L${n(x2)} ${n(yb - size * 0.22)} L${n(x + dir * r * 0.9)} ${n(yb - size * 0.1)}`;
  return (
    `<circle cx="${n(x)}" cy="${n(y)}" r="2.5" fill="none" stroke="${COLOURS.metal}" stroke-width="1.5"/>` +
    `<path d="${d}" fill="none" stroke="${COLOURS.metal}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`
  );
}

/** Barrel swivel centred on x, top at y (height 16). */
export function swivel(x: number, y: number): string {
  const m = COLOURS.metal;
  return (
    `<circle cx="${n(x)}" cy="${n(y + 2.5)}" r="2.5" fill="none" stroke="${m}" stroke-width="1.5"/>` +
    `<rect x="${n(x - 3)}" y="${n(y + 5)}" width="6" height="6" rx="2" fill="${COLOURS.metalDark}" stroke="${m}" stroke-width="1"/>` +
    `<circle cx="${n(x)}" cy="${n(y + 13.5)}" r="2.5" fill="none" stroke="${m}" stroke-width="1.5"/>`
  );
}

/** Solid ring + split ring, centred on x, top at y (height ~20). */
export function splitRing(x: number, y: number): string {
  const m = COLOURS.metal;
  return (
    `<circle cx="${n(x)}" cy="${n(y + 4)}" r="4" fill="none" stroke="${m}" stroke-width="2"/>` +
    `<circle cx="${n(x)}" cy="${n(y + 13)}" r="5" fill="none" stroke="${m}" stroke-width="1.5"/>` +
    `<circle cx="${n(x)}" cy="${n(y + 13)}" r="3.5" fill="none" stroke="${m}" stroke-width="1"/>`
  );
}

/** Teardrop sinker: point at (x, y), height h. */
export function teardropSinker(x: number, y: number, h: number, gradId: string): string {
  const w = h * 0.62;
  const d = `M${n(x)} ${n(y)} C${n(x + w * 0.2)} ${n(y + h * 0.3)} ${n(x + w * 0.62)} ${n(y + h * 0.5)} ${n(x + w * 0.5)} ${n(y + h * 0.78)} C${n(x + w * 0.4)} ${n(y + h)} ${n(x - w * 0.4)} ${n(y + h)} ${n(x - w * 0.5)} ${n(y + h * 0.78)} C${n(x - w * 0.62)} ${n(y + h * 0.5)} ${n(x - w * 0.2)} ${n(y + h * 0.3)} ${n(x)} ${n(y)} Z`;
  return `<path d="${d}" fill="url(#${gradId})" stroke="${COLOURS.metal}" stroke-width="1" stroke-opacity="0.7"/>`;
}

export function ballSinker(x: number, y: number, r: number, gradId: string): string {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${gradId})" stroke="${COLOURS.metal}" stroke-width="1" stroke-opacity="0.7"/>`;
}

/** Segmented prawn hanging down from (x, y), length s. */
export function prawn(x: number, y: number, s: number): string {
  const segs: string[] = [];
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const cy = y + s * 0.12 + t * s * 0.7;
    const cx = x + Math.sin(t * 2.2) * s * 0.12;
    const rx = s * (0.14 - t * 0.07);
    segs.push(
      `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(s * 0.085)}" fill="#F29E7A" stroke="#B8603F" stroke-width="1"/>`,
    );
  }
  const tx = x + Math.sin(2.2) * s * 0.12;
  const ty = y + s * 0.85;
  return (
    line(x - 2, y + s * 0.05, x - s * 0.3, y - s * 0.25, '#F29E7A', 1) +
    line(x + 2, y + s * 0.05, x + s * 0.25, y - s * 0.3, '#F29E7A', 1) +
    segs.join('') +
    `<path d="M${n(tx)} ${n(ty)} L${n(tx - s * 0.12)} ${n(ty + s * 0.15)} L${n(tx + s * 0.12)} ${n(ty + s * 0.15)} Z" fill="#F29E7A" stroke="#B8603F" stroke-width="1"/>` +
    `<circle cx="${n(x - s * 0.05)}" cy="${n(y + s * 0.1)}" r="1.6" fill="${COLOURS.ground}"/>`
  );
}

/** Spotted squid strip hanging from (x, y), length s. */
export function squidStrip(x: number, y: number, s: number): string {
  const w = s * 0.16;
  const d = `M${n(x - w)} ${n(y)} L${n(x + w)} ${n(y)} L${n(x + w * 0.6)} ${n(y + s * 0.8)} L${n(x + w * 0.9)} ${n(y + s)} L${n(x)} ${n(y + s * 0.88)} L${n(x - w * 0.9)} ${n(y + s)} L${n(x - w * 0.6)} ${n(y + s * 0.8)} Z`;
  const spots = [0.15, 0.32, 0.5, 0.66]
    .map((t, i) => `<circle cx="${n(x + (i % 2 ? w * 0.35 : -w * 0.35))}" cy="${n(y + s * t)}" r="${n(w * 0.25)}" fill="#B0577A"/>`)
    .join('');
  return `<path d="${d}" fill="#F3E9DE" stroke="#C9B8A8" stroke-width="1"/>${spots}`;
}

/** Cut fish chunk (silver skin over pink flesh) hanging from (x, y). */
export function cutFish(x: number, y: number, s: number): string {
  const w = s * 0.3;
  const h = s * 0.55;
  return (
    `<path d="M${n(x - w)} ${n(y)} L${n(x + w)} ${n(y)} L${n(x + w * 0.8)} ${n(y + h)} L${n(x - w * 0.8)} ${n(y + h)} Z" fill="#E7A3A0" stroke="#B86F6C" stroke-width="1"/>` +
    `<path d="M${n(x + w)} ${n(y)} L${n(x + w * 0.8)} ${n(y + h)} L${n(x + w * 0.45)} ${n(y + h)} L${n(x + w * 0.62)} ${n(y)} Z" fill="${COLOURS.metal}"/>`
  );
}

/** Selar bait fish, nose at (x, y), body pointing down, nose-hooked. */
export function baitfish(x: number, y: number, s: number, gradId: string): string {
  const w = s * 0.2;
  const body = `M${n(x)} ${n(y)} C${n(x + w * 1.3)} ${n(y + s * 0.15)} ${n(x + w)} ${n(y + s * 0.6)} ${n(x)} ${n(y + s * 0.78)} C${n(x - w)} ${n(y + s * 0.6)} ${n(x - w * 1.3)} ${n(y + s * 0.15)} ${n(x)} ${n(y)} Z`;
  const tail = `M${n(x)} ${n(y + s * 0.74)} L${n(x + w)} ${n(y + s)} L${n(x - w)} ${n(y + s)} Z`;
  return (
    `<path d="${tail}" fill="${COLOURS.metalDark}"/>` +
    `<path d="${body}" fill="url(#${gradId})" stroke="${COLOURS.white}" stroke-opacity="0.5" stroke-width="1"/>` +
    line(x, y + s * 0.18, x, y + s * 0.66, '#E8C547', 2) +
    `<circle cx="${n(x + w * 0.35)}" cy="${n(y + s * 0.1)}" r="${n(Math.max(2, s * 0.04))}" fill="${COLOURS.ground}" stroke="${COLOURS.white}" stroke-width="1"/>`
  );
}

/** Metal jig, eye at (x, y), length len, body colour hex. */
export function jig(
  x: number,
  y: number,
  len: number,
  hex: string,
  gradId: string,
  o: { glow?: boolean; slim?: boolean; leaf?: boolean; haloId?: string } = {},
): string {
  const w = len * (o.slim ? 0.13 : o.leaf ? 0.3 : 0.2);
  const d = o.leaf
    ? `M${n(x)} ${n(y)} C${n(x + w)} ${n(y + len * 0.2)} ${n(x + w * 0.9)} ${n(y + len * 0.75)} ${n(x)} ${n(y + len)} C${n(x - w * 0.5)} ${n(y + len * 0.7)} ${n(x - w * 0.7)} ${n(y + len * 0.25)} ${n(x)} ${n(y)} Z`
    : `M${n(x)} ${n(y)} C${n(x + w)} ${n(y + len * 0.15)} ${n(x + w)} ${n(y + len * 0.85)} ${n(x)} ${n(y + len)} C${n(x - w)} ${n(y + len * 0.85)} ${n(x - w)} ${n(y + len * 0.15)} ${n(x)} ${n(y)} Z`;
  const halo =
    o.glow && o.haloId
      ? `<ellipse cx="${n(x)}" cy="${n(y + len / 2)}" rx="${n(w * 2.2)}" ry="${n(len * 0.7)}" fill="url(#${o.haloId})"/>`
      : '';
  return (
    halo +
    `<path d="${d}" fill="url(#${gradId})" stroke="${COLOURS.white}" stroke-opacity="0.75" stroke-width="1.2"/>` +
    `<circle cx="${n(x)}" cy="${n(y + 3)}" r="2" fill="${COLOURS.ground}"/>` +
    `<circle cx="${n(x + w * 0.3)}" cy="${n(y + len * 0.2)}" r="${n(Math.max(1.5, w * 0.18))}" fill="${COLOURS.ground}" stroke="${hex}" stroke-width="1"/>`
  );
}

/** Rubber skirt strands hanging from (x, y). */
export function skirt(x: number, y: number, len: number, hex: string): string {
  let out = '';
  for (let i = -3; i <= 3; i++) {
    const ex = x + i * len * 0.06;
    out += `<path d="M${n(x + i * 1.5)} ${n(y)} Q${n(ex + i * 2)} ${n(y + len * 0.5)} ${n(ex - i)} ${n(y + len)}" fill="none" stroke="${hex}" stroke-width="2" stroke-linecap="round"/>`;
  }
  return out;
}

/** Twin assist hooks on short cords from (x, y); optional tail treble at tailY. */
export function assistHooks(x: number, y: number, s: number, withTail: boolean, tailY = y + s * 4): string {
  const cord = COLOURS.accent;
  let out =
    `<path d="M${n(x)} ${n(y)} Q${n(x - s * 0.6)} ${n(y + s * 0.6)} ${n(x - s * 0.7)} ${n(y + s)}" fill="none" stroke="${cord}" stroke-width="1.5"/>` +
    `<path d="M${n(x)} ${n(y)} Q${n(x + s * 0.6)} ${n(y + s * 0.6)} ${n(x + s * 0.7)} ${n(y + s)}" fill="none" stroke="${cord}" stroke-width="1.5"/>` +
    circleHook(x - s * 0.7, y + s, s, 'l') +
    circleHook(x + s * 0.7, y + s, s, 'r');
  if (withTail) out += trebleHook(x, tailY, s * 0.8);
  return out;
}

export function trebleHook(x: number, y: number, s: number): string {
  const m = COLOURS.metal;
  const r = s * 0.22;
  const yb = y + s * 0.6;
  return (
    `<circle cx="${n(x)}" cy="${n(y)}" r="2.5" fill="none" stroke="${m}" stroke-width="1.5"/>` +
    line(x, y + 2.5, x, yb, m, 2) +
    `<path d="M${n(x)} ${n(yb)} A${n(r)} ${n(r)} 0 0 0 ${n(x + 2 * r)} ${n(yb)} L${n(x + 2 * r)} ${n(yb - s * 0.2)}" fill="none" stroke="${m}" stroke-width="1.8"/>` +
    `<path d="M${n(x)} ${n(yb)} A${n(r)} ${n(r)} 0 0 1 ${n(x - 2 * r)} ${n(yb)} L${n(x - 2 * r)} ${n(yb - s * 0.2)}" fill="none" stroke="${m}" stroke-width="1.8"/>`
  );
}

/** Float centred on x, waterline at y. */
export function float(x: number, y: number): string {
  return (
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="9" ry="22" fill="${COLOURS.white}"/>` +
    `<path d="M${n(x - 9)} ${n(y)} A9 22 0 0 1 ${n(x + 9)} ${n(y)} Z" fill="${COLOURS.accent}"/>` +
    line(x, y - 30, x, y - 22, COLOURS.accent, 2)
  );
}

/** Boat on the waterline at y, centred on x. */
export function boat(x: number, y: number): string {
  return (
    `<path d="M${n(x - 38)} ${n(y - 12)} L${n(x + 34)} ${n(y - 12)} L${n(x + 26)} ${n(y + 4)} L${n(x - 30)} ${n(y + 4)} Z" fill="#D9E4E8" stroke="${COLOURS.metalDark}" stroke-width="1"/>` +
    `<rect x="${n(x - 6)}" y="${n(y - 26)}" width="22" height="14" rx="2" fill="${COLOURS.accent}"/>` +
    `<rect x="${n(x - 2)}" y="${n(y - 23)}" width="8" height="6" fill="${COLOURS.water}"/>`
  );
}

/** Three current arrows pointing right, length ∝ speed, spread over [y, y+h]. */
export function currentArrows(x: number, y: number, h: number, speedMs: number): string {
  const len = 10 + 38 * speedMs;
  let out = '';
  for (let i = 0; i < 3; i++) {
    const ay = y + (h * (i + 0.5)) / 3;
    out +=
      line(x, ay, x + len, ay, COLOURS.current, 2) +
      `<path d="M${n(x + len + 6)} ${n(ay)} L${n(x + len - 2)} ${n(ay - 4.5)} L${n(x + len - 2)} ${n(ay + 4.5)} Z" fill="${COLOURS.current}"/>`;
  }
  return out;
}

/** Estimated box of an SVG <text> (x, baseline y, size, anchor): width ≈ 0.55 × size × chars, height = size.
 *  Used by the water view to place labels without collisions, and by diagram.test to check there are none. */
export type Box = { x1: number; y1: number; x2: number; y2: number };
export function textBox(x: number, y: number, size: number, anchor: string, str: string): Box {
  const w = 0.55 * size * [...str].length;
  const x1 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return { x1, y1: y - 0.78 * size, x2: x1 + w, y2: y + 0.22 * size };
}
export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
}
/** Boxes of every <text> in an SVG string (entities decoded). */
export function textBoxes(svg: string): (Box & { s: string })[] {
  const out: (Box & { s: string })[] = [];
  for (const m of svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" font-size="([\d.]+)"[^>]*text-anchor="(\w+)">([^<]*)<\/text>/g)) {
    const s = m[5]!.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    out.push({ ...textBox(Number(m[1]), Number(m[2]), Number(m[3]), m[4]!, s), s });
  }
  return out;
}

/** Reef bumps sitting on the seabed between x1 and x2. */
export function reef(x1: number, x2: number, seabedY: number): string {
  if (x2 - x1 < 20) return '';
  const w = x2 - x1;
  const d = `M${n(x1)} ${n(seabedY)} Q${n(x1 + w * 0.15)} ${n(seabedY - 22)} ${n(x1 + w * 0.3)} ${n(seabedY - 10)} Q${n(x1 + w * 0.45)} ${n(seabedY - 34)} ${n(x1 + w * 0.62)} ${n(seabedY - 14)} Q${n(x1 + w * 0.8)} ${n(seabedY - 28)} ${n(x2)} ${n(seabedY)} Z`;
  return (
    `<path d="${d}" fill="${COLOURS.reef}"/>` +
    `<circle cx="${n(x1 + w * 0.45)}" cy="${n(seabedY - 24)}" r="4" fill="${COLOURS.coral}"/>` +
    `<circle cx="${n(x1 + w * 0.78)}" cy="${n(seabedY - 18)}" r="3" fill="${COLOURS.warn}"/>`
  );
}
