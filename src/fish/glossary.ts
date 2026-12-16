// Fish tab helpers (PLAN 4.CP7 7c) — pure. Imported only by views/fish.ts (lazy chunk with species-info.ts).
import type { Species, SpeciesGroup } from '../types';
import { SPECIES_GROUPS, speciesById } from '../data/species';
import { SPECIES_INFO, type SpeciesInfo } from '../data/species-info';

export type FishFilter = 'all' | SpeciesGroup;

/** Lower case, accents stripped ("Ikan Kérapu" → "ikan kerapu"). */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Every species in glossary (group) order. */
export function glossaryOrder(): Species[] {
  return SPECIES_GROUPS.flatMap((g) => g.ids.map((id) => speciesById(id)!));
}

/** Search name, English, scientific and other names (case/diacritic-insensitive), then the group filter. */
export function filterSpecies(q: string, group: FishFilter = 'all'): Species[] {
  const needle = fold(q.trim());
  return glossaryOrder().filter((sp) => {
    if (group !== 'all' && sp.group !== group) return false;
    if (!needle) return true;
    const other = SPECIES_INFO[sp.id]?.names.map((n) => n.name) ?? [];
    return [sp.name, sp.english, sp.sci, ...other].some((t) => fold(t).includes(needle));
  });
}

/** Trim to ≤ 2 decimals without trailing zeros: 0.5 → "0.5", 16 → "16", 7.9 → "7.9". */
const num = (n: number) => String(Math.round(n * 100) / 100);

/** Typical weight range: "100–300 g" (upper < 1 kg), else "1–4 kg" / "0.5–3 kg". */
export function fmtWeight([lo, hi]: readonly [number, number]): string {
  if (hi < 1) return `${num(lo * 1000)}–${num(hi * 1000)} g`;
  return `${num(lo)}–${num(hi)} kg`;
}

/** Max reported: "120 cm, 16 kg" or "80 cm" (no published weight). */
export function fmtMax(info: Pick<SpeciesInfo, 'maxCm' | 'maxKg'>): string {
  return info.maxKg === null ? `${num(info.maxCm)} cm` : `${num(info.maxCm)} cm, ${num(info.maxKg)} kg`;
}

/** Handling risk tags, shown in --warn. */
export function riskTags(info: Pick<SpeciesInfo, 'risks'>): string[] {
  const r = info.risks;
  const out: string[] = [];
  if (r.teeth) out.push('Sharp teeth');
  if (r.spines === 'venomous') out.push('Venomous spines');
  else if (r.spines === 'sharp') out.push('Sharp spines');
  if (r.scutes) out.push('Sharp scutes');
  if (r.ciguatera === 'reported') out.push('Ciguatera reported');
  else if (r.ciguatera === 'large-fish') out.push('Ciguatera in large fish');
  else if (r.ciguatera === 'look-alike') out.push('Ciguatera look-alike');
  return out;
}

/** Previous / next species in glossary order (wraps around). */
export function neighbours(id: string): { prev: string; next: string } {
  const ids = SPECIES_GROUPS.flatMap((g) => g.ids);
  const i = Math.max(0, ids.indexOf(id));
  return { prev: ids[(i - 1 + ids.length) % ids.length]!, next: ids[(i + 1) % ids.length]! };
}
