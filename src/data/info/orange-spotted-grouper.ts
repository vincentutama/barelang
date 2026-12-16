// Fish-tab facts: orange-spotted-grouper (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'orange-spotted-grouper',
  family: 'Serranidae (groupers)',
  names: [
    { name: 'kerapu lumpur', region: 'ID' },
    { name: 'kerapu balong', region: 'ID' },
    { name: 'kerapu bintik jingga', region: 'MY' },
    { name: 'kerapu pinang', region: 'MY' },
    { name: 'kerapu balong', region: 'MY' },
  ],
  typicalKg: [0.5, 3],
  typicalCm: [35, 55],
  maxCm: 120,
  maxKg: 15,
  maxNote: 'total length',
  habitat:
    'Coral and rocky reefs along coasts and large islands. Juveniles live in estuaries and mangroves over sand, mud or gravel. Found in marine and brackish water.',
  idFeatures:
    'Elongate body, light brown back and whitish below, with small orange-brown spots on the head, body and fins. Four oblique H-shaped dark bars on the flanks and 3–4 dark saddles along the back; rounded tail; big mouth. "Kerapu" alone means any grouper.',
  behaviour:
    'Ambush predator of fish, shrimp and crabs that holds tight to holes and ledges; at night it partly buries itself in mud. Protogynous: it starts as a female and some change to male at about 67 cm (about 7.5 years).',
  fishing:
    'Bottom bait rig (live udang, sotong strip, cut selar) or slow pitch / micro jig close to the reef. Lift it 3–5 m fast on the strike before it reaches a hole.',
  handling: 'Sharp gill-cover spines and dorsal spines: use a lip grip. Good eating.',
  risks: { spines: 'sharp' },
  sources: [W('Orange-spotted_grouper', 'Orange-spotted grouper'), TAF(`${RED}/grouper`, 'Grouper')],
};
export default info;
