// Fish-tab facts: mentimah (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB } from '../info-src';

const info: SpeciesInfo = {
  id: 'mentimah',
  family: 'Carangidae (jacks, scads)',
  names: [
    { name: 'mentimah', region: 'anglers', uncertain: true },
    { name: 'palete', region: 'anglers', uncertain: true },
    { name: 'pelata perut nipis', region: 'MY' },
    { name: 'selar batang', region: 'ID' },
  ],
  namesNote: 'Mentimah and palete are from a Barelang anglers’ list; FishBase lists pelata perut nipis.',
  typicalKg: [0.03, 0.08],
  maxCm: 18.2,
  maxKg: null,
  maxNote: 'total length; common 14 cm (fork length)',
  depthM: [5, 100],
  habitat: 'Inshore and coastal water, especially around reefs. FishBase records it from Indonesia but not from Malaysia or Singapore.',
  idFeatures:
    'Small, strongly compressed oval body; bluish to greenish grey above, silvery below, sometimes with dark vertical bands above the lateral line; a large black spot on the upper gill cover and shoulder; yellow to dusky tail, upper lobe brighter. Best told from other scads by its teeth: small conical teeth at the front of the jaws, blunt ones further back.',
  behaviour: 'Eats mainly planktonic crustaceans (copepods) and larval fish, also shrimp and fish eggs. Matures at about 13 cm.',
  fishing: 'Commercial fishers take it on hook and line and in gill nets. Small micro jig or small hooks in mid water, as for selar (unconfirmed).',
  handling: 'Harmless (FishBase). Sold fresh or dried and salted.',
  risks: {},
  sources: [FB('Alepes kleinii'), W('Razorbelly_scad', 'Razorbelly scad')],
  sciNote: 'Long known as Alepes kalla, now a synonym of Alepes kleinii (FishBase).',
  lookalikes: [
    { id: 'selar', name: 'Selar (yellowstripe scad)', tell: 'A broad yellow stripe from the eye to the tail, and the black spot is on the gill cover only.' },
  ],
};
export default info;
