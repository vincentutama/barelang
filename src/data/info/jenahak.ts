// Fish-tab facts: jenahak (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'jenahak',
  family: 'Lutjanidae (snappers)',
  names: [
    { name: 'jenahak', region: 'MY' },
    { name: 'ungar', region: 'MY' },
    { name: 'jenahak tanda', region: 'MY' },
    { name: 'jenaha', region: 'ID' },
    { name: 'kakap unggar', region: 'ID' },
    { name: 'tambangan', region: 'ID' },
  ],
  typicalKg: [1, 3],
  maxCm: 97,
  maxKg: 10.5,
  maxNote: 'total length',
  depthM: [0, 80],
  habitat:
    'Adults live on reefs and hard ground in turbid coastal water (silty or sandy areas), more on deep than on shallow reefs. Juveniles live in mangroves.',
  idFeatures:
    'Yellow-bronze to silvery body with a rusty spot on each scale, forming thin horizontal lines; a large black blotch below the front of the soft dorsal fin (it may fade in big adults); truncate to slightly notched tail. In Malaysia "ungar" means this fish, not the mangrove jack.',
  behaviour: 'Predator of fish, crustaceans and squid; large adults school around hard structure.',
  fishing: 'Bottom bait rig and slow pitch jig on wrecks, pillars and reef edges.',
  handling: 'Sharp spines: handle it with care. Excellent eating.',
  risks: { spines: 'sharp' },
  sources: [W('Lutjanus_johnii', 'Lutjanus johnii'), TAF(`${RED}/snappers`, 'Snappers')],
};
export default info;
