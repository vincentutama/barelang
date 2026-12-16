import type { MainLine, Preset, ReelId } from '../types';
import { mainDiameterMm } from './lines';
import { capacityM, reelById } from './reels';
import { defaultFloat, defaultPaternoster } from './rigs';
import { defaultEgi } from './egi';

/** Spool metres = reel capacity for the main line (reel ids below are fixed, so lookup succeeds). */
function spoolFor(reelId: ReelId, main: MainLine): number {
  return capacityM(reelById(reelId)!, mainDiameterMm(main));
}

// Spec §4.8 — one-tap setups. Ids fixed (PLAN §3.3).
export const PRESETS: readonly Preset[] = [
  {
    id: 'kerapu-reef',
    label: 'Kerapu on the reef',
    conditions: { depthM: 18, current: 'moderate', clarity: 'green', species: ['orange-spotted-grouper'] },
    rig: defaultPaternoster(),
    tackle: {
      rodId: 'bottom',
      reelId: 'oh-mid',
      main: { kind: 'pe', rating: 2 },
      leader: { material: 'fluoro', lb: 50, lengthM: 2 },
      spoolM: spoolFor('oh-mid', { kind: 'pe', rating: 2 }),
    },
  },
  {
    id: 'tenggiri-live',
    label: 'Tenggiri on live bait',
    conditions: { depthM: 12, current: 'light', clarity: 'green', species: ['tenggiri'] },
    rig: { ...defaultFloat(), wire: { on: true, cm: 15 } },
    tackle: {
      rodId: 'livebait',
      reelId: 'sp6000',
      main: { kind: 'pe', rating: 3 },
      leader: { material: 'fluoro', lb: 60, lengthM: 2 },
      spoolM: spoolFor('sp6000', { kind: 'pe', rating: 3 }),
    },
  },
  {
    id: 'talang-speed',
    label: 'Talang speed jig',
    conditions: { depthM: 20, current: 'moderate', clarity: 'clear', species: ['talang', 'gt'] },
    rig: { kind: 'speedJig', jigGrams: 80, material: 'lead', colour: 'silver-blue', assist: 'front' },
    tackle: {
      rodId: 'speed',
      reelId: 'sp6000',
      main: { kind: 'pe', rating: 2 },
      leader: { material: 'fluoro', lb: 50, lengthM: 2 },
      spoolM: spoolFor('sp6000', { kind: 'pe', rating: 2 }),
    },
  },
  {
    id: 'micro-mixed',
    label: 'Mixed micro jig',
    conditions: { depthM: 10, current: 'slack', clarity: 'green', species: ['kerisi', 'selar', 'orange-spotted-grouper'] },
    rig: { kind: 'microJig', jigGrams: 30, material: 'lead', colour: 'glow', assist: 'front+tail' },
    tackle: {
      rodId: 'micro',
      reelId: 'sp3000',
      main: { kind: 'pe', rating: 0.8 },
      leader: { material: 'fluoro', lb: 16, lengthM: 1.5 },
      spoolM: spoolFor('sp3000', { kind: 'pe', rating: 0.8 }),
    },
  },
];

/** Guide-only presets (PLAN CP4): reached from "Open in designer", never shown as designer chips. */
export const EXTRA_PRESETS: readonly Preset[] = [
  {
    id: 'spj-reef',
    label: 'Slow pitch on the reef',
    conditions: { depthM: 20, current: 'moderate', clarity: 'green', species: ['orange-spotted-grouper', 'malabar-red-snapper', 'jenahak'] },
    rig: { kind: 'slowPitch', jigGrams: 120, material: 'lead', colour: 'glow', assist: 'front' },
    tackle: {
      rodId: 'spj',
      reelId: 'oh-small',
      main: { kind: 'pe', rating: 1.5 },
      leader: { material: 'fluoro', lb: 30, lengthM: 2.5 },
      spoolM: spoolFor('oh-small', { kind: 'pe', rating: 1.5 }),
    },
  },
  {
    id: 'inchiku-reef',
    label: 'Inchiku on the reef',
    conditions: { depthM: 15, current: 'light', clarity: 'green', species: ['malabar-red-snapper', 'orange-spotted-grouper', 'gerut'] },
    rig: { kind: 'inchiku', jigGrams: 80, material: 'lead', colour: 'orange-gold', assist: 'front' },
    tackle: {
      rodId: 'tai',
      reelId: 'oh-small',
      main: { kind: 'pe', rating: 1 },
      leader: { material: 'fluoro', lb: 25, lengthM: 2 },
      spoolM: spoolFor('oh-small', { kind: 'pe', rating: 1 }),
    },
  },
  // CP9d step 21 (guide-only, like the two above)
  {
    id: 'cumi-dermaga',
    label: 'Cumi dari dermaga',
    conditions: { depthM: 5, current: 'light', clarity: 'green', species: ['pencil-squid', 'bigfin-reef-squid'] },
    rig: defaultEgi('cast'),
    tackle: {
      rodId: 'eging',
      reelId: 'sp3000',
      main: { kind: 'pe', rating: 0.6 },
      leader: { material: 'fluoro', lb: 10, lengthM: 1 },
      spoolM: spoolFor('sp3000', { kind: 'pe', rating: 0.6 }),
    },
  },
  {
    id: 'sotong-tiprun',
    label: 'Sotong tip-run',
    conditions: { depthM: 20, current: 'light', clarity: 'green', species: ['bigfin-reef-squid', 'cuttlefish'] },
    rig: defaultEgi('tiprun'),
    tackle: {
      rodId: 'tiprun',
      reelId: 'sp3000',
      main: { kind: 'pe', rating: 0.6 },
      leader: { material: 'fluoro', lb: 10, lengthM: 1.5 },
      spoolM: spoolFor('sp3000', { kind: 'pe', rating: 0.6 }),
    },
  },
];

export const DEFAULT_PRESET_ID = 'kerapu-reef';

/** CP9e (user decision): the Setup chips, 2 × 3 — the 4 originals, then both egi presets (they stay in the Guide too). */
export const SETUP_PRESETS: readonly Preset[] = [
  ...PRESETS,
  ...['cumi-dermaga', 'sotong-tiprun'].map((id) => EXTRA_PRESETS.find((p) => p.id === id)!),
];

/** Any preset (designer chips + guide-only). */
export function presetById(id: string): Preset | undefined {
  return PRESETS.find((p) => p.id === id) ?? EXTRA_PRESETS.find((p) => p.id === id);
}

/** Deep copy of a preset — callers may mutate it freely (PRESETS stays pristine). */
export function loadPreset(id: string): Preset | undefined {
  const p = presetById(id);
  return p ? structuredClone(p) : undefined;
}
