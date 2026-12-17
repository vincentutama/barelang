// CP7a (PLAN 4.CP7): species schema + SPECIES.md rules; glossary facts; state/share keep the new ids.
// CP9b: 5 ids renamed in place, splits, 3 cephalopods (targets once the egi rig exists, CP9d), 9 know-and-release.
import { describe, expect, it } from 'vitest';
import { PICKER_GROUPS, SPECIES, SPECIES_GROUPS, TARGET_IDS, displayName } from '../src/data/species';
import { SPECIES_INFO } from '../src/data/species-info';
import { RELEASE_SPECIES } from '../src/data/species-release';
import { RELEASE_INFO } from '../src/data/species-release-info';
import { PHOTOS } from '../src/data/photos';
import { JIG_COLOURS, RIG_KINDS } from '../src/data/rigs';
import { decodeShare, defaultState, encodeShare, sanitize } from '../src/state';

const SPECIES_IDS = SPECIES.map((s) => s.id);
/** The first 12 array slots (frozen since spec v1); CP9b renamed kerapu, kakap-merah and alu-alu in place. */
const FIRST_12 = ['orange-spotted-grouper', 'malabar-red-snapper', 'jenahak', 'gerut', 'kaci', 'talang', 'tenggiri', 'gt', 'pickhandle-barracuda', 'cobia', 'kerisi', 'selar'];
const OLD_IDS = ['kerapu', 'kakap-merah', 'jenahak', 'gerut', 'kaci', 'talang', 'tenggiri', 'gt', 'alu-alu', 'cobia', 'kerisi', 'selar'];
const ALL = [...SPECIES, ...RELEASE_SPECIES];

describe('species table (SPECIES.md A + CP9-B)', () => {
  it('the original 12 slots come first (3 renamed in place); 44 + 9 = 53 (CP10: +13 glossary fish) unique kebab-case ids', () => {
    expect(SPECIES_IDS.slice(0, 12)).toEqual(FIRST_12);
    expect(SPECIES_IDS.length).toBe(44);
    expect(RELEASE_SPECIES.length).toBe(9);
    expect(new Set(ALL.map((s) => s.id)).size).toBe(53);
    for (const s of ALL) expect(s.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it('CP9d: 44 designer targets (41 fish + the 3 cephalopods on the egi rig), 9 release', () => {
    expect(TARGET_IDS.length).toBe(44);
    expect(SPECIES.filter((s) => !s.target)).toEqual([]);
    expect(SPECIES.filter((s) => s.kind === 'cephalopod').map((s) => s.id)).toEqual(['pencil-squid', 'bigfin-reef-squid', 'cuttlefish']);
    for (const s of SPECIES.filter((x) => x.kind === 'cephalopod')) expect(s.rigs, s.id).toEqual(['egi']);
    for (const s of SPECIES.filter((x) => x.kind !== 'cephalopod')) expect(s.kind, s.id).toBe('fish');
    expect(PICKER_GROUPS.map((g) => g.id)).toEqual(['reef', 'small', 'pelagic', 'squid']);
    expect(PICKER_GROUPS.find((g) => g.id === 'squid')!.ids).toEqual(['pencil-squid', 'bigfin-reef-squid', 'cuttlefish']);
    expect(PICKER_GROUPS.flatMap((g) => g.ids)).toHaveLength(44);
    for (const s of RELEASE_SPECIES) expect(TARGET_IDS, s.id).not.toContain(s.id);
  });

  it('release: target false, status, safety, release, no rigs', () => {
    expect(Object.keys(RELEASE_INFO)).toEqual(RELEASE_SPECIES.map((s) => s.id));
    for (const sp of RELEASE_SPECIES) {
      const m = sp.id;
      const i = RELEASE_INFO[m]!;
      expect(sp.target, m).toBe(false);
      expect(['ray', 'shark'], m).toContain(sp.kind);
      expect(sp.group, m).toBe('rays');
      expect(sp.rigs, m).toEqual([]);
      expect(sp.colours, m).toEqual([]);
      expect(sp.needsWire, m).toBe(false);
      expect(sp.sci, m).toMatch(/^[A-Z][a-z]+ [a-z]+$/);
      expect(i.id, m).toBe(m);
      expect(['LC', 'NT', 'VU', 'EN', 'CR', 'DD'], m).toContain(i.status.iucn);
      expect(i.status.year, m).toBeGreaterThanOrEqual(2009);
      expect(i.status.checked, m).toBe('2026-12');
      expect(i.status.local, m).toMatch(/^Not protected in Indonesia \(KEPMEN-KP 1\/2021 list\)\./);
      expect(i.status.local.includes('CITES'), m).toBe(i.status.cites === 'II');
      expect(i.safety.length, m).toBeGreaterThanOrEqual(40);
      expect(i.release, m).toMatch(/^Keep it in the water/);
      for (const f of [i.habitat, i.idFeatures]) expect(f.length, m).toBeGreaterThanOrEqual(40);
      expect(i.sources.length, m).toBeGreaterThan(1);
      for (const src of i.sources) expect(src.url, m).toMatch(/^https:\/\//);
      expect(JSON.stringify(i), m).not.toMatch(/\b(jig|egi|paternoster|sinker|bait rig)\b/i); // never a rig suggestion
    }
    // SPECIES.md CP9-B statuses
    const iucn = Object.fromEntries(RELEASE_SPECIES.map((s) => [s.id, RELEASE_INFO[s.id]!.status.iucn + (RELEASE_INFO[s.id]!.status.cites ?? '')]));
    expect(iucn).toEqual({
      'bluespotted-ribbontail-ray': 'LC',
      'bluespotted-maskray': 'LC',
      'whitespotted-whipray': 'EN',
      'broad-cowtail-ray': 'VU',
      'reticulate-whipray': 'EN',
      'ocellated-eagle-ray': 'EN',
      'giant-guitarfish': 'CRII',
      'bottlenose-wedgefish': 'CRII',
      'blacktip-reef-shark': 'VUII',
    });
  });

  it('sciGroup entries have photoSpecies + sciNote, and only they use a genus/family name', () => {
    for (const sp of ALL) {
      const info = SPECIES_INFO[sp.id];
      if (sp.sciGroup) {
        expect(info?.photoSpecies, sp.id).toBeTruthy();
        expect(info?.sciNote, sp.id).toBeTruthy();
        expect(PHOTOS[sp.id]?.note ?? null, sp.id).toContain(info!.photoSpecies!.replace(/ \(.*\)$/, ''));
      } else expect(sp.sci, sp.id).toMatch(/^[A-Z][a-z]+ [a-z]+$/);
    }
    expect(ALL.filter((s) => s.sciGroup).map((s) => s.id)).toEqual(['pencil-squid', 'cuttlefish']);
  });

  it('lookalike ids exist; gerut, kaci, whiptail-bream, malabar, pickhandle and bigeye have look-alikes', () => {
    const ids = new Set(ALL.map((s) => s.id));
    const all = [...Object.values(SPECIES_INFO), ...Object.values(RELEASE_INFO)];
    for (const i of all)
      for (const l of i.lookalikes ?? []) {
        if (l.id) expect(ids.has(l.id), `${i.id} → ${l.id}`).toBe(true);
        expect(l.id, i.id).not.toBe(i.id);
        expect(l.tell.length, `${i.id}: ${l.name}`).toBeGreaterThanOrEqual(15);
      }
    for (const id of ['gerut', 'kaci', 'whiptail-bream', 'malabar-red-snapper', 'pickhandle-barracuda', 'bigeye-trevally'])
      expect(SPECIES_INFO[id]!.lookalikes?.length ?? 0, id).toBeGreaterThanOrEqual(2);
  });

  it('displayName unique for all 53; the two "Sotong" put the English name first', () => {
    const names = ALL.map(displayName);
    expect(new Set(names).size).toBe(53);
    expect(displayName(SPECIES.find((s) => s.id === 'bigfin-reef-squid')!)).toBe('Bigfin reef squid · Sotong');
    expect(displayName(SPECIES.find((s) => s.id === 'cuttlefish')!)).toBe('Cuttlefish · Sotong');
    expect(displayName(SPECIES.find((s) => s.id === 'orange-spotted-grouper')!)).toBe('Kerapu');
    // SPECIES.md "?" names → "(name varies)"
    expect(ALL.filter((s) => s.nameVaries).map((s) => s.id)).toEqual([
      'crimson-snapper',
      'yellowspotted-trevally',
      'coastal-trevally',
      'mentimun', // CP10: names from the user's Barelang glossary that FishBase does not list
      'mentimah',
      'bigfin-reef-squid',
      'bluespotted-maskray',
      'whitespotted-whipray',
      'broad-cowtail-ray',
      'reticulate-whipray',
      'ocellated-eagle-ray',
    ]);
  });

  it('pickhandle barracuda max is 150 cm / 11.5 kg (CP9-C correction)', () => {
    expect([SPECIES_INFO['pickhandle-barracuda']!.maxCm, SPECIES_INFO['pickhandle-barracuda']!.maxKg]).toEqual([150, 11.5]);
  });

  it('every row is complete and valid', () => {
    for (const sp of SPECIES) {
      const m = sp.id;
      expect(sp.name.trim(), m).not.toBe('');
      expect(sp.english.trim(), m).not.toBe('');
      expect(sp.local, m).toBe(sp.english);
      expect(sp.sci, m).toMatch(sp.sciGroup ? /^([A-Z][a-z]+ spp\.|[A-Z][a-z]+dae)$/ : /^[A-Z][a-z]+ [a-z]+/);
      expect(['reef', 'small', 'pelagic', 'squid'], m).toContain(sp.group);
      expect(['small', 'medium', 'large'], m).toContain(sp.size);
      expect(['bottom', 'mid', 'surface'], m).toContain(sp.zone);
      expect(new Set(sp.rigs).size, m).toBe(sp.rigs.length);
      for (const r of sp.rigs) expect(RIG_KINDS, m).toContain(r);
      for (const c of sp.colours) expect(Object.keys(JIG_COLOURS), m).toContain(c);
      expect(sp.target, m).toBe(true);
      expect(sp.rigs.length, m).toBeGreaterThan(0);
      // CP9d: fish targets need colour advice; the cephalopods have none (egi colours are in the Guide; advice skips them)
      if (sp.kind === 'fish') expect(sp.colours.length, m).toBeGreaterThan(0);
      else expect(sp.colours, m).toEqual([]);
    }
    expect(SPECIES.filter((s) => s.needsWire).map((s) => s.id).sort()).toEqual(['pickhandle-barracuda', 'tenggiri']);
  });

  it('SPECIES_GROUPS covers every id exactly once, labels + order per SPECIES.md', () => {
    const all = SPECIES_GROUPS.flatMap((g) => g.ids);
    expect(all.length).toBe(53);
    expect([...all].sort()).toEqual(ALL.map((s) => s.id).sort());
    expect(SPECIES_GROUPS.map((g) => [g.id, g.label, g.ids.length])).toEqual([
      ['reef', 'Reef & bottom', 15],
      ['small', 'Small fish', 16],
      ['pelagic', 'Pelagic & trevally', 10],
      ['squid', 'Squid & cuttlefish', 3],
      ['rays', 'Rays & sharks', 9],
    ]);
    expect(SPECIES_GROUPS.find((g) => g.id === 'rays')!.ids).toEqual(RELEASE_SPECIES.map((s) => s.id));
    for (const g of SPECIES_GROUPS) for (const id of g.ids) expect(ALL.find((s) => s.id === id)!.group, id).toBe(g.id);
  });
});

describe('species info (SPECIES.md B)', () => {
  it('X3: Anatomy & ID holds only ID text (GT size remark → fishing; whiptail name remark → namesNote)', () => {
    expect(SPECIES_INFO.gt!.idFeatures).not.toMatch(/Inshore Barelang/);
    expect(SPECIES_INFO.gt!.fishing).toMatch(/^Inshore Barelang fish are mostly smaller than the typical range\. /);
    expect(SPECIES_INFO['whiptail-bream']!.idFeatures).not.toMatch(/Indonesian name/);
    expect(SPECIES_INFO['whiptail-bream']!.namesNote).toBe('No reliable Indonesian name was found.');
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
    expect(unc('whiptail-bream')).toEqual(['kerisi', 'pasir-pasir']);
    expect(unc('kakap-bakau')).toContain('kakap bakau');
    expect(unc('kunyit')).toContain('kembang waru');
    expect(unc('orange-spotted-grouper')).toEqual([]);
    expect(SPECIES_INFO.jenahak!.names.map((n) => n.name)).toContain('ungar');
    expect(SPECIES_INFO.dingkis!.risks.spines).toBe('venomous');
    expect(SPECIES_INFO.gt!.risks.ciguatera).toBe('large-fish');
  });
});

describe('state + share keep the new ids', () => {
  it('sanitize keeps whiptail-bream + kunyit, drops unknown', () => {
    const d = defaultState() as unknown as { conditions: { species: string[] } };
    d.conditions.species = ['whiptail-bream', 'kunyit', 'nope'];
    expect(sanitize(d).conditions.species).toEqual(['whiptail-bream', 'kunyit']);
  });

  it('share round trip with new ids; old ids still decode', () => {
    const s = defaultState();
    s.conditions.species = ['whiptail-bream', 'kunyit'];
    expect(decodeShare(encodeShare(s))!.conditions.species).toEqual(['whiptail-bream', 'kunyit']);
    const old = defaultState();
    old.conditions.species = [...OLD_IDS];
    expect(decodeShare(encodeShare(old))!.conditions.species).toEqual(FIRST_12); // CP9b: the 3 renamed ones resolve
  });

  it('a state with every target selected still encodes under SHARE_MAX and round-trips', () => {
    const s = defaultState();
    s.conditions.species = [...TARGET_IDS];
    const enc = encodeShare(s);
    expect(enc.length).toBeLessThan(8192);
    expect(decodeShare(enc)!.conditions.species).toEqual([...TARGET_IDS]);
  });
});
