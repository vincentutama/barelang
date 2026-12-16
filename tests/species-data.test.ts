// CP7a (PLAN 4.CP7): 25 species, schema + SPECIES.md rules; glossary facts; state/share keep the new ids.
import { describe, expect, it } from 'vitest';
import { SPECIES, SPECIES_GROUPS, SPECIES_IDS } from '../src/data/species';
import { SPECIES_INFO } from '../src/data/species-info';
import { JIG_COLOURS, RIG_KINDS } from '../src/data/rigs';
import { decodeShare, defaultState, encodeShare, sanitize } from '../src/state';

const OLD_IDS = ['kerapu', 'kakap-merah', 'jenahak', 'gerut', 'kaci', 'talang', 'tenggiri', 'gt', 'alu-alu', 'cobia', 'kerisi', 'selar'];

describe('species table (SPECIES.md A)', () => {
  it('the original 12 ids come first, unchanged; 25 unique kebab-case ids', () => {
    expect(SPECIES_IDS.slice(0, 12)).toEqual(OLD_IDS);
    expect(SPECIES_IDS.length).toBe(25);
    expect(new Set(SPECIES_IDS).size).toBe(25);
    for (const id of SPECIES_IDS) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it('every row is complete and valid', () => {
    for (const sp of SPECIES) {
      const m = sp.id;
      expect(sp.name.trim(), m).not.toBe('');
      expect(sp.english.trim(), m).not.toBe('');
      expect(sp.local, m).toBe(sp.english);
      expect(sp.sci, m).toMatch(/^[A-Z][a-z]+ [a-z]+/);
      expect(['reef', 'small', 'pelagic'], m).toContain(sp.group);
      expect(['small', 'medium', 'large'], m).toContain(sp.size);
      expect(['bottom', 'mid', 'surface'], m).toContain(sp.zone);
      expect(sp.rigs.length, m).toBeGreaterThan(0);
      expect(new Set(sp.rigs).size, m).toBe(sp.rigs.length);
      for (const r of sp.rigs) expect(RIG_KINDS, m).toContain(r);
      expect(sp.colours.length, m).toBeGreaterThan(0);
      for (const c of sp.colours) expect(Object.keys(JIG_COLOURS), m).toContain(c);
    }
    expect(SPECIES.filter((s) => s.needsWire).map((s) => s.id).sort()).toEqual(['alu-alu', 'tenggiri']);
  });

  it('SPECIES_GROUPS covers every id exactly once, labels + order per SPECIES.md', () => {
    const all = SPECIES_GROUPS.flatMap((g) => g.ids);
    expect(all.length).toBe(25);
    expect([...all].sort()).toEqual([...SPECIES_IDS].sort());
    expect(SPECIES_GROUPS.map((g) => [g.id, g.label, g.ids.length])).toEqual([
      ['reef', 'Reef & bottom', 10],
      ['small', 'Small fish', 8],
      ['pelagic', 'Pelagic & trevally', 7],
    ]);
    for (const g of SPECIES_GROUPS) for (const id of g.ids) expect(SPECIES.find((s) => s.id === id)!.group, id).toBe(g.id);
  });
});

describe('species info (SPECIES.md B)', () => {
  it('X3: Anatomy & ID holds only ID text (GT size remark → fishing; whiptail name remark → namesNote)', () => {
    expect(SPECIES_INFO.gt!.idFeatures).not.toMatch(/Inshore Barelang/);
    expect(SPECIES_INFO.gt!.fishing).toMatch(/^Inshore Barelang fish are mostly smaller than the typical range\. /);
    expect(SPECIES_INFO.whiptail!.idFeatures).not.toMatch(/Indonesian name/);
    expect(SPECIES_INFO.whiptail!.namesNote).toBe('No reliable Indonesian name was found.');
  });
  it('one entry per species, complete', () => {
    expect(Object.keys(SPECIES_INFO).sort()).toEqual([...SPECIES_IDS].sort());
    for (const sp of SPECIES) {
      const i = SPECIES_INFO[sp.id]!;
      const m = sp.id;
      expect(i.id, m).toBe(sp.id);
      expect(i.family.length, m).toBeGreaterThan(3);
      for (const f of ['habitat', 'idFeatures', 'behaviour', 'fishing', 'handling'] as const) {
        expect(i[f].length, `${m}.${f}`).toBeGreaterThanOrEqual(40);
        expect(i[f], `${m}.${f}`).not.toMatch(/TODO/i);
      }
      if (i.season !== undefined) expect(i.season.length, m).toBeGreaterThanOrEqual(20);
      if (i.namesNote !== undefined) expect(i.namesNote.length, m).toBeGreaterThanOrEqual(20); // X3
      expect(i.sources.length, m).toBeGreaterThan(0);
      for (const s of i.sources) {
        expect(s.url, m).toMatch(/^https:\/\//);
        expect(s.label.length, m).toBeGreaterThan(3);
      }
      const [lo, hi] = i.typicalKg;
      expect(lo, m).toBeLessThan(hi);
      if (i.maxKg !== null) expect(i.maxKg, m).toBeGreaterThanOrEqual(hi);
      if (i.typicalCm) expect(i.typicalCm[0], m).toBeLessThan(i.typicalCm[1]);
      if (i.typicalCm) expect(i.maxCm, m).toBeGreaterThanOrEqual(i.typicalCm[1]);
      if (i.depthM) expect(i.depthM[0], m).toBeLessThan(i.depthM[1]);
      // SPECIES.md size rule: small = typical upper ≤ 0.5 kg; large = typical upper ≥ 8 kg; else medium
      const size = hi <= 0.5 ? 'small' : hi >= 8 ? 'large' : 'medium';
      expect(sp.size, m).toBe(size);
      expect(i.names.length, m).toBeGreaterThan(0);
      for (const n of i.names) expect(['MY', 'ID', 'Riau', 'anglers'], m).toContain(n.region);
    }
  });

  it('uncertain names are flagged, not stated as fact (SPECIES.md "?")', () => {
    const unc = (id: string) => SPECIES_INFO[id]!.names.filter((n) => n.uncertain).map((n) => n.name);
    expect(unc('whiptail')).toEqual(['kerisi', 'pasir-pasir']);
    expect(unc('kakap-bakau')).toContain('kakap bakau');
    expect(unc('kunyit')).toContain('kembang waru');
    expect(unc('kerapu')).toEqual([]);
    expect(SPECIES_INFO.jenahak!.names.map((n) => n.name)).toContain('ungar');
    expect(SPECIES_INFO.dingkis!.risks.spines).toBe('venomous');
    expect(SPECIES_INFO.gt!.risks.ciguatera).toBe('large-fish');
  });
});

describe('state + share keep the new ids', () => {
  it('sanitize keeps whiptail + kunyit, drops unknown', () => {
    const d = defaultState() as unknown as { conditions: { species: string[] } };
    d.conditions.species = ['whiptail', 'kunyit', 'nope'];
    expect(sanitize(d).conditions.species).toEqual(['whiptail', 'kunyit']);
  });

  it('share round trip with new ids; old ids still decode', () => {
    const s = defaultState();
    s.conditions.species = ['whiptail', 'kunyit'];
    expect(decodeShare(encodeShare(s))!.conditions.species).toEqual(['whiptail', 'kunyit']);
    const old = defaultState();
    old.conditions.species = [...OLD_IDS];
    expect(decodeShare(encodeShare(old))!.conditions.species).toEqual(OLD_IDS);
  });
});
