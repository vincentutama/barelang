// CP9d egi close-up drawing (lazy chunk; closeup.ts wraps it in the root). Same SVG rules as every diagram:
// presentation attributes, literal hex, prefixed ids, text ≥ 15.
import type { EgiRig, Tackle } from '../types';
import { egiFallSeconds } from '../physics';
import { egiGrams, egiSpm, gradeText, spmText } from '../data/egi';
import { RIG_LABELS } from '../data/rigs';
import { COLOURS, breakMark, grad2, line, n, teardropSinker, text, textBox } from './shared';
import type { Box } from './shared';
import { unionBox } from '../hot';
import type { HotBox } from '../hot';
import { EGI_HI, EGI_LO, egiLabel } from './egi';

const CLOTH = '#7A3A1E';
const FEATHER = '#F3E9DE';
const fmt = (x: number, dp = 1) => String(Number(x.toFixed(dp)));

function mainLabel(t: Tackle): string {
  return t.main.kind === 'pe' ? `PE ${t.main.rating} braid` : `${t.main.rating} lb mono`;
}

const seg = (x1: number, y1: number, x2: number, y2: number): Box => ({
  x1: Math.min(x1, x2) - 4,
  y1: Math.min(y1, y2) - 4,
  x2: Math.max(x1, x2) + 4,
  y2: Math.max(y1, y2) + 4,
});
const hb = (id: string, ...bs: (Box | null | undefined)[]): HotBox => ({ id, ...unionBox(...bs) });

/** The egi body, nose LEFT at (nx, ny), body length L: shrimp outline, cloth hatching, eye, side feathers, keel, kanna. */
function egiBody(nx: number, ny: number, L: number, p: string, keel: boolean): { svg: string; body: Box; kanna: Box; keel: Box } {
  const x0 = nx + 6;
  const X = (u: number) => x0 + u * L;
  const top = (u: number) => ny - L * 0.15 * (u < 0.3 ? Math.sin(((u / 0.3) * Math.PI) / 2) : 1 - (0.85 * (u - 0.3)) / 0.7);
  const bot = (u: number) => ny + L * 0.08 * (u < 0.25 ? Math.sin(((u / 0.25) * Math.PI) / 2) : 1 - (0.7 * (u - 0.25)) / 0.75);
  const N = 14;
  const up: string[] = [];
  const dn: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    up.push(`${n(X(u))} ${n(top(u))}`);
    dn.push(`${n(X(1 - u))} ${n(bot(1 - u))}`);
  }
  let s = '';
  // lead keel under the head (drawn first: the body overlaps its top edge)
  const kx1 = X(0.04);
  const kx2 = X(0.3);
  const ky = bot(0.12) + L * 0.07;
  if (keel) {
    s += `<path d="M${n(kx1)} ${n(bot(0.04))} L${n(X(0.1))} ${n(ky)} L${n(kx2)} ${n(bot(0.3) + L * 0.02)} L${n(kx2)} ${n(bot(0.3) - 2)} Z" fill="${COLOURS.lead}" stroke="${COLOURS.metal}" stroke-width="1"/>`;
  }
  s += `<path d="M${up.join(' L')} L${dn.join(' L')} Z" fill="url(#${p}-egi)" stroke="${COLOURS.white}" stroke-opacity="0.6" stroke-width="1.2"/>`;
  // cloth hatching (diagonal weave), kept inside the outline
  let hatch = '';
  for (let u = 0.1; u <= 0.86; u += 0.06) {
    const v = u + 0.07;
    hatch += `M${n(X(u))} ${n(top(u) + 2)} L${n(X(v))} ${n(bot(v) - 2)} `;
  }
  s += `<path d="${hatch.trim()}" fill="none" stroke="${CLOTH}" stroke-opacity="0.55" stroke-width="1"/>`;
  // side feathers, swept back
  for (const [u, k] of [
    [0.36, 1],
    [0.48, 0.85],
  ] as const) {
    const fx = X(u);
    const fy = (top(u) + ny) / 2;
    s += `<path d="M${n(fx)} ${n(fy)} Q${n(fx + L * 0.1 * k)} ${n(fy - L * 0.05)} ${n(fx + L * 0.2 * k)} ${n(fy + L * 0.03)} Q${n(fx + L * 0.09 * k)} ${n(fy + L * 0.02)} ${n(fx)} ${n(fy)} Z" fill="${FEATHER}" stroke="${CLOTH}" stroke-width="1"/>`;
  }
  // eye near the head
  const ex = X(0.13);
  const ey = (top(0.13) + bot(0.13)) / 2 - 2;
  const er = Math.max(4, L * 0.035);
  s += `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(er)}" fill="${COLOURS.white}" stroke="${CLOTH}" stroke-width="1"/><circle cx="${n(ex - 1)}" cy="${n(ey)}" r="${n(er * 0.55)}" fill="${COLOURS.ground}"/>`;
  // line eye at the nose
  s += `<circle cx="${n(nx)}" cy="${n(ny)}" r="3" fill="none" stroke="${COLOURS.metal}" stroke-width="1.5"/>`;
  // kanna: a short stem with two crowns of barbless spikes, swept forward
  const xt = X(1);
  s += line(xt - 2, ny, xt + 22, ny, COLOURS.metal, 2);
  let spikes = '';
  for (const cx of [xt + 9, xt + 20]) {
    for (const a of [-70, -45, -20, 20, 45, 70]) {
      const r = (a * Math.PI) / 180;
      spikes += `M${n(cx)} ${n(ny)} L${n(cx - 7 * Math.cos(r) + 1)} ${n(ny + 9 * Math.sin(r))} `;
    }
  }
  s += `<path d="${spikes.trim()}" fill="none" stroke="${COLOURS.metal}" stroke-width="1.5" stroke-linecap="round"/>`;
  return {
    svg: s,
    body: { x1: nx - 4, y1: top(0.3), x2: xt, y2: bot(0.25) },
    kanna: { x1: xt, y1: ny - 10, x2: xt + 24, y2: ny + 10 },
    keel: { x1: kx1, y1: bot(0.2), x2: kx2, y2: ky },
  };
}

/** Close-up of the egi rig (360×480 content, root added by closeup.ts). */
export function egiCloseupPart(r: EgiRig, t: Tackle, depthM: number, p: string): { label: string; defs: string; body: string; hot: HotBox[] } {
  const NX = 60;
  const NY = 250;
  const L = 56 * r.grade;
  const tr = r.method === 'tiprun';
  let b = '';
  // PE → knot → leader (not to scale) → snap at the nose eye
  b += line(NX, 4, NX, 56, COLOURS.chartreuse, 2) + text(NX + 12, 24, mainLabel(t), { size: 15, fill: COLOURS.muted });
  b += `<ellipse cx="${NX}" cy="60" rx="4" ry="6" fill="${COLOURS.chartreuse}" stroke="${COLOURS.leader}" stroke-width="1.5"/>`;
  b += text(NX + 12, 64, 'FG knot', { size: 15, fill: COLOURS.muted });
  const snapTop = NY - 26;
  b += line(NX, 66, NX, snapTop, COLOURS.leader, 2) + breakMark(NX, 140);
  const leaderText = `leader ${t.leader.lengthM} m, ${t.leader.lb} lb`;
  b += text(NX + 16, 132, leaderText, { size: 15 });
  b += text(NX + 16, 148, 'not to scale', { size: 15, fill: COLOURS.muted });
  b += `<path d="M${NX} ${snapTop} C${NX - 6} ${snapTop + 6} ${NX - 6} ${NY - 8} ${NX} ${NY - 3} C${NX + 5} ${NY - 8} ${NX + 5} ${snapTop + 8} ${NX + 1} ${snapTop + 4}" fill="none" stroke="${COLOURS.metal}" stroke-width="1.5"/>`;
  b += text(NX - 10, snapTop + 16, 'snap', { size: 15, fill: COLOURS.muted, anchor: 'end' });
  const withSinker = tr && r.sinkerG > 0;
  const e = egiBody(NX, NY, L, p, !withSinker);
  b += e.svg;
  // keel / TR sinker + kanna labels (row 1), then the egi line and its notes
  const row1 = NY + 86;
  let lowBox: Box;
  let lowLabel: Box;
  let lowId: string;
  if (withSinker) {
    const sx = NX + 6 + L * 0.12;
    const sy = e.keel.y1 + 4;
    b += line(sx, sy - 6, sx, sy + 6, COLOURS.metal, 1.5);
    b += teardropSinker(sx, sy + 4, 30, `${p}-lead`);
    const st = `TR sinker ${r.sinkerG} g`;
    b += text(14, row1, st, { size: 15, weight: 600 });
    lowBox = { x1: sx - 12, y1: sy - 6, x2: sx + 12, y2: sy + 34 };
    lowLabel = textBox(14, row1, 15, 'start', st);
    lowId = 'tr-sinker';
  } else {
    const kt = 'Lead keel';
    const kx = Math.max(14, (e.keel.x1 + e.keel.x2) / 2 - 37);
    b += text(kx, row1, kt, { size: 15 });
    lowBox = e.keel;
    lowLabel = textBox(kx, row1, 15, 'start', kt);
    lowId = 'keel';
  }
  const kannaText = 'Kanna (spikes, no barbs)';
  b += text(350, row1, kannaText, { size: 15, anchor: 'end' });
  const main = egiLabel(r);
  const yMain = NY + 126;
  b += text(14, yMain, main, { size: 16, weight: 600 });
  const notes: string[] = [];
  if (tr) {
    notes.push('Yamashita: sinker ≈ depth × 1 g,', 'line at 45° (ask the boat)');
  } else {
    const spm = egiSpm(r)!;
    notes.push(`≈ ${fmt(egiFallSeconds(depthM, spm), 0)} s to the bottom at ${depthM} m (approx.)`);
  }
  notes.forEach((s, i) => (b += text(14, yMain + 24 + i * 20, s, { size: 15, fill: COLOURS.muted })));
  const hot: HotBox[] = [
    hb('egi', e.body, textBox(14, yMain, 16, 'start', main)),
    hb('braid', seg(NX, 4, NX, 56), textBox(NX + 12, 24, 15, 'start', mainLabel(t)), textBox(NX + 12, 64, 15, 'start', 'FG knot')),
    hb('leader', seg(NX, 70, NX, snapTop + 20), textBox(NX + 16, 132, 15, 'start', leaderText)),
    hb('kanna', e.kanna, textBox(350, row1, 15, 'end', kannaText)),
    hb(lowId, lowBox, lowLabel),
  ];
  const g = egiGrams(r);
  const label =
    `${RIG_LABELS.egi}, ${tr ? 'boat tip-run' : 'casting'}: ${tr ? 'TR egi' : 'egi'} ${gradeText(r.grade)}` +
    (tr ? '' : ` ${r.sink} sinking`) +
    (g !== null ? `, about ${g} g` : '') +
    (tr ? (r.sinkerG ? ` with a ${r.sinkerG} g clip-on sinker` : ', no sinker') : `, about ${spmText(egiSpm(r)!)} s per metre`) +
    `, kanna of barbless spikes, ${t.leader.lengthM} m ${t.leader.lb} lb ${t.leader.material} leader on ${mainLabel(t)} (approx.)`;
  return {
    label,
    defs: grad2(`${p}-egi`, EGI_HI, EGI_LO) + grad2(`${p}-lead`, '#8A9AA2', '#3E4C53'),
    body: b,
    hot,
  };
}
