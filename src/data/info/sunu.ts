// Fish-tab facts: sunu (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, RED } from '../info-src';

const info: SpeciesInfo = {
  id: 'sunu',
  family: 'Serranidae (groupers)',
  names: [
    { name: 'kerapu sunu', region: 'ID' },
    { name: 'kerapu sunoh', region: 'MY' },
    { name: 'sunoh merah', region: 'MY' },
    { name: 'kerapu bara', region: 'MY' },
  ],
  typicalKg: [0.5, 2],
  maxCm: 120,
  maxKg: 10.25,
  maxNote: 'total length; weight = Australian spearfishing record (a published 23.6 kg is probably wrong); common 35 cm',
  depthM: [3, 100],
  habitat: 'Coral reefs. The barcheek coral trout (Plectropomus maculatus) is also called sunu.',
  idFeatures:
    'Orange-red to olive-brown body densely covered in small bright blue spots; a blue ring round the eye; slightly notched tail; large mouth.',
  behaviour:
    'Mostly eats reef fish (juveniles eat prawns); an ambush hunter in daylight, mostly at dawn and dusk; can change colour fast; starts female and changes sex at about 42 cm.',
  fishing: 'Slow pitch and micro jig close to coral, or a bottom bait rig with live prawn; lift fast on the strike.',
  handling: 'Sharp spines. Prized eating, but large fish can carry high ciguatoxin levels: keep plate-size fish.',
  risks: { spines: 'sharp', ciguatera: 'large-fish' },
  sources: [W('Leopard_coral_grouper', 'Leopard coral grouper'), TAF(`${RED}/grouper`, 'Grouper')],
};
export default info;
