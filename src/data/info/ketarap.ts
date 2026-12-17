// Fish-tab facts: ketarap (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'ketarap',
  family: 'Labridae: Scarinae (parrotfishes)',
  names: [
    { name: 'ketarap', region: 'anglers' },
    { name: 'tokak', region: 'anglers' },
    { name: 'mencok', region: 'anglers' },
    { name: 'bayan', region: 'MY' },
    { name: 'bayan belang biru', region: 'MY' },
    { name: 'kakatua biru', region: 'MY' },
  ],
  namesNote: 'FishBase also gives ketarap and bayan to the rivulated parrotfish (Scarus rivulatus).',
  typicalKg: [0.3, 1],
  maxCm: 75,
  maxKg: null,
  maxNote: 'total length; common 30 cm; max age 13 years',
  depthM: [1, 90],
  habitat:
    'Lagoon and seaward reefs, slopes and drop-offs, also sandy and seagrass areas; small juveniles in groups inshore on algae-covered reef, sometimes in silty, murky water. Not seen in the Eastern Johor Strait since the 1930s, but recently reported from the Singapore Straits.',
  idFeatures:
    'Long body with a parrot-like beak of fused teeth; tail rounded in small females, with long lobes in big adults. Terminal males are dark reddish-brown in front with a bright green dot on the line from the mouth through the eye; females are red on the head, belly and fins with wavy black and white stripes on the side. Changes from female to male at about 29 cm.',
  behaviour: 'Scrapes algae off rock and coral with its beak. Often alone or in small groups; pairs to spawn.',
  fishing:
    'Mostly caught in nets and other small-scale gear (FishBase); our sources do not mention hook catches. A bottom bait rig near weedy reef is a guess (unconfirmed).',
  handling: 'Harmless (FishBase). Marketed fresh and live; high price.',
  risks: {},
  sources: [FB('Scarus ghobban'), W('Scarus_ghobban', 'Blue-barred parrotfish'), EJS],
};
export default info;
