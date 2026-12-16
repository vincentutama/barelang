// CP6 4.3: computed WCAG 2.x contrast for every text pair the CSS and the diagrams use.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AppState, PaternosterRig, RigKind } from '../src/types';
import { RIG_KINDS, defaultRig } from '../src/data/rigs';
import { loadPreset } from '../src/data/presets';
import { defaultState } from '../src/state';
import { COLOURS } from '../src/diagram/shared';
import { closeupSvg } from '../src/diagram/closeup';
import { waterviewSvg } from '../src/diagram/waterview';

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`not a #RRGGBB colour: ${hex}`);
  const v = parseInt(m[1]!, 16);
  return 0.2126 * channel((v >> 16) & 255) + 0.7152 * channel((v >> 8) & 255) + 0.0722 * channel(v & 255);
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

// tokens straight from the stylesheet, so a palette edit can't silently break contrast
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const tokens: Record<string, string> = {};
for (const m of css.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) tokens[m[1]!] = m[2]!;
const t = (name: string): string => {
  const v = tokens[name];
  if (!v) throw new Error(`missing token --${name}`);
  return v;
};

describe('contrast helper', () => {
  it('matches known WCAG values', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
    expect(contrast('#FF5F7E', '#10303F')).toBeCloseTo(4.74, 2); // reviewer-computed
    expect(contrast('#9FB7C0', '#10303F')).toBeCloseTo(6.6, 1);
    expect(contrast('#0B1F2A', '#FF8A3D')).toBeCloseTo(7.2, 1);
  });
});

describe('CSS text pairs ≥ 4.5:1', () => {
  const fg = ['text', 'muted', 'accent', 'chartreuse', 'current', 'warn', 'danger'];
  for (const bg of ['ground', 'panel'])
    for (const f of fg)
      it(`--${f} on --${bg}`, () => expect(contrast(t(f), t(bg))).toBeGreaterThanOrEqual(4.5));
  it('--ground on --accent (buttons, checked seg/chips)', () =>
    expect(contrast(t('ground'), t('accent'))).toBeGreaterThanOrEqual(4.5));
  // CP8p: photo credit line (13 px --muted text, --lit links) on --panel
  it('photo credit: --muted and --lit on --panel', () => {
    expect(contrast(t('muted'), t('panel'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t('lit'), t('panel'))).toBeGreaterThanOrEqual(4.5);
  });
  // CP9b: status badge (--warn text, card --panel / hover --raised), release banner (--text, --warn heading on --panel),
  // filter keys (same seg keys), look-alike links (--lit) and "(name varies)" (--muted)
  it('CP9b badge, banner, look-alike and name-varies text pairs', () => {
    for (const bg of ['panel', 'raised']) expect(contrast(t('warn'), t(bg)), `warn on ${bg}`).toBeGreaterThanOrEqual(4.5);
    for (const f of ['text', 'warn', 'lit', 'muted']) expect(contrast(t(f), t('panel')), `${f} on panel`).toBeGreaterThanOrEqual(4.5);
    for (const f of ['lit', 'muted']) expect(contrast(t(f), t('ground')), `${f} on ground`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t('ground'), t('lit'))).toBeGreaterThanOrEqual(4.5); // checked filter key
    expect(css).toMatch(/\.fc-badge \{[^}]*color: var\(--warn\)/);
    expect(css).toMatch(/\.fd-rel-h \{[^}]*color: var\(--warn\)/);
  });
  it('--ground on --chartreuse', () => expect(contrast(t('ground'), t('chartreuse'))).toBeGreaterThanOrEqual(4.5));
  // CP5.6: selected keys are "lit" (pale fill, dark text); hover rows are --raised
  it('--ground on --lit (selected keys/tiles)', () => expect(contrast(t('ground'), t('lit'))).toBeGreaterThanOrEqual(4.5));
  for (const f of ['text', 'muted', 'accent'])
    it(`--${f} on --raised (hover fill)`, () => expect(contrast(t(f), t('raised'))).toBeGreaterThanOrEqual(4.5));
  it('CSS tokens equal the diagram COLOURS', () => {
    for (const k of ['ground', 'panel', 'border', 'text', 'muted', 'accent', 'chartreuse', 'current', 'warn', 'danger'] as const)
      expect(t(k).toUpperCase(), k).toBe(COLOURS[k]);
  });
});

describe('non-text ≥ 3:1 (WCAG 1.4.11)', () => {
  // CP7b: the active hotspot outline (#B8E2EE) on the water fill (both gradient stops) and the panel
  for (const bg of [COLOURS.water, '#0E2C38', COLOURS.panel])
    it(`hot outline #B8E2EE on ${bg}`, () => expect(contrast('#B8E2EE', bg)).toBeGreaterThanOrEqual(3));
  for (const bg of ['ground', 'panel'])
    it(`focus ring (--accent) on --${bg}`, () => expect(contrast(t('accent'), t(bg))).toBeGreaterThanOrEqual(3));
  for (const bg of ['ground', 'panel'])
    it(`unselected control edge (--edge) on --${bg}`, () => expect(contrast(t('edge'), t(bg))).toBeGreaterThanOrEqual(3));
  for (const bg of ['ground', 'panel'])
    it(`selected key fill (--lit) on --${bg}`, () => expect(contrast(t('lit'), t(bg))).toBeGreaterThanOrEqual(3));
  it('inputs (ground fill) are edged by --edge, buttons/chips/steppers/seg/cards too', () => {
    // every rule that draws the only visible edge of a control uses --edge, never --border
    const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => [m[1]!.trim(), m[2]!] as const);
    const controlSel = /(^|[\s,])(\.btn|\.chip|\.step-btn|\.stepper|\.seg-opts|\.card|select|input\[type='number'\]|\.share-fallback input)\s*(,|$)/m;
    const controls = rules.filter(([sel, body]) => controlSel.test(sel) && /\bborder:\s*\d/.test(body));
    expect(controls.length).toBeGreaterThanOrEqual(5);
    for (const [sel, body] of controls) expect(body, sel).toMatch(/border:\s*\d+px solid var\(--edge\)/);
  });
  it('checked chips/seg labels are lit keys and the accent button is filled (not edge-only)', () => {
    expect(css).toMatch(/input:checked \+ \.chip \{[^}]*background: var\(--lit\)/);
    expect(css).toMatch(/\.chip\[aria-pressed='true'\],[^{]*\{[^}]*background: var\(--lit\)/);
    expect(css).toMatch(/\.seg-opts input:checked \+ label \{[^}]*background: var\(--lit\)/);
    expect(css).toMatch(/\.btn-accent \{[^}]*background: var\(--accent\)/);
  });
  it('CP9b: badge and banner edges (--warn) and the no-drawing frame (--edge) ≥ 3:1', () => {
    for (const bg of ['ground', 'panel', 'raised']) expect(contrast(t('warn'), t(bg)), bg).toBeGreaterThanOrEqual(3);
    expect(contrast(t('edge'), t('panel'))).toBeGreaterThanOrEqual(3);
  });
  it('--edge is never a text colour; danger text never sits on --raised', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => [m[1]!.trim(), m[2]!] as const);
    for (const [sel, body] of rules) {
      expect(body, sel).not.toMatch(/(^|[;\s])color:\s*var\(--edge\)/);
      if (/(^|[;\s])color:\s*var\(--danger\)/.test(body)) expect(body, sel).not.toMatch(/background:\s*var\(--raised\)/);
    }
  });
});

// same state list as diagram.test.ts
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
function floatWire(): AppState {
  const s = withKind('float');
  if (s.rig.kind === 'float') s.rig.wire.on = true;
  return s;
}
const CASES: [string, AppState][] = [
  ...RIG_KINDS.map((k): [string, AppState] => [k, withKind(k)]),
  ['kerapu-reef', fromPreset('kerapu-reef')],
  ['talang-speed', fromPreset('talang-speed')],
  ['tenggiri-live', fromPreset('tenggiri-live')],
  ['noHold', noHold()],
  ['float+wire', floatWire()],
  ['zones', zones()],
];
function zones(): AppState {
  const s = defaultState();
  s.conditions.species = ['pickhandle-barracuda', 'tenggiri', 'orange-spotted-grouper'];
  return s;
}
// every fill a label can sit on: panel, water gradient (both stops), seabed, the ground band above the water
// 4.Y: + the target-zone band composites (ground at 35 % over each water stop)
const SURFACES = [COLOURS.panel, COLOURS.water, '#0E2C38', COLOURS.seabed, COLOURS.ground, '#10313F', '#0D2733'];

describe.each(CASES)('SVG text ≥ 4.5:1: %s', (_name, state) => {
  for (const [kind, svg] of [
    ['close-up', closeupSvg(state)],
    ['water view', waterviewSvg(state)],
  ] as const) {
    it(kind, () => {
      const texts = [...svg.matchAll(/<text\b[^>]*>/g)].map((m) => m[0]);
      expect(texts.length).toBeGreaterThan(0);
      for (const tag of texts) {
        const fill = /\sfill="(#[0-9A-Fa-f]{6})"/.exec(tag)?.[1];
        expect(fill, tag).toBeDefined();
        expect(tag, 'no translucent text').not.toMatch(/opacity="0/);
        for (const bg of SURFACES) expect(contrast(fill!, bg), `${tag} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
  it('danger-coloured strokes never carry text (text uses dangerText)', () => {
    const svg = closeupSvg(state) + waterviewSvg(state);
    expect(svg).not.toMatch(new RegExp(`<text[^>]*fill="${COLOURS.danger}"`));
  });
});

// CP6b final step 6: the CP7 surfaces (tank, risk tags, act keys, sheet switcher, size bar)
const tankCss = css.slice(css.indexOf('/* ---- CP7c swim tank'));
const TANK_FILLS = ['#123A4B', '#0E2C38', '#3A4A3E', '#2C3A31', '#4A5C4C', '#24433C', '#2B4D44'];

describe('CP7 surfaces', () => {
  it('the tank block exists and every hex literal in it is a tested fill', () => {
    expect(tankCss.length).toBeGreaterThan(500);
    // --fish-edge is the drawing's own outline colour (on the fish, not a tank fill)
    const fills = tankCss.replace(/--fish-edge:[^;]*;/g, '');
    const hexes = [...new Set([...fills.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toUpperCase()))];
    expect(hexes.length).toBeGreaterThan(3);
    for (const h of hexes) expect(TANK_FILLS, h).toContain(h);
  });
  for (const bg of ['#123A4B', '#0E2C38'])
    for (const f of ['text', 'muted'])
      it(`--${f} on the tank water ${bg} ≥ 4.5`, () => expect(contrast(t(f), bg)).toBeGreaterThanOrEqual(4.5));
  for (const f of ['text', 'muted'])
    it(`--${f} on --panel (tank button text) ≥ 4.5`, () => expect(contrast(t(f), t('panel'))).toBeGreaterThanOrEqual(4.5));
  it('--warn on --raised (risk tags) ≥ 4.5', () => expect(contrast(t('warn'), t('raised'))).toBeGreaterThanOrEqual(4.5));
  for (const f of ['chartreuse', 'warn', 'danger'])
    it(`act-key level colour --${f} on --panel ≥ 4.5`, () => expect(contrast(t(f), t('panel'))).toBeGreaterThanOrEqual(4.5));
  it('act-key level colours are the tested tokens', () => {
    expect(css).toMatch(/\.act-key\[data-level='ok'\] \.ak-val \{\s*color: var\(--chartreuse\)/);
    expect(css).toMatch(/\.act-key\[data-level='warn'\] \.ak-val \{\s*color: var\(--warn\)/);
    expect(css).toMatch(/\.act-key\[data-level='bad'\] \.ak-val \{\s*color: var\(--danger\)/);
  });
  it('--ground on --lit (pressed sheet switcher key) ≥ 4.5', () => expect(contrast(t('ground'), t('lit'))).toBeGreaterThanOrEqual(4.5));
  // non-text
  it('X6: #tank-play border is --muted on the tank', () => expect(tankCss).toMatch(/\.tank \.tank-play \{[^}]*border-color: var\(--muted\)/));
  for (const bg of TANK_FILLS)
    it(`#tank-play border (--muted) on ${bg} ≥ 3`, () => expect(contrast(t('muted'), bg)).toBeGreaterThanOrEqual(3));
  it('size bar: --lit segment on --border track ≥ 3', () => {
    expect(contrast(t('lit'), t('border'))).toBeGreaterThanOrEqual(3);
    expect(contrast(t('lit'), t('border'))).toBeCloseTo(5.81, 1);
  });
  for (const bg of ['panel', 'ground'])
    it(`fish card / switcher track edge (--edge) on --${bg} ≥ 3`, () => expect(contrast(t('edge'), t(bg))).toBeGreaterThanOrEqual(3));
});
