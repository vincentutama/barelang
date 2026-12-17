import { describe, expect, it } from 'vitest';
import {
  entryById,
  filterSpecies,
  fmtMax,
  fmtWeight,
  fold,
  glossaryOrder,
  loadEntryInfo,
  neighbours,
  riskTags,
  showBadge,
  statusLine,
  statusText,
} from '../src/fish/glossary';
import { SPECIES, SPECIES_GROUPS } from '../src/data/species';
import { RELEASE_SPECIES } from '../src/data/species-release';
import { SPECIES_INFO } from '../src/data/species-info';
import { RELEASE_INFO } from '../src/data/species-release-info';
import { SPECIES_INDEX } from '../src/data/species-index';

/** Sync facts for the checks below (the app loads them lazily via loadEntryInfo). */
const infoById = (id: string) =>
  RELEASE_INFO[id] ? { release: true, info: RELEASE_INFO[id]! } : SPECIES_INFO[id] ? { release: false, info: SPECIES_INFO[id]! } : undefined;

const ALL_IDS = [...SPECIES, ...RELEASE_SPECIES].map((s) => s.id);

const ids = (q: string, g?: Parameters<typeof filterSpecies>[1]) => filterSpecies(q, g).map((s) => s.id);

describe('filterSpecies (CP7c)', () => {
  it('other names, English, scientific', () => {
    expect(ids('ungar')).toEqual(['jenahak']);
    expect(ids('baronang')).toEqual(['dingkis', 'baronang-totol', 'lebam']); // CP10: baronang totol, baronang angin
    expect(ids('queenfish')).toEqual(['talang']);
  });
  it('"LUTJANUS" → the 7 Lutjanus (CP10: + mentimun)', () => {
    const hit = ids('LUTJANUS');
    expect(hit).toHaveLength(7);
    expect([...hit].sort()).toEqual(['crimson-snapper', 'jenahak', 'kakap-bakau', 'kunyit', 'malabar-red-snapper', 'mentimun', 'tanda']);
  });
  it('CP9b: release + squid entries are searchable by local, English and scientific names', () => {
    expect(ids('pari kekeh')).toEqual(['bottlenose-wedgefish']);
    expect(ids('whitespotted guitarfish')).toEqual(['bottlenose-wedgefish']);
    expect(ids('Glaucostegus')).toEqual(['giant-guitarfish']);
    expect(ids('cumi')).toEqual(['pencil-squid']);
    expect(ids('sotong')).toEqual(['pencil-squid', 'bigfin-reef-squid', 'cuttlefish']);
    expect(ids('hiu')).toEqual(['blacktip-reef-shark']);
  });
  it('case and diacritics are ignored', () => {
    expect(fold('Kérapu ÜNGAR')).toBe('kerapu ungar');
    expect(ids('ÚNGAR')).toEqual(['jenahak']);
    expect(ids('  Queenfish ')).toEqual(['talang']);
  });
  it('empty query = all 53 in glossary order; group filters 15 / 16 / 10 / 3 / 9 (CP10: +13)', () => {
    expect(ids('')).toEqual(SPECIES_GROUPS.flatMap((g) => g.ids));
    expect(ids('')).toHaveLength(53);
    expect(ids('', 'reef')).toHaveLength(15);
    expect(ids('', 'small')).toHaveLength(16);
    expect(ids('', 'pelagic')).toHaveLength(10);
    expect(ids('', 'squid')).toHaveLength(3);
    expect(ids('', 'rays')).toHaveLength(9);
    expect(ids('lutjanus', 'small')).toEqual(['kunyit']);
    expect(ids('zzzz')).toEqual([]);
  });
  it('glossary order covers every species once', () => {
    expect(glossaryOrder().map((s) => s.id).sort()).toEqual([...ALL_IDS].sort());
  });
  it('entryById + infoById reach all 53; release pages are flagged', () => {
    for (const id of ALL_IDS) {
      expect(entryById(id)?.id, id).toBe(id);
      expect(infoById(id)?.release, id).toBe(RELEASE_SPECIES.some((s) => s.id === id));
    }
    expect(entryById('kuwe')).toBeUndefined(); // aliases are resolved by the view, never stored as entries
  });
  it('CP9e E1: loadEntryInfo loads every page lazily (release chunk for the 9), unknown → undefined', async () => {
    for (const id of ALL_IDS) {
      const e = await loadEntryInfo(id);
      expect(e?.release, id).toBe(RELEASE_SPECIES.some((s) => s.id === id));
      expect(e?.info, id).toBe(infoById(id)!.info);
    }
    expect(await loadEntryInfo('kuwe')).toBeUndefined();
  });
  it('CP9e E1: SPECIES_INDEX (list + search) matches the full facts, glossary order', () => {
    const order = SPECIES_GROUPS.flatMap((g) => g.ids);
    expect(Object.keys(SPECIES_INDEX)).toEqual(order);
    for (const id of order) {
      const i = infoById(id)!.info as { names: { name: string }[]; status?: { iucn: string }; typicalKg?: [number, number] };
      const want: Record<string, unknown> = { names: [...new Set(i.names.map((n) => n.name))] };
      if (i.status) want.iucn = i.status.iucn;
      if (i.typicalKg) want.typ = i.typicalKg;
      expect(SPECIES_INDEX[id], id).toEqual(want);
    }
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
    for (const id of ALL_IDS) for (const t of riskTags(infoById(id)!.info)) expect(t).toMatch(/^[A-Z][a-z]/);
  });
  it('status text: code + words, badge only when threatened', () => {
    const s = { iucn: 'EN', year: 2020, local: 'x', checked: '2026-12' } as const;
    expect(statusText(s)).toBe('EN · Endangered');
    expect(statusLine({ ...s, iucn: 'CR', year: 2018, cites: 'II' })).toBe('IUCN Red List: CR · Critically Endangered (2018) · CITES Appendix II');
    expect(showBadge(s)).toBe(true);
    expect(showBadge({ ...s, iucn: 'LC' })).toBe(false);
    expect(showBadge({ ...s, iucn: 'DD' })).toBe(false);
    expect(showBadge(undefined)).toBe(false);
    const badged = ALL_IDS.filter((id) => showBadge(infoById(id)!.info.status));
    expect(badged).toEqual(['whitespotted-whipray', 'broad-cowtail-ray', 'reticulate-whipray', 'ocellated-eagle-ray', 'giant-guitarfish', 'bottlenose-wedgefish', 'blacktip-reef-shark']);
  });
});

describe('neighbours (CP7c)', () => {
  it('group order, wraps at both ends', () => {
    const order = SPECIES_GROUPS.flatMap((g) => g.ids);
    expect(order).toHaveLength(53);
    expect(neighbours('orange-spotted-grouper')).toEqual({ prev: 'blacktip-reef-shark', next: order[1] });
    expect(neighbours(order[order.length - 1]!)).toEqual({ prev: order[order.length - 2], next: 'orange-spotted-grouper' });
    expect(neighbours('cobia')).toEqual({ prev: 'todak', next: 'pencil-squid' });
    expect(neighbours('cuttlefish')).toEqual({ prev: 'bigfin-reef-squid', next: 'bluespotted-ribbontail-ray' });
    expect(neighbours('siakap')).toEqual({ prev: 'lencam', next: 'kurau' });
  });
});
