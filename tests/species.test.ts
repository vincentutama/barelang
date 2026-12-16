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
  it('every fish target has colours that exist, best first (CP9d: cephalopod targets have none, advice skips them)', () => {
    for (const sp of SPECIES) {
      if (sp.target && sp.kind === 'fish') expect(sp.colours.length, sp.id).toBeGreaterThan(0);
      if (sp.kind === 'cephalopod') expect(sp.colours, sp.id).toEqual([]);
      for (const c of sp.colours) expect(JIG_COLOURS[c], `${sp.id}: ${c}`).toBeDefined();
    }
    expect(colourAdvice('murky', ['pencil-squid'])).toEqual(colourAdvice('murky', []));
    expect(SPECIES.find((s) => s.id === 'orange-spotted-grouper')!.colours).toEqual(['glow', 'orange-gold', 'pink']);
    expect(SPECIES.find((s) => s.id === 'tenggiri')!.colours).toEqual(['silver-blue', 'pink-silver', 'silver']);
    expect(SPECIES.find((s) => s.id === 'selar')!.colours).toEqual(['gold', 'glow', 'pink']);
  });
});

describe('species-advice', () => {
  it('rigFit: kinds a species suits, in RIG_KINDS order, with the names', () => {
    expect([...rigFit(['orange-spotted-grouper']).keys()]).toEqual(['paternoster', 'slowPitch', 'microJig', 'inchiku']);
    expect(rigFit(['orange-spotted-grouper', 'jenahak']).get('slowPitch')).toEqual(['Kerapu', 'Jenahak']);
    expect(rigFit([]).size).toBe(0);
    expect(rigFit(['nope']).size).toBe(0);
  });

  it('suggestedRig: the kind suiting the most; ties → RIG_KINDS order; null when current is a best or nothing selected', () => {
    expect(suggestedRig(['tenggiri', 'pickhandle-barracuda'], 'paternoster')).toBe('float');
    expect(suggestedRig(['tenggiri', 'pickhandle-barracuda'], 'speedJig')).toBeNull();
    expect(suggestedRig(['orange-spotted-grouper'], 'slowPitch')).toBeNull();
    expect(suggestedRig(['orange-spotted-grouper'], 'float')).toBe('paternoster');
    expect(suggestedRig(['orange-spotted-grouper', 'jenahak', 'malabar-red-snapper'], 'microJig')).toBe('paternoster');
    expect(suggestedRig([], 'float')).toBeNull();
  });

  it('targetZones: unique, surface → mid → bottom', () => {
    expect(targetZones(['orange-spotted-grouper', 'tenggiri', 'pickhandle-barracuda', 'jenahak'])).toEqual(['surface', 'mid', 'bottom']);
    expect(targetZones(['orange-spotted-grouper', 'jenahak'])).toEqual(['bottom']);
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
    expect(wirePrompt(withSpecies(['orange-spotted-grouper', 'tenggiri']))).toEqual({ names: ['Tenggiri'], canAdd: true });
    expect(wirePrompt(withSpecies(['tenggiri'], 'speedJig'))).toEqual({ names: ['Tenggiri'], canAdd: false });
    const on = withSpecies(['tenggiri']);
    (on.rig as PaternosterRig).wire.on = true;
    expect(wirePrompt(on)).toBeNull();
    expect(wirePrompt(withSpecies(['orange-spotted-grouper']))).toBeNull();
  });

  it('colourAdvice: in both lists first, then water, then targets', () => {
    expect(colourAdvice('murky', ['orange-spotted-grouper'])[0]).toEqual({ id: 'glow', why: 'both' });
    expect(colourAdvice('clear', ['tenggiri'])[0]).toEqual({ id: 'silver-blue', why: 'both' });
    const a = colourAdvice('clear', ['tenggiri']);
    expect(a.map((x) => x.id)).toEqual(['silver-blue', 'silver', 'pink-silver']);
    expect(a.map((x) => x.why)).toEqual(['both', 'both', 'targets']);
    expect(colourAdvice('green', []).every((x) => x.why === 'water')).toBe(true);
    // first selected species first within a group
    expect(colourAdvice('murky', ['selar', 'orange-spotted-grouper'])[0]!.id).toBe('glow');
    expect(colourAdvice('murky', ['selar', 'orange-spotted-grouper']).find((x) => x.why === 'targets')!.id).toBe('gold');
  });

  it('targetsText formats', () => {
    expect(targetsText([])).toBe('');
    expect(targetsText(['orange-spotted-grouper'])).toBe('Kerapu');
    expect(targetsText(['orange-spotted-grouper', 'jenahak'])).toBe('Kerapu, Jenahak');
    expect(targetsText(['orange-spotted-grouper', 'jenahak', 'kaci', 'gt'])).toBe('Kerapu, Jenahak +2');
  });

  it('advice lines', () => {
    expect(rigPhrase('slowPitch')).toBe('a slow pitch jig');
    expect(rigPhrase('inchiku')).toBe('an inchiku / tai rubber');
    const a = speciesAdvice(withSpecies(['orange-spotted-grouper', 'jenahak'], 'float'));
    expect(a.suggest).toEqual({ kind: 'paternoster', text: 'Kerapu and Jenahak are best on a bottom paternoster.', button: 'Use bottom paternoster' });
    expect(a.wire).toBeNull();
    const b = speciesAdvice(withSpecies(['orange-spotted-grouper', 'tenggiri'], 'paternoster'));
    expect(b.suggest).toBeNull();
    expect(b.wire).toEqual({ text: 'Tenggiri bites through leader.', canAdd: true, action: 'Add wire trace' });
    const c = speciesAdvice(withSpecies(['tenggiri', 'pickhandle-barracuda'], 'speedJig'));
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
    expect(bands(waterviewSvg(withSpecies(['orange-spotted-grouper', 'jenahak'])))).toBe(1);
    const two = waterviewSvg(withSpecies(['orange-spotted-grouper', 'tenggiri']));
    expect(bands(two)).toBe(2);
    expect(two).toContain('Target zones: mid (Tenggiri), bottom (Kerapu).');
    expect(bands(waterviewSvg(withSpecies(['pickhandle-barracuda', 'tenggiri', 'orange-spotted-grouper'], 'float')))).toBe(3);
  });
});

describe('J2/J3/J4: species in the viewer', () => {
  it('adviceNote: wire first, then the rig; empty without advice', () => {
    expect(adviceNote(withSpecies(['tenggiri', 'pickhandle-barracuda']))).toBe(
      'Tenggiri and Alu-alu bite through leader: add a wire trace (Rig panel). Tenggiri and Alu-alu are best on a live bait float (Rig type).',
    );
    expect(adviceNote(withSpecies(['tenggiri'], 'speedJig'))).toBe('Tenggiri bites through leader: add a short wire ahead of the jig.');
    expect(adviceNote(withSpecies(['orange-spotted-grouper']))).toBe('');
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
    expect(targetTags(withSpecies(['orange-spotted-grouper', 'tenggiri']))).toEqual([
      { text: 'Wire trace advised', kind: 'warn' },
      { text: 'Kerapu, bottom', kind: 'species' },
      { text: 'Tenggiri, mid', kind: 'species' },
    ]);
    const tA = targetTags(withSpecies(['tenggiri', 'pickhandle-barracuda']));
    expect(tA.findIndex((t) => t.kind === 'best')).toBeLessThan(tA.findIndex((t) => t.kind === 'species'));
    expect(tA).toContainEqual({ text: 'Best: Live bait float', kind: 'best' });
    expect(targetsHtml(withSpecies([]))).toContain('No targets picked');
    expect(targetsHtml(withSpecies(['orange-spotted-grouper']))).toContain('<span class="rs-tag rs-tag-species">Kerapu, bottom</span>');
  });
  it('title no longer carries the targets', () => {
    expect(viewerTitle(withSpecies(['orange-spotted-grouper'])).conditions).not.toContain('Kerapu');
  });
  it('strip label: "lean, " is a separate span (hidden on phones)', () => {
    expect(resultsHtml(withSpecies([])).strip).toContain('<span class="rs-lean-word">lean, </span>limit 30°');
  });
});
