// Fish-tab facts: yellowspotted-trevally (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, FB, CREEL, JACKS } from '../info-src';

const info: SpeciesInfo = {
  id: 'yellowspotted-trevally',
  family: 'Carangidae (jacks)',
  names: [
    { name: 'kwee macan', region: 'ID' },
    { name: 'rentek', region: 'Riau' },
    { name: 'bulat', region: 'Riau' },
    { name: 'manyuk patik', region: 'Riau' },
    { name: 'demudok bintik kuning', region: 'MY' },
    { name: 'sagai', region: 'MY' },
    { name: 'cermin', region: 'MY' },
    { name: 'cupak', region: 'MY' },
  ],
  namesNote: 'Riau names from the Lingga (rentek, bulat) and Natuna (manyuk patik) catch records; locally all are "kuwe".',
  typicalKg: [2, 8],
  maxCm: 120,
  maxKg: 18,
  maxNote: 'fork length; common 90 cm',
  depthM: [0, 100],
  habitat: 'Rocky and coral reef areas, also offshore banks; alone or in small to large schools. A main reef catch at Lingga and Natuna.',
  idFeatures:
    'Body more elongate and almost cylindrical with age; head profile steeper with age; second-dorsal lobe shorter than the head; only 15–21 small scutes on the straight lateral line. The yellow spots of the name are not always visible.',
  behaviour: 'Alone or in small to large schools; eats small invertebrates and fishes.',
  fishing: 'Speed jig and slow pitch over reef edges and banks; live bait.',
  handling: 'A strong fish; sharp scutes near the tail. Good eating.',
  risks: { scutes: true },
  sources: [FB('Carangoides fulvoguttatus'), W('Yellowspotted_trevally', 'Yellowspotted trevally'), CREEL, TAF(`${JACKS}/trevally`, 'Trevally')],
  sciNote: 'Also listed as Turrum fulvoguttatum (WoRMS, Commons).',
  lookalikes: [
    { id: 'bigeye-trevally', name: 'Bigeye trevally', tell: '27–36 strong dark scutes and a big eye.' },
    { id: 'gt', name: 'Giant trevally (GT)', tell: 'Steep, rounded forehead; 26–38 strong scutes.' },
  ],
};
export default info;
