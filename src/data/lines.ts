import type { MainLine } from '../types';

// Spec §4.2 — PE braid (approx.)
export const PE_TABLE: readonly { pe: number; diameterMm: number; breakLb: number }[] = [
  { pe: 0.6, diameterMm: 0.128, breakLb: 12 },
  { pe: 0.8, diameterMm: 0.148, breakLb: 16 },
  { pe: 1, diameterMm: 0.165, breakLb: 20 },
  { pe: 1.5, diameterMm: 0.205, breakLb: 25 },
  { pe: 2, diameterMm: 0.235, breakLb: 30 },
  { pe: 3, diameterMm: 0.285, breakLb: 45 },
  { pe: 4, diameterMm: 0.33, breakLb: 55 },
];

// Spec §4.3 — mono main line
export const MONO_TABLE: readonly { lb: number; diameterMm: number }[] = [
  { lb: 20, diameterMm: 0.4 },
  { lb: 30, diameterMm: 0.5 },
  { lb: 40, diameterMm: 0.6 },
  { lb: 50, diameterMm: 0.7 },
];

// CP9d: 6–12 lb = the 1.5–3 号 eging leaders (usual conversion, approx.)
export const LEADER_LB: readonly number[] = [6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 60, 80];
export const LEADER_MATERIALS = ['fluoro', 'nylon'] as const;

function peRow(rating: number) {
  return PE_TABLE.find((r) => r.pe === rating);
}

function monoRow(rating: number) {
  return MONO_TABLE.find((r) => r.lb === rating);
}

/** Main line diameter in mm (D3: physics uses the main line, not the leader). */
export function mainDiameterMm(main: MainLine): number {
  if (main.kind === 'pe') return (peRow(main.rating) ?? PE_TABLE[4]!).diameterMm;
  return (monoRow(main.rating) ?? MONO_TABLE[1]!).diameterMm;
}

/** Approx. breaking strength of the main line in lb (mono → its lb rating). */
export function mainBreakLb(main: MainLine): number {
  if (main.kind === 'pe') return (peRow(main.rating) ?? PE_TABLE[4]!).breakLb;
  return main.rating;
}

/** PE → itself; mono → smallest PE whose breakLb ≥ mono lb (20→1, 30→2, 40→3, 50→4). */
export function peEquivalent(main: MainLine): number {
  if (main.kind === 'pe') return main.rating;
  const row = PE_TABLE.find((r) => r.breakLb >= main.rating);
  return (row ?? PE_TABLE[PE_TABLE.length - 1]!).pe;
}
