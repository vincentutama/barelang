// Fish-tab facts: malabar-red-snapper (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, FB, EJS, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'malabar-red-snapper',
  family: 'Lutjanidae (snappers)',
  names: [
    { name: 'kakap merah', region: 'ID' },
    { name: 'bambangan', region: 'ID' },
    { name: 'ikan merah', region: 'MY' },
    { name: 'merah tanda hitam', region: 'MY' },
  ],
  typicalKg: [1, 4],
  maxCm: 100,
  maxKg: 7.9,
  maxNote: 'total length; max age 48 years',
  depthM: [12, 100],
  habitat:
    'Coastal and offshore reefs, often near sponges and sea fans or on hard muddy bottom. Juveniles live inshore in shallow water; adults go deeper. Recorded in the eastern Johor Strait, next to Batam.',
  idFeatures:
    'Deep red to reddish-orange body with a paler belly and red fins; steep forehead with a slightly concave snout; large head and mouth; truncate tail. Juveniles have a dark band from the upper jaw to the dorsal fin and a dark saddle on the tail base. The crimson snapper (Lutjanus erythropterus) is also sold as kakap merah / bambangan.',
  behaviour:
    'Hunts mainly at night, mostly fish plus crustaceans and squid; often in mixed groups with other snappers (in Australia often with the crimson snapper).',
  fishing: 'Bottom bait rig, or inchiku / slow pitch near deep reef edges, at dawn and dusk.',
  handling: 'Sharp dorsal spines. A prized eating fish.',
  risks: { spines: 'sharp' },
  sources: [W('Lutjanus_malabaricus', 'Lutjanus malabaricus'), FB('Lutjanus malabaricus'), EJS, TAF(`${RED}/snappers`, 'Snappers')],
  lookalikes: [
    {
      id: 'crimson-snapper',
      name: 'Crimson snapper',
      tell: 'Malabar has the bigger head and mouth: its upper jaw is about as long as the gap between the last dorsal and last anal fin rays (shorter in the crimson snapper).',
    },
    {
      name: 'Emperor red snapper (Lutjanus sebae)',
      tell: 'Steep head; young fish have three dark red bands (through the eye, mid-dorsal to pelvic fin, and to the tail base); big adults are plain red.',
    },
    {
      id: 'kakap-bakau',
      name: 'Mangrove jack',
      tell: 'Copper-bronze to dark reddish-brown, with prominent canine fangs; lives around mangroves and structure.',
    },
  ],
};
export default info;
