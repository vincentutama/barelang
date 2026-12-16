import { beforeEach, describe, expect, it } from 'vitest';
import type { AppState, JigRig, PaternosterRig } from '../src/types';
import { PRESETS, loadPreset, presetById } from '../src/data/presets';
import { CHECKLIST, SETUPS } from '../src/data/guide';
import { EXTRA_PRESETS } from '../src/data/presets';
import { RIG_KINDS, defaultRig } from '../src/data/rigs';
import {
  SHARE_MAX,
  decodeShare,
  encodeShare,
  fromBase64Url,
  toBase64Url,
  GEAR_IDS,
  applyPreset,
  getLastPresetId,
  listenerCount,
  parseGear,
  serializeGear,
  switchMainKind,
  withMain,
  withReel,
  canRedo,
  canUndo,
  commit,
  defaultState,
  getState,
  loadState,
  parseHash,
  redo,
  resetStoreForTests,
  sanitize,
  snap,
  subscribe,
  undo,
  update,
} from '../src/state';

describe('parseHash', () => {
  it('routes', () => {
    expect(parseHash('#tackle')).toEqual({ route: 'tackle', share: null, id: null });
    expect(parseHash('#guide')).toEqual({ route: 'guide', share: null, id: null });
    expect(parseHash('#designer')).toEqual({ route: 'designer', share: null, id: null });
  });
  it('unknown/empty → designer', () => {
    expect(parseHash('')).toEqual({ route: 'designer', share: null, id: null });
    expect(parseHash('#')).toEqual({ route: 'designer', share: null, id: null });
    expect(parseHash('#nonsense')).toEqual({ route: 'designer', share: null, id: null });
  });
  it('share payload', () => {
    expect(parseHash('#designer?s=abc-_12')).toEqual({ route: 'designer', share: 'abc-_12', id: null });
    expect(parseHash('#designer?x=1')).toEqual({ route: 'designer', share: null, id: null });
  });
  it('fish id (CP7c): only for #fish', () => {
    expect(parseHash('#fish?id=kerapu')).toEqual({ route: 'fish', share: null, id: 'kerapu' });
    expect(parseHash('#fish')).toEqual({ route: 'fish', share: null, id: null });
    expect(parseHash('#designer?id=x')).toEqual({ route: 'designer', share: null, id: null });
    expect(parseHash('#whatever?id=kerapu')).toEqual({ route: 'designer', share: null, id: null });
  });
});

describe('defaultState', () => {
  it('is the kerapu preset, fresh each call', () => {
    const a = defaultState();
    expect(a.rig.kind).toBe('paternoster');
    expect(a.tackle.spoolM).toBe(300);
    expect(a).not.toBe(defaultState());
  });
});

describe('preset spool = reel capacity (PLAN §3.3)', () => {
  it.each([
    ['kerapu-reef', 300],
    ['tenggiri-live', 200],
    ['talang-speed', 250],
    ['micro-mixed', 250],
  ])('%s → %i m', (id, m) => {
    expect(presetById(id)?.tackle.spoolM).toBe(m);
  });
});

const pat = (s: AppState) => s.rig as PaternosterRig;

describe('sanitize', () => {
  it.each([null, 42, 'x', [], {}, { rig: { kind: 'x' } }, { conditions: 7, tackle: [] }])(
    'garbage %j → valid default-shaped state',
    (raw) => {
      const s = sanitize(raw);
      expect(s.v).toBe(1);
      expect(s).toEqual(sanitize(defaultState()));
      expect(s.rig.kind).toBe('paternoster');
    },
  );
  it('a valid state passes through unchanged', () => {
    const d = defaultState();
    expect(sanitize(d)).toEqual(d);
    const talang = presetById('talang-speed')!;
    const t = { v: 1, conditions: talang.conditions, rig: talang.rig, tackle: talang.tackle };
    expect(sanitize(t)).toEqual(t);
  });
  it('clamps out-of-range values', () => {
    const d = defaultState();
    d.conditions.depthM = 99;
    pat(d).snoodCm = 3;
    expect(sanitize(d).conditions.depthM).toBe(40);
    expect(pat(sanitize(d)).snoodCm).toBe(20);
    const j = sanitize({ ...d, rig: { kind: 'microJig', jigGrams: 7 } });
    expect((j.rig as JigRig).jigGrams).toBe(10);
  });
  it('snaps to steps / table values', () => {
    expect(snap(0.8, { min: 0.5, max: 1, step: 0.25 })).toBe(0.75);
    const f = sanitize({ rig: { kind: 'float', ballSinkerOz: 0.8 } });
    expect(f.rig.kind === 'float' && f.rig.ballSinkerOz).toBe(0.75);
    const d = defaultState();
    d.tackle.main.rating = 1.7;
    d.tackle.leader.lb = 47;
    expect(sanitize(d).tackle.main.rating).toBe(1.5);
    expect(sanitize(d).tackle.leader.lb).toBe(50);
  });
  it('non-finite numbers fall back to the field default', () => {
    const d = defaultState() as unknown as { conditions: { depthM: unknown } };
    d.conditions.depthM = 'deep';
    expect(sanitize(d).conditions.depthM).toBe(18);
    expect(sanitize({ conditions: { depthM: Number.NaN } }).conditions.depthM).toBe(18);
  });
  it('bait length follows hooks (pad with defaults, trim)', () => {
    const d = defaultState();
    pat(d).hooks = 3;
    expect(pat(sanitize(d)).bait).toEqual(['udang', 'sotong', 'sotong']);
    pat(d).hooks = 1;
    expect(pat(sanitize(d)).bait).toEqual(['udang']);
    const bad = sanitize({ rig: { kind: 'paternoster', hooks: 2, bait: ['worm', 'cut-selar'] } });
    expect(pat(bad).bait).toEqual(['udang', 'cut-selar']);
  });
  it('drops unknown species and dedupes', () => {
    const d = defaultState();
    d.conditions.species = ['orange-spotted-grouper', 'shark', 'orange-spotted-grouper', 'gt'];
    expect(sanitize(d).conditions.species).toEqual(['orange-spotted-grouper', 'gt']);
  });
  it('unknown enums/ids fall back to defaults', () => {
    const s = sanitize({
      conditions: { current: 'tsunami', clarity: 'pink' },
      tackle: { rodId: 'x', reelId: 'y', main: { kind: 'wire', rating: 2 }, leader: { material: 'steel' } },
    });
    expect(s.conditions.current).toBe('moderate');
    expect(s.conditions.clarity).toBe('green');
    expect(s.tackle.rodId).toBe('bottom');
    expect(s.tackle.reelId).toBe('oh-mid');
    expect(s.tackle.main).toEqual({ kind: 'pe', rating: 2 });
    expect(s.tackle.leader.material).toBe('fluoro');
  });
});

describe('store', () => {
  beforeEach(() => resetStoreForTests());
  const setDepth = (m: number) => update((d) => void (d.conditions.depthM = m));

  it('update without commit adds no history; notifies with kind', () => {
    const seen: string[] = [];
    subscribe((_s, k) => void seen.push(k));
    setDepth(20);
    update((d) => void (d.rig = { ...d.rig }), 'structure');
    expect(seen).toEqual(['value', 'structure']);
    expect(getState().conditions.depthM).toBe(20);
    expect(canRedo()).toBe(false);
    commit();
    undo();
    expect(getState().conditions.depthM).toBe(18);
    expect(canUndo()).toBe(false);
  });
  it('update sanitizes (clamps)', () => {
    setDepth(500);
    expect(getState().conditions.depthM).toBe(40);
  });
  it('commit twice with no change adds one entry', () => {
    setDepth(20);
    commit();
    commit();
    undo();
    expect(getState().conditions.depthM).toBe(18);
    expect(canUndo()).toBe(false);
  });
  it('undo/redo round trip', () => {
    setDepth(20);
    commit();
    setDepth(25);
    commit();
    undo();
    expect(getState().conditions.depthM).toBe(20);
    undo();
    expect(getState().conditions.depthM).toBe(18);
    redo();
    redo();
    expect(getState().conditions.depthM).toBe(25);
    expect(canRedo()).toBe(false);
  });
  it('a new commit clears redo', () => {
    setDepth(20);
    commit();
    undo();
    expect(canRedo()).toBe(true);
    setDepth(30);
    commit();
    expect(canRedo()).toBe(false);
    redo();
    expect(getState().conditions.depthM).toBe(30);
  });
  it('history is capped at 50', () => {
    for (let i = 0; i < 60; i++) {
      setDepth(i % 2 ? 10 : 30);
      commit();
    }
    let steps = 0;
    while (canUndo()) {
      undo();
      steps++;
    }
    expect(steps).toBe(50);
  });
  it('undo commits pending changes first', () => {
    setDepth(20);
    commit();
    setDepth(33); // not committed
    undo();
    expect(getState().conditions.depthM).toBe(20);
    redo();
    expect(getState().conditions.depthM).toBe(33);
  });
  it('loadState is one undoable step and sanitizes', () => {
    const t = presetById('talang-speed')!;
    loadState({ v: 1, conditions: t.conditions, rig: t.rig, tackle: t.tackle });
    expect(getState().rig.kind).toBe('speedJig');
    undo();
    expect(getState().rig.kind).toBe('paternoster');
    loadState('garbage');
    expect(getState()).toEqual(sanitize(defaultState()));
  });
  it('getState is not mutated by update mutators of later calls', () => {
    const before = getState();
    setDepth(22);
    expect(before.conditions.depthM).toBe(18);
  });
});

describe('switchMainKind', () => {
  it.each([
    [{ kind: 'pe', rating: 2 }, 'mono', { kind: 'mono', rating: 30 }],
    [{ kind: 'pe', rating: 3 }, 'mono', { kind: 'mono', rating: 40 }], // 45 lb: tie 40/50 goes down
    [{ kind: 'mono', rating: 50 }, 'pe', { kind: 'pe', rating: 4 }],
    [{ kind: 'mono', rating: 20 }, 'pe', { kind: 'pe', rating: 1 }],
    [{ kind: 'pe', rating: 0.6 }, 'mono', { kind: 'mono', rating: 20 }],
    [{ kind: 'pe', rating: 1.5 }, 'pe', { kind: 'pe', rating: 1.5 }],
  ] as const)('%j → %s = %j', (main, kind, out) => {
    expect(switchMainKind({ ...main }, kind)).toEqual(out);
  });
});

describe('withReel / withMain (spoolM rule)', () => {
  const t = () => defaultState().tackle; // oh-mid, PE 2, 300 m
  it('a new reel refills the spool to its capacity for the main line', () => {
    expect(withReel(t(), 'sp6000').spoolM).toBe(250);
    expect(withReel(t(), 'oh-small').spoolM).toBe(capacityOf('oh-small', 2));
  });
  it('a new main line refills the spool on the same reel', () => {
    expect(withMain(t(), { kind: 'pe', rating: 3 }).spoolM).toBe(250);
    expect(withMain(t(), { kind: 'pe', rating: 1 }).spoolM).toBeGreaterThan(300);
  });
  it('other edits keep a manual spoolM (the store does not recompute)', () => {
    resetStoreForTests();
    update((d) => void (d.tackle.spoolM = 420));
    update((d) => void (d.tackle.leader.lb = 60));
    update((d) => void (d.tackle.rodId = 'speed'));
    expect(getState().tackle.spoolM).toBe(420);
    update((d) => void (d.tackle = withReel(d.tackle, 'oh-mid')));
    expect(getState().tackle.spoolM).toBe(300);
  });
  it('does not mutate its input', () => {
    const a = t();
    withMain(a, { kind: 'mono', rating: 40 });
    withReel(a, 'sp3000');
    expect(a).toEqual(t());
  });
});

function capacityOf(reel: string, pe: number): number {
  const s = defaultState();
  s.tackle.reelId = reel as typeof s.tackle.reelId;
  return withMain(s.tackle, { kind: 'pe', rating: pe }).spoolM;
}

describe('gear storage helpers', () => {
  it('parseGear ignores bad input', () => {
    expect(parseGear(null).size).toBe(0);
    expect(parseGear('x').size).toBe(0);
    expect(parseGear('{"a":1}').size).toBe(0);
    expect([...parseGear('[1,"a"]')]).toEqual([]);
  });
  it('parseGear keeps valid ids and filters unknown ones', () => {
    expect([...parseGear('["bbq-grill","nope","safety-rain",5]')]).toEqual(['bbq-grill', 'safety-rain']);
  });
  it('serializeGear round-trips in checklist order', () => {
    const set = new Set(['safety-rain', 'fishing-jig-rod']);
    expect(serializeGear(set)).toBe('["fishing-jig-rod","safety-rain"]');
    expect(parseGear(serializeGear(set))).toEqual(set);
  });
});

describe('applyPreset', () => {
  beforeEach(() => resetStoreForTests());
  it('unknown id leaves the state (and the remembered preset) unchanged', () => {
    const before = JSON.stringify(getState());
    expect(applyPreset('nope')).toBe(false);
    expect(JSON.stringify(getState())).toBe(before);
    expect(getLastPresetId()).toBe('kerapu-reef');
    expect(canUndo()).toBe(false);
  });
  it('loads a guide-only preset as one undoable step', () => {
    expect(applyPreset('spj-reef')).toBe(true);
    expect(getState().rig.kind).toBe('slowPitch');
    expect(getLastPresetId()).toBe('spj-reef');
    undo();
    expect(getState().rig.kind).toBe('paternoster');
  });
  it('subscriptions are released by their unsubscribe function', () => {
    const off = subscribe(() => {});
    expect(listenerCount()).toBe(1);
    off();
    expect(listenerCount()).toBe(0);
  });
});

describe('guide data', () => {
  it('every setup has a preset that loads', () => {
    expect(SETUPS).toHaveLength(6);
    for (const s of SETUPS) expect(loadPreset(s.presetId), s.id).toBeDefined();
  });
  it('the designer chips stay the 4 spec presets', () => {
    expect(PRESETS.map((p) => p.id)).toEqual(['kerapu-reef', 'tenggiri-live', 'talang-speed', 'micro-mixed']);
  });
  it('36 unique checklist ids in 6 × 6', () => {
    expect(CHECKLIST).toHaveLength(6);
    for (const c of CHECKLIST) expect(c.items).toHaveLength(6);
    expect(new Set(GEAR_IDS).size).toBe(36);
  });
});

// ---------------------------------------------------------------------------
// CP5 share payload
// ---------------------------------------------------------------------------

const enc = (text: string) => toBase64Url(text);
const fromPreset = (id: string): AppState => {
  const p = loadPreset(id)!;
  return { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
};

describe('base64url', () => {
  it('url-safe alphabet, no padding', () => {
    expect(toBase64Url('>>>')).toBe('Pj4-');
    expect(toBase64Url('???')).toBe('Pz8_');
    expect(toBase64Url('a')).toBe('YQ');
  });
  it('UTF-8 round trip', () => {
    const t = 'Kerapu — ü ✓ 🐟';
    expect(fromBase64Url(toBase64Url(t))).toBe(t);
  });
  it('throws on invalid UTF-8', () => {
    expect(() => fromBase64Url(btoa('\xff\xfe').replace(/=+$/, ''))).toThrow();
  });
});

describe('share round trip', () => {
  const states: [string, AppState][] = [
    ...[...PRESETS, ...EXTRA_PRESETS].map((p): [string, AppState] => [p.id, fromPreset(p.id)]),
    ...RIG_KINDS.map((k): [string, AppState] => {
      const s = defaultState();
      s.rig = defaultRig(k);
      return [`default ${k}`, s];
    }),
  ];
  let longest = 0;
  it.each(states)('%s', (_name, s) => {
    const payload = encodeShare(s);
    expect(payload).toMatch(/^[A-Za-z0-9_-]+$/);
    longest = Math.max(longest, payload.length);
    expect(payload.length).toBeLessThan(1000);
    expect(decodeShare(payload)).toEqual(sanitize(s));
    expect(encodeShare(decodeShare(payload)!)).toBe(payload); // deterministic
  });
  it('payloads stay well under 1000 chars (measured max)', () => {
    for (const [, s] of states) longest = Math.max(longest, encodeShare(s).length);
    expect(longest).toBeGreaterThan(100);
    expect(longest).toBeLessThan(700);
  });
  it('trailing junk from chat apps is ignored', () => {
    const s = fromPreset('talang-speed');
    for (const tail of ['.', ')', ').', ' ']) expect(decodeShare(encodeShare(s) + tail)).toEqual(sanitize(s));
  });
});

describe('decodeShare rejects garbage (null, never throws)', () => {
  it.each([
    ['empty', ''],
    ['!!!', '!!!'],
    ['%%%', '%%%'],
    ['AAAA', 'AAAA'],
    ['null', enc('null')],
    ['42', enc('42')],
    ['[]', enc('[]')],
    ['"x"', enc('"x"')],
    ['{', enc('{')],
    ['invalid UTF-8', btoa('\xff\xfe').replace(/=+$/, '')],
    ['too long', 'A'.repeat(SHARE_MAX + 1)],
    ['v 2', enc('{"v":2}')],
    ['inner junk', 'abc$def'],
  ])('%s', (_n, p) => {
    expect(decodeShare(p)).toBeNull();
  });
});

describe('decodeShare sanitizes hostile but valid JSON', () => {
  it('__proto__ does not pollute', () => {
    const s = decodeShare(enc('{"__proto__":{"polluted":1}}'));
    expect(s).toEqual(sanitize(defaultState()));
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
  it('drops unknown species and bad strings, clamps numbers', () => {
    const d = defaultState() as unknown as Record<string, any>;
    d.conditions.species = ['<img src=x onerror=alert(1)>', 'orange-spotted-grouper'];
    d.conditions.depthM = 999;
    d.rig.hookSize = '<script>';
    d.rig.sinkerOz = -5;
    const s = decodeShare(enc(JSON.stringify(d)))!;
    expect(s.conditions.species).toEqual(['orange-spotted-grouper']);
    expect(s.conditions.depthM).toBe(40);
    expect(pat(s).hookSize).toBe('4/0');
    expect(pat(s).sinkerOz).toBe(1);
  });
  it('jig grams 1e9 → the kind max; string depth → default', () => {
    const s = decodeShare(enc('{"conditions":{"depthM":"12"},"rig":{"kind":"speedJig","jigGrams":1e9}}'))!;
    expect((s.rig as JigRig).jigGrams).toBe(100);
    expect(s.conditions.depthM).toBe(18);
  });
  it('missing fields get defaults', () => {
    const s = decodeShare(enc('{"rig":{"kind":"float"}}'))!;
    expect(s.rig).toEqual(defaultRig('float'));
    expect(s.conditions).toEqual(defaultState().conditions);
    expect(s.tackle).toEqual(defaultState().tackle);
    expect(decodeShare('e30')).toEqual(defaultState());
  });
});

describe('parseHash with share payloads', () => {
  it('cases', () => {
    expect(parseHash('#designer?s=abc')).toEqual({ route: 'designer', share: 'abc', id: null });
    expect(parseHash('#tackle?s=abc')).toEqual({ route: 'tackle', share: 'abc', id: null });
    expect(parseHash('#designer?x=1')).toEqual({ route: 'designer', share: null, id: null });
    expect(parseHash('#?s=abc')).toEqual({ route: 'designer', share: 'abc', id: null });
  });
});
