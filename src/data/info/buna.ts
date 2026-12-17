// Fish-tab facts: buna (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB } from '../info-src';

const info: SpeciesInfo = {
  id: 'buna',
  family: 'Ephippidae (batfishes, spadefishes)',
  names: [
    { name: 'buna', region: 'anglers' },
    { name: 'domol', region: 'anglers' },
    { name: 'buna zebra', region: 'ID' },
    { name: 'tudung periuk', region: 'MY' },
  ],
  typicalKg: [0.5, 2],
  maxCm: 65,
  maxKg: null,
  maxNote: 'standard length',
  depthM: [5, 40],
  habitat:
    'Adults over open, moderately deep bottom with scattered coral heads; juveniles in shore waters (very small ones also hide among feather stars in deeper water).',
  idFeatures:
    'Round, very flat body with tall dorsal and anal fins. Adults over 40 cm are silvery with a dark bar through the eye and a faint bar behind the head; big adults have a concave snout with a bony hump between the eyes. Subadults are brown with black bars; small juveniles black with thin white vertical lines.',
  behaviour: 'Usually alone, sometimes in pairs; tiny juveniles hide among feather stars, camouflaged.',
  fishing: 'Bottom bait rig near patch reef, coral heads and wrecks (unconfirmed).',
  handling: 'Harmless (FishBase). A low-price commercial fish, also sold for aquariums.',
  risks: {},
  sources: [FB('Platax batavianus'), W('Platax_batavianus', 'Platax batavianus')],
};
export default info;
