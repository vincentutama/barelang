// Fish-tab facts: cobia (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, JACKS } from '../info-src';

const info: SpeciesInfo = {
  id: 'cobia',
  family: 'Rachycentridae (cobia)',
  names: [
    { name: 'gabus laut', region: 'ID' },
    { name: 'kobia', region: 'ID' },
    { name: 'aruan tasik', region: 'MY' },
  ],
  typicalKg: [3, 15],
  maxCm: 200,
  maxKg: 79,
  habitat: 'Open sea, but gathers around reefs, wrecks, buoys and harbours; sometimes in estuaries.',
  idFeatures:
    'Long body with a broad flat head; dark brown back, a dark stripe and a pale stripe along the side, white belly; 6–9 short separate spines before the dorsal fin; big pectoral fins held out flat.',
  behaviour: 'Follows sharks, rays and turtles to scavenge; eats crabs, squid and fish; curious, it shows little fear of boats.',
  fishing: 'Live bait on a float near structure and buoys, or a bottom bait rig.',
  handling: 'A strong fish that thrashes hard on deck. Excellent eating.',
  risks: {},
  sources: [W('Cobia', 'Cobia'), TAF(`${JACKS}/cobia`, 'Cobia')],
};
export default info;
