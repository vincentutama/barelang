// CP7b: sheet-mode pure helpers (action-bar values, pane follow) + F1 targets row.
import { describe, expect, it } from 'vitest';
import type { AppState, RigKind } from '../src/types';
import { defaultRig } from '../src/data/rigs';
import { defaultState } from '../src/state';
import { SHEET_GROUPS, SHEET_MQ, paneFor } from '../src/views/sheet';
import { actValue } from '../src/views/sheet-ctl';
import { targetsHtml } from '../src/views/viewer';
import { targetTags } from '../src/species-advice';
import { SPECIES } from '../src/data/species';
import { SPECIES_INFO } from '../src/data/species-info';

function withKind(k: RigKind): AppState {
  const s = defaultState();
  s.rig = defaultRig(k);
  return s;
}

describe('actValue', () => {
  it('designer keys', () => {
    const s = defaultState(); // kerapu preset: paternoster, 18 m, [kerapu]
    expect(actValue('designer', 'setup', s)).toBe('Paternoster');
    expect(actValue('designer', 'conditions', s)).toBe(`${s.conditions.depthM} m`);
    s.conditions.depthM = 18;
    expect(actValue('designer', 'conditions', s)).toBe('18 m');
    s.conditions.species = ['orange-spotted-grouper'];
    expect(actValue('designer', 'targets', s)).toBe('Kerapu');
    s.conditions.species = ['orange-spotted-grouper', 'tenggiri'];
    expect(actValue('designer', 'targets', s)).toBe('Kerapu +1');
    s.conditions.species = [];
    expect(actValue('designer', 'targets', s)).toBe('None');
    if (s.rig.kind === 'paternoster') s.rig.sinkerOz = 5;
    expect(actValue('designer', 'rig', s)).toBe('5 oz');
    const j = withKind('slowPitch');
    if ('jigGrams' in j.rig) j.rig.jigGrams = 120;
    expect(actValue('designer', 'rig', j)).toBe('120 g');
    expect(actValue('designer', 'setup', j)).toBe('Slow pitch');
    const f = withKind('float');
    if (f.rig.kind === 'float') f.rig.stopperToBaitM = 2;
    expect(actValue('designer', 'rig', f)).toBe('Bait 2 m');
    expect(actValue('designer', 'setup', f)).toBe('Float');
  });
  it('tackle keys', () => {
    const s = defaultState();
    s.tackle.main = { kind: 'pe', rating: 2 };
    expect(actValue('tackle', 'line', s)).toBe('PE 2');
    s.tackle.main = { kind: 'mono', rating: 20 };
    expect(actValue('tackle', 'line', s)).toBe('20 lb');
    s.tackle.leader.lb = 50;
    expect(actValue('tackle', 'leader', s)).toBe('50 lb');
    expect(actValue('tackle', 'rod', s).length).toBeGreaterThan(0);
    expect(actValue('tackle', 'reel', s).length).toBeGreaterThan(0);
  });
  it('checks key: All OK / N warnings / N problems', () => {
    const vals = new Set<string>();
    const ok = defaultState();
    vals.add(actValue('tackle', 'checks', ok));
    for (const v of vals) expect(v).toMatch(/^(All OK|\d+ warnings?|\d+ problems?)$/);
    const bad = defaultState();
    bad.conditions.depthM = 40;
    bad.conditions.current = 'spring';
    if (bad.rig.kind === 'paternoster') bad.rig.sinkerOz = 1;
    expect(actValue('tackle', 'checks', bad)).toMatch(/^\d+ problems?$/);
  });
  it('groups + media query', () => {
    expect(SHEET_GROUPS.designer.map((g) => `${g.id}:${g.label}`)).toEqual(['setup:Setup', 'conditions:Water', 'targets:Targets', 'rig:Rig']);
    expect(SHEET_GROUPS.tackle.map((g) => g.label)).toEqual(['Rod', 'Reel', 'Line', 'Leader', 'Checks']);
    expect(SHEET_MQ).toBe('(max-width: 899.98px) and (orientation: portrait)');
  });
});

describe('paneFor', () => {
  it('rules', () => {
    expect(paneFor('conditions', 'closeup')).toBe('water');
    expect(paneFor('targets', 'closeup')).toBe('water');
    expect(paneFor('conditions', 'water')).toBeNull();
    expect(paneFor('rig', 'water')).toBe('closeup');
    expect(paneFor('rig', 'closeup')).toBeNull();
    expect(paneFor('setup', 'water')).toBeNull();
    for (const g of ['setup', 'conditions', 'targets', 'rig', 'leader']) expect(paneFor(g, 'action')).toBeNull();
  });
});

describe('F1 targets row', () => {
  const many = (): AppState => {
    const s = defaultState();
    s.conditions.species = ['orange-spotted-grouper', 'tenggiri', 'talang', 'jenahak', 'whiptail-bream'];
    return s;
  };
  it('warn and best come before the species; "+N more" folds the rest', () => {
    const t = targetTags(many(), 2);
    expect(t[0]).toEqual({ text: 'Wire trace advised', kind: 'warn' });
    expect(t.filter((x) => x.kind === 'species')).toHaveLength(2);
    expect(t.at(-1)).toEqual({ text: '+3 more', kind: 'more' });
    expect(targetTags(many(), 0).filter((x) => x.kind !== 'warn' && x.kind !== 'best')).toEqual([{ text: '+5 more', kind: 'more' }]);
    expect(targetTags(many()).some((x) => x.kind === 'more')).toBe(false);
    expect(targetsHtml(many(), 1)).toContain('<span class="rs-tag rs-tag-more">+4 more</span>');
  });
});

describe('CP7a open questions (orchestrator decisions)', () => {
  it('kuwe (bigeye) + GT carry a "sharp scutes" tag; kerisi none; GT no longer lists "kuwe"', () => {
    expect(SPECIES_INFO['bigeye-trevally']!.risks.scutes).toBe(true);
    expect(SPECIES_INFO.gt!.risks.scutes).toBe(true);
    expect(SPECIES_INFO.gt!.names.map((n) => n.name)).not.toContain('kuwe');
    const withScutes = SPECIES.filter((sp) => SPECIES_INFO[sp.id]!.risks.scutes).map((sp) => sp.id);
    // CP9b: the two new Carangoides (kuwe split) have scutes too (SPECIES.md CP9-C)
    expect(withScutes.sort()).toEqual(['bigeye-trevally', 'coastal-trevally', 'gt', 'yellowspotted-trevally']);
  });
});
