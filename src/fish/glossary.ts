// Fish tab helpers (PLAN 4.CP7 7c + CP9b) — pure. Imported only by views/fish.ts (lazy fish chunk). CP9e E1: the list and
// the search use the small SPECIES_INDEX; a page's full facts come from loadEntryInfo (one lazy module per species, the
// release chunk for know-and-release pages).
import type { Species, SpeciesGroup } from '../types';
import { SPECIES_GROUPS, speciesById } from '../data/species';
import type { SpeciesInfo, Status } from '../data/species-info';
import { SPECIES_INDEX } from '../data/species-index';
import { releaseById, type ReleaseInfo } from '../data/species-release';

export type FishFilter = 'all' | SpeciesGroup;

/** Lower case, accents stripped ("Ikan Kérapu" → "ikan kerapu"). */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Any Fish-tab entry: the 31 of species.ts or the 9 know-and-release. */
export function entryById(id: string): Species | undefined {
  return speciesById(id) ?? releaseById(id);
}

/** Fish-tab facts: a target / squid page, or a know-and-release page. */
export type EntryInfo = { release: false; info: SpeciesInfo } | { release: true; info: ReleaseInfo };

/** The release chunk: know-and-release facts + the ray renderer (CP9e E1). */
export const loadRelease = () => import('./release');

const INFO = import.meta.glob<{ default: SpeciesInfo }>('../data/info/*.ts');

/** A page's full facts: one small lazy module per target / squid, the release chunk for the 9 release entries. */
export async function loadEntryInfo(id: string): Promise<EntryInfo | undefined> {
  if (releaseById(id)) {
    const r = (await loadRelease()).RELEASE_INFO[id];
    return r ? { release: true, info: r } : undefined;
  }
  const f = INFO[`../data/info/${id}.ts`];
  return f ? { release: false, info: (await f()).default } : undefined;
}

/** Every entry in glossary (group) order. */
export function glossaryOrder(): Species[] {
  return SPECIES_GROUPS.flatMap((g) => g.ids.map((id) => entryById(id)!));
}

/** Search name, English, scientific and other names (case/diacritic-insensitive), then the group filter. */
export function filterSpecies(q: string, group: FishFilter = 'all'): Species[] {
  const needle = fold(q.trim());
  return glossaryOrder().filter((sp) => {
    if (group !== 'all' && sp.group !== group) return false;
    if (!needle) return true;
    const other = SPECIES_INDEX[sp.id]?.names ?? [];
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

const IUCN_WORD: Record<Status['iucn'], string> = {
  LC: 'Least Concern',
  NT: 'Near Threatened',
  VU: 'Vulnerable',
  EN: 'Endangered',
  CR: 'Critically Endangered',
  DD: 'Data Deficient',
};

/** "EN · Endangered" (never colour alone). */
export function statusText(s: Pick<Status, 'iucn'>): string {
  return `${s.iucn} · ${IUCN_WORD[s.iucn]}`;
}

/** Card badge only for a threatened status (not LC / DD). */
export function showBadge(s: Pick<Status, 'iucn'> | undefined): boolean {
  return !!s && s.iucn !== 'LC' && s.iucn !== 'DD';
}

/** "IUCN Red List: EN · Endangered (2020) · CITES Appendix II" */
export function statusLine(s: Status): string {
  return `IUCN Red List: ${statusText(s)} (${s.year})${s.cites ? ` · CITES Appendix ${s.cites}` : ''}`;
}

/** Previous / next entry in glossary order (wraps around). */
export function neighbours(id: string): { prev: string; next: string } {
  const ids = SPECIES_GROUPS.flatMap((g) => g.ids);
  const i = Math.max(0, ids.indexOf(id));
  return { prev: ids[(i - 1 + ids.length) % ids.length]!, next: ids[(i + 1) % ids.length]! };
}
