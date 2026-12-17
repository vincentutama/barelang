// Fish-tab facts: mengkerong (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'mengkerong',
  family: 'Terapontidae (grunters, tigerperches)',
  names: [
    { name: 'mengkerong', region: 'anglers' },
    { name: 'kerong-kerong', region: 'MY' },
    { name: 'kerong empat jalur', region: 'MY' },
    { name: 'anak rajabau', region: 'ID' },
  ],
  typicalKg: [0.03, 0.1],
  maxCm: 30,
  maxKg: null,
  maxNote: 'total length (FishBase); Wikipedia gives 15 cm standard length, usually 8–10 cm',
  depthM: [0, 20],
  habitat: 'Coastal reefs and estuaries, often in brackish water; juveniles in seagrass beds and mangrove bays. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Silver, compressed, moderately deep body with 4–6 dark lines along the side that stop before the tail; often a black blotch behind the head and another in front of the dorsal fin; front teeth flat and brown-tipped.',
  behaviour: 'Schools; eats small fish and invertebrates. Croaks when taken out of the water. The male guards and fans the eggs.',
  fishing: 'Commonly taken on hook and line: light paternoster with small hooks and prawn, or a tiny micro jig, near seagrass and estuaries.',
  handling: 'Harmless (FishBase). A small fish of minor commercial value.',
  risks: {},
  sources: [FB('Pelates quadrilineatus'), W('Pelates_quadrilineatus', 'Pelates quadrilineatus'), EJS],
};
export default info;
