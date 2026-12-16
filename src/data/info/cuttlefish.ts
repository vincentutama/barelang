// Fish-tab facts: cuttlefish (SPECIES.md; lazy, one chunk per species — CP9e E1).
import type { SpeciesInfo } from '../species-info';
import { W, SLB } from '../info-src';

const info: SpeciesInfo = {
  id: 'cuttlefish',
  family: 'Sepiidae (cuttlefishes)',
  names: [
    { name: 'sotong', region: 'ID' },
    { name: 'sotong-besar', region: 'ID', uncertain: true },
    { name: 'sotong katak', region: 'MY' },
  ],
  namesNote: 'FAO lists "sotong-besar" for the broadclub cuttlefish (Sepia latimanus).',
  typicalKg: [0.3, 1],
  typicalCm: [15, 20],
  maxCm: 43,
  maxKg: 5,
  maxNote: 'mantle length of a pharaoh cuttlefish (female 33 cm); needle cuttlefish to 23 cm, 1.3 kg',
  depthM: [0, 130],
  habitat:
    'Shallow coastal water over sand and seagrass; spawning groups gather in 20 m or less. Pharaoh cuttlefish 0–130 m (usually to 40 m); needle cuttlefish 0–60 m (usually 5–20 m).',
  idFeatures:
    'Broad, oval, flattened body with a narrow fin all round it (the "skirt"); an internal cuttlebone; changes colour fast, from plain white to dark brown or mottled.',
  behaviour: 'A bottom predator of crustaceans, small fish and other cephalopods; a cannibal.',
  fishing:
    'An egi worked slowly near the bottom, or tip-run from a drifting boat over sand or seagrass (egi plus sinker near the bottom). The egi rig comes to the designer in a later update.',
  handling: 'The beak can bite, and it squirts lots of ink: point it away from people and gear. Good eating.',
  risks: {},
  sources: [
    SLB('Sepia pharaonis'),
    SLB('Sepia aculeata'),
    W('Pharaoh_cuttlefish', 'Pharaoh cuttlefish'),
    { label: 'FAO: cephalopods of the world (names)', url: 'https://www.fao.org/3/a0150e/a0150e05.pdf' },
  ],
  sciNote:
    'A family entry (Sepiidae). Large inshore species of the region are the pharaoh cuttlefish (Acanthosepion pharaonis, formerly Sepia pharaonis) and the needle cuttlefish (Sepia aculeata); the local mix is not known.',
  photoSpecies: 'Pharaoh cuttlefish (Acanthosepion pharaonis)',
  lookalikes: [
    { id: 'bigfin-reef-squid', name: 'Bigfin reef squid', tell: 'Soft body (no cuttlebone) with thick oval fins along almost the whole mantle.' },
  ],
};
export default info;
