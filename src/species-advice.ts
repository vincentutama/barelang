// Species that do something (PLAN 4.Y): pure helpers, data-driven from species.ts. Nothing here changes state.
import type { AppState, Clarity, RigKind, Zone } from './types';
import { displayName, speciesById } from './data/species';
import { RIG_KINDS, RIG_LABELS, colourForClarity } from './data/rigs';

const ZONE_ORDER: readonly Zone[] = ['surface', 'mid', 'bottom'];

function selected(ids: string[]) {
  return ids.map((id) => speciesById(id)).filter((sp): sp is NonNullable<typeof sp> => !!sp);
}

/** kind → names of the selected species it suits (RIG_KINDS order; kinds suiting none are left out). */
export function rigFit(ids: string[]): Map<RigKind, string[]> {
  const sel = selected(ids);
  const out = new Map<RigKind, string[]>();
  for (const k of RIG_KINDS) {
    const names = sel.filter((sp) => sp.rigs.includes(k)).map(displayName);
    if (names.length) out.set(k, names);
  }
  return out;
}

/** The kind suiting the most selected species; null if nothing is selected or the current kind is already one of the best. */
export function suggestedRig(ids: string[], current: RigKind): RigKind | null {
  const fit = rigFit(ids);
  if (!fit.size) return null;
  const max = Math.max(...[...fit.values()].map((n) => n.length));
  const best = RIG_KINDS.filter((k) => (fit.get(k)?.length ?? 0) === max);
  return best.includes(current) ? null : (best[0] ?? null);
}

/** Unique target zones, surface → mid → bottom. */
export function targetZones(ids: string[]): Zone[] {
  const zs = new Set(selected(ids).map((sp) => sp.zone));
  return ZONE_ORDER.filter((z) => zs.has(z));
}

/** Depth band (m below the surface) of a zone. */
export function zoneBand(z: Zone, depthM: number): { fromM: number; toM: number } {
  const D = depthM;
  if (z === 'surface') return { fromM: 0, toM: Math.min(5, 0.25 * D) };
  if (z === 'mid') return { fromM: 0.25 * D, toM: 0.75 * D };
  return { fromM: Math.max(0.75 * D, D - 5), toM: D };
}

/** Names of the selected species in a zone. */
export function zoneNames(ids: string[], z: Zone): string[] {
  return selected(ids)
    .filter((sp) => sp.zone === z)
    .map(displayName);
}

/** Toothy species selected and no wire on. canAdd = the rig has a wire field (paternoster, float). */
export function wirePrompt(s: AppState): { names: string[]; canAdd: boolean } | null {
  const names = selected(s.conditions.species)
    .filter((sp) => sp.needsWire)
    .map(displayName);
  if (!names.length) return null;
  const r = s.rig;
  if ((r.kind === 'paternoster' || r.kind === 'float') && r.wire.on) return null;
  return { names, canAdd: r.kind === 'paternoster' || r.kind === 'float' };
}

/** Jig colours ranked: in both lists, then water only, then targets only. Within a group: the targets' order (first
 *  selected species first), then the clarity order. */
export function colourAdvice(clarity: Clarity, ids: string[]): { id: string; why: 'both' | 'water' | 'targets' }[] {
  const water = colourForClarity(clarity);
  const targets: string[] = [];
  for (const sp of selected(ids)) for (const c of sp.colours) if (!targets.includes(c)) targets.push(c);
  const rank = (id: string) => (targets.includes(id) ? targets.indexOf(id) : 100 + water.indexOf(id));
  const by = (a: string, b: string) => rank(a) - rank(b);
  const both = water.filter((c) => targets.includes(c)).sort(by);
  const wOnly = water.filter((c) => !targets.includes(c)).sort(by);
  const tOnly = targets.filter((c) => !water.includes(c)).sort(by);
  return [
    ...both.map((id) => ({ id, why: 'both' as const })),
    ...wOnly.map((id) => ({ id, why: 'water' as const })),
    ...tOnly.map((id) => ({ id, why: 'targets' as const })),
  ];
}

/** "Kerapu" / "Kerapu, Jenahak" / "Kerapu, Jenahak +2" / "". */
export function targetsText(ids: string[]): string {
  const names = selected(ids).map(displayName);
  if (names.length <= 2) return names.join(', ');
  return `${names.slice(0, 2).join(', ')} +${names.length - 2}`;
}

/** "A", "A and B", "A, B and C" */
function andList(names: string[]): string {
  return names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** "a slow pitch jig" / "an inchiku / tai rubber" */
export function rigPhrase(k: RigKind): string {
  const l = RIG_LABELS[k].toLowerCase();
  return `${/^[aeiou]/.test(l) ? 'an' : 'a'} ${l}`;
}

export interface SpeciesAdvice {
  suggest: { kind: RigKind; text: string; button: string } | null;
  wire: { text: string; canAdd: boolean; action: string } | null;
}

/** The (at most two) advice lines under the species tiles. */
export function speciesAdvice(s: AppState): SpeciesAdvice {
  const ids = s.conditions.species;
  const k = suggestedRig(ids, s.rig.kind);
  let suggest: SpeciesAdvice['suggest'] = null;
  if (k) {
    const names = rigFit(ids).get(k) ?? [];
    suggest = {
      kind: k,
      text: `${andList(names)} ${names.length > 1 ? 'are' : 'is'} best on ${rigPhrase(k)}.`,
      button: `Use ${RIG_LABELS[k].toLowerCase()}`,
    };
  }
  const w = wirePrompt(s);
  const wire = w
    ? {
        text: `${andList(w.names)} ${w.names.length > 1 ? 'bite' : 'bites'} through leader.`,
        canAdd: w.canAdd,
        action: w.canAdd ? 'Add wire trace' : 'Add a short wire ahead of the jig.',
      }
    : null;
  return { suggest, wire };
}


/** J3: the advice as one note sentence (wire first, then the rig), for the viewer note when physics has nothing to say. */
export function adviceNote(s: AppState): string {
  const parts: string[] = [];
  const w = wirePrompt(s);
  if (w) {
    parts.push(
      `${andList(w.names)} ${w.names.length > 1 ? 'bite' : 'bites'} through leader: ${w.canAdd ? 'add a wire trace (Rig panel)' : 'add a short wire ahead of the jig'}.`,
    );
  }
  const k = suggestedRig(s.conditions.species, s.rig.kind);
  if (k) {
    const names = rigFit(s.conditions.species).get(k) ?? [];
    parts.push(`${andList(names)} ${names.length > 1 ? 'are' : 'is'} best on ${rigPhrase(k)} (Rig type).`);
  }
  return parts.join(' ');
}

/** J2: the viewer's Targets row: one tag per species "{Name}, {zone}", plus wire / best-rig tags. */
export function targetTags(s: AppState, maxSpecies = Infinity): { text: string; kind: 'species' | 'warn' | 'best' | 'more' }[] {
  // F1: warn first, then the best rig, then the species; species past maxSpecies fold into "+N more"
  const tags: { text: string; kind: 'species' | 'warn' | 'best' | 'more' }[] = [];
  if (wirePrompt(s)) tags.push({ text: 'Wire trace advised', kind: 'warn' });
  const k = suggestedRig(s.conditions.species, s.rig.kind);
  if (k) tags.push({ text: `Best: ${RIG_LABELS[k]}`, kind: 'best' });
  const sp = selected(s.conditions.species);
  const shown = Math.max(0, Math.min(sp.length, maxSpecies));
  for (const x of sp.slice(0, shown)) tags.push({ text: `${displayName(x)}, ${x.zone}`, kind: 'species' });
  if (shown < sp.length) tags.push({ text: `+${sp.length - shown} more`, kind: 'more' });
  return tags;
}
