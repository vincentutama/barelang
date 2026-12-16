// Fish-tab facts: kerisi (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'kerisi',
  family: 'Nemipteridae (threadfin breams)',
  names: [
    { name: 'kerisi', region: 'MY' },
    { name: 'gurisi', region: 'MY' },
    { name: 'kurisi', region: 'ID' },
  ],
  typicalKg: [0.1, 0.3],
  maxCm: 34,
  maxKg: null,
  maxNote: 'total length; common 25 cm',
  depthM: [5, 80],
  habitat: 'Mud and sand bottom in coastal water, in schools. Several Nemipterus species look alike.',
  idFeatures:
    'Pink back and silvery sides with 11–12 thin yellow stripes; a red-yellow blotch below the start of the lateral line; forked tail with a long yellow filament on the upper lobe.',
  behaviour: 'Eats small fish, crustaceans, squid and worms; fast-growing, mature at about 1 year.',
  fishing: 'Micro jig (gold or glow) or a light paternoster with small hooks and prawn on mud or sand: a mixed-bag fish.',
  handling: 'Small canine-like teeth, but easy to handle. Good eating, fried whole.',
  risks: {},
  sources: [W('Japanese_threadfin_bream', 'Japanese threadfin bream'), TAF(`${RED}/bream-threadfin-bream`, 'Threadfin bream')],
};
export default info;
