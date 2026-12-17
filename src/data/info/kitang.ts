// Fish-tab facts: kitang (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'kitang',
  family: 'Scatophagidae (scats)',
  names: [
    { name: 'kitang', region: 'MY' },
    { name: 'ketang', region: 'MY' },
    { name: 'kertang', region: 'MY' },
  ],
  namesNote: 'FishBase also gives kitang and ketang to some rabbitfishes, and ketang-ketang to the spotted sicklefish (see Look-alikes).',
  typicalKg: [0.1, 0.4],
  maxCm: 45,
  maxKg: null,
  maxNote: 'total length (FishBase; Wikipedia gives 38 cm); common 20 cm',
  depthM: [0, 5],
  habitat:
    'Harbours, bays, brackish estuaries and the lower reaches of rivers, often among mangroves; marine, brackish and fresh water. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Square-looking, very flat body with a steep head profile and a small mouth; greenish-brown to silvery with many round dark spots (fewer and fainter on big adults; some fish are reddish, the "red scat"). Juveniles have a few big blotches or 5–6 dark bars.',
  behaviour: 'Omnivore: worms, crustaceans, insects and plant matter; adults eat mostly plants, juveniles zooplankton. Forms schools.',
  fishing: 'Small hook with bread, weed or prawn on a light paternoster or under a float around jetties, harbours and mangroves (unconfirmed).',
  handling:
    'Venomous spines in the dorsal, anal and pelvic fins: a sting causes excruciating pain and sometimes dizziness, and is often treated by soaking in hot water (Wikipedia). Eaten in its range; also a popular aquarium fish.',
  risks: { spines: 'venomous' },
  sources: [FB('Scatophagus argus'), W('Scatophagus_argus', 'Spotted scat'), EJS],
  lookalikes: [
    {
      name: 'Spotted sicklefish (Drepane punctata), daun baru',
      tell: 'Silvery, with 4–11 grey spots in vertical rows on the upper sides and long, sickle-shaped pectoral fins.',
    },
  ],
};
export default info;
