// CP5.7a (PLAN 4.X): pure motion scripts (pose.ts) and the camera (project.ts).
import { describe, expect, it } from 'vitest';
import type { ActionCtx, ActionKind, PhaseId, Pose } from '../src/action/pose';
import {
  actionKindOf,
  actionPhases,
  actionSteps,
  actionSummary,
  cycleSeconds,
  cycleTurns,
  jigPose,
  phaseMiddle,
  snoodAngle,
  viewSpan,
} from '../src/action/pose';
import { fitDistance, makeCamera } from '../src/action/project';

const KINDS: ActionKind[] = ['slowPitch', 'speedJig', 'microJig', 'inchiku', 'paternoster', 'float', 'egiCast', 'egiTiprun'];
const DEPTHS = [8, 18, 40];
const CURRENTS = { slack: 0.1, strong: 1.0 };
const FIELDS = ['h', 'x', 'tilt', 'roll', 'rod', 'slack', 'k', 'tc', 'index', 'crank'] as const;

const cases: [ActionKind, number, string, ActionCtx][] = [];
for (const kind of KINDS)
  for (const d of DEPTHS)
    for (const [cn, ms] of Object.entries(CURRENTS))
      cases.push([kind, d, cn, { depthM: d, currentMs: ms, stopperToBaitM: 3, hooks: 2 }]);

/** All poses over two cycles at 60 fps. */
function frames(kind: ActionKind, ctx: ActionCtx): Pose[] {
  const T = cycleSeconds(kind, ctx);
  const n = Math.ceil((2 * T) / (1 / 60));
  return Array.from({ length: n + 1 }, (_, i) => jigPose(kind, i / 60, ctx));
}

const ORDER: Record<ActionKind, PhaseId[]> = {
  slowPitch: ['lift', 'flutter'],
  speedJig: ['drop', 'jerk'],
  microJig: ['twitch', 'pause'],
  inchiku: ['wind', 'drop', 'touch'],
  paternoster: ['hold', 'lift', 'tick'],
  float: ['drift', 'take', 'dropback', 'set'],
  egiCast: ['drop', 'jerk', 'fall', 'wind'],
  egiTiprun: ['jerk', 'stay', 'take', 'drop'],
};

describe.each(cases)('%s at %i m, %s current', (kind, depth, _c, ctx) => {
  const T = cycleSeconds(kind, ctx);
  const all = frames(kind, ctx);

  it('is periodic in cycleSeconds', () => {
    for (let i = 0; i < 40; i++) {
      const t = 0.137 + i * 0.311;
      const a = jigPose(kind, t, ctx);
      const b = jigPose(kind, t + T, ctx);
      expect(b.phase).toBe(a.phase);
      for (const f of FIELDS) expect(Math.abs(b[f] - a[f]), `${f} at t=${t}`).toBeLessThan(1e-6);
    }
  });

  it('is continuous at 60 fps (tilt flips only at a phase boundary)', () => {
    for (let i = 1; i < all.length; i++) {
      const p = all[i - 1]!;
      const q = all[i]!;
      expect(Math.abs(q.h - p.h), `h at frame ${i}`).toBeLessThanOrEqual(0.2);
      expect(Math.abs(q.x - p.x), `x at frame ${i}`).toBeLessThanOrEqual(0.2);
      if (q.index === p.index) expect(Math.abs(q.tilt - p.tilt), `tilt at frame ${i}`).toBeLessThanOrEqual(30);
    }
  });

  it('stays in bounds', () => {
    for (const p of all) {
      expect(p.h).toBeGreaterThanOrEqual(0);
      expect(p.h).toBeLessThanOrEqual(depth);
      if (kind === 'float') expect(p.h).toBe(ctx.stopperToBaitM);
      expect(p.rod).toBeGreaterThanOrEqual(0);
      expect(p.rod).toBeLessThanOrEqual(45);
      expect(p.slack).toBeGreaterThanOrEqual(0);
      expect(p.slack).toBeLessThanOrEqual(1);
      for (const f of FIELDS) expect(Number.isFinite(p[f])).toBe(true);
    }
  });

  it('every phase has a label, a cue and a duration, in the table order', () => {
    const ph = actionPhases(kind, ctx);
    for (const p of ph) {
      expect(p.label.length).toBeGreaterThan(0);
      expect(p.cue.length).toBeGreaterThan(0);
      expect(p.dur).toBeGreaterThan(0);
    }
    const ids = ph.map((p) => p.id).filter((id, i, a) => i === 0 || a[i - 1] !== id);
    expect(ids).toEqual(ORDER[kind]);
    expect(T).toBeCloseTo(ph.reduce((a, p) => a + p.dur, 0), 9);
  });

  it('frames the motion: every pose lies inside viewSpan', () => {
    const sp = viewSpan(kind, ctx);
    expect(sp.fromM).toBeLessThan(sp.toM);
    for (const p of all) {
      expect(p.h).toBeGreaterThanOrEqual(sp.fromM);
      expect(p.h).toBeLessThanOrEqual(sp.toM);
    }
  });
});

describe('cadence pins', () => {
  const ctx = (d: number): ActionCtx => ({ depthM: d, currentMs: 0.6, stopperToBaitM: 3, hooks: 2 });
  const hs = (kind: ActionKind, c: ActionCtx) => frames(kind, c).map((p) => p.h);

  it('slow pitch: lift rise 0.5–1.2 m and the flutter lasts > 3 × the lift', () => {
    for (const d of DEPTHS) {
      const c = ctx(d);
      const ph = actionPhases('slowPitch', c);
      const lift = ph.find((p) => p.id === 'lift')!;
      const flutter = ph.find((p) => p.id === 'flutter')!;
      const rise = jigPose('slowPitch', lift.dur - 1e-9, c).h - jigPose('slowPitch', 0, c).h;
      expect(rise).toBeGreaterThanOrEqual(0.5);
      expect(rise).toBeLessThanOrEqual(1.2);
      expect(flutter.dur).toBeGreaterThan(3 * lift.dur);
    }
  });

  it('speed jig: works up to min(10, 0.5 D) − 0.5 and has exactly one drop', () => {
    for (const d of DEPTHS) {
      const c = ctx(d);
      expect(Math.max(...hs('speedJig', c))).toBeGreaterThanOrEqual(Math.min(10, 0.5 * d) - 0.5);
      expect(actionPhases('speedJig', c).filter((p) => p.id === 'drop')).toHaveLength(1);
    }
  });

  it('micro jig stays within 2 m of the bottom', () => {
    for (const d of DEPTHS) expect(Math.max(...hs('microJig', ctx(d)))).toBeLessThanOrEqual(2);
  });

  it('inchiku: winds 5–10 m up, then the drop ends ≤ 0.5 m', () => {
    for (const d of DEPTHS) {
      const c = ctx(d);
      const ph = actionPhases('inchiku', c);
      const wind = ph[0]!;
      const drop = ph[1]!;
      const rise = jigPose('inchiku', wind.dur - 1e-9, c).h - jigPose('inchiku', 0, c).h;
      expect(rise).toBeGreaterThanOrEqual(5);
      expect(rise).toBeLessThanOrEqual(10);
      expect(jigPose('inchiku', wind.dur + drop.dur - 1e-9, c).h).toBeLessThanOrEqual(0.5);
    }
  });

  it('paternoster: the sinker never leaves the bottom by more than 0.4 m', () => {
    for (const d of DEPTHS) expect(Math.max(...hs('paternoster', ctx(d)))).toBeLessThanOrEqual(0.4);
  });

  it('float: has a 2-second drop-back', () => {
    const dropback = actionPhases('float', ctx(18)).find((p) => p.id === 'dropback');
    expect(dropback?.dur).toBe(2.0);
  });

  it('snood angle follows the current, clamped 10–70°', () => {
    expect(snoodAngle(0)).toBe(10);
    expect(snoodAngle(0.4)).toBeCloseTo(45, 6);
    expect(snoodAngle(5)).toBe(70);
  });

  it('never throws on bad input', () => {
    for (const k of KINDS) {
      const p = jigPose(k, NaN, { depthM: NaN, currentMs: -1, stopperToBaitM: Infinity, hooks: 9 });
      for (const f of FIELDS) expect(Number.isFinite(p[f])).toBe(true);
    }
  });

  it('phaseMiddle lands in the middle of each phase and wraps', () => {
    const c = ctx(18);
    const ph = actionPhases('inchiku', c);
    ph.forEach((_p, i) => {
      const pose = jigPose('inchiku', phaseMiddle('inchiku', c, i), c);
      expect(pose.index).toBe(i);
      expect(pose.k).toBeCloseTo(0.5, 6);
    });
    expect(jigPose('inchiku', phaseMiddle('inchiku', c, ph.length), c).index).toBe(0);
  });

  it('text description: summary and steps collapse repeats', () => {
    const c = ctx(18);
    expect(actionSummary('slowPitch', c)).toBe('Lift, then Flutter');
    expect(actionSummary('speedJig', c)).toBe('Drop, then Jerk ×11');
    expect(actionSteps('slowPitch', c)[0]).toBe('Lift (0.45 s): ½–1 crank as the rod comes up');
    expect(actionSteps('speedJig', c)[1]).toBe('Jerk ×11 (0.4 s each): One crank per jerk, fast, from the bottom up');
  });
});

describe('camera (project.ts)', () => {
  const base = { w: 400, h: 600, yaw: 0, pitch: 0.2, target: [0, 1, 0] as const, dist: 8, fov: 0.62 };

  it('projects the target to the canvas centre', () => {
    const [x, y] = makeCamera(base)([0, 1, 0]);
    expect(x).toBeCloseTo(200, 9);
    expect(y).toBeCloseTo(300, 9);
  });

  it('a farther point gets a smaller scale', () => {
    const P = makeCamera({ ...base, pitch: 0 });
    expect(P([0, 1, 2])[2]).toBeLessThan(P([0, 1, 0])[2]);
    expect(P([0, 1, -2])[2]).toBeGreaterThan(P([0, 1, 0])[2]);
  });

  it('yaw 90° maps +x to the depth axis', () => {
    const P = makeCamera({ ...base, pitch: 0, yaw: Math.PI / 2 });
    const [x, , s] = P([1, 1, 0]);
    expect(x).toBeCloseTo(200, 6);
    expect(s).toBeLessThan(P([0, 1, 0])[2]);
  });

  it('fitDistance frames both extents (corners inside the canvas)', () => {
    for (const [w, h] of [
      [400, 600],
      [800, 400],
      [312, 200],
    ] as const) {
      const halfW = 2.1;
      const halfH = 1.9;
      const dist = fitDistance(halfW, halfH, 0.62, w / h);
      const P = makeCamera({ w, h, yaw: 0, pitch: 0, target: [0, 0, 0], dist, fov: 0.62 });
      for (const sx of [-1, 1])
        for (const sy of [-1, 1]) {
          const [x, y] = P([sx * halfW, sy * halfH, 0]);
          expect(x).toBeGreaterThanOrEqual(-1e-6);
          expect(x).toBeLessThanOrEqual(w + 1e-6);
          expect(y).toBeGreaterThanOrEqual(-1e-6);
          expect(y).toBeLessThanOrEqual(h + 1e-6);
        }
      // and it's tight: one extent touches the edge
      const [x1, y1] = P([halfW, halfH, 0]);
      expect(Math.min(Math.abs(x1 - w), Math.abs(y1))).toBeLessThan(1e-6);
    }
  });
});

describe('K2 reel crank', () => {
  const TURNS: Record<ActionKind, (d: number) => number> = {
    slowPitch: () => 1,
    speedJig: (d) => actionPhases('speedJig', { depthM: d, currentMs: 0.6, stopperToBaitM: 3, hooks: 2 }).length - 1,
    microJig: () => 2,
    inchiku: () => 10,
    paternoster: () => 0,
    float: () => 2,
    egiCast: () => 12, // 2 jerks + wind in
    egiTiprun: () => 5, // 5 jerks
  };
  const STILL: PhaseId[] = ['drop', 'flutter', 'pause', 'hold', 'drift', 'take', 'dropback', 'touch', 'tick', 'fall', 'stay'];
  it.each(cases)('%s at %i m, %s current: monotonic, whole turns per cycle, still while not winding', (kind, depth, _c, ctx) => {
    const T = cycleSeconds(kind, ctx);
    const all = frames(kind, ctx).filter((_, i) => i / 60 < T - 1e-6);
    for (let i = 1; i < all.length; i++) expect(all[i]!.crank).toBeGreaterThanOrEqual(all[i - 1]!.crank - 1e-9);
    const total = cycleTurns(kind, ctx);
    expect(Number.isInteger(total)).toBe(true);
    expect(total).toBe(TURNS[kind](depth));
    expect(jigPose(kind, T - 1e-7, ctx).crank).toBeCloseTo(total, 4);
    expect(jigPose(kind, 0, ctx).crank).toBe(0);
    // per phase: the crank is constant through the still phases and moves by the table value in the others
    const ph = actionPhases(kind, ctx);
    let t = 0;
    for (const p of ph) {
      const a = jigPose(kind, t + 1e-7, ctx).crank;
      const b = jigPose(kind, t + p.dur - 1e-7, ctx).crank;
      if (STILL.includes(p.id) || kind === 'paternoster') expect(b - a, p.id).toBeCloseTo(0, 5);
      else expect(b - a, p.id).toBeCloseTo({ lift: 1, jerk: 1, twitch: 0.5, wind: 10, set: 2 }[p.id as 'lift'] ?? -1, 4);
      t += p.dur;
    }
  });
});

// CP9d step 20: egi motions (visual timings are not facts, so no seconds are ever printed)
describe('egi action (CP9d)', () => {
  const ctx = (d: number, fallS?: number): ActionCtx => ({ depthM: d, currentMs: 0.3, stopperToBaitM: 3, hooks: 2, fallS });
  it('maps the rig to the method', () => {
    expect(actionKindOf({ kind: 'egi', method: 'cast', grade: 2.5, sink: 'standard', sinkerG: 0 })).toBe('egiCast');
    expect(actionKindOf({ kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 15 })).toBe('egiTiprun');
    expect(actionKindOf({ kind: 'microJig', jigGrams: 20, material: 'lead', colour: 'glow', assist: 'front' })).toBe('microJig');
  });
  it('cast: sink, 2 jerks of 0.4 s (+1 m each), a 3 s fall back to the bottom', () => {
    const c = ctx(5, 25);
    const ph = actionPhases('egiCast', c);
    expect(ph.filter((p) => p.id === 'jerk').map((p) => p.dur)).toEqual([0.4, 0.4]);
    expect(ph.find((p) => p.id === 'fall')!.dur).toBe(3);
    const t1 = ph[0]!.dur;
    expect(jigPose('egiCast', t1 - 1e-9, c).h).toBeCloseTo(0, 6);
    expect(jigPose('egiCast', t1 + 0.4 - 1e-9, c).h).toBeCloseTo(1, 6);
    expect(jigPose('egiCast', t1 + 0.8 - 1e-9, c).h).toBeCloseTo(2, 6);
    expect(jigPose('egiCast', t1 + 3.8 - 1e-9, c).h).toBeCloseTo(0, 6);
  });
  it('tip-run: 5 jerk-lifts, then a 6 s stay while the egi drifts sideways', () => {
    const c = ctx(20);
    const ph = actionPhases('egiTiprun', c);
    expect(ph.filter((p) => p.id === 'jerk')).toHaveLength(5);
    expect(ph.find((p) => p.id === 'stay')!.dur).toBe(6);
    const stay0 = phaseMiddle('egiTiprun', c, 5) - 3;
    expect(jigPose('egiTiprun', stay0 + 6 - 1e-6, c).x).toBeGreaterThan(jigPose('egiTiprun', stay0 + 1e-6, c).x + 0.5);
  });
  it('summary sentences from the plan; the steps print no seconds', () => {
    expect(actionSummary('egiCast', ctx(5, 25))).toBe('Cast, let it sink (≈ 25 s), jerk-jerk, let it fall: squid take on the fall.');
    expect(actionSummary('egiTiprun', ctx(20))).toBe('Jerk about 5 times, stop and hold; watch the rod tip during the stay.');
    for (const k of ['egiCast', 'egiTiprun'] as const) for (const l of actionSteps(k, ctx(20, 100))) expect(l).not.toMatch(/\d s\b|\(\d/);
  });
});
