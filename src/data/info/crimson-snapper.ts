// Fish-tab facts: crimson-snapper (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, FB, EJS, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'crimson-snapper',
  family: 'Lutjanidae (snappers)',
  names: [
    { name: 'bambangan', region: 'ID' },
    { name: 'kakap sawu', region: 'ID' },
    { name: 'kakap tungku', region: 'ID' },
    { name: 'kakap telo', region: 'ID' },
    { name: 'temenggong', region: 'MY' },
    { name: 'merah', region: 'MY' },
    { name: 'merah pucat', region: 'MY' },
  ],
  namesNote: 'Which of these names are used around Batam is unconfirmed.',
  typicalKg: [0.5, 2],
  maxCm: 81.6,
  maxKg: null,
  maxNote: 'fork length; common 45 cm; max age 8 years',
  depthM: [5, 100],
  habitat:
    'Trawling grounds and reefs: shoals, rubble, coral, hard or sandy mud and offshore reefs. Juveniles from about 2.5 cm live in shallow water over mud.',
  idFeatures:
    'Moderately deep body, steeply sloped head and large eye; pinkish-red to silver, sometimes a darker red rear edge on the tail and a light vertical bar behind the head; truncate tail. Scale rows above the lateral line rise obliquely. Juveniles have an oblique dark band from the mouth to the dorsal-fin origin and a black spot on the tail base.',
  behaviour: 'Usually in groups; forages mostly at night, mainly on fish plus some crustaceans and cephalopods.',
  fishing: 'As the Malabar red snapper: bottom bait rig, slow pitch or inchiku near deeper reef and rubble.',
  handling: 'Sharp dorsal spines: handle it with care. Good eating.',
  risks: { spines: 'sharp' },
  sources: [FB('Lutjanus erythropterus'), W('Lutjanus_erythropterus', 'Lutjanus erythropterus'), EJS, TAF(`${RED}/snappers`, 'Snappers')],
  sciNote: 'Has been called Lutjanus malabaricus by many recent authors (FishBase), so the two names are mixed up in catch records.',
  lookalikes: [
    {
      id: 'malabar-red-snapper',
      name: 'Malabar red snapper',
      tell: 'Bigger head and mouth: its upper jaw is about as long as the gap between the last dorsal and last anal fin rays (shorter in the crimson snapper).',
    },
  ],
};
export default info;
