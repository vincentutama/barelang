// Pure compatibility rules (spec §6, PLAN CP2). No DOM.
import type { AppState, CheckResult, EgiRig, Level, Rig, RigKind, RodType, WeightMaterial } from '../types';
import {
  egiFallSeconds,
  leanAngle,
  OZ,
  recommendJigGrams,
  recommendSinkerOz,
  recommendTipRunSinkerG,
  dragSettingKg,
  withinLimit,
} from '../physics';
import type { LeanResult } from '../physics';
import { LEADER_LB, PE_TABLE, mainBreakLb, mainDiameterMm, peEquivalent } from '../data/lines';
import { RODS, rodById } from '../data/rods';
import { CURRENTS, limitDeg } from '../data/rigs';
import { displayName, speciesById } from '../data/species';
import { egiGrams, egiName, egiSpm, gradeText, spmText } from '../data/egi';
import { reelById } from '../data/reels';

export const CHECK_TITLES = {
  'rod-weight': 'Rod weight range',
  'rod-pe': 'Line vs rod',
  'leader-ratio': 'Leader to main line',
  'weak-link': 'Weak link',
  'snood-tangle': 'Snood tangle',
  lean: 'Line lean',
  capacity: 'Reel capacity',
  wire: 'Wire trace',
  drag: 'Drag setting',
} as const;
export type CheckId = keyof typeof CHECK_TITLES;

const round2 = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number, dp = 1) => String(Number(n.toFixed(dp)));
const row = (id: CheckId, level: Level, detail: string): CheckResult => ({ id, level, title: CHECK_TITLES[id], detail });

// ---- State-level helpers (reused by the designer, CP3) ----

/** Weight on the end of the line. Sinkers and ball sinkers are always lead (D2). */
export function rigWeight(rig: Rig): { grams: number; material: WeightMaterial } | null {
  switch (rig.kind) {
    case 'paternoster':
      return { grams: rig.sinkerOz * OZ, material: 'lead' };
    case 'float':
      return { grams: rig.ballSinkerOz * OZ, material: 'lead' };
    case 'egi': {
      // egi (or TR egi) + clip-on sinker, as lead; the 2.0 egi has no sourced weight
      const g = egiGrams(rig);
      return g === null ? null : { grams: g + rig.sinkerG, material: 'lead' };
    }
    default:
      return { grams: rig.jigGrams, material: rig.material };
  }
}

function speedOf(state: AppState): number {
  return CURRENTS[state.conditions.current]?.ms ?? CURRENTS.moderate.ms;
}

/** Lean for the state's rig, or null when physics is N/A (float rig, D4; casting egi: it free-falls on a slack line). */
export function leanFor(state: AppState): LeanResult | null {
  if (state.rig.kind === 'float') return null;
  if (state.rig.kind === 'egi' && state.rig.method === 'cast') return null;
  const w = rigWeight(state.rig);
  if (!w) return null;
  return leanAngle(state.conditions.depthM, speedOf(state), mainDiameterMm(state.tackle.main), w.grams, w.material);
}

/** Recommended sinker (oz) or jig (g); null for float (D4). value null = nothing holds. */
export function recommendFor(state: AppState): { unit: 'oz' | 'g'; value: number | null } | null {
  const { rig } = state;
  const d = mainDiameterMm(state.tackle.main);
  const depth = state.conditions.depthM;
  const v = speedOf(state);
  if (rig.kind === 'float') return null;
  if (rig.kind === 'egi') {
    if (rig.method === 'cast') return null;
    // CP9d: the lightest TR sinker (g) that keeps the line within 45°
    return { unit: 'g', value: recommendTipRunSinkerG(depth, v, d, egiGrams(rig) ?? 0, 45) };
  }
  if (rig.kind === 'paternoster') return { unit: 'oz', value: recommendSinkerOz(depth, v, d, 30) };
  return { unit: 'g', value: recommendJigGrams(depth, v, d, rig.material, 25) };
}

/** Lean level for the UI colour and the `lean` check (D1, D6). null (N/A) → ok. */
export function leanLevel(lean: LeanResult | null, kind: RigKind): Level {
  if (lean === null) return 'ok';
  if (!lean.holds) return 'bad';
  if (withinLimit(lean.deg, limitDeg(kind))) return 'ok';
  if (kind === 'egi') return 'warn'; // CP9d step 18: tip-run over 45° = warn (only "no hold" is bad)
  return Math.round(lean.deg) <= 45 ? 'warn' : 'bad';
}

function rodOf(state: AppState): RodType {
  return rodById(state.tackle.rodId) ?? RODS[0]!;
}

function weightLabel(rig: Rig): string {
  if (rig.kind === 'paternoster') return `${fmt(rig.sinkerOz, 2)} oz sinker`;
  if (rig.kind === 'float') return `${fmt(rig.ballSinkerOz, 2)} oz ball sinker`;
  if (rig.kind === 'egi') return rig.sinkerG ? `${egiName(rig)} + ${rig.sinkerG} g sinker` : egiName(rig);
  return `${fmt(rig.jigGrams, 0)} g jig`;
}

// ---- Rules ----

/** CP9d step 18: the method's rod first, then the egi (+ sinker) grams against the rod's range (2.0: ok by grade). */
function egiRodWeight(state: AppState, rig: EgiRig): CheckResult {
  const rod = rodOf(state);
  const want = rig.method === 'cast' ? 'eging' : 'tiprun';
  const wantRod = rodById(want)!;
  const how = rig.method === 'cast' ? 'Casting an egi' : 'Tip-run';
  if (rod.id !== want)
    return row('rod-weight', 'warn', `${how} needs the ${wantRod.name} rod (${wantRod.lengthFt}, ${wantRod.power}). Pick it in Tackle.`);
  const w = rigWeight(rig);
  const { min, max } = rod.weightG;
  if (!w) return row('rod-weight', 'ok', `Egi ${gradeText(rig.grade)} suits the ${rod.name} rod (${rod.weightNote}).`);
  const what = `${weightLabel(rig)} (≈ ${fmt(w.grams, 0)} g, approx.)`;
  if (w.grams >= min && w.grams <= max) return row('rod-weight', 'ok', `${what} is inside the rod's ${min}–${max} g range.`);
  const dir = w.grams < min ? `Go up to at least ${min} g` : `Go down to ${max} g or less`;
  return row('rod-weight', 'warn', `${what} is outside the rod's ${min}–${max} g range. ${dir}.`);
}

function rodWeight(state: AppState): CheckResult {
  if (state.rig.kind === 'egi') return egiRodWeight(state, state.rig);
  const rod = rodOf(state);
  const w = rigWeight(state.rig)!.grams;
  const { min, max } = rod.weightG;
  const what = `${weightLabel(state.rig)} (${fmt(w, 0)} g)`;
  if (w >= min && w <= max) return row('rod-weight', 'ok', `${what} is inside the rod's ${min}–${max} g range.`);
  const dir = w < min ? `Go up to at least ${min} g` : `Go down to ${max} g or less`;
  const level: Level = w >= 0.85 * min && w <= 1.15 * max ? 'warn' : 'bad';
  return row('rod-weight', level, `${what} is outside the rod's ${min}–${max} g range. ${dir}, or pick a different rod.`);
}

function peIndex(p: number): number {
  let best = 0;
  PE_TABLE.forEach((r, i) => {
    if (Math.abs(r.pe - p) < Math.abs(PE_TABLE[best]!.pe - p)) best = i;
  });
  return best;
}

function rodPe(state: AppState): CheckResult {
  const rod = rodOf(state);
  const { main } = state.tackle;
  const p = peEquivalent(main);
  const { min, max } = rod.pe;
  const name = main.kind === 'mono' ? `Your mono ${main.rating} lb ≈ PE ${p}` : `PE ${p}`;
  const range = `PE ${min}–${max}`;
  if (p >= min && p <= max) return row('rod-pe', 'ok', `${name} suits this rod (${range}).`);
  const i = peIndex(p);
  const inRange = (j: number) => {
    const r = PE_TABLE[j];
    return r !== undefined && r.pe >= min && r.pe <= max;
  };
  const target = PE_TABLE.filter((r) => r.pe >= min && r.pe <= max);
  const suggest = p > max ? target[target.length - 1] : target[0];
  const fix = suggest ? `Use PE ${suggest.pe}` : 'Pick a rod that matches the line';
  const level: Level = inRange(i - 1) || inRange(i + 1) ? 'warn' : 'bad';
  return row('rod-pe', level, `${name} is outside this rod's ${range}. ${fix}, or pick a different rod.`);
}

/** CP9d step 18: eging leaders are 1.5–3 号 (≈ 6–12 lb), 0.5–1.5 m. */
function egiLeader(state: AppState): CheckResult {
  const { leader } = state.tackle;
  const base = `${leader.lb} lb ${leader.material} leader, ${leader.lengthM} m.`;
  const lbLevel: Level = leader.lb <= 12 ? 'ok' : leader.lb < 20 ? 'warn' : 'bad';
  const lenLevel: Level = leader.lengthM <= 1.5 ? 'ok' : 'warn';
  const notes: string[] = [];
  if (lbLevel !== 'ok') notes.push('Heavier than the 1.5–3 号 eging leader: use 6–12 lb (approx.).');
  if (lenLevel !== 'ok') notes.push('Longer than the usual 0.5–1.5 m.');
  const level: Level = lbLevel === 'bad' ? 'bad' : lbLevel === 'warn' || lenLevel === 'warn' ? 'warn' : 'ok';
  if (level === 'ok') return row('leader-ratio', 'ok', `${base} Right for eging (1.5–3 号, 0.5–1.5 m).`);
  return row('leader-ratio', level, `${base} ${notes.join(' ')}`);
}

function leaderRatio(state: AppState): CheckResult {
  if (state.rig.kind === 'egi') return egiLeader(state);
  const { leader, main } = state.tackle;
  const mainLb = mainBreakLb(main);
  const r = round2(leader.lb / mainLb);
  const base = `${leader.lb} lb leader on ~${mainLb} lb main line (×${r}).`;
  if (r >= 1 && r <= 1.5) return row('leader-ratio', 'ok', `${base} Good balance.`);
  const good = LEADER_LB.filter((lb) => round2(lb / mainLb) >= 1 && round2(lb / mainLb) <= 1.5);
  const level: Level = (r >= 0.8 && r < 1) || (r > 1.5 && r <= 2) ? 'warn' : 'bad';
  if (r < 1) {
    const fix = good.length ? `Go up to ${good[0]} lb leader` : 'Use a heavier leader';
    return row('leader-ratio', level, `${base} The leader is weaker than the main line. ${fix}.`);
  }
  const fix = good.length ? `Drop to ${good[good.length - 1]} lb leader, or use heavier braid` : 'Use heavier braid';
  return row('leader-ratio', level, `${base} The leader is much stronger than the main line, so the braid breaks first. ${fix}.`);
}

function weakLink(state: AppState): CheckResult {
  const { rig } = state;
  if (rig.kind === 'egi') return row('weak-link', 'ok', 'Not used on an egi.');
  if (rig.kind !== 'paternoster') return row('weak-link', 'ok', 'No weak link on this rig.');
  if (!rig.weakLink.on)
    return row('weak-link', 'warn', 'No weak link: a snagged sinker costs the whole rig. Turn it on, ~20 cm of lighter line.');
  const maxLb = 0.6 * Math.min(state.tackle.leader.lb, mainBreakLb(state.tackle.main));
  if (rig.weakLink.lb < maxLb)
    return row('weak-link', 'ok', `${rig.weakLink.lb} lb weak link breaks before the leader and main line (limit ${fmt(maxLb)} lb).`);
  const use = Math.ceil(maxLb / 5) * 5 - 5;
  const fix = use > 0 ? `Use ${use} lb or less` : `Use line lighter than ${fmt(maxLb)} lb`;
  return row('weak-link', 'bad', `${rig.weakLink.lb} lb weak link won't break first (must be under ${fmt(maxLb)} lb). ${fix}.`);
}

function snoodTangle(state: AppState): CheckResult {
  const { rig } = state;
  if (rig.kind === 'egi') return row('snood-tangle', 'ok', 'Not used on an egi.');
  if (rig.kind !== 'paternoster') return row('snood-tangle', 'ok', 'Not applicable: no snoods on this rig.');
  if (rig.hooks === 1) return row('snood-tangle', 'ok', 'Not applicable: a single hook cannot tangle with another.');
  const r = rig.snoodCm / rig.hookSpacingCm;
  const base = `${rig.snoodCm} cm snoods on ${rig.hookSpacingCm} cm spacing.`;
  const safe = Math.floor((rig.hookSpacingCm * 0.5 - 0.001) / 5) * 5;
  if (r < 0.5) return row('snood-tangle', 'ok', `${base} The hooks can't reach each other.`);
  const fix = `Shorten snoods to ${safe} cm or less, or space the hooks further apart.`;
  return row('snood-tangle', r <= 0.6 ? 'warn' : 'bad', `${base} Snoods may tangle. ${fix}`);
}

function thinnerLineThatWorks(state: AppState, grams: number, material: WeightMaterial): number | null {
  const d = mainDiameterMm(state.tackle.main);
  const lim = limitDeg(state.rig.kind);
  const thinner = PE_TABLE.filter((r) => r.diameterMm < d).reverse();
  for (const r of thinner) {
    const l = leanAngle(state.conditions.depthM, speedOf(state), r.diameterMm, grams, material);
    if (l.holds && withinLimit(l.deg, lim)) return r.pe;
  }
  return null;
}

function leanCheck(state: AppState): CheckResult {
  const { rig } = state;
  if (rig.kind === 'float')
    return row(
      'lean',
      'ok',
      `Not applicable: the float holds the bait at ${fmt(rig.stopperToBaitM)} m; let it drift back with the current.`,
    );
  if (rig.kind === 'egi') return egiLean(state, rig);
  const lean = leanFor(state)!;
  const level = leanLevel(lean, rig.kind);
  const lim = limitDeg(rig.kind);
  const rec = recommendFor(state);
  const w = rigWeight(rig)!;
  const pe = thinnerLineThatWorks(state, w.grams, w.material);
  const fixes: string[] = [];
  if (rec?.value != null) fixes.push(`go up to ${rec.value} ${rec.unit}`);
  if (pe !== null) fixes.push(`drop to PE ${pe}`);
  const fix = fixes.length
    ? fixes.join(', or ').replace(/^./, (c) => c.toUpperCase()) + '.'
    : 'Nothing in range holds here: try thinner braid or wait for slack tide.';
  if (!lean.holds) return row('lean', 'bad', `The ${weightLabel(rig)} can't hold bottom in this current. ${fix}`);
  const deg = Math.round(lean.deg);
  const nums = `${deg}° from vertical, ${fmt(lean.lineOutM)} m of line out.`;
  if (level === 'ok') return row('lean', 'ok', `${nums} Within the ${lim}° limit.`);
  return row('lean', level, `${nums} Over the ${lim}° limit${level === 'bad' ? ' by a lot' : ''}. ${fix}`);
}

/** CP9d step 18: casting = free fall time (approx.); tip-run = the 45° line (Yamashita), else the lightest TR sinker. */
function egiLean(state: AppState, rig: EgiRig): CheckResult {
  if (rig.method === 'cast') {
    const spm = egiSpm(rig)!;
    const t = egiFallSeconds(state.conditions.depthM, spm);
    return row('lean', 'ok', `Free fall ≈ ${fmt(t, 0)} s to the bottom (${spmText(spm)} s/m, approx.). No lean limit while casting.`);
  }
  const lean = leanFor(state)!;
  const rec = recommendFor(state);
  const fix =
    rec?.value != null
      ? rec.value > rig.sinkerG
        ? `Clip on a ${rec.value} g TR sinker (approx.), or ask the boat which weight to use.`
        : 'Ask the boat which weight to use.'
      : 'Nothing up to 60 g holds: try thinner braid, or wait for slower water.';
  if (!lean.holds) return row('lean', 'bad', `The ${weightLabel(rig)} can't get down in this current. ${fix}`);
  const deg = Math.round(lean.deg);
  const nums = `${deg}° from vertical, ${fmt(lean.lineOutM)} m of line out (approx.).`;
  if (withinLimit(lean.deg, 45)) return row('lean', 'ok', `${nums} Within the 45° tip-run line.`);
  return row('lean', 'warn', `${nums} Over the 45° tip-run line. ${fix}`);
}

function capacity(state: AppState): CheckResult {
  if (state.rig.kind === 'egi' && reelById(state.tackle.reelId)?.type === 'overhead')
    return row('capacity', 'warn', 'Eging uses a 2500–3000 spinning reel: pick Spinning 3000.');
  const depth = state.conditions.depthM;
  const lean = leanFor(state);
  const base = state.rig.kind === 'float' ? depth : lean && lean.holds ? lean.lineOutM : 2 * depth;
  const spool = state.tackle.spoolM;
  const need = Math.ceil(base + 150);
  const msg = `${spool} m on the spool (approx.); about ${fmt(base, 0)} m goes out, so aim for ${need} m or more.`;
  if (spool >= base + 150) return row('capacity', 'ok', msg);
  const level: Level = spool >= base + 100 ? 'warn' : 'bad';
  return row('capacity', level, `${msg} A big fish could spool you: add line or use a bigger reel.`);
}

function wire(state: AppState): CheckResult {
  const toothy = state.conditions.species
    .map((id) => speciesById(id))
    .filter((s) => s?.needsWire)
    .map((s) => displayName(s!));
  const needed = toothy.length > 0;
  const { rig } = state;
  if (rig.kind === 'egi') return row('wire', 'ok', 'Not used on an egi.');
  if (rig.kind === 'float' || rig.kind === 'paternoster') {
    if (rig.wire.on) return row('wire', 'ok', `Wire trace on (${rig.wire.cm} cm).`);
    if (!needed) return row('wire', 'ok', 'No toothy species selected, so no wire needed.');
    return row('wire', 'warn', `${toothy.join(' and ')} will bite through the leader. Turn on a 15–20 cm wire trace.`);
  }
  if (!needed) return row('wire', 'ok', 'No toothy species selected, so no wire needed.');
  return row('wire', 'ok', `${toothy.join(' and ')} selected: add a short wire ahead of the jig, or accept some bite-offs.`);
}

function drag(state: AppState): CheckResult {
  const breakLb = Math.min(mainBreakLb(state.tackle.main), state.tackle.leader.lb);
  const { low, high } = dragSettingKg(breakLb);
  return row('drag', 'ok', `Set drag to ${low.toFixed(1)}–${high.toFixed(1)} kg (approx.)`);
}

/** Exactly 9 rows, in a fixed order. */
export function runChecks(state: AppState): CheckResult[] {
  return [
    rodWeight(state),
    rodPe(state),
    leaderRatio(state),
    weakLink(state),
    snoodTangle(state),
    leanCheck(state),
    capacity(state),
    wire(state),
    drag(state),
  ];
}
