// Parametric SVG fish (PLAN 4.CP7 7a): one renderer for picker thumbnails, glossary cards and the swim tank.
// Pure strings, deterministic (seeded LCG from the species id; no Math.random), 1-decimal numbers.
// Fish SVGs are UI art, NOT diagram/export SVGs: CSS vars and classes are allowed here and they never enter the PNG.
import type { Species } from '../types';
import type { CephParams, FishParams, TailKind } from './params';
import { cubic, dedupe, EDGE, f1, INK, interp, isThumbQ, op, P, type PartIds, type Parts, type Pt, rng, spriteOf, svgOf } from './geom';
import { cephParts } from './render-ceph';
import { withArt } from '../data/species-art';

export { fishUse } from './use';

export const FISH_VB = { w: 120, h: 60 } as const;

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

const pelLen = (D: number, pecL: number): number => Math.min(pecL, D * 0.45);

/** CP9c heterocercal shark tail: a long upper lobe swept back, a short lower lobe, a notch near the upper tip. */
function sharkTail(xp: number, pd: number, th: number): string {
  const h = pd / 2;
  return `M${P([xp, -h])}Q${P([xp + 10, -th * 0.6])} ${P([100, -th * 1.25])}L${P([97, -th * 1.02])}L${P([xp + 6, 0])}L${P([xp + 12, th * 0.75])}Q${P([xp + 6, th * 0.3])} ${P([xp, h])}Z`;
}
/** D1: the upper-lobe cap is cut across the whole lobe (a point on the leading edge's curve, the tip, the notch, a point
 *  on the trailing edge), so it reads as clearly as the lower-lobe tip at tank and thumbnail size. */
function sharkTailTips(xp: number, pd: number, th: number): string {
  const h = pd / 2;
  const t = 0.78;
  const q = (a: number, b: number, c: number): number => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c;
  const lead: Pt = [q(xp, xp + 10, 100), q(-h, -th * 0.6, -th * 1.25)];
  const f = 0.26;
  const trail: Pt = [97 + (xp + 6 - 97) * f, -th * 1.02 * (1 - f)];
  return `M${P(lead)}L${P([100, -th * 1.25])}L${P([97, -th * 1.02])}L${P(trail)}ZM${P([xp + 12, th * 0.75])}L${P([xp + 9.5, th * 0.48])}L${P([xp + 8.2, th * 0.52])}Z`;
}

/** `thumb`: sprite mode — whole-unit coordinates and no animation classes (only the standalone drawing animates). */
export function fishParts(p: FishParams, ids: PartIds, seedKey: string, thumb = false): Parts {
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
  const thMax = p.heterocercal ? th * 1.25 : p.tail === 'lunate' ? th * 1.1 : th;
  const tail = p.heterocercal ? sharkTail(xp, pd, th) : tailPath(p.tail, xp, pd, th);
  const fil = p.filament
    ? `<path d="M${P([100, -th])}q8 -3 ${f1(p.filament)} -2" fill="none" stroke="${p.c.tail ?? p.c.fin}" stroke-width="1.1" stroke-opacity="1" stroke-linecap="round"/>`
    : '';

  // fins
  const fins: string[] = [];
  const tipD: string[] = []; // CP9c shark: fin tips (k ≥ .62) and the pale band under the 1st-dorsal tip (.42 ≤ k < .62)
  let bandD = '';
  for (const [a, b, hgt, notch] of p.dorsal) {
    const xa = a * Lb;
    const xb = b * Lb;
    const H = hgt * 100;
    const pts: string[] = [];
    const nd = isThumbQ() ? 6 : 9;
    for (let i = 0; i <= nd; i++) {
      const t = i / nd;
      const x = xa + (xb - xa) * t;
      let k = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.6;
      if (notch && t > notch - 0.07 && t < notch + 0.07) k *= 0.45;
      pts.push(P([x, topY(x) - H * k]));
    }
    if (p.tips) {
      const cap = (lo: number, hi: number): string => {
        const q: string[] = [];
        for (let i = 0; i <= nd; i++) {
          const t = i / nd;
          const k = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.6;
          if (k >= lo) q.push(P([xa + (xb - xa) * t, topY(xa + (xb - xa) * t) - H * Math.min(k, hi)]));
        }
        return q.length > 1 ? `M${dedupe(q).join('L')}Z` : '';
      };
      tipD.push(cap(0.62, 1));
      if (p.tips.band && !bandD) bandD = cap(0.42, 0.62);
    }
    fins.push(`M${P([xa, topY(xa) + 1])}L${dedupe([...pts, P([xb, topY(xb) + 1])]).join(' ')}Z`);
  }
  if (p.anal) {
    const [a, b, hgt] = p.anal;
    const xa = a * Lb;
    const xb = b * Lb;
    const H = hgt * 100;
    const pts: string[] = [];
    const na = isThumbQ() ? 5 : 7;
    for (let i = 0; i <= na; i++) {
      const t = i / na;
      const x = xa + (xb - xa) * t;
      pts.push(P([x, botY(x) + H * Math.sin(Math.PI * Math.min(1, t * 1.2)) ** 0.6]));
    }
    if (p.tips) tipD.push(`M${P([xa + (xb - xa) * 0.3, botY(xa + (xb - xa) * 0.3) + H * 0.75])}L${P([xa + (xb - xa) * 0.45, botY(xa + (xb - xa) * 0.45) + H * 1.02])}L${P([xa + (xb - xa) * 0.62, botY(xa + (xb - xa) * 0.62) + H * 0.8])}Z`);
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
  const pecTip = p.tips
    ? `<path d="M${P([pecX + pecL * 0.72, pecY - pecL * 0.1])}l${f1(pecL * 0.28)} ${f1(pecL * 0.15)}l${f1(-pecL * 0.2)} ${f1(pecL * 0.02)}Z" fill="${p.tips.c}"/>`
    : '';
  if (p.tips) {
    // pelvic tip (the pectoral tip sits in the pectoral group, above the body)
    tipD.push(`M${P([Lb * 0.3 + pelLen(D, pecL) * 0.4, botY(Lb * 0.3) - 1 + pelLen(D, pecL) * 0.2])}l${f1(pelLen(D, pecL) * 0.2)} ${f1(pelLen(D, pecL) * 0.1)}l${f1(-pelLen(D, pecL) * 0.05)} ${f1(-pelLen(D, pecL) * 0.12)}Z`);
  }
  const pec = `<path d="M${P([pecX, pecY])}q${f1(pecL * 0.5)} ${f1(-pecL * 0.32)} ${f1(pecL)} ${f1(pecL * 0.05)}q${f1(-pecL * 0.5)} ${f1(pecL * 0.22)} ${f1(-pecL)} ${f1(-pecL * 0.05)}Z" fill="${p.c.fin}"/>${pecTip}`;
  const pelX = Lb * 0.3;
  const pelL = pelLen(D, pecL);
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
  const gill = p.gills
    ? `<path d="${[0, 1, 2, 3, 4].map((i) => `M${P([gx - 4 + i * 2.2, -Dt * 0.3])}l-.6 ${f1(D * 0.3)}`).join('')}" stroke="${INK}" stroke-width=".7" stroke-opacity=".5"/>`
    : `<path d="M${P([gx, topY(gx) + 2])}Q${P([gx + D * 0.12, Db * 0.1])} ${P([gx - 1, botY(gx) - 2])}" stroke="${INK}" stroke-width=".8" stroke-opacity=".45"/>`;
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
    `<g${cls('f-tail')}><path d="${tail}" fill="${p.c.tail ?? p.c.fin}"/>${fil}${p.tips && p.heterocercal ? `<path d="${sharkTailTips(xp, pd, th)}" fill="${p.tips.c}"/>` : ''}</g>` +
    `<g${cls('f-body')}><path d="${fins.join('')}" fill="${p.c.fin}"/>${p.tips ? `<path d="${tipD.join('')}" fill="${p.tips.c}"/>` : ''}${bandD ? `<path d="${bandD}" fill="${p.tips!.band}"/>` : ''}<use href="#${ids.b}" fill="url(#${ids.g})"/>` +
    `<g clip-path="url(#${ids.c})" fill="none" stroke="none">${m.join('')}${gill}${opSpot}</g>${jaw}${lips}${mouth}${eye}</g>` +
    (thumb ? pec : `<g class="f-pec">${pec}</g>`) + '</g>';
  return { defs, body };
}

/** A standalone fish drawing (glossary detail, swim tank). `seed` defaults to idPrefix (spot jitter). */
export function fishSvg(p: FishParams, o: { idPrefix: string; label: string; seed?: string }): string {
  return svgOf(fishParts(p, { g: `${o.idPrefix}-g`, c: `${o.idPrefix}-c`, b: `${o.idPrefix}-b` }, o.seed ?? o.idPrefix), o.label);
}

/** A standalone squid / cuttlefish drawing (CP9c; the renderer is in this chunk because they become targets in CP9d). */
export function cephSvg(p: CephParams, o: { idPrefix: string; label: string; seed?: string }): string {
  return svgOf(cephParts(p, { g: `${o.idPrefix}-g`, c: `${o.idPrefix}-c`, b: `${o.idPrefix}-b` }, o.seed ?? o.idPrefix), o.label);
}

/** One hidden sprite for every entry of `list` with a side-view drawing (fish, shark) or a cephalopod drawing: gradients +
 *  clipPaths at the ROOT, one <symbol id="fish-{id}"> each. Rays are added by the Fish view (render-ray.ts, fish chunk). */
export function fishSprite(list: readonly Species[], spriteId = 'fish-sprite'): string {
  const entries: { id: string; parts: (ids: PartIds) => Parts }[] = [];
  for (const entry of list) {
    const sp = withArt(entry); // CP10: target params come from species-art.ts (this chunk), not the entry's species.ts
    const fp = sp.fish;
    const art = sp.art;
    if (fp) entries.push({ id: sp.id, parts: (ids) => fishParts(fp, ids, sp.id, true) });
    else if (art && art.k !== 'ray') entries.push({ id: sp.id, parts: (ids) => cephParts(art, ids, sp.id, true) });
  }
  return spriteOf(spriteId, entries);
}
