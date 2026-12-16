// Fish-tab facts: gt (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, JACKS } from '../info-src';

const info: SpeciesInfo = {
  id: 'gt',
  family: 'Carangidae (jacks)',
  names: [
    { name: 'bubara (eastern Indonesia)', region: 'ID' },
    { name: 'gerepoh', region: 'ID' },
    { name: 'gerepuh', region: 'MY' },
    { name: 'belukok', region: 'MY' },
  ],
  typicalKg: [2, 10],
  maxCm: 170,
  maxKg: 80,
  habitat: 'Juveniles live in estuaries and turbid bays; adults on seaward reefs, drop-offs and channels.',
  idFeatures:
    'Deep body with a steep, rounded forehead; silver-grey (big males dusky to black); 26–38 strong scutes on the rear lateral line; forked tail.',
  behaviour: 'Apex predator, mostly of fish plus crustaceans and squid; adults are usually alone, juveniles in schools.',
  fishing: 'Inshore Barelang fish are mostly smaller than the typical range. Speed jig and live bait on reef edges and current lines.',
  handling:
    'Very strong: use a heavy drag. Ciguatera has been reported from this species, more likely in large fish, so release big ones. Sharp scutes near the tail: hold it by the tail base with a glove.',
  risks: { scutes: true, ciguatera: 'large-fish' },
  sources: [W('Giant_trevally', 'Giant trevally'), TAF(`${JACKS}/trevally`, 'Trevally')],
};
export default info;
