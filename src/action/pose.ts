// Action view (PLAN 4.X): pure motion scripts for "how to work it". No DOM.
// jigPose(kind, t, ctx) is periodic in cycleSeconds(kind, ctx), continuous at 60 fps and never throws.
import type { RigKind } from '../types';

export type PhaseId =
  | 'lift'
  | 'flutter'
  | 'drop'
  | 'jerk'
  | 'twitch'
  | 'pause'
  | 'wind'
  | 'touch'
  | 'hold'
  | 'tick'
  | 'drift'
  | 'take'
  | 'dropback'
  | 'set';

/** label = caption word, cue = one line of advice. */
export interface Phase {
  id: PhaseId;
  label: string;
  cue: string;
  dur: number;
}

export interface ActionCtx {
  depthM: number;
  currentMs: number;
  stopperToBaitM: number;
  hooks: number;
}

export interface Pose {
  phase: PhaseId;
  index: number; // phase index in the cycle
  k: number; // progress 0..1 in the phase
  /** m above the seabed of the lure nose / sinker (float rig: m BELOW the surface of the bait) */
  h: number;
  x: number; // m down-current (sway / drift)
  tilt: number; // deg, 0 = nose straight up, 90 = flat, 180 = nose down
  roll: number; // deg about the lure's long axis
  rod: number; // deg the rod tip is raised, 0..45
  slack: number; // 0..1 line bow
  /** seconds into the cycle (drives secondary motion such as the inchiku skirt wave) */
  tc: number;
  /** K2: reel handle turns since the cycle start; a whole number per cycle so the handle never jumps at the wrap */
  crank: number;
}

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const clamp01 = (u: number) => clamp(u, 0, 1);
/** quadratic ease-out */
export const easeOut = (u: number) => 1 - (1 - u) * (1 - u);
/** quadratic ease-in */
export const easeIn = (u: number) => u * u;
const smooth = (u: number) => u * u * (3 - 2 * u);
const fin = (v: number, d: number) => (Number.isFinite(v) ? v : d);

/** Sanitised context: tests and the view may pass anything. */
function norm(ctx: ActionCtx): ActionCtx {
  return {
    depthM: clamp(fin(ctx.depthM, 18), 1, 200),
    currentMs: clamp(fin(ctx.currentMs, 0.6), 0, 5),
    stopperToBaitM: clamp(fin(ctx.stopperToBaitM, 3), 0.5, 20),
    hooks: Math.round(clamp(fin(ctx.hooks, 2), 1, 3)),
  };
}

// ---- per-kind numbers (exact, so tests can pin them) ----
const SP_BASE = 0.8;
const SP_RISE = 0.9;
const MJ_BASE = 0.4;
const MJ_STEP = 0.25;
const MJ_TWITCHES = 4;
const SJ_BOTTOM = 0.3;
const IN_BOTTOM = 0.3;
const PT_LIFT = 0.35;
const FL_DRIFT = 2.0;

export function speedJigTop(depthM: number): number {
  return Math.min(15, 0.6 * depthM);
}
export function speedJigCount(depthM: number): number {
  return Math.max(1, Math.round(speedJigTop(depthM) - SJ_BOTTOM + 1e-9)); // 10.8 − 0.3 is 10.4999… in floats
}
export function inchikuTop(depthM: number): number {
  return Math.max(IN_BOTTOM + 1, Math.min(7.5, depthM - 0.5));
}

const P = (id: PhaseId, label: string, cue: string, dur: number): Phase => ({ id, label, cue, dur });

// last-call memo: the view asks for the same rig's phases every frame
let memo: { kind: RigKind; d: number; ph: readonly Phase[] } | null = null;

/** The cycle's phases, repeats expanded (e.g. 12 jerks). Only the depth changes them (speed jig, inchiku). */
export function actionPhases(kind: RigKind, ctx: ActionCtx): readonly Phase[] {
  const d = norm(ctx).depthM;
  if (memo && memo.kind === kind && memo.d === d) return memo.ph;
  const ph = buildPhases(kind, d);
  memo = { kind, d, ph };
  return ph;
}

function buildPhases(kind: RigKind, depthM: number): readonly Phase[] {
  const c = { depthM };
  switch (kind) {
    case 'slowPitch':
      return [
        P('lift', 'Lift', '½–1 crank as the rod comes up', 0.45),
        P('flutter', 'Flutter', 'Drop the tip and follow it down; most hits come now', 2.15),
      ];
    case 'speedJig': {
      const n = speedJigCount(c.depthM);
      return [
        P('drop', 'Drop', 'Free-spool back to the bottom', 3.0),
        ...Array.from({ length: n }, () => P('jerk', 'Jerk', 'One crank per jerk, fast, from the bottom up', 0.4)),
      ];
    }
    case 'microJig':
      return [
        ...Array.from({ length: MJ_TWITCHES }, () => P('twitch', 'Twitch', 'Short, fast twitches just off the bottom', 0.22)),
        P('pause', 'Pause', 'Pause: let it flutter back', 0.9),
      ];
    case 'inchiku':
      return [
        P('wind', 'Wind', "Slow, steady wind 5–10 m up; don't strike on taps, keep winding", 8.0),
        P('drop', 'Drop', 'Drop it back', 3.0),
        P('touch', 'Touch', 'Touch bottom, then wind again', 0.6),
      ];
    case 'paternoster':
      return [
        P('hold', 'Hold', 'Line tight, sinker on the bottom', 3.0),
        P('lift', 'Lift', 'Lift the rod a little', 0.6),
        P('tick', 'Tick', 'Let it tick back down: keep the sinker just touching', 0.9),
      ];
    case 'float':
    default:
      return [
        P('drift', 'Drift', 'Let the bait drift back over the school', 4.0),
        P('take', 'Take', 'Float goes under', 0.8),
        P('dropback', 'Drop-back', 'Give it a 2-second drop-back', 2.0),
        P('set', 'Set', 'Wind and lift: the circle hook sets itself', 0.6),
      ];
  }
}

export function cycleSeconds(kind: RigKind, ctx: ActionCtx): number {
  return actionPhases(kind, ctx).reduce((a, p) => a + p.dur, 0);
}

/** Height range (m) the camera frames. Float: metres below the surface. */
export function viewSpan(kind: RigKind, ctx: ActionCtx): { fromM: number; toM: number } {
  const c = norm(ctx);
  const D = c.depthM;
  switch (kind) {
    case 'slowPitch':
      return { fromM: 0, toM: Math.min(D, 2.6) };
    case 'speedJig':
      return { fromM: 0, toM: Math.min(D, SJ_BOTTOM + speedJigCount(D) + 1) };
    case 'microJig':
      return { fromM: 0, toM: Math.min(D, 2.4) };
    case 'inchiku':
      return { fromM: 0, toM: Math.min(D, inchikuTop(D) + 1) };
    case 'paternoster':
      return { fromM: 0, toM: Math.min(D, 1.6) };
    case 'float':
    default:
      return { fromM: 0, toM: c.stopperToBaitM + 1.5 };
  }
}

/** Snood angle (deg from vertical) for the paternoster: atan(current / 0.4), clamped 10–70. */
export function snoodAngle(currentMs: number): number {
  return clamp((Math.atan(Math.max(0, fin(currentMs, 0)) / 0.4) * 180) / Math.PI, 10, 70);
}

type Motion = Omit<Pose, 'phase' | 'index' | 'k' | 'tc' | 'crank'>;
const REST: Motion = { h: 0, x: 0, tilt: 0, roll: 0, rod: 0, slack: 0 };

/** K2 turns per phase (integer total per cycle): slow pitch lift 1 (spec "½–1 crank"), speed jig 1 per jerk, micro jig
 *  ½ per twitch, inchiku wind 10 (≈ 0.72 m per turn), float set 2; drops, flutters, pauses, holds and drifts: 0. */
export const CRANK_TURNS: Partial<Record<PhaseId, number>> = { lift: 1, jerk: 1, twitch: 0.5, wind: 10, set: 2 };
function phaseTurns(kind: RigKind, id: PhaseId): number {
  if (kind === 'paternoster') return 0; // the paternoster lift is the rod, not the reel
  return CRANK_TURNS[id] ?? 0;
}

/** Turns since the cycle start at phase i, progress k (the handle eases with the lift / jerk, linear for the wind). */
function crankAt(kind: RigKind, ph: readonly Phase[], i: number, k: number): number {
  let c = 0;
  for (let j = 0; j < i; j++) c += phaseTurns(kind, ph[j]!.id);
  const id = ph[i]!.id;
  return c + phaseTurns(kind, id) * (id === 'wind' ? k : easeOut(k));
}

/** Motion inside phase i at progress k (u = seconds into the phase). */
function motion(kind: RigKind, ph: readonly Phase[], i: number, k: number, u: number, c: ActionCtx): Motion {
  const id = ph[i]!.id;
  switch (kind) {
    case 'slowPitch': {
      if (id === 'lift') {
        return { ...REST, h: SP_BASE + SP_RISE * easeOut(k), tilt: 80 - 65 * easeOut(k), rod: 35 * easeOut(k) };
      }
      const env = Math.sin(Math.PI * k); // fades sway/roll to 0 at both ends: continuous over the cycle
      return {
        h: SP_BASE + SP_RISE * (1 - k),
        tilt: u < 0.2 ? 15 + 67 * easeOut(u / 0.2) : 82 + 8 * Math.sin(TAU * 2.2 * (u - 0.2)),
        roll: 45 * Math.sin(TAU * 2.2 * u) * env,
        x: 0.25 * Math.sin(TAU * 1.1 * u) * env,
        rod: 35 * (1 - easeOut(clamp01(k * 3))),
        slack: 0.35 * Math.sin(Math.PI * clamp01(1.4 * k)),
      };
    }
    case 'speedJig': {
      const n = ph.length - 1;
      if (id === 'drop') {
        const top = SJ_BOTTOM + n;
        return {
          ...REST,
          h: top - (top - SJ_BOTTOM) * easeIn(k),
          tilt: 170 + 15 * Math.sin(TAU * 1.5 * u),
          roll: 360 * u,
          slack: 0.5 * Math.sin(Math.PI * k),
        };
      }
      const j = i - 1; // jerk index
      const sgn = j % 2 === 0 ? 1 : -1;
      return {
        ...REST,
        h: SJ_BOTTOM + j + easeOut(k),
        tilt: 10 + 25 * sgn * Math.sin(Math.PI * k),
        rod: 40 * Math.sin(Math.PI * k),
      };
    }
    case 'microJig': {
      if (id === 'twitch') {
        const sgn = i % 2 === 0 ? 1 : -1;
        return {
          ...REST,
          h: MJ_BASE + MJ_STEP * (i + easeOut(k)),
          tilt: 20 + 30 * sgn * Math.sin(Math.PI * k),
          rod: 20 * Math.sin(Math.PI * k),
        };
      }
      const top = MJ_BASE + MJ_STEP * MJ_TWITCHES;
      return {
        ...REST,
        h: top - (top - MJ_BASE) * k,
        tilt: 20 + 65 * easeOut(clamp01(k / 0.3)),
        roll: 30 * Math.sin(TAU * 3 * u) * Math.sin(Math.PI * k),
        slack: 0.3 * Math.sin(Math.PI * k),
      };
    }
    case 'inchiku': {
      const top = inchikuTop(c.depthM);
      if (id === 'wind') return { ...REST, h: IN_BOTTOM + (top - IN_BOTTOM) * k, tilt: 10, rod: 10 };
      if (id === 'drop') {
        return { ...REST, h: top - (top - IN_BOTTOM) * easeIn(k), tilt: 170, rod: 10 * (1 - k), slack: 0.4 * Math.sin(Math.PI * k) };
      }
      return { ...REST, h: IN_BOTTOM * (1 - Math.sin(Math.PI * k)), tilt: 170 - 160 * smooth(k), rod: 10 * k };
    }
    case 'paternoster': {
      if (id === 'hold') return { ...REST };
      if (id === 'lift') return { ...REST, h: PT_LIFT * easeOut(k), rod: 25 * easeOut(k) };
      // tick: fall to the bottom (first 60 %), then one 5 cm bounce
      const h = k < 0.6 ? PT_LIFT * (1 - easeIn(k / 0.6)) : 0.05 * Math.sin((Math.PI * (k - 0.6)) / 0.4);
      return { ...REST, h, rod: 25 * (1 - easeOut(k)) };
    }
    case 'float':
    default: {
      const h = c.stopperToBaitM;
      if (id === 'drift') {
        return { ...REST, h, x: FL_DRIFT * k, rod: 10 + 30 * (1 - easeOut(clamp01(k * 4))), slack: 0.3 * easeOut(clamp01(k * 4)) };
      }
      if (id === 'take') return { ...REST, h, x: FL_DRIFT, rod: 10 * (1 - k), slack: 0.3 + 0.7 * k };
      if (id === 'dropback') return { ...REST, h, x: FL_DRIFT, rod: 0, slack: 1 };
      // set: wind and lift; the drift resets for the next pass (smoothly, so the scene never jumps)
      return { ...REST, h, x: FL_DRIFT * (1 - smooth(k)), rod: 40 * easeOut(k), slack: 1 - easeOut(k) };
    }
  }
}

/** Pose at time t (s). Periodic in cycleSeconds; never throws (bad input → a finite pose). */
export function jigPose(kind: RigKind, t: number, ctx: ActionCtx): Pose {
  const c = norm(ctx);
  const ph = actionPhases(kind, c);
  const T = ph.reduce((a, p) => a + p.dur, 0);
  const tt = Number.isFinite(t) ? t : 0;
  let tc = ((tt % T) + T) % T;
  if (T - tc < 1e-9) tc = 0;
  let u = tc;
  let i = 0;
  while (i < ph.length - 1 && u >= ph[i]!.dur) {
    u -= ph[i]!.dur;
    i++;
  }
  const dur = ph[i]!.dur;
  const k = clamp01(u / dur);
  const m = motion(kind, ph, i, k, Math.min(u, dur), c);
  return {
    phase: ph[i]!.id,
    index: i,
    k,
    h: kind === 'float' ? m.h : clamp(m.h, 0, c.depthM),
    x: m.x,
    tilt: m.tilt,
    roll: m.roll,
    rod: clamp(m.rod, 0, 45),
    slack: clamp01(m.slack),
    tc,
    crank: crankAt(kind, ph, i, k),
  };
}

/** Total reel turns per cycle (an integer). */
export function cycleTurns(kind: RigKind, ctx: ActionCtx): number {
  return actionPhases(kind, ctx).reduce((a, p) => a + phaseTurns(kind, p.id), 0);
}

/** Start time (s) of phase i, and the middle of it (Step / reduced motion keyframes). */
export function phaseStart(kind: RigKind, ctx: ActionCtx, i: number): number {
  const ph = actionPhases(kind, ctx);
  let t = 0;
  for (let j = 0; j < i && j < ph.length; j++) t += ph[j]!.dur;
  return t;
}
export function phaseMiddle(kind: RigKind, ctx: ActionCtx, i: number): number {
  const ph = actionPhases(kind, ctx);
  const j = ((i % ph.length) + ph.length) % ph.length;
  return phaseStart(kind, ctx, j) + ph[j]!.dur / 2;
}

/** Phases with consecutive repeats collapsed: [{phase, count}] (for the aria-label and the steps list). */
export function phaseGroups(kind: RigKind, ctx: ActionCtx): { phase: Phase; count: number }[] {
  const out: { phase: Phase; count: number }[] = [];
  for (const p of actionPhases(kind, ctx)) {
    const last = out[out.length - 1];
    if (last && last.phase.id === p.id) last.count++;
    else out.push({ phase: p, count: 1 });
  }
  return out;
}

/** "Lift, then Flutter" / "Drop, then Jerk ×11". */
export function actionSummary(kind: RigKind, ctx: ActionCtx): string {
  return phaseGroups(kind, ctx)
    .map((g) => (g.count > 1 ? `${g.phase.label} ×${g.count}` : g.phase.label))
    .join(', then ');
}

/** One line per step: "Lift (0.45 s): ½–1 crank as the rod comes up". */
export function actionSteps(kind: RigKind, ctx: ActionCtx): string[] {
  return phaseGroups(kind, ctx).map((g) =>
    g.count > 1
      ? `${g.phase.label} ×${g.count} (${g.phase.dur} s each): ${g.phase.cue}`
      : `${g.phase.label} (${g.phase.dur} s): ${g.phase.cue}`,
  );
}
