// Fish-tab facts: dingkis (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W } from '../info-src';

const info: SpeciesInfo = {
  id: 'dingkis',
  family: 'Siganidae (rabbitfishes)',
  names: [
    { name: 'dingkis', region: 'Riau' },
    { name: 'baronang (any Siganus)', region: 'ID' },
  ],
  typicalKg: [0.1, 0.3],
  maxCm: 40,
  maxKg: null,
  maxNote: 'total length; common 20 cm',
  depthM: [0, 50],
  habitat:
    'Inshore reefs, lagoons, seagrass and river mouths; tolerates turbid water. A Batam (Pulau Abang) study links the fish to coral reef and seagrass.',
  idFeatures:
    'Oval, compressed olive-brown body with 100–200 small pale blue to white spots; a dark spot behind the upper gill opening; small rabbit-like mouth; long spiny dorsal fin.',
  behaviour: 'Herbivore grazing algae and seagrass; adults in groups of about 20, juveniles in big schools; spawns with the moon.',
  fishing:
    'Light paternoster with a small hook baited with seaweed/moss (lumut) or bread near seagrass and kelong (unconfirmed).',
  season: 'Demand peaks around Chinese New Year, when roe-filled dingkis are prized in Batam.',
  handling: 'Venomous dorsal and anal spines, very painful: use a towel or cut the spines. A popular eating fish.',
  risks: { spines: 'venomous' },
  sources: [
    W('Siganus_canaliculatus', 'Siganus canaliculatus'),
    { label: 'IPB repository: dingkis study, Pulau Abang (Batam)', url: 'https://repository.ipb.ac.id/handle/123456789/55443?show=full' },
  ],
  // CP10: the two other rabbitfishes from the user's Barelang glossary
  lookalikes: [
    { id: 'baronang-totol', name: 'Baronang totol (golden rabbitfish)', tell: 'Orange spots instead of pale ones, and one big bright yellow spot below the rear of the dorsal fin. Some anglers call it dingkis too.' },
    { id: 'lebam', name: 'Lebam (streaked spinefoot)', tell: 'White spots on the upper body only, wavy pale lines lower down, yellow cheeks and a blackish tail.' },
  ],
};
export default info;
