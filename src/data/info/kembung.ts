// Fish-tab facts: kembung (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W } from '../info-src';

const info: SpeciesInfo = {
  id: 'kembung',
  family: 'Scombridae (mackerels, tunas)',
  names: [
    { name: 'kembung', region: 'ID' },
    { name: 'kembung', region: 'MY' },
    { name: 'temenung', region: 'MY' },
    { name: 'rumahan', region: 'MY' },
  ],
  typicalKg: [0.1, 0.2],
  maxCm: 35,
  maxKg: null,
  maxNote: 'fork length; typical catch about 25 cm',
  habitat: 'Warm coastal bays, harbours and lagoons, often in plankton-rich turbid water; in big schools.',
  idFeatures:
    'Blue-green back with thin dark lines (golden when fresh), silver sides; a black spot near the lower pectoral base; two dorsal fins and finlets; forked tail.',
  behaviour: 'Schools that filter plankton with the mouth wide open; adults eat shrimp and fish larvae.',
  fishing: 'Sabiki or a tiny micro jig through the schools; good live or cut bait for bigger fish.',
  handling: 'Harmless to handle. An everyday eating fish (grilled, curry).',
  risks: {},
  sources: [W('Indian_mackerel', 'Indian mackerel'), { label: 'talkaboutfish.com: Mackerel', url: 'https://www.talkaboutfish.com/mackerels-snoeks-cutlass-etc/mackerel/' }],
};
export default info;
