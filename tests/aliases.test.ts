// CP9b (PLAN-SPECIES binding steps 2 + 9): renamed ids keep working from every door (share link, brd:last:v1, #fish?id=,
// presets) and are never written back.
import { afterEach, describe, expect, it } from 'vitest';
import { SPECIES_ALIASES, resolveSpeciesId } from '../src/data/species-aliases';
import { SPECIES, TARGET_IDS } from '../src/data/species';
import { RELEASE_SPECIES } from '../src/data/species-release';
import { PRESETS, EXTRA_PRESETS } from '../src/data/presets';
import { STORAGE_LAST, decodeShare, encodeShare, getState, initStore, parseHash, resetStoreForTests, sanitize, toBase64Url } from '../src/state';

const ALL_IDS = [...SPECIES, ...RELEASE_SPECIES].map((s) => s.id);
const OLD = ['kerapu', 'kakap-merah', 'alu-alu', 'kuwe', 'whiptail'];
const NEW = ['orange-spotted-grouper', 'malabar-red-snapper', 'pickhandle-barracuda', 'bigeye-trevally', 'whiptail-bream'];

/** A v1 share payload written by hand (as an old app version would have), not by encodeShare. */
const OLD_JSON =
  '{"v":1,"conditions":{"depthM":18,"current":"moderate","clarity":"green","species":["kerapu","kakap-merah","alu-alu","kuwe","whiptail"]},' +
  '"rig":{"kind":"float","stopperToBaitM":3,"ballSinkerOz":0.5,"wire":{"on":true,"cm":20},"hookSize":"5/0","liveBait":"selar"},' +
  '"tackle":{"rodId":"livebait","reelId":"oh-mid","main":{"kind":"pe","rating":3},"leader":{"material":"fluoro","lb":60,"lengthM":2},"spoolM":300}}';
const OLD_LINK = toBase64Url(OLD_JSON);

function fakeStorage(init: Record<string, string>): void {
  const m = new Map(Object.entries(init));
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
  resetStoreForTests();
});

describe('species aliases (CP9b)', () => {
  it('maps the 5 renamed ids; anything else is unchanged', () => {
    expect(OLD.map(resolveSpeciesId)).toEqual(NEW);
    expect(Object.keys(SPECIES_ALIASES).sort()).toEqual([...OLD].sort());
    expect(resolveSpeciesId('gt')).toBe('gt');
    expect(resolveSpeciesId('nope')).toBe('nope');
    expect(resolveSpeciesId('toString')).toBe('toString'); // no prototype keys
  });

  it('old share link with all 5 old ids decodes to the new ids', () => {
    expect(OLD_LINK).toMatch(/^[A-Za-z0-9_-]+$/);
    const s = decodeShare(OLD_LINK)!;
    expect(s).not.toBeNull();
    expect(s.conditions.species).toEqual(NEW);
    expect(s.rig.kind).toBe('float');
    expect(s.tackle.rodId).toBe('livebait');
  });

  it('old brd:last:v1 blob restores with new ids', () => {
    fakeStorage({ [STORAGE_LAST]: OLD_JSON });
    expect(initStore(null)).toBe('storage');
    expect(getState().conditions.species).toEqual(NEW);
  });

  it('an old share link wins over storage at startup and resolves too', () => {
    fakeStorage({ [STORAGE_LAST]: '{"v":1,"conditions":{"species":["gt"]}}' });
    expect(initStore(OLD_LINK)).toBe('share');
    expect(getState().conditions.species).toEqual(NEW);
  });

  it('#fish?id=kuwe resolves to bigeye-trevally', () => {
    const { route, id } = parseHash('#fish?id=kuwe');
    expect(route).toBe('fish');
    expect(resolveSpeciesId(id!)).toBe('bigeye-trevally');
    expect(ALL_IDS).toContain(resolveSpeciesId(id!));
  });

  it('alias ids never equal a species id (targets + release); every alias points at a target', () => {
    for (const [a, to] of Object.entries(SPECIES_ALIASES)) {
      expect(ALL_IDS, a).not.toContain(a);
      expect(TARGET_IDS, a).toContain(to);
    }
  });

  it('encodeShare never emits an alias id', () => {
    const s = sanitize(JSON.parse(OLD_JSON));
    s.conditions.species = [...OLD, ...s.conditions.species] as string[];
    const json = new TextDecoder().decode(Uint8Array.from(atob(encodeShare(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
    for (const a of OLD) expect(json, a).not.toContain(`"${a}"`);
    expect(JSON.parse(json).conditions.species).toEqual(NEW);
  });

  it("['kakap-merah','malabar-red-snapper'] collapses to one (first position kept)", () => {
    const s = sanitize({ conditions: { species: ['gt', 'kakap-merah', 'malabar-red-snapper', 'kuwe', 'bigeye-trevally'] } });
    expect(s.conditions.species).toEqual(['gt', 'malabar-red-snapper', 'bigeye-trevally']);
  });

  it('release id in species[] is dropped (never a designer target)', () => {
    const ids = RELEASE_SPECIES.map((s) => s.id);
    expect(sanitize({ conditions: { species: [...ids, 'gt'] } }).conditions.species).toEqual(['gt']);
    // CP9d: the cephalopods are designer targets now (egi rig); release ids still never get in
    expect(sanitize({ conditions: { species: ['pencil-squid', ...ids, 'cuttlefish', 'gt'] } }).conditions.species).toEqual(['pencil-squid', 'cuttlefish', 'gt']);
  });

  it('presets (designer + guide-only) hold only current target ids', () => {
    for (const p of [...PRESETS, ...EXTRA_PRESETS]) for (const id of p.conditions.species) expect(TARGET_IDS, `${p.id}: ${id}`).toContain(id);
  });
});
