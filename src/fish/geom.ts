// Shared helpers of the parametric drawings (fish, shark, ray, cephalopod): deterministic, 1-decimal numbers.
// No imports, so every renderer chunk can use it.

export type Pt = [number, number];

/** Coordinate quantum: 10 = 1 decimal (default); sprite mode draws on whole units (see fishSprite). */
let Q = 10;
export const setQ = (q: number): void => {
  Q = q;
};
export const isThumbQ = (): boolean => Q === 1;
export const f1 = (x: number): number => Math.round(x * Q) / Q;
export const P = (a: Pt): string => `${f1(a[0])} ${f1(a[1])}`;
export const EDGE = 'stroke="var(--fish-edge, #EAF2F4)" stroke-opacity=".5" stroke-width=".7"';
export const INK = '#0B1F2A';

export function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 16): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}

export function interp(pts: Pt[], x: number): number {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    if ((x >= x0 && x <= x1) || (x <= x0 && x >= x1)) return x1 === x0 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1]![1];
}

export const dedupe = (pts: string[]): string[] => pts.filter((q, i) => q !== pts[i - 1]);
/** opacity without the leading zero */
export const op = (a: number): string => String(a).replace(/^0\./, '.');

/** Park–Miller LCG seeded from a string (FNV-1a). */
export function rng(key: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  let seed = (h >>> 0) % 2147483646 || 1;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** Even-odd point-in-polygon. */
export function inside(poly: readonly Pt[], x: number, y: number): boolean {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
  }
  return r;
}

/** Fit a box (left, top, right, bottom) into the 120×60 viewBox with a 2-unit margin: the group transform. */
export function fit(left: number, top: number, right: number, bot: number): string {
  const s = Math.min(116 / (right - left), 56 / (bot - top));
  const tx = 60 - ((left + right) / 2) * s;
  const ty = 30 - ((top + bot) / 2) * s;
  return `translate(${f1(tx)} ${f1(ty)}) scale(${op(Math.round(s * 1000) / 1000)})`;
}

/** Jittered dots (round-capped zero-length strokes) inside `poly`: one short path. `hex` = offset rows, no jitter. */
export function dots(poly: readonly Pt[], box: [number, number, number, number], gap: number, rnd: () => number, hex = false): string {
  let d = '';
  let row = 0;
  let lx = 0;
  let ly = 0;
  for (let y = box[1]; y < box[3]; y += gap * 0.87, row++) {
    for (let x = box[0] + (hex && row % 2 ? gap / 2 : 0); x < box[2]; x += gap) {
      const sx = hex ? x : x + (rnd() - 0.5) * gap * 0.6;
      const sy = hex ? y : y + (rnd() - 0.5) * gap * 0.6;
      if (!inside(poly, sx, sy)) continue;
      // relative moves after the first dot: shorter numbers (sprite budget)
      const rx = Math.round(sx);
      const ry = Math.round(sy);
      d += d ? `m${rx - lx} ${ry - ly}h0` : `M${rx} ${ry}h0`;
      lx = rx;
      ly = ry;
    }
  }
  return d;
}

export function escAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Pieces of one drawing: `defs` go to the sprite root (a <use> clone resolves gradients there), `body` is the group. */
export interface Parts {
  defs: string;
  body: string;
}

export type PartIds = { g: string; c: string; b: string };

/** A standalone drawing from its parts. */
export function svgOf(pp: Parts, label: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" role="img" aria-label="${escAttr(label)}"><defs>${pp.defs}</defs>${pp.body}</svg>`;
}

/** One hidden sprite: defs at the ROOT, one <symbol id="fish-{id}"> each. Never display:none (gradients would vanish). */
export function spriteOf(spriteId: string, list: readonly { id: string; parts: (ids: PartIds) => Parts }[]): string {
  let defs = '';
  let symbols = '';
  setQ(1);
  try {
    for (const e of list) {
      const r = e.parts({ g: `fish-${e.id}-g`, c: `fish-${e.id}-c`, b: `fish-${e.id}-b` });
      defs += r.defs;
      symbols += `<symbol id="fish-${e.id}" viewBox="0 0 120 60">${r.body}</symbol>`;
    }
  } finally {
    setQ(10);
  }
  return `<svg id="${spriteId}" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><defs>${defs}</defs>${symbols}</svg>`;
}
