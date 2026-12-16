import { describe, expect, it } from 'vitest';
import type { AppState, PaternosterRig } from '../src/types';
import { loadPreset } from '../src/data/presets';
import { encodeShare } from '../src/state';
import {
  conditionsText,
  keyNumbers,
  pngFilename,
  shareText,
  shareUrl,
  sizeSvg,
  tackleLines,
  whatsappUrl,
} from '../src/share';
import { closeupSvg } from '../src/diagram/closeup';

function make(id: string, mut?: (s: AppState) => void): AppState {
  const p = loadPreset(id)!;
  const s: AppState = { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
  mut?.(s);
  return s;
}
const BASE = 'https://u.github.io/barelang-rig-designer/';

describe('keyNumbers', () => {
  it('kerapu-reef', () => {
    expect(keyNumbers(make('kerapu-reef'))).toMatchObject({
      rigLabel: 'Bottom paternoster',
      lean: '22°',
      word: 'OK',
      level: 'ok',
      limitDeg: 30,
      lineOut: '19.4 m',
      offset: '7.2 m',
      recommended: '4 oz',
      drag: '3.4–4.1 kg',
      note: '',
    });
  });
  it('tenggiri-live (float) is N/A', () => {
    const k = keyNumbers(make('tenggiri-live'));
    expect(k).toMatchObject({ lean: '—', word: 'N/A', level: 'na', lineOut: '—', recommended: '—' });
    expect(k.note).toContain('Not applicable');
  });
  it("won't hold", () => {
    const s = make('kerapu-reef', (s) => {
      s.conditions.depthM = 30;
      s.conditions.current = 'strong';
      (s.rig as PaternosterRig).sinkerOz = 2;
    });
    expect(keyNumbers(s)).toMatchObject({ lean: '—', word: "Won't hold", level: 'bad', recommended: 'None holds' });
  });
  it('talang: jig above its usual range gives a note', () => {
    const k = keyNumbers(make('talang-speed'));
    expect(k.level).toBe('bad');
    expect(k.lean).toBe('47°');
    expect(k.note).toMatch(/^Recommended \d+ g is above this rig's usual 40–100 g\.$/);
  });
});

describe('text helpers', () => {
  it('conditionsText + tackleLines', () => {
    const s = make('kerapu-reef');
    expect(conditionsText(s)).toBe('18 m · Moderate (0.6 m/s) · Green water · Kerapu');
    expect(tackleLines(s)).toEqual(['Bottom boat rod', 'Mid overhead · 300 m on the spool', 'PE 2 main line', '50 lb fluoro leader, 2 m']);
  });
  it('shareUrl strips any hash', () => {
    const s = make('kerapu-reef');
    expect(shareUrl(`${BASE}#tackle`, s)).toBe(`${BASE}#designer?s=${encodeShare(s)}`);
    expect(shareUrl(BASE, s)).toBe(`${BASE}#designer?s=${encodeShare(s)}`);
  });
  it('shareText: 3 lines, URL alone at the end', () => {
    const s = make('kerapu-reef');
    const url = shareUrl(BASE, s);
    const t = shareText(s, url);
    expect(t.endsWith(`\n${url}`)).toBe(true);
    expect(t.split('\n')).toHaveLength(3);
    expect(t).toContain('22°');
    expect(t).toBe(
      `Barelang Rig Designer: Bottom paternoster, 18 m, moderate current (0.6 m/s). Targets: Kerapu.\nLine lean 22° (OK), 19.4 m out, recommended 4 oz, drag 3.4–4.1 kg (approx.).\n${url}`,
    );
    expect(shareText(make('tenggiri-live'), url)).toContain('Line lean: not applicable (float rig)');
  });
  it('whatsappUrl carries the text with the URL last', () => {
    const s = make('kerapu-reef');
    const url = shareUrl(BASE, s);
    const wa = whatsappUrl(shareText(s, url));
    expect(wa.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(wa.slice('https://wa.me/?text='.length)).endsWith(url)).toBe(true);
  });
  it('pngFilename', () => {
    expect(pngFilename(make('kerapu-reef'))).toBe('barelang-rig-paternoster-18m.png');
    expect(pngFilename(make('talang-speed'))).toBe('barelang-rig-speed-jig-20m.png');
  });
  it('sizeSvg rewrites the root width/height only', () => {
    const svg = closeupSvg(make('kerapu-reef'));
    const out = sizeSvg(svg, 480, 640);
    expect(out.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" width="480" height="640"')).toBe(true);
    expect(out.slice(out.indexOf('>') + 1)).toBe(svg.slice(svg.indexOf('>') + 1));
    expect(out).toContain('<rect x="0" y="0" width="360" height="480"');
  });
});
