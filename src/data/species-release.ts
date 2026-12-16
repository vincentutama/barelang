// Know-and-release species (PLAN-SPECIES S2, CP9b binding steps 1 + 4; facts: SPECIES.md CP9-B / CP9-C). Rays, wedgefish,
// guitarfish and a reef shark: Fish-tab pages with status, ID, safety and release. They are NEVER designer targets
// (target: false, no rigs, no colours): the app never suggests a rig to catch them. Imported ONLY by the Fish view
// (lazy fish chunk) and the dev photo script, so no runtime imports here.
import type { Species } from '../types';

export type { ReleaseInfo } from './species-release-info';

type Row = Pick<Species, 'id' | 'name' | 'english' | 'sci' | 'zone'> & Partial<Pick<Species, 'nameVaries' | 'kind' | 'art' | 'fish'>>;
const rel = (r: Row): Species => ({
  kind: 'ray',
  target: false,
  group: 'rays',
  needsWire: false,
  rigs: [],
  colours: [],
  local: r.english,
  ...r,
});

/** Glossary order (SPECIES_GROUPS 'rays'). */
export const RELEASE_SPECIES: readonly Species[] = [
  rel({ id: 'bluespotted-ribbontail-ray', name: 'Pari totol', english: 'Bluespotted ribbontail ray', sci: 'Taeniura lymma', zone: 'bottom',
    art: { k: 'ray', form: 'oval', discW: 1, discL: 1.15, snout: 0.3, tailLen: 1.4, tailFold: 'ribbon', tailBands: '#3A9EE8', pattern: [{ k: 'spots', c: '#2E8FE6', r: 3.2, gap: 11 }], c: { back: '#9A8456', edge: '#6E5C3A', tail: '#7A6A48' } } }),
  rel({ id: 'bluespotted-maskray', name: 'Pari blentik', nameVaries: true, english: 'Bluespotted maskray', sci: 'Neotrygon orientalis', zone: 'bottom',
    art: { k: 'ray', form: 'diamond', discW: 1.25, discL: 1, snout: 0.2, tailLen: 1.6, tailBands: '#E8ECEC', pattern: [{ k: 'mask', c: '#2A2A26', a: 0.8 }, { k: 'spots', c: '#3A9EE8', r: 2.4, gap: 13 }, { k: 'pepper', c: '#2A2420', r: 1.3, gap: 12, a: 0.8 }], c: { back: '#8A7650', edge: '#6A5838', tail: '#5A4A34' } } }),
  rel({ id: 'whitespotted-whipray', name: 'Pari bintang', nameVaries: true, english: 'Whitespotted whipray', sci: 'Maculabatis gerrardi', zone: 'bottom',
    art: { k: 'ray', form: 'diamond', discW: 1.1, discL: 1, snout: 0.9, tailLen: 2, pattern: [{ k: 'spots', c: '#F0EEE6', r: 2, gap: 10 }], c: { back: '#7A6650', edge: '#5C4C3C', tail: '#5C4C3C' } } }),
  rel({ id: 'broad-cowtail-ray', name: 'Pari ekor lembu', nameVaries: true, english: 'Broad cowtail ray', sci: 'Pastinachus ater', zone: 'bottom',
    art: { k: 'ray', form: 'oval', discW: 1.15, discL: 1, snout: 0.6, tailLen: 2, tailFold: 'cow', c: { back: '#6E6656', edge: '#4E4840', tail: '#3E3830' } } }),
  rel({ id: 'reticulate-whipray', name: 'Pari macan', nameVaries: true, english: 'Reticulate whipray (honeycomb stingray)', sci: 'Himantura uarnak', zone: 'bottom',
    art: { k: 'ray', form: 'diamond', discW: 1.05, discL: 1, snout: 1, tailLen: 2, tailBands: '#111111', pattern: [{ k: 'reticulate', c: '#C8A878', r: 4, gap: 10 }], c: { back: '#3A2C20', edge: '#2E2218', tail: '#E8E0D0' } } }),
  rel({ id: 'ocellated-eagle-ray', name: 'Pari burung', nameVaries: true, english: 'Ocellated eagle ray (whitespotted eagle ray)', sci: 'Aetobatus ocellatus', zone: 'mid',
    art: { k: 'ray', form: 'eagle', discW: 1.9, discL: 1, snout: 0.8, tailLen: 2, pattern: [{ k: 'spots', c: '#F2F2EC', r: 2.6, gap: 12 }], c: { back: '#3C4A48', edge: '#2A3634', tail: '#2A3634' } } }),
  rel({ id: 'giant-guitarfish', name: 'Pari kikir', english: 'Giant guitarfish (common shovelnose ray)', sci: 'Glaucostegus typus', zone: 'bottom',
    art: { k: 'ray', form: 'shovel', discW: 0.8, discL: 1, snout: 0.15, tailLen: 1.6, dorsals: 2, c: { back: '#A08C66', edge: '#7A6A4C', tail: '#8A7856' } } }),
  rel({ id: 'bottlenose-wedgefish', name: 'Pari kekeh', english: 'Bottlenose wedgefish (whitespotted guitarfish)', sci: 'Rhynchobatus australiae', zone: 'bottom',
    art: { k: 'ray', form: 'wedge', discW: 0.7, discL: 1, snout: 1, tailLen: 1.6, dorsals: 2, pattern: [{ k: 'spots', c: '#F2F0E8', r: 2.2, gap: 10 }], c: { back: '#8E7E62', edge: '#6A5C46', tail: '#7A6C52' } } }),
  rel({ id: 'blacktip-reef-shark', name: 'Hiu karang sirip hitam', kind: 'shark', english: 'Blacktip reef shark', sci: 'Carcharhinus melanopterus', zone: 'mid',
    fish: { depth: 0.17, peak: 0.36, up: 0.5, nose: 0.75, brow: 0.15, bodyLen: 76, ped: 0.05, tail: 'forked', tailSize: 1.45, heterocercal: true, gills: 5,
      dorsal: [[0.36, 0.52, 0.13], [0.8, 0.86, 0.045]], anal: [0.8, 0.86, 0.04], pec: 0.17, pecAt: 0.3, mouth: 'small', eye: 0.022, eyeAt: 0.12, gillAt: 0.26,
      tips: { c: '#111111', band: '#E8ECEC' },
      c: { back: '#8C9294', mid: '#B4BABA', belly: '#EEF0EE', fin: '#868C8E' },
      marks: [] } }),
];

/** Release species by id (Fish tab). */
export function releaseById(id: string): Species | undefined {
  return RELEASE_SPECIES.find((s) => s.id === id);
}
