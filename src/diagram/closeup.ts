// Rig close-up SVG (spec §7.2, PLAN CP3b). Pure string builder, fixed 360×480 viewBox for every rig kind.
import type { AppState, FloatRig, JigRig, PaternosterRig, Tackle } from '../types';
import { DENSITY } from '../physics';
import { JIG_COLOURS, RIG_LABELS } from '../data/rigs';
import {
  COLOURS,
  assistHooks,
  baitfish,
  ballSinker,
  breakMark,
  circleHook,
  cutFish,
  dimH,
  dimV,
  float,
  grad2,
  jig,
  line,
  n,
  prawn,
  skirt,
  splitRing,
  squidStrip,
  svgRoot,
  swivel,
  teardropSinker,
  text,
  textBox,
  trebleHook,
} from './shared';
import { hotLayer, unionBox } from '../hot';
import type { egiCloseupPart as EgiPart } from './egi-closeup';
import type { HotBox } from '../hot';

export const CLOSEUP_W = 360;
export const CLOSEUP_H = 480;

const SEABED_Y = 446;
/** Circle hook size on the paternoster (G5: big enough to show the inward point on a phone). */
const HOOK = 28;

/** ½, ¾ … for sinker ounces. */
export function fmtOz(oz: number): string {
  const whole = Math.floor(oz);
  const frac = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[oz - whole];
  if (oz === whole) return String(whole);
  return frac ? `${whole || ''}${frac}` : String(oz);
}

/** Jig body length in px ∝ cube root of volume (grams / density). */
export function jigLengthPx(grams: number, density: number): number {
  return Math.min(190, Math.max(40, 64 * Math.cbrt(grams / density)));
}

function darken(hex: string, k = 0.45): string {
  const v = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.round(((v >> s) & 255) * (1 - k));
  return `#${[ch(16), ch(8), ch(0)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

function halo(id: string): string {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${COLOURS.chartreuse}" stop-opacity="0.45"/><stop offset="1" stop-color="${COLOURS.chartreuse}" stop-opacity="0"/></radialGradient>`;
}

function seabed(): string {
  return (
    `<rect x="0" y="${SEABED_Y}" width="${CLOSEUP_W}" height="${CLOSEUP_H - SEABED_Y}" fill="${COLOURS.seabed}"/>` +
    line(0, SEABED_Y, CLOSEUP_W, SEABED_Y, COLOURS.sand, 2) +
    text(CLOSEUP_W - 10, CLOSEUP_H - 12, 'seabed', { size: 15, fill: COLOURS.muted, anchor: 'end' })
  );
}

type Part = { label: string; defs: string; body: string; hot: HotBox[] };
type B = { x1: number; y1: number; x2: number; y2: number };
/** A box around a vertical or horizontal stretch of line (± 4 units). */
const seg = (x1: number, y1: number, x2: number, y2: number): B => ({
  x1: Math.min(x1, x2) - 4,
  y1: Math.min(y1, y2) - 4,
  x2: Math.max(x1, x2) + 4,
  y2: Math.max(y1, y2) + 4,
});
const hb = (id: string, ...bs: (B | null | undefined)[]): HotBox => ({ id, ...unionBox(...bs) });
/** The label + line of a dimV (same geometry as shared.dimV). */
const dimVBox = (x: number, y1: number, y2: number, label: string, side: 'l' | 'r', gap = 6): B =>
  unionBox(seg(x, y1, x, y2), textBox(side === 'l' ? x - gap : x + gap, (y1 + y2) / 2 + 4, 15, side === 'l' ? 'end' : 'start', label));

function mainLabel(t: Tackle): string {
  return t.main.kind === 'pe' ? `PE ${t.main.rating} braid` : `${t.main.rating} lb mono`;
}

// ---- Paternoster ----

function paternoster(r: PaternosterRig, t: Tackle, p: string): Part {
  const x0 = 140;
  const y0 = 42; // bottom of the swivel
  const yS = 398; // sinker top
  const total = r.swivelToTopCm + (r.hooks - 1) * r.hookSpacingCm + r.bottomHookToSinkerCm;
  const sc = (yS - y0) / total;
  const hookY = Array.from({ length: r.hooks }, (_, i) => y0 + (r.swivelToTopCm + i * r.hookSpacingCm) * sc);
  const snoodPx = r.snoodCm * sc;
  const wlPx = r.weakLink.on ? Math.min(r.weakLink.cm, r.bottomHookToSinkerCm) * sc : 0;
  let b = '';
  // braid stub + swivel
  b += line(x0, 4, x0, 26, COLOURS.chartreuse, 2) + text(x0 + 10, 18, `${mainLabel(t)} (not to scale)`, { size: 15, fill: COLOURS.muted });
  b += swivel(x0, 26) + text(x0 + 10, 40, 'swivel', { size: 15, fill: COLOURS.muted });
  // G5: the stem under the swivel is the leader (braid → swivel → leader)
  b += text(x0 + 10, y0 + 24, `${t.leader.lb} lb ${t.leader.material} leader`, { size: 15 });
  // rig body (leader material); weak link dashed
  b += line(x0, y0, x0, yS - wlPx, COLOURS.leader, 2);
  if (wlPx > 0) b += line(x0, yS - wlPx, x0, yS, COLOURS.leader, 2, '5 4');
  // vertical dimensions (left)
  const dx = 92;
  b += dimV(dx, y0, hookY[0]!, `${r.swivelToTopCm} cm`, 'l');
  for (let i = 1; i < hookY.length; i++) b += dimV(dx, hookY[i - 1]!, hookY[i]!, `${r.hookSpacingCm} cm`, 'l');
  b += dimV(dx, hookY[hookY.length - 1]!, yS, `${r.bottomHookToSinkerCm} cm`, 'l');
  // snoods + hooks + bait
  hookY.forEach((y, i) => {
    const xe = x0 + snoodPx;
    b += `<ellipse cx="${n(x0 + 3)}" cy="${n(y)}" rx="4" ry="3" fill="none" stroke="${COLOURS.leader}" stroke-width="1.5"/>`;
    b += line(x0 + 6, y, xe, y, COLOURS.leader, 1.8);
    if (r.wire.on) b += line(Math.max(x0 + 6, xe - Math.min(r.wire.cm, r.snoodCm) * sc), y, xe, y, COLOURS.wire, 2.5);
    b += circleHook(xe, y, HOOK, 'l');
    // bait hangs from the bottom of the hook bend
    const bait = r.bait[i] ?? 'sotong';
    const bx = xe - HOOK * 0.28;
    const by = y + HOOK * 0.6 + HOOK * 0.28 - 3;
    b += bait === 'udang' ? prawn(bx, by, 36) : bait === 'sotong' ? squidStrip(bx, by, 34) : cutFish(bx, by, 34);
    if (i === 0) {
      b += dimH(y - 10, x0, xe, `${r.snoodCm} cm`);
      b += text(xe + 18, y + 14, `circle ${r.hookSize}`, { size: 15 });
    }
  });
  if (r.wire.on) b += text(x0 + snoodPx + 18, hookY[0]! + 30, `${r.wire.cm} cm wire`, { size: 15, fill: COLOURS.muted });
  // CP7b hotspots, lowest first (the long leader line under everything; small parts last so they win)
  const leaderText = `${t.leader.lb} lb ${t.leader.material} leader`;
  const hot: HotBox[] = [
    hb('leader', seg(x0, y0, x0, Math.min(yS, y0 + 40)), textBox(x0 + 10, y0 + 24, 15, 'start', leaderText)),
    hb('braid', seg(x0, 4, x0, 26), textBox(x0 + 10, 18, 15, 'start', `${mainLabel(t)} (not to scale)`)),
    hb('dim-top', dimVBox(dx, y0, hookY[0]!, `${r.swivelToTopCm} cm`, 'l')),
  ];
  if (hookY.length > 1) hot.push(hb('dim-spacing', dimVBox(dx, hookY[0]!, hookY[1]!, `${r.hookSpacingCm} cm`, 'l')));
  hot.push(hb('dim-bottom', dimVBox(dx, hookY[hookY.length - 1]!, yS, `${r.bottomHookToSinkerCm} cm`, 'l')));
  hot.push(hb('snood', seg(x0 + 6, hookY[0]! - 30, x0 + snoodPx - HOOK * 0.4, hookY[0]! - 2)));
  hookY.forEach((y, i) => {
    const xe = x0 + snoodPx;
    hot.push(
      hb(
        `hook-${i + 1}`,
        { x1: xe - HOOK * 0.9, y1: y - 6, x2: xe + 8, y2: y + HOOK * 0.6 + 40 },
        i === 0 ? textBox(xe + 18, y + 14, 15, 'start', `circle ${r.hookSize}`) : null,
      ),
    );
  });
  if (r.wire.on) {
    const xe = x0 + snoodPx;
    hot.push(hb('wire', seg(Math.max(x0 + 6, xe - Math.min(r.wire.cm, r.snoodCm) * sc), hookY[0]!, xe, hookY[0]!), textBox(xe + 18, hookY[0]! + 30, 15, 'start', `${r.wire.cm} cm wire`)));
  }
  if (wlPx > 0) hot.push(hb('weak-link', dimVBox(x0 + 22, yS - wlPx, yS, `weak link ${r.weakLink.cm} cm · ${r.weakLink.lb} lb`, 'r'), seg(x0, yS - wlPx, x0, yS)));
  const sw = (SEABED_Y - yS) * 0.62 * 0.62;
  hot.push(hb('sinker', { x1: x0 - sw, y1: yS, x2: x0 + sw, y2: SEABED_Y }, textBox(x0 + 24, yS + 34, 16, 'start', `${fmtOz(r.sinkerOz)} oz sinker`)));
  // weak link + sinker
  if (wlPx > 0) b += dimV(x0 + 22, yS - wlPx, yS, `weak link ${r.weakLink.cm} cm · ${r.weakLink.lb} lb`, 'r');
  else b += text(x0 + 14, yS - 6, 'no weak link', { size: 15, fill: COLOURS.muted });
  b += teardropSinker(x0, yS, SEABED_Y - yS, `${p}-lead`);
  b += text(x0 + 24, yS + 34, `${fmtOz(r.sinkerOz)} oz sinker`, { size: 16, weight: 600 });
  const label =
    `${RIG_LABELS.paternoster}: ${r.hooks} circle ${r.hookSize} hook${r.hooks > 1 ? 's' : ''}, ${r.snoodCm} cm snoods` +
    (r.hooks > 1 ? ` ${r.hookSpacingCm} cm apart` : '') +
    `, ${r.swivelToTopCm} cm swivel to top hook, ${r.bottomHookToSinkerCm} cm to a ${fmtOz(r.sinkerOz)} oz sinker, ` +
    (r.weakLink.on ? `${r.weakLink.cm} cm ${r.weakLink.lb} lb weak link` : 'no weak link') +
    (r.wire.on ? `, ${r.wire.cm} cm wire on each snood` : '');
  return { label, defs: grad2(`${p}-lead`, '#8A9AA2', '#3E4C53'), body: seabed() + b, hot };
}

// ---- Float ----

function floatRig(r: FloatRig, t: Tackle, p: string): Part {
  const x0 = 150;
  const surf = 74;
  const yStop = 30;
  const yBait = 372;
  const sc = (yBait - yStop) / (r.stopperToBaitM * 100);
  const leaderCm = Math.min(t.leader.lengthM, r.stopperToBaitM * 0.75) * 100;
  const ySwivel = yBait - leaderCm * sc - 16;
  const wirePx = r.wire.on ? r.wire.cm * sc : 0;
  let b = `<rect x="0" y="${surf}" width="${CLOSEUP_W}" height="${CLOSEUP_H - surf}" fill="${COLOURS.water}"/>`;
  b += line(0, surf, CLOSEUP_W, surf, COLOURS.current, 1.5) + text(CLOSEUP_W - 10, surf - 6, 'surface', { size: 15, fill: COLOURS.muted, anchor: 'end' });
  // main line through stopper + bead + float down to the ball sinker
  b += line(x0, 4, x0, ySwivel - 18, COLOURS.chartreuse, 2);
  b += `<rect x="${x0 - 5}" y="${yStop - 3}" width="10" height="4" rx="1" fill="${COLOURS.accent}"/><circle cx="${x0}" cy="${yStop + 5}" r="3.5" fill="${COLOURS.warn}"/>`;
  b += text(x0 + 14, yStop + 6, 'stopper + bead', { size: 15, fill: COLOURS.muted });
  b += float(x0, surf);
  b += text(x0 + 16, surf + 18, 'float', { size: 15, fill: COLOURS.muted });
  b += ballSinker(x0, ySwivel - 10, 7, `${p}-lead`) + text(x0 + 14, ySwivel - 6, `${fmtOz(r.ballSinkerOz)} oz ball sinker`, { size: 15 });
  b += swivel(x0, ySwivel);
  // leader + wire
  const yHook = yBait - 20;
  b += line(x0, ySwivel + 16, x0, yHook - wirePx, COLOURS.leader, 2);
  if (wirePx > 0) {
    b += line(x0, yHook - wirePx, x0, yHook, COLOURS.wire, 2.5);
    b += dimV(x0 + 30, yHook - wirePx, yHook, `${r.wire.cm} cm wire`, 'r');
  }
  b += circleHook(x0, yHook, 24, 'r') + text(x0 + 30, yHook + 24, `${r.hookSize} hook`, { size: 15 });
  b += baitfish(x0 + 4, yBait, 78, `${p}-fish`);
  b += text(x0 + 30, yBait + 44, `live ${r.liveBait}, nose-hooked`, { size: 15 });
  // dimensions
  // I1: stopper dim at the far left (label right of it) so the leader label has the whole gap to itself
  b += dimV(20, yStop, yBait, `${r.stopperToBaitM} m`, 'r');
  b += dimV(x0 - 26, ySwivel + 16, yHook, `${t.leader.lengthM} m leader`, 'l', 9);
  const hot: HotBox[] = [
    hb('braid', seg(x0, 4, x0, yStop + 10), textBox(x0 + 14, yStop + 6, 15, 'start', 'stopper + bead')),
    hb('leader', seg(x0, ySwivel + 16, x0, yHook - wirePx), textBox(x0 - 26 - 9, (ySwivel + 16 + yHook) / 2 + 4, 15, 'end', `${t.leader.lengthM} m leader`)),
    hb('float', { x1: x0 - 10, y1: surf - 30, x2: x0 + 10, y2: surf + 22 }, textBox(x0 + 16, surf + 18, 15, 'start', 'float')),
    hb('ball-sinker', { x1: x0 - 8, y1: ySwivel - 18, x2: x0 + 8, y2: ySwivel - 2 }, textBox(x0 + 14, ySwivel - 6, 15, 'start', `${fmtOz(r.ballSinkerOz)} oz ball sinker`)),
  ];
  if (wirePx > 0) hot.push(hb('wire', seg(x0, yHook - wirePx, x0, yHook), dimVBox(x0 + 30, yHook - wirePx, yHook, `${r.wire.cm} cm wire`, 'r')));
  hot.push(hb('bait', { x1: x0 + 4 - 21, y1: yBait, x2: x0 + 4 + 21, y2: yBait + 78 }, textBox(x0 + 30, yBait + 44, 15, 'start', `live ${r.liveBait}, nose-hooked`)));
  hot.push(hb('hook-1', { x1: x0 - 4, y1: yHook - 4, x2: x0 + 16, y2: yHook + 16 }, textBox(x0 + 30, yHook + 24, 15, 'start', `${r.hookSize} hook`)));
  const label =
    `${RIG_LABELS.float}: stopper ${r.stopperToBaitM} m above a nose-hooked ${r.liveBait} on a ${r.hookSize} hook, ` +
    `${fmtOz(r.ballSinkerOz)} oz ball sinker, ${t.leader.lengthM} m ${t.leader.lb} lb ${t.leader.material} leader` +
    (r.wire.on ? `, ${r.wire.cm} cm wire` : ', no wire');
  return {
    label,
    defs: grad2(`${p}-lead`, '#8A9AA2', '#3E4C53') + grad2(`${p}-fish`, '#DDE7EC', '#5E8FA8', false),
    body: b,
    hot,
  };
}

// ---- Jigs ----

function jigRig(r: JigRig, t: Tackle, p: string): Part {
  const x0 = 170;
  const c = JIG_COLOURS[r.colour] ?? JIG_COLOURS.glow!;
  const hex = c.glow ? COLOURS.chartreuse : c.hex;
  const len = jigLengthPx(r.jigGrams, DENSITY[r.material]);
  let b = '';
  b += line(x0, 4, x0, 56, COLOURS.chartreuse, 2) + text(x0 + 12, 24, mainLabel(t), { size: 15, fill: COLOURS.muted });
  b += `<ellipse cx="${x0}" cy="60" rx="4" ry="6" fill="${COLOURS.chartreuse}" stroke="${COLOURS.leader}" stroke-width="1.5"/>`;
  b += text(x0 + 12, 64, 'FG knot', { size: 15, fill: COLOURS.muted });
  b += line(x0, 66, x0, 196, COLOURS.leader, 2) + breakMark(x0, 130);
  b += text(x0 + 16, 122, `leader ${t.leader.lengthM} m, ${t.leader.lb} lb`, { size: 15 });
  b += text(x0 + 16, 138, 'not to scale', { size: 15, fill: COLOURS.muted });
  b += splitRing(x0, 196) + text(x0 - 14, 212, 'solid + split ring', { size: 15, fill: COLOURS.muted, anchor: 'end' });
  const yJig = 218;
  const tail = r.assist === 'front+tail';
  let lure: string;
  let assistY = 236;
  let lureBox: B;
  let assistBox: B;
  if (r.kind === 'inchiku') {
    const hr = Math.min(34, 10 + len * 0.16);
    lure =
      `<circle cx="${x0}" cy="${n(yJig + hr)}" r="${n(hr)}" fill="url(#${p}-jig)" stroke="${COLOURS.white}" stroke-opacity="0.75" stroke-width="1.2"/>` +
      `<circle cx="${n(x0 + hr * 0.35)}" cy="${n(yJig + hr * 0.8)}" r="${n(hr * 0.18)}" fill="${COLOURS.ground}"/>` +
      skirt(x0, yJig + hr * 2, 70, COLOURS.accent);
    // G6: assist hooks hang from under the head through the skirt; the prawn is threaded on the right hook's point
    const hs = 22;
    const hy = yJig + hr * 2 - 2;
    const eyeX = x0 + hs * 0.7;
    const eyeY = hy + hs;
    const pointX = eyeX + 2 * hs * 0.28;
    const pointY = eyeY + hs * 0.6 - hs * 0.22;
    lure += assistHooks(x0, hy, hs, false) + prawn(pointX + 1, pointY - 4, 40);
    b += text(x0 + 40, yJig + hr * 2 + 80, 'skirt + prawn', { size: 15, fill: COLOURS.muted });
    assistY = eyeY + 16;
    lureBox = { x1: x0 - hr, y1: yJig, x2: x0 + hr, y2: yJig + hr * 2 + 30 };
    assistBox = { x1: x0 - hs * 1.3, y1: hy + 30, x2: x0 + hs * 1.3, y2: eyeY + hs };
  } else {
    lure = jig(x0, yJig, len, hex, `${p}-jig`, {
      glow: c.glow,
      slim: r.kind === 'speedJig',
      leaf: r.kind === 'slowPitch',
      haloId: `${p}-halo`,
    });
    b += assistHooks(x0, 206, r.kind === 'microJig' ? 16 : 22, false);
    if (tail) b += trebleHook(x0, yJig + len + 2, 18) + text(x0 + 18, yJig + len + 16, 'tail treble', { size: 15, fill: COLOURS.muted });
    const w = len * (r.kind === 'speedJig' ? 0.13 : r.kind === 'slowPitch' ? 0.3 : 0.2);
    lureBox = { x1: x0 - w, y1: yJig + 14, x2: x0 + w, y2: yJig + len };
    const hs = r.kind === 'microJig' ? 16 : 22;
    assistBox = unionBox(
      { x1: x0 - hs * 1.3, y1: 206 + hs * 0.6, x2: x0 - hs * 0.3, y2: 206 + hs * 1.7 },
      tail ? { x1: x0 - 14, y1: yJig + len, x2: x0 + 14, y2: yJig + len + 22 } : null,
    );
  }
  b += text(x0 - 34, assistY, 'twin assist', { size: 15, fill: COLOURS.muted, anchor: 'end' });
  b += lure;
  b += text(x0 + 40, yJig + 30, `${r.jigGrams} g ${r.material}`, { size: 16, weight: 600 });
  b += text(x0 + 40, yJig + 46, c.label, { size: 15 });
  const hot: HotBox[] = [
    hb('braid', seg(x0, 4, x0, 56), textBox(x0 + 12, 24, 15, 'start', mainLabel(t)), textBox(x0 + 12, 64, 15, 'start', 'FG knot')),
    hb('leader', seg(x0, 70, x0, 190), textBox(x0 + 16, 122, 15, 'start', `leader ${t.leader.lengthM} m, ${t.leader.lb} lb`)),
    hb('jig', lureBox, textBox(x0 + 40, yJig + 30, 16, 'start', `${r.jigGrams} g ${r.material}`), textBox(x0 + 40, yJig + 46, 15, 'start', c.label)),
    hb('assist', assistBox, textBox(x0 - 34, assistY, 15, 'end', 'twin assist')),
  ];
  const label =
    `${RIG_LABELS[r.kind]}: ${r.jigGrams} g ${r.material} ${c.label.toLowerCase()} ${r.kind === 'inchiku' ? 'head with rubber skirt' : 'jig'}, ` +
    `${tail ? 'assist hooks + tail treble' : 'twin assist hooks'}, ${t.leader.lengthM} m ${t.leader.lb} lb ${t.leader.material} leader on ${mainLabel(t)}`;
  return {
    label,
    defs: grad2(`${p}-jig`, hex, darken(hex), false) + halo(`${p}-halo`),
    body: b,
    hot,
  };
}

// ---- CP9d egi: the drawing is a lazy chunk (entry budget). Until it lands the close-up is a same-size placeholder;
// the viewer re-renders when it does, the PNG export and the tests await loadEgiCloseup() first. ----

let egiPart: typeof EgiPart | null = null;
let egiLoad: Promise<void> | null = null;
/** Load the egi close-up drawing once (resolves at once when it is already in). */
export function loadEgiCloseup(): Promise<void> {
  egiLoad ??= import('./egi-closeup').then((m) => {
    egiPart = m.egiCloseupPart;
  });
  return egiLoad;
}
export function egiCloseupReady(): boolean {
  return egiPart !== null;
}

function egiPlaceholder(): Part {
  return {
    label: `${RIG_LABELS.egi}: loading the drawing`,
    defs: '',
    body: text(CLOSEUP_W / 2, CLOSEUP_H / 2, 'Loading the egi drawing…', { size: 15, fill: COLOURS.muted, anchor: 'middle' }),
    hot: [],
  };
}

/** opts.hot (screen viewer only, CP7b): append the hotspot layer. Without it the output is byte-identical to CP7a. */
export function closeupSvg(state: AppState, idPrefix = 'cu', opts: { hot?: boolean } = {}): string {
  const { rig, tackle } = state;
  const part =
    rig.kind === 'paternoster'
      ? paternoster(rig, tackle, idPrefix)
      : rig.kind === 'float'
        ? floatRig(rig, tackle, idPrefix)
        : rig.kind === 'egi'
          ? egiPart
            ? egiPart(rig, tackle, state.conditions.depthM, idPrefix)
            : egiPlaceholder()
          : jigRig(rig, tackle, idPrefix);
  const body = opts.hot && part.hot.length ? part.body + hotLayer(part.hot, CLOSEUP_W, CLOSEUP_H) : part.body;
  return svgRoot({ idPrefix, w: CLOSEUP_W, h: CLOSEUP_H, label: part.label, defs: part.defs, body });
}
