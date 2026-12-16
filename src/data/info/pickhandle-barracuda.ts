// Fish-tab facts: pickhandle-barracuda (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'pickhandle-barracuda',
  family: 'Sphyraenidae (barracudas)',
  names: [
    { name: 'alu-alu', region: 'ID' },
    { name: 'alu-alu', region: 'MY' },
    { name: 'barakuda', region: 'ID' },
  ],
  namesNote: 'Alu-alu and barakuda are used for any barracuda.',
  typicalKg: [1, 4],
  maxCm: 150,
  maxKg: 11.5,
  maxNote: 'total length; common 120 cm',
  depthM: [20, 200],
  habitat:
    'Current-swept lagoon and seaward reefs, also bays, estuaries and turbid inner lagoons, usually down to 60 m. A common species in the eastern Johor Strait, next to Batam.',
  idFeatures:
    'Long, pike-like silver body with dark bars that cross the lateral line: oblique in the upper half and nearly vertical in the lower half (the "pickhandle"); tail largely yellowish; projecting lower jaw with large fangs; two widely separated dorsal fins.',
  behaviour: 'Active by day and solitary; young fish school. Eats mainly fish, also squid; attracted by flash and shine.',
  fishing: 'Float or free-lined live bait near the surface, or a speed jig; use a wire trace.',
  handling:
    'Fangs: always use wire, and pliers to unhook. Ciguatera reports for this species "need confirmation" (FishBase); it is reported from the great barracuda, so do not eat large barracudas.',
  risks: { teeth: true, ciguatera: 'reported' },
  sources: [W('Pickhandle_barracuda', 'Pickhandle barracuda'), FB('Sphyraena jello'), EJS],
  lookalikes: [
    {
      name: 'Great barracuda (Sphyraena barracuda)',
      tell: 'Bigger (to 2 m); many oblique dark bars on the upper half that do NOT cross the lateral line; black tail with white tips. Ciguatoxic in much of its range.',
    },
    { name: 'Sawtooth barracuda (Sphyraena putnamae)', tell: 'Many chevron-shaped dark marks crossing the lateral line; tail largely blackish.' },
    { name: 'Obtuse barracuda (Sphyraena obtusata)', tell: 'Small (to 55 cm); green above and silvery below, no bars described.' },
  ],
};
export default info;
