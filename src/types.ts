// All domain types (spec §3, PLAN §3.2 + D5).
import type { CephParams, FishParams, RayParams } from './fish/params';

export type RigKind = 'paternoster' | 'float' | 'slowPitch' | 'speedJig' | 'microJig' | 'inchiku' | 'egi';
export type JigKind = 'slowPitch' | 'speedJig' | 'microJig' | 'inchiku';
export type CurrentKey = 'slack' | 'light' | 'moderate' | 'strong' | 'spring';
export type Clarity = 'murky' | 'green' | 'clear';
export type WeightMaterial = 'lead' | 'tungsten';

export interface Conditions {
  depthM: number; // 5–40
  current: CurrentKey;
  clarity: Clarity;
  species: string[]; // ids from species.ts
}

export interface MainLine {
  kind: 'pe' | 'mono';
  rating: number; // PE number or mono lb
}

export interface Leader {
  material: 'fluoro' | 'nylon';
  lb: number;
  lengthM: number;
}

export interface PaternosterRig {
  kind: 'paternoster';
  hooks: 1 | 2 | 3;
  swivelToTopCm: number;
  hookSpacingCm: number;
  snoodCm: number;
  bottomHookToSinkerCm: number;
  hookSize: string; // '3/0' | '4/0' | '5/0' circle
  bait: string[]; // per hook
  sinkerOz: number; // 1–16
  weakLink: { on: boolean; cm: number; lb: number };
  wire: { on: boolean; cm: number }; // D5
}

export interface FloatRig {
  kind: 'float';
  stopperToBaitM: number; // 2–5
  ballSinkerOz: number; // 0.5–1
  wire: { on: boolean; cm: number }; // 15–20
  hookSize: string; // 4/0–6/0
  liveBait: 'selar' | 'tamban';
}

export interface JigRig {
  kind: JigKind;
  jigGrams: number;
  material: WeightMaterial;
  colour: string;
  assist: 'front' | 'front+tail';
}

/** CP9d squid jig (egi). grade = 号 size; sink only for casting; sinkerG = clip-on tip-run sinker (0 for casting). */
export type EgiGrade = 2 | 2.5 | 3 | 3.5 | 4;
export type EgiSink = 'shallow' | 'standard' | 'deep';
export interface EgiRig {
  kind: 'egi';
  method: 'cast' | 'tiprun';
  grade: EgiGrade;
  sink: EgiSink;
  sinkerG: number;
}

export type Rig = PaternosterRig | FloatRig | JigRig | EgiRig;

export interface Tackle {
  rodId: RodId;
  reelId: ReelId;
  main: MainLine;
  leader: Leader;
  spoolM: number; // metres of main line on the reel
}

export interface AppState {
  v: 1;
  conditions: Conditions;
  rig: Rig;
  tackle: Tackle;
}

export type Level = 'ok' | 'warn' | 'bad';

export interface CheckResult {
  id: string;
  level: Level;
  title: string;
  detail: string;
}

// ---- Data types ----

export type RodId = 'micro' | 'spj' | 'speed' | 'tai' | 'bottom' | 'livebait' | 'eging' | 'tiprun';
export type ReelId = 'sp3000' | 'sp4000' | 'sp6000' | 'sp8000' | 'oh-small' | 'oh-mid';

export interface Range {
  min: number;
  max: number;
}

export interface RodType {
  id: RodId;
  name: string;
  lengthFt: string;
  reel: 'spinning' | 'overhead' | 'either';
  pe: Range;
  weightG: Range;
  weightNote: string;
  power: string;
  action: string;
  bestFor: string;
}

export interface ReelType {
  id: ReelId;
  name: string;
  type: 'spinning' | 'overhead';
  capacities: { pe: number; m: number }[];
}

export type SpeciesGroup = 'reef' | 'small' | 'pelagic' | 'squid' | 'rays';
export type SizeClass = 'small' | 'medium' | 'large';
export type SpeciesKind = 'fish' | 'ray' | 'shark' | 'cephalopod';

export interface Species {
  id: string;
  /** label shown in the app (the local name anglers use around Batam); see displayName() for duplicates */
  name: string;
  /** the local name is uncertain for Batam → rendered with "(name varies)" (SPECIES.md "?") */
  nameVaries?: true;
  /** kept = english (alias; the UI used it before CP7) */
  local: string;
  english: string;
  /** "Uroteuthis spp." / "Sepiidae" only with sciGroup (genus/family entry; the photo caption names the pictured species) */
  sci: string;
  sciGroup?: true;
  kind: SpeciesKind;
  /** designer target: picker, species advice, presets, share. false = Fish tab only (know-and-release, or no rig yet) */
  target: boolean;
  group: SpeciesGroup;
  /** targets only (SPECIES.md size rule) */
  size?: SizeClass;
  zone: 'bottom' | 'mid' | 'surface';
  needsWire: boolean;
  rigs: RigKind[];
  colours: string[]; // JIG_COLOURS ids, best first (PLAN 4.Y); empty = no colour advice
  /** side-view drawing params (fish + shark, src/fish/render.ts); rays and cephalopods use `art` */
  fish?: FishParams;
  /** CP9c top-view ray / cephalopod drawing params (src/fish/render-ray.ts, render-ceph.ts) */
  art?: RayParams | CephParams;
}

export type Zone = Species['zone'];

export interface Preset {
  id: string;
  label: string;
  conditions: Conditions;
  rig: Rig;
  tackle: Tackle;
}

export type Route = 'designer' | 'tackle' | 'fish' | 'guide';
