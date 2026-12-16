import { describe, expect, it } from 'vitest';
import { filterSpecies, fmtMax, fmtWeight, fold, glossaryOrder, neighbours, riskTags } from '../src/fish/glossary';
import { SPECIES_GROUPS, SPECIES_IDS } from '../src/data/species';
import { SPECIES_INFO } from '../src/data/species-info';

const ids = (q: string, g?: Parameters<typeof filterSpecies>[1]) => filterSpecies(q, g).map((s) => s.id);

describe('filterSpecies (CP7c)', () => {
  it('other names, English, scientific', () => {
    expect(ids('ungar')).toEqual(['jenahak']);
    expect(ids('baronang')).toEqual(['dingkis']);
    expect(ids('queenfish')).toEqual(['talang']);
  });
  it('"LUTJANUS" → the 5 Lutjanus', () => {
    const hit = ids('LUTJANUS');
    expect(hit).toHaveLength(5);
    expect([...hit].sort()).toEqual(['jenahak', 'kakap-bakau', 'kakap-merah', 'kunyit', 'tanda']);
  });
  it('case and diacritics are ignored', () => {
    expect(fold('Kérapu ÜNGAR')).toBe('kerapu ungar');
    expect(ids('ÚNGAR')).toEqual(['jenahak']);
    expect(ids('  Queenfish ')).toEqual(['talang']);
  });
  it('empty query = all 25 in glossary order; group filters 10 / 8 / 7', () => {
    expect(ids('')).toEqual(SPECIES_GROUPS.flatMap((g) => g.ids));
    expect(ids('')).toHaveLength(25);
    expect(ids('', 'reef')).toHaveLength(10);
    expect(ids('', 'small')).toHaveLength(8);
    expect(ids('', 'pelagic')).toHaveLength(7);
    expect(ids('lutjanus', 'small')).toEqual(['kunyit']);
    expect(ids('zzzz')).toEqual([]);
  });
  it('glossary order covers every species once', () => {
    expect(glossaryOrder().map((s) => s.id).sort()).toEqual([...SPECIES_IDS].sort());
  });
});

describe('formatters (CP7c)', () => {
  it('fmtWeight', () => {
    expect(fmtWeight([0.1, 0.3])).toBe('100–300 g');
    expect(fmtWeight([1, 4])).toBe('1–4 kg');
    expect(fmtWeight([0.5, 3])).toBe('0.5–3 kg');
  });
  it('fmtMax', () => {
    expect(fmtMax({ maxCm: 120, maxKg: 16 })).toBe('120 cm, 16 kg');
    expect(fmtMax({ maxCm: 80, maxKg: null })).toBe('80 cm');
  });
  it('riskTags', () => {
    expect(riskTags({ risks: {} })).toEqual([]);
    expect(riskTags({ risks: { teeth: true, spines: 'sharp' } })).toEqual(['Sharp teeth', 'Sharp spines']);
    expect(riskTags({ risks: { spines: 'venomous', ciguatera: 'reported' } })).toEqual(['Venomous spines', 'Ciguatera reported']);
    expect(riskTags({ risks: { scutes: true, ciguatera: 'large-fish' } })).toEqual(['Sharp scutes', 'Ciguatera in large fish']);
    expect(riskTags({ risks: { ciguatera: 'look-alike' } })).toEqual(['Ciguatera look-alike']);
    for (const id of SPECIES_IDS) for (const t of riskTags(SPECIES_INFO[id]!)) expect(t).toMatch(/^[A-Z][a-z]/);
  });
});

describe('neighbours (CP7c)', () => {
  it('group order, wraps at both ends', () => {
    const order = SPECIES_GROUPS.flatMap((g) => g.ids);
    expect(neighbours('kerapu')).toEqual({ prev: order[order.length - 1], next: order[1] });
    expect(neighbours(order[order.length - 1]!)).toEqual({ prev: order[order.length - 2], next: 'kerapu' });
    expect(neighbours('siakap')).toEqual({ prev: 'lencam', next: 'kerisi' });
  });
});
