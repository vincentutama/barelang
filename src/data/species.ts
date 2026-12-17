import type { RigKind, Species, SpeciesGroup } from '../types';

// Spec §4.6 + CP7 (.agent/SPECIES.md table A) + CP9b (SPECIES.md "CP9 additions", PLAN-SPECIES binding steps) + CP10
// (SPECIES.md "CP10 additions"). Array slots of the first 12 are frozen; CP9b renamed 5 ids in place (old ids resolve via
// species-aliases.ts, never stored). zones / needsWire / rigs / colours of the old rows are unchanged. colours: spec §9,
// best first. Drawing params live in species-art.ts (CP10: lazy, render chunk; keeps the entry ≤ 45 kB gz). Facts (names,
// sizes, biology) live in species-info.ts, which only the Fish tab loads. The 9 know-and-release rays/sharks live in
// species-release.ts (Fish tab only, never a designer target).

const REEF_C = ['glow', 'orange-gold', 'pink'];
const PEL_C = ['silver-blue', 'pink-silver', 'silver'];
const SMALL_C = ['gold', 'glow', 'pink'];

type Row = Omit<Species, 'local' | 'fish' | 'art' | 'kind' | 'target'> & Partial<Pick<Species, 'kind' | 'target'>>;
const row = (r: Row): Species => ({
  kind: 'fish',
  target: true,
  ...r,
  local: r.english,
});
const rigs = (...k: RigKind[]): RigKind[] => k;

export const SPECIES: readonly Species[] = [
  row({ id: 'orange-spotted-grouper', name: 'Kerapu', english: 'Orange-spotted grouper', sci: 'Epinephelus coioides', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch', 'microJig', 'inchiku'), colours: REEF_C }),
  row({ id: 'malabar-red-snapper', name: 'Kakap merah', english: 'Malabar red snapper', sci: 'Lutjanus malabaricus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch', 'inchiku'), colours: REEF_C }),
  row({ id: 'jenahak', name: 'Jenahak', english: "Golden snapper (John's snapper)", sci: 'Lutjanus johnii', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch'), colours: REEF_C }),
  row({ id: 'gerut', name: 'Gerut-gerut', english: 'Javelin grunter', sci: 'Pomadasys kaakan', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'inchiku'), colours: REEF_C }),
  row({ id: 'kaci', name: 'Kaci', english: 'Black sweetlips (harry hotlips)', sci: 'Plectorhinchus gibbosus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: REEF_C }),
  row({ id: 'talang', name: 'Talang-talang', english: 'Talang queenfish', sci: 'Scomberoides commersonnianus', group: 'pelagic', size: 'medium', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'float', 'microJig'), colours: PEL_C }),
  row({ id: 'tenggiri', name: 'Tenggiri', english: 'Narrow-barred Spanish mackerel', sci: 'Scomberomorus commerson', group: 'pelagic', size: 'large', zone: 'mid', needsWire: true, rigs: rigs('float', 'speedJig'), colours: PEL_C }),
  row({ id: 'gt', name: 'GT / bubara', english: 'Giant trevally', sci: 'Caranx ignobilis', group: 'pelagic', size: 'large', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'float'), colours: PEL_C }),
  row({ id: 'pickhandle-barracuda', name: 'Alu-alu', english: 'Pickhandle barracuda', sci: 'Sphyraena jello', group: 'pelagic', size: 'medium', zone: 'surface', needsWire: true, rigs: rigs('float', 'speedJig'), colours: PEL_C }),
  row({ id: 'cobia', name: 'Cobia', english: 'Cobia', sci: 'Rachycentron canadum', group: 'pelagic', size: 'large', zone: 'mid', needsWire: false, rigs: rigs('float', 'paternoster'), colours: PEL_C }),
  row({ id: 'kerisi', name: 'Kerisi', english: 'Japanese threadfin bream', sci: 'Nemipterus japonicus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: SMALL_C }),
  row({ id: 'selar', name: 'Selar', english: 'Yellowstripe scad', sci: 'Selaroides leptolepis', group: 'small', size: 'small', zone: 'mid', needsWire: false, rigs: rigs('microJig'), colours: SMALL_C }),
  // ---- CP7 additions (SPECIES.md table A rows 13–25) ----
  row({ id: 'whiptail-bream', name: 'Whiptail', english: 'Butterfly whiptail', sci: 'Pentapodus setosus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: SMALL_C }),
  row({ id: 'kunyit', name: 'Kunyit-kunyit', english: 'Bigeye snapper', sci: 'Lutjanus lutjanus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: SMALL_C }),
  row({ id: 'tanda', name: 'Tanda-tanda', english: "Russell's snapper", sci: 'Lutjanus russellii', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'microJig', 'slowPitch'), colours: REEF_C }),
  row({ id: 'kakap-bakau', name: 'Kakap bakau', english: 'Mangrove jack (mangrove red snapper)', sci: 'Lutjanus argentimaculatus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'float', 'microJig'), colours: REEF_C }),
  row({ id: 'sunu', name: 'Kerapu sunu', english: 'Leopard coral grouper (coral trout)', sci: 'Plectropomus leopardus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('slowPitch', 'microJig', 'paternoster', 'inchiku'), colours: REEF_C }),
  row({ id: 'lencam', name: 'Lencam', english: 'Pink ear emperor', sci: 'Lethrinus lentjan', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'inchiku', 'microJig'), colours: REEF_C }),
  row({ id: 'pasir', name: 'Pasir-pasir', english: 'Whitecheek monocle bream', sci: 'Scolopsis vosmeri', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'microJig'), colours: SMALL_C }),
  row({ id: 'dingkis', name: 'Dingkis', english: 'White-spotted rabbitfish', sci: 'Siganus canaliculatus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C }),
  row({ id: 'kembung', name: 'Kembung', english: 'Indian mackerel', sci: 'Rastrelliger kanagurta', group: 'small', size: 'small', zone: 'mid', needsWire: false, rigs: rigs('microJig'), colours: ['silver', 'gold', 'pink-silver'] }),
  row({ id: 'bulus', name: 'Bulus-bulus', english: 'Silver sillago (northern whiting)', sci: 'Sillago sihama', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C }),
  row({ id: 'siakap', name: 'Siakap', english: 'Barramundi (Asian sea bass)', sci: 'Lates calcarifer', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('float', 'paternoster'), colours: ['silver', 'gold', 'glow'] }),
  row({ id: 'gerong', name: 'Gerong-gerong', english: 'Golden trevally', sci: 'Gnathanodon speciosus', group: 'pelagic', size: 'medium', zone: 'mid', needsWire: false, rigs: rigs('microJig', 'speedJig', 'paternoster'), colours: PEL_C }),
  row({ id: 'bigeye-trevally', name: 'Kuwe', english: 'Bigeye trevally', sci: 'Caranx sexfasciatus', group: 'pelagic', size: 'medium', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'microJig', 'float'), colours: PEL_C }),
  // ---- CP9b additions (SPECIES.md CP9-B / CP9-C; ids final) ----
  row({ id: 'crimson-snapper', name: 'Kakap merah (crimson)', nameVaries: true, english: 'Crimson snapper', sci: 'Lutjanus erythropterus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch', 'inchiku'), colours: REEF_C }),
  row({ id: 'yellowspotted-trevally', name: 'Kuwe macan', nameVaries: true, english: 'Yellowspotted trevally', sci: 'Carangoides fulvoguttatus', group: 'pelagic', size: 'large', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'slowPitch', 'float'), colours: PEL_C }),
  row({ id: 'coastal-trevally', name: 'Sagai', nameVaries: true, english: 'Coastal trevally', sci: 'Carangoides coeruleopinnatus', group: 'pelagic', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: PEL_C }),
  // ---- CP10 additions (SPECIES.md "CP10 additions": the user's Barelang glossary, line-caught species; ids final) ----
  row({ id: 'kurau', name: 'Kurau', english: 'Fourfinger threadfin', sci: 'Eleutheronema tetradactylum', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'float', 'microJig'), colours: ['silver', 'gold', 'glow'] }),
  row({ id: 'todak', name: 'Todak', english: 'Hound needlefish (houndfish)', sci: 'Tylosurus crocodilus', group: 'pelagic', size: 'medium', zone: 'surface', needsWire: false, rigs: rigs('float'), colours: PEL_C }),
  row({ id: 'biji-nangka', name: 'Biji nangka', english: 'Sulphur goatfish', sci: 'Upeneus sulphureus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'microJig'), colours: SMALL_C }),
  row({ id: 'kapasan', name: 'Kapasan', english: 'Whipfin silver-biddy', sci: 'Gerres filamentosus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C }),
  row({ id: 'buna', name: 'Buna', english: 'Humpback batfish', sci: 'Platax batavianus', group: 'reef', size: 'medium', zone: 'mid', needsWire: false, rigs: rigs('paternoster'), colours: REEF_C }),
  row({ id: 'lebam', name: 'Lebam', english: 'Streaked spinefoot (Java rabbitfish)', sci: 'Siganus javus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C }),
  row({ id: 'mentimun', name: 'Mentimun', nameVaries: true, english: 'One-spot snapper', sci: 'Lutjanus monostigma', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'microJig', 'slowPitch'), colours: REEF_C }),
  row({ id: 'mentimah', name: 'Mentimah', nameVaries: true, english: 'Razorbelly scad', sci: 'Alepes kleinii', group: 'small', size: 'small', zone: 'mid', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: SMALL_C }),
  row({ id: 'mengkerong', name: 'Mengkerong', english: 'Fourlined terapon', sci: 'Pelates quadrilineatus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'microJig'), colours: SMALL_C }),
  row({ id: 'kerosok', name: 'Kerosok', english: 'Fan-bellied leatherjacket', sci: 'Monacanthus chinensis', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C }),
  row({ id: 'ketarap', name: 'Ketarap', english: 'Blue-barred parrotfish', sci: 'Scarus ghobban', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: REEF_C }),
  row({ id: 'kitang', name: 'Kitang', english: 'Spotted scat', sci: 'Scatophagus argus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'float'), colours: SMALL_C }),
  row({ id: 'baronang-totol', name: 'Baronang totol', english: 'Golden rabbitfish (orange-spotted spinefoot)', sci: 'Siganus guttatus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C }),
  // Cephalopods: egi rig only. TODO(CP9d): target: true + rigs ['egi'] once the egi rig exists; CP9c drawings: `art` (src/fish/render-ceph.ts).
  row({ id: 'pencil-squid', name: 'Cumi-cumi', english: 'Pencil squid', sci: 'Uroteuthis spp.', sciGroup: true, kind: 'cephalopod', target: true, group: 'squid', size: 'small', zone: 'mid', needsWire: false, rigs: ['egi'], colours: [] }),
  row({ id: 'bigfin-reef-squid', name: 'Sotong', nameVaries: true, english: 'Bigfin reef squid', sci: 'Sepioteuthis lessoniana', kind: 'cephalopod', target: true, group: 'squid', size: 'medium', zone: 'mid', needsWire: false, rigs: ['egi'], colours: [] }),
  row({ id: 'cuttlefish', name: 'Sotong', english: 'Cuttlefish', sci: 'Sepiidae', sciGroup: true, kind: 'cephalopod', target: true, group: 'squid', size: 'medium', zone: 'bottom', needsWire: false, rigs: ['egi'], colours: [] }),
];

/** Designer targets (picker, advice, presets, share). Release species and rig-less entries are never in it. */
export const TARGET_IDS: readonly string[] = SPECIES.filter((s) => s.target).map((s) => s.id);

/** Fish-tab order + group labels. The `rays` ids live in species-release.ts (lazy, Fish tab only). */
export const SPECIES_GROUPS: readonly { id: SpeciesGroup; label: string; ids: readonly string[] }[] = [
  { id: 'reef', label: 'Reef & bottom', ids: ['orange-spotted-grouper', 'sunu', 'malabar-red-snapper', 'crimson-snapper', 'jenahak', 'kakap-bakau', 'tanda', 'mentimun', 'gerut', 'kaci', 'lencam', 'siakap', 'kurau', 'buna', 'ketarap'] },
  { id: 'small', label: 'Small fish', ids: ['kerisi', 'whiptail-bream', 'pasir', 'kunyit', 'biji-nangka', 'selar', 'mentimah', 'kembung', 'dingkis', 'baronang-totol', 'lebam', 'bulus', 'kapasan', 'mengkerong', 'kerosok', 'kitang'] },
  { id: 'pelagic', label: 'Pelagic & trevally', ids: ['talang', 'tenggiri', 'gt', 'gerong', 'bigeye-trevally', 'yellowspotted-trevally', 'coastal-trevally', 'pickhandle-barracuda', 'todak', 'cobia'] },
  { id: 'squid', label: 'Squid & cuttlefish', ids: ['pencil-squid', 'bigfin-reef-squid', 'cuttlefish'] },
  { id: 'rays', label: 'Rays & sharks', ids: ['bluespotted-ribbontail-ray', 'bluespotted-maskray', 'whitespotted-whipray', 'broad-cowtail-ray', 'reticulate-whipray', 'ocellated-eagle-ray', 'giant-guitarfish', 'bottlenose-wedgefish', 'blacktip-reef-shark'] },
];

/** The designer's picker rows: SPECIES_GROUPS cut to TARGET_IDS (empty groups dropped). */
export const PICKER_GROUPS: readonly { id: SpeciesGroup; label: string; ids: readonly string[] }[] = SPECIES_GROUPS.map((g) => ({
  ...g,
  ids: g.ids.filter((id) => TARGET_IDS.includes(id)),
})).filter((g) => g.ids.length > 0);

const NAME_COUNT = new Map<string, number>();
for (const s of SPECIES) NAME_COUNT.set(s.name, (NAME_COUNT.get(s.name) ?? 0) + 1);

/** The label everywhere a species is named: `name`, or "{english} · {name}" when two entries share the name
 *  (the two "Sotong"; English first, user decision CP9a). Release names are all unique (species-data test). */
export function displayName(sp: Pick<Species, 'name' | 'english'>): string {
  return (NAME_COUNT.get(sp.name) ?? 0) > 1 ? `${sp.english} · ${sp.name}` : sp.name;
}

export function speciesById(id: string): Species | undefined {
  return SPECIES.find((s) => s.id === id);
}
