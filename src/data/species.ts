import type { RigKind, Species, SpeciesGroup } from '../types';
import type { FishParams } from '../fish/params';

// Spec §4.6 + CP7 (.agent/SPECIES.md table A) + CP9b (SPECIES.md "CP9 additions", PLAN-SPECIES binding steps).
// Array slots of the first 12 are frozen; CP9b renamed 5 ids in place (old ids resolve via species-aliases.ts, never
// stored). zones / needsWire / rigs / colours of the old rows are unchanged. colours: spec §9, best first. `fish` =
// drawing params (src/fish/render.ts). Facts (names, sizes, biology) live in species-info.ts, which only the Fish tab
// loads. The 9 know-and-release rays/sharks live in species-release.ts (Fish tab only, never a designer target).

const REEF_C = ['glow', 'orange-gold', 'pink'];
const PEL_C = ['silver-blue', 'pink-silver', 'silver'];
const SMALL_C = ['gold', 'glow', 'pink'];

type Row = Omit<Species, 'local' | 'fish' | 'kind' | 'target'> & Partial<Pick<Species, 'kind' | 'target'>>;
const row = (r: Row, fish?: FishParams): Species => ({
  kind: 'fish',
  target: true,
  ...r,
  local: r.english,
  ...(fish ? { fish } : {}),
});
const rigs = (...k: RigKind[]): RigKind[] => k;

export const SPECIES: readonly Species[] = [
  row(
    { id: 'orange-spotted-grouper', name: 'Kerapu', english: 'Orange-spotted grouper', sci: 'Epinephelus coioides', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch', 'microJig', 'inchiku'), colours: REEF_C },
    { depth: 0.29, peak: 0.4, nose: 0.55, brow: 0.05, mouth: 'large', tail: 'rounded', tailSize: 0.85, ped: 0.11, eye: 0.04,
      dorsal: [[0.28, 0.9, 0.06, 0.6]], anal: [0.66, 0.88, 0.08], pec: 0.14,
      c: { back: '#6E5E44', mid: '#A8946E', belly: '#DCD0B4', fin: '#5E4E36' },
      marks: [{ k: 'bars', n: 4, from: 0.3, to: 0.95, w: 6, c: '#3E3222', a: 0.45, slant: 4 }, { k: 'spots', gap: 4.8, r: 0.95, c: '#C9783A', a: 0.9 }] },
  ),
  row(
    { id: 'malabar-red-snapper', name: 'Kakap merah', english: 'Malabar red snapper', sci: 'Lutjanus malabaricus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch', 'inchiku'), colours: REEF_C },
    { depth: 0.38, peak: 0.36, nose: 0.4, brow: -0.45, mouth: 'large', tail: 'truncate', ped: 0.1, eye: 0.045,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#B23A32', mid: '#D45C4A', belly: '#F2A890', fin: '#C4443A' }, marks: [] },
  ),
  row(
    { id: 'jenahak', name: 'Jenahak', english: "Golden snapper (John's snapper)", sci: 'Lutjanus johnii', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch'), colours: REEF_C },
    { depth: 0.36, peak: 0.38, nose: 0.42, brow: -0.1, mouth: 'large', tail: 'emarginate', ped: 0.1, eye: 0.045,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#A88A40', mid: '#CDB470', belly: '#F2EAD0', fin: '#D8B050' },
      marks: [{ k: 'stripes', n: 8, w: 0.9, c: '#9A5A2A', a: 0.55 }, { k: 'blotch', x: 0.66, y: -0.3, rx: 3.4, c: '#1A1A1A', a: 0.75 }] },
  ),
  row(
    { id: 'gerut', name: 'Gerut-gerut', english: 'Javelin grunter', sci: 'Pomadasys kaakan', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'inchiku'), colours: REEF_C },
    { depth: 0.33, peak: 0.36, nose: 0.75, brow: 0.45, mouth: 'small', tail: 'emarginate', ped: 0.1, eye: 0.045,
      dorsal: [[0.3, 0.86, 0.09, 0.55]], anal: [0.68, 0.84, 0.09],
      c: { back: '#7E8452', mid: '#B4B88E', belly: '#EEF0E6', fin: '#8C8E62' },
      marks: [{ k: 'bars', n: 9, from: 0.25, to: 0.95, w: 2.2, c: '#5E6438', a: 0.22 }] },
  ),
  row(
    { id: 'kaci', name: 'Kaci', english: 'Black sweetlips (harry hotlips)', sci: 'Plectorhinchus gibbosus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: REEF_C },
    { depth: 0.38, peak: 0.32, nose: 0.8, brow: 0.7, mouth: 'small', lips: true, tail: 'truncate', ped: 0.12, eye: 0.04,
      dorsal: [[0.3, 0.88, 0.08, 0.55]], anal: [0.68, 0.85, 0.1],
      c: { back: '#3E3A38', mid: '#6A635E', belly: '#9C948C', fin: '#363230', lip: '#5A524C' },
      marks: [{ k: 'bars', n: 1, from: 0.2, to: 0.26, w: 2, c: '#1A1816', a: 0.8 }] },
  ),
  row(
    { id: 'talang', name: 'Talang-talang', english: 'Talang queenfish', sci: 'Scomberoides commersonnianus', group: 'pelagic', size: 'medium', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'float', 'microJig'), colours: PEL_C },
    { depth: 0.3, peak: 0.45, nose: 0.38, brow: 0.15, mouth: 'large', tail: 'forked', tailSize: 1.15, ped: 0.06, eye: 0.04,
      dorsal: [[0.3, 0.42, 0.03], [0.48, 0.9, 0.11]], anal: [0.52, 0.9, 0.1],
      c: { back: '#3E6E8E', mid: '#C8D6DE', belly: '#F2F6F8', fin: '#8AA4B4', tail: '#9AAFBC' },
      marks: [{ k: 'lateral', n: 6, rx: 3.2, ry: 2.4, c: '#2E4E62', a: 0.85 }] },
  ),
  row(
    { id: 'tenggiri', name: 'Tenggiri', english: 'Narrow-barred Spanish mackerel', sci: 'Scomberomorus commerson', group: 'pelagic', size: 'large', zone: 'mid', needsWire: true, rigs: rigs('float', 'speedJig'), colours: PEL_C },
    { depth: 0.17, peak: 0.42, nose: 0.15, brow: 0, mouth: 'large', tail: 'lunate', tailSize: 1.9, ped: 0.035, eye: 0.03, bodyLen: 82,
      dorsal: [[0.22, 0.45, 0.06], [0.52, 0.62, 0.07]], anal: [0.53, 0.63, 0.07], finlets: 8,
      c: { back: '#2A5A88', mid: '#9AB4CA', belly: '#E6EEF4', fin: '#4A6E8E' },
      marks: [{ k: 'bars', n: 26, from: 0.18, to: 0.98, w: 0.8, c: '#3A5E80', a: 0.7, wavy: true }] },
  ),
  row(
    { id: 'gt', name: 'GT / bubara', english: 'Giant trevally', sci: 'Caranx ignobilis', group: 'pelagic', size: 'large', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'float'), colours: PEL_C },
    { depth: 0.4, peak: 0.3, nose: 0.85, brow: 0.8, mouth: 'large', tail: 'forked', tailSize: 1.05, ped: 0.05, eye: 0.04,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.12]], anal: [0.52, 0.88, 0.11],
      c: { back: '#3C454C', mid: '#8A9298', belly: '#C8CDD0', fin: '#2E3438' },
      marks: [{ k: 'scutes', c: '#2A3034' }, { k: 'spots', from: 0.3, to: 0.6, gap: 9, r: 0.6, c: '#111111', a: 0.6 }] },
  ),
  row(
    { id: 'pickhandle-barracuda', name: 'Alu-alu', english: 'Pickhandle barracuda', sci: 'Sphyraena jello', group: 'pelagic', size: 'medium', zone: 'surface', needsWire: true, rigs: rigs('float', 'speedJig'), colours: PEL_C },
    { depth: 0.13, peak: 0.5, nose: 0.05, brow: 0, mouth: 'large', underbite: true, tail: 'forked', tailSize: 1.6, ped: 0.04, eye: 0.03, bodyLen: 84,
      dorsal: [[0.36, 0.46, 0.06], [0.66, 0.74, 0.06]], anal: [0.66, 0.75, 0.06], pec: 0.09,
      c: { back: '#5A7680', mid: '#B8C6CC', belly: '#EEF2F2', fin: '#C8A838', tail: '#D8B840' },
      marks: [{ k: 'bars', n: 18, from: 0.22, to: 0.96, w: 1.6, c: '#34484E', a: 0.55, slant: 2.5 }] },
  ),
  row(
    { id: 'cobia', name: 'Cobia', english: 'Cobia', sci: 'Rachycentron canadum', group: 'pelagic', size: 'large', zone: 'mid', needsWire: false, rigs: rigs('float', 'paternoster'), colours: PEL_C },
    { depth: 0.2, peak: 0.32, nose: 0.9, brow: -0.15, up: 0.5, mouth: 'large', tail: 'lunate', tailSize: 1.3, ped: 0.05, eye: 0.03,
      dorsal: [[0.3, 0.42, 0.02], [0.5, 0.86, 0.09]], anal: [0.55, 0.85, 0.08], pec: 0.17,
      c: { back: '#3E2E24', mid: '#8A7262', belly: '#F0E8DE', fin: '#2E241E' },
      marks: [{ k: 'band', x1: 0.05, y1: -0.08, x2: 1, y2: -0.02, w: 3.2, c: '#2A1E18', a: 0.85 }, { k: 'band', x1: 0.08, y1: 0.08, x2: 1, y2: 0.06, w: 2.2, c: '#F2ECE4', a: 0.7 }] },
  ),
  row(
    { id: 'kerisi', name: 'Kerisi', english: 'Japanese threadfin bream', sci: 'Nemipterus japonicus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: SMALL_C },
    { depth: 0.28, peak: 0.36, nose: 0.4, brow: 0.05, mouth: 'small', tail: 'forked', tailSize: 1.05, ped: 0.07, eye: 0.05, filament: 14,
      dorsal: [[0.28, 0.88, 0.06]], anal: [0.62, 0.86, 0.06],
      c: { back: '#D88A98', mid: '#EAB8C0', belly: '#F6EEF0', fin: '#E8C850', tail: '#E89AA6' },
      marks: [{ k: 'stripes', n: 8, w: 0.9, c: '#E8C230', a: 0.8, to: 0.5 }, { k: 'blotch', x: 0.3, y: -0.05, rx: 3, ry: 2.2, c: '#E07040', a: 0.7 }] },
  ),
  row(
    { id: 'selar', name: 'Selar', english: 'Yellowstripe scad', sci: 'Selaroides leptolepis', group: 'small', size: 'small', zone: 'mid', needsWire: false, rigs: rigs('microJig'), colours: SMALL_C },
    { depth: 0.26, peak: 0.42, nose: 0.35, brow: 0.05, mouth: 'small', tail: 'forked', tailSize: 1.15, ped: 0.05, eye: 0.055, opSpot: true,
      dorsal: [[0.3, 0.42, 0.04], [0.48, 0.88, 0.07]], anal: [0.55, 0.88, 0.06], pec: 0.11,
      c: { back: '#4E7488', mid: '#C4D2D8', belly: '#F0F4F6', fin: '#C8B040' },
      marks: [{ k: 'band', x1: 0.12, y1: -0.22, x2: 1, y2: -0.04, w: 3.4, c: '#E8C230' }, { k: 'scutes', c: '#7A8A90' }] },
  ),
  // ---- CP7 additions (SPECIES.md table A rows 13–25) ----
  row(
    { id: 'whiptail-bream', name: 'Whiptail', english: 'Butterfly whiptail', sci: 'Pentapodus setosus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: SMALL_C },
    { depth: 0.22, peak: 0.38, nose: 0.3, brow: 0, mouth: 'small', tail: 'forked', ped: 0.06, eye: 0.06, filament: 24, bodyLen: 76,
      dorsal: [[0.28, 0.86, 0.05]], anal: [0.62, 0.84, 0.05], pec: 0.1,
      c: { back: '#9A8466', mid: '#D8CCBA', belly: '#F6F2EC', fin: '#E4B4B8', tail: '#E8B0B8' },
      marks: [{ k: 'band', x1: 0.13, y1: -0.2, x2: 0.97, y2: -0.12, w: 2.4, c: '#E8C230' }, { k: 'blotch', x: 0.95, y: -0.12, rx: 2.4, c: '#151515' },
        { k: 'band', x1: 0.3, y1: -0.5, x2: 0.9, y2: -0.3, w: 1.4, c: '#5AA8E0' }] },
  ),
  row(
    { id: 'kunyit', name: 'Kunyit-kunyit', english: 'Bigeye snapper', sci: 'Lutjanus lutjanus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: SMALL_C },
    { depth: 0.27, peak: 0.4, nose: 0.38, brow: 0, mouth: 'medium', tail: 'emarginate', ped: 0.08, eye: 0.07, pec: 0.11,
      dorsal: [[0.3, 0.88, 0.07, 0.62]], anal: [0.66, 0.86, 0.08],
      c: { back: '#9E7E46', mid: '#E6DCC8', belly: '#F8F6F0', fin: '#E8C440' },
      marks: [{ k: 'band', x1: 0.04, y1: -0.12, x2: 1, y2: -0.04, w: 3.4, c: '#C89A38' }, { k: 'stripes', n: 4, w: 0.7, c: '#D8B050', a: 0.7, to: -0.3 }] },
  ),
  row(
    { id: 'tanda', name: 'Tanda-tanda', english: "Russell's snapper", sci: 'Lutjanus russellii', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'microJig', 'slowPitch'), colours: REEF_C },
    { depth: 0.36, peak: 0.38, nose: 0.42, brow: -0.05, mouth: 'large', tail: 'emarginate', ped: 0.1, eye: 0.048,
      dorsal: [[0.32, 0.88, 0.08, 0.62]], anal: [0.66, 0.86, 0.09],
      c: { back: '#7E6258', mid: '#D2BCB6', belly: '#F2E8E6', fin: '#E8C44A', tail: '#C46A5A' },
      marks: [{ k: 'blotch', x: 0.58, y: -0.18, rx: 4.2, ry: 2.6, c: '#1A1A1A', a: 0.55 }] },
  ),
  row(
    { id: 'kakap-bakau', name: 'Kakap bakau', english: 'Mangrove jack (mangrove red snapper)', sci: 'Lutjanus argentimaculatus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'float', 'microJig'), colours: REEF_C },
    { depth: 0.33, peak: 0.38, nose: 0.4, brow: -0.15, mouth: 'large', tail: 'emarginate', ped: 0.11, eye: 0.042,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#7A3A2A', mid: '#B0604A', belly: '#D89A80', fin: '#8E3E2E' }, marks: [] },
  ),
  row(
    { id: 'sunu', name: 'Kerapu sunu', english: 'Leopard coral grouper (coral trout)', sci: 'Plectropomus leopardus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('slowPitch', 'microJig', 'paternoster', 'inchiku'), colours: REEF_C },
    { depth: 0.27, peak: 0.4, nose: 0.45, brow: 0.05, mouth: 'large', tail: 'emarginate', ped: 0.1, eye: 0.042, eyeRing: '#4AB0E8',
      dorsal: [[0.3, 0.88, 0.06, 0.55]], anal: [0.66, 0.86, 0.08],
      c: { back: '#B8402A', mid: '#D8604A', belly: '#E8907A', fin: '#C04A34' },
      marks: [{ k: 'spots', gap: 4.5, r: 0.8, c: '#5AC0F0', a: 0.95, to: 0.98 }] },
  ),
  row(
    { id: 'lencam', name: 'Lencam', english: 'Pink ear emperor', sci: 'Lethrinus lentjan', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'inchiku', 'microJig'), colours: REEF_C },
    { depth: 0.36, peak: 0.42, nose: 0.25, brow: -0.25, mouth: 'medium', lips: true, tail: 'forked', ped: 0.08, eye: 0.042, eyeAt: 0.15, gillAt: 0.28,
      dorsal: [[0.33, 0.88, 0.07]], anal: [0.66, 0.86, 0.08],
      c: { back: '#6E7A50', mid: '#B6BC9A', belly: '#ECEEDF', fin: '#D88A50', lip: '#8A8E6A' },
      marks: [{ k: 'bars', n: 1, from: 0.26, to: 0.3, w: 1.6, c: '#C8302A', a: 0.9 }] },
  ),
  row(
    { id: 'pasir', name: 'Pasir-pasir', english: 'Whitecheek monocle bream', sci: 'Scolopsis vosmeri', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'microJig'), colours: SMALL_C },
    { depth: 0.34, peak: 0.38, nose: 0.5, brow: 0.1, mouth: 'small', tail: 'forked', ped: 0.09, eye: 0.05, pec: 0.11,
      dorsal: [[0.3, 0.86, 0.06]], anal: [0.64, 0.84, 0.07],
      c: { back: '#8E4A3E', mid: '#B8705E', belly: '#D8A08C', fin: '#8A3A30', tail: '#E8DCD4' },
      marks: [{ k: 'bars', n: 1, from: 0.14, to: 0.22, w: 4, c: '#F4F0EC', a: 0.95 }, { k: 'band', x1: 0.3, y1: 0.12, x2: 0.95, y2: 0.04, w: 1.6, c: '#F4F0EC', a: 0.7 }] },
  ),
  row(
    { id: 'dingkis', name: 'Dingkis', english: 'White-spotted rabbitfish', sci: 'Siganus canaliculatus', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C },
    { depth: 0.42, peak: 0.42, up: 0.52, nose: 0.6, brow: 0.2, mouth: 'small', tail: 'emarginate', ped: 0.08, eye: 0.045, pec: 0.11,
      dorsal: [[0.22, 0.9, 0.07, 0.62]], anal: [0.5, 0.9, 0.07],
      c: { back: '#6A6648', mid: '#A8A486', belly: '#D4D0BA', fin: '#7A7458' },
      marks: [{ k: 'spots', from: 0.08, to: 0.95, gap: 4.4, r: 0.8, c: '#DCEAF2', a: 0.9 }, { k: 'blotch', x: 0.28, y: -0.22, rx: 2.4, c: '#2A2A1E', a: 0.8 }] },
  ),
  row(
    { id: 'kembung', name: 'Kembung', english: 'Indian mackerel', sci: 'Rastrelliger kanagurta', group: 'small', size: 'small', zone: 'mid', needsWire: false, rigs: rigs('microJig'), colours: ['silver', 'gold', 'pink-silver'] },
    { depth: 0.24, peak: 0.42, nose: 0.3, brow: 0.05, mouth: 'medium', tail: 'forked', tailSize: 1.25, ped: 0.04, eye: 0.045, finlets: 5, pec: 0.11,
      dorsal: [[0.28, 0.45, 0.06], [0.54, 0.66, 0.05]], anal: [0.56, 0.66, 0.05],
      c: { back: '#2E6280', mid: '#B4C8D2', belly: '#F0F4F4', fin: '#C8B860' },
      marks: [{ k: 'stripes', n: 3, w: 1, c: '#1E3E52', a: 0.7, to: -0.5 }, { k: 'blotch', x: 0.33, y: 0.12, rx: 1.8, c: '#151515', a: 0.8 }] },
  ),
  row(
    { id: 'bulus', name: 'Bulus-bulus', english: 'Silver sillago (northern whiting)', sci: 'Sillago sihama', group: 'small', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('paternoster'), colours: SMALL_C },
    { depth: 0.17, peak: 0.42, nose: 0.12, brow: 0, mouth: 'small', tail: 'emarginate', ped: 0.07, eye: 0.042, pec: 0.09,
      dorsal: [[0.3, 0.48, 0.07], [0.52, 0.9, 0.04]], anal: [0.52, 0.9, 0.04],
      c: { back: '#BCAE8E', mid: '#E4DCCA', belly: '#F6F4EE', fin: '#D8CCB0' },
      marks: [{ k: 'band', x1: 0.2, y1: 0, x2: 1, y2: 0, w: 1.8, c: '#E8EEF2', a: 0.9 }] },
  ),
  row(
    { id: 'siakap', name: 'Siakap', english: 'Barramundi (Asian sea bass)', sci: 'Lates calcarifer', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('float', 'paternoster'), colours: ['silver', 'gold', 'glow'] },
    { depth: 0.3, peak: 0.42, nose: 0.35, brow: -0.6, mouth: 'large', tail: 'rounded', tailSize: 0.95, ped: 0.12, eye: 0.04,
      dorsal: [[0.3, 0.85, 0.09, 0.55]], anal: [0.65, 0.84, 0.1],
      c: { back: '#4E5E56', mid: '#A8B4AE', belly: '#E6EAE6', fin: '#5A6660', eye: '#E87A5A' }, marks: [] },
  ),
  row(
    { id: 'gerong', name: 'Gerong-gerong', english: 'Golden trevally', sci: 'Gnathanodon speciosus', group: 'pelagic', size: 'medium', zone: 'mid', needsWire: false, rigs: rigs('microJig', 'speedJig', 'paternoster'), colours: PEL_C },
    { depth: 0.4, peak: 0.35, nose: 0.85, brow: 0.35, mouth: 'small', lips: true, tail: 'forked', tailSize: 1.1, ped: 0.05, eye: 0.04,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.11]], anal: [0.52, 0.88, 0.1],
      c: { back: '#C8A030', mid: '#E6CE70', belly: '#F6EEC4', fin: '#E8C030', lip: '#D8B860' },
      marks: [{ k: 'bars', n: 8, from: 0.1, to: 0.98, w: 2.4, c: '#1E1E1E', a: 0.55 }] },
  ),
  row(
    { id: 'bigeye-trevally', name: 'Kuwe', english: 'Bigeye trevally', sci: 'Caranx sexfasciatus', group: 'pelagic', size: 'medium', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'microJig', 'float'), colours: PEL_C },
    { depth: 0.35, peak: 0.36, nose: 0.6, brow: 0.45, mouth: 'large', tail: 'forked', tailSize: 1.1, ped: 0.05, eye: 0.058, opSpot: true,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.11]], anal: [0.52, 0.88, 0.1],
      c: { back: '#4A6270', mid: '#B4C2CA', belly: '#EEF2F4', fin: '#34444E' },
      marks: [{ k: 'scutes', c: '#22303A' }] },
  ),
  // ---- CP9b additions (SPECIES.md CP9-B / CP9-C; ids final) ----
  row(
    { id: 'crimson-snapper', name: 'Kakap merah (crimson)', nameVaries: true, english: 'Crimson snapper', sci: 'Lutjanus erythropterus', group: 'reef', size: 'medium', zone: 'bottom', needsWire: false, rigs: rigs('paternoster', 'slowPitch', 'inchiku'), colours: REEF_C },
    { depth: 0.36, peak: 0.36, nose: 0.45, brow: -0.3, mouth: 'large', tail: 'truncate', ped: 0.1, eye: 0.052,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#C04A52', mid: '#E2928E', belly: '#F4DCD6', fin: '#CC4048', tail: '#A8303A' },
      marks: [{ k: 'stripes', n: 7, w: 0.6, c: '#B4444C', a: 0.35 }] },
  ),
  row(
    { id: 'yellowspotted-trevally', name: 'Kuwe macan', nameVaries: true, english: 'Yellowspotted trevally', sci: 'Carangoides fulvoguttatus', group: 'pelagic', size: 'large', zone: 'mid', needsWire: false, rigs: rigs('speedJig', 'slowPitch', 'float'), colours: PEL_C },
    { depth: 0.3, peak: 0.38, nose: 0.5, brow: 0.3, mouth: 'medium', tail: 'forked', tailSize: 1.15, ped: 0.05, eye: 0.045,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.1]], anal: [0.52, 0.88, 0.09],
      c: { back: '#5A7480', mid: '#C4D0D4', belly: '#EEF2F2', fin: '#C8B040', tail: '#C0B448' },
      marks: [{ k: 'spots', from: 0.2, to: 0.7, gap: 6, r: 0.9, c: '#D8B030', a: 0.9 }, { k: 'scutes', c: '#4A5A62' }] },
  ),
  row(
    { id: 'coastal-trevally', name: 'Sagai', nameVaries: true, english: 'Coastal trevally', sci: 'Carangoides coeruleopinnatus', group: 'pelagic', size: 'small', zone: 'bottom', needsWire: false, rigs: rigs('microJig', 'paternoster'), colours: PEL_C },
    { depth: 0.44, peak: 0.36, nose: 0.6, brow: 0.5, mouth: 'small', tail: 'forked', tailSize: 1.05, ped: 0.05, eye: 0.05,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.1]], anal: [0.52, 0.88, 0.09],
      c: { back: '#6A8490', mid: '#CAD6DA', belly: '#F2F4F4', fin: '#B8C4A0' },
      marks: [{ k: 'scutes', c: '#5A6A70' }] },
  ),
  // Cephalopods: egi rig only. TODO(CP9d): target: true + rigs ['egi'] once the egi rig exists; CP9c drawings: `art` (src/fish/render-ceph.ts).
  row({ id: 'pencil-squid', name: 'Cumi-cumi', english: 'Pencil squid', sci: 'Uroteuthis spp.', sciGroup: true, kind: 'cephalopod', target: true, group: 'squid', size: 'small', zone: 'mid', needsWire: false, rigs: ['egi'], colours: [],
    art: { k: 'squid', mantleL: 0.62, mantleD: 0.2, fin: 'rear', finL: 0.5, arms: 8, tentacles: 2, eye: 0.05, c: { mantle: '#E2AE9C', spots: '#9A3A2A' } } }),
  row({ id: 'bigfin-reef-squid', name: 'Sotong', nameVaries: true, english: 'Bigfin reef squid', sci: 'Sepioteuthis lessoniana', kind: 'cephalopod', target: true, group: 'squid', size: 'medium', zone: 'mid', needsWire: false, rigs: ['egi'], colours: [],
    art: { k: 'squid', mantleL: 0.6, mantleD: 0.3, fin: 'long', finL: 0.9, arms: 8, tentacles: 2, eye: 0.06, c: { mantle: '#C4AEA6', spots: '#7A4A5A', finLine: '#ECE6F2' } } }),
  row({ id: 'cuttlefish', name: 'Sotong', english: 'Cuttlefish', sci: 'Sepiidae', sciGroup: true, kind: 'cephalopod', target: true, group: 'squid', size: 'medium', zone: 'bottom', needsWire: false, rigs: ['egi'], colours: [],
    art: { k: 'cuttle', mantleL: 0.64, mantleD: 0.46, fin: 'skirt', finL: 1, arms: 8, tentacles: 2, eye: 0.055, c: { mantle: '#94704E', spots: '#4A3424', finLine: '#E8D8B0' } } }),
];

/** Designer targets (picker, advice, presets, share). Release species and rig-less entries are never in it. */
export const TARGET_IDS: readonly string[] = SPECIES.filter((s) => s.target).map((s) => s.id);

/** Fish-tab order + group labels. The `rays` ids live in species-release.ts (lazy, Fish tab only). */
export const SPECIES_GROUPS: readonly { id: SpeciesGroup; label: string; ids: readonly string[] }[] = [
  { id: 'reef', label: 'Reef & bottom', ids: ['orange-spotted-grouper', 'sunu', 'malabar-red-snapper', 'crimson-snapper', 'jenahak', 'kakap-bakau', 'tanda', 'gerut', 'kaci', 'lencam', 'siakap'] },
  { id: 'small', label: 'Small fish', ids: ['kerisi', 'whiptail-bream', 'pasir', 'kunyit', 'selar', 'kembung', 'dingkis', 'bulus'] },
  { id: 'pelagic', label: 'Pelagic & trevally', ids: ['talang', 'tenggiri', 'gt', 'gerong', 'bigeye-trevally', 'yellowspotted-trevally', 'coastal-trevally', 'pickhandle-barracuda', 'cobia'] },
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
