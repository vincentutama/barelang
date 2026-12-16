// CP7b: the diagram hotspot layer (screen viewer only). Pure; no DOM. The tap → group table is in hot-target.ts.

// ---- hot layer (SVG) ----

export interface HotBox {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const HOT_MIN = 48;
export const HOT_COLOUR = '#B8E2EE';

/** Union of boxes (any may be null/undefined). */
export function unionBox(...bs: ({ x1: number; y1: number; x2: number; y2: number } | null | undefined)[]): {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
} {
  const ok = bs.filter((b): b is NonNullable<typeof b> => !!b);
  return {
    x1: Math.min(...ok.map((b) => b.x1)),
    y1: Math.min(...ok.map((b) => b.y1)),
    x2: Math.max(...ok.map((b) => b.x2)),
    y2: Math.max(...ok.map((b) => b.y2)),
  };
}

/** Grow one axis to ≥ HOT_MIN around its centre, then shift it inside [0, max]. */
function fit(a: number, b: number, max: number): [number, number] {
  let lo = Math.min(a, b);
  let hi = Math.max(a, b);
  if (hi - lo < HOT_MIN) {
    const c = (lo + hi) / 2;
    lo = c - HOT_MIN / 2;
    hi = c + HOT_MIN / 2;
  }
  if (hi - lo > max) return [0, max];
  if (lo < 0) [lo, hi] = [0, hi - lo];
  if (hi > max) [lo, hi] = [lo - (hi - max), max];
  return [lo, hi];
}

/** The last group of a screen diagram: transparent rects (≥ 48×48, inside the viewBox), first = lowest in hit order. */
export function hotLayer(boxes: readonly HotBox[], w: number, h: number): string {
  const rects = boxes
    .map((b) => {
      // whole units, grown outwards (floor/ceil) so a rect never shrinks under 48 nor leaves the integer viewBox
      const [x1, x2] = fit(b.x1, b.x2, w).map((v, i) => (i ? Math.ceil(v) : Math.floor(v))) as [number, number];
      const [y1, y2] = fit(b.y1, b.y2, h).map((v, i) => (i ? Math.ceil(v) : Math.floor(v))) as [number, number];
      return `<rect data-hot="${b.id}" x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="4" fill="${HOT_COLOUR}" fill-opacity="0" stroke="${HOT_COLOUR}" stroke-opacity="0" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    })
    .join('');
  return `<g data-hot-layer="1">${rects}</g>`;
}
