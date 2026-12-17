// Fish-tab list index (CP9e E1): what the cards and the search need from the facts — other names, IUCN status for the
// badge, typical catch — so the list loads none of the per-species info modules (data/info/*.ts) or the release chunk.
// Derived from SPECIES_INFO + RELEASE_INFO; tests/glossary.test.ts checks every entry against them.
import type { Status } from './species-info';

export interface IndexEntry {
  /** other names (search) */
  names: readonly string[];
  /** IUCN category, when the facts have a status (badge) */
  iucn?: Status['iucn'];
  /** typical catch, kg (targets) */
  typ?: readonly [number, number];
}

/** Glossary order. */
export const SPECIES_INDEX: Readonly<Record<string, IndexEntry>> = {
  'orange-spotted-grouper': {names: ['kerapu lumpur', 'kerapu balong', 'kerapu bintik jingga', 'kerapu pinang'], typ: [0.5, 3]},
  sunu: {names: ['kerapu sunu', 'kerapu sunoh', 'sunoh merah', 'kerapu bara'], typ: [0.5, 2]},
  'malabar-red-snapper': {names: ['kakap merah', 'bambangan', 'ikan merah', 'merah tanda hitam'], typ: [1, 4]},
  'crimson-snapper': {names: ['bambangan', 'kakap sawu', 'kakap tungku', 'kakap telo', 'temenggong', 'merah', 'merah pucat'], typ: [0.5, 2]},
  jenahak: {names: ['jenahak', 'ungar', 'jenahak tanda', 'jenaha', 'kakap unggar', 'tambangan'], typ: [1, 3]},
  'kakap-bakau': {names: ['kakap bakau', 'kakap merah bakau', 'kakap merah', 'merah bakau', 'jenahak temerah', 'siakap merah'], typ: [1, 4]},
  tanda: {names: ['ikan tanda', 'merah tanda', 'tompel', 'tembelon'], typ: [0.3, 1]},
  mentimun: {names: ['mentimun', 'mentimun tande hitam', 'kelalah', 'jenahak bercarik'], typ: [0.5, 2]},
  gerut: {names: ['gerut', 'gerut-gerut', 'gegerut', 'gerot-gerot'], typ: [0.5, 2]},
  kaci: {names: ['kaci', 'tebal bibir', 'kakap batu'], typ: [1, 3]},
  lencam: {names: ['lencam', 'ketambak', 'landuk', 'pelandok', 'mempinang'], typ: [0.3, 1]},
  siakap: {names: ['siakap', 'kakap putih'], typ: [1, 5]},
  kurau: {names: ['kurau', 'senangin', 'senangin rambu empat', 'kurau janggut'], typ: [1, 4]},
  buna: {names: ['buna', 'domol', 'buna zebra', 'tudung periuk'], typ: [0.5, 2]},
  ketarap: {names: ['ketarap', 'tokak', 'mencok', 'bayan', 'bayan belang biru', 'kakatua biru'], typ: [0.3, 1]},
  kerisi: {names: ['kerisi', 'gurisi', 'kurisi'], typ: [0.1, 0.3]},
  'whiptail-bream': {names: ['anjang-anjang', 'kerisi', 'pasir-pasir'], typ: [0.05, 0.1]},
  pasir: {names: ['pasir-pasir', 'ikan pasir', 'mempasir', 'kerisi pasir', 'coklatan pipi putih'], typ: [0.1, 0.25]},
  kunyit: {names: ['kunyit', 'kunyit-kunyit', 'remong', 'kuning-kuning', 'jambian', 'kamerak', 'kembang waru'], typ: [0.1, 0.3]},
  'biji-nangka': {names: ['biji nangka', 'kuniran', 'butir nangka'], typ: [0.05, 0.15]},
  selar: {names: ['selar kuning', 'selar'], typ: [0.05, 0.1]},
  mentimah: {names: ['mentimah', 'palete', 'pelata perut nipis', 'selar batang'], typ: [0.03, 0.08]},
  kembung: {names: ['kembung', 'temenung', 'rumahan'], typ: [0.1, 0.2]},
  dingkis: {names: ['dingkis', 'baronang (any Siganus)'], typ: [0.1, 0.3]},
  'baronang-totol': {names: ['baronang totol', 'dengkis tompok oren', 'debam', 'dingkis'], typ: [0.2, 0.5]},
  lebam: {names: ['lebam', 'gelibas', 'leban', 'debam', 'dengkis jawa', 'baronang angin'], typ: [0.2, 0.5]},
  bulus: {names: ['bulus-bulus', 'bebulus', 'puntung damar', 'ikan pasir', 'rejung'], typ: [0.05, 0.15]},
  kapasan: {names: ['kapasan', 'kapas', 'kapas filamen', 'kekapas', 'kalam putih'], typ: [0.1, 0.3]},
  mengkerong: {names: ['mengkerong', 'kerong-kerong', 'kerong empat jalur', 'anak rajabau'], typ: [0.03, 0.1]},
  kerosok: {names: ['kerosok', 'mengkosok', 'kerosok padi', 'barat-barat kipas'], typ: [0.1, 0.3]},
  kitang: {names: ['kitang', 'ketang', 'kertang'], typ: [0.1, 0.4]},
  talang: {names: ['talang', 'talang-talang'], typ: [1, 5]},
  tenggiri: {names: ['tenggiri'], typ: [2, 8]},
  gt: {names: ['bubara (eastern Indonesia)', 'gerepoh', 'gerepuh', 'belukok'], typ: [2, 10]},
  gerong: {names: ['gerong-gerong', 'gomblang', 'pidana', 'kwee'], typ: [0.5, 3]},
  'bigeye-trevally': {names: ['kuwe (any Caranx)', 'kuwe tengkek', 'cupak', 'belukok putih'], typ: [0.5, 3]},
  'yellowspotted-trevally': {names: ['kwee macan', 'rentek', 'bulat', 'manyuk patik', 'demudok bintik kuning', 'sagai', 'cermin', 'cupak'], typ: [2, 8]},
  'coastal-trevally': {names: ['sagai', 'kepeng', 'kwee', 'putihan', 'cermin', 'cupak', 'demudok cupak'], typ: [0.2, 0.5]},
  'pickhandle-barracuda': {names: ['alu-alu', 'barakuda'], typ: [1, 4]},
  todak: {names: ['todak', 'todak buaya', 'caroang'], typ: [0.5, 2]},
  cobia: {names: ['gabus laut', 'kobia', 'aruan tasik'], typ: [3, 15]},
  'pencil-squid': {names: ['cumi-cumi', 'sotong'], typ: [0.05, 0.2]},
  'bigfin-reef-squid': {names: ['sotong'], typ: [0.3, 1]},
  cuttlefish: {names: ['sotong', 'sotong-besar', 'sotong katak'], typ: [0.3, 1]},
  'bluespotted-ribbontail-ray': {names: ['pari totol', 'pari kembang', 'ikan pari karang'], iucn: 'LC'},
  'bluespotted-maskray': {names: ['pari mingki', 'pari kodok', 'pari blentik', 'kiampau', 'pari lalat'], iucn: 'LC'},
  'whitespotted-whipray': {names: ['pari bintang', 'ikan pari bintik putih'], iucn: 'EN'},
  'broad-cowtail-ray': {names: [], iucn: 'VU'},
  'reticulate-whipray': {names: ['pari macan'], iucn: 'EN'},
  'ocellated-eagle-ray': {names: [], iucn: 'EN'},
  'giant-guitarfish': {names: ['pari kikir', 'pari gitar'], iucn: 'CR'},
  'bottlenose-wedgefish': {names: ['pari kekeh', 'liong bun'], iucn: 'CR'},
  'blacktip-reef-shark': {names: ['hiu karang sirip hitam'], iucn: 'VU'},
};
