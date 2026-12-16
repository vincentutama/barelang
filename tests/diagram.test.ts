import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { AppState, PaternosterRig, RigKind } from '../src/types';
import { RIG_KINDS, defaultRig } from '../src/data/rigs';
import { loadPreset } from '../src/data/presets';
import { defaultState } from '../src/state';
import { CLOSEUP_H, CLOSEUP_W, closeupSvg, loadEgiCloseup, fmtOz, jigLengthPx } from '../src/diagram/closeup';
import { WATER_H, WATER_W, waterviewSvg, zoneLabel } from '../src/diagram/waterview';
import { boxesOverlap, textBoxes } from '../src/diagram/shared';
import { targetZones, zoneNames } from '../src/species-advice';

// CP9d: the egi close-up is a lazy chunk
beforeAll(() => loadEgiCloseup());

function fromPreset(id: string): AppState {
  const p = loadPreset(id)!;
  return { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
}
function withKind(kind: RigKind): AppState {
  const s = defaultState();
  s.rig = defaultRig(kind);
  return s;
}
function noHold(): AppState {
  const s = defaultState();
  s.conditions.depthM = 30;
  s.conditions.current = 'strong';
  (s.rig as PaternosterRig).sinkerOz = 2;
  return s;
}

const CASES: [string, AppState][] = [
  ...RIG_KINDS.map((k): [string, AppState] => [k, withKind(k)]),
  ['kerapu-reef', fromPreset('kerapu-reef')],
  ['talang-speed', fromPreset('talang-speed')],
  ['tenggiri-live', fromPreset('tenggiri-live')],
  ['cumi-dermaga', fromPreset('cumi-dermaga')], // CP9d egi casting
  ['sotong-tiprun', fromPreset('sotong-tiprun')], // CP9d egi tip-run (+ a sinker below)
  ['sotong-tiprun-15g', { ...fromPreset('sotong-tiprun'), rig: { kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 15 } }],
  ['noHold', noHold()],
  ['zones', zones()], // 4.Y: target-zone bands must obey the SVG rules too
];
function zones(): AppState {
  const s = defaultState();
  s.conditions.species = ['pickhandle-barracuda', 'tenggiri', 'orange-spotted-grouper'];
  return s;
}

const FORBIDDEN = ['class=', 'var(', 'currentColor', 'foreignObject', 'href="http', 'style='];

function checkSvg(svg: string, w: number, h: number): void {
  expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
  expect(svg.endsWith('</svg>')).toBe(true);
  expect(svg).toContain('role="img"');
  expect(svg).toContain(`viewBox="0 0 ${w} ${h}"`);
  expect(svg).toContain(`width="${w}"`);
  expect(svg).toContain(`height="${h}"`);
  const label = /aria-label="([^"]*)"/.exec(svg)?.[1] ?? '';
  expect(label.length).toBeGreaterThan(10);
  expect(svg).toContain(`<title>${label}</title>`);
  for (const f of FORBIDDEN) expect(svg, f).not.toContain(f);
  expect(svg).not.toMatch(/NaN|undefined|Infinity/);
  const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) expect(ids.has(m[1]), `url(#${m[1]})`).toBe(true);
  // G3: no label below 15 viewBox units (≈13.5 css px on a 360 px phone)
  for (const m of svg.matchAll(/font-size="([\d.]+)"/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(15);
}

const idsOf = (svg: string) => [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);

describe.each(CASES)('diagrams: %s', (name, state) => {
  it('close-up is a valid, self-contained SVG', () => checkSvg(closeupSvg(state), CLOSEUP_W, CLOSEUP_H));
  it('water view is a valid, self-contained SVG', () => checkSvg(waterviewSvg(state), WATER_W, WATER_H));
  it('ids from different prefixes never overlap', () => {
    const a = [...idsOf(closeupSvg(state, 'a')), ...idsOf(waterviewSvg(state, 'a'))];
    const b = new Set([...idsOf(closeupSvg(state, 'b')), ...idsOf(waterviewSvg(state, 'b'))]);
    for (const id of a) expect(b.has(id)).toBe(false);
    expect(new Set(a).size).toBe(a.length); // no duplicates inside one page's pair
  });
  it('is deterministic', () => {
    expect(closeupSvg(state)).toBe(closeupSvg(structuredClone(state)));
    expect(waterviewSvg(state)).toBe(waterviewSvg(structuredClone(state)));
  });
  it('dumps SVGs when DUMP_SVG is set', () => {
    const dir = process.env.DUMP_SVG;
    if (!dir) return;
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, `closeup-${name}.svg`), closeupSvg(state));
    writeFileSync(path.join(dir, `water-${name}.svg`), waterviewSvg(state));
  });
});

describe('diagram content', () => {
  it('paternoster close-up labels every length', () => {
    const svg = closeupSvg(fromPreset('kerapu-reef'));
    for (const s of ['25 cm', '55 cm', '70 cm', '40 cm', '5 oz', 'circle 4/0', 'weak link 20 cm · 15 lb']) expect(svg).toContain(s);
    expect(svg).toContain(
      'aria-label="Bottom paternoster: 2 circle 4/0 hooks, 25 cm snoods 55 cm apart, 70 cm swivel to top hook, 40 cm to a 5 oz sinker, 20 cm 15 lb weak link"',
    );
  });
  it('float close-up shows stopper→bait and wire', () => {
    const svg = closeupSvg(fromPreset('tenggiri-live'));
    expect(svg).toContain('3 m');
    expect(svg).toContain('15 cm wire');
    expect(svg).toContain('½ oz ball sinker');
  });
  it('jig close-up shows weight, colour and the not-to-scale leader', () => {
    const svg = closeupSvg(fromPreset('talang-speed'));
    expect(svg).toContain('80 g lead');
    expect(svg).toContain('leader 2 m, 50 lb');
    expect(svg).toContain('not to scale');
  });
  it('micro jig front+tail draws the tail treble', () => {
    expect(closeupSvg(withKind('microJig'))).toContain('tail treble');
    expect(closeupSvg(withKind('speedJig'))).not.toContain('tail treble');
  });
  it('water view aria-label has the numbers', () => {
    expect(waterviewSvg(fromPreset('kerapu-reef'))).toContain(
      'aria-label="18 m deep, moderate current 0.6 m/s, line leans 22°, 19.4 m out, rig 7.2 m down-current of the boat. Target zone: bottom (Kerapu)."', // 4.Y: + target zone
    );
    expect(waterviewSvg(noHold())).toContain("won&apos;t hold bottom");
    expect(waterviewSvg(fromPreset('tenggiri-live'))).toContain('drifts back');
  });
  it('a selected wire shows on the paternoster close-up', () => {
    const s = fromPreset('kerapu-reef');
    (s.rig as PaternosterRig).wire.on = true;
    expect(closeupSvg(s)).toContain('15 cm wire');
  });
  it('helpers', () => {
    expect(fmtOz(0.5)).toBe('½');
    expect(fmtOz(0.75)).toBe('¾');
    expect(fmtOz(5)).toBe('5');
    expect(jigLengthPx(250, 11.3)).toBeGreaterThan(jigLengthPx(120, 11.3));
    expect(jigLengthPx(120, 19)).toBeLessThan(jigLengthPx(120, 11.3)); // tungsten is smaller
  });
});

// J1 (PLAN 4.Z): every target zone is labelled, and no two labels of the water view overlap.
describe('water view zone labels (J1)', () => {
  const SETS = [['orange-spotted-grouper'], ['tenggiri'], ['pickhandle-barracuda'], ['orange-spotted-grouper', 'tenggiri', 'pickhandle-barracuda']];
  for (const [name, base] of CASES)
    for (const set of SETS)
      for (const D of [5, 18, 40])
        it(`${name} · ${set.join('+')} · ${D} m`, () => {
          const s = structuredClone(base);
          s.conditions.species = set;
          s.conditions.depthM = D;
          const svg = waterviewSvg(s);
          checkSvg(svg, WATER_W, WATER_H);
          const zs = targetZones(set);
          for (const z of zs) expect(svg, z).toContain(`>${zoneLabel(zoneNames(set, z))}</text>`);
          const boxes = textBoxes(svg);
          expect(boxes.filter((b) => b.s.endsWith(' zone'))).toHaveLength(zs.length);
          for (const b of boxes) {
            expect(b.x1, b.s).toBeGreaterThanOrEqual(-0.5);
            expect(b.x2, b.s).toBeLessThanOrEqual(WATER_W + 0.5);
            expect(b.y1, b.s).toBeGreaterThanOrEqual(0);
            expect(b.y2, b.s).toBeLessThanOrEqual(WATER_H);
          }
          for (let i = 0; i < boxes.length; i++)
            for (let j = i + 1; j < boxes.length; j++)
              expect(boxesOverlap(boxes[i]!, boxes[j]!), `"${boxes[i]!.s}" × "${boxes[j]!.s}"`).toBe(false);
        });
});
