// Fish-tab facts: selar (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W } from '../info-src';

const info: SpeciesInfo = {
  id: 'selar',
  family: 'Carangidae (jacks)',
  names: [
    { name: 'selar kuning', region: 'ID' },
    { name: 'selar', region: 'MY' },
  ],
  typicalKg: [0.05, 0.1],
  maxCm: 22,
  maxKg: null,
  maxNote: 'typical catch under 15 cm',
  depthM: [0, 70],
  habitat: 'Inshore, in large schools over soft bottom; to about 70 m, most at 40–60 m in Malaysia.',
  idFeatures:
    'Small silvery jack with a broad yellow stripe from the eye to the tail; black spot on the gill cover; small scutes on the rear lateral line. Atule mate is also called selar.',
  behaviour: 'Schools; eats small crustaceans, small fish and plankton.',
  fishing: 'Sabiki or micro jig. The classic live bait for tenggiri, talang and GT.',
  handling: 'Harmless to handle. Eaten fried, or used as bait.',
  risks: {},
  sources: [W('Yellowstripe_scad', 'Yellowstripe scad')],
};
export default info;
