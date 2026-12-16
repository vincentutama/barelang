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
  /** CP9c shark: upper caudal lobe longer than the lower */
  heterocercal?: true;
  /** CP9c shark: 5 gill slits instead of one gill cover */
  gills?: 5;
  /** CP9c shark: a tip colour on every fin; `band` = a pale band under the 1st-dorsal tip (blacktip reef shark) */
  tips?: { c: string; band?: string };
  /** '#RRGGBB' */
  c: { back: string; mid?: string; belly: string; fin: string; tail?: string; lip?: string; eye?: string };
  marks: Mark[];
}

/** CP9c ray / guitarfish / wedgefish, seen from above (nose LEFT). Normalised: disc length 100, centre line y = 0. */
export interface RayParams {
  k: 'ray';
  /** oval = round disc; diamond = angular whipray disc; eagle = pointed wings + head off the disc; shovel / wedge = long
   *  shark-like body with a flat head (guitarfish: rounded shovel snout; wedgefish: pointed wedge snout) */
  form: 'oval' | 'diamond' | 'eagle' | 'shovel' | 'wedge';
  /** disc width and length (only the ratio matters) */
  discW: number;
  discL: number;
  /** 0 blunt – 1 pointed snout */
  snout: number;
  /** tail length × disc length */
  tailLen: number;
  /** ribbon = a fin fold along the rear half to the tip; cow = a deep, broad fold under the middle of the tail */
  tailFold?: 'ribbon' | 'cow';
  /** colour of bands / stripes on the tail */
  tailBands?: string;
  /** dorsal fins on the trunk (guitarfish, wedgefish) */
  dorsals?: 0 | 2;
  /** spots = jittered dots; reticulate = dense pale cells on a dark back (honeycomb); mask = dark band over the eyes;
   *  pepper = small dark specks */
  pattern?: { k: 'spots' | 'reticulate' | 'mask' | 'pepper'; c: string; r?: number; gap?: number; a?: number }[];
  /** '#RRGGBB' */
  c: { back: string; edge: string; tail: string };
}

/** CP9c squid / cuttlefish, side view: mantle tip LEFT, arms trail right. */
export interface CephParams {
  k: 'squid' | 'cuttle';
  /** mantle length / total length (arms and tentacles excluded from the fraction's rest) */
  mantleL: number;
  /** mantle depth / mantle length */
  mantleD: number;
  /** rear = rhomboid fins at the tip (pencil squid); long = fins along most of the mantle (bigfin); skirt = a narrow
   *  fringe along the whole mantle (cuttlefish) */
  fin: 'rear' | 'long' | 'skirt';
  /** fin length, fraction of the mantle */
  finL: number;
  arms: 8;
  tentacles: 2;
  /** eye radius / mantle length */
  eye: number;
  /** '#RRGGBB' */
  c: { mantle: string; spots?: string; finLine?: string };
}
