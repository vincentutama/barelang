// Parametric SVG fish (PLAN 4.CP7 7a): one renderer for picker thumbnails, glossary cards and the swim tank.
// Pure strings, deterministic (seeded LCG from the species id; no Math.random), 1-decimal numbers.
// Fish SVGs are UI art, NOT diagram/export SVGs: CSS vars and classes are allowed here and they never enter the PNG.
import type { Species } from '../types';
import type { FishParams, TailKind } from './params';

export { fishUse } from './use';

export const FISH_VB = { w: 120, h: 60 } as const;

type Pt = [number, number];

/** Coordinate quantum: 10 = 1 decimal (default); the thumbnail sprite draws on whole units (≤ 0.35 px error at
 *  76 px wide) to stay under its size budget. */
let Q = 10;
const f1 = (x: number): number => Math.round(x * Q) / Q;
const P = (a: Pt): string => `${f1(a[0])} ${f1(a[1])}`;
const EDGE = 'stroke="var(--fish-edge, #EAF2F4)" stroke-opacity=".5" stroke-width=".7"';
const INK = '#0B1F2A';

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 16): Pt[] {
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

function interp(pts: Pt[], x: number): number {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    if ((x >= x0 && x <= x1) || (x <= x0 && x >= x1)) return x1 === x0 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1]![1];
}

const dedupe = (pts: string[]): string[] => pts.filter((q, i) => q !== pts[i - 1]);
/** opacity without the leading zero */
const op = (a: number): string => String(a).replace(/^0\./, '.');

/** Park–Miller LCG seeded from a string (FNV-1a). */
function rng(key: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  let seed = (h >>> 0) % 2147483646 || 1;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** Caudal fin outline from the peduncle (xp, depth pd) to x = 100; th = half height of the fin. */
export function tailPath(kind: TailKind, xp: number, pd: number, th: number): string {
  const tl = 100 - xp;
  const X = 100;
  const h = pd / 2;
  const at = (fx: number): number => xp + tl * fx;
  switch (kind) {
    case 'forked':
      return `M${P([xp, -h])}Q${P([at(0.5), -h - th * 0.35])} ${P([X, -th])}L${P([at(0.45), 0])}L${P([X, th])}Q${P([at(0.5), h + th * 0.35])} ${P([xp, h])}Z`;
    case 'lunate':
      return `M${P([xp, -h])}Q${P([at(0.55), -th * 0.55])} ${P([X, -th * 1.1])}Q${P([at(0.5), -th * 0.25])} ${P([at(0.32), 0])}Q${P([at(0.5), th * 0.25])} ${P([X, th * 1.1])}Q${P([at(0.55), th * 0.55])} ${P([xp, h])}Z`;
    case 'rounded':
      // a fan: flares early (no "ball"), round trailing edge
      return `M${P([xp - 1, -h])}C${P([at(0.22), -th * 0.8])} ${P([at(0.62), -th])} ${P([at(0.9), -th * 0.7])}Q${P([X + 1, 0])} ${P([at(0.9), th * 0.7])}C${P([at(0.62), th])} ${P([at(0.22), th * 0.8])} ${P([xp - 1, h])}Z`;
    case 'truncate':
      return `M${P([xp, -h])}L${P([X, -th * 0.9])}L${P([X, th * 0.9])}L${P([xp, h])}Z`;
    case 'emarginate':
      return `M${P([xp, -h])}L${P([X, -th])}Q${P([X - tl * 0.22, 0])} ${P([X, th])}L${P([xp, h])}Z`;
  }
}

interface Parts {
  defs: string;
  body: string;
}

/** `thumb`: sprite mode — whole-unit coordinates and no animation classes (only the standalone drawing animates). */
function parts(p: FishParams, ids: { g: string; c: string; b: string }, seedKey: string, thumb = false): Parts {
  const cls = (c: string): string => (thumb ? '' : ` class="${c}"`);
  const rnd = rng(seedKey);
  const D = p.depth * 100;
  const up = p.up ?? 0.55;
  const Dt = D * up;
  const Db = D - Dt;
  const Lb = p.bodyLen ?? 80;
  const xp = Lb;
  const pd = (p.ped ?? 0.09) * 100;
  const px = (p.peak ?? 0.38) * Lb;
  const pxb = px * 1.1;
  const nose = p.nose ?? 0.5;
  const brow = p.brow ?? 0;
  const ny = -D * 0.04;
  const N: Pt = [0, ny];
  const T: Pt = [px, -Dt];
  const PT: Pt = [xp, -pd / 2];
  const PB: Pt = [xp, pd / 2];
  const B: Pt = [pxb, Db];
  const c1: Pt = [
    px * 0.35 * (1 - nose) + (brow < 0 ? px * 0.25 * -brow : 0),
    ny - Dt * (0.2 + 0.55 * nose) * (brow < 0 ? 1 + brow * 0.6 : 1),
  ];
  const c2: Pt = [px * (0.5 - 0.35 * brow), -Dt * (brow > 0 ? 1 + 0.08 * brow : 1)];
  const top1: [Pt, Pt, Pt] = [c1, c2, T];
  const top2: [Pt, Pt, Pt] = [[px + (xp - px) * 0.45, -Dt], [xp - (xp - px) * 0.3, -pd / 2], PT];
  const bot1: [Pt, Pt, Pt] = [[xp - (xp - pxb) * 0.3, pd / 2], [pxb + (xp - pxb) * 0.45, Db], B];
  const bot2: [Pt, Pt, Pt] = [[pxb * 0.4, Db], [px * 0.08 * (1 - nose) + 1, ny + Db * (0.45 + 0.45 * nose)], N];
  const bodyD = `M${P(N)}C${top1.map(P).join(' ')}C${top2.map(P).join(' ')}L${P(PB)}C${bot1.map(P).join(' ')}C${bot2.map(P).join(' ')}Z`;
  const topPts = [...cubic(N, ...top1), ...cubic(T, ...top2)];
  const botPts = [...cubic(PB, ...bot1), ...cubic(B, ...bot2)].reverse();
  const topY = (x: number): number => interp(topPts, x);
  const botY = (x: number): number => interp(botPts, x);

  // tail (+ whip filament on the upper lobe)
  const th = D * 0.5 * (p.tailSize ?? 1);
  const thMax = p.tail === 'lunate' ? th * 1.1 : th;
  const tail = tailPath(p.tail, xp, pd, th);
  const fil = p.filament
    ? `<path d="M${P([100, -th])}q8 -3 ${f1(p.filament)} -2" fill="none" stroke="${p.c.tail ?? p.c.fin}" stroke-width="1.1" stroke-opacity="1" stroke-linecap="round"/>`
    : '';

  // fins
  const fins: string[] = [];
  for (const [a, b, hgt, notch] of p.dorsal) {
    const xa = a * Lb;
    const xb = b * Lb;
    const H = hgt * 100;
    const pts: string[] = [];
    const nd = Q === 1 ? 6 : 9;
    for (let i = 0; i <= nd; i++) {
      const t = i / nd;
      const x = xa + (xb - xa) * t;
      let k = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.6;
      if (notch && t > notch - 0.07 && t < notch + 0.07) k *= 0.45;
      pts.push(P([x, topY(x) - H * k]));
    }
    fins.push(`M${P([xa, topY(xa) + 1])}L${dedupe([...pts, P([xb, topY(xb) + 1])]).join(' ')}Z`);
  }
  if (p.anal) {
    const [a, b, hgt] = p.anal;
    const xa = a * Lb;
    const xb = b * Lb;
    const H = hgt * 100;
    const pts: string[] = [];
    const na = Q === 1 ? 5 : 7;
    for (let i = 0; i <= na; i++) {
      const t = i / na;
      const x = xa + (xb - xa) * t;
      pts.push(P([x, botY(x) + H * Math.sin(Math.PI * Math.min(1, t * 1.2)) ** 0.6]));
    }
    fins.push(`M${P([xa, botY(xa) - 1])}L${dedupe([...pts, P([xb, botY(xb) - 1])]).join(' ')}Z`);
  }
  if (p.finlets) {
    for (let i = 0; i < p.finlets; i++) {
      const x = Lb * 0.8 + i * ((xp - Lb * 0.8) / p.finlets);
      fins.push(`M${P([x, topY(x) + 0.5])}l2.2 -2.2l.4 2.2Z`, `M${P([x, botY(x) - 0.5])}l2.2 2.2l.4 -2.2Z`);
    }
  }
  const pecL = (p.pec ?? 0.13) * 100;
  const pecX = Lb * (p.pecAt ?? 0.27);
  const pecY = Db * 0.15;
  const pec = `<path d="M${P([pecX, pecY])}q${f1(pecL * 0.5)} ${f1(-pecL * 0.32)} ${f1(pecL)} ${f1(pecL * 0.05)}q${f1(-pecL * 0.5)} ${f1(pecL * 0.22)} ${f1(-pecL)} ${f1(-pecL * 0.05)}Z" fill="${p.c.fin}"/>`;
  const pelX = Lb * 0.3;
  const pelL = Math.min(pecL, D * 0.45);
  fins.push(`M${P([pelX, botY(pelX) - 1])}l${f1(pelL * 0.6)} ${f1(pelL * 0.3)}l${f1(-pelL * 0.12)} ${f1(-pelL * 0.3)}Z`);

  // markings (clipped to the body)
  const m: string[] = [];
  for (const k of p.marks) {
    switch (k.k) {
      case 'bars': {
        let d = '';
        const sl = k.slant ?? 0;
        for (let i = 0; i < k.n; i++) {
          const x = (k.from + ((k.to - k.from) * (i + 0.5)) / k.n) * Lb;
          d += `M${P([x + sl, -Dt - 2])}L${P([x - sl, Db + 2])}`;
        }
        m.push(`<path d="${d}" stroke="${k.c}" stroke-width="${f1(k.w)}" stroke-opacity="${op(k.a ?? 0.6)}"${k.wavy ? ' stroke-dasharray="3 1.4"' : ''}/>`);
        break;
      }
      case 'stripes': {
        let d = '';
        for (let i = 0; i < k.n; i++) {
          const y = -Dt * 0.85 + ((Dt * 0.85 + Db * (k.to ?? 0.7)) * (i + 0.5)) / k.n;
          d += `M${P([0, y - 2])}Q${P([Lb * 0.5, y - 3])} ${P([xp + 2, y * 0.25])}`;
        }
        m.push(`<path d="${d}" stroke="${k.c}" stroke-width="${f1(k.w)}" stroke-opacity="${op(k.a ?? 0.6)}"/>`);
        break;
      }
      case 'band':
        m.push(
          `<path d="M${P([k.x1 * Lb, k.y1 * D])}Q${P([Lb * 0.55, ((k.y1 + k.y2) / 2 - 0.04) * D])} ${P([k.x2 * Lb, k.y2 * D])}" stroke="${k.c}" stroke-width="${f1(k.w)}" stroke-linecap="round"${k.a === undefined ? '' : ` stroke-opacity="${op(k.a)}"`}/>`,
        );
        break;
      case 'spots': {
        // round-capped zero-length strokes: one short path for all spots; only spots inside the body are kept
        let d = '';
        for (let x = (k.from ?? 0.05) * Lb; x < (k.to ?? 1) * Lb; x += k.gap) {
          for (let y = -Dt; y < Db; y += k.gap * 0.85) {
            const sx = x + (rnd() - 0.5) * k.gap * 0.6;
            const sy = y + (rnd() - 0.5) * k.gap * 0.6;
            if (sx < 1 || sx > xp || sy < topY(sx) + k.r * 0.5 || sy > botY(sx) - k.r * 0.5) continue;
            d += `M${Math.round(sx)} ${Math.round(sy)}h0`;
          }
        }
        if (d) m.push(`<path d="${d}" stroke="${k.c}" stroke-width="${f1(k.r * 2)}" stroke-linecap="round" stroke-opacity="${op(k.a ?? 0.9)}"/>`);
        break;
      }
      case 'blotch':
        m.push(`<ellipse cx="${f1(k.x * Lb)}" cy="${f1(k.y * D)}" rx="${f1(k.rx)}" ry="${f1(k.ry ?? k.rx)}" fill="${k.c}" fill-opacity="${op(k.a ?? 0.9)}"/>`);
        break;
      case 'lateral': {
        let e = '';
        for (let i = 0; i < k.n; i++) {
          const x = (0.36 + (0.5 * i) / Math.max(1, k.n - 1)) * Lb;
          e += `<ellipse cx="${f1(x)}" cy="${f1(-Dt * 0.25)}" rx="${k.rx}" ry="${k.ry}"/>`;
        }
        m.push(`<g fill="${k.c}" fill-opacity="${op(k.a ?? 0.85)}">${e}</g>`);
        break;
      }
      case 'scutes':
        m.push(`<path d="M${P([Lb * 0.62, -pd * 0.1])}L${P([xp + 1, 0])}" stroke="${k.c}" stroke-width="2.2" stroke-dasharray="1.2 .8" stroke-opacity=".7"/>`);
        break;
    }
  }

  // head
  const eyeR = (p.eye ?? 0.045) * 100;
  const ex = Lb * (p.eyeAt ?? 0.11) + eyeR * 0.3;
  const ey = -Dt * 0.3 + ny;
  const mouthL = { small: 0.04, medium: 0.07, large: 0.11 }[p.mouth ?? 'medium'] * 100;
  const mouth = p.underbite
    ? `<path d="M${P([-2.5, ny + 1.5])}L${P([mouthL, ny + 0.5])}" stroke="${INK}" stroke-width=".9" stroke-opacity=".7"/>`
    : `<path d="M${P([0.6, ny + 0.8])}l${f1(mouthL)} ${f1(mouthL * 0.12)}" stroke="${INK}" stroke-width=".9" stroke-opacity=".7"/>`;
  const lips = p.lips ? `<ellipse cx="1.4" cy="${f1(ny + 0.8)}" rx="2.4" ry="1.8" fill="${p.c.lip ?? p.c.back}"/>` : '';
  const jaw = p.underbite ? `<path d="M${P([0, ny + 1])}L${P([-3, ny + 1.8])}L${P([mouthL * 0.8, ny + 3.4])}Z" fill="${p.c.belly}"/>` : '';
  const gx = Lb * (p.gillAt ?? 0.24);
  const gill = `<path d="M${P([gx, topY(gx) + 2])}Q${P([gx + D * 0.12, Db * 0.1])} ${P([gx - 1, botY(gx) - 2])}" stroke="${INK}" stroke-width=".8" stroke-opacity=".45"/>`;
  const opSpot = p.opSpot ? `<circle cx="${f1(gx - 1)}" cy="${f1(-Dt * 0.45)}" r="1.8" fill="#111111"/>` : '';
  const ring = p.eyeRing ? `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="${f1(eyeR + 1)}" fill="none" stroke="${p.eyeRing}" stroke-width=".9" stroke-opacity="1"/>` : '';
  // one circle: dark pupil + a thick iris stroke (outer edge = eyeR)
  const eye = `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="${f1(eyeR * 0.775)}" fill="${INK}" stroke="${p.c.eye ?? '#E8E0C8'}" stroke-width="${f1(eyeR * 0.45)}" stroke-opacity="1"/>${ring}`;

  // fit into 120×60 with a 2-unit margin
  const dorsalH = Math.max(0, ...p.dorsal.map((d) => d[2] * 100));
  const top = Math.min(-Dt - dorsalH - 2, -thMax - (p.filament ? 3 : 1));
  const bot = Math.max(Db + (p.anal ? p.anal[2] * 100 : 0) + 2 + pecL * 0.2, Db + pelL * 0.3 + 2, thMax + 1);
  const left = p.underbite ? -4 : -1;
  const right = 101 + (p.filament ?? 0) + (p.tail === 'rounded' ? 1 : 0);
  const s = Math.min((FISH_VB.w - 4) / (right - left), (FISH_VB.h - 4) / (bot - top));
  const tx = FISH_VB.w / 2 - ((left + right) / 2) * s;
  const ty = FISH_VB.h / 2 - ((top + bot) / 2) * s;

  // the outline is defined once and used twice (fill + clip): keeps the 25-fish sprite small
  const defs =
    `<linearGradient id="${ids.g}" x2="0" y2="1"><stop stop-color="${p.c.back}"/><stop offset=".58" stop-color="${p.c.mid ?? p.c.belly}"/><stop offset="1" stop-color="${p.c.belly}"/></linearGradient>` +
    `<path id="${ids.b}" d="${bodyD}"/><clipPath id="${ids.c}"><use href="#${ids.b}"/></clipPath>`;
  const body =
    `<g transform="translate(${f1(tx)} ${f1(ty)}) scale(${op(Math.round(s * 1000) / 1000)})" ${EDGE}>` +
    `<g${cls('f-tail')}><path d="${tail}" fill="${p.c.tail ?? p.c.fin}"/>${fil}</g>` +
    `<g${cls('f-body')}><path d="${fins.join('')}" fill="${p.c.fin}"/><use href="#${ids.b}" fill="url(#${ids.g})"/>` +
    `<g clip-path="url(#${ids.c})" fill="none" stroke="none">${m.join('')}${gill}${opSpot}</g>${jaw}${lips}${mouth}${eye}</g>` +
    (thumb ? pec : `<g class="f-pec">${pec}</g>`) + '</g>';
  return { defs, body };
}

/** A standalone fish drawing (glossary detail, swim tank). `seed` defaults to idPrefix (spot jitter). */
export function fishSvg(p: FishParams, o: { idPrefix: string; label: string; seed?: string }): string {
  const { defs, body } = parts(p, { g: `${o.idPrefix}-g`, c: `${o.idPrefix}-c`, b: `${o.idPrefix}-b` }, o.seed ?? o.idPrefix);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FISH_VB.w} ${FISH_VB.h}" role="img" aria-label="${escAttr(o.label)}"><defs>${defs}</defs>${body}</svg>`;
}

/** One hidden sprite for every species: gradients + clipPaths at the ROOT (a <use> clone resolves them there), one
 *  <symbol id="fish-{id}"> each. Never display:none (gradients would vanish), so it is 0×0 and absolutely placed. */
export function fishSprite(list: readonly Species[]): string {
  let defs = '';
  let symbols = '';
  Q = 1;
  try {
    for (const sp of list) {
      const r = parts(sp.fish, { g: `fish-${sp.id}-g`, c: `fish-${sp.id}-c`, b: `fish-${sp.id}-b` }, sp.id, true);
      defs += r.defs;
      symbols += `<symbol id="fish-${sp.id}" viewBox="0 0 ${FISH_VB.w} ${FISH_VB.h}">${r.body}</symbol>`;
    }
  } finally {
    Q = 10;
  }
  return `<svg id="fish-sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><defs>${defs}</defs>${symbols}</svg>`;
}

function escAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
