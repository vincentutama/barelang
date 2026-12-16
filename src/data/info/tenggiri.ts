// Fish-tab facts: tenggiri (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W } from '../info-src';

const info: SpeciesInfo = {
  id: 'tenggiri',
  family: 'Scombridae (mackerels, tunas)',
  names: [
    { name: 'tenggiri', region: 'ID' },
    { name: 'tenggiri', region: 'MY' },
  ],
  typicalKg: [2, 8],
  maxCm: 200,
  maxKg: 70,
  maxNote: 'about',
  habitat: 'Coastal pelagic; spawns at reef edges; juveniles live inshore and in estuaries.',
  idFeatures:
    'Long torpedo body with a blue-grey back and silver sides crossed by many narrow wavy vertical bars; two dorsal fins, a row of finlets and a lunate tail; razor teeth.',
  behaviour: 'Fast predator of small fish, shrimp and squid that follows the bait schools.',
  fishing: 'Live selar or tamban on a float with a short wire, or a speed jig with wire.',
  season: 'In the nearby Johor waters the season is usually May–August (charter guide; approx.).',
  handling: 'Razor teeth: always use wire, and keep fingers clear of the mouth. Excellent eating.',
  risks: { teeth: true },
  sources: [
    W('Narrow-barred_Spanish_mackerel', 'Narrow-barred Spanish mackerel'),
    { label: 'Epic Fishing: Fishing in Sedili (guide 2024)', url: 'https://epic-fishing.com/blogs/all-about-fishing/fishing-in-sedili-the-epic-fishing-guide-2024' },
  ],
};
export default info;
