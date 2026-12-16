// CP5.5: pure helpers of the shared viewer (layout itself is CSS, checked headless).
import { describe, expect, it } from 'vitest';
import type { AppState } from '../src/types';
import { loadPreset } from '../src/data/presets';
import { defaultRig } from '../src/data/rigs';
import { defaultState } from '../src/state';
import { keyNumbers } from '../src/share';
import { DEFAULT_PANE, PANES, dialArc, dialPoint, resultsHtml, scrollBoxLabel, valueHtml, viewerTitle } from '../src/views/viewer';
import { pct, tickCount } from '../src/views/designer';
import { DEPTH_RANGE, JIG_RANGES, PATERNOSTER_RANGES } from '../src/data/rigs';

function fromPreset(id: string): AppState {
  const p = loadPreset(id)!;
  return { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
}

describe('viewer helpers', () => {
  it('pane defaults per route: designer shows the rig close-up, tackle the water view', () => {
    expect(DEFAULT_PANE).toEqual({ designer: 'closeup', tackle: 'water' });
    expect(PANES).toEqual(['closeup', 'water']);
  });

  it('scrollable boxes get a descriptive name', () => {
    expect(scrollBoxLabel('closeup')).toBe('Close-up (scroll to see all)');
    expect(scrollBoxLabel('water')).toBe('Water view (scroll to see all)');
  });

  it.each(['kerapu-reef', 'talang-speed', 'tenggiri-live'])('strip of %s is built from keyNumbers', (id) => {
    const s = fromPreset(id);
    const k = keyNumbers(s);
    const r = resultsHtml(s);
    expect(r.note).toBe(k.note);
    expect(r.strip).toContain(`class="rs-lean lvl-${k.level}"`);
    expect(r.strip).toContain(`<span class="rs-big">${k.lean}</span>`);
    // the level is never colour alone: the word is always there
    expect(k.word.length).toBeGreaterThan(0);
    expect(r.strip).toContain('Line out');
    expect(r.strip).toContain('Drag (approx.)');
  });

  it('float rig: lean "—", level na, limit label omitted', () => {
    const s = defaultState();
    s.rig = defaultRig('float');
    const r = resultsHtml(s);
    expect(r.strip).toContain('lvl-na');
    expect(r.strip).toContain('line lean');
    expect(r.strip).not.toContain('limit');
  });

  it('values split off their unit (smaller, muted); "—" and "None holds" have none', () => {
    expect(valueHtml('19.4 m')).toBe('19.4<span class="unit"> m</span>');
    expect(valueHtml('3.4–4.1 kg')).toBe('3.4–4.1<span class="unit"> kg</span>');
    expect(valueHtml('4 oz')).toBe('4<span class="unit"> oz</span>');
    expect(valueHtml('90 g')).toBe('90<span class="unit"> g</span>');
    expect(valueHtml('—')).toBe('—');
    expect(valueHtml('None holds')).toBe('None holds');
  });

  it('lean dial: pivot (8,8), r 48, 0° straight down, 90° to the right', () => {
    expect(dialPoint(0)).toEqual([8, 56]);
    expect(dialPoint(90)).toEqual([56, 8]);
    expect(dialPoint(30)).toEqual([32, 49.6]);
    expect(dialArc(0, 30)).toBe('M8 56A48 48 0 0 0 32 49.6');
  });

  it('viewer title: rig name + conditions in one line', () => {
    const t = viewerTitle(fromPreset('kerapu-reef'));
    expect(t.rig).toBe('Bottom paternoster');
    expect(t.conditions).toMatch(/^\d+ m, [a-z ]+ current [\d.]+ m\/s, [a-z]+ water$/);
  });

  it('slider ruler ticks and fill', () => {
    expect(tickCount(DEPTH_RANGE)).toBe(7);
    expect(tickCount(PATERNOSTER_RANGES.sinkerOz)).toBe(3);
    expect(tickCount(JIG_RANGES.slowPitch)).toBe(9);
    expect(pct(5, DEPTH_RANGE)).toBe('0%');
    expect(pct(40, DEPTH_RANGE)).toBe('100%');
    expect(pct(18, DEPTH_RANGE)).toBe('37.1%');
  });
});
