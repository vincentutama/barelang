// Fish-tab facts: siakap (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W } from '../info-src';

const info: SpeciesInfo = {
  id: 'siakap',
  family: 'Latidae (lates perches)',
  names: [
    { name: 'siakap', region: 'MY' },
    { name: 'kakap putih', region: 'ID' },
  ],
  typicalKg: [1, 5],
  maxCm: 180,
  maxKg: 60,
  maxNote: 'about; fish that size are rare',
  habitat: 'Coastal water, estuaries, lagoons and rivers; moves down to estuaries to spawn (catadromous).',
  idFeatures:
    'Silver body with large scales; concave forehead; big mouth reaching past the eye; serrated gill cover with a strong spine; rounded tail; the eye glows reddish.',
  behaviour: 'Eats crustaceans, molluscs and fish (including its own kind); most start as males and become female later, so big fish are female.',
  fishing: 'Live prawn or small fish under a float, or a bottom bait rig, around kelong, pillars, river mouths and mangrove edges.',
  handling: 'The gill-cover spine and edges are sharp. Excellent eating.',
  risks: { spines: 'sharp' },
  sources: [W('Barramundi', 'Barramundi')],
};
export default info;
