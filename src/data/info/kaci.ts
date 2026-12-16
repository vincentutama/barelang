// Fish-tab facts: kaci (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, FB, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'kaci',
  family: 'Haemulidae (grunts)',
  names: [
    { name: 'kaci', region: 'MY' },
    { name: 'tebal bibir', region: 'MY' },
    { name: 'kakap batu', region: 'MY' },
  ],
  typicalKg: [1, 3],
  maxCm: 75,
  maxKg: null,
  maxNote: 'total length',
  depthM: [8, 25],
  habitat: 'Coastal reefs, sandbanks and areas near estuaries (it can enter fresh water); juveniles live on sheltered sandy shores.',
  idFeatures:
    'Deep silvery-grey to brown body with dark-edged scales and a dusky face; very thick fleshy lips that swell with age; 14 dorsal spines; truncate tail. Adults are uniform grey-brown without spots or stripes. Juveniles drift on their sides at the surface like dead leaves. The painted sweetlips (Diagramma pictum) is also called kaci.',
  behaviour: 'Eats crustaceans, other invertebrates and fish; adults are often in small groups.',
  fishing: 'Bottom bait rig with prawn or crab near reef patches.',
  handling: 'Sharp dorsal spines: handle it with care. Good eating.',
  risks: { spines: 'sharp' },
  sources: [W('Plectorhinchus_gibbosus', 'Plectorhinchus gibbosus'), FB('Plectorhinchus gibbosus'), TAF(`${RED}/sweetlips`, 'Sweetlips')],
  lookalikes: [
    {
      name: 'Painted sweetlips (Diagramma pictum)',
      tell: 'Adults blue-grey with bright yellow to golden-orange spots that often form lines on the head; black-edged dorsal fin, black-tipped anal and pelvic fins; 9–10 dorsal spines. Juveniles are black-and-white striped. Also called kaci.',
    },
    {
      name: 'Lemon sweetlips (Plectorhinchus flavomaculatus)',
      tell: 'Bluish grey with golden-orange stripes that break into spots, and lines of spots on the head; the "kaci / mensiko" of the Lingga catch.',
    },
    { id: 'gerut', name: 'Grunters (gerut)', tell: 'Small mouth, lips not thick, a pit on the chin.' },
  ],
};
export default info;
