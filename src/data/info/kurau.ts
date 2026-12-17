// Fish-tab facts: kurau (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'kurau',
  family: 'Polynemidae (threadfins)',
  names: [
    { name: 'kurau', region: 'anglers' },
    { name: 'senangin', region: 'ID' },
    { name: 'senangin rambu empat', region: 'MY' },
    { name: 'kurau janggut', region: 'MY' },
  ],
  typicalKg: [1, 4],
  maxCm: 200,
  maxKg: 145,
  maxNote: 'total length; common 50 cm',
  depthM: [0, 23],
  habitat:
    'Shallow muddy bottom along the coast, also entering rivers. Juveniles grow up in lower estuaries, tidal swamps and lagoons. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Long silver body with a blunt snout overhanging a large mouth; two separate dorsal fins; four free white filaments under the pectoral fin; pectoral fin bright yellow in life (dusky in fish over about 35 cm); deeply forked, blackish tail.',
  behaviour:
    'Carnivore: adults eat prawns and fish (mullets, anchovies, croakers), sometimes worms. Loose schools; big fish in pairs or alone. Starts life as a male and later becomes female.',
  fishing: 'Bottom bait rig, or a live prawn under a float, on muddy bottom near river mouths and kelong (unconfirmed).',
  handling: 'Harmless (FishBase). A prized, high-price food fish, sold fresh, frozen, dried or salted.',
  risks: {},
  sources: [FB('Eleutheronema tetradactylum'), W('Eleutheronema_tetradactylum', 'Fourfinger threadfin'), EJS],
};
export default info;
