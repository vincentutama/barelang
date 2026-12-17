// Fish-tab facts: biji-nangka (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'biji-nangka',
  family: 'Mullidae (goatfishes)',
  names: [
    { name: 'biji nangka', region: 'anglers' },
    { name: 'kuniran', region: 'ID' },
    { name: 'butir nangka', region: 'MY' },
  ],
  namesNote: 'FishBase gives biji nangka to more than one Upeneus goatfish (see Look-alikes).',
  typicalKg: [0.05, 0.15],
  maxCm: 23,
  maxKg: null,
  maxNote: 'total length; common 20 cm',
  depthM: [2, 90],
  habitat: 'Coastal water over sandy-muddy bottom, usually 20–60 m deep, also entering estuaries; in schools. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Slender body with two barbels under the chin (white, beige or pale rose); two yellow or pale-orange stripes along the side plus one at eye level; the first dorsal fin has a black tip; no bars on the tail.',
  behaviour: 'Schools over soft bottom and searches it with the chin barbels; the look-alike goldband goatfish feeds mainly on small bottom crustaceans.',
  fishing: 'Light paternoster with small hooks and prawn on sand or mud, or a small micro jig: a mixed-bag fish (unconfirmed).',
  handling: 'Harmless (FishBase). A small food fish of minor commercial value.',
  risks: {},
  sources: [FB('Upeneus sulphureus'), FB('Upeneus moluccensis'), W('Upeneus_moluccensis', 'Upeneus moluccensis'), EJS],
  lookalikes: [
    {
      name: 'Goldband goatfish (Upeneus moluccensis), also biji nangka',
      tell: '6–8 thin red bars on the upper tail lobe and one yellow stripe from the eye to the tail; the sulphur goatfish has no tail bars.',
    },
  ],
};
export default info;
