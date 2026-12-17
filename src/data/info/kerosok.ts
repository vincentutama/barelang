// Fish-tab facts: kerosok (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'kerosok',
  family: 'Monacanthidae (filefishes, leatherjackets)',
  names: [
    { name: 'kerosok', region: 'anglers' },
    { name: 'mengkosok', region: 'anglers' },
    { name: 'kerosok padi', region: 'MY' },
    { name: 'barat-barat kipas', region: 'MY' },
  ],
  typicalKg: [0.1, 0.3],
  maxCm: 38,
  maxKg: 0.58,
  maxNote: 'total length',
  depthM: [5, 50],
  habitat:
    'Estuaries, weedy rocky coasts, muddy or silty bottom, seagrass meadows and reefs, inshore and offshore. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Short, deep, flat body with an upturned pointed snout; the first dorsal fin is one long spine that can be raised, with a short one behind it; a large belly flap (dewlap); fan-shaped tail with a filament. Colour follows the bottom: dark over mussel beds, cream or tan over sand, with darker blotches and streaks.',
  behaviour:
    'Active by day and finds food by sight. Omnivore: algae and seagrass plus amphipods, shrimps, worms and other small animals living on the seagrass.',
  fishing: 'Small hooks on a light paternoster near seagrass and weedy rocks (unconfirmed).',
  handling: 'Harmless (FishBase), though the long dorsal spine stands up stiffly. A minor commercial fish.',
  risks: {},
  sources: [FB('Monacanthus chinensis'), W('Monacanthus_chinensis', 'Fan-bellied leatherjacket'), EJS],
};
export default info;
