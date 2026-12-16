import type { RodId, RodType } from '../types';

// Spec §4.4 — generic rod types (no brands).
export const RODS: readonly RodType[] = [
  {
    id: 'micro',
    name: 'Micro jig / light game',
    lengthFt: `6'0"–6'8"`,
    reel: 'spinning',
    pe: { min: 0.4, max: 1 },
    weightG: { min: 5, max: 40 },
    weightNote: '5–40 g jigs',
    power: 'Light',
    action: 'Fast',
    bestFor: 'Small jigs over shallow reef for a mixed bag',
  },
  {
    id: 'spj',
    name: 'Slow pitch',
    lengthFt: `6'3"–6'8"`,
    reel: 'overhead',
    pe: { min: 1, max: 2.5 },
    weightG: { min: 60, max: 250 },
    weightNote: '60–250 g jigs',
    power: 'Medium',
    action: 'Regular (parabolic)',
    bestFor: 'Leaf jigs fluttered near the bottom for kerapu and snapper',
  },
  {
    id: 'speed',
    name: 'Speed jig',
    lengthFt: `5'6"–6'3"`,
    reel: 'either',
    pe: { min: 1.5, max: 4 },
    weightG: { min: 80, max: 250 },
    weightNote: '80–250 g jigs',
    power: 'Medium-heavy',
    action: 'Fast',
    bestFor: 'Fast one-pitch jigging for talang, tenggiri and GT',
  },
  {
    id: 'tai',
    name: 'Tai rubber / inchiku',
    lengthFt: `6'6"–7'0"`,
    reel: 'overhead',
    pe: { min: 0.8, max: 1.5 },
    weightG: { min: 45, max: 150 },
    weightNote: '45–150 g heads',
    power: 'Light-medium',
    action: 'Soft tip',
    bestFor: 'Slow steady winds with inchiku or tai rubber',
  },
  {
    id: 'bottom',
    name: 'Bottom boat rod',
    lengthFt: `6'0"–7'0"`,
    reel: 'overhead',
    pe: { min: 2, max: 4 },
    weightG: { min: 85, max: 340 },
    weightNote: 'Sinker 3–12 oz (85–340 g)',
    power: 'Heavy',
    action: 'Moderate',
    bestFor: 'Paternoster bait rigs on the reef',
  },
  {
    id: 'livebait',
    name: 'Live bait spinning',
    lengthFt: `7'0"–8'0"`,
    reel: 'spinning',
    pe: { min: 2, max: 4 },
    weightG: { min: 0, max: 60 },
    weightNote: 'Sinker/float rig up to 60 g; leader 30–80 lb',
    power: 'Medium-heavy',
    action: 'Moderate-fast',
    bestFor: 'Drifting live selar or tamban for pelagics',
  },
];

export function rodById(id: string): RodType | undefined {
  return RODS.find((r) => r.id === id);
}

export const ROD_IDS: readonly RodId[] = RODS.map((r) => r.id);
