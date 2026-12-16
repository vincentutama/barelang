// Fish-tab facts: bigfin-reef-squid (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, SLB, SQUID_SEASON } from '../info-src';

const info: SpeciesInfo = {
  id: 'bigfin-reef-squid',
  family: 'Loliginidae (inshore squids)',
  names: [{ name: 'sotong', region: 'MY', uncertain: true }],
  namesNote: 'No Indonesian name was found. In English also oval squid or tiger squid.',
  typicalKg: [0.3, 1],
  maxCm: 38,
  maxKg: 1.8,
  maxNote: 'mantle length (40.1 cm in SeaLifeBase); adult males 0.4–1.4 kg, females 0.17–1.0 kg',
  depthM: [0, 100],
  habitat: 'Warm coastal water among rocky reefs, seaweed, seagrass and estuaries.',
  idFeatures:
    'Thick oval fins along 83–97 % of the mantle (often mistaken for a cuttlefish); a narrow blue or white line where the fins join the mantle. Probably a complex of several species.',
  behaviour:
    'Mainly active at night in shallow water; by day deeper or near driftwood, reefs, rocks or seagrass. Often alone; a voracious hunter of molluscs, fish and prawns, and a cannibal.',
  fishing:
    'The classic eging target: cast an egi (2.5–3.5) from rocks, jetties and seagrass edges at dusk and at night, or tip-run from a drifting boat. Also caught by set nets, spears and jigs. The egi rig comes to the designer in a later update.',
  handling: 'The beak can bite, and it squirts ink: point it away from people and gear. Excellent eating.',
  season: 'Regional, approx. (not Batam data): Bangka peaks Nov–Dec; Karimata Strait Sep–Dec.',
  risks: {},
  sources: [SLB('Sepioteuthis lessoniana'), W('Bigfin_reef_squid', 'Bigfin reef squid'), ...SQUID_SEASON],
  lookalikes: [
    { id: 'cuttlefish', name: 'Cuttlefish', tell: 'Hard cuttlebone, a narrow skirt fin and a wide, flat body.' },
    { id: 'pencil-squid', name: 'Pencil squid', tell: 'Short fins at the rear only.' },
  ],
};
export default info;
