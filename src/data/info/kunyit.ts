// Fish-tab facts: kunyit (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'kunyit',
  family: 'Lutjanidae (snappers)',
  names: [
    { name: 'kunyit', region: 'MY' },
    { name: 'kunyit-kunyit', region: 'MY' },
    { name: 'remong', region: 'MY' },
    { name: 'kuning-kuning', region: 'MY' },
    { name: 'jambian', region: 'ID', uncertain: true },
    { name: 'kamerak', region: 'ID', uncertain: true },
    { name: 'kembang waru', region: 'ID', uncertain: true },
  ],
  typicalKg: [0.1, 0.3],
  maxCm: 35,
  maxKg: null,
  maxNote: 'total length',
  depthM: [1, 96],
  habitat: 'Coral reefs and inshore soft bottom; in large groups, often mixed with other small snappers.',
  idFeatures:
    'Slender body with a very large eye; golden-brown back, silvery-white sides; a brown-yellow stripe from snout to tail base with fine golden lines; bright yellow dorsal, anal and tail fins.',
  behaviour: 'Predator of small fish and crustaceans that lives in schools.',
  fishing: 'Micro jig or a light paternoster over reef patches; often caught in numbers.',
  handling: 'Small spines: handle with care. Good eating.',
  risks: {},
  sources: [W('Bigeye_snapper', 'Bigeye snapper'), TAF(`${RED}/snappers`, 'Snappers')],
};
export default info;
