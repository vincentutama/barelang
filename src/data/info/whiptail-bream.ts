// Fish-tab facts: whiptail-bream (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'whiptail-bream',
  family: 'Nemipteridae (threadfin breams)',
  names: [
    { name: 'anjang-anjang', region: 'MY' },
    { name: 'kerisi', region: 'anglers', uncertain: true },
    { name: 'pasir-pasir', region: 'anglers', uncertain: true },
  ],
  namesNote: 'No reliable Indonesian name was found.',
  typicalKg: [0.05, 0.1],
  maxCm: 18,
  maxKg: null,
  maxNote: 'total length; typical catch about 15 cm',
  depthM: [5, 50],
  habitat: 'Silty bays to muddy offshore bottom near reefs; in small groups, often in open water near reefs.',
  idFeatures:
    'Slender body, light brown back, white belly; a yellow stripe from behind the eye ending in a black spot on the upper tail base; a blue stripe along the dorsal-fin base; forked pinkish tail whose upper lobe ends in a long hair-like filament (the "whip"). Not a whipray: the "whip" is only the tail filament.',
  behaviour: 'Eats small crustaceans; follows bottom feeders such as stingrays to grab what they stir up.',
  fishing: 'Small micro jig or a light paternoster with size 6–8 hooks and prawn bits; a common by-catch while bottom fishing.',
  handling: 'Harmless to handle, and small. Fried whole.',
  risks: {},
  sources: [W('Pentapodus_setosus', 'Pentapodus setosus'), TAF(`${RED}/bream-whiptail`, 'Whiptail bream')],
  lookalikes: [
    {
      name: 'Yellowstripe whiptail (Pentapodus aureofasciatus)',
      tell: 'Similar yellow stripes: check for the black spot on the upper tail base and the tail filament.',
    },
    {
      id: 'kerisi',
      name: 'Kerisi (threadfin bream)',
      tell: 'Pink with thin yellow stripes and a red-yellow blotch at the start of the lateral line.',
    },
  ],
};
export default info;
