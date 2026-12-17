// Fish-tab facts: mentimun (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB } from '../info-src';

const info: SpeciesInfo = {
  id: 'mentimun',
  family: 'Lutjanidae (snappers)',
  names: [
    { name: 'mentimun', region: 'anglers', uncertain: true },
    { name: 'mentimun tande hitam', region: 'anglers', uncertain: true },
    { name: 'kelalah', region: 'ID' },
    { name: 'jenahak bercarik', region: 'MY' },
  ],
  namesNote: 'Mentimun is from a Barelang anglers’ list; FishBase does not list it. FishBase also gives tanda-tanda, the app’s name for Russell’s snapper.',
  typicalKg: [0.5, 2],
  maxCm: 60,
  maxKg: null,
  maxNote: 'total length; common 50 cm; max age 13 years',
  depthM: [1, 60],
  habitat: 'Coral reef areas, usually close to shelter such as caves, large coral heads and wrecks; marine and brackish water.',
  idFeatures:
    'Whitish to pinkish with dusky scale edges, grey-brown on the upper back and head; yellowish fins; a black spot below the front of the soft dorsal fin (round in juveniles, smaller and oval in adults, sometimes faint or absent); truncate to slightly forked tail.',
  behaviour: 'Feeds at night, mainly on fish and bottom crustaceans (mostly crabs). Usually alone, sometimes in small groups.',
  fishing:
    'As the other reef snappers: bottom bait rig, micro jig or slow pitch close to caves, coral heads and wrecks. Commercial fishers use handlines, traps and gillnets.',
  handling: 'Ciguatera has been reported: the flesh is sometimes toxic, commonly so in Tuvalu (FishBase). Sold fresh; high price.',
  risks: { ciguatera: 'reported' },
  sources: [FB('Lutjanus monostigma'), W('Lutjanus_monostigma', 'Lutjanus monostigma')],
  lookalikes: [
    {
      id: 'tanda',
      name: 'Tanda-tanda (Russell’s snapper)',
      tell: 'Its black spot sits on the lateral line, and its dorsal and tail fins are reddish; the one-spot snapper has yellowish fins.',
    },
  ],
};
export default info;
