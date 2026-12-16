// Fish-tab facts: pasir (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'pasir',
  family: 'Nemipteridae (threadfin breams)',
  names: [
    { name: 'pasir-pasir', region: 'MY' },
    { name: 'ikan pasir', region: 'MY' },
    { name: 'mempasir', region: 'MY' },
    { name: 'kerisi pasir', region: 'MY' },
    { name: 'coklatan pipi putih', region: 'ID', uncertain: true },
  ],
  typicalKg: [0.1, 0.25],
  maxCm: 25,
  maxKg: null,
  maxNote: 'total length; typical catch about 15 cm',
  depthM: [0, 25],
  habitat: 'Inshore near reefs on sand or mud, and in weedy turbid areas.',
  idFeatures:
    'Deep reddish-brown body; a broad white bar from the crown over the gill cover; whitish tail base; a white band below the lateral line; a forward-pointing spine under the eye.',
  behaviour: 'Bottom feeder on small invertebrates; usually alone, but schools in deeper water.',
  fishing: 'Light paternoster with small hooks and prawn; micro jig; a common reef-edge by-catch.',
  handling: 'There is a spine under the eye: mind your fingers. Fried whole.',
  risks: { spines: 'sharp' },
  sources: [W('Scolopsis_vosmeri', 'Scolopsis vosmeri'), TAF(`${RED}/bream`, 'Bream')],
};
export default info;
