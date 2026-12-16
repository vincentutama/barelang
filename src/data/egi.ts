// CP9d egi (squid jig) data. Facts: .agent/SPECIES.md "CP9-D" (manufacturer tables; every number is approx. in the UI).
import type { EgiGrade, EgiRig, EgiSink } from '../types';
import { TIPRUN_SINKER_STEPS } from '../physics';

export { TIPRUN_SINKER_STEPS };

export interface EgiRow {
  grade: EgiGrade;
  sink: EgiSink;
  /** grams; null = not found in the sources (2.0) */
  g: number | null;
  /** seconds per metre of free fall */
  spm: number;
}

/** Casting egi: Yamashita Egi-Oh K (2.0 = Egi-Oh Q LIVE, 6.5–7.0 s/m → 6.75; deep = Egi-Oh K Kuroshio SP). */
export const EGI_CAST: readonly EgiRow[] = [
  { grade: 2, sink: 'standard', g: null, spm: 6.75 },
  { grade: 2.5, sink: 'standard', g: 11, spm: 5.0 },
  { grade: 3, sink: 'standard', g: 15, spm: 3.0 },
  { grade: 3.5, sink: 'standard', g: 22, spm: 3.0 },
  { grade: 4, sink: 'standard', g: 26, spm: 3.0 },
  { grade: 3, sink: 'shallow', g: 15, spm: 6.0 },
  { grade: 3.5, sink: 'shallow', g: 20, spm: 6.0 },
  { grade: 4, sink: 'shallow', g: 24, spm: 6.0 },
  { grade: 3.5, sink: 'deep', g: 25, spm: 2.0 },
];

/** Tip-run (TR) egi weights: 3.0 ≈ 21 g (Egi-Oh TR listing), 3.5 = 30 g (most TR egi). */
export const TR_EGI_G: Readonly<Record<3 | 3.5, number>> = { 3: 21, 3.5: 30 };

export const EGI_GRADES: readonly EgiGrade[] = [2, 2.5, 3, 3.5, 4];
export const TIPRUN_GRADES: readonly EgiGrade[] = [3, 3.5];
export const EGI_SINKS: readonly EgiSink[] = ['shallow', 'standard', 'deep'];
export const EGI_SINK_LABELS: Record<EgiSink, string> = { shallow: 'Shallow', standard: 'Standard', deep: 'Deep' };
export const EGI_METHOD_LABELS: Record<EgiRig['method'], string> = { cast: 'Casting (eging)', tiprun: 'Boat tip-run' };

/** Spread note (other brands) and the tip-run rule of thumb, shown with the numbers. */
export const EGI_SPREAD_NOTE = 'other brands: 2.5 5.3 · 3.0 3.7 · 3.5 3.2 s/m (Duel)';
export const TIPRUN_RULE = 'Yamashita: sinker ≈ depth × 1 g, line at 45°';

/** Sink types that exist for a grade (shallow 3.0–4.0, deep 3.5 only). */
export function sinksFor(grade: EgiGrade): EgiSink[] {
  return EGI_SINKS.filter((k) => EGI_CAST.some((r) => r.grade === grade && r.sink === k));
}

/** The table row for a casting egi (falls back to the standard row of the grade). */
export function egiRow(grade: EgiGrade, sink: EgiSink): EgiRow {
  return EGI_CAST.find((r) => r.grade === grade && r.sink === sink) ?? EGI_CAST.find((r) => r.grade === grade && r.sink === 'standard')!;
}

/** Egi weight in grams (tip-run: the TR egi), or null when unknown (2.0). */
export function egiGrams(r: EgiRig): number | null {
  if (r.method === 'tiprun') return TR_EGI_G[r.grade === 3 ? 3 : 3.5];
  return egiRow(r.grade, r.sink).g;
}

/** Free-fall rate (s/m) of a casting egi; null for tip-run (TR egi + sinker: no sourced rate). */
export function egiSpm(r: EgiRig): number | null {
  return r.method === 'cast' ? egiRow(r.grade, r.sink).spm : null;
}

/** "5.0", "6.75" (s/m). */
export function spmText(spm: number): string {
  return spm.toFixed(spm % 0.5 ? 2 : 1);
}

/** "2.0", "2.5" … */
export function gradeText(g: number): string {
  return g.toFixed(1);
}

/** "Egi 2.5 · standard" / "TR egi 3.5". */
export function egiName(r: EgiRig): string {
  return r.method === 'tiprun' ? `TR egi ${gradeText(r.grade)}` : `Egi ${gradeText(r.grade)} · ${r.sink}`;
}

/** Fresh default egi for a method (step 14). */
export function defaultEgi(method: EgiRig['method'] = 'cast'): EgiRig {
  return method === 'tiprun'
    ? { kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 0 }
    : { kind: 'egi', method: 'cast', grade: 2.5, sink: 'standard', sinkerG: 0 };
}
