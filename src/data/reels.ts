import type { ReelId, ReelType } from '../types';
import { PE_TABLE } from './lines';

// Spec §4.5 — generic reel sizes, approx. capacity.
export const REELS: readonly ReelType[] = [
  { id: 'sp3000', name: 'Spinning 3000', type: 'spinning', capacities: [{ pe: 1, m: 200 }] },
  { id: 'sp4000', name: 'Spinning 4000', type: 'spinning', capacities: [{ pe: 1.5, m: 200 }] },
  {
    id: 'sp6000',
    name: 'Spinning 6000',
    type: 'spinning',
    capacities: [
      { pe: 2, m: 250 },
      { pe: 3, m: 200 },
    ],
  },
  {
    id: 'sp8000',
    name: 'Spinning 8000',
    type: 'spinning',
    capacities: [
      { pe: 3, m: 300 },
      { pe: 4, m: 250 },
    ],
  },
  { id: 'oh-small', name: 'Small overhead (SPJ)', type: 'overhead', capacities: [{ pe: 1.5, m: 300 }] },
  {
    id: 'oh-mid',
    name: 'Mid overhead',
    type: 'overhead',
    capacities: [
      { pe: 2, m: 300 },
      { pe: 3, m: 250 },
    ],
  },
];

export const REEL_IDS: readonly ReelId[] = REELS.map((r) => r.id);

export function reelById(id: string): ReelType | undefined {
  return REELS.find((r) => r.id === id);
}

/**
 * Approx. capacity (m) for a line of the given diameter.
 * Exact PE-diameter match → listed metres; else first entry scaled by (dRef/d)², rounded to 10 m.
 */
export function capacityM(reel: ReelType, diameterMm: number): number {
  for (const c of reel.capacities) {
    const row = PE_TABLE.find((r) => r.pe === c.pe);
    if (row && row.diameterMm === diameterMm) return c.m;
  }
  const first = reel.capacities[0]!;
  const dRef = PE_TABLE.find((r) => r.pe === first.pe)!.diameterMm;
  return Math.round((first.m * (dRef / diameterMm) ** 2) / 10) * 10;
}
