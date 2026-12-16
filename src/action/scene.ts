// Action view (PLAN 4.X): draws one frame on a 2D canvas. No state, no DOM beyond the context it is given.
// Colours come from COLOURS / JIG_COLOURS only.
import type { AppState } from '../types';
import { COLOURS } from '../diagram/shared';
import { CURRENTS, JIG_COLOURS } from '../data/rigs';
import type { ActionCtx, ActionKind, Phase, Pose } from './pose';
import { actionKindOf, isEgiAction, jigPose, phaseGroups, snoodAngle } from './pose';
import type { Projected, Vec3 } from './project';

export const SCENE_X = 1.2; // half-extent down-current (m)
export const SCENE_Z = 1.2; // half-extent across (m)
const WATER_DEEP = '#0E2C38';
const DEG = Math.PI / 180;

export interface SceneCam {
  P: (p: Vec3) => Projected;
  yaw: number; // rad
  span: { fromM: number; toM: number };
  /** K5: lure length as a share of the framed span height (0.16; more on small panes so it stays readable) */
  lureFrac?: number;
}

/** Lure size in world metres at 12× life size (inchiku: the head radius); scaled by lureFactor() / 12 when drawn. */
const LURE_LEN: Record<string, number> = { slowPitch: 0.6, speedJig: 1.2, microJig: 0.72, inchiku: 0.18, egiCast: 0.9, egiTiprun: 0.9 };
/** Whole lure length at 12× (inchiku: head + skirt), used to size it to the span. */
const LURE_TOTAL: Record<string, number> = { slowPitch: 0.6, speedJig: 1.2, microJig: 0.72, inchiku: 0.9, egiCast: 1.0, egiTiprun: 1.0 };
/** K5: framing margin above and below the span (m). */
export const SPAN_MARGIN = 0.3;

/** K5: how many times life size the lure is drawn, so its length is ≈ `frac` (16 %) of the framed span height. */
export function lureFactor(kind: ActionKind, span: { fromM: number; toM: number }, frac = 0.16): number {
  const total = LURE_TOTAL[kind];
  if (!total) return 12;
  const H = span.toM - span.fromM + 2 * SPAN_MARGIN;
  return Math.max(4, Math.round((12 * frac * H) / total));
}

export function legendText(kind: ActionKind, factor = 12): string {
  if (kind === 'paternoster') return 'Sinker and baits enlarged, drag to turn';
  if (kind === 'float') return 'Float and bait enlarged, drag to turn';
  if (isEgiAction(kind)) return `Egi shown ${factor}× size, drag to turn`;
  return `Lure shown ${factor}× size, drag to turn`;
}

/** WCAG contrast ratio of two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
  };
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function shade(hex: string, f: number): string {
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) * f)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

// glow halo sprite (radial chartreuse), cached by radius: a drawImage per frame instead of a new gradient fill
let glow: { r: number; c: HTMLCanvasElement } | null = null;
function glowSprite(r: number): HTMLCanvasElement {
  if (glow && glow.r === r) return glow.c;
  const c = glow?.c ?? document.createElement('canvas');
  c.width = c.height = 2 * r;
  const g = c.getContext('2d');
  if (g) {
    const rg = g.createRadialGradient(r, r, 2, r, r, r);
    rg.addColorStop(0, 'rgba(200,242,90,0.35)');
    rg.addColorStop(1, 'rgba(200,242,90,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 2 * r, 2 * r);
  }
  glow = { r, c };
  return c;
}

// background gradient cache: rebuilt only when the canvas size changes
const bgCache = new WeakMap<CanvasRenderingContext2D, { h: number; g: CanvasGradient }>();
function background(g: CanvasRenderingContext2D, h: number): CanvasGradient {
  const c = bgCache.get(g);
  if (c && c.h === h) return c.g;
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, COLOURS.water);
  gr.addColorStop(1, WATER_DEEP);
  bgCache.set(g, { h, g: gr });
  return gr;
}

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && g.measureText(next).width > maxW) {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) {
        cur = words.slice(words.indexOf(w)).join(' ');
        break;
      }
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

export interface SceneInput {
  s: AppState;
  pose: Pose;
  phase: Phase;
  ctx: ActionCtx;
  /** time (s): the ghost trail samples the pure pose behind it */
  t: number;
}

/** Index of the timeline segment (a run of the same phase, e.g. "Jerk ×11") that holds phase index i. */
export function timelineGroup(kind: ActionKind, ctx: ActionCtx, i: number): number {
  let n = 0;
  const groups = phaseGroups(kind, ctx);
  for (let gi = 0; gi < groups.length; gi++) {
    n += groups[gi]!.count;
    if (i < n) return gi;
  }
  return groups.length - 1;
}

/** Draw a whole frame in CSS pixels (the caller has set the DPR transform). */
export function drawScene(g: CanvasRenderingContext2D, w: number, h: number, inp: SceneInput, cam: SceneCam): void {
  drawBackdrop(g, w, h, inp, cam);
  drawRig(g, w, h, inp, cam);
}

function helpers(g: CanvasRenderingContext2D, P: (p: Vec3) => Projected) {
  const path = (pts: Vec3[], close = false) => {
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const q = P(pts[i]!);
      if (i) g.lineTo(q[0], q[1]);
      else g.moveTo(q[0], q[1]);
    }
    if (close) g.closePath();
  };
  const stroke = (pts: Vec3[], col: string, lw: number) => {
    path(pts);
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.stroke();
  };
  return { path, stroke };
}

/** The still part (water, seabed or surface, ruler, legend, caption): it changes only with the size, the turn, the rig
 *  or the phase, so view.ts caches it in an offscreen canvas and only the moving rig is drawn per frame. */
export function drawBackdrop(g: CanvasRenderingContext2D, w: number, h: number, inp: SceneInput, cam: SceneCam): void {
  drawScenery(g, w, h, inp, cam);
  drawPhaseBand(g, w, h, inp);
}

/** Height (css px) of the bottom band that holds the caption and the timeline. */
export const bandHeight = (h: number): number => Math.min(h, 130);

/** Caption + timeline (with its lit segment): they change once per phase, so view.ts caches them in a small band layer
 *  of bandHeight(h) at the bottom, apart from the scenery (which then only changes with the size, the turn or the rig). */
export function drawPhaseBand(g: CanvasRenderingContext2D, w: number, h: number, inp: SceneInput): void {
  const capTop = drawCaption(g, w, h, inp.phase);
  drawTimeline(g, w, h, inp, capTop);
}

/** Water, seabed or surface, ruler, current arrows, legend. */
export function drawScenery(g: CanvasRenderingContext2D, w: number, h: number, inp: SceneInput, cam: SceneCam): void {
  const { s } = inp;
  const kind = actionKindOf(s.rig);
  const { P, span } = cam;
  const D = s.conditions.depthM;
  const isFloat = kind === 'float';
  const X = SCENE_X;
  const Z = SCENE_Z;
  const { path, stroke } = helpers(g, P);

  g.fillStyle = background(g, h);
  g.fillRect(0, 0, w, h);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // ---- seabed (or the surface for the float rig) ----
  const bedY = isFloat ? span.toM - D : 0;
  const showBed = !isFloat || D <= span.toM;
  if (showBed) {
    path(
      [
        [-X, bedY, -Z],
        [X, bedY, -Z],
        [X, bedY, Z],
        [-X, bedY, Z],
      ],
      true,
    );
    g.fillStyle = COLOURS.seabed;
    g.fill();
    g.beginPath();
    for (let x = -X; x <= X + 1e-9; x += 0.4) {
      const a = P([x, bedY, -Z]);
      const b = P([x, bedY, Z]);
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
    }
    for (let z = -Z; z <= Z + 1e-9; z += 0.4) {
      const a = P([-X, bedY, z]);
      const b = P([X, bedY, z]);
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
    }
    g.strokeStyle = COLOURS.border;
    g.lineWidth = 1;
    g.stroke();
    // reef lumps down-current + two coral dots
    for (const [x, z, r] of [
      [1.0, -0.8, 0.45],
      [1.3, 0.5, 0.3],
    ] as const) {
      const q = P([x, bedY, z]);
      g.beginPath();
      g.ellipse(q[0], q[1], r * q[2], r * q[2] * 0.55, 0, Math.PI, 0);
      g.fillStyle = COLOURS.reef;
      g.fill();
    }
    for (const [x, z, r, col] of [
      [1.0, -0.8, 0.05, COLOURS.coral],
      [1.35, 0.5, 0.04, COLOURS.warn],
    ] as const) {
      const q = P([x, bedY + 0.22, z]);
      g.beginPath();
      g.arc(q[0], q[1], Math.max(2, r * q[2]), 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
    }
  }
  if (isFloat) {
    path(
      [
        [-X, span.toM, -Z],
        [X, span.toM, -Z],
        [X, span.toM, Z],
        [-X, span.toM, Z],
      ],
      true,
    );
    g.strokeStyle = COLOURS.current;
    g.lineWidth = 1.5;
    g.stroke();
  }

  // ---- depth ruler (back-left edge), absolute depth labels ----
  const spanM = span.toM - span.fromM;
  const stepM = spanM > 8 ? 5 : 1;
  stroke(
    [
      [-X, span.fromM, -Z],
      [-X, span.toM, -Z],
    ],
    COLOURS.muted,
    1.5,
  );
  g.font = '600 13px Barlow, system-ui, sans-serif';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillStyle = COLOURS.muted;
  g.beginPath();
  const ticks: { y: number; label: string }[] = [];
  if (isFloat) {
    for (let d = 0; d <= span.toM + 1e-9; d += stepM) ticks.push({ y: span.toM - d, label: `${d} m` });
  } else {
    for (let y = span.fromM; y <= span.toM + 1e-9; y += stepM) ticks.push({ y, label: `${Math.round((D - y) * 10) / 10} m` });
  }
  for (const t of ticks) {
    const a = P([-X, t.y, -Z]);
    const b = P([-X + 0.15, t.y, -Z]);
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
  }
  g.strokeStyle = COLOURS.muted;
  g.lineWidth = 1.5;
  g.stroke();
  for (const t of ticks) {
    if (isFloat && t.label === '0 m') continue; // the surface line says it
    const a = P([-X, t.y, -Z]);
    if (a[0] < 64 && Math.abs(a[1] - (REEL_Y * h + 12)) < 34) continue; // under the reel
    g.fillText(t.label, a[0] + 12, a[1]);
  }

  // ---- K6: current arrows on the up-current side, length ∝ speed (as in the water view) ----
  const ms = CURRENTS[s.conditions.current]?.ms ?? 0.6;
  const alen = 10 + 38 * ms;
  g.strokeStyle = COLOURS.current;
  g.fillStyle = COLOURS.current;
  g.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = span.fromM + spanM * (0.25 + 0.25 * i);
    const a = P([-X, y, Z * 0.5]);
    const b = P([-X + 0.1, y, Z * 0.5]);
    const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dx = (b[0] - a[0]) / dl;
    const dy = (b[1] - a[1]) / dl;
    const shift = Math.max(0, P([-X, y, -Z])[0] + 52 - a[0]); // clear of the ruler labels
    a[0] += shift;
    a[1] += (shift * dy) / (dx || 1);
    const ex = a[0] + dx * alen;
    const ey = a[1] + dy * alen;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(ex, ey);
    g.stroke();
    g.beginPath();
    g.moveTo(ex + dx * 6, ey + dy * 6);
    g.lineTo(ex - dx * 2 - dy * 4.5, ey - dy * 2 + dx * 4.5);
    g.lineTo(ex - dx * 2 + dy * 4.5, ey - dy * 2 - dx * 4.5);
    g.closePath();
    g.fill();
  }

  // ---- legend (top-right) ----
  g.font = '400 13px Barlow, system-ui, sans-serif';
  g.textBaseline = 'alphabetic';
  g.fillStyle = COLOURS.muted;
  g.textAlign = 'right';
  const leg = legendText(kind, lureFactor(kind, span, cam.lureFrac));
  if (g.measureText(leg).width <= w - 130) g.fillText(leg, w - 12, 22);
  else {
    const [a, b] = leg.split(', ');
    g.fillText(a ?? leg, w - 12, 22);
    if (b) g.fillText(b, w - 12, 40);
  }
}

/** K4 timeline geometry, shared by the cached layer (bar, labels, lit segment) and the per-frame playhead. */
let timeline: { segs: { x: number; w: number; start: number; dur: number }[]; y: number } | null = null;

function drawTimeline(g: CanvasRenderingContext2D, w: number, h: number, inp: SceneInput, capTop: number): void {
  const kind = actionKindOf(inp.s.rig);
  const groups = phaseGroups(kind, inp.ctx);
  const T = groups.reduce((a, gr) => a + gr.count * gr.phase.dur, 0) || 1;
  const lit = timelineGroup(kind, inp.ctx, inp.pose.index);
  const x0 = 14;
  const W = Math.max(40, w - 28);
  const gap = 2;
  const avail = W - gap * (groups.length - 1);
  g.font = '400 13px Barlow, system-ui, sans-serif';
  let x = x0;
  let start = 0;
  const segs: { x: number; w: number; start: number; dur: number }[] = [];
  const labels: (string | null)[] = [];
  for (const gr of groups) {
    const dur = gr.count * gr.phase.dur;
    const sw = (avail * dur) / T;
    segs.push({ x, w: sw, start, dur });
    const label = gr.count > 1 ? `${gr.phase.label} ×${gr.count}` : gr.phase.label;
    labels.push(h >= 260 && sw >= 56 && g.measureText(label).width <= sw - 2 ? label : null);
    x += sw + gap;
    start += dur;
  }
  const anyLabel = labels.some(Boolean);
  const barBottom = capTop - 12 - (anyLabel ? 18 : 0);
  const y = barBottom - 6;
  segs.forEach((sg, i) => {
    g.fillStyle = i === lit ? '#B8E2EE' : COLOURS.border;
    g.fillRect(sg.x, y, Math.max(1, sg.w), 6);
    const count = groups[i]!.count;
    if (count > 1) {
      g.fillStyle = COLOURS.ground;
      for (let j = 1; j < count; j++) g.fillRect(Math.round(sg.x + (sg.w * j) / count), y, 1, 6);
    }
  });
  g.fillStyle = COLOURS.muted;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  labels.forEach((l, i) => {
    if (l) g.fillText(l, segs[i]!.x, barBottom + 15);
  });
  timeline = { segs, y };
}

function drawPlayhead(g: CanvasRenderingContext2D, tc: number): void {
  if (!timeline) return;
  const segs = timeline.segs;
  let sg = segs[segs.length - 1]!;
  for (const s of segs) {
    if (tc < s.start + s.dur) {
      sg = s;
      break;
    }
  }
  const x = sg.x + (sg.w * Math.max(0, Math.min(1, (tc - sg.start) / (sg.dur || 1))));
  g.fillStyle = COLOURS.text;
  g.fillRect(Math.round(x) - 1, timeline.y - 4, 2, 14);
}

/** K1: the rod in screen space from the top-left, bent by the load; K2: the reel at the butt with its handle at `crank`.
 *  Returns the rod tip, where the fishing line starts. */
function drawRod(g: CanvasRenderingContext2D, w: number, h: number, pose: Pose): [number, number] {
  const bx = -8;
  const by = REEL_Y * h;
  // long enough to read as a rod, short enough that the tip stays on the canvas at the highest lift (−15° − 45°)
  const L = Math.max(60, Math.min(0.45 * w, 240, (by - 10) / Math.sin(60 * DEG)));
  const a = (-15 - pose.rod) * DEG;
  const load = Math.max(Math.min(1, Math.max(0, (pose.rod - 2) / 6)), Math.min(1, Math.max(0, (0.15 - pose.slack) / 0.1)));
  const beta = load * 14 * DEG; // the loaded tip is pulled down
  const cx = bx + 0.55 * L * Math.cos(a);
  const cy = by + 0.55 * L * Math.sin(a);
  const tx = bx + L * Math.cos(a + beta);
  const ty = by + L * Math.sin(a + beta);
  const at = (u: number): [number, number] => {
    const p = (1 - u) * (1 - u);
    const q = 2 * u * (1 - u);
    const r = u * u;
    return [p * bx + q * cx + r * tx, p * by + q * cy + r * ty];
  };
  const seg = (u0: number, u1: number, col: string, lw: number) => {
    g.beginPath();
    for (let i = 0; i <= 6; i++) {
      const p = at(u0 + ((u1 - u0) * i) / 6);
      if (i) g.lineTo(p[0], p[1]);
      else g.moveTo(p[0], p[1]);
    }
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.stroke();
  };
  // blank tapering 4 → 1.5 px, then the grip
  seg(0, 0.34, COLOURS.text, 4);
  seg(0.33, 0.67, COLOURS.text, 2.75);
  seg(0.66, 1, COLOURS.text, 1.5);
  seg(0, 0.2, COLOURS.lead, 7);
  // 3 guides
  g.strokeStyle = COLOURS.metal;
  g.lineWidth = 1.5;
  g.beginPath();
  for (const u of [0.45, 0.66, 0.85]) {
    const p = at(u);
    g.moveTo(p[0] + 2.5, p[1] + 3);
    g.arc(p[0], p[1] + 3, 2.5, 0, Math.PI * 2);
  }
  g.stroke();
  // reel: hangs under the rod 32 px from the butt; the handle turns with the crank
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const rx = bx + 32 * ux - 15 * uy;
  const ry = by + 32 * uy + 15 * ux;
  g.beginPath();
  g.arc(rx, ry, 14, 0, Math.PI * 2);
  g.fillStyle = COLOURS.metalDark;
  g.fill();
  g.strokeStyle = COLOURS.metal;
  g.lineWidth = 2;
  g.stroke();
  const th = pose.crank * Math.PI * 2 - Math.PI / 2;
  const kx = rx + 11 * Math.cos(th);
  const ky = ry + 11 * Math.sin(th);
  g.beginPath();
  g.moveTo(rx, ry);
  g.lineTo(kx, ky);
  g.stroke();
  g.beginPath();
  g.arc(kx, ky, 3.5, 0, Math.PI * 2);
  g.fillStyle = COLOURS.accent;
  g.fill();
  return [tx, ty];
}

/** Where the lure nose sits: the drawn (enlarged) lure is kept above the seabed. */
function noseOf(kind: ActionKind, pose: Pose, m: number): Vec3 {
  const len = (LURE_LEN[kind] ?? 0.6) * m;
  const tl = pose.tilt * DEG;
  const reach = kind === 'inchiku' ? 0.9 * m : len;
  return [pose.x, Math.max(pose.h, reach * Math.max(0, Math.cos(tl)) + 0.03), 0];
}

/** The point the ghost trail follows: lure nose, sinker, or the float rig's bait. */
function anchorOf(kind: ActionKind, pose: Pose, m: number, span: { fromM: number; toM: number }): Vec3 {
  if (kind === 'paternoster') return [0, pose.h + 0.11, 0];
  if (kind === 'float') return [pose.x - 1.0 + 0.15, span.toM - pose.h, 0];
  return noseOf(kind, pose, m);
}

const TRAIL_N = 30;
/** rod butt height (share of the canvas height) */
const REEL_Y = 0.28;
const TRAIL_DT = 0.05;

/** Trail samples on a fixed 0.05 s grid, cached by grid step: while playing only ~1 new pose per frame is computed
 *  (the rest are reused), so the trail adds almost no work or garbage. Cleared when the rig or its context changes. */
const trailCache = { key: '', at: new Map<number, Vec3>() };

/** K3: the last 1.5 s of the anchor's path, fading out (pure: re-sampled from the pose, no stored history). */
function drawTrail(g: CanvasRenderingContext2D, P: Proj, inp: SceneInput, m: number, span: { fromM: number; toM: number }, col: string): void {
  const kind = actionKindOf(inp.s.rig);
  const c = inp.ctx;
  const key = `${kind}|${c.depthM}|${c.currentMs}|${c.stopperToBaitM}|${c.hooks}|${m}|${span.toM}`;
  if (key !== trailCache.key) {
    trailCache.key = key;
    trailCache.at.clear();
  }
  const at = trailCache.at;
  const n0 = Math.floor(inp.t / TRAIL_DT + 1e-6);
  const pts: Projected[] = [P(anchorOf(kind, inp.pose, m, span))];
  for (let i = 0; i < TRAIL_N; i++) {
    const n = n0 - i;
    let v = at.get(n);
    if (!v) {
      v = anchorOf(kind, jigPose(kind, n * TRAIL_DT, c), m, span);
      at.set(n, v);
    }
    pts.push(P(v));
  }
  if (at.size > 3 * TRAIL_N) for (const n of at.keys()) if (n < n0 - TRAIL_N || n > n0) at.delete(n);
  g.strokeStyle = col;
  g.lineWidth = 2;
  const B = 5; // segments per stroke: 6 alpha steps
  for (let b0 = 0; b0 < TRAIL_N; b0 += B) {
    g.globalAlpha = 0.45 * (1 - (b0 + B / 2) / TRAIL_N);
    g.beginPath();
    g.moveTo(pts[b0]![0], pts[b0]![1]);
    for (let i = b0 + 1; i <= Math.min(TRAIL_N, b0 + B); i++) g.lineTo(pts[i]![0], pts[i]![1]);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** The moving part: trail, rod + reel, line, lure / rig, timeline playhead. Returns the drawn lure length in px (0 for
 *  the bait rigs), which view.ts exposes as data-lure-px for the K5 acceptance check. */
export function drawRig(g: CanvasRenderingContext2D, w: number, h: number, inp: SceneInput, cam: SceneCam): number {
  const { s, pose } = inp;
  const kind = actionKindOf(s.rig);
  const { P, span } = cam;
  const { stroke } = helpers(g, P);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const m = lureFactor(kind, span, cam.lureFrac) / 12;
  let lurePx = 0;

  const colour = 'colour' in s.rig ? s.rig.colour : s.rig.kind === 'egi' ? 'orange-gold' : 'silver';
  const jc = JIG_COLOURS[colour] ?? JIG_COLOURS.silver!;
  drawTrail(g, P, inp, m, span, contrast(jc.hex, COLOURS.water) >= 3 ? jc.hex : COLOURS.leader);

  const tip = drawRod(g, w, h, pose);
  // the fishing line starts at the rod tip: braid, then the leader for the last part, bowed down-current by the slack
  const drawLine = (end: Vec3, slack: number) => {
    const e = P(end);
    const dx = e[0] - tip[0];
    const dy = e[1] - tip[1];
    const d = Math.hypot(dx, dy) || 1;
    const bow = slack * 0.2 * d + 3;
    // sag: down-current for a steep line, downward for a flat one
    const mx = (tip[0] + e[0]) / 2 + (Math.abs(dy) / d) * bow;
    const my = (tip[1] + e[1]) / 2 + (Math.abs(dx) / d) * bow;
    const at = (u: number): [number, number] => {
      const a = (1 - u) * (1 - u);
      const b = 2 * u * (1 - u);
      const c = u * u;
      return [a * tip[0] + b * mx + c * e[0], a * tip[1] + b * my + c * e[1]];
    };
    const part = (u0: number, u1: number, col: string, lw: number) => {
      g.beginPath();
      for (let i = 0; i <= 10; i++) {
        const p = at(u0 + ((u1 - u0) * i) / 10);
        if (i) g.lineTo(p[0], p[1]);
        else g.moveTo(p[0], p[1]);
      }
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.stroke();
    };
    part(0, 0.72, COLOURS.chartreuse, 1.5);
    part(0.72, 1, COLOURS.leader, 1.6);
  };

  if (kind === 'paternoster') {
    drawPaternoster(g, P, pose, s, drawLine);
  } else if (kind === 'float') {
    drawFloat(g, P, pose, span, drawLine, stroke);
  } else {
    const len = (LURE_LEN[kind] ?? 0.6) * m;
    const tl = pose.tilt * DEG;
    const nose = noseOf(kind, pose, m);
    drawLine(nose, pose.slack);
    if (jc.glow) {
      const q = P(nose);
      const r = Math.round(Math.max(30, len * q[2] * 0.9));
      const cy = q[1] + Math.cos(tl) * r * 0.4;
      g.drawImage(glowSprite(r), q[0] - r, cy - r, 2 * r, 2 * r);
    }
    if (kind === 'inchiku') drawInchiku(g, P, nose, pose, jc.hex, cam.yaw, m);
    else if (isEgiAction(kind)) {
      drawSquid(g, P, nose, pose, inp.phase, len, kind);
      drawEgi(g, P, nose, pose, len, cam.yaw, s.rig.kind === 'egi' && s.rig.method === 'tiprun' && s.rig.sinkerG > 0);
    } else drawJig(g, P, nose, pose, kind, len, jc.hex, cam.yaw, s);
    lurePx = (LURE_TOTAL[kind] ?? 0.6) * m * P(nose)[2];
  }
  drawPlayhead(g, pose.tc);
  return lurePx;
}

function ellipsize(g: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (g.measureText(text).width <= maxW) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (g.measureText(text.slice(0, mid).trimEnd() + '…').width <= maxW) lo = mid;
    else hi = mid - 1;
  }
  return text.slice(0, lo).trimEnd() + '…';
}

/** Caption (bottom-left): the phase word and its cue. Part of the cached backdrop (it changes once per phase).
 *  K7: small panes (h < 260) get an 18 px word and a one-line cue. Returns the top of the word. */
function drawCaption(g: CanvasRenderingContext2D, w: number, h: number, phase: Phase): number {
  const small = h < 260;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  g.font = '400 13px Barlow, system-ui, sans-serif';
  const cue = small ? [ellipsize(g, phase.cue, w - 28)] : wrap(g, phase.cue, w - 28, 2);
  g.fillStyle = COLOURS.muted;
  cue.forEach((l, i) => g.fillText(l, 14, h - 12 - (cue.length - 1 - i) * 17));
  const size = small ? 18 : 22;
  g.fillStyle = COLOURS.text;
  g.font = `800 ${size}px "Barlow Condensed", system-ui, sans-serif`;
  const wb = h - 12 - cue.length * 17 - 4;
  g.fillText(phase.label.toUpperCase(), 14, wb);
  return wb - size * 0.75;
}

type Proj = (p: Vec3) => Projected;

/** Transform a lure-local point (a across, L along the body from the nose, c thickness) by roll then tilt. */
function lureXf(nose: Vec3, tilt: number, roll: number) {
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  return (a: number, L: number, c: number): Vec3 => {
    const a1 = a * cr + c * sr;
    const c1 = -a * sr + c * cr;
    return [nose[0] + a1 * ct + L * st, nose[1] + a1 * st - L * ct, nose[2] + c1];
  };
}

function drawJig(
  g: CanvasRenderingContext2D,
  P: Proj,
  nose: Vec3,
  pose: Pose,
  kind: ActionKind,
  len: number,
  hex: string,
  yaw: number,
  s: AppState,
): void {
  const tl = pose.tilt * DEG;
  const rl = pose.roll * DEG;
  const xf = lureXf(nose, tl, rl);
  const half = (kind === 'slowPitch' ? 0.29 : 0.18) * len * 0.5;
  const thick = len * 0.05;
  const N = 18;
  const face = (sgn: number): Vec3[] =>
    Array.from({ length: N }, (_, i) => {
      const u = (i / N) * Math.PI * 2;
      const L = (0.5 - Math.cos(u) * 0.5) * len;
      const prof = Math.pow(Math.max(0, Math.sin((Math.PI * L) / len)), kind === 'slowPitch' ? 0.7 : 0.5);
      return xf(Math.sin(u) * half * prof, L, sgn * thick);
    });
  const lit = 0.55 + 0.45 * Math.abs(Math.cos(rl) * Math.cos(yaw));
  const nz = Math.cos(rl) * Math.cos(yaw);
  const q0 = P(xf(0, 0, 0));
  const q1 = P(xf(0, len, 0));
  const gr = g.createLinearGradient(q0[0], q0[1], q1[0], q1[1]);
  gr.addColorStop(0, shade(hex, lit));
  gr.addColorStop(1, shade(hex, lit * 0.6));
  for (const sgn of nz > 0 ? [-1, 1] : [1, -1]) {
    const pts = face(sgn);
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const q = P(pts[i]!);
      if (i) g.lineTo(q[0], q[1]);
      else g.moveTo(q[0], q[1]);
    }
    g.closePath();
    g.fillStyle = gr;
    g.fill();
    g.globalAlpha = 0.5;
    g.strokeStyle = COLOURS.white;
    g.lineWidth = 1;
    g.stroke();
    g.globalAlpha = 1;
  }
  assist(g, q0);
  if ('assist' in s.rig && s.rig.assist === 'front+tail') treble(g, q1);
}

const EGI_HI = '#F2A36B';
const EGI_LO = '#B5582E';

/** CP9d: the egi (side view in the lure plane): shrimp body, eye, swept feathers, the kanna crown at the tail and, for
 *  tip-run with a sinker, the clip-on sinker under the head. */
function drawEgi(g: CanvasRenderingContext2D, P: Proj, nose: Vec3, pose: Pose, len: number, yaw: number, sinker: boolean): void {
  const xf = lureXf(nose, pose.tilt * DEG, 0);
  const N = 12;
  const up: Vec3[] = [];
  const dn: Vec3[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const hu = 0.15 * (u < 0.3 ? Math.sin(((u / 0.3) * Math.PI) / 2) : 1 - (0.85 * (u - 0.3)) / 0.7);
    const hd = 0.08 * (u < 0.25 ? Math.sin(((u / 0.25) * Math.PI) / 2) : 1 - (0.7 * (u - 0.25)) / 0.75);
    up.push(xf(-hu * len, u * len, 0));
    dn.push(xf(hd * len, u * len, 0));
  }
  const pts = [...up, ...dn.reverse()];
  const q0 = P(xf(0, 0, 0));
  const q1 = P(xf(0, len, 0));
  const lit = 0.6 + 0.4 * Math.abs(Math.cos(yaw));
  const gr = g.createLinearGradient(q0[0], q0[1], q1[0], q1[1]);
  gr.addColorStop(0, shade(EGI_HI, lit));
  gr.addColorStop(1, shade(EGI_LO, lit));
  g.beginPath();
  pts.forEach((p, i) => {
    const q = P(p);
    if (i) g.lineTo(q[0], q[1]);
    else g.moveTo(q[0], q[1]);
  });
  g.closePath();
  g.fillStyle = gr;
  g.fill();
  g.globalAlpha = 0.6;
  g.strokeStyle = COLOURS.white;
  g.lineWidth = 1;
  g.stroke();
  g.globalAlpha = 1;
  // feathers
  g.strokeStyle = '#F3E9DE';
  g.lineWidth = 2;
  g.beginPath();
  for (const u of [0.38, 0.5]) {
    const a = P(xf(-0.06 * len, u * len, 0));
    const b = P(xf(-0.12 * len, (u + 0.18) * len, 0));
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
  }
  g.stroke();
  // eye
  const e = P(xf(-0.02 * len, 0.13 * len, 0));
  g.beginPath();
  g.arc(e[0], e[1], Math.max(2, 0.035 * len * e[2]), 0, Math.PI * 2);
  g.fillStyle = COLOURS.ground;
  g.fill();
  // kanna: two crowns of spikes behind the tail
  g.strokeStyle = COLOURS.metal;
  g.lineWidth = 1.2;
  g.beginPath();
  for (const du of [0.06, 0.14]) {
    const c = P(xf(0, len * (1 + du), 0));
    const r = Math.max(3, 0.05 * len * c[2]);
    for (const a of [-1, -0.4, 0.4, 1]) {
      g.moveTo(c[0], c[1]);
      g.lineTo(c[0] + r * Math.sin(a) - r * 0.3, c[1] - r * Math.cos(a) * 0.9);
    }
  }
  g.stroke();
  if (sinker) {
    const k = P(xf(0.12 * len, 0.12 * len, 0));
    const r = Math.max(4, 0.06 * len * k[2]);
    g.beginPath();
    g.ellipse(k[0], k[1] + r, r * 0.7, r, 0, 0, Math.PI * 2);
    g.fillStyle = COLOURS.lead;
    g.fill();
  }
}

/** CP9d: a squid comes in on the fall (casting) or the stay (tip-run) and touches the egi at the end of it; it stays on
 *  during the wind / take. Screen-space drawing next to the egi (visual only). */
function drawSquid(g: CanvasRenderingContext2D, P: Proj, nose: Vec3, pose: Pose, phase: Phase, len: number, kind: ActionKind): void {
  const approach = kind === 'egiCast' ? phase.id === 'fall' : phase.id === 'stay';
  const on = kind === 'egiCast' ? phase.id === 'wind' : phase.id === 'take';
  if (!approach && !on) return;
  // approach starts in the second half of the stay (tip-run) and over the whole fall (casting)
  const k = on ? 1 : kind === 'egiCast' ? pose.k : Math.max(0, (pose.k - 0.4) / 0.6);
  if (!on && k <= 0) return;
  const xf = lureXf(nose, pose.tilt * DEG, 0);
  const touch = xf(0.05 * len, 0.75 * len, 0);
  const far: Vec3 = [touch[0] + 1.1 * len, touch[1] - 0.5 * len, 0.4 * len];
  const e = smoothStep(k);
  const head = P([far[0] + (touch[0] - far[0]) * e, far[1] + (touch[1] - far[1]) * e, far[2] + (touch[2] - far[2]) * e]);
  // mantle points away from the egi (down-current and up), arms reach toward it
  const tail = P([far[0] + 0.9 * len, far[1] + 0.25 * len, far[2]]);
  const dx = tail[0] - head[0];
  const dy = tail[1] - head[1];
  const d = Math.hypot(dx, dy) || 1;
  const ml = Math.max(22, 0.75 * len * head[2]);
  const ux = dx / d;
  const uy = dy / d;
  const cx = head[0] + ux * ml * 0.55;
  const cy = head[1] + uy * ml * 0.55;
  g.globalAlpha = on ? 1 : 0.45 + 0.55 * e;
  // arms + two longer tentacles toward the egi
  g.strokeStyle = '#C4AEA6';
  g.lineWidth = 1.6;
  g.beginPath();
  for (const [a, L] of [
    [-0.35, 0.35],
    [-0.15, 0.4],
    [0.15, 0.4],
    [0.35, 0.35],
    [-0.05, 0.6 + 0.2 * e],
    [0.05, 0.6 + 0.2 * e],
  ] as const) {
    g.moveTo(head[0], head[1]);
    g.lineTo(head[0] - (ux * Math.cos(a) - uy * Math.sin(a)) * ml * L, head[1] - (uy * Math.cos(a) + ux * Math.sin(a)) * ml * L);
  }
  g.stroke();
  // mantle + rear fins
  g.beginPath();
  g.ellipse(cx, cy, ml * 0.55, ml * 0.16, Math.atan2(uy, ux), 0, Math.PI * 2);
  g.fillStyle = '#C4AEA6';
  g.fill();
  g.beginPath();
  const fx = head[0] + ux * ml * 0.95;
  const fy = head[1] + uy * ml * 0.95;
  g.moveTo(fx - uy * ml * 0.22, fy + ux * ml * 0.22);
  g.lineTo(fx + ux * ml * 0.15, fy + uy * ml * 0.15);
  g.lineTo(fx + uy * ml * 0.22, fy - ux * ml * 0.22);
  g.closePath();
  g.fillStyle = '#A89088';
  g.fill();
  g.beginPath();
  g.arc(head[0] + ux * ml * 0.08, head[1] + uy * ml * 0.08, Math.max(1.5, ml * 0.05), 0, Math.PI * 2);
  g.fillStyle = COLOURS.ground;
  g.fill();
  g.globalAlpha = 1;
}

const smoothStep = (u: number): number => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};

function assist(g: CanvasRenderingContext2D, q: Projected): void {
  g.strokeStyle = COLOURS.metal;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(q[0] - 6, q[1] + 6, 5, 0.3, 2.8);
  g.moveTo(q[0] + 6 + 5 * Math.cos(0.3), q[1] + 6 + 5 * Math.sin(0.3));
  g.arc(q[0] + 6, q[1] + 6, 5, 0.3, 2.8);
  g.stroke();
}

function treble(g: CanvasRenderingContext2D, q: Projected): void {
  g.strokeStyle = COLOURS.metal;
  g.lineWidth = 1.5;
  g.beginPath();
  for (const dx of [-6, 0, 6]) {
    g.moveTo(q[0] + dx + 4 * Math.cos(0.3), q[1] + 5 + 4 * Math.sin(0.3));
    g.arc(q[0] + dx, q[1] + 5, 4, 0.3, 2.8);
  }
  g.stroke();
}

function drawInchiku(g: CanvasRenderingContext2D, P: Proj, nose: Vec3, pose: Pose, hex: string, yaw: number, m: number): void {
  const tl = pose.tilt * DEG;
  const xf = lureXf(nose, tl, 0);
  const r = LURE_LEN.inchiku! * m;
  // skirt: 8 strands trailing along the body axis, waving at 4 Hz
  const wave = Math.PI * 2 * 4 * pose.tc;
  g.lineWidth = 2;
  g.strokeStyle = shade(hex, 0.85);
  g.beginPath();
  for (let sIdx = 0; sIdx < 8; sIdx++) {
    const ang = (sIdx / 8) * Math.PI * 2;
    for (let j = 0; j <= 7; j++) {
      const L = r + (j / 7) * 0.72 * m;
      const amp = (j / 7) * 0.06 * m;
      const a = Math.cos(ang) * (r * 0.6) + Math.sin(wave + j * 0.9 + sIdx) * amp;
      const c = Math.sin(ang) * (r * 0.6);
      const q = P(xf(a, L, c));
      if (j) g.lineTo(q[0], q[1]);
      else g.moveTo(q[0], q[1]);
    }
  }
  g.stroke();
  // round head
  const hc = P(xf(0, r * 0.6, 0));
  const rad = Math.max(4, r * hc[2]);
  const lit = 0.55 + 0.45 * Math.abs(Math.cos(yaw));
  const gr = g.createRadialGradient(hc[0] - rad * 0.3, hc[1] - rad * 0.3, 1, hc[0], hc[1], rad);
  gr.addColorStop(0, shade(hex, lit));
  gr.addColorStop(1, shade(hex, lit * 0.6));
  g.beginPath();
  g.arc(hc[0], hc[1], rad, 0, Math.PI * 2);
  g.fillStyle = gr;
  g.fill();
  g.globalAlpha = 0.5;
  g.strokeStyle = COLOURS.white;
  g.lineWidth = 1;
  g.stroke();
  g.globalAlpha = 1;
  assist(g, P(xf(0, r * 1.3, 0)));
}

function drawPaternoster(
  g: CanvasRenderingContext2D,
  P: Proj,
  pose: Pose,
  s: AppState,
  drawLine: (end: Vec3, slack: number) => void,
): void {
  const hooks = s.rig.kind === 'paternoster' ? s.rig.hooks : 2;
  const sinkH = 0.22; // enlarged
  const base = pose.h;
  const topAttach = base + sinkH + 0.3 + 0.3 * (hooks - 1);
  const swivel: Vec3 = [0, topAttach + 0.15, 0];
  drawLine(swivel, pose.slack);
  // leader down to the sinker
  const a = P(swivel);
  const b = P([0, base + sinkH, 0]);
  g.strokeStyle = COLOURS.leader;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  // snoods stream down-current
  const ang = snoodAngle(CURRENTS[s.conditions.current]?.ms ?? 0.6) * DEG;
  const sl = 0.25;
  for (let j = 0; j < hooks; j++) {
    const y = base + sinkH + 0.3 + 0.3 * j;
    const p0 = P([0, y, 0]);
    const end: Vec3 = [Math.sin(ang) * sl, y - Math.cos(ang) * sl, 0];
    const p1 = P(end);
    g.strokeStyle = COLOURS.leader;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(p0[0], p0[1]);
    g.lineTo(p1[0], p1[1]);
    g.stroke();
    // circle hook + bait blob
    g.strokeStyle = COLOURS.metal;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(p1[0], p1[1] + 4, 4, -0.5, Math.PI + 0.8);
    g.stroke();
    const r = Math.max(4, 0.06 * p1[2]);
    g.beginPath();
    g.ellipse(p1[0] + r * 0.6, p1[1] + 6, r, r * 0.55, ang, 0, Math.PI * 2);
    g.fillStyle = COLOURS.coral;
    g.fill();
  }
  // teardrop sinker (point up), bottom at h
  const top = P([0, base + sinkH, 0]);
  const bot = P([0, base, 0]);
  const hh = bot[1] - top[1];
  const wr = Math.max(4, hh * 0.38);
  const gr = g.createLinearGradient(bot[0] - wr, 0, bot[0] + wr, 0);
  gr.addColorStop(0, shade(COLOURS.lead, 1.5));
  gr.addColorStop(1, shade(COLOURS.lead, 0.7));
  g.beginPath();
  g.moveTo(top[0], top[1]);
  g.bezierCurveTo(top[0] + wr * 0.4, top[1] + hh * 0.35, bot[0] + wr * 1.2, bot[1] - wr * 0.2, bot[0], bot[1]);
  g.bezierCurveTo(bot[0] - wr * 1.2, bot[1] - wr * 0.2, top[0] - wr * 0.4, top[1] + hh * 0.35, top[0], top[1]);
  g.fillStyle = gr;
  g.fill();
  g.globalAlpha = 0.5;
  g.strokeStyle = COLOURS.white;
  g.lineWidth = 1;
  g.stroke();
  g.globalAlpha = 1;
}


function drawFloat(
  g: CanvasRenderingContext2D,
  P: Proj,
  pose: Pose,
  span: { fromM: number; toM: number },
  drawLine: (end: Vec3, slack: number) => void,
  stroke: (pts: Vec3[], col: string, lw: number) => void,
): void {
  const x = pose.x - 1.0; // the drift runs from up-current to down-current of the frame centre
  const dip =
    pose.phase === 'take' ? 0.4 * pose.k : pose.phase === 'dropback' ? 0.4 : pose.phase === 'set' ? 0.4 * (1 - pose.k) : 0;
  const surf = span.toM;
  const floatTop: Vec3 = [x, surf + 0.18 - dip, 0];
  const floatBot: Vec3 = [x, surf - 0.18 - dip, 0];
  drawLine(floatTop, pose.slack);
  const baitY = surf - pose.h;
  const bait: Vec3 = [x + 0.15, baitY, 0];
  stroke([floatBot, [x + 0.05, (floatBot[1] + baitY) / 2, 0], bait], COLOURS.leader, 1.6);
  // ball sinker a little above the bait
  const bs = P([x + 0.12, baitY + 0.5, 0]);
  g.beginPath();
  g.arc(bs[0], bs[1], 4, 0, Math.PI * 2);
  g.fillStyle = COLOURS.lead;
  g.fill();
  // float body: accent top, white bottom
  const t = P(floatTop);
  const m = P([x, surf - dip, 0]);
  const b = P(floatBot);
  const rw = Math.max(5, 0.09 * m[2]);
  g.beginPath();
  g.ellipse(m[0], (t[1] + m[1]) / 2, rw, (m[1] - t[1]) / 2, 0, 0, Math.PI * 2);
  g.fillStyle = COLOURS.accent;
  g.fill();
  g.beginPath();
  g.ellipse(m[0], (m[1] + b[1]) / 2, rw, (b[1] - m[1]) / 2, 0, 0, Math.PI * 2);
  g.fillStyle = COLOURS.white;
  g.fill();
  // live bait (selar), nose-hooked, swimming down-current
  const q = P(bait);
  const L = Math.max(14, 0.4 * q[2]);
  const gr = g.createLinearGradient(0, q[1] - L * 0.2, 0, q[1] + L * 0.2);
  gr.addColorStop(0, COLOURS.metal);
  gr.addColorStop(1, COLOURS.metalDark);
  g.beginPath();
  g.ellipse(q[0] - L * 0.5, q[1], L * 0.5, L * 0.17, 0, 0, Math.PI * 2);
  g.moveTo(q[0] - L * 0.95, q[1]);
  g.lineTo(q[0] - L * 1.2, q[1] - L * 0.16);
  g.lineTo(q[0] - L * 1.2, q[1] + L * 0.16);
  g.closePath();
  g.fillStyle = gr;
  g.fill();
  g.globalAlpha = 0.5;
  g.strokeStyle = COLOURS.white;
  g.lineWidth = 1;
  g.stroke();
  g.globalAlpha = 1;
  g.strokeStyle = COLOURS.metal;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(q[0] + 3, q[1] + 3, 4, -0.5, Math.PI + 0.8);
  g.stroke();
}
