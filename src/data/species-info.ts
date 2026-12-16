// Fish tab (glossary) facts — transcribed from .agent/SPECIES.md section B (PLAN 4.CP7) + "CP9 additions" (CP9b). Lazy:
// imported ONLY by the Fish view (7c), never by the entry chunk. "typical" = what a Barelang boat angler usually lands (typical catch,
// approx.); "max" = published maximum. Names marked `uncertain` render with "(name varies)", never as fact.

/** IUCN Red List status (+ CITES + Indonesian protection), as checked in SPECIES.md CP9 (2026-12). */
export interface Status {
  iucn: 'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'DD';
  year: number;
  cites?: 'I' | 'II';
  local: string;
  checked: '2026-12';
}

/** A species it is easy to confuse with, and how to tell them apart (`id` = linked when it has its own page). */
export interface Lookalike {
  id?: string;
  name: string;
  tell: string;
}

export interface SpeciesInfo {
  id: string;
  family: string;
  names: { name: string; region: 'MY' | 'ID' | 'Riau' | 'anglers'; uncertain?: true }[];
  /** Muted remark at the end of the "Also called" line (e.g. no local name found). */
  namesNote?: string;
  typicalKg: [number, number];
  typicalCm?: [number, number];
  maxCm: number;
  maxKg: number | null;
  maxNote?: string;
  depthM?: [number, number];
  habitat: string;
  idFeatures: string;
  behaviour: string;
  fishing: string;
  handling: string;
  season?: string;
  risks: { teeth?: true; spines?: 'sharp' | 'venomous'; scutes?: true; ciguatera?: 'reported' | 'large-fish' | 'look-alike' };
  sources: { label: string; url: string }[];
  status?: Status;
  lookalikes?: Lookalike[];
  /** a note on the scientific name (synonyms, group entries) shown under the title */
  sciNote?: string;
  /** sciGroup entries: the named species the photo shows */
  photoSpecies?: string;
}

/** Every target / squid page, by id (tests and dev scripts only: the app loads one module per page via loadInfo). */
const MODS = import.meta.glob<{ default: SpeciesInfo }>('./info/*.ts', { eager: true });
export const SPECIES_INFO: Readonly<Record<string, SpeciesInfo>> = Object.fromEntries(
  Object.values(MODS).map((m) => [m.default.id, m.default]),
);
