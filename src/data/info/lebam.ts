// Fish-tab facts: lebam (SPECIES.md "CP10 additions"; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, FB, EJS } from '../info-src';

const info: SpeciesInfo = {
  id: 'lebam',
  family: 'Siganidae (rabbitfishes)',
  names: [
    { name: 'lebam', region: 'anglers' },
    { name: 'gelibas', region: 'anglers' },
    { name: 'leban', region: 'MY' },
    { name: 'debam', region: 'MY' },
    { name: 'dengkis jawa', region: 'MY' },
    { name: 'baronang angin', region: 'ID' },
  ],
  typicalKg: [0.2, 0.5],
  maxCm: 53,
  maxKg: null,
  maxNote: 'total length; common 30 cm',
  depthM: [0, 20],
  habitat:
    'Shallow coastal water, brackish lagoons, rocky and coral reefs; rests in mid water at 2–6 m when not feeding. Recorded in the Eastern Johor Strait.',
  idFeatures:
    'Oval, compressed body, grey to bronze above and whitish below; many small white spots on the head and upper body and wavy pale lines on the lower flanks; yellow cheeks and lips; most of the tail blackish.',
  behaviour: 'Small schools of up to about 10; grazes algae on the bottom and floating algae fragments.',
  fishing: 'Light paternoster with a small hook baited with seaweed or moss (lumut), as for dingkis (unconfirmed).',
  handling: 'Venomous dorsal, anal and pelvic spines: a sting is painful but usually not dangerous, so handle it with care. Marketed fresh; high price.',
  risks: { spines: 'venomous' },
  sources: [FB('Siganus javus'), W('Siganus_javus', 'Streaked spinefoot'), EJS],
  lookalikes: [
    { id: 'dingkis', name: 'Dingkis (white-spotted rabbitfish)', tell: 'Pale blue to white spots all over the body and a dark spot behind the gill opening; no wavy lines and no blackish tail.' },
    { id: 'baronang-totol', name: 'Baronang totol (golden rabbitfish)', tell: 'Orange spots and one big bright yellow spot below the rear of the dorsal fin.' },
  ],
};
export default info;
