// Fish-tab facts: todak (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'todak',
  family: 'Belonidae (needlefishes)',
  names: [
    { name: 'todak', region: 'anglers' },
    { name: 'todak buaya', region: 'MY' },
    { name: 'caroang', region: 'ID' },
  ],
  typicalKg: [0.5, 2],
  maxCm: 150,
  maxKg: 6.4,
  maxNote: 'total length; common 90 cm (standard length)',
  depthM: [0, 13],
  habitat: 'Near the surface over lagoons and seaward reefs, alone or in small groups. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Very long, round body; extremely long, stout jaws like a beak, with very sharp teeth; dorsal and anal fins far back; deeply notched tail with the lower lobe longer; a black keel on the side of the tail base; dark bluish-green back and silver sides. Juveniles up to about 20 cm have a high black lobe at the back of the dorsal fin.',
  behaviour: 'Eats fish. Leaps out of the water when alarmed, and is drawn to lights at night.',
  fishing:
    'A game fish: live bait under a float near the surface, or casting and trolling surface lures; at night it comes to lights. The IGFA record took a live pilchard.',
  handling:
    'Dangerous: a leaping houndfish can stab with its beak, and snorkellers and a kayaker have been badly hurt. Mind the beak and teeth when landing it. Good eating, but the flesh is greenish.',
  risks: { teeth: true },
  sources: [FB('Tylosurus crocodilus'), W('Houndfish', 'Houndfish'), EJS],
};
export default info;
