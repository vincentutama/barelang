// Fish-tab facts: talang (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W } from '../info-src';

const info: SpeciesInfo = {
  id: 'talang',
  family: 'Carangidae (jacks)',
  names: [
    { name: 'talang', region: 'ID' },
    { name: 'talang-talang', region: 'ID' },
    { name: 'talang', region: 'MY' },
    { name: 'talang-talang', region: 'MY' },
  ],
  typicalKg: [1, 5],
  maxCm: 120,
  maxKg: 16,
  maxNote: 'total length; common 90 cm',
  habitat: 'Coastal water near reefs and offshore islands, sometimes estuaries; in small schools.',
  idFeatures:
    'Long, compressed silver body with a blue-grey back; a row of 5–6 large dark oval blotches along the lateral line; large mouth with rows of sharp teeth; strongly forked tail; the rear of the dorsal and anal fins is reduced to spines. Leathery skin.',
  behaviour: 'Fast predator of fish and squid; juveniles scrape scales off other fish.',
  fishing: 'Speed jig where the sonar marks bait; live selar under a float; micro jig for school fish.',
  handling: 'Sharp teeth. Anglers report painful dorsal spines (unconfirmed): handle it with a towel. Fair eating (bleed it).',
  risks: { teeth: true },
  sources: [W('Talang_queenfish', 'Talang queenfish')],
};
export default info;
