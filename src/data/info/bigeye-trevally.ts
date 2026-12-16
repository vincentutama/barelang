// Fish-tab facts: bigeye-trevally (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, FB, EJS, JACKS } from '../info-src';

const info: SpeciesInfo = {
  id: 'bigeye-trevally',
  family: 'Carangidae (jacks)',
  names: [
    { name: 'kuwe (any Caranx)', region: 'ID' },
    { name: 'kuwe tengkek', region: 'ID' },
    { name: 'cupak', region: 'MY' },
    { name: 'belukok putih', region: 'MY' },
  ],
  typicalKg: [0.5, 3],
  maxCm: 120,
  maxKg: 18,
  maxNote: 'max age 11 years',
  depthM: [0, 146],
  habitat: 'Inshore reefs and offshore islands; juveniles in estuaries, bays and lagoons. Recorded in the eastern Johor Strait, next to Batam.',
  idFeatures:
    'Silver body with a large eye; dark second dorsal fin with a white tip; a small dark spot on the top edge of the gill cover; 27–36 strong scutes on the rear lateral line; forked tail.',
  behaviour:
    'Schools over reefs by day (sometimes more than 1500 fish) and spreads out alone to hunt small fish at night.',
  fishing: 'Speed jig and micro jig through the marks on reef edges; live bait at dawn and dusk.',
  handling:
    'Sharp scutes near the tail: hold it by the tail base with a glove. Good eating, but FishBase lists reports of ciguatera poisoning.',
  risks: { scutes: true, ciguatera: 'reported' },
  sources: [W('Bigeye_trevally', 'Bigeye trevally'), FB('Caranx sexfasciatus'), EJS, TAF(`${JACKS}/trevally`, 'Trevally')],
  lookalikes: [
    { id: 'gt', name: 'Giant trevally (GT)', tell: 'Steep, rounded forehead and a much bigger fish.' },
    {
      name: 'Bluefin trevally (Caranx melampygus)',
      tell: 'Bluish fins; 27–42 scutes. Recorded in the Lingga catch.',
    },
    {
      id: 'yellowspotted-trevally',
      name: 'Yellowspotted trevally',
      tell: 'Only 15–21 small scutes on the straight lateral line, and yellow spots on the side.',
    },
  ],
};
export default info;
