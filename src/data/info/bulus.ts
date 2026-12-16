// Fish-tab facts: bulus (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'bulus',
  family: 'Sillaginidae (whitings)',
  names: [
    { name: 'bulus-bulus', region: 'MY' },
    { name: 'bebulus', region: 'MY' },
    { name: 'puntung damar', region: 'MY' },
    { name: 'ikan pasir', region: 'ID', uncertain: true },
    { name: 'rejung', region: 'ID', uncertain: true },
  ],
  typicalKg: [0.05, 0.15],
  typicalCm: [20, 25],
  maxCm: 31,
  maxKg: null,
  depthM: [0, 60],
  habitat: 'Beaches, sandbars, bays, mangrove creeks, tidal flats and estuaries; mostly shallower than 20 m (to 60 m).',
  idFeatures:
    'Slender body with a pointed snout, sandy-silver back and a silver stripe along the side; two dorsal fins; no dark blotch at the pectoral base.',
  behaviour: 'Feeds on worms, small prawns and copepods on sand; buries itself in sand when threatened.',
  fishing: 'Light paternoster with a small hook and worm or prawn over sand flats on a rising tide; a shore and shallow-boat fish.',
  handling: 'Harmless to handle. Sweet eating, fried.',
  risks: {},
  sources: [W('Sillago_sihama', 'Sillago sihama'), TAF(`${RED}/whiting`, 'Whiting')],
};
export default info;
