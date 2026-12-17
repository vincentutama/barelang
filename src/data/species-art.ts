// Drawing params of the designer targets (CP10: moved out of species.ts). species.ts is in the entry chunk; these are only
// read by the lazy renderer (sprite, swim tank), so they ride in the render chunk and the entry stays ≤ 45 kB gz.
// Fish: side view, src/fish/render.ts (normalised space in fish/params.ts). Cephalopods: `art`, src/fish/render-ceph.ts.
// Release species (rays, shark) keep their params inline in species-release.ts (already lazy).
import type { Species } from '../types';
import type { CephParams, FishParams } from '../fish/params';

export interface Art {
  fish?: FishParams;
  art?: CephParams;
}
const f = (fish: FishParams): Art => ({ fish });

/** By species id, SPECIES order. */
export const SPECIES_ART: Readonly<Record<string, Art>> = {
  'orange-spotted-grouper': f(
    { depth: 0.29, peak: 0.4, nose: 0.55, brow: 0.05, mouth: 'large', tail: 'rounded', tailSize: 0.85, ped: 0.11, eye: 0.04,
      dorsal: [[0.28, 0.9, 0.06, 0.6]], anal: [0.66, 0.88, 0.08], pec: 0.14,
      c: { back: '#6E5E44', mid: '#A8946E', belly: '#DCD0B4', fin: '#5E4E36' },
      marks: [{ k: 'bars', n: 4, from: 0.3, to: 0.95, w: 6, c: '#3E3222', a: 0.45, slant: 4 }, { k: 'spots', gap: 4.8, r: 0.95, c: '#C9783A', a: 0.9 }] },
  ),
  'malabar-red-snapper': f(
    { depth: 0.38, peak: 0.36, nose: 0.4, brow: -0.45, mouth: 'large', tail: 'truncate', ped: 0.1, eye: 0.045,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#B23A32', mid: '#D45C4A', belly: '#F2A890', fin: '#C4443A' }, marks: [] },
  ),
  jenahak: f(
    { depth: 0.36, peak: 0.38, nose: 0.42, brow: -0.1, mouth: 'large', tail: 'emarginate', ped: 0.1, eye: 0.045,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#A88A40', mid: '#CDB470', belly: '#F2EAD0', fin: '#D8B050' },
      marks: [{ k: 'stripes', n: 8, w: 0.9, c: '#9A5A2A', a: 0.55 }, { k: 'blotch', x: 0.66, y: -0.3, rx: 3.4, c: '#1A1A1A', a: 0.75 }] },
  ),
  gerut: f(
    { depth: 0.33, peak: 0.36, nose: 0.75, brow: 0.45, mouth: 'small', tail: 'emarginate', ped: 0.1, eye: 0.045,
      dorsal: [[0.3, 0.86, 0.09, 0.55]], anal: [0.68, 0.84, 0.09],
      c: { back: '#7E8452', mid: '#B4B88E', belly: '#EEF0E6', fin: '#8C8E62' },
      marks: [{ k: 'bars', n: 9, from: 0.25, to: 0.95, w: 2.2, c: '#5E6438', a: 0.22 }] },
  ),
  kaci: f(
    { depth: 0.38, peak: 0.32, nose: 0.8, brow: 0.7, mouth: 'small', lips: true, tail: 'truncate', ped: 0.12, eye: 0.04,
      dorsal: [[0.3, 0.88, 0.08, 0.55]], anal: [0.68, 0.85, 0.1],
      c: { back: '#3E3A38', mid: '#6A635E', belly: '#9C948C', fin: '#363230', lip: '#5A524C' },
      marks: [{ k: 'bars', n: 1, from: 0.2, to: 0.26, w: 2, c: '#1A1816', a: 0.8 }] },
  ),
  talang: f(
    { depth: 0.3, peak: 0.45, nose: 0.38, brow: 0.15, mouth: 'large', tail: 'forked', tailSize: 1.15, ped: 0.06, eye: 0.04,
      dorsal: [[0.3, 0.42, 0.03], [0.48, 0.9, 0.11]], anal: [0.52, 0.9, 0.1],
      c: { back: '#3E6E8E', mid: '#C8D6DE', belly: '#F2F6F8', fin: '#8AA4B4', tail: '#9AAFBC' },
      marks: [{ k: 'lateral', n: 6, rx: 3.2, ry: 2.4, c: '#2E4E62', a: 0.85 }] },
  ),
  tenggiri: f(
    { depth: 0.17, peak: 0.42, nose: 0.15, brow: 0, mouth: 'large', tail: 'lunate', tailSize: 1.9, ped: 0.035, eye: 0.03, bodyLen: 82,
      dorsal: [[0.22, 0.45, 0.06], [0.52, 0.62, 0.07]], anal: [0.53, 0.63, 0.07], finlets: 8,
      c: { back: '#2A5A88', mid: '#9AB4CA', belly: '#E6EEF4', fin: '#4A6E8E' },
      marks: [{ k: 'bars', n: 26, from: 0.18, to: 0.98, w: 0.8, c: '#3A5E80', a: 0.7, wavy: true }] },
  ),
  gt: f(
    { depth: 0.4, peak: 0.3, nose: 0.85, brow: 0.8, mouth: 'large', tail: 'forked', tailSize: 1.05, ped: 0.05, eye: 0.04,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.12]], anal: [0.52, 0.88, 0.11],
      c: { back: '#3C454C', mid: '#8A9298', belly: '#C8CDD0', fin: '#2E3438' },
      marks: [{ k: 'scutes', c: '#2A3034' }, { k: 'spots', from: 0.3, to: 0.6, gap: 9, r: 0.6, c: '#111111', a: 0.6 }] },
  ),
  'pickhandle-barracuda': f(
    { depth: 0.13, peak: 0.5, nose: 0.05, brow: 0, mouth: 'large', underbite: true, tail: 'forked', tailSize: 1.6, ped: 0.04, eye: 0.03, bodyLen: 84,
      dorsal: [[0.36, 0.46, 0.06], [0.66, 0.74, 0.06]], anal: [0.66, 0.75, 0.06], pec: 0.09,
      c: { back: '#5A7680', mid: '#B8C6CC', belly: '#EEF2F2', fin: '#C8A838', tail: '#D8B840' },
      marks: [{ k: 'bars', n: 18, from: 0.22, to: 0.96, w: 1.6, c: '#34484E', a: 0.55, slant: 2.5 }] },
  ),
  cobia: f(
    { depth: 0.2, peak: 0.32, nose: 0.9, brow: -0.15, up: 0.5, mouth: 'large', tail: 'lunate', tailSize: 1.3, ped: 0.05, eye: 0.03,
      dorsal: [[0.3, 0.42, 0.02], [0.5, 0.86, 0.09]], anal: [0.55, 0.85, 0.08], pec: 0.17,
      c: { back: '#3E2E24', mid: '#8A7262', belly: '#F0E8DE', fin: '#2E241E' },
      marks: [{ k: 'band', x1: 0.05, y1: -0.08, x2: 1, y2: -0.02, w: 3.2, c: '#2A1E18', a: 0.85 }, { k: 'band', x1: 0.08, y1: 0.08, x2: 1, y2: 0.06, w: 2.2, c: '#F2ECE4', a: 0.7 }] },
  ),
  kerisi: f(
    { depth: 0.28, peak: 0.36, nose: 0.4, brow: 0.05, mouth: 'small', tail: 'forked', tailSize: 1.05, ped: 0.07, eye: 0.05, filament: 14,
      dorsal: [[0.28, 0.88, 0.06]], anal: [0.62, 0.86, 0.06],
      c: { back: '#D88A98', mid: '#EAB8C0', belly: '#F6EEF0', fin: '#E8C850', tail: '#E89AA6' },
      marks: [{ k: 'stripes', n: 8, w: 0.9, c: '#E8C230', a: 0.8, to: 0.5 }, { k: 'blotch', x: 0.3, y: -0.05, rx: 3, ry: 2.2, c: '#E07040', a: 0.7 }] },
  ),
  selar: f(
    { depth: 0.26, peak: 0.42, nose: 0.35, brow: 0.05, mouth: 'small', tail: 'forked', tailSize: 1.15, ped: 0.05, eye: 0.055, opSpot: true,
      dorsal: [[0.3, 0.42, 0.04], [0.48, 0.88, 0.07]], anal: [0.55, 0.88, 0.06], pec: 0.11,
      c: { back: '#4E7488', mid: '#C4D2D8', belly: '#F0F4F6', fin: '#C8B040' },
      marks: [{ k: 'band', x1: 0.12, y1: -0.22, x2: 1, y2: -0.04, w: 3.4, c: '#E8C230' }, { k: 'scutes', c: '#7A8A90' }] },
  ),
  'whiptail-bream': f(
    { depth: 0.22, peak: 0.38, nose: 0.3, brow: 0, mouth: 'small', tail: 'forked', ped: 0.06, eye: 0.06, filament: 24, bodyLen: 76,
      dorsal: [[0.28, 0.86, 0.05]], anal: [0.62, 0.84, 0.05], pec: 0.1,
      c: { back: '#9A8466', mid: '#D8CCBA', belly: '#F6F2EC', fin: '#E4B4B8', tail: '#E8B0B8' },
      marks: [{ k: 'band', x1: 0.13, y1: -0.2, x2: 0.97, y2: -0.12, w: 2.4, c: '#E8C230' }, { k: 'blotch', x: 0.95, y: -0.12, rx: 2.4, c: '#151515' },
        { k: 'band', x1: 0.3, y1: -0.5, x2: 0.9, y2: -0.3, w: 1.4, c: '#5AA8E0' }] },
  ),
  kunyit: f(
    { depth: 0.27, peak: 0.4, nose: 0.38, brow: 0, mouth: 'medium', tail: 'emarginate', ped: 0.08, eye: 0.07, pec: 0.11,
      dorsal: [[0.3, 0.88, 0.07, 0.62]], anal: [0.66, 0.86, 0.08],
      c: { back: '#9E7E46', mid: '#E6DCC8', belly: '#F8F6F0', fin: '#E8C440' },
      marks: [{ k: 'band', x1: 0.04, y1: -0.12, x2: 1, y2: -0.04, w: 3.4, c: '#C89A38' }, { k: 'stripes', n: 4, w: 0.7, c: '#D8B050', a: 0.7, to: -0.3 }] },
  ),
  tanda: f(
    { depth: 0.36, peak: 0.38, nose: 0.42, brow: -0.05, mouth: 'large', tail: 'emarginate', ped: 0.1, eye: 0.048,
      dorsal: [[0.32, 0.88, 0.08, 0.62]], anal: [0.66, 0.86, 0.09],
      c: { back: '#7E6258', mid: '#D2BCB6', belly: '#F2E8E6', fin: '#E8C44A', tail: '#C46A5A' },
      marks: [{ k: 'blotch', x: 0.58, y: -0.18, rx: 4.2, ry: 2.6, c: '#1A1A1A', a: 0.55 }] },
  ),
  'kakap-bakau': f(
    { depth: 0.33, peak: 0.38, nose: 0.4, brow: -0.15, mouth: 'large', tail: 'emarginate', ped: 0.11, eye: 0.042,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#7A3A2A', mid: '#B0604A', belly: '#D89A80', fin: '#8E3E2E' }, marks: [] },
  ),
  sunu: f(
    { depth: 0.27, peak: 0.4, nose: 0.45, brow: 0.05, mouth: 'large', tail: 'emarginate', ped: 0.1, eye: 0.042, eyeRing: '#4AB0E8',
      dorsal: [[0.3, 0.88, 0.06, 0.55]], anal: [0.66, 0.86, 0.08],
      c: { back: '#B8402A', mid: '#D8604A', belly: '#E8907A', fin: '#C04A34' },
      marks: [{ k: 'spots', gap: 4.5, r: 0.8, c: '#5AC0F0', a: 0.95, to: 0.98 }] },
  ),
  lencam: f(
    { depth: 0.36, peak: 0.42, nose: 0.25, brow: -0.25, mouth: 'medium', lips: true, tail: 'forked', ped: 0.08, eye: 0.042, eyeAt: 0.15, gillAt: 0.28,
      dorsal: [[0.33, 0.88, 0.07]], anal: [0.66, 0.86, 0.08],
      c: { back: '#6E7A50', mid: '#B6BC9A', belly: '#ECEEDF', fin: '#D88A50', lip: '#8A8E6A' },
      marks: [{ k: 'bars', n: 1, from: 0.26, to: 0.3, w: 1.6, c: '#C8302A', a: 0.9 }] },
  ),
  pasir: f(
    { depth: 0.34, peak: 0.38, nose: 0.5, brow: 0.1, mouth: 'small', tail: 'forked', ped: 0.09, eye: 0.05, pec: 0.11,
      dorsal: [[0.3, 0.86, 0.06]], anal: [0.64, 0.84, 0.07],
      c: { back: '#8E4A3E', mid: '#B8705E', belly: '#D8A08C', fin: '#8A3A30', tail: '#E8DCD4' },
      marks: [{ k: 'bars', n: 1, from: 0.14, to: 0.22, w: 4, c: '#F4F0EC', a: 0.95 }, { k: 'band', x1: 0.3, y1: 0.12, x2: 0.95, y2: 0.04, w: 1.6, c: '#F4F0EC', a: 0.7 }] },
  ),
  dingkis: f(
    { depth: 0.42, peak: 0.42, up: 0.52, nose: 0.6, brow: 0.2, mouth: 'small', tail: 'emarginate', ped: 0.08, eye: 0.045, pec: 0.11,
      dorsal: [[0.22, 0.9, 0.07, 0.62]], anal: [0.5, 0.9, 0.07],
      c: { back: '#6A6648', mid: '#A8A486', belly: '#D4D0BA', fin: '#7A7458' },
      marks: [{ k: 'spots', from: 0.08, to: 0.95, gap: 4.4, r: 0.8, c: '#DCEAF2', a: 0.9 }, { k: 'blotch', x: 0.28, y: -0.22, rx: 2.4, c: '#2A2A1E', a: 0.8 }] },
  ),
  kembung: f(
    { depth: 0.24, peak: 0.42, nose: 0.3, brow: 0.05, mouth: 'medium', tail: 'forked', tailSize: 1.25, ped: 0.04, eye: 0.045, finlets: 5, pec: 0.11,
      dorsal: [[0.28, 0.45, 0.06], [0.54, 0.66, 0.05]], anal: [0.56, 0.66, 0.05],
      c: { back: '#2E6280', mid: '#B4C8D2', belly: '#F0F4F4', fin: '#C8B860' },
      marks: [{ k: 'stripes', n: 3, w: 1, c: '#1E3E52', a: 0.7, to: -0.5 }, { k: 'blotch', x: 0.33, y: 0.12, rx: 1.8, c: '#151515', a: 0.8 }] },
  ),
  bulus: f(
    { depth: 0.17, peak: 0.42, nose: 0.12, brow: 0, mouth: 'small', tail: 'emarginate', ped: 0.07, eye: 0.042, pec: 0.09,
      dorsal: [[0.3, 0.48, 0.07], [0.52, 0.9, 0.04]], anal: [0.52, 0.9, 0.04],
      c: { back: '#BCAE8E', mid: '#E4DCCA', belly: '#F6F4EE', fin: '#D8CCB0' },
      marks: [{ k: 'band', x1: 0.2, y1: 0, x2: 1, y2: 0, w: 1.8, c: '#E8EEF2', a: 0.9 }] },
  ),
  siakap: f(
    { depth: 0.3, peak: 0.42, nose: 0.35, brow: -0.6, mouth: 'large', tail: 'rounded', tailSize: 0.95, ped: 0.12, eye: 0.04,
      dorsal: [[0.3, 0.85, 0.09, 0.55]], anal: [0.65, 0.84, 0.1],
      c: { back: '#4E5E56', mid: '#A8B4AE', belly: '#E6EAE6', fin: '#5A6660', eye: '#E87A5A' }, marks: [] },
  ),
  gerong: f(
    { depth: 0.4, peak: 0.35, nose: 0.85, brow: 0.35, mouth: 'small', lips: true, tail: 'forked', tailSize: 1.1, ped: 0.05, eye: 0.04,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.11]], anal: [0.52, 0.88, 0.1],
      c: { back: '#C8A030', mid: '#E6CE70', belly: '#F6EEC4', fin: '#E8C030', lip: '#D8B860' },
      marks: [{ k: 'bars', n: 8, from: 0.1, to: 0.98, w: 2.4, c: '#1E1E1E', a: 0.55 }] },
  ),
  'bigeye-trevally': f(
    { depth: 0.35, peak: 0.36, nose: 0.6, brow: 0.45, mouth: 'large', tail: 'forked', tailSize: 1.1, ped: 0.05, eye: 0.058, opSpot: true,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.11]], anal: [0.52, 0.88, 0.1],
      c: { back: '#4A6270', mid: '#B4C2CA', belly: '#EEF2F4', fin: '#34444E' },
      marks: [{ k: 'scutes', c: '#22303A' }] },
  ),
  'crimson-snapper': f(
    { depth: 0.36, peak: 0.36, nose: 0.45, brow: -0.3, mouth: 'large', tail: 'truncate', ped: 0.1, eye: 0.052,
      dorsal: [[0.33, 0.88, 0.08, 0.62]], anal: [0.67, 0.86, 0.1],
      c: { back: '#C04A52', mid: '#E2928E', belly: '#F4DCD6', fin: '#CC4048', tail: '#A8303A' },
      marks: [{ k: 'stripes', n: 7, w: 0.6, c: '#B4444C', a: 0.35 }] },
  ),
  'yellowspotted-trevally': f(
    { depth: 0.3, peak: 0.38, nose: 0.5, brow: 0.3, mouth: 'medium', tail: 'forked', tailSize: 1.15, ped: 0.05, eye: 0.045,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.1]], anal: [0.52, 0.88, 0.09],
      c: { back: '#5A7480', mid: '#C4D0D4', belly: '#EEF2F2', fin: '#C8B040', tail: '#C0B448' },
      marks: [{ k: 'spots', from: 0.2, to: 0.7, gap: 6, r: 0.9, c: '#D8B030', a: 0.9 }, { k: 'scutes', c: '#4A5A62' }] },
  ),
  'coastal-trevally': f(
    { depth: 0.44, peak: 0.36, nose: 0.6, brow: 0.5, mouth: 'small', tail: 'forked', tailSize: 1.05, ped: 0.05, eye: 0.05,
      dorsal: [[0.3, 0.42, 0.04], [0.47, 0.88, 0.1]], anal: [0.52, 0.88, 0.09],
      c: { back: '#6A8490', mid: '#CAD6DA', belly: '#F2F4F4', fin: '#B8C4A0' },
      marks: [{ k: 'scutes', c: '#5A6A70' }] },
  ),
  kurau: f(
    { depth: 0.22, peak: 0.36, up: 0.5, nose: 0.9, brow: 0.25, mouth: 'large', tail: 'forked', tailSize: 1.35, ped: 0.05, eye: 0.042, eyeAt: 0.06,
      dorsal: [[0.28, 0.4, 0.09], [0.52, 0.66, 0.08]], anal: [0.54, 0.68, 0.07], pec: 0.12, pecAt: 0.24,
      c: { back: '#6A7A84', mid: '#C2CACE', belly: '#EEF0F0', fin: '#D8C060', tail: '#3E4448' }, marks: [] },
  ),
  todak: f(
    { depth: 0.1, peak: 0.5, nose: 0, brow: 0, bodyLen: 86, mouth: 'large', underbite: true, tail: 'forked', tailSize: 1.9, ped: 0.035, eye: 0.03, eyeAt: 0.17, gillAt: 0.28,
      dorsal: [[0.72, 0.86, 0.06]], anal: [0.7, 0.85, 0.05], pec: 0.07, pecAt: 0.32,
      c: { back: '#2E5E6A', mid: '#B8C8CC', belly: '#EEF2F2', fin: '#5E7E86' },
      marks: [{ k: 'band', x1: 0.3, y1: 0, x2: 1, y2: 0, w: 1.2, c: '#3E6E7A', a: 0.6 }] },
  ),
  'biji-nangka': f(
    { depth: 0.25, peak: 0.36, nose: 0.55, brow: 0.3, mouth: 'small', tail: 'forked', tailSize: 1.1, ped: 0.06, eye: 0.05,
      dorsal: [[0.3, 0.44, 0.09], [0.56, 0.7, 0.06]], anal: [0.58, 0.7, 0.06],
      c: { back: '#C8A08A', mid: '#EAD8CC', belly: '#F8F2EE', fin: '#E8D8A0', tail: '#E0C8A0' },
      marks: [{ k: 'stripes', n: 3, w: 1.4, c: '#E8A030', a: 0.85, to: 0.2 }] },
  ),
  kapasan: f(
    { depth: 0.38, peak: 0.36, nose: 0.25, brow: 0.35, mouth: 'small', tail: 'forked', tailSize: 1.15, ped: 0.06, eye: 0.06,
      dorsal: [[0.3, 0.66, 0.13, 0.45]], anal: [0.6, 0.72, 0.06],
      c: { back: '#8A989E', mid: '#D8DEE0', belly: '#F6F8F8', fin: '#D8D4B8', tail: '#C8C4A8' },
      marks: [{ k: 'bars', n: 8, from: 0.25, to: 0.85, w: 1.2, c: '#7A868C', a: 0.25 }] },
  ),
  buna: f(
    { depth: 0.5, peak: 0.4, up: 0.5, nose: 0.85, brow: 0.7, mouth: 'small', tail: 'truncate', ped: 0.08, eye: 0.05, eyeAt: 0.12,
      dorsal: [[0.3, 0.82, 0.18]], anal: [0.42, 0.82, 0.16], pec: 0.1,
      c: { back: '#8A9294', mid: '#D0D4D4', belly: '#E8EAE8', fin: '#B8BCA8', tail: '#D8D070' },
      marks: [{ k: 'bars', n: 1, from: 0.08, to: 0.16, w: 5, c: '#3A3430', a: 0.75 }, { k: 'bars', n: 1, from: 0.28, to: 0.36, w: 4, c: '#5A544E', a: 0.35 }] },
  ),
  lebam: f(
    { depth: 0.4, peak: 0.42, up: 0.52, nose: 0.6, brow: 0.1, mouth: 'small', lips: true, tail: 'emarginate', ped: 0.08, eye: 0.045, pec: 0.11,
      dorsal: [[0.22, 0.9, 0.07, 0.62]], anal: [0.5, 0.9, 0.07],
      c: { back: '#4A5660', mid: '#A8B0B4', belly: '#E8ECEC', fin: '#6A747A', tail: '#2A3034', lip: '#E8C840' },
      marks: [{ k: 'stripes', n: 6, w: 0.9, c: '#F0F4F4', a: 0.7 }, { k: 'spots', to: 0.6, gap: 4.6, r: 0.7, c: '#F4F8F8', a: 0.9 }] },
  ),
  mentimun: f(
    { depth: 0.32, peak: 0.38, nose: 0.45, brow: -0.1, mouth: 'large', tail: 'truncate', ped: 0.1, eye: 0.048,
      dorsal: [[0.32, 0.88, 0.08, 0.62]], anal: [0.66, 0.86, 0.09],
      c: { back: '#B8A8A0', mid: '#E4D8D4', belly: '#F6F0EE', fin: '#E8C840', tail: '#E8C840' },
      marks: [{ k: 'blotch', x: 0.6, y: -0.25, rx: 3.2, ry: 2.2, c: '#2A2220', a: 0.8 }] },
  ),
  mentimah: f(
    { depth: 0.36, peak: 0.38, nose: 0.55, brow: 0.4, mouth: 'small', tail: 'forked', tailSize: 1.15, ped: 0.045, eye: 0.06, opSpot: true,
      dorsal: [[0.3, 0.42, 0.05], [0.47, 0.88, 0.08]], anal: [0.53, 0.88, 0.07], pec: 0.14,
      c: { back: '#5A7078', mid: '#C8D0CC', belly: '#F2F2EE', fin: '#C8C0A0', tail: '#E0C040' },
      marks: [{ k: 'bars', n: 7, from: 0.3, to: 0.9, w: 2.4, c: '#3A4A50', a: 0.45 }, { k: 'scutes', c: '#6A7A80' }] },
  ),
  mengkerong: f(
    { depth: 0.32, peak: 0.38, nose: 0.5, brow: 0.2, mouth: 'small', tail: 'emarginate', ped: 0.08, eye: 0.05,
      dorsal: [[0.3, 0.86, 0.08, 0.6]], anal: [0.64, 0.84, 0.07],
      c: { back: '#8A8A7A', mid: '#D4D6D0', belly: '#F4F4F0', fin: '#D8D0B0' },
      marks: [{ k: 'stripes', n: 5, w: 1, c: '#4A4A40', a: 0.7, to: 0.3 }, { k: 'blotch', x: 0.3, y: -0.5, rx: 2.2, c: '#2A2A24', a: 0.5 }] },
  ),
  kerosok: f(
    { depth: 0.44, peak: 0.45, up: 0.5, nose: 0.2, brow: -0.3, mouth: 'small', tail: 'rounded', tailSize: 1.2, filament: 8, ped: 0.1, eye: 0.045, eyeAt: 0.2,
      dorsal: [[0.22, 0.25, 0.14], [0.55, 0.85, 0.06]], anal: [0.55, 0.85, 0.06], pec: 0.06,
      c: { back: '#6A5A40', mid: '#A8987A', belly: '#D8CCB0', fin: '#C8B890', tail: '#8A7A5A' },
      marks: [{ k: 'blotch', x: 0.5, y: 0.1, rx: 6, ry: 4, c: '#4A3A28', a: 0.55 }, { k: 'spots', gap: 6, r: 1.4, c: '#4A3A28', a: 0.5 }] },
  ),
  ketarap: f(
    { depth: 0.32, peak: 0.42, nose: 0.9, brow: 0.55, mouth: 'small', lips: true, tail: 'emarginate', tailSize: 1.05, ped: 0.1, eye: 0.035, eyeAt: 0.12,
      dorsal: [[0.3, 0.88, 0.05]], anal: [0.66, 0.86, 0.06], pec: 0.13,
      c: { back: '#C8903A', mid: '#E0B060', belly: '#E8C890', fin: '#C8A060', tail: '#D89840', lip: '#6ABCC8' },
      marks: [{ k: 'bars', n: 5, from: 0.3, to: 0.95, w: 2, c: '#5AB0D0', a: 0.55 }] },
  ),
  kitang: f(
    { depth: 0.5, peak: 0.42, up: 0.52, nose: 0.85, brow: 0.8, mouth: 'small', tail: 'truncate', ped: 0.1, eye: 0.05,
      dorsal: [[0.25, 0.55, 0.08], [0.58, 0.88, 0.13]], anal: [0.55, 0.88, 0.13], pec: 0.08,
      c: { back: '#7A8A70', mid: '#C4CAB4', belly: '#E6E8DC', fin: '#A8A880' },
      marks: [{ k: 'spots', gap: 6.5, r: 1.6, c: '#2A2A22', a: 0.85 }] },
  ),
  'baronang-totol': f(
    { depth: 0.46, peak: 0.42, up: 0.55, nose: 0.65, brow: 0.45, mouth: 'small', tail: 'emarginate', tailSize: 1.1, ped: 0.07, eye: 0.045, pec: 0.11,
      dorsal: [[0.22, 0.9, 0.07, 0.62]], anal: [0.5, 0.9, 0.07],
      c: { back: '#6A7A8A', mid: '#C8C8B8', belly: '#E8E8DC', fin: '#C8A848', tail: '#B8A060' },
      marks: [{ k: 'spots', gap: 5, r: 1, c: '#E8902A', a: 0.9 }, { k: 'blotch', x: 0.84, y: -0.3, rx: 3.2, c: '#F4D020', a: 0.95 }] },
  ),
  'pencil-squid': { art: { k: 'squid', mantleL: 0.62, mantleD: 0.2, fin: 'rear', finL: 0.5, arms: 8, tentacles: 2, eye: 0.05, c: { mantle: '#E2AE9C', spots: '#9A3A2A' } } },
  'bigfin-reef-squid': { art: { k: 'squid', mantleL: 0.6, mantleD: 0.3, fin: 'long', finL: 0.9, arms: 8, tentacles: 2, eye: 0.06, c: { mantle: '#C4AEA6', spots: '#7A4A5A', finLine: '#ECE6F2' } } },
  cuttlefish: { art: { k: 'cuttle', mantleL: 0.64, mantleD: 0.46, fin: 'skirt', finL: 1, arms: 8, tentacles: 2, eye: 0.055, c: { mantle: '#94704E', spots: '#4A3424', finLine: '#E8D8B0' } } },
};

/** The entry with its drawing params (targets from species-art; release entries already carry theirs). */
export function withArt(sp: Species): Species {
  const a = Object.hasOwn(SPECIES_ART, sp.id) ? SPECIES_ART[sp.id] : undefined;
  return a && !sp.fish && !sp.art ? { ...sp, ...a } : sp;
}
