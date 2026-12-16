// Guide (spec §7.4 + §9, PLAN CP4 step 6): setups, bite steps, tips, gear checklist, beer rules.
import { BEER_RULES, BITE_STEPS, CHECKLIST, SETUPS, SQUID_GUIDE, TIPS } from '../data/guide';
import { GEAR_IDS, STORAGE_GEAR, applyPreset, parseGear, safeGet, safeSet, serializeGear } from '../state';
import { esc } from './html';

/** Ticked gear ids. Loaded once; kept in memory so ticks still work when storage is off. */
let gear: Set<string> | null = null;

function gearSet(): Set<string> {
  gear ??= parseGear(safeGet(STORAGE_GEAR));
  return gear;
}

function saveGear(): void {
  safeSet(STORAGE_GEAR, serializeGear(gearSet()));
}

// ---------------------------------------------------------------------------
// Markup
// ---------------------------------------------------------------------------

function setupsHtml(): string {
  return SETUPS.map(
    (s) => `<article class="panel setup" aria-labelledby="setup-${s.id}-title">
  <h3 id="setup-${s.id}-title">${esc(s.title)}</h3>
  <dl class="setup-dl">
    <dt>Lure / bait</dt><dd>${esc(s.lure)}</dd>
    <dt>Line</dt><dd>${esc(s.line)}</dd>
    <dt>Targets</dt><dd>${esc(s.targets)}</dd>
    <dt>Tip</dt><dd>${esc(s.tip)}</dd>
  </dl>
  <button type="button" class="btn" id="open-${s.id}" data-action="open" data-preset="${esc(s.presetId)}" aria-describedby="setup-${s.id}-title">Open in designer</button>
</article>`,
  ).join('');
}

function countIn(catId: string): number {
  const cat = CHECKLIST.find((c) => c.id === catId);
  const g = gearSet();
  return cat ? cat.items.filter((i) => g.has(i.id)).length : 0;
}

function checklistHtml(): string {
  const g = gearSet();
  return CHECKLIST.map((c) => {
    const items = c.items
      .map(
        (i) =>
          `<li class="check-field"><input type="checkbox" id="gear-${i.id}" data-gear="${i.id}"${g.has(i.id) ? ' checked' : ''}><label for="gear-${i.id}">${esc(i.label)}</label></li>`,
      )
      .join('');
    return `<fieldset class="panel gear-cat"><legend>${esc(c.title)} <span class="gear-count" id="gear-count-${c.id}">${countIn(c.id)}/${c.items.length}</span></legend><ul class="gear-list">${items}</ul></fieldset>`;
  }).join('');
}

const clearButtonHtml = (n: number) =>
  `<button type="button" class="btn" id="gear-clear" data-action="clear"${n === 0 ? ' disabled' : ''}>Clear all</button>`;

const confirmHtml = (n: number) => `<div class="gear-confirm" role="group" aria-labelledby="gear-clear-q">
  <span id="gear-clear-q">Clear all ${n} tick${n === 1 ? '' : 's'}?</span>
  <button type="button" class="btn" id="gear-clear-no" data-action="clear-no">Cancel</button>
  <button type="button" class="btn btn-danger" id="gear-clear-yes" data-action="clear-yes">Clear</button>
</div>`;

/** Decorative drinks cooler + can (no emoji). */
const BEER_ART = `<svg class="beer-art" viewBox="0 0 64 48" width="64" height="48" aria-hidden="true" focusable="false">
<rect x="4" y="16" width="38" height="28" rx="4" fill="#4FC3F7"/><rect x="4" y="10" width="38" height="9" rx="3" fill="#EAF2F4"/>
<rect x="16" y="6" width="14" height="5" rx="2" fill="#9FB7C0"/><rect x="48" y="18" width="12" height="26" rx="3" fill="#F2C14E"/>
<rect x="48" y="24" width="12" height="7" fill="#FF8A3D"/><rect x="50" y="15" width="8" height="3" rx="1" fill="#C9D3D8"/></svg>`;

function shellHtml(): string {
  const total = gearSet().size;
  return `<section class="view guide" aria-labelledby="guide-title">
  <h1 id="guide-title">Guide</h1>
  <p class="muted">Six popular setups for the Barelang reefs, tips, and a day-trip checklist for a crew of 4.</p>

  <section aria-labelledby="setups-title">
    <h2 id="setups-title">Six setups</h2>
    <div class="setups">${setupsHtml()}</div>
  </section>

  <section class="panel squid" aria-labelledby="squid-title">
    <h2 id="squid-title">${esc(SQUID_GUIDE.title)}</h2>
    <p>${esc(SQUID_GUIDE.intro)}</p>
    <ul class="tips">${SQUID_GUIDE.items.map((t) => `<li><strong>${esc(t.title)}.</strong> ${esc(t.text)}</li>`).join('')}</ul>
    <div class="squid-open">${SQUID_GUIDE.presets
      .map(
        (p) =>
          `<p><strong id="squid-${p.id}-title">${esc(p.label)}.</strong> ${esc(p.text)} <button type="button" class="btn" id="open-${p.id}" data-action="open" data-preset="${esc(p.id)}" aria-describedby="squid-${p.id}-title">Open in designer</button></p>`,
      )
      .join('')}</div>
  </section>

  <section class="panel" aria-labelledby="bite-title">
    <h2 id="bite-title">When a fish bites</h2>
    <ol class="bite-steps">${BITE_STEPS.map((b) => `<li><strong>${esc(b.title)}.</strong> ${esc(b.text)}</li>`).join('')}</ol>
  </section>

  <section class="panel" aria-labelledby="tips-title">
    <h2 id="tips-title">Tips</h2>
    <ul class="tips">${TIPS.map((t) => `<li><strong>${esc(t.title)}.</strong> ${esc(t.text)}</li>`).join('')}</ul>
  </section>

  <section aria-labelledby="gear-title">
    <h2 id="gear-title">Gear checklist</h2>
    <div class="gear-head">
      <p class="gear-total" id="gear-total" aria-live="polite">${total}/${GEAR_IDS.length} packed</p>
      <div id="gear-clear-area">${clearButtonHtml(total)}</div>
    </div>
    <div class="gear-grid">${checklistHtml()}</div>
  </section>

  <section class="panel beer" aria-labelledby="beer-title">
    <div class="beer-head">${BEER_ART}<h2 id="beer-title">Beer on board, done right</h2></div>
    <ul>${BEER_RULES.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
  </section>
</section>`;
}

// ---------------------------------------------------------------------------
// Render + events
// ---------------------------------------------------------------------------

/** Build the guide into root. Returns its dispose function (no store subscription here). */
export function render(root: HTMLElement): () => void {
  root.innerHTML = shellHtml();
  const section = root.querySelector<HTMLElement>('.guide')!;
  const area = section.querySelector<HTMLElement>('#gear-clear-area')!;

  /** Patch only the counters + Clear button state; never re-render the list (keeps focus). */
  const updateCounters = () => {
    const g = gearSet();
    for (const c of CHECKLIST) {
      const el = section.querySelector(`#gear-count-${c.id}`);
      const t = `${countIn(c.id)}/${c.items.length}`;
      if (el && el.textContent !== t) el.textContent = t;
    }
    const total = section.querySelector('#gear-total');
    const t = `${g.size}/${GEAR_IDS.length} packed`;
    if (total && total.textContent !== t) total.textContent = t;
    const btn = section.querySelector<HTMLButtonElement>('#gear-clear');
    if (btn) btn.disabled = g.size === 0;
  };

  const closeConfirm = () => {
    area.innerHTML = clearButtonHtml(gearSet().size);
    const btn = section.querySelector<HTMLButtonElement>('#gear-clear');
    if (btn && !btn.disabled) btn.focus();
    else section.querySelector<HTMLInputElement>('input[data-gear]')?.focus();
  };

  section.addEventListener('change', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || !el.dataset.gear) return;
    const g = gearSet();
    if (el.checked) g.add(el.dataset.gear);
    else g.delete(el.dataset.gear);
    saveGear();
    updateCounters();
    // H1: keep an open confirm in step with the count (close it when nothing is left to clear)
    const q = section.querySelector('#gear-clear-q');
    if (q) {
      const n = g.size;
      if (n === 0) closeConfirm();
      else q.textContent = `Clear all ${n} tick${n === 1 ? '' : 's'}?`;
    }
  });

  section.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-action]') : null;
    if (!t) return;
    switch (t.dataset.action) {
      case 'open':
        if (applyPreset(t.dataset.preset ?? '')) location.hash = '#designer';
        break;
      case 'clear': {
        const n = gearSet().size;
        if (n === 0) return;
        area.innerHTML = confirmHtml(n);
        section.querySelector<HTMLButtonElement>('#gear-clear-no')?.focus();
        break;
      }
      case 'clear-yes':
        gearSet().clear();
        saveGear();
        for (const box of section.querySelectorAll<HTMLInputElement>('input[data-gear]')) box.checked = false;
        updateCounters();
        closeConfirm();
        break;
      case 'clear-no':
        closeConfirm();
        break;
    }
  });

  section.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && area.querySelector('.gear-confirm')) {
      e.preventDefault();
      closeConfirm();
    }
  });

  return () => {};
}

