// CP5.7b (PLAN 4.Y): species that do something — pure helpers in species-advice.ts.
import { describe, expect, it } from 'vitest';
import type { AppState, PaternosterRig, Zone } from '../src/types';
import { loadPreset } from '../src/data/presets';
import { JIG_COLOURS, defaultRig } from '../src/data/rigs';
import { SPECIES } from '../src/data/species';
import { defaultState } from '../src/state';
import { keyNumbers, shareText } from '../src/share';
import {
  colourAdvice,
  adviceNote,
  rigFit,
  rigPhrase,
  targetTags,
  speciesAdvice,
  suggestedRig,
  targetZones,
  targetsText,
  wirePrompt,
  zoneBand,
} from '../src/species-advice';
import { waterviewSvg } from '../src/diagram/waterview';
import { resultsHtml, targetsHtml, viewerTitle } from '../src/views/viewer';

function withSpecies(ids: string[], kind: AppState['rig']['kind'] = 'paternoster'): AppState {
  const s = defaultState();
  s.rig = defaultRig(kind);
  s.conditions.species = ids;
  return s;
}

describe('species data', () => {
  it('every species has colours that exist, best first', () => {
    for (const sp of SPECIES) {
      expect(sp.colours.length).toBeGreaterThan(0);
      for (const c of sp.colours) expect(JIG_COLOURS[c], `${sp.id}: ${c}`).toBeDefined();
    }
    expect(SPECIES.find((s) => s.id === 'kerapu')!.colours).toEqual(['glow', 'orange-gold', 'pink']);
    expect(SPECIES.find((s) => s.id === 'tenggiri')!.colours).toEqual(['silver-blue', 'pink-silver', 'silver']);
    expect(SPECIES.find((s) => s.id === 'selar')!.colours).toEqual(['gold', 'glow', 'pink']);
  });
});

describe('species-advice', () => {
  it('rigFit: kinds a species suits, in RIG_KINDS order, with the names', () => {
    expect([...rigFit(['kerapu']).keys()]).toEqual(['paternoster', 'slowPitch', 'microJig', 'inchiku']);
    expect(rigFit(['kerapu', 'jenahak']).get('slowPitch')).toEqual(['Kerapu', 'Jenahak']);
    expect(rigFit([]).size).toBe(0);
    expect(rigFit(['nope']).size).toBe(0);
  });

  it('suggestedRig: the kind suiting the most; ties → RIG_KINDS order; null when current is a best or nothing selected', () => {
    expect(suggestedRig(['tenggiri', 'alu-alu'], 'paternoster')).toBe('float');
    expect(suggestedRig(['tenggiri', 'alu-alu'], 'speedJig')).toBeNull();
    expect(suggestedRig(['kerapu'], 'slowPitch')).toBeNull();
    expect(suggestedRig(['kerapu'], 'float')).toBe('paternoster');
    expect(suggestedRig(['kerapu', 'jenahak', 'kakap-merah'], 'microJig')).toBe('paternoster');
    expect(suggestedRig([], 'float')).toBeNull();
  });

  it('targetZones: unique, surface → mid → bottom', () => {
    expect(targetZones(['kerapu', 'tenggiri', 'alu-alu', 'jenahak'])).toEqual(['surface', 'mid', 'bottom']);
    expect(targetZones(['kerapu', 'jenahak'])).toEqual(['bottom']);
    expect(targetZones([])).toEqual([]);
  });

  it.each([5, 18, 40])('zoneBand stays within [0, D] with from < to (D = %i)', (D) => {
    for (const z of ['surface', 'mid', 'bottom'] as Zone[]) {
      const b = zoneBand(z, D);
      expect(b.fromM).toBeGreaterThanOrEqual(0);
      expect(b.toM).toBeLessThanOrEqual(D);
      expect(b.fromM).toBeLessThan(b.toM);
    }
    expect(zoneBand('bottom', D).toM).toBe(D);
    expect(zoneBand('surface', D).fromM).toBe(0);
  });

  it('wirePrompt: toothy + no wire → prompt; canAdd only for rigs with a wire', () => {
    expect(wirePrompt(withSpecies(['kerapu', 'tenggiri']))).toEqual({ names: ['Tenggiri'], canAdd: true });
    expect(wirePrompt(withSpecies(['tenggiri'], 'speedJig'))).toEqual({ names: ['Tenggiri'], canAdd: false });
    const on = withSpecies(['tenggiri']);
    (on.rig as PaternosterRig).wire.on = true;
    expect(wirePrompt(on)).toBeNull();
    expect(wirePrompt(withSpecies(['kerapu']))).toBeNull();
  });

  it('colourAdvice: in both lists first, then water, then targets', () => {
    expect(colourAdvice('murky', ['kerapu'])[0]).toEqual({ id: 'glow', why: 'both' });
    expect(colourAdvice('clear', ['tenggiri'])[0]).toEqual({ id: 'silver-blue', why: 'both' });
    const a = colourAdvice('clear', ['tenggiri']);
    expect(a.map((x) => x.id)).toEqual(['silver-blue', 'silver', 'pink-silver']);
    expect(a.map((x) => x.why)).toEqual(['both', 'both', 'targets']);
    expect(colourAdvice('green', []).every((x) => x.why === 'water')).toBe(true);
    // first selected species first within a group
    expect(colourAdvice('murky', ['selar', 'kerapu'])[0]!.id).toBe('glow');
    expect(colourAdvice('murky', ['selar', 'kerapu']).find((x) => x.why === 'targets')!.id).toBe('gold');
  });

  it('targetsText formats', () => {
    expect(targetsText([])).toBe('');
    expect(targetsText(['kerapu'])).toBe('Kerapu');
    expect(targetsText(['kerapu', 'jenahak'])).toBe('Kerapu, Jenahak');
    expect(targetsText(['kerapu', 'jenahak', 'kaci', 'gt'])).toBe('Kerapu, Jenahak +2');
  });

  it('advice lines', () => {
    expect(rigPhrase('slowPitch')).toBe('a slow pitch jig');
    expect(rigPhrase('inchiku')).toBe('an inchiku / tai rubber');
    const a = speciesAdvice(withSpecies(['kerapu', 'jenahak'], 'float'));
    expect(a.suggest).toEqual({ kind: 'paternoster', text: 'Kerapu and Jenahak are best on a bottom paternoster.', button: 'Use bottom paternoster' });
    expect(a.wire).toBeNull();
    const b = speciesAdvice(withSpecies(['kerapu', 'tenggiri'], 'paternoster'));
    expect(b.suggest).toBeNull();
    expect(b.wire).toEqual({ text: 'Tenggiri bites through leader.', canAdd: true, action: 'Add wire trace' });
    const c = speciesAdvice(withSpecies(['tenggiri', 'alu-alu'], 'speedJig'));
    expect(c.wire?.text).toBe('Tenggiri and Alu-alu bite through leader.');
    expect(c.wire?.canAdd).toBe(false);
    expect(speciesAdvice(withSpecies([]))).toEqual({ suggest: null, wire: null });
  });

  it('shareText names the targets', () => {
    const p = loadPreset('kerapu-reef')!;
    const s: AppState = { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
    expect(shareText(s, 'https://x/')).toContain('Targets: Kerapu.');
    s.conditions.species = [];
    expect(shareText(s, 'https://x/')).not.toContain('Targets');
  });

  it('water view: one band per target zone, named in the aria-label', () => {
    const bands = (svg: string) => (svg.match(/fill-opacity="0\.35"/g) ?? []).length;
    expect(bands(waterviewSvg(withSpecies([])))).toBe(0);
    expect(bands(waterviewSvg(withSpecies(['kerapu', 'jenahak'])))).toBe(1);
    const two = waterviewSvg(withSpecies(['kerapu', 'tenggiri']));
    expect(bands(two)).toBe(2);
    expect(two).toContain('Target zones: mid (Tenggiri), bottom (Kerapu).');
    expect(bands(waterviewSvg(withSpecies(['alu-alu', 'tenggiri', 'kerapu'], 'float')))).toBe(3);
  });
});

describe('J2/J3/J4: species in the viewer', () => {
  it('adviceNote: wire first, then the rig; empty without advice', () => {
    expect(adviceNote(withSpecies(['tenggiri', 'alu-alu']))).toBe(
      'Tenggiri and Alu-alu bite through leader: add a wire trace (Rig panel). Tenggiri and Alu-alu are best on a live bait float (Rig type).',
    );
    expect(adviceNote(withSpecies(['tenggiri'], 'speedJig'))).toBe('Tenggiri bites through leader: add a short wire ahead of the jig.');
    expect(adviceNote(withSpecies(['kerapu']))).toBe('');
  });
  it('the note shows the advice only when physics has no note', () => {
    const s = withSpecies(['tenggiri']);
    s.rig = defaultRig('slowPitch');
    s.conditions.depthM = 18;
    const r = resultsHtml(s);
    expect(r.note.length).toBeGreaterThan(0);
    const calm = withSpecies(['tenggiri']);
    (calm.rig as PaternosterRig).sinkerOz = 4; // the recommended weight here: no physics note
    calm.conditions.current = 'moderate';
    expect(keyNumbers(calm).note).toBe('');
    expect(resultsHtml(calm).note).toBe(
      'Tenggiri bites through leader: add a wire trace (Rig panel). Tenggiri is best on a live bait float (Rig type).',
    );
    calm.conditions.species = [];
    expect(resultsHtml(calm).note).toBe('');
  });
  it('targets row (F1): warn first, then best rig, then one tag per species; empty text', () => {
    expect(targetTags(withSpecies(['kerapu', 'tenggiri']))).toEqual([
      { text: 'Wire trace advised', kind: 'warn' },
      { text: 'Kerapu, bottom', kind: 'species' },
      { text: 'Tenggiri, mid', kind: 'species' },
    ]);
    const tA = targetTags(withSpecies(['tenggiri', 'alu-alu']));
    expect(tA.findIndex((t) => t.kind === 'best')).toBeLessThan(tA.findIndex((t) => t.kind === 'species'));
    expect(tA).toContainEqual({ text: 'Best: Live bait float', kind: 'best' });
    expect(targetsHtml(withSpecies([]))).toContain('No targets picked');
    expect(targetsHtml(withSpecies(['kerapu']))).toContain('<span class="rs-tag rs-tag-species">Kerapu, bottom</span>');
  });
  it('title no longer carries the targets', () => {
    expect(viewerTitle(withSpecies(['kerapu'])).conditions).not.toContain('Kerapu');
  });
  it('strip label: "lean, " is a separate span (hidden on phones)', () => {
    expect(resultsHtml(withSpecies([])).strip).toContain('<span class="rs-lean-word">lean, </span>limit 30°');
  });
});
