// Fish-tab facts: gerut (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, FB, EJS, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'gerut',
  family: 'Haemulidae (grunts)',
  names: [
    { name: 'gerut', region: 'MY' },
    { name: 'gerut-gerut', region: 'MY' },
    { name: 'gegerut', region: 'MY' },
    { name: 'gerot-gerot', region: 'ID' },
    { name: 'gerut-gerut', region: 'ID' },
  ],
  typicalKg: [0.5, 2],
  maxCm: 80,
  maxKg: null,
  maxNote: 'total length; common 50 cm',
  depthM: [0, 75],
  habitat: 'Turbid coastal water over sand or mud, estuaries and inshore wrecks, also coral and rocky reefs.',
  idFeatures:
    'Blunt head with a convex upper profile; small mouth with brush-like teeth; chin with 2 pores and a median pit. Adults are plain golden-green above and silver below; juveniles are silvery green to golden with 12 or more faint vertical bars made of small dark spots. Some anglers also say gerut for sweetlips (name varies).',
  behaviour: 'Feeds on the bottom on crustaceans, also small fish, molluscs and worms; spawns in shoals near river mouths.',
  fishing: 'Bottom bait rig with prawn or sotong on sand and mud near reefs; inchiku on a slow wind.',
  handling: 'Spiny dorsal fin: handle with care. Good eating.',
  risks: { spines: 'sharp' },
  sources: [
    W('Pomadasys_kaakan', 'Pomadasys kaakan'),
    TAF(`${RED}/grunter`, 'Grunter'),
    { label: 'Ensiklopedia: Gerut-gerut', url: 'https://p2k.stekom.ac.id/ensiklopedia/Gerut-gerut' },
    FB('Pomadasys kaakan'),
    EJS,
  ],
  lookalikes: [
    {
      name: 'Silver grunter (Pomadasys argenteus)',
      tell: 'Head profile almost straight; chin with 2 pores and a central groove (not a pit); small fish have spots in horizontal rows, big fish are plain or have scattered charcoal scale spots; dark brown snout. To 70 cm.',
    },
    {
      name: 'Saddle grunt (Pomadasys maculatus)',
      tell: 'Several large dark blotches on the upper back, one forming a saddle on the nape. To 59 cm.',
    },
    { id: 'kaci', name: 'Sweetlips (kaci)', tell: 'Thick fleshy lips; chin with 6 pores and no pit.' },
  ],
};
export default info;
