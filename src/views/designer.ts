// Rig designer view (spec §7.2, PLAN CP3a).
import type { AppState, RigKind } from '../types';
import { applyPreset, commit, getLastPresetId, getState, subscribe, update } from '../state';
import type { ChangeKind } from '../state';
import {
  CLARITIES,
  CLARITY_KEYS,
  CURRENTS,
  CURRENT_KEYS,
  DEPTH_RANGE,
  FLOAT_HOOK_SIZES,
  FLOAT_RANGES,
  JIG_COLOURS,
  JIG_RANGES,
  LIVE_BAITS,
  PATERNOSTER_BAITS,
  PATERNOSTER_HOOK_SIZES,
  PATERNOSTER_RANGES,
  RIG_KINDS,
  RIG_LABELS,
  defaultRig,
  isJigKind,
} from '../data/rigs';
import type { NumRange } from '../data/rigs';
import { PICKER_GROUPS, SPECIES, displayName, speciesById } from '../data/species';
import { fishUse } from '../fish/use';
import { colourAdvice, rigFit, speciesAdvice } from '../species-advice';
import { SETUP_PRESETS, DEFAULT_PRESET_ID } from '../data/presets';
import { mainBreakLb, mainDiameterMm } from '../data/lines';
import { egiFallSeconds, fallDriftM, lineDragPerM, weightInWaterN } from '../physics';
import {
  EGI_GRADES,
  EGI_METHOD_LABELS,
  EGI_SINK_LABELS,
  EGI_SPREAD_NOTE,
  TIPRUN_GRADES,
  TIPRUN_RULE,
  TIPRUN_SINKER_STEPS,
  egiSpm,
  gradeText,
  sinksFor,
  spmText,
} from '../data/egi';
import { egiLabel } from '../diagram/egi';
import { recommendFor, rigWeight } from '../tackle/checks';
import { countRender, esc, fmt, focusedId, patchHtmlIfChanged, restoreFocusById, setHtmlCache, setHtmlIfChanged } from './html';
import { ICONS, mountViewer, viewerHtml } from './viewer';
import type { Viewer } from './viewer';
import { actbarHtml, loadSheets } from './sheet';
import type { Sheets } from './sheet';

declare global {
  interface Window {
    __brdRenderMs?: number;
  }
}

// ---------------------------------------------------------------------------
// Field table: drives rendering, syncing and events for rig + condition fields
// ---------------------------------------------------------------------------

type FieldValue = number | string | boolean;
interface Field {
  type: 'range' | 'stepper' | 'select' | 'check';
  label: string;
  unit?: string;
  dp?: number;
  get(s: AppState): FieldValue | undefined; // undefined → not shown for this rig
  set(d: AppState, v: FieldValue): void;
  range?(s: AppState): NumRange;
  options?(s: AppState): { value: string; label: string }[];
  hint?(s: AppState): string;
  structure?: boolean;
}

const n = (v: FieldValue) => (typeof v === 'number' ? v : Number(v));

function patField(
  label: string,
  key: 'swivelToTopCm' | 'hookSpacingCm' | 'snoodCm' | 'bottomHookToSinkerCm',
  range: NumRange,
): Field {
  return {
    type: 'stepper',
    label,
    unit: 'cm',
    get: (s) => (s.rig.kind === 'paternoster' ? s.rig[key] : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster') d.rig[key] = n(v);
    },
    range: () => range,
    hint: () => `${range.min}–${range.max} cm`,
  };
}

function baitField(i: number): Field {
  return {
    type: 'select',
    label: i === 0 ? 'Top hook bait' : i === 1 ? 'Second hook bait' : 'Third hook bait',
    get: (s) => (s.rig.kind === 'paternoster' && i < s.rig.hooks ? s.rig.bait[i] : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster') d.rig.bait[i] = String(v);
    },
    options: () => Object.entries(PATERNOSTER_BAITS).map(([value, label]) => ({ value, label })),
  };
}

const FIELDS: Record<string, Field> = {
  depth: {
    type: 'range',
    label: 'Depth',
    unit: 'm',
    get: (s) => s.conditions.depthM,
    set: (d, v) => void (d.conditions.depthM = n(v)),
    range: () => DEPTH_RANGE,
    hint: () => '5–40 m',
  },
  'sinker-oz': {
    type: 'range',
    label: 'Sinker',
    unit: 'oz',
    get: (s) => (s.rig.kind === 'paternoster' ? s.rig.sinkerOz : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster') d.rig.sinkerOz = n(v);
    },
    range: () => PATERNOSTER_RANGES.sinkerOz,
    hint: () => '3–8 oz usual',
  },
  'ball-sinker-oz': {
    type: 'range',
    label: 'Ball sinker',
    unit: 'oz',
    dp: 2,
    get: (s) => (s.rig.kind === 'float' ? s.rig.ballSinkerOz : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'float') d.rig.ballSinkerOz = n(v);
    },
    range: () => FLOAT_RANGES.ballSinkerOz,
    hint: () => '½–1 oz',
  },
  'jig-g': {
    type: 'range',
    label: 'Jig weight',
    unit: 'g',
    get: (s) => (isJigKind(s.rig.kind) && 'jigGrams' in s.rig ? s.rig.jigGrams : undefined),
    set: (d, v) => {
      if ('jigGrams' in d.rig) d.rig.jigGrams = n(v);
    },
    range: (s) => (isJigKind(s.rig.kind) ? JIG_RANGES[s.rig.kind] : JIG_RANGES.slowPitch),
    hint: (s) => {
      const r = isJigKind(s.rig.kind) ? JIG_RANGES[s.rig.kind] : JIG_RANGES.slowPitch;
      return `${r.min}–${r.max} g`;
    },
  },
  'swivel-top-cm': patField('Swivel to top hook', 'swivelToTopCm', PATERNOSTER_RANGES.swivelToTopCm),
  'hook-spacing-cm': patField('Hook spacing', 'hookSpacingCm', PATERNOSTER_RANGES.hookSpacingCm),
  'snood-cm': patField('Snood length', 'snoodCm', PATERNOSTER_RANGES.snoodCm),
  'hook-sinker-cm': patField('Bottom hook to sinker', 'bottomHookToSinkerCm', PATERNOSTER_RANGES.bottomHookToSinkerCm),
  'wl-on': {
    type: 'check',
    label: 'Weak link to the sinker',
    structure: true,
    get: (s) => (s.rig.kind === 'paternoster' ? s.rig.weakLink.on : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster') d.rig.weakLink.on = v === true;
    },
  },
  'wl-cm': {
    type: 'stepper',
    label: 'Weak link length',
    unit: 'cm',
    get: (s) => (s.rig.kind === 'paternoster' && s.rig.weakLink.on ? s.rig.weakLink.cm : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster') d.rig.weakLink.cm = n(v);
    },
    range: () => PATERNOSTER_RANGES.weakLinkCm,
    hint: () => '10–30 cm, ~20 cm usual',
  },
  'wl-lb': {
    type: 'stepper',
    label: 'Weak link strength',
    unit: 'lb',
    get: (s) => (s.rig.kind === 'paternoster' && s.rig.weakLink.on ? s.rig.weakLink.lb : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster') d.rig.weakLink.lb = n(v);
    },
    range: () => PATERNOSTER_RANGES.weakLinkLb,
    hint: (s) => `under ${fmt(0.6 * Math.min(s.tackle.leader.lb, mainBreakLb(s.tackle.main)))} lb`,
  },
  'wire-on': {
    type: 'check',
    label: 'Wire trace (tenggiri, alu-alu)',
    structure: true,
    get: (s) => (s.rig.kind === 'paternoster' || s.rig.kind === 'float' ? s.rig.wire.on : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster' || d.rig.kind === 'float') d.rig.wire.on = v === true;
    },
  },
  'wire-cm': {
    type: 'stepper',
    label: 'Wire length',
    unit: 'cm',
    get: (s) =>
      (s.rig.kind === 'paternoster' || s.rig.kind === 'float') && s.rig.wire.on ? s.rig.wire.cm : undefined,
    set: (d, v) => {
      if (d.rig.kind === 'paternoster' || d.rig.kind === 'float') d.rig.wire.cm = n(v);
    },
    range: (s) => (s.rig.kind === 'float' ? FLOAT_RANGES.wireCm : PATERNOSTER_RANGES.wireCm),
    hint: (s) => (s.rig.kind === 'float' ? '15–20 cm' : '10–20 cm'),
  },
  'stopper-bait-m': {
    type: 'stepper',
    label: 'Stopper to bait',
    unit: 'm',
    dp: 1,
    get: (s) => (s.rig.kind === 'float' ? s.rig.stopperToBaitM : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'float') d.rig.stopperToBaitM = n(v);
    },
    range: () => FLOAT_RANGES.stopperToBaitM,
    hint: () => '2–5 m',
  },
  'hook-size': {
    type: 'select',
    label: 'Circle hook size',
    get: (s) => (s.rig.kind === 'paternoster' || s.rig.kind === 'float' ? s.rig.hookSize : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster' || d.rig.kind === 'float') d.rig.hookSize = String(v);
    },
    options: (s) =>
      (s.rig.kind === 'float' ? FLOAT_HOOK_SIZES : PATERNOSTER_HOOK_SIZES).map((h) => ({ value: h, label: h })),
    hint: (s) => (s.rig.kind === 'float' ? '4/0–6/0' : '3/0–5/0'),
  },
  'bait-0': baitField(0),
  'bait-1': baitField(1),
  'bait-2': baitField(2),
  'live-bait': {
    type: 'select',
    label: 'Live bait (nose-hooked)',
    get: (s) => (s.rig.kind === 'float' ? s.rig.liveBait : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'float') d.rig.liveBait = v === 'tamban' ? 'tamban' : 'selar';
    },
    options: () => LIVE_BAITS.map((b) => ({ value: b, label: b === 'selar' ? 'Selar' : 'Tamban' })),
  },
  'egi-sinker': {
    type: 'select',
    label: 'TR sinker (clip-on)',
    get: (s) => (s.rig.kind === 'egi' && s.rig.method === 'tiprun' ? String(s.rig.sinkerG) : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'egi') d.rig.sinkerG = n(v);
    },
    options: () => TIPRUN_SINKER_STEPS.map((g) => ({ value: String(g), label: g ? `${g} g` : 'None' })),
    // CP9d: the Yamashita rule next to the model's pick (both approx.)
    hint: (s) => {
      const rec = recommendFor(s);
      const model = rec?.value != null ? `model ${rec.value ? `${rec.value} g` : 'none needed'}` : 'nothing holds';
      return `Rule ≈ ${s.conditions.depthM} g · ${model} (approx.)`;
    },
  },
  'jig-colour': {
    type: 'select',
    label: 'Jig colour',
    get: (s) => ('colour' in s.rig ? s.rig.colour : undefined),
    set: (d, v) => {
      if ('colour' in d.rig) d.rig.colour = String(v);
    },
    // 4.Y: ranked by the water clarity AND the target species (colourAdvice), the rest after
    options: (s) => {
      const adv = colourAdvice(s.conditions.clarity, s.conditions.species);
      const ids = [...adv.map((a) => a.id), ...Object.keys(JIG_COLOURS).filter((c) => !adv.some((a) => a.id === c))];
      return ids.map((id) => ({ value: id, label: `${JIG_COLOURS[id]!.label}${COLOUR_WHY[adv.find((a) => a.id === id)?.why ?? 'none']}` }));
    },
    hint: (s) => {
      const top = colourAdvice(s.conditions.clarity, s.conditions.species)[0];
      return top ? `Top pick: ${JIG_COLOURS[top.id]?.label ?? top.id}` : '';
    },
  },
};

// ---------------------------------------------------------------------------
// Segmented radio groups
// ---------------------------------------------------------------------------

interface Group {
  legend: string;
  options(s: AppState): { value: string; label: string; sub?: string }[];
  get(s: AppState): string | undefined;
  set(d: AppState, v: string): void;
  structure: boolean;
}

const GROUPS: Record<string, Group> = {
  // CP9d egi: method, size (号), sink type (casting only); sanitize snaps whatever is not offered
  'egi-method': {
    legend: 'Method',
    options: () => (['cast', 'tiprun'] as const).map((m) => ({ value: m, label: EGI_METHOD_LABELS[m] })),
    get: (s) => (s.rig.kind === 'egi' ? s.rig.method : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'egi') d.rig.method = v === 'tiprun' ? 'tiprun' : 'cast';
    },
    structure: true,
  },
  'egi-grade': {
    legend: 'Egi size (号)',
    options: (s) =>
      (s.rig.kind === 'egi' && s.rig.method === 'tiprun' ? TIPRUN_GRADES : EGI_GRADES).map((g) => ({ value: String(g), label: gradeText(g) })),
    get: (s) => (s.rig.kind === 'egi' ? String(s.rig.grade) : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'egi') d.rig.grade = Number(v) as typeof d.rig.grade;
    },
    structure: true, // the sink types on offer depend on the size
  },
  'egi-sink': {
    legend: 'Sink type',
    options: (s) => (s.rig.kind === 'egi' ? sinksFor(s.rig.grade) : (['standard'] as const)).map((k) => ({ value: k, label: EGI_SINK_LABELS[k] })),
    get: (s) => (s.rig.kind === 'egi' && s.rig.method === 'cast' ? s.rig.sink : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'egi') d.rig.sink = v === 'shallow' ? 'shallow' : v === 'deep' ? 'deep' : 'standard';
    },
    structure: true,
  },
  'rig-kind': {
    legend: 'Rig type',
    options: () => RIG_KINDS.map((k) => ({ value: k, label: RIG_LABELS[k] })),
    get: (s) => s.rig.kind,
    set: (d, v) => {
      if (v === d.rig.kind || !(RIG_KINDS as readonly string[]).includes(v)) return;
      d.rig = defaultRig(v as RigKind); // 4.Y: never adds a wire on its own; #species-advice offers it
    },
    structure: true,
  },
  current: {
    legend: 'Current',
    options: () => CURRENT_KEYS.map((k) => ({ value: k, label: CURRENTS[k].label.replace(/ \(.*\)$/, ''), sub: `${CURRENTS[k].ms} m/s` })),
    get: (s) => s.conditions.current,
    set: (d, v) => void ((d.conditions as { current: string }).current = v),
    structure: false,
  },
  clarity: {
    legend: 'Water clarity',
    options: () => CLARITY_KEYS.map((k) => ({ value: k, label: CLARITIES[k].label })),
    get: (s) => s.conditions.clarity,
    set: (d, v) => void ((d.conditions as { clarity: string }).clarity = v),
    structure: true, // re-orders the colour list
  },
  hooks: {
    legend: 'Hooks',
    options: () => ['1', '2', '3'].map((h) => ({ value: h, label: h })),
    get: (s) => (s.rig.kind === 'paternoster' ? String(s.rig.hooks) : undefined),
    set: (d, v) => {
      if (d.rig.kind === 'paternoster') d.rig.hooks = Number(v) as 1 | 2 | 3;
    },
    structure: true,
  },
  'jig-material': {
    legend: 'Material',
    options: () => [
      { value: 'lead', label: 'Lead' },
      { value: 'tungsten', label: 'Tungsten' },
    ],
    get: (s) => ('material' in s.rig ? s.rig.material : undefined),
    set: (d, v) => {
      if ('material' in d.rig) d.rig.material = v === 'tungsten' ? 'tungsten' : 'lead';
    },
    structure: false,
  },
  assist: {
    legend: 'Hooks',
    options: () => [
      { value: 'front', label: 'Twin assist front' },
      { value: 'front+tail', label: 'Assist + tail treble' },
    ],
    get: (s) => ('assist' in s.rig ? s.rig.assist : undefined),
    set: (d, v) => {
      if ('assist' in d.rig) d.rig.assist = v === 'front+tail' ? 'front+tail' : 'front';
    },
    structure: false,
  },
};

const COLOUR_WHY: Record<string, string> = {
  both: ' (best: water and targets)',
  water: ' (suits the water)',
  targets: ' (suits your targets)',
  none: '',
};

/** 4.Y advice under the species tiles: at most two lines, each with one action. Never changes state by itself. */
function adviceHtml(s: AppState): string {
  const a = speciesAdvice(s);
  let h = '';
  if (a.suggest) {
    h += `<p class="adv-line"><span>${esc(a.suggest.text)}</span><button type="button" class="btn btn-sm" id="species-suggest" data-action="species-suggest" data-kind="${a.suggest.kind}">${esc(a.suggest.button)}</button></p>`;
  }
  if (a.wire) {
    h += a.wire.canAdd
      ? `<p class="adv-line"><span>${esc(a.wire.text)}</span><button type="button" class="btn btn-sm" id="species-wire" data-action="species-wire">${esc(a.wire.action)}</button></p>`
      : `<p class="adv-line"><span>${esc(a.wire.text)} ${esc(a.wire.action)}</span></p>`;
  }
  return h;
}

// ---------------------------------------------------------------------------
// Markup builders
// ---------------------------------------------------------------------------

/** Tick count for a slider's ruler: the smallest round step that gives ≤ 10 whole gaps (depth 5–40 → 7). */
export function tickCount(r: NumRange): number {
  const span = r.max - r.min;
  for (const step of [0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100]) {
    const gaps = span / step;
    if (gaps <= 10 && Math.abs(gaps - Math.round(gaps)) < 1e-9) return Math.max(1, Math.round(gaps));
  }
  return 4;
}

/** Filled share of a slider track, for the accent fill (--pct). */
export function pct(v: number, r: NumRange): string {
  const p = r.max > r.min ? ((v - r.min) / (r.max - r.min)) * 100 : 0;
  return `${Math.round(Math.min(100, Math.max(0, p)) * 10) / 10}%`;
}

function fieldHtml(id: string, s: AppState): string {
  const f = FIELDS[id]!;
  const v = f.get(s);
  if (v === undefined) return '';
  const hint = f.hint ? `<span class="hint" id="${id}-hint">${esc(f.hint(s))}</span>` : '';
  const desc = f.hint ? ` aria-describedby="${id}-hint"` : '';
  switch (f.type) {
    case 'range': {
      const r = f.range!(s);
      return `<div class="field">
  <div class="field-head"><label for="${id}">${esc(f.label)}</label>${hint}</div>
  <div class="range-row"><div class="ruler" style="--ticks: ${tickCount(r)}"><input type="range" id="${id}" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}" style="--pct: ${pct(n(v), r)}"${desc}></div>
  <output id="${id}-out" for="${id}"><span id="${id}-val">${esc(fmt(n(v), f.dp ?? 2))}</span>${f.unit ? `<span class="unit"> ${esc(f.unit)}</span>` : ''}</output></div>
</div>`;
    }
    case 'stepper': {
      const r = f.range!(s);
      const lower = f.label.toLowerCase();
      return `<div class="field">
  <div class="field-head"><label for="${id}">${esc(f.label)}${f.unit ? ` (${f.unit})` : ''}</label>${hint}</div>
  <div class="stepper">
    <button type="button" class="step-btn" data-step="-1" data-for="${id}" aria-label="Decrease ${esc(lower)}">−</button>
    <input type="number" id="${id}" inputmode="decimal" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}"${desc}>
    <button type="button" class="step-btn" data-step="1" data-for="${id}" aria-label="Increase ${esc(lower)}">+</button>
  </div>
</div>`;
    }
    case 'select': {
      const opts = f
        .options!(s)
        .map((o) => `<option value="${esc(o.value)}"${o.value === v ? ' selected' : ''}>${esc(o.label)}</option>`)
        .join('');
      return `<div class="field">
  <div class="field-head"><label for="${id}">${esc(f.label)}</label>${hint}</div>
  <select id="${id}"${desc}>${opts}</select>
</div>`;
    }
    case 'check':
      return `<div class="field check-field"><input type="checkbox" id="${id}"${v === true ? ' checked' : ''}><label for="${id}">${esc(f.label)}</label></div>`;
  }
}

function groupHtml(name: string, s: AppState, extraClass = ''): string {
  const g = GROUPS[name]!;
  const cur = g.get(s);
  if (cur === undefined) return '';
  const opts = g
    .options(s)
    .map((o) => {
      const id = `${name}-${o.value}`;
      // rig type keys carry a "suits your targets" dot (4.Y), toggled in syncControls
      const fit = name === 'rig-kind' ? `<span class="fit" aria-hidden="true" hidden></span><span class="vh fit-txt" hidden> (suits your targets)</span>` : '';
      return `<span class="opt"><input type="radio" class="vh" name="${name}" id="${esc(id)}" value="${esc(o.value)}"${o.value === cur ? ' checked' : ''}><label for="${esc(id)}">${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${fit}</label></span>`;
    })
    .join('');
  return `<fieldset class="seg ${extraClass}"><legend>${esc(g.legend)}</legend><div class="seg-opts">${opts}</div></fieldset>`;
}

function rigBodyHtml(s: AppState): string {
  const k = s.rig.kind;
  const f = (...ids: string[]) => ids.map((id) => fieldHtml(id, s)).join('');
  if (k === 'paternoster') {
    return `${groupHtml('hooks', s, 'seg-cols-3')}
<div class="field-grid">${f('swivel-top-cm', 'hook-spacing-cm', 'snood-cm', 'hook-sinker-cm')}</div>
<div class="field-grid">${f('hook-size', 'bait-0', 'bait-1', 'bait-2')}</div>
${f('sinker-oz')}
<div class="field-grid">${f('wl-on', 'wire-on')}</div>
<div class="field-grid">${f('wl-cm', 'wl-lb', 'wire-cm')}</div>`;
  }
  if (k === 'egi' && s.rig.kind === 'egi') {
    const r = s.rig;
    const cols = (m: number) => `seg-cols-${Math.min(5, Math.max(2, m))}`;
    const note =
      r.method === 'cast'
        ? `${egiLabel(r)} (approx., Yamashita); ${EGI_SPREAD_NOTE}.`
        : `${egiLabel(r)} (approx.). ${TIPRUN_RULE}; ask the boat which weight to use.`;
    return `${groupHtml('egi-method', s, 'seg-cols-2')}
${groupHtml('egi-grade', s, cols(r.method === 'tiprun' ? TIPRUN_GRADES.length : EGI_GRADES.length))}
${groupHtml('egi-sink', s, cols(sinksFor(r.grade).length))}
<div class="field-grid">${f('egi-sinker')}</div>
<p class="hint egi-note" id="egi-note">${esc(note)}</p>`;
  }
  if (k === 'float') {
    return `<div class="field-grid">${f('stopper-bait-m', 'hook-size', 'live-bait')}</div>
${f('ball-sinker-oz')}
<div class="field-grid">${f('wire-on', 'wire-cm')}</div>`;
  }
  return `${f('jig-g')}
${groupHtml('jig-material', s, 'seg-cols-2')}
<div class="field-grid">${f('jig-colour')}</div>
${groupHtml('assist', s, 'seg-cols-2')}`;
}

function shellHtml(s: AppState): string {
  const presets = SETUP_PRESETS.map(
    (p) =>
      `<button type="button" class="chip" id="preset-${p.id}" data-action="preset" data-id="${p.id}" aria-pressed="false">${esc(p.label).replace(/-/g, '\u2011')}</button>`, // no break inside "tip-run"
  ).join('');
  const tile = (id: string) => {
    const sp = speciesById(id)!;
    return `<span class="opt"><input type="checkbox" class="vh" id="sp-${sp.id}" data-species="${sp.id}"${s.conditions.species.includes(sp.id) ? ' checked' : ''}><label class="chip sp-tile" for="sp-${sp.id}">${fishUse(sp.id)}<span class="sp-name">${esc(displayName(sp))}</span></label></span>`;
  };
  // CP7b: one labelled row of tiles per group (Reef & bottom · Small fish · Pelagic & trevally)
  // CP9b: designer targets only (never a know-and-release species)
  const species = PICKER_GROUPS.map(
    (g) =>
      `<h3 class="sp-group" id="spg-${g.id}">${esc(g.label)}</h3><div class="chip-row sp-tiles" role="group" aria-labelledby="spg-${g.id}">${g.ids.map(tile).join('')}</div>`,
  ).join('');
  // DOM order = phone order: pinned viewer first, then the parameters rail (on desktop the grid puts it left of the viewer)
  return `<section class="view designer" aria-labelledby="designer-title">
  <h1 id="designer-title" class="vh">Rig designer</h1>
  <div class="d-shell">
    ${viewerHtml({ route: 'designer' })}
    <div class="d-params rail" id="param-sheet">
      <section class="rail-sec" data-sheet-sec="setup" aria-labelledby="setup-title">
        <div class="rail-head"><h2 id="setup-title">Setup</h2><button type="button" class="btn btn-sm" id="reset" data-action="reset">${ICONS.reset}Reset to preset</button></div>
        <div class="chip-row presets" role="group" aria-label="Presets">${presets}</div>
        ${groupHtml('rig-kind', s, 'seg-cols-3')}
      </section>
      <section class="rail-sec" data-sheet-sec="conditions" aria-labelledby="cond-title">
        <div class="rail-head"><h2 id="cond-title">Conditions</h2></div>
        ${fieldHtml('depth', s)}
        ${groupHtml('current', s, 'seg-cols-5')}
        ${groupHtml('clarity', s, 'seg-cols-3')}
      </section>
      <section class="rail-sec" data-sheet-sec="targets" aria-labelledby="targets-title">
        <div class="rail-head"><h2 id="targets-title">Targets</h2><span class="sp-count" id="sp-count">${esc(pickedText(s))}</span><button type="button" class="btn btn-sm" id="species-clear" data-action="species-clear"${s.conditions.species.length ? '' : ' disabled'}>Clear</button></div>
        ${species}
        <div id="species-advice" class="species-advice" aria-live="polite"></div>
        <p class="sp-more"><a href="#fish">About these fish</a></p>
      </section>
      <section class="rail-sec" data-sheet-sec="rig" aria-labelledby="rig-title">
        <div class="rail-head"><h2 id="rig-title">Rig</h2></div>
        <div id="d-controls-body"></div>
      </section>
      <details id="how-calc" class="how-calc" data-sheet-sec="rig">
        <summary>How this is calculated</summary>
        <div id="calc-inputs"></div>
      </details>
    </div>
    ${actbarHtml('designer')}
  </div>
</section>`;
}

/** "2 picked" / "None picked". */
export function pickedText(s: AppState): string {
  const n = s.conditions.species.length;
  return n ? `${n} picked` : 'None picked';
}

// ---------------------------------------------------------------------------
// Results + calc panel
// ---------------------------------------------------------------------------

function calcHtml(s: AppState): string {
  const formulas = `<ul class="formulas">
<li>Weight in water: W = (grams ÷ 1000) · 9.81 · (1 − 1.025 ÷ density)</li>
<li>Drag per metre of line: f = ½ · 1025 · 1.2 · d · v²</li>
<li>Lean angle: sin θ = (½ · f · D) ÷ W</li>
<li>Line out: L = D ÷ cos θ · Offset: x = D · tan θ</li>
</ul>`;
  const assumptions = `<p class="muted">Assumes a straight line, the same current at every depth, an anchored boat, and no drag from the bait.
This is an estimate — check it against real trips.</p>`;
  if (s.rig.kind === 'float') {
    return `${formulas}<p>Not applicable to the float rig: the bait hangs under a drifting float, so the line doesn't need to hold bottom.</p>${assumptions}`;
  }
  if (s.rig.kind === 'egi' && s.rig.method === 'cast') {
    // CP9d: free fall from the manufacturer's sink rate (s/m); no lean while casting
    const spm = egiSpm(s.rig)!;
    const D = s.conditions.depthM;
    const v = CURRENTS[s.conditions.current].ms;
    return `<ul class="formulas">
<li>Fall time: t = depth × sink rate</li>
<li>Drift during the fall (upper bound, if the egi drifts with the water): x = v × depth × sink rate</li>
</ul>
<dl class="calc-dl">
<dt>Depth</dt><dd>${D} m</dd>
<dt>Sink rate</dt><dd>${spmText(spm)} s/m (${esc(egiLabel(s.rig))})</dd>
<dt>t</dt><dd>≈ ${fmt(egiFallSeconds(D, spm), 0)} s</dd>
<dt>Current v</dt><dd>${v} m/s</dd>
<dt>x</dt><dd>≤ ${fmt(fallDriftM(v, D, spm), 1)} m</dd>
</dl>
<p class="muted">Sink rates are the makers' figures for still water (Yamashita Egi-Oh; ${esc(EGI_SPREAD_NOTE)}). A tight line, wind and current change them: every number here is approx.</p>`;
  }
  const w = rigWeight(s.rig)!;
  const d = mainDiameterMm(s.tackle.main);
  const v = CURRENTS[s.conditions.current].ms;
  const W = weightInWaterN(w.grams, w.material);
  const f = lineDragPerM(d, v);
  const sin = (0.5 * f * s.conditions.depthM) / W;
  const lineName = s.tackle.main.kind === 'pe' ? `PE ${s.tackle.main.rating}` : `mono ${s.tackle.main.rating} lb`;
  let thumb = '';
  if (s.rig.kind === 'egi') {
    const rec = recommendFor(s);
    const D = s.conditions.depthM;
    thumb = `<p>${esc(TIPRUN_RULE)} → about ${D} g at ${D} m. The model (lead, egi body buoyancy ignored) says ${
      rec?.value != null ? `${rec.value} g of sinker` : 'nothing up to 60 g holds'
    }. Approx.: ask the boat which weight to use.</p>`;
  }
  if (isJigKind(s.rig.kind)) {
    const rec = recommendFor(s);
    const D = s.conditions.depthM;
    thumb = `<p>Rule of thumb: 1–2 g of jig per metre of depth → ${D}–${2 * D} g. The model says ${
      rec?.value != null ? `${rec.value} g` : 'nothing in range holds'
    }.</p>`;
  }
  return `${formulas}
<dl class="calc-dl">
<dt>Depth D</dt><dd>${s.conditions.depthM} m</dd>
<dt>Current v</dt><dd>${v} m/s</dd>
<dt>Line d</dt><dd>${d} mm (${esc(lineName)} main line)</dd>
<dt>Weight</dt><dd>${fmt(w.grams, 1)} g ${w.material}</dd>
<dt>W</dt><dd>${W.toFixed(3)} N</dd>
<dt>f</dt><dd>${f.toFixed(4)} N/m</dd>
<dt>sin θ</dt><dd>${sin.toFixed(3)}${sin >= 1 ? " (≥ 1: can't hold bottom)" : ''}</dd>
</dl>${thumb}${assumptions}`;
}

// ---------------------------------------------------------------------------
// Render loop
// ---------------------------------------------------------------------------

let section: HTMLElement | null = null;
let viewer: Viewer | null = null;
let sheets: Sheets | null = null;
let raf = 0;
let pendingStructure = false;

function schedule(kind: ChangeKind): void {
  pendingStructure ||= kind === 'structure';
  if (raf) return;
  raf = requestAnimationFrame(flush);
}

let controlsKind: string | null = null;
function renderControls(s: AppState): void {
  const body = section?.querySelector<HTMLElement>('#d-controls-body');
  if (!body) return;
  const fid = focusedId();
  // P: same rig (e.g. a species tick re-ranks the colour list) → patch in place: the rail keeps its nodes, so only the
  // changed options re-lay-out; syncControls() right after re-applies every live value. A new rig is rebuilt.
  const html = rigBodyHtml(s);
  if (controlsKind === s.rig.kind && body.firstChild) patchHtmlIfChanged(body, html);
  else {
    body.innerHTML = html;
    setHtmlCache(body, html);
  }
  controlsKind = s.rig.kind;
  restoreFocusById(fid);
}

function syncControls(s: AppState): void {
  if (!section) return;
  const active = document.activeElement;
  for (const [id, f] of Object.entries(FIELDS)) {
    const el = document.getElementById(id);
    if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement)) continue;
    const v = f.get(s);
    if (v === undefined) continue;
    if (el instanceof HTMLInputElement && el.type === 'checkbox') {
      if (el.checked !== (v === true)) el.checked = v === true;
    } else if (el !== active || el.type === 'range') {
      if (el.value !== String(v)) el.value = String(v);
    }
    if (f.type === 'range' && f.range && typeof v === 'number') {
      const p = pct(v, f.range(s));
      if (el.style.getPropertyValue('--pct') !== p) el.style.setProperty('--pct', p);
      const val = document.getElementById(`${id}-val`);
      const t = fmt(v, f.dp ?? 2);
      if (val && val.textContent !== t) val.textContent = t;
    }
    if (f.hint) {
      const h = document.getElementById(`${id}-hint`);
      const t = f.hint(s);
      if (h && h.textContent !== t) h.textContent = t;
    }
  }
  for (const [name, g] of Object.entries(GROUPS)) {
    const v = g.get(s);
    if (v === undefined) continue;
    const el = document.getElementById(`${name}-${v}`);
    if (el instanceof HTMLInputElement && !el.checked) el.checked = true;
  }
  for (const sp of SPECIES) {
    const el = document.getElementById(`sp-${sp.id}`);
    const on = s.conditions.species.includes(sp.id);
    if (el instanceof HTMLInputElement && el.checked !== on) el.checked = on;
  }
  const cnt = document.getElementById('sp-count');
  const pt = pickedText(s);
  if (cnt && cnt.textContent !== pt) cnt.textContent = pt;
  const clr = document.getElementById('species-clear');
  if (clr instanceof HTMLButtonElement && clr.disabled !== !s.conditions.species.length) {
    if (!s.conditions.species.length && document.activeElement === clr) document.getElementById('sp-count')?.closest('section')?.querySelector<HTMLElement>('input')?.focus({ preventScroll: true });
    clr.disabled = !s.conditions.species.length;
  }
  const fit = rigFit(s.conditions.species);
  for (const k of RIG_KINDS) {
    const lab = document.querySelector(`label[for="rig-kind-${k}"]`);
    const on = fit.has(k);
    for (const el of lab?.querySelectorAll<HTMLElement>('.fit, .fit-txt') ?? []) if (el.hidden === on) el.hidden = !on;
  }
  const lastPresetId = getLastPresetId(); // a guide-only preset leaves every chip unpressed
  for (const p of SETUP_PRESETS) {
    const b = document.getElementById(`preset-${p.id}`);
    const v = String(p.id === lastPresetId);
    if (b && b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); // no style invalidation per frame
  }
}

function setIfChanged(id: string, html: string): void {
  setHtmlIfChanged(section?.querySelector(`#${id}`), html);
}


function flush(): void {
  raf = 0;
  if (!section?.isConnected) return;
  const t0 = performance.now();
  const s = getState();
  if (pendingStructure) renderControls(s);
  pendingStructure = false;
  syncControls(s);
  setIfChanged('calc-inputs', calcHtml(s));
  setIfChanged('species-advice', adviceHtml(s));
  viewer?.update(s); // strip, note, visible diagram(s), undo/redo state
  sheets?.update(s); // action-bar values
  if (import.meta.env.DEV) window.__brdRenderMs = performance.now() - t0;
  countRender('designer');
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

function applyField(id: string, raw: FieldValue, doCommit: boolean): void {
  const f = FIELDS[id];
  if (!f) return;
  update((d) => f.set(d, raw), f.structure ? 'structure' : 'value');
  if (doCommit) commit();
}

function onInput(e: Event): void {
  const el = e.target;
  // Range drag: update value only — never renderControls, never commit.
  if (el instanceof HTMLInputElement && el.type === 'range' && FIELDS[el.id]) {
    const r = FIELDS[el.id]!.range?.(getState());
    if (r) el.style.setProperty('--pct', pct(Number(el.value), r)); // the fill follows the thumb in this frame
    applyField(el.id, Number(el.value), false);
  }
}

function onChange(e: Event): void {
  const el = e.target;
  if (el instanceof HTMLInputElement) {
    if (el.dataset.species) {
      const id = el.dataset.species;
      const on = el.checked;
      // 'structure': the jig colour list re-ranks for the targets (4.Y); the rig itself is never changed here
      update((d) => {
        d.conditions.species = on ? [...d.conditions.species, id] : d.conditions.species.filter((x) => x !== id);
      }, 'structure');
      commit();
      return;
    }
    if (el.type === 'radio' && GROUPS[el.name]) {
      const g = GROUPS[el.name]!;
      update((d) => g.set(d, el.value), g.structure ? 'structure' : 'value');
      commit();
      return;
    }
    if (!FIELDS[el.id]) return;
    if (el.type === 'checkbox') applyField(el.id, el.checked, true);
    else {
      applyField(el.id, Number(el.value), true);
      if (el.type === 'number') {
        const v = FIELDS[el.id]!.get(getState());
        if (v !== undefined && el.value !== String(v)) el.value = String(v); // show the clamped value
      }
    }
    return;
  }
  if (el instanceof HTMLSelectElement && FIELDS[el.id]) applyField(el.id, el.value, true);
}

function onClick(e: Event): void {
  const t = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-step],[data-action]') : null;
  if (!t) return;
  if (t.dataset.step) {
    const id = t.dataset.for ?? '';
    const f = FIELDS[id];
    if (!f?.range) return;
    const s = getState();
    const v = f.get(s);
    if (typeof v !== 'number') return;
    applyField(id, v + Number(t.dataset.step) * f.range(s).step, true);
    return;
  }
  if (t.dataset.action === 'species-suggest') {
    // one undo step, the same as tapping the rig type key
    const k = t.dataset.kind ?? '';
    update((d) => GROUPS['rig-kind']!.set(d, k), 'structure');
    commit();
    document.getElementById(`rig-kind-${k}`)?.focus({ preventScroll: true });
  } else if (t.dataset.action === 'species-wire') {
    update((d) => {
      if (d.rig.kind === 'paternoster' || d.rig.kind === 'float') d.rig.wire.on = true; // keeps cm
    }, 'structure');
    commit();
    document.getElementById('wire-on')?.focus({ preventScroll: true });
  } else if (t.dataset.action === 'species-clear') {
    if (!getState().conditions.species.length) return;
    update((d) => void (d.conditions.species = []), 'structure'); // one undo step
    commit();
  } else if (t.dataset.action === 'preset') applyPreset(t.dataset.id ?? DEFAULT_PRESET_ID);
  else if (t.dataset.action === 'reset') applyPreset(getLastPresetId());
}

/** Build the designer into root. Returns a dispose function (unsubscribe, cancel rAF, drop the viewer's listeners). */
export function render(root: HTMLElement): () => void {
  const s = getState();
  root.innerHTML = shellHtml(s);
  section = root.querySelector<HTMLElement>('.designer');
  if (!section) return () => {};
  const own = section;
  own.addEventListener('input', onInput);
  own.addEventListener('change', onChange);
  own.addEventListener('click', onClick);
  let sh: Sheets | null = null;
  const vw = mountViewer(own, { route: 'designer', onHot: (id) => lazy.hot(id, getState()) });
  viewer = vw;
  // CP7b: the sheet controller arrives ~1 frame later (lazy chunk); action-bar values are already in the markup
  const lazy = loadSheets(own, { route: 'designer', viewer: vw }, (x) => {
    sh = x;
    sheets = x;
    x.update(getState());
  });
  const unsub = subscribe((_s, kind) => schedule(kind));
  pendingStructure = true;
  flush();
  return () => {
    unsub();
    lazy.dispose();
    vw.dispose();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    pendingStructure = false;
    if (section === own) section = null;
    if (viewer === vw) viewer = null;
    if (sheets === sh) sheets = null;
  };
}
