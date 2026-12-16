import type {
  Clarity,
  CurrentKey,
  FloatRig,
  JigKind,
  JigRig,
  PaternosterRig,
  Rig,
  RigKind,
} from '../types';
import { defaultEgi } from './egi';

// Spec §4.1 — current speeds. Exported once, here.
export const CURRENTS: Record<CurrentKey, { label: string; ms: number }> = {
  slack: { label: 'Slack tide', ms: 0.1 },
  light: { label: 'Light', ms: 0.3 },
  moderate: { label: 'Moderate', ms: 0.6 },
  strong: { label: 'Strong', ms: 1.0 },
  spring: { label: 'Spring tide (new/full moon)', ms: 1.4 },
};
export const CURRENT_KEYS: readonly CurrentKey[] = ['slack', 'light', 'moderate', 'strong', 'spring'];

export const CLARITIES: Record<Clarity, { label: string }> = {
  murky: { label: 'Murky' },
  green: { label: 'Green' },
  clear: { label: 'Clear' },
};
export const CLARITY_KEYS: readonly Clarity[] = ['murky', 'green', 'clear'];

export const RIG_KINDS: readonly RigKind[] = ['paternoster', 'float', 'slowPitch', 'speedJig', 'microJig', 'inchiku', 'egi'];
export const JIG_KINDS: readonly JigKind[] = ['slowPitch', 'speedJig', 'microJig', 'inchiku'];

export const RIG_LABELS: Record<RigKind, string> = {
  paternoster: 'Bottom paternoster',
  float: 'Live bait float',
  slowPitch: 'Slow pitch jig',
  speedJig: 'Speed jig',
  microJig: 'Micro jig',
  inchiku: 'Inchiku / tai rubber',
  egi: 'Egi (squid jig)',
};

/** Lean-angle limit in degrees: 30 for bait rigs, 25 for jigs (spec §5.2); egi tip-run 45 (Yamashita: line at 45°). */
export const LIMIT_DEG: Record<RigKind, number> = {
  paternoster: 30,
  float: 30,
  slowPitch: 25,
  speedJig: 25,
  microJig: 25,
  inchiku: 25,
  egi: 45,
};
export function limitDeg(kind: RigKind): number {
  return LIMIT_DEG[kind];
}

export function isJigKind(kind: RigKind): kind is JigKind {
  return kind !== 'paternoster' && kind !== 'float' && kind !== 'egi';
}

export interface NumRange {
  min: number;
  max: number;
  step: number;
}

// ---- Ranges for clamping (spec §4.7, PLAN §3.3) ----
export const DEPTH_RANGE: NumRange = { min: 5, max: 40, step: 1 };
export const LEADER_LENGTH_RANGE: NumRange = { min: 0.5, max: 5, step: 0.5 };
export const SPOOL_RANGE: NumRange = { min: 50, max: 1000, step: 10 };

export const PATERNOSTER_RANGES = {
  hooks: { min: 1, max: 3, step: 1 },
  swivelToTopCm: { min: 60, max: 80, step: 5 },
  hookSpacingCm: { min: 50, max: 60, step: 5 },
  snoodCm: { min: 20, max: 30, step: 5 },
  bottomHookToSinkerCm: { min: 30, max: 50, step: 5 },
  sinkerOz: { min: 1, max: 16, step: 1 },
  weakLinkCm: { min: 10, max: 30, step: 5 },
  weakLinkLb: { min: 10, max: 30, step: 5 },
  wireCm: { min: 10, max: 20, step: 5 },
} as const satisfies Record<string, NumRange>;
export const PATERNOSTER_HOOK_SIZES = ['3/0', '4/0', '5/0'] as const;
export const PATERNOSTER_BAITS: Record<string, string> = {
  udang: 'Live udang (prawn)',
  sotong: 'Sotong (squid) strip',
  'cut-selar': 'Cut selar',
  'cut-tamban': 'Cut tamban',
};

export const FLOAT_RANGES = {
  stopperToBaitM: { min: 2, max: 5, step: 0.5 },
  ballSinkerOz: { min: 0.5, max: 1, step: 0.25 },
  wireCm: { min: 15, max: 20, step: 5 },
} as const satisfies Record<string, NumRange>;
export const FLOAT_HOOK_SIZES = ['4/0', '5/0', '6/0'] as const;
export const LIVE_BAITS = ['selar', 'tamban'] as const;

export const JIG_STEP_G = 5;
export const JIG_RANGES: Record<JigKind, NumRange> = {
  slowPitch: { min: 60, max: 150, step: JIG_STEP_G },
  speedJig: { min: 40, max: 100, step: JIG_STEP_G },
  microJig: { min: 10, max: 40, step: JIG_STEP_G },
  inchiku: { min: 60, max: 120, step: JIG_STEP_G },
};

// ---- Jig colours (spec §4.9) ----
export const JIG_COLOURS: Record<string, { label: string; hex: string; glow: boolean }> = {
  glow: { label: 'Glow', hex: '#C8F25A', glow: true },
  pink: { label: 'Pink', hex: '#FF6FA8', glow: false },
  'orange-gold': { label: 'Orange-gold', hex: '#FF8A3D', glow: false },
  chartreuse: { label: 'Chartreuse', hex: '#B5E61D', glow: false },
  gold: { label: 'Gold', hex: '#E8B83A', glow: false },
  silver: { label: 'Silver', hex: '#C9D3D8', glow: false },
  'silver-blue': { label: 'Silver-blue (sardine)', hex: '#5FA8D3', glow: false },
  'pink-silver': { label: 'Pink-silver', hex: '#E7A6C4', glow: false },
};

/** Suggested colour ids for the water clarity, best first (spec §4.9). */
export function colourForClarity(clarity: Clarity): string[] {
  return clarity === 'clear' ? ['silver', 'silver-blue'] : ['glow', 'pink', 'orange-gold', 'chartreuse'];
}
export const DEEP_OR_LOW_LIGHT_COLOUR = 'glow';

// ---- Defaults ----
const JIG_DEFAULTS: Record<JigKind, Omit<JigRig, 'kind'>> = {
  slowPitch: { jigGrams: 120, material: 'lead', colour: 'glow', assist: 'front' },
  speedJig: { jigGrams: 80, material: 'lead', colour: 'silver-blue', assist: 'front' },
  microJig: { jigGrams: 20, material: 'lead', colour: 'glow', assist: 'front+tail' },
  inchiku: { jigGrams: 80, material: 'lead', colour: 'orange-gold', assist: 'front' },
};

export function defaultPaternoster(): PaternosterRig {
  return {
    kind: 'paternoster',
    hooks: 2,
    swivelToTopCm: 70,
    hookSpacingCm: 55,
    snoodCm: 25,
    bottomHookToSinkerCm: 40,
    hookSize: '4/0',
    bait: ['udang', 'sotong'],
    sinkerOz: 5,
    weakLink: { on: true, cm: 20, lb: 15 }, // PLAN §6 Q1: 15 lb, not 20
    wire: { on: false, cm: 15 }, // D5
  };
}

export function defaultFloat(): FloatRig {
  return {
    kind: 'float',
    stopperToBaitM: 3,
    ballSinkerOz: 0.5,
    wire: { on: false, cm: 15 },
    hookSize: '5/0',
    liveBait: 'selar',
  };
}

/** Fresh default rig object for the kind. */
export function defaultRig(kind: RigKind): Rig {
  if (kind === 'paternoster') return defaultPaternoster();
  if (kind === 'float') return defaultFloat();
  if (kind === 'egi') return defaultEgi('cast');
  return { kind, ...JIG_DEFAULTS[kind] };
}
