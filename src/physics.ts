// Pure physics (spec §5). No DOM, no clamping — computes on whatever it gets.
import type { WeightMaterial } from './types';

export const RHO_SW = 1025; // kg/m³
export const G = 9.81; // m/s²
export const CD = 1.2; // line as a cylinder in cross-flow
export const DENSITY: Record<WeightMaterial, number> = { lead: 11.3, tungsten: 19.0 }; // g/cm³
export const OZ = 28.35; // g
export const LB_TO_KG = 0.4536;

export const SINKER_OZ_STEPS: readonly number[] = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16];
export const JIG_GRAM_STEPS: readonly number[] = [20, 30, 40, 60, 80, 100, 120, 150, 180, 200, 250];

export type LeanResult = { holds: true; deg: number; lineOutM: number; offsetM: number } | { holds: false };

/** D1: limits compare the whole-degree rounded angle. */
export function withinLimit(deg: number, limitDeg: number): boolean {
  return Math.round(deg) <= limitDeg;
}

/** Weight in water (N): (g/1000)·G·(1 − 1.025/density). */
export function weightInWaterN(grams: number, material: WeightMaterial): number {
  return (grams / 1000) * G * (1 - 1.025 / DENSITY[material]);
}

/** Drag per metre of line (N/m): 0.5·ρ·Cd·d·v². */
export function lineDragPerM(diameterMm: number, speedMs: number): number {
  return 0.5 * RHO_SW * CD * (diameterMm / 1000) * speedMs * speedMs;
}

/** Closed form sin θ = (0.5·f·D)/W; holds:false when sin θ ≥ 1 (D2). */
export function leanAngle(
  depthM: number,
  speedMs: number,
  diameterMm: number,
  grams: number,
  material: WeightMaterial = 'lead',
): LeanResult {
  const w = weightInWaterN(grams, material);
  if (!(w > 0)) return { holds: false };
  const s = (0.5 * lineDragPerM(diameterMm, speedMs) * depthM) / w;
  if (!(s < 1)) return { holds: false };
  const theta = Math.asin(s);
  return {
    holds: true,
    deg: (theta * 180) / Math.PI,
    lineOutM: depthM / Math.cos(theta),
    offsetM: depthM * Math.tan(theta),
  };
}

/** Lightest lead sinker (oz) that holds within maxDeg, or null. */
export function recommendSinkerOz(depthM: number, speedMs: number, diameterMm: number, maxDeg = 30): number | null {
  for (const oz of SINKER_OZ_STEPS) {
    const r = leanAngle(depthM, speedMs, diameterMm, oz * OZ, 'lead');
    if (r.holds && withinLimit(r.deg, maxDeg)) return oz;
  }
  return null;
}

/** Lightest jig (g) that holds within maxDeg, or null. */
export function recommendJigGrams(
  depthM: number,
  speedMs: number,
  diameterMm: number,
  material: WeightMaterial,
  maxDeg = 25,
): number | null {
  for (const g of JIG_GRAM_STEPS) {
    const r = leanAngle(depthM, speedMs, diameterMm, g, material);
    if (r.holds && withinLimit(r.deg, maxDeg)) return g;
  }
  return null;
}

/** Drag at 25–30 % of break strength, lb → kg. Unrounded (UI rounds to 1 dp). */
export function dragSettingKg(breakLb: number): { low: number; high: number } {
  return { low: breakLb * 0.25 * LB_TO_KG, high: breakLb * 0.3 * LB_TO_KG };
}

// ---- CP9d egi (squid jig) ----

/** Yamashita TR sinker sizes (g); 0 = no sinker. */
export const TIPRUN_SINKER_STEPS: readonly number[] = [0, 7, 10, 15, 20, 30, 40, 50, 60];

/** Free-fall time to the bottom (s) = depth · s/m. */
export function egiFallSeconds(depthM: number, spm: number): number {
  return depthM * spm;
}

/** Upper bound of the down-current drift during the fall (m), if the egi drifts with the water. */
export function fallDriftM(currentMs: number, depthM: number, spm: number): number {
  return currentMs * depthM * spm;
}

/** Lightest TR sinker (g) that holds the egi + sinker within maxDeg (lead; egi body buoyancy ignored), or null. */
export function recommendTipRunSinkerG(
  depthM: number,
  speedMs: number,
  diameterMm: number,
  egiG: number,
  maxDeg = 45,
): number | null {
  for (const g of TIPRUN_SINKER_STEPS) {
    const r = leanAngle(depthM, speedMs, diameterMm, egiG + g, 'lead');
    if (r.holds && withinLimit(r.deg, maxDeg)) return g;
  }
  return null;
}
