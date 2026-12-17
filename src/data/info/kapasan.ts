// Fish-tab facts: kapasan (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'kapasan',
  family: 'Gerreidae (mojarras, silver-biddies)',
  names: [
    { name: 'kapasan', region: 'anglers' },
    { name: 'kapas', region: 'MY' },
    { name: 'kapas filamen', region: 'MY' },
    { name: 'kekapas', region: 'MY' },
    { name: 'kalam putih', region: 'ID' },
  ],
  typicalKg: [0.1, 0.3],
  maxCm: 39,
  maxKg: null,
  maxNote: 'total length; common 15 cm (standard length); max age 8 years',
  depthM: [1, 50],
  habitat:
    'Coastal soft bottom over sand. Juveniles live in brackish mangrove estuaries, tidal creeks and lower rivers, and move to the sea when mature. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Deep, compressed silver body; as the names whipfin and flagfin say, the dorsal fin carries a long filament (9 dorsal spines, 10–11 soft rays); forked tail.',
  behaviour: 'Feeds on small crustaceans, worms and forams on sand or muddy sand; also insect larvae.',
  fishing: 'Light paternoster with small hooks and worm or prawn on sand near mangroves and river mouths (unconfirmed).',
  handling: 'Harmless (FishBase). Eaten fresh, salted or made into fish sauce.',
  risks: {},
  sources: [FB('Gerres filamentosus'), W('Gerres_filamentosus', 'Gerres filamentosus'), EJS],
};
export default info;
