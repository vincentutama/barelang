// CP9d: the egi close-up drawing is a lazy chunk. Before it lands the close-up is a same-size, valid placeholder.
import { describe, expect, it } from 'vitest';
import { loadPreset } from '../src/data/presets';
import type { AppState } from '../src/types';
import { CLOSEUP_H, CLOSEUP_W, closeupSvg, egiCloseupReady, loadEgiCloseup } from '../src/diagram/closeup';

describe('lazy egi close-up', () => {
  it('placeholder first, the drawing after loadEgiCloseup()', async () => {
    const p = loadPreset('cumi-dermaga')!;
    const s: AppState = { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
    expect(egiCloseupReady()).toBe(false);
    const ph = closeupSvg(s, 'cu', { hot: true });
    expect(ph).toContain(`viewBox="0 0 ${CLOSEUP_W} ${CLOSEUP_H}" width="${CLOSEUP_W}" height="${CLOSEUP_H}"`);
    expect(ph).toContain('Loading the egi drawing…');
    expect(ph).not.toContain('data-hot');
    await loadEgiCloseup();
    expect(egiCloseupReady()).toBe(true);
    expect(closeupSvg(s)).toContain('Kanna (spikes, no barbs)');
  });
});
