// CP9d egi (squid jig): the label and the water-view pieces (entry). The close-up drawing is egi-closeup.ts, a lazy
// chunk (entry budget) that closeup.ts loads on demand. Same SVG rules as every diagram.
import type { EgiRig } from '../types';
import { egiGrams, egiSpm, gradeText, spmText } from '../data/egi';
import { COLOURS, line, n } from './shared';

export const EGI_HI = '#F2A36B';
export const EGI_LO = '#B5582E';

/** "Egi 2.5 · standard · ≈ 11 g · ≈ 5.0 s/m" / "TR egi 3.5 · ≈ 30 g" (every number approx.). */
export function egiLabel(r: EgiRig): string {
  const g = egiGrams(r);
  if (r.method === 'tiprun') return `TR egi ${gradeText(r.grade)} · ≈ ${g} g`;
  const spm = egiSpm(r)!;
  return `Egi ${gradeText(r.grade)} · ${r.sink}${g !== null ? ` · ≈ ${g} g` : ''} · ≈ ${spmText(spm)} s/m`;
}

// ---- water-view pieces ----

/** Jetty (pelantar) deck on the waterline at y, from x = 0 to x2, with posts down to the seabed. */
export function jetty(x2: number, y: number, seabedY: number): string {
  let s = '';
  for (const x of [14, 44, x2 - 10]) s += `<rect x="${n(x)}" y="${n(y - 6)}" width="5" height="${n(seabedY - y + 6)}" fill="#5A4A3A"/>`;
  s += `<rect x="0" y="${n(y - 14)}" width="${n(x2)}" height="8" fill="#8A6E50" stroke="#C9B8A8" stroke-width="1"/>`;
  return s;
}

/** Seagrass blades on the seabed between x1 and x2 (egi water view; squid and cuttlefish hunt along its edges). */
export function seagrass(x1: number, x2: number, seabedY: number): string {
  let d = '';
  let i = 0;
  for (let x = x1 + 6; x < x2 - 4; x += 9, i++) {
    const h = 16 + ((i * 7) % 3) * 7;
    const lean = i % 2 ? 4 : -3;
    d += `M${n(x)} ${n(seabedY)} Q${n(x + lean)} ${n(seabedY - h * 0.6)} ${n(x + lean * 1.6)} ${n(seabedY - h)} `;
  }
  return `<path d="${d.trim()}" fill="none" stroke="#3E8E5A" stroke-width="3" stroke-linecap="round"/>`;
}

/** Small side-view egi for the water view, nose at (x, y), pointing left and slightly up. */
export function miniEgi(x: number, y: number): string {
  return (
    `<path d="M${n(x)} ${n(y)} Q${n(x + 6)} ${n(y - 7)} ${n(x + 20)} ${n(y - 3)} L${n(x + 22)} ${n(y + 2)} Q${n(x + 8)} ${n(y + 5)} ${n(x)} ${n(y)} Z" fill="${EGI_HI}" stroke="${COLOURS.white}" stroke-opacity="0.6" stroke-width="1"/>` +
    line(x + 22, y - 0.5, x + 27, y - 0.5, COLOURS.metal, 1.5)
  );
}
