// Fish-tab facts: tanda (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'tanda',
  family: 'Lutjanidae (snappers)',
  names: [
    { name: 'ikan tanda', region: 'MY' },
    { name: 'merah tanda', region: 'MY' },
    { name: 'tompel', region: 'ID', uncertain: true },
    { name: 'tembelon', region: 'ID', uncertain: true },
  ],
  typicalKg: [0.3, 1],
  maxCm: 50,
  maxKg: null,
  maxNote: 'total length; common 30 cm',
  depthM: [3, 80],
  habitat: 'Inshore and offshore rocky and coral reefs; juveniles in mangrove estuaries and lower streams.',
  idFeatures:
    'Silvery-pink body with a brownish back; a faint black spot on the lateral line below the front of the soft dorsal fin (the "tanda" = mark); reddish dorsal and tail fins, the other fins yellow. Juveniles have 4 dark stripes.',
  behaviour: 'Feeds on bottom fish and invertebrates; matures at about 28 cm and 4 years and lives about 17 years.',
  fishing: 'Bottom bait rig with prawn or sotong, micro jig or a small slow pitch jig over reef.',
  handling: 'Sharp spines: handle it with care. Good eating.',
  risks: { spines: 'sharp' },
  sources: [W('Lutjanus_russellii', 'Lutjanus russellii'), TAF(`${RED}/snappers`, 'Snappers')],
};
export default info;
