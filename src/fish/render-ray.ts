// CP9c ray / guitarfish / wedgefish drawing (PLAN-SPECIES step 11): seen from above, nose LEFT, tail right.
// Fish chunk only (know-and-release species). Same rules as the fish renderer: pure strings, deterministic, 1 decimal,
// viewBox 120×60. Animated part (standalone drawing only): `.tk-wing` (disc, scaleY around the centre line).
import type { Species } from '../types';
import type { RayParams } from './params';
import { fishParts } from './render';
import { cubic, dots, EDGE, f1, fit, INK, op, P, type PartIds, type Parts, type Pt, rng, spriteOf, svgOf } from './geom';

type Seg = [Pt, Pt, Pt]; // c1, c2, end

const flip = (p: Pt): Pt => [p[0], -p[1]];

export function rayParts(p: RayParams, ids: PartIds, seedKey: string, thumb = false): Parts {
  const rnd = rng(seedKey);
  const L = 100;
  const hw = (50 * p.discW) / p.discL;
  const sn = p.snout;
  const long = p.form === 'shovel' || p.form === 'wedge';
  const tl = p.tailLen * L;
  // upper half of the outline from the snout tip (0, 0); the lower half mirrors it
  let start: Pt = [0, 0];
  let segs: Seg[];
  switch (p.form) {
    case 'oval':
      segs = [
        [[L * 0.05 * (1 - sn), -hw * 0.6], [L * 0.2, -hw], [L * 0.48, -hw]],
        [[L * 0.78, -hw], [L, -hw * 0.6], [L, 0]],
      ];
      break;
    case 'diamond':
      segs = [
        [[L * 0.14, -hw * (0.45 - 0.25 * sn)], [L * 0.3, -hw * 0.85], [L * 0.52, -hw]],
        [[L * 0.7, -hw * 0.85], [L * 0.92, -hw * 0.3], [L, 0]],
      ];
      break;
    case 'eagle':
      start = [L * 0.12, 0];
      segs = [
        [[L * 0.12, -hw * 0.25], [L * 0.38, -hw * 0.75], [L * 0.6, -hw]],
        [[L * 0.62, -hw * 0.55], [L * 0.82, -hw * 0.12], [L * 0.9, 0]],
      ];
      break;
    default: {
      // guitarfish (rounded shovel) / wedgefish (pointed wedge): a flat head + pectoral disc, then a shark-like trunk
      const tw = hw * 0.3;
      segs = [
        [[L * 0.08 * (1 - sn), -hw * (0.5 - 0.4 * sn)], [L * 0.3, -hw * 0.85], [L * 0.62, -hw]],
        [[L * 0.8, -hw * 1.02], [L * 0.86, -tw * 1.3], [L, -tw]],
        [[L + tl * 0.4, -tw * 0.85], [L + tl * 0.8, -tw * 0.45], [L + tl, -tw * 0.25]],
      ];
    }
  }
  const up = segs.map((s) => `C${P(s[0])} ${P(s[1])} ${P(s[2])}`).join('');
  const rev: Seg[] = [];
  let prev = start;
  const pts: Pt[] = [];
  for (const s of segs) {
    pts.push(...cubic(prev, s[0], s[1], s[2], 8));
    rev.unshift([flip(s[1]), flip(s[0]), flip(prev)]);
    prev = s[2];
  }
  const end = prev;
  const down = rev.map((s) => `C${P(s[0])} ${P(s[1])} ${P(s[2])}`).join('');
  const bodyD = `M${P(start)}${up}L${P(flip(end))}${down}Z`;
  const poly = [...pts, ...pts.map(flip).reverse()];

  // tail: a tapering whip (stingrays, eagle ray) or a shark-like caudal fin (guitarfish, wedgefish)
  const tx = long ? end[0] : L * (p.form === 'eagle' ? 0.86 : 0.96);
  const tend = long ? tx + 14 : tx + tl;
  let tail = long
    ? `M${P([tx - 2, -2])}L${P([tend, -9])}L${P([tend - 6, 0])}L${P([tend - 2, 5])}L${P([tx - 2, 2])}Z`
    : `M${P([tx, -2.4])}L${P([tend, 0])}L${P([tx, 2.4])}Z`;
  if (p.tailFold === 'ribbon') tail += `M${P([tx + tl * 0.3, 0])}Q${P([tx + tl * 0.65, -hw * 0.1])} ${P([tend, 0])}Q${P([tx + tl * 0.65, hw * 0.1])} ${P([tx + tl * 0.3, 0])}Z`;
  if (p.tailFold === 'cow') tail += `M${P([tx + tl * 0.12, 0])}Q${P([tx + tl * 0.3, -hw * 0.3])} ${P([tx + tl * 0.62, 0])}Q${P([tx + tl * 0.3, hw * 0.3])} ${P([tx + tl * 0.12, 0])}Z`;
  const bands = p.tailBands
    ? `<path d="M${P([tx + tl * 0.15, 0])}H${f1(tend - tl * 0.08)}" stroke="${p.tailBands}" stroke-width="2" stroke-dasharray="${f1(tl * 0.04)} ${f1(tl * 0.04)}" stroke-opacity="1"/>`
    : '';
  // pelvic fins + 2 dorsal fins on the trunk (seen from above: dark ridges on the centre line)
  const pel = long ? `M${P([L * 0.98, -hw * 0.28])}l7 -${f1(hw * 0.12)}l2 ${f1(hw * 0.14)}ZM${P([L * 0.98, hw * 0.28])}l7 ${f1(hw * 0.12)}l2 -${f1(hw * 0.14)}Z` : '';
  const dors = p.dorsals
    ? `<path d="M${P([L + tl * 0.08, 0])}h${f1(tl * 0.16)}M${P([L + tl * 0.52, 0])}h${f1(tl * 0.12)}" stroke="${p.c.edge}" stroke-width="${f1(hw * 0.12 + 1)}" stroke-linecap="round" stroke-opacity="1"/>`
    : '';

  // eyes (+ spiracles behind them); eagle ray: on the sides of the head
  const head =
    p.form === 'eagle'
      ? `<path d="M${P([L * 0.16, -hw * 0.14])}C${P([L * 0.02, -hw * 0.15])} ${P([-L * 0.1, -hw * 0.09])} ${P([-L * 0.12, 0])}C${P([-L * 0.1, hw * 0.09])} ${P([L * 0.02, hw * 0.15])} ${P([L * 0.16, hw * 0.14])}Z" fill="${p.c.back}"/>`
      : '';
  const ex = p.form === 'eagle' ? 0 : long ? L * 0.3 : L * 0.22;
  const ey = p.form === 'eagle' ? hw * 0.08 : hw * (long ? 0.13 : 0.18);
  const er = p.form === 'eagle' ? hw * 0.035 : Math.max(2, hw * 0.05);
  const eyes =
    `<path d="M${P([ex, -ey])}h0M${P([ex, ey])}h0" stroke="${INK}" stroke-width="${f1(er * 2)}" stroke-linecap="round" stroke-opacity="1"/>` +
    (p.form === 'eagle' || thumb ? '' : `<path d="M${P([ex + er * 2.6, -ey])}h0M${P([ex + er * 2.6, ey])}h0" stroke="${INK}" stroke-width="${f1(er * 1.2)}" stroke-linecap="round" stroke-opacity=".6"/>`);

  // patterns (clipped to the disc)
  const box: [number, number, number, number] = [0, -hw, long ? end[0] : L, hw];
  const pat: string[] = [];
  for (const k of p.pattern ?? []) {
    const a = op(k.a ?? 0.9);
    if (k.k === 'mask') {
      pat.push(`<path d="M${P([ex, -hw * 0.45])}Q${P([ex - 4, 0])} ${P([ex, hw * 0.45])}" stroke="${k.c}" stroke-width="${f1(k.r ?? hw * 0.2)}" stroke-linecap="round" stroke-opacity="${a}" fill="none"/>`);
      continue;
    }
    const gap = k.gap ?? (k.k === 'pepper' ? 6 : 9);
    const r = k.r ?? (k.k === 'pepper' ? 1 : 2.2);
    const d = dots(poly, box, gap, rnd, k.k === 'reticulate');
    if (d) pat.push(`<path d="${d}" stroke="${k.c}" stroke-width="${f1(r * 2)}" stroke-linecap="round" stroke-opacity="${a}"/>`);
  }

  const left = p.form === 'eagle' ? -L * 0.12 - 1 : -1;
  const right = tend + 1;
  const t = fit(left, -hw - 1, right, hw + 1);
  const defs =
    `<radialGradient id="${ids.g}" cx=".4"><stop offset=".5" stop-color="${p.c.back}"/><stop offset="1" stop-color="${p.c.edge}"/></radialGradient>` +
    `<path id="${ids.b}" d="${bodyD}"/><clipPath id="${ids.c}"><use href="#${ids.b}"/></clipPath>`;
  // sprite mode: no wing group and no spiracles (size budget; too small to see in a 110 px card)
  const wing = thumb ? '' : '<g class="tk-wing">';
  const body =
    `<g transform="${t}" ${EDGE}>` +
    `<path d="${tail}${pel}" fill="${p.c.tail}"/>${bands}${head}` +
    `${wing}<use href="#${ids.b}" fill="url(#${ids.g})"/><g clip-path="url(#${ids.c})" fill="none" stroke="none">${pat.join('')}</g>${thumb ? '' : '</g>'}` +
    `${dors}${eyes}</g>`;
  return { defs, body };
}

/** A standalone ray drawing (detail tank). */
export function raySvg(p: RayParams, o: { idPrefix: string; label: string; seed?: string }): string {
  return svgOf(rayParts(p, { g: `${o.idPrefix}-g`, c: `${o.idPrefix}-c`, b: `${o.idPrefix}-b` }, o.seed ?? o.idPrefix), o.label);
}

/** The know-and-release sprite (rays: top view; the shark: side view), symbols `#fish-{id}` like the main sprite. */
export function releaseSprite(list: readonly Species[]): string {
  const entries: { id: string; parts: (ids: PartIds) => Parts }[] = [];
  for (const sp of list) {
    const fp = sp.fish;
    const art = sp.art;
    if (fp) entries.push({ id: sp.id, parts: (ids) => fishParts(fp, ids, sp.id, true) });
    else if (art?.k === 'ray') entries.push({ id: sp.id, parts: (ids) => rayParts(art, ids, sp.id, true) });
  }
  return spriteOf('fish-sprite-rel', entries);
}
