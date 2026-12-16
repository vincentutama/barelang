// Fish-tab facts: gerong (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, TAF, JACKS } from '../info-src';

const info: SpeciesInfo = {
  id: 'gerong',
  family: 'Carangidae (jacks)',
  names: [
    { name: 'gerong-gerong', region: 'MY' },
    { name: 'gomblang', region: 'MY' },
    { name: 'pidana', region: 'ID', uncertain: true },
    { name: 'kwee', region: 'ID', uncertain: true },
  ],
  typicalKg: [0.5, 3],
  maxCm: 120,
  maxKg: 15,
  habitat: 'Inshore reef and sandy bottom; prefers clear water.',
  idFeatures:
    'Golden-yellow body (silvery-gold in adults) with 7–11 black bars that fade with age; rubbery protrusible lips and no teeth in adults; yellow fins; forked tail.',
  behaviour: 'Sucks crustaceans, molluscs and small fish from sand and reef by day; juveniles ride along with sharks, groupers and jellyfish.',
  fishing: 'Micro jig and small speed jig over sand next to reef; prawn on a bottom bait rig.',
  handling: 'No teeth, but a soft mouth: set the drag lighter. Good eating.',
  risks: {},
  sources: [W('Golden_trevally', 'Golden trevally'), TAF(`${JACKS}/trevally`, 'Trevally')],
};
export default info;
