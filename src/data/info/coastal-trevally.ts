// Fish-tab facts: coastal-trevally (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, CREEL } from '../info-src';

const info: SpeciesInfo = {
  id: 'coastal-trevally',
  family: 'Carangidae (jacks)',
  names: [
    { name: 'sagai', region: 'Riau' },
    { name: 'kepeng', region: 'Riau' },
    { name: 'kwee', region: 'ID' },
    { name: 'putihan', region: 'ID' },
    { name: 'cermin', region: 'MY' },
    { name: 'cupak', region: 'MY' },
    { name: 'demudok cupak', region: 'MY' },
  ],
  namesNote: 'Riau names from the Lingga catch records; "cupak" and "sagai" cover several small trevallies.',
  typicalKg: [0.2, 0.5],
  typicalCm: [25, 30],
  maxCm: 41,
  maxKg: null,
  maxNote: 'total length; common 30 cm',
  depthM: [1, 60],
  habitat:
    'Deep coastal reefs, rarely inshore; small groups over sand near reefs. Bintan reef catches recorded 133.8 kg of it in 2010.',
  idFeatures:
    'Ovate, strongly compressed body; second-dorsal lobe filamentous in young fish, shorter than the head in adults; 16–20 scutes on the straight lateral line.',
  behaviour: 'Lives in small groups over sand next to reefs.',
  fishing: 'Micro jig and a light bottom bait rig over sand next to reef.',
  handling: 'Small scutes near the tail: handle it with care. Good eating.',
  risks: { scutes: true },
  sources: [FB('Carangoides coeruleopinnatus'), W('Coastal_trevally', 'Coastal trevally'), CREEL],
  sciNote: 'Also listed as Turrum coeruleopinnatum (Commons).',
  lookalikes: [
    { id: 'bigeye-trevally', name: 'Young bigeye trevally', tell: 'Big eye and 27–36 strong dark scutes.' },
    { name: 'Other small trevallies ("cupak / sagai")', tell: 'The local names cover several species; count the scutes (16–20 here).' },
  ],
};
export default info;
