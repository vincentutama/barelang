import { describe, expect, it } from 'vitest';
import type { AppState, CheckResult, FloatRig, JigRig, Level, PaternosterRig } from '../src/types';
import { loadPreset, PRESETS } from '../src/data/presets';
import {
  CHECK_TITLES,
  leanFor,
  leanLevel,
  recommendFor,
  rigWeight,
  runChecks,
} from '../src/tackle/checks';
import type { CheckId } from '../src/tackle/checks';

/** Fresh state from a preset clone, then apply a mutator. */
function make(id: string, mut?: (s: AppState) => void): AppState {
  const p = loadPreset(id)!;
  const s: AppState = { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
  mut?.(s);
  return s;
}
const pat = (s: AppState) => s.rig as PaternosterRig;
const flt = (s: AppState) => s.rig as FloatRig;

function check(s: AppState, id: CheckId): CheckResult {
  const r = runChecks(s).find((c) => c.id === id);
  if (!r) throw new Error(`no ${id}`);
  return r;
}
function expectLevel(s: AppState, id: CheckId, level: Level): CheckResult {
  const r = check(s, id);
  expect(r.id).toBe(id);
  expect(r.level).toBe(level);
  expect(r.title).toBe(CHECK_TITLES[id]);
  expect(r.detail.length).toBeGreaterThan(0);
  return r;
}

const ORDER: CheckId[] = ['rod-weight', 'rod-pe', 'leader-ratio', 'weak-link', 'snood-tangle', 'lean', 'capacity', 'wire', 'drag'];

describe('runChecks shape', () => {
  it('returns exactly 9 rows in fixed order with fixed titles', () => {
    for (const p of PRESETS) {
      const rows = runChecks(make(p.id));
      expect(rows.map((r) => r.id)).toEqual(ORDER);
      expect(rows.map((r) => r.title)).toEqual([
        'Rod weight range',
        'Line vs rod',
        'Leader to main line',
        'Weak link',
        'Snood tangle',
        'Line lean',
        'Reel capacity',
        'Wire trace',
        'Drag setting',
      ]);
    }
  });
  it('unknown rodId falls back to the first rod without throwing', () => {
    const s = make('kerapu-reef', (s) => {
      (s.tackle as { rodId: string }).rodId = 'nope';
    });
    expect(runChecks(s)).toHaveLength(9);
  });
  it('does not mutate PRESETS (loadPreset deep-copies)', () => {
    const s = make('kerapu-reef', (s) => {
      pat(s).sinkerOz = 16;
    });
    expect(pat(s).sinkerOz).toBe(16);
    expect((loadPreset('kerapu-reef')!.rig as PaternosterRig).sinkerOz).toBe(5);
  });
});

describe('per-preset levels (PLAN CP2 table)', () => {
  const table: [string, Level[], string][] = [
    ['kerapu-reef', ['ok', 'ok', 'warn', 'ok', 'ok', 'ok', 'ok', 'ok'], 'Set drag to 3.4–4.1 kg (approx.)'],
    ['tenggiri-live', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'], 'Set drag to 5.1–6.1 kg (approx.)'],
    ['talang-speed', ['ok', 'ok', 'warn', 'ok', 'ok', 'bad', 'ok', 'ok'], 'Set drag to 3.4–4.1 kg (approx.)'],
    ['micro-mixed', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'], 'Set drag to 1.8–2.2 kg (approx.)'],
    // guide-only presets (PLAN CP4): every row ok
    ['spj-reef', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'], 'Set drag to 2.8–3.4 kg (approx.)'],
    ['inchiku-reef', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'], 'Set drag to 2.3–2.7 kg (approx.)'],
    // CP9d egi presets (guide-only): every row ok
    ['cumi-dermaga', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'], 'Set drag to 1.1–1.4 kg (approx.)'],
    ['sotong-tiprun', ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'], 'Set drag to 1.1–1.4 kg (approx.)'],
  ];
  it.each(table)('%s', (id, levels, dragDetail) => {
    const rows = runChecks(make(id));
    expect(rows.map((r) => r.level)).toEqual([...levels, 'ok']);
    expect(rows[8]!.detail).toBe(dragDetail);
    for (const r of rows) expect(r.detail.length).toBeGreaterThan(0);
  });
});

describe('rod-weight', () => {
  it('ok inside range', () => expectLevel(make('kerapu-reef'), 'rod-weight', 'ok'));
  it('warn just above max (12 oz = 340.2 g on 85–340 g)', () =>
    expectLevel(make('kerapu-reef', (s) => void (pat(s).sinkerOz = 12)), 'rod-weight', 'warn'));
  it('warn just below min (70 g jig on 80–250 g speed rod)', () =>
    expectLevel(make('talang-speed', (s) => void ((s.rig as JigRig).jigGrams = 70)), 'rod-weight', 'warn'));
  it('bad far below min (60 g jig on speed rod — why F1 set the default to 80 g)', () =>
    expectLevel(make('talang-speed', (s) => void ((s.rig as JigRig).jigGrams = 60)), 'rod-weight', 'bad'));
  it('bad far above max (16 oz)', () =>
    expectLevel(make('kerapu-reef', (s) => void (pat(s).sinkerOz = 16)), 'rod-weight', 'bad'));
});

describe('rod-pe', () => {
  it('ok inside range', () => expectLevel(make('kerapu-reef'), 'rod-pe', 'ok'));
  it('warn one step outside (PE 1.5 on PE 2–4)', () =>
    expectLevel(make('kerapu-reef', (s) => void (s.tackle.main.rating = 1.5)), 'rod-pe', 'warn'));
  it('bad further outside (PE 0.8 on PE 2–4)', () =>
    expectLevel(make('kerapu-reef', (s) => void (s.tackle.main.rating = 0.8)), 'rod-pe', 'bad'));
  it('mono uses its PE equivalent and says so', () => {
    const r = expectLevel(make('kerapu-reef', (s) => void (s.tackle.main = { kind: 'mono', rating: 30 })), 'rod-pe', 'ok');
    expect(r.detail).toContain('mono 30 lb ≈ PE 2');
  });
});

describe('leader-ratio', () => {
  const lr = (mainPe: number, leaderLb: number) =>
    make('kerapu-reef', (s) => {
      s.tackle.main = { kind: 'pe', rating: mainPe };
      s.tackle.leader.lb = leaderLb;
    });
  it('ok 1.33 (tenggiri preset)', () => expectLevel(make('tenggiri-live'), 'leader-ratio', 'ok'));
  it('ok at 1.5 boundary (30 lb on PE 1 = 20 lb)', () => expectLevel(lr(1, 30), 'leader-ratio', 'ok'));
  it('warn low side 0.83 (25 lb on PE 2)', () => expectLevel(lr(2, 25), 'leader-ratio', 'warn'));
  it('warn high side 1.67 (kerapu preset)', () => expectLevel(make('kerapu-reef'), 'leader-ratio', 'warn'));
  it('warn at 2.0 boundary (40 lb on PE 1)', () => expectLevel(lr(1, 40), 'leader-ratio', 'warn'));
  it('bad low 0.67 (20 lb on PE 2)', () => expectLevel(lr(2, 20), 'leader-ratio', 'bad'));
  it('bad high 2.67 (80 lb on PE 2)', () => expectLevel(lr(2, 80), 'leader-ratio', 'bad'));
});

describe('weak-link', () => {
  it('ok N/A on non-paternoster', () => {
    const r = expectLevel(make('talang-speed'), 'weak-link', 'ok');
    expect(r.detail).toBe('No weak link on this rig.');
  });
  it('ok kerapu default 15 lb < 18 (Q1)', () => expectLevel(make('kerapu-reef'), 'weak-link', 'ok'));
  it('warn when off', () =>
    expectLevel(make('kerapu-reef', (s) => void (pat(s).weakLink.on = false)), 'weak-link', 'warn'));
  it('bad at 20 lb, names the max', () => {
    const r = expectLevel(make('kerapu-reef', (s) => void (pat(s).weakLink.lb = 20)), 'weak-link', 'bad');
    expect(r.detail).toContain('Use 15 lb or less');
  });
});

describe('snood-tangle', () => {
  it('ok N/A on non-paternoster', () => expectLevel(make('micro-mixed'), 'snood-tangle', 'ok'));
  it('ok N/A with one hook', () =>
    expectLevel(make('kerapu-reef', (s) => void Object.assign(pat(s), { hooks: 1, snoodCm: 40 })), 'snood-tangle', 'ok'));
  it('ok 25/55', () => expectLevel(make('kerapu-reef'), 'snood-tangle', 'ok'));
  it('warn 30/55 = 0.55', () =>
    expectLevel(make('kerapu-reef', (s) => void (pat(s).snoodCm = 30)), 'snood-tangle', 'warn'));
  it('warn at 0.6 boundary (30/50)', () =>
    expectLevel(make('kerapu-reef', (s) => void Object.assign(pat(s), { snoodCm: 30, hookSpacingCm: 50 })), 'snood-tangle', 'warn'));
  it('bad 35/55 > 0.6', () =>
    expectLevel(make('kerapu-reef', (s) => void (pat(s).snoodCm = 35)), 'snood-tangle', 'bad'));
});

describe('lean', () => {
  it('ok N/A on float (D4)', () => {
    const r = expectLevel(make('tenggiri-live'), 'lean', 'ok');
    expect(r.detail).toBe('Not applicable: the float holds the bait at 3 m; let it drift back with the current.');
  });
  it('ok kerapu (21.7°)', () => expectLevel(make('kerapu-reef'), 'lean', 'ok'));
  it('warn 31° with a concrete fix', () => {
    const s = make('kerapu-reef', (s) => {
      s.conditions.depthM = 20;
      pat(s).sinkerOz = 4;
    });
    const r = expectLevel(s, 'lean', 'warn');
    expect(r.detail).toContain('Go up to 5 oz');
    expect(r.detail).toContain('drop to PE 1.5');
  });
  it('bad > 45° (talang preset 46.8°)', () => expectLevel(make('talang-speed'), 'lean', 'bad'));
  it('bad when it does not hold', () => {
    const s = make('kerapu-reef', (s) => {
      s.conditions.depthM = 30;
      s.conditions.current = 'strong';
      pat(s).sinkerOz = 8;
    });
    const r = expectLevel(s, 'lean', 'bad');
    expect(r.detail).toContain("can't hold");
  });
  it('jig at 120 g / 25.09° is ok only via D1 rounding', () => {
    const s = make('talang-speed', (s) => {
      s.rig = { kind: 'slowPitch', jigGrams: 120, material: 'lead', colour: 'glow', assist: 'front' };
      s.tackle.main.rating = 1.5;
    });
    expectLevel(s, 'lean', 'ok');
  });
});

describe('capacity', () => {
  it('ok kerapu (300 m vs ~19 m out)', () => expectLevel(make('kerapu-reef'), 'capacity', 'ok'));
  it('warn between +100 and +150 m', () =>
    expectLevel(make('kerapu-reef', (s) => void (s.tackle.spoolM = 140)), 'capacity', 'warn'));
  it('bad under +100 m', () => expectLevel(make('kerapu-reef', (s) => void (s.tackle.spoolM = 100)), 'capacity', 'bad'));
  it('float uses depth (12 m): 170 ok, 120 warn', () => {
    expectLevel(make('tenggiri-live', (s) => void (s.tackle.spoolM = 170)), 'capacity', 'ok');
    expectLevel(make('tenggiri-live', (s) => void (s.tackle.spoolM = 120)), 'capacity', 'warn');
  });
  it('does not hold → base 2·depth (60 m): 200 warn', () => {
    const s = make('kerapu-reef', (s) => {
      s.conditions.depthM = 30;
      s.conditions.current = 'strong';
      pat(s).sinkerOz = 8;
      s.tackle.spoolM = 200;
    });
    expectLevel(s, 'capacity', 'warn');
  });
});

describe('wire', () => {
  it('ok float with wire on', () => expectLevel(make('tenggiri-live'), 'wire', 'ok'));
  it('warn float, tenggiri, wire off', () =>
    expectLevel(make('tenggiri-live', (s) => void (flt(s).wire.on = false)), 'wire', 'warn'));
  it('ok paternoster, no toothy species', () => expectLevel(make('kerapu-reef'), 'wire', 'ok'));
  it('warn paternoster, alu-alu, wire off (D5)', () =>
    expectLevel(make('kerapu-reef', (s) => void s.conditions.species.push('pickhandle-barracuda')), 'wire', 'warn'));
  it('jig with tenggiri is ok but suggests a short wire', () => {
    const r = expectLevel(make('talang-speed', (s) => void s.conditions.species.push('tenggiri')), 'wire', 'ok');
    expect(r.detail).toMatch(/wire/);
    expect(r.detail).toMatch(/bite-offs/);
  });
});

describe('drag', () => {
  it('uses min(main, leader) break strength', () => {
    const r = expectLevel(make('micro-mixed'), 'drag', 'ok');
    expect(r.detail).toBe('Set drag to 1.8–2.2 kg (approx.)');
  });
});

describe('helpers', () => {
  it('rigWeight: sinker oz → g lead, float ball lead, jig material', () => {
    expect(rigWeight(make('kerapu-reef').rig)).toEqual({ grams: 5 * 28.35, material: 'lead' });
    expect(rigWeight(make('tenggiri-live').rig)).toEqual({ grams: 0.5 * 28.35, material: 'lead' });
    expect(rigWeight({ kind: 'microJig', jigGrams: 30, material: 'tungsten', colour: 'glow', assist: 'front' })).toEqual({
      grams: 30,
      material: 'tungsten',
    });
  });
  it('leanFor: null on float, angle on kerapu', () => {
    expect(leanFor(make('tenggiri-live'))).toBeNull();
    const l = leanFor(make('kerapu-reef'));
    expect(l?.holds && Math.abs(l.deg - 21.7) <= 0.5).toBe(true);
  });
  it('recommendFor: oz for paternoster, g for jigs, null for float', () => {
    expect(recommendFor(make('tenggiri-live'))).toBeNull();
    expect(recommendFor(make('kerapu-reef', (s) => void (s.conditions.depthM = 20)))).toEqual({ unit: 'oz', value: 5 });
    expect(recommendFor(make('talang-speed'))?.unit).toBe('g');
  });
  it('leanLevel thresholds (D1/D6)', () => {
    const at = (deg: number) => ({ holds: true as const, deg, lineOutM: 0, offsetM: 0 });
    expect(leanLevel(null, 'float')).toBe('ok');
    expect(leanLevel(at(25.4), 'speedJig')).toBe('ok');
    expect(leanLevel(at(25.6), 'speedJig')).toBe('warn');
    expect(leanLevel(at(30.4), 'paternoster')).toBe('ok');
    expect(leanLevel(at(45.4), 'paternoster')).toBe('warn');
    expect(leanLevel(at(45.6), 'paternoster')).toBe('bad');
    expect(leanLevel({ holds: false }, 'paternoster')).toBe('bad');
  });
});

describe('guide-only presets (PLAN CP4)', () => {
  it('spj-reef: lean 25.09° is ok via D1, leader 30/25, spool 300 m', () => {
    const s = make('spj-reef');
    const lean = leanFor(s)!;
    if (!lean.holds) throw new Error('should hold');
    expect(lean.deg).toBeCloseTo(25.09, 1);
    expect(leanLevel(lean, s.rig.kind)).toBe('ok');
    expect(s.tackle.spoolM).toBe(300);
  });
  it('inchiku-reef: lean ≈ 5.5°, spool 460 m', () => {
    const s = make('inchiku-reef');
    const lean = leanFor(s)!;
    if (!lean.holds) throw new Error('should hold');
    expect(lean.deg).toBeCloseTo(5.5, 0);
    expect(s.tackle.spoolM).toBe(460);
  });
});
