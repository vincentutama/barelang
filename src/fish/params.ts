// Parametric fish drawing (PLAN 4.CP7 7a). Normalised space: total length 100, nose at x = 0 (fish faces LEFT),
// midline y = 0. All fractions are of the body length (bodyLen) unless noted.

export type TailKind = 'forked' | 'lunate' | 'rounded' | 'truncate' | 'emarginate';

export type Mark =
  | { k: 'bars'; n: number; from: number; to: number; w: number; c: string; a?: number; slant?: number; wavy?: boolean }
  | { k: 'stripes'; n: number; w: number; c: string; a?: number; to?: number }
  | { k: 'band'; x1: number; y1: number; x2: number; y2: number; w: number; c: string; a?: number }
  | { k: 'spots'; gap: number; r: number; c: string; a?: number; from?: number; to?: number }
  | { k: 'blotch'; x: number; y: number; rx: number; ry?: number; c: string; a?: number }
  | { k: 'lateral'; n: number; rx: number; ry: number; c: string; a?: number }
  | { k: 'scutes'; c: string };

export interface FishParams {
  /** 0.10–0.50 max body depth / total length */
  depth: number;
  /** where the depth peaks along the body (fraction of bodyLen) */
  peak?: number;
  /** share of the depth above the midline */
  up?: number;
  /** 0 sharp – 1 blunt */
  nose?: number;
  /** −1 concave – 1 steep / humped */
  brow?: number;
  /** 60–86: where the peduncle ends and the tail starts */
  bodyLen?: number;
  /** peduncle depth / total length */
  ped?: number;
  tail: TailKind;
  tailSize?: number;
  /** length of an upper-lobe filament (whip), in units */
  filament?: number;
  /** [from, to, height, notchAt?] — notch = spiny → soft dorsal */
  dorsal: [number, number, number, number?][];
  anal?: [number, number, number];
  finlets?: number;
  pec?: number;
  pecAt?: number;
  mouth?: 'small' | 'medium' | 'large';
  underbite?: boolean;
  lips?: boolean;
  /** 0.02–0.08 eye radius / total length */
  eye?: number;
  eyeAt?: number;
  gillAt?: number;
  eyeRing?: string;
  opSpot?: boolean;
  /** '#RRGGBB' */
  c: { back: string; mid?: string; belly: string; fin: string; tail?: string; lip?: string; eye?: string };
  marks: Mark[];
}
