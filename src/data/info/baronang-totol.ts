// Fish-tab facts: baronang-totol (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'baronang-totol',
  family: 'Siganidae (rabbitfishes)',
  names: [
    { name: 'baronang totol', region: 'ID' },
    { name: 'dengkis tompok oren', region: 'MY' },
    { name: 'debam', region: 'MY' },
    { name: 'dingkis', region: 'anglers', uncertain: true },
  ],
  namesNote: 'Some Barelang anglers call this fish dingkis; in this app Dingkis is the white-spotted rabbitfish.',
  typicalKg: [0.2, 0.5],
  maxCm: 42,
  maxKg: null,
  maxNote: 'total length; common 25 cm',
  depthM: [0, 25],
  habitat:
    'Turbid inshore reefs among mangroves; tolerates low salinity. Young settle in seagrass at river mouths, and adults move in and out of rivers with the tide. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Deep, compressed body with a steep forehead; dusky blue above, silvery below, covered in orange to reddish-brown spots; one big bright yellow spot below the rear of the dorsal fin; lines and spots on the head.',
  behaviour: 'Schools all its life (adults about 10–15); grazes algae on the bottom. Unlike other rabbitfishes it is active at night, and it spawns around midnight.',
  fishing: 'As for dingkis: light paternoster with a small hook and seaweed or moss (lumut) near mangroves and river mouths (unconfirmed).',
  handling: 'Stout, venomous spines in the dorsal, anal and pelvic fins: painful but usually not dangerous. Sold fresh; also farmed.',
  risks: { spines: 'venomous' },
  sources: [FB('Siganus guttatus'), W('Siganus_guttatus', 'Orange-spotted spinefoot'), EJS],
  lookalikes: [
    { id: 'dingkis', name: 'Dingkis (white-spotted rabbitfish)', tell: 'Pale blue to white spots instead of orange ones, and no big yellow spot by the tail.' },
    { id: 'lebam', name: 'Lebam (streaked spinefoot)', tell: 'White spots on the upper body, wavy pale lines lower down and a blackish tail.' },
  ],
};
export default info;
