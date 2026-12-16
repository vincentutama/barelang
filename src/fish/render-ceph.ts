// CP9c squid / cuttlefish drawing (PLAN-SPECIES step 12): side view, mantle tip LEFT, arms and tentacles trail right.
// Same rules as the fish renderer: pure strings, deterministic (seeded spots), 1-decimal numbers, viewBox 120×60.
// Animated parts (standalone drawing only): `.tk-fin` (squid fins) / `.tk-skirt` (cuttlefish fin fringe).
import type { CephParams } from './params';
import { cubic, dots, EDGE, f1, fit, INK, P, type PartIds, type Parts, type Pt, rng } from './geom';

export function cephParts(p: CephParams, ids: PartIds, seedKey: string, thumb = false): Parts {
  const rnd = rng(seedKey);
  const ML = p.mantleL * 100;
  const h = (p.mantleD * ML) / 2;
  const squid = p.k === 'squid';
  // mantle outline: a pointed tip (squid) or a rounded oval (cuttlefish); open end at x = ML
  const up: [Pt, Pt, Pt, Pt] = squid
    ? [[0, 0], [ML * 0.22, -h * 0.85], [ML * 0.55, -h], [ML, -h * 0.9]]
    : [[0, 0], [0, -h * 0.85], [ML * 0.2, -h], [ML, -h * 0.85]];
  const dn = up.map(([x, y]) => [x, -y] as Pt) as [Pt, Pt, Pt, Pt];
  const bodyD = `M${P(up[0])}C${P(up[1])} ${P(up[2])} ${P(up[3])}L${P(dn[3])}C${P(dn[2])} ${P(dn[1])} ${P(dn[0])}Z`;
  const poly = [...cubic(...up), ...cubic(...dn).reverse()];

  // fins (above and below the mantle: drawn behind it)
  const fl = p.finL * ML;
  const fw = p.fin === 'rear' ? h * 1.1 : p.fin === 'long' ? h * 0.75 : h * 0.28;
  const x0 = p.fin === 'rear' ? 1 : ML * 0.04;
  const x1 = Math.min(ML, x0 + fl);
  const finHalf = (s: number): string =>
    p.fin === 'rear'
      ? `M${P([x0, -h * 0.1 * s])}L${P([x0 + fl * 0.5, (-h - fw * 0.55) * s])}L${P([x1, -h * 0.9 * s])}Z`
      : `M${P([x0, -h * 0.55 * s])}Q${P([(x0 + x1) / 2, (-h - fw * 2) * s])} ${P([x1, -h * 0.85 * s])}Z`;
  const finD = finHalf(1) + finHalf(-1);
  const finLine = p.c.finLine
    ? `<path d="M${P([x0 + fl * 0.1, -h * 0.85])}Q${P([(x0 + x1) / 2, -h - fw * 0.9])} ${P([x1 - fl * 0.06, -h * 0.92])}M${P([x0 + fl * 0.1, h * 0.85])}Q${P([(x0 + x1) / 2, h + fw * 0.9])} ${P([x1 - fl * 0.06, h * 0.92])}" fill="none" stroke="${p.c.finLine}" stroke-width=".8"/>`
    : '';
  const finCls = thumb ? '' : ` class="${p.fin === 'skirt' ? 'tk-skirt' : 'tk-fin'}"`;

  // head, eye, arms (4 of the 8 seen from the side) and the 2 longer tentacles with clubs
  const hl = ML * (squid ? 0.16 : 0.14);
  const hx = ML + hl / 2;
  const hr = h * (squid ? 0.78 : 0.8);
  const eyeR = p.eye * ML;
  const ax = ML + hl * 0.9;
  const armL = ML * (squid ? 0.42 : 0.38);
  const tenL = ML * (squid ? 0.78 : 0.55);
  let arms = '';
  for (let i = 0; i < 4; i++) {
    const y0 = (-0.6 + i * 0.4) * hr;
    const yt = y0 * 0.35 + (i - 1.5) * 1.2;
    const w = hr * 0.16;
    arms += `M${P([ax, y0 - w])}Q${P([ax + armL * 0.55, y0 * 0.6 - w * 0.6])} ${P([ax + armL * (0.88 + (i % 2) * 0.12), yt])}Q${P([ax + armL * 0.5, y0 * 0.6 + w * 0.6])} ${P([ax, y0 + w])}Z`;
  }
  const tY = hr * 0.12;
  const ten = `<path d="M${P([ax, -tY])}Q${P([ax + tenL * 0.5, -tY * 2.2])} ${P([ax + tenL, -tY * 1.2])}M${P([ax, tY])}Q${P([ax + tenL * 0.5, tY * 2.6])} ${P([ax + tenL * 0.94, tY * 2.2])}" fill="none" stroke="${p.c.mantle}" stroke-width="${f1(hr * 0.09 + 0.4)}" stroke-linecap="round"/>`;
  const clubs = `<path d="M${P([ax + tenL * 0.84, -tY * 1.5])}l${f1(tenL * 0.17)} ${f1(tY * 0.3)}M${P([ax + tenL * 0.78, tY * 2.45])}l${f1(tenL * 0.17)} ${f1(-tY * 0.2)}" stroke="${p.c.mantle}" stroke-width="${f1(hr * 0.22 + 0.6)}" stroke-linecap="round"/>`;

  // chromatophore spots on the mantle (clipped)
  const sp = p.c.spots
    ? `<path d="${dots(poly, [2, -h, ML, h], squid ? 4.2 : 5.5, rnd)}" stroke="${p.c.spots}" stroke-width="${squid ? 1.6 : 2.6}" stroke-linecap="round" stroke-opacity=".75"/>`
    : '';
  const shade = `<path d="M${P([2, h * 0.35])}Q${P([ML * 0.5, h * 1.1])} ${P([ML, h * 0.5])}" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="${f1(h * 0.6)}" fill="none"/>`;

  const right = ax + Math.max(tenL + tenL * 0.08, armL);
  const top = -h - (p.fin === 'rear' ? fw * 0.55 : fw) - 1;
  const t = fit(-1, top, right + 1, -top);
  const defs = `<path id="${ids.b}" d="${bodyD}"/><clipPath id="${ids.c}"><use href="#${ids.b}"/></clipPath>`;
  const body =
    `<g transform="${t}" ${EDGE}>` +
    `<g${finCls}><path d="${finD}" fill="${p.c.mantle}" fill-opacity=".85"/>${finLine}</g>` +
    `${ten}${clubs}<path d="${arms}" fill="${p.c.mantle}"/>` +
    `<ellipse cx="${f1(hx)}" cy="0" rx="${f1(hl * 0.62)}" ry="${f1(hr)}" fill="${p.c.mantle}"/>` +
    `<use href="#${ids.b}" fill="${p.c.mantle}"/><g clip-path="url(#${ids.c})" stroke="none">${sp}${shade}</g>` +
    `<circle cx="${f1(hx)}" cy="${f1(-hr * 0.15)}" r="${f1(eyeR)}" fill="${INK}" stroke="#E8E0C8" stroke-width="${f1(eyeR * 0.35)}" stroke-opacity="1"/></g>`;
  return { defs, body };
}
