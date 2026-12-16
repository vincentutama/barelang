// Fish-tab facts: lencam (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'lencam',
  family: 'Lethrinidae (emperors)',
  names: [
    { name: 'lencam', region: 'ID' },
    { name: 'ketambak', region: 'MY' },
    { name: 'landuk', region: 'MY' },
    { name: 'pelandok', region: 'MY' },
    { name: 'mempinang', region: 'MY' },
    { name: 'lencam', region: 'anglers' },
    { name: 'ketambak', region: 'anglers' },
  ],
  typicalKg: [0.3, 1],
  maxCm: 50,
  maxKg: null,
  maxNote: 'about',
  depthM: [0, 84],
  habitat: 'Coral reefs, sand and seagrass, mangroves and deep lagoons; juveniles in shallow water.',
  idFeatures:
    'Olive-green body with a paler belly and large scales in a diamond pattern; a blood-red edge on the gill cover (the "pink ear"), often red at the pectoral base; thick lips; long sloping snout; forked tail.',
  behaviour: 'Eats crustaceans, molluscs, sea urchins, worms and fish; adults are usually alone, juveniles in loose groups.',
  fishing: 'Bottom bait rig with prawn, sotong or crab on sand next to reef; inchiku; micro jig.',
  handling: 'Sharp spines: handle it with care. Good eating.',
  risks: { spines: 'sharp' },
  sources: [W('Lethrinus_lentjan', 'Lethrinus lentjan'), TAF(`${RED}/emperor`, 'Emperor')],
};
export default info;
