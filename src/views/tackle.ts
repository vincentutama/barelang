// Rod & line picker (spec §7.3, PLAN CP4 step 5). Same store as the designer; tackle feeds its physics live.
import type { AppState, CheckResult, Level, MainLine, ReelId, RodId } from '../types';
import { commit, getState, subscribe, switchMainKind, update, withMain, withReel } from '../state';
import type { ChangeKind } from '../state';
import { RODS } from '../data/rods';
import { REELS, capacityM, reelById } from '../data/reels';
import { LEADER_LB, MONO_TABLE, PE_TABLE, mainDiameterMm } from '../data/lines';
import { LEADER_LENGTH_RANGE, RIG_LABELS, SPOOL_RANGE } from '../data/rigs';
import type { NumRange } from '../data/rigs';
import { leanFor, leanLevel, runChecks } from '../tackle/checks';
import {
  countRender,
  esc,
  fmt,
  focusedId,
  rafScheduler,
  restoreFocusById,
  setHtmlIfChanged,
} from './html';
import { mountViewer, viewerHtml } from './viewer';
import { actbarHtml, loadSheets } from './sheet';
import type { Sheets } from './sheet';

// ---------------------------------------------------------------------------
// Markup
// ---------------------------------------------------------------------------

/** "1.5" → "1_5" for ids. */
const idNum = (v: number) => String(v).replace('.', '_');

function mainName(m: MainLine): string {
  return m.kind === 'pe' ? `PE ${m.rating}` : `${m.rating} lb mono`;
}

function reelCapText(id: string): string {
  const r = reelById(id);
  if (!r) return '';
  return `${r.capacities.map((c) => `PE ${c.pe} × ${c.m} m`).join(' / ')}, approx.`;
}

function rodCards(s: AppState): string {
  const cards = RODS.map((r) => {
    const id = `rod-${r.id}`;
    const reel = r.reel === 'either' ? 'Spinning or overhead' : r.reel === 'spinning' ? 'Spinning' : 'Overhead';
    return `<span class="opt"><input type="radio" class="vh" name="rod" id="${id}" value="${r.id}"${r.id === s.tackle.rodId ? ' checked' : ''}><label for="${id}" class="card">
<span class="card-title">${esc(r.name)}</span>
<span class="card-specs">${esc(r.lengthFt)}, ${esc(reel.toLowerCase())}, PE ${r.pe.min}–${r.pe.max}<br>${esc(r.weightNote)} (approx.), ${esc(r.power.toLowerCase())} power, ${esc(r.action.toLowerCase())} action</span>
<span class="card-best">${esc(r.bestFor)}</span>
</label></span>`;
  }).join('');
  // CP7b: a rail section with its own "Rod" heading (the sheet groups by section); the legend stays for AT
  return `<section class="rail-sec" data-sheet-sec="rod" aria-labelledby="rod-title">
  <div class="rail-head"><h2 id="rod-title">Rod</h2></div>
  <fieldset class="t-rods"><legend class="vh">Rod</legend><div class="cards">${cards}</div></fieldset>
</section>`;
}

function stepperHtml(id: string, label: string, unit: string, v: number, r: NumRange, hint: string): string {
  const lower = label.toLowerCase();
  return `<div class="field">
  <div class="field-head"><label for="${id}">${esc(label)} (${unit})</label><span class="hint" id="${id}-hint">${esc(hint)}</span></div>
  <div class="stepper">
    <button type="button" class="step-btn" id="${id}-dec" data-step="-1" data-for="${id}" aria-label="Decrease ${esc(lower)}">−</button>
    <input type="number" id="${id}" inputmode="decimal" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}" aria-describedby="${id}-hint">
    <button type="button" class="step-btn" id="${id}-inc" data-step="1" data-for="${id}" aria-label="Increase ${esc(lower)}">+</button>
  </div>
</div>`;
}

function seg(name: string, legend: string, opts: { id: string; value: string; label: string }[], cur: string): string {
  const inner = opts
    .map(
      (o) =>
        `<span class="opt"><input type="radio" class="vh" name="${name}" id="${o.id}" value="${esc(o.value)}"${o.value === cur ? ' checked' : ''}><label for="${o.id}">${esc(o.label)}</label></span>`,
    )
    .join('');
  return `<fieldset class="seg seg-cols-2"><legend>${esc(legend)}</legend><div class="seg-opts">${inner}</div></fieldset>`;
}

function chips(name: string, legend: string, opts: { id: string; value: string; label: string }[], cur: string): string {
  const inner = opts
    .map(
      (o) =>
        `<span class="opt"><input type="radio" class="vh" name="${name}" id="${o.id}" value="${esc(o.value)}"${o.value === cur ? ' checked' : ''}><label class="chip" for="${o.id}">${esc(o.label)}</label></span>`,
    )
    .join('');
  return `<fieldset class="chips"><legend>${esc(legend)}</legend><div class="chip-row">${inner}</div></fieldset>`;
}

function pickersHtml(s: AppState): string {
  const t = s.tackle;
  const reel = reelById(t.reelId);
  const fits = reel ? capacityM(reel, mainDiameterMm(t.main)) : 0;
  const reelOpts = REELS.map(
    (r) => `<option value="${r.id}"${r.id === t.reelId ? ' selected' : ''}>${esc(`${r.name} (${reelCapText(r.id)})`)}</option>`,
  ).join('');
  const ratingOpts =
    t.main.kind === 'pe'
      ? PE_TABLE.map((r) => ({ id: `main-pe-${idNum(r.pe)}`, value: String(r.pe), label: `PE ${r.pe} · ~${r.breakLb} lb (approx.)` }))
      : MONO_TABLE.map((r) => ({ id: `main-mono-${r.lb}`, value: String(r.lb), label: `${r.lb} lb mono` }));
  return `${rodCards(s)}
<section class="rail-sec" data-sheet-sec="reel" aria-labelledby="reel-title">
  <div class="rail-head"><h2 id="reel-title">Reel</h2></div>
  <div class="field">
    <div class="field-head"><label for="reel">Reel size</label></div>
    <select id="reel">${reelOpts}</select>
  </div>
  ${stepperHtml('spool-m', 'Line on the spool', 'm', t.spoolM, SPOOL_RANGE, `≈ ${fits} m of ${mainName(t.main)} fits (approx.)`)}
</section>
<section class="rail-sec" data-sheet-sec="line" aria-labelledby="main-title">
  <div class="rail-head"><h2 id="main-title">Main line</h2></div>
  ${seg(
    'main-kind',
    'Type',
    [
      { id: 'main-kind-pe', value: 'pe', label: 'PE braid' },
      { id: 'main-kind-mono', value: 'mono', label: 'Mono' },
    ],
    t.main.kind,
  )}
  ${chips('main-rating', t.main.kind === 'pe' ? 'PE rating' : 'Mono strength', ratingOpts, String(t.main.rating))}
</section>
<section class="rail-sec" data-sheet-sec="leader" aria-labelledby="leader-title">
  <div class="rail-head"><h2 id="leader-title">Leader</h2></div>
  ${seg(
    'leader-material',
    'Material',
    [
      { id: 'leader-fluoro', value: 'fluoro', label: 'Fluorocarbon' },
      { id: 'leader-nylon', value: 'nylon', label: 'Nylon' },
    ],
    t.leader.material,
  )}
  ${chips(
    'leader-lb',
    'Strength',
    LEADER_LB.map((lb) => ({ id: `leader-lb-${lb}`, value: String(lb), label: `${lb} lb` })),
    String(t.leader.lb),
  )}
  ${stepperHtml('leader-m', 'Leader length', 'm', t.leader.lengthM, LEADER_LENGTH_RANGE, '0.5–5 m')}
</section>`;
}

// ---- Checks panel ----

const LEVEL_PREFIX: Record<Level, string> = { ok: 'OK: ', warn: 'Warning: ', bad: 'Problem: ' };

/** 24×24 status icons (spec §7.3: drawn, never the ✓ ⚠ ✕ glyphs). */
const ICONS: Record<Level, string> = {
  ok: '<circle cx="12" cy="12" r="10" fill="none" stroke="#C8F25A" stroke-width="2"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#C8F25A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  warn: '<path d="M12 2.8L22 20.5H2z" fill="none" stroke="#F2C14E" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v5.5" stroke="#F2C14E" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="#F2C14E"/>',
  bad: '<circle cx="12" cy="12" r="10" fill="none" stroke="#FF5F7E" stroke-width="2"/><path d="M8 8l8 8M16 8l-8 8" stroke="#FF5F7E" stroke-width="2.4" stroke-linecap="round"/>',
};

export function checkIcon(level: Level): string {
  return `<svg class="check-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${ICONS[level]}</svg>`;
}

export function checksSummary(rows: readonly CheckResult[]): string {
  const c = { ok: 0, warn: 0, bad: 0 };
  for (const r of rows) c[r.level]++;
  return `${c.ok} OK · ${c.warn} warning${c.warn === 1 ? '' : 's'} · ${c.bad} problem${c.bad === 1 ? '' : 's'}`;
}

function checksListHtml(rows: readonly CheckResult[]): string {
  return rows
    .map(
      (r) =>
        `<li id="check-${r.id}" class="check is-${r.level}">${checkIcon(r.level)}<div><span class="vh">${LEVEL_PREFIX[r.level]}</span><strong>${esc(r.title)}</strong><span class="check-detail">${esc(r.detail)}</span></div></li>`,
    )
    .join('');
}

/** One line showing that tackle feeds the designer's physics. */
function physicsHtml(s: AppState): string {
  const rig = esc(RIG_LABELS[s.rig.kind]);
  const link = '<a href="#designer">open the designer</a>';
  const lean = leanFor(s);
  if (lean === null) return `${rig}: line lean not applicable (float rig) — ${link}`;
  const lvl = leanLevel(lean, s.rig.kind);
  if (!lean.holds) return `${rig}: <span class="lvl-text-bad">won't hold bottom</span> on ${esc(mainName(s.tackle.main))} — ${link}`;
  return `${rig}: line lean <span class="lvl-text-${lvl}">${Math.round(lean.deg)}°</span> · ${fmt(lean.lineOutM, 1)} m out — ${link}`;
}

function shellHtml(): string {
  // DOM order = phone order: pinned viewer, pickers, then the checks directly under them (spec §7.3)
  return `<section class="view tackle" aria-labelledby="tackle-title">
  <div class="t-shell">
    ${viewerHtml({ route: 'tackle' })}
    <div class="t-params" id="param-sheet">
      <div class="t-col rail">
        <h1 id="tackle-title">Rod &amp; line</h1>
        <p class="muted">Pick a rod, reel, main line and leader. The checks update as you go, and the designer uses the same line.</p>
        <div class="t-pickers" id="t-pickers"></div>
      </div>
      <section id="checks" class="checks rail" data-sheet-sec="checks" aria-labelledby="checks-title">
        <div class="rail-head"><h2 id="checks-title">Checks</h2></div>
        <p id="checks-summary" class="checks-summary" aria-live="polite"></p>
        <p id="physics-line" class="physics-line"></p>
        <ul id="checks-list" class="checks-list"></ul>
      </section>
    </div>
    ${actbarHtml('tackle')}
  </div>
</section>`;
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

type TackleMut = (d: AppState) => void;

function change(mut: TackleMut, kind: ChangeKind = 'structure', doCommit = true): void {
  update(mut, kind);
  if (doCommit) commit();
}

const NUMBERS: Record<string, { range: NumRange; get(s: AppState): number; set(d: AppState, v: number): void }> = {
  'spool-m': {
    range: SPOOL_RANGE,
    get: (s) => s.tackle.spoolM,
    set: (d, v) => void (d.tackle.spoolM = v),
  },
  'leader-m': {
    range: LEADER_LENGTH_RANGE,
    get: (s) => s.tackle.leader.lengthM,
    set: (d, v) => void (d.tackle.leader.lengthM = v),
  },
};

function onChange(e: Event): void {
  const el = e.target;
  if (el instanceof HTMLSelectElement && el.id === 'reel') {
    change((d) => void (d.tackle = withReel(d.tackle, el.value as ReelId)));
    return;
  }
  if (!(el instanceof HTMLInputElement)) return;
  const v = el.value;
  if (el.type === 'number' && NUMBERS[el.id]) {
    const f = NUMBERS[el.id]!;
    const num = Number(v);
    if (Number.isFinite(num) && v !== '') change((d) => f.set(d, num), 'value');
    commit();
    const shown = String(f.get(getState()));
    if (el.value !== shown) el.value = shown; // show the clamped value
    return;
  }
  if (el.type !== 'radio') return;
  switch (el.name) {
    case 'rod':
      change((d) => void (d.tackle.rodId = v as RodId));
      break;
    case 'main-kind':
      change((d) => void (d.tackle = withMain(d.tackle, switchMainKind(d.tackle.main, v === 'mono' ? 'mono' : 'pe'))));
      break;
    case 'main-rating':
      change((d) => void (d.tackle = withMain(d.tackle, { kind: d.tackle.main.kind, rating: Number(v) })));
      break;
    case 'leader-material':
      change((d) => void (d.tackle.leader.material = v === 'nylon' ? 'nylon' : 'fluoro'));
      break;
    case 'leader-lb':
      change((d) => void (d.tackle.leader.lb = Number(v)));
      break;
  }
}

/** Typing in a number box: live value, no history step and no picker re-render (commit on change). */
function onInput(e: Event): void {
  const el = e.target;
  if (!(el instanceof HTMLInputElement) || el.type !== 'number' || !NUMBERS[el.id]) return;
  const num = Number(el.value);
  if (el.value === '' || !Number.isFinite(num)) return;
  update((d) => NUMBERS[el.id]!.set(d, num), 'value');
}

function onClick(e: Event): void {
  const t = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-step]') : null;
  if (!t) return;
  const f = NUMBERS[t.dataset.for ?? ''];
  if (!f) return;
  const cur = f.get(getState());
  change((d) => f.set(d, cur + Number(t.dataset.step) * f.range.step));
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------

/** Build the tackle screen into root. Returns its dispose function. */
export function render(root: HTMLElement): () => void {
  root.innerHTML = shellHtml();
  const section = root.querySelector<HTMLElement>('.tackle')!;
  const pickers = section.querySelector<HTMLElement>('#t-pickers')!;
  const summary = section.querySelector<HTMLElement>('#checks-summary')!;
  const physics = section.querySelector<HTMLElement>('#physics-line')!;
  const list = section.querySelector<HTMLElement>('#checks-list')!;
  let structure = true;
  let sheets: Sheets | null = null;
  const viewer = mountViewer(section, { route: 'tackle', onHot: (id) => lazy.hot(id, getState()) });
  const lazy = loadSheets(
    section,
    {
      route: 'tackle',
      viewer,
    },
    (x) => {
      sheets = x;
      x.update(getState());
    },
  );

  const flush = () => {
    if (!section.isConnected) return;
    const s = getState();
    if (structure) {
      const fid = focusedId();
      if (setHtmlIfChanged(pickers, pickersHtml(s))) restoreFocusById(fid);
    }
    structure = false;
    const rows = runChecks(s);
    const sum = checksSummary(rows);
    if (summary.textContent !== sum) summary.textContent = sum; // the live region stays put; only its text changes
    setHtmlIfChanged(physics, physicsHtml(s));
    setHtmlIfChanged(list, checksListHtml(rows));
    viewer.update(s);
    sheets?.update(s);
    countRender('tackle');
  };
  const raf = rafScheduler(flush);

  section.addEventListener('change', onChange);
  section.addEventListener('input', onInput);
  section.addEventListener('click', onClick);
  const unsub = subscribe((_s, kind) => {
    structure ||= kind === 'structure';
    raf.schedule();
  });
  flush();
  return () => {
    unsub();
    raf.cancel();
    lazy.dispose();
    viewer.dispose();
  };
}
