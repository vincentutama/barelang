// CP7b: diagram hotspot layer + hotTarget table (PLAN 4.CP7 7b).
import { beforeAll, describe, expect, it } from 'vitest';
import type { AppState, RigKind } from '../src/types';
import { RIG_KINDS, defaultRig } from '../src/data/rigs';
import { defaultState } from '../src/state';
import { CLOSEUP_H, CLOSEUP_W, closeupSvg, loadEgiCloseup } from '../src/diagram/closeup';
import { WATER_H, WATER_W, waterviewSvg } from '../src/diagram/waterview';
import { HOT_MIN } from '../src/hot';
import { hotTarget } from '../src/hot-target';
import { targetZones } from '../src/species-advice';

// CP9d: the egi close-up is a lazy chunk
beforeAll(() => loadEgiCloseup());

type Rect = { id: string; x: number; y: number; w: number; h: number };
function rects(svg: string): Rect[] {
  return [...svg.matchAll(/<rect data-hot="([^"]+)" x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/g)].map((m) => ({
    id: m[1]!,
    x: +m[2]!,
    y: +m[3]!,
    w: +m[4]!,
    h: +m[5]!,
  }));
}

function state(kind: RigKind, o: { wire: boolean; wl: boolean; hooks: 1 | 2 | 3; species: string[] }): AppState {
  const s = defaultState();
  s.rig = defaultRig(kind);
  if (s.rig.kind === 'paternoster') {
    s.rig.hooks = o.hooks;
    s.rig.weakLink.on = o.wl;
    s.rig.bait = ['sotong', 'udang', 'ikan'].slice(0, o.hooks);
  }
  if (s.rig.kind === 'paternoster' || s.rig.kind === 'float') s.rig.wire.on = o.wire;
  s.conditions.species = o.species;
  return s;
}

function expectedCloseup(s: AppState): string[] {
  const r = s.rig;
  const ids = ['leader', 'braid'];
  if (r.kind === 'paternoster') {
    ids.push('dim-top', 'dim-bottom', 'snood', 'sinker');
    if (r.hooks > 1) ids.push('dim-spacing');
    for (let i = 1; i <= r.hooks; i++) ids.push(`hook-${i}`);
    if (r.weakLink.on) ids.push('weak-link');
    if (r.wire.on) ids.push('wire');
  } else if (r.kind === 'float') {
    ids.push('float', 'ball-sinker', 'bait', 'hook-1');
    if (r.wire.on) ids.push('wire');
  } else if (r.kind === 'egi') ids.push('egi', 'kanna', r.method === 'tiprun' && r.sinkerG > 0 ? 'tr-sinker' : 'keel');
  else ids.push('jig', 'assist');
  return ids.sort();
}
function expectedWater(s: AppState): string[] {
  return ['water', 'boat', 'depth', 'current', 'line', 'reef', ...targetZones(s.conditions.species).map((z) => `zone-${z}`)].sort();
}

const SPECIES = [[], ['orange-spotted-grouper'], ['orange-spotted-grouper', 'tenggiri', 'pickhandle-barracuda']];
const CASES: [string, AppState][] = [];
// CP9d: tip-run with and without a sinker, with squid targets
for (const sinkerG of [0, 15])
  for (const species of [[], ['bigfin-reef-squid', 'cuttlefish']]) {
    const s = defaultState();
    s.rig = { kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG };
    s.conditions.species = species;
    CASES.push([`egi tiprun sinker=${sinkerG} sp=${species.length}`, s]);
  }
for (const kind of RIG_KINDS)
  for (const wire of [false, true])
    for (const wl of kind === 'paternoster' ? [false, true] : [false])
      for (const hooks of kind === 'paternoster' ? ([1, 2, 3] as const) : ([2] as const))
        for (const species of SPECIES)
          CASES.push([`${kind} wire=${wire} wl=${wl} hooks=${hooks} sp=${species.length}`, state(kind, { wire, wl, hooks, species })]);

describe('hot layer', () => {
  it(`covers ${CASES.length} cases`, () => expect(CASES.length).toBeGreaterThan(60));
  it.each(CASES)('%s', (_n, s) => {
    for (const [svg, w, h, want, plain] of [
      [closeupSvg(s, 'cu', { hot: true }), CLOSEUP_W, CLOSEUP_H, expectedCloseup(s), closeupSvg(s)],
      [waterviewSvg(s, 'wv', { hot: true }), WATER_W, WATER_H, expectedWater(s), waterviewSvg(s)],
    ] as const) {
      const rs = rects(svg);
      expect(rs.map((r) => r.id).sort()).toEqual(want); // each expected id exactly once, nothing else
      for (const r of rs) {
        expect(r.w).toBeGreaterThanOrEqual(HOT_MIN);
        expect(r.h).toBeGreaterThanOrEqual(HOT_MIN);
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.y).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w).toBeLessThanOrEqual(w);
        expect(r.y + r.h).toBeLessThanOrEqual(h);
      }
      // SVG rules still hold (PNG export relies on them even though it never asks for hot)
      expect(svg).not.toMatch(/class=|var\(|currentColor|foreignObject/);
      // the layer is the LAST child of the root; without hot the output is the same minus the layer
      expect(svg).toMatch(/<g data-hot-layer="1">(?:<rect [^>]*\/>)+<\/g><\/svg>$/);
      expect(svg.replace(/<g data-hot-layer="1">.*<\/g><\/svg>$/, '</svg>')).toBe(plain);
      expect(plain).not.toContain('data-hot');
    }
    expect(closeupSvg(s, 'cu', { hot: false })).toBe(closeupSvg(s));
    expect(waterviewSvg(s, 'wv', { hot: false })).toBe(waterviewSvg(s));
    // the water body is first (lowest in hit order)
    expect(rects(waterviewSvg(s, 'wv', { hot: true }))[0]!.id).toBe('water');
  });
});

describe('hotTarget', () => {
  const s = defaultState(); // kerapu preset: paternoster, species [kerapu]
  it('table', () => {
    expect(hotTarget('boat', s)).toEqual({ route: 'designer', group: 'setup', field: 'rig-kind' });
    expect(hotTarget('depth', s)).toEqual({ route: 'designer', group: 'conditions', field: 'depth' });
    expect(hotTarget('current', s)).toEqual({ route: 'designer', group: 'conditions', field: 'current' });
    expect(hotTarget('water', s)).toEqual({ route: 'designer', group: 'conditions', field: 'clarity' });
    expect(hotTarget('zone-bottom', s)).toEqual({ route: 'designer', group: 'targets', field: 'sp-orange-spotted-grouper' });
    expect(hotTarget('reef', s)).toEqual({ route: 'designer', group: 'targets', field: 'sp-orange-spotted-grouper' });
    expect(hotTarget('sinker', s)).toEqual({ route: 'designer', group: 'rig', field: 'sinker-oz' });
    expect(hotTarget('weak-link', s)).toEqual({ route: 'designer', group: 'rig', field: 'wl-on' });
    expect(hotTarget('hook-1', s)).toEqual({ route: 'designer', group: 'rig', field: 'hook-size' });
    expect(hotTarget('hook-3', s)).toEqual({ route: 'designer', group: 'rig', field: 'hook-size' });
    expect(hotTarget('snood', s)?.field).toBe('snood-cm');
    expect(hotTarget('dim-top', s)?.field).toBe('swivel-top-cm');
    expect(hotTarget('dim-spacing', s)?.field).toBe('hook-spacing-cm');
    expect(hotTarget('dim-bottom', s)?.field).toBe('hook-sinker-cm');
    expect(hotTarget('float', s)?.field).toBe('stopper-bait-m');
    expect(hotTarget('ball-sinker', s)?.field).toBe('ball-sinker-oz');
    expect(hotTarget('wire', s)?.field).toBe('wire-on');
    expect(hotTarget('bait', s)?.field).toBe('live-bait');
    expect(hotTarget('jig', s)?.field).toBe('jig-g');
    expect(hotTarget('assist', s)?.field).toBe('assist');
    expect(hotTarget('leader', s)).toEqual({ route: 'tackle', group: 'leader' });
    expect(hotTarget('braid', s)).toEqual({ route: 'tackle', group: 'line' });
    expect(hotTarget('nope', s)).toBeNull();
  });
  it('CP9d egi hotspots', () => {
    const c = defaultState();
    c.rig = { kind: 'egi', method: 'cast', grade: 2.5, sink: 'standard', sinkerG: 0 };
    const t = structuredClone(c);
    t.rig = { kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 15 };
    expect(hotTarget('egi', c)).toEqual({ route: 'designer', group: 'rig', field: 'egi-grade' });
    expect(hotTarget('kanna', c)?.field).toBe('egi-grade');
    expect(hotTarget('keel', c)?.field).toBe('egi-sink');
    expect(hotTarget('keel', t)?.field).toBe('egi-sinker');
    expect(hotTarget('tr-sinker', t)?.field).toBe('egi-sinker');
    expect(hotTarget('line', t)?.field).toBe('egi-sinker');
    expect(hotTarget('line', c)?.field).toBe('egi-grade');
  });
  it('zone without species → Targets, no field', () => {
    const e = defaultState();
    e.conditions.species = [];
    expect(hotTarget('zone-mid', e)).toEqual({ route: 'designer', group: 'targets' });
  });
  it('line → the weight field per rig kind', () => {
    const want: Record<RigKind, string> = {
      paternoster: 'sinker-oz',
      float: 'stopper-bait-m',
      slowPitch: 'jig-g',
      speedJig: 'jig-g',
      microJig: 'jig-g',
      inchiku: 'jig-g',
      egi: 'egi-grade', // casting (the default egi); tip-run → egi-sinker
    };
    for (const k of RIG_KINDS) {
      const x = defaultState();
      x.rig = defaultRig(k);
      expect(hotTarget('line', x)).toEqual({ route: 'designer', group: 'rig', field: want[k] });
    }
  });
});
