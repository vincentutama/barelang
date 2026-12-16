// Shared rig viewer (PLAN 4.V + 4.W): toolbar, then the screen (data bar, note, diagram panes), and the share popover.
// The designer and tackle views both mount it; it renders from their rAF flush (one render path).
import type { AppState } from '../types';
import { canRedo, canUndo, getState, redo, safeGet, safeSet, undo } from '../state';
import { downloadBlob, exportPng, keyNumbers, pngFilename, shareText, shareUrl, whatsappUrl } from '../share';
import { CLARITIES, CURRENTS, RIG_LABELS, limitDeg } from '../data/rigs';
import { leanFor } from '../tackle/checks';
import { adviceNote, targetTags } from '../species-advice';
import { closeupSvg, egiCloseupReady, loadEgiCloseup } from '../diagram/closeup';
import { waterviewSvg } from '../diagram/waterview';
import { esc, patchHtmlIfChanged, patchSvgIfChanged, setHtmlIfChanged } from './html';
import type { ActionView } from '../action/view';
import { SHEET_MQ } from './sheet';

/** CP7b first-run hint (sheet mode only), until the first hotspot tap. */
export const HINT_KEY = 'brd:hint:v1';
export const HINT_TEXT = 'Tip: tap the rig or the water to change it.';

/** Diagram panes (SVG) + the Action pane (4.X, canvas, lazy-loaded). */
export type SvgPane = 'closeup' | 'water';
export type Pane = SvgPane | 'action';
export type ViewerRoute = 'designer' | 'tackle';

/** Pane shown first on each route when only one fits (in memory, never persisted). */
export const DEFAULT_PANE: Readonly<Record<ViewerRoute, Pane>> = { designer: 'closeup', tackle: 'water' };
const paneByRoute: Record<ViewerRoute, Pane> = { ...DEFAULT_PANE };
export const PANES: readonly SvgPane[] = ['closeup', 'water'];
const PANE_NAME: Record<SvgPane, string> = { closeup: 'Close-up', water: 'Water view' };

/** Which radio is lit: when both diagrams fit, Water is not a key (the water view is always on), so it maps to Rig. */
export function litPane(pane: Pane, both: boolean): Pane {
  return both && pane === 'water' ? 'closeup' : pane;
}
/** The SVG panes to build: both when they fit (the left column shows Action instead of the rig if it's chosen). */
export function svgPanesFor(pane: Pane, both: boolean): SvgPane[] {
  if (both) return pane === 'action' ? ['water'] : ['closeup', 'water'];
  return pane === 'action' ? [] : [pane];
}

/** Accessible name of a diagram box that can be scrolled (Lighthouse scrollable-region-focusable). */
export function scrollBoxLabel(p: SvgPane): string {
  return `${PANE_NAME[p]} (scroll to see all)`;
}

// ---------------------------------------------------------------------------
// Markup
// ---------------------------------------------------------------------------

const ICON = (paths: string) =>
  `<svg class="btn-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
export const ICONS = {
  undo: ICON('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: ICON('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  reset: ICON('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  share: ICON('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>'),
  close: ICON('<path d="M6 6l12 12M18 6 6 18"/>'),
  link: ICON('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  chat: ICON('<path d="M4 20l1.4-4A8 8 0 1 1 8.6 19z"/>'),
  image: ICON('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
};

function currentShareUrl(s: AppState = getState()): string {
  return shareUrl(location.href, s);
}

function waHref(s: AppState = getState()): string {
  return whatsappUrl(shareText(s, currentShareUrl(s)));
}

/** Toolbar button: icon + text; the text is visually hidden while the viewer is narrow (the aria-label stays). */
function barButton(id: string, action: string, icon: string, label: string, extra = '', cls = ''): string {
  return `<button type="button" class="btn vw-btn${cls ? ` ${cls}` : ''}" id="${id}" data-action="${action}" aria-label="${esc(label)}"${extra}>${icon}<span class="vw-btn-text">${esc(label)}</span></button>`;
}

/** Share popover content: the CP5 share panel, same ids. */
function shareHtml(): string {
  const native =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'
      ? `<button type="button" class="btn" id="share-native" data-action="share-native">${ICONS.share}Share…</button>`
      : '';
  return `<div id="share-pop" popover class="panel share-pop" role="dialog" aria-labelledby="share-title">
  <div class="share-head">
    <h2 id="share-title">Share</h2>
    <button type="button" class="btn vw-btn" id="share-close" data-action="share-close" popovertarget="share-pop" popovertargetaction="hide" aria-label="Close">${ICONS.close}</button>
  </div>
  <div class="share-btns">
    <button type="button" class="btn" id="share-copy" data-action="share-copy">${ICONS.link}Copy link</button>
    <a id="share-wa" class="btn" data-action="share-wa" href="${esc(waHref())}" target="_blank" rel="noopener">${ICONS.chat}Share to WhatsApp</a>
    ${native}
    <button type="button" class="btn btn-accent" id="share-png" data-action="share-png">${ICONS.image}Save image</button>
  </div>
  <p id="share-status" class="share-status" role="status"></p>
  <div id="share-fallback" class="share-fallback" hidden><label for="share-url">Share link</label><input id="share-url" readonly></div>
</div>`;
}

/** Lean dial geometry (PLAN 4.W C11): pivot (8,8), radius 48; angle 0 = straight down, positive = down-current. */
export function dialPoint(deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [+(8 + 48 * Math.sin(a)).toFixed(1), +(8 + 48 * Math.cos(a)).toFixed(1)];
}
export function dialArc(from: number, to: number): string {
  const [x1, y1] = dialPoint(from);
  const [x2, y2] = dialPoint(to);
  return `M${x1} ${y1}A48 48 0 0 0 ${x2} ${y2}`;
}
const DIAL_MAX = 88;

/** Static dial (aria-hidden: the strip's text carries the meaning); update() moves the needle and the θ arc. */
function dialHtml(): string {
  return `<svg class="rs-dial" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
<line x1="8" y1="8" x2="8" y2="60" class="rs-plumb"/>
<path class="rs-zone rs-zone-ok" d=""/><path class="rs-zone rs-zone-warn" d=""/><path class="rs-zone rs-zone-bad" d=""/>
<path class="rs-arc" d="" pathLength="${DIAL_MAX}"/>
<line x1="8" y1="8" x2="8" y2="56" class="rs-needle"/>
<circle cx="8" cy="8" r="3" class="rs-pivot"/></svg>`;
}

/** Viewer title (desktop toolbar): rig name + the conditions in one line. */
export function viewerTitle(s: AppState): { rig: string; conditions: string } {
  const c = s.conditions;
  const cur = CURRENTS[c.current];
  return {
    rig: RIG_LABELS[s.rig.kind],
    conditions: `${c.depthM} m, ${cur.label.replace(/ \(.*\)$/, '').toLowerCase()} current ${cur.ms} m/s, ${CLARITIES[c.clarity].label.toLowerCase()} water`,
  };
}

/** Static viewer markup (ids per PLAN 4.V; 4.W: toolbar above the screen). DOM order = visual order at every width. */
export function viewerHtml(opts: { route: ViewerRoute }): string {
  const pane = paneByRoute[opts.route];
  const radio = (p: Pane, label: string) =>
    `<span class="opt"><input type="radio" class="vh" name="viewer-pane" id="vw-${p}" value="${p}"${p === pane ? ' checked' : ''}><label for="vw-${p}">${label}</label></span>`;
  return `<section class="viewer" id="viewer" aria-label="Rig viewer">
  <div class="vw-bar">
    <p class="vw-title" id="vw-title"><strong></strong><span></span></p>
    <fieldset class="seg vw-toggle seg-cols-3"><legend class="vh">Show</legend><div class="seg-opts">${radio('closeup', 'Rig')}${radio('water', 'Water')}${radio('action', 'Action')}</div></fieldset>
    <div class="vw-actions">
      ${barButton('undo', 'undo', ICONS.undo, 'Undo')}
      ${barButton('redo', 'redo', ICONS.redo, 'Redo')}
      ${barButton('share-open', 'share-open', ICONS.share, 'Share', ' popovertarget="share-pop" aria-haspopup="dialog"', 'btn-accent vw-share')}
    </div>
  </div>
  <div class="vw-screen">
    <div id="result-strip" class="result-strip">${dialHtml()}<div class="rs-body" id="rs-body"></div></div>
    <p id="result-note" class="result-note"></p>
    <div class="rs-targets" id="rs-targets"></div>
    <div class="vw-panes" data-pane="${pane}">
      <div class="diagram-box" id="closeup-box"></div>
      <div class="diagram-box" id="water-box"></div>
      <div class="diagram-box" id="action-box"></div>
    </div>
  </div>
  ${shareHtml()}
</section>`;
}

/** "19.4 m" → value + unit span (the unit is set smaller and muted); "—" and "None holds" have no unit. */
export function valueHtml(v: string): string {
  const m = /^(.*?)\s(m|kg|oz|g|s|s\/m)$/.exec(v);
  return m ? `${esc(m[1])}<span class="unit"> ${m[2]}</span>` : esc(v);
}

/** Strip (big lean + word + four numbers) and the note, built from keyNumbers (shared with share text + PNG). */
export function resultsHtml(s: AppState): { strip: string; note: string } {
  const k = keyNumbers(s);
  const item = (label: string, value: string) =>
    `<div class="rs-item"><span class="rs-val">${valueHtml(value)}</span><span class="rs-label">${esc(label)}</span></div>`;
  const items = k.rows.map(([l, v]) => item(l, v)).join('');
  // J5: "lean, " is dropped on phones so "limit 25°" never truncates
  const label = k.level === 'na' ? 'line lean' : `<span class="rs-lean-word">lean, </span>limit ${k.limitDeg}°`;
  return {
    strip: `<div class="rs-lean lvl-${k.level}"><span class="rs-big">${k.lean}</span><span class="rs-sub"><span class="rs-word">${esc(k.word)}</span><span class="rs-label">${label}</span></span></div><div class="rs-grid">${items}</div>`,
    note: k.note || adviceNote(s), // J3: the physics note wins; otherwise the species advice
  };
}

/** J2 + F1: Targets row (read-only; desktop both-fit + the sheet-mode water pane). maxSpecies folds the rest into "+N more". */
export function targetsHtml(s: AppState, maxSpecies = Infinity): string {
  const tags = targetTags(s, maxSpecies);
  if (!tags.length) return `<span class="rs-tg-label">Targets</span><span class="rs-tg-none">No targets picked</span>`;
  return `<span class="rs-tg-label">Targets</span>${tags.map((t) => `<span class="rs-tag rs-tag-${t.kind}">${esc(t.text)}</span>`).join('')}`;
}

// ---------------------------------------------------------------------------
// Behaviour
// ---------------------------------------------------------------------------

export interface Viewer {
  update(s: AppState): void;
  dispose(): void;
  /** CP7b (sheet.ts): the route's pane, switching it, and the outlined hot rect of the open target */
  pane(): Pane;
  setPane(p: Pane): void;
  setHotActive(id: string | null): void;
}

export function mountViewer(root: HTMLElement, opts: { route: ViewerRoute; onHot?: (id: string) => void }): Viewer {
  const route = opts.route;
  const viewer = root.querySelector<HTMLElement>('#viewer')!;
  const q = <T extends Element = HTMLElement>(sel: string) => viewer.querySelector<T>(sel)!;
  const panes = q('.vw-panes');
  const screen = q('.vw-screen');
  const strip = q('#result-strip');
  const body = q('#rs-body');
  const titleRig = q('#vw-title strong');
  const titleCond = q('#vw-title span');
  const zones = { ok: q('.rs-zone-ok'), warn: q('.rs-zone-warn'), bad: q('.rs-zone-bad') };
  const arc = q('.rs-arc');
  const needle = q('.rs-needle');
  let dialLimit = -1;
  const note = q('#result-note');
  const targetsRow = q('#rs-targets');
  const boxes: Record<SvgPane, HTMLElement> = { closeup: q('#closeup-box'), water: q('#water-box') };
  const actionBox = q('#action-box');
  let action: ActionView | null = null;
  let actionLoading = false;
  let disposed = false;
  const pop = q('#share-pop');
  const openBtn = q<HTMLButtonElement>('#share-open');
  const nativePopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
  let statusTimer: ReturnType<typeof setTimeout> | undefined;

  // Fallback for browsers without the popover API: a plain hidden panel + aria-expanded.
  if (!nativePopover) {
    pop.removeAttribute('popover');
    pop.hidden = true;
    for (const b of viewer.querySelectorAll('[popovertarget]')) {
      b.removeAttribute('popovertarget');
      b.removeAttribute('popovertargetaction');
    }
    openBtn.setAttribute('aria-expanded', 'false');
  }

  /** Both panes fit when the CSS container query sets --both: 1 on the screen, so JS and CSS can never disagree. */
  const bothFit = () => getComputedStyle(screen).getPropertyValue('--both').trim() === '1';
  let both = bothFit();

  // the screen diagrams carry the hotspot layer (CP7b); the share PNG / export never do
  const svgFor = (p: SvgPane, s: AppState) => {
    if (p !== 'closeup') return waterviewSvg(s, 'wv', { hot: true });
    // CP9d: the egi drawing is a lazy chunk; the placeholder shows for ~1 frame (precached), then the pane re-renders
    if (s.rig.kind === 'egi' && !egiCloseupReady())
      void loadEgiCloseup().then(() => {
        if (!disposed) renderPanes(getState());
      });
    return closeupSvg(s, 'cu', { hot: true });
  };
  let hotActive: string | null = null;
  function applyHot(): void {
    for (const el of panes.querySelectorAll('[data-hot-active]')) {
      if (el.getAttribute('data-hot') !== hotActive) el.removeAttribute('data-hot-active');
    }
    if (!hotActive) return;
    for (const el of panes.querySelectorAll(`[data-hot="${CSS.escape(hotActive)}"]`)) {
      if (!el.hasAttribute('data-hot-active')) el.setAttribute('data-hot-active', '');
    }
  }
  const sheetMq = window.matchMedia(SHEET_MQ);
  let hintDone = safeGet(HINT_KEY) === '1';
  function syncToggle(): void {
    const lit = litPane(paneByRoute[route], both);
    const r = viewer.querySelector<HTMLInputElement>(`#vw-${lit}`);
    if (r && !r.checked) r.checked = true;
  }
  // P4 (final step 3): while a range input is dragged, the water view is rebuilt at most every 2nd frame (strip, note
  // and close-up every frame); one more rebuild on release.
  let dragging = false;
  let waterTick = 0;
  let waterStale = false;
  const onDragStart = (e: PointerEvent) => {
    if ((e.target as Element | null)?.matches?.('input[type="range"]')) {
      dragging = true;
      waterTick = 0;
    }
  };
  const onDragEnd = () => {
    if (!dragging) return;
    dragging = false;
    if (waterStale && !disposed) renderPanes(getState());
  };
  function renderPanes(s: AppState): void {
    const pane = paneByRoute[route];
    for (const p of svgPanesFor(pane, both)) {
      if (p === 'water' && dragging && waterTick++ % 2 === 1) {
        waterStale = true;
        continue;
      }
      if (p === 'water') waterStale = false;
      patchSvgIfChanged(boxes[p], svgFor(p, s)); // P3: root <svg> kept, children swapped
    }
    applyHot();
    if (pane === 'action') {
      if (action) {
        action.update(s);
        action.show(true);
      } else if (!actionLoading) {
        actionLoading = true;
        void import('../action/view').then((m) => {
          actionLoading = false;
          if (disposed) return;
          action = m.mountAction(actionBox);
          renderPanes(getState());
        });
      }
    } else action?.show(false);
  }

  /** A box that pans gets a tab stop + a name; one that fits loses them. */
  function markScrollable(p: SvgPane): void {
    const b = boxes[p];
    const can = b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1;
    if (can === (b.tabIndex === 0)) return;
    if (can) {
      b.tabIndex = 0;
      b.setAttribute('role', 'region');
      b.setAttribute('aria-label', scrollBoxLabel(p));
    } else {
      b.removeAttribute('tabindex');
      b.removeAttribute('role');
      b.removeAttribute('aria-label');
    }
  }

  // F1: the fixed one-line Targets row folds trailing species into "+N more" when the tags don't fit its width
  let targetsKey = '';
  function fitTargets(s: AppState, force = false): void {
    const full = targetsHtml(s);
    if (!force && full === targetsKey) return;
    targetsKey = full;
    setHtmlIfChanged(targetsRow, full);
    if (!targetsRow.clientHeight) return; // hidden here: re-fitted when it shows (resize)
    let max = s.conditions.species.length;
    while (max > 0 && targetsRow.scrollHeight > targetsRow.clientHeight + 1) {
      max--;
      setHtmlIfChanged(targetsRow, targetsHtml(s, max));
    }
  }

  const ro = new ResizeObserver(() => {
    fitTargets(getState(), true);
    const b = bothFit();
    if (b !== both) {
      both = b;
      syncToggle();
      renderPanes(getState());
    }
    for (const p of PANES) markScrollable(p);
  });
  ro.observe(viewer);
  for (const p of PANES) ro.observe(boxes[p]);
  syncToggle();

  const setText = (el: Element, t: string) => {
    if (el.textContent !== t) el.textContent = t;
  };
  const setAttr = (el: Element, name: string, v: string) => {
    if (el.getAttribute(name) !== v) el.setAttribute(name, v);
  };

  /** Dial: zones follow the rig's limit; needle + θ arc follow the lean (none when float / won't hold). */
  function updateDial(s: AppState, level: string): void {
    const lim = limitDeg(s.rig.kind);
    if (lim !== dialLimit) {
      dialLimit = lim;
      setAttr(zones.ok, 'd', dialArc(0, lim));
      setAttr(zones.warn, 'd', dialArc(lim, 45));
      setAttr(zones.bad, 'd', dialArc(45, DIAL_MAX));
    }
    const lean = leanFor(s);
    const deg = lean && lean.holds ? Math.min(DIAL_MAX, Math.max(0, lean.deg)) : null;
    setAttr(strip, 'data-level', level);
    setAttr(strip, 'data-needle', deg === null ? 'off' : 'on');
    if (deg === null) return;
    const r = Math.round(deg * 10) / 10;
    const tf = `rotate(${-r}deg)`;
    if (needle.style.transform !== tf) needle.style.transform = tf;
    setAttr(arc, 'd', dialArc(0, DIAL_MAX));
    setAttr(arc, 'stroke-dasharray', `${r} ${DIAL_MAX + 1}`);
  }

  function update(s: AppState): void {
    const r = resultsHtml(s);
    patchHtmlIfChanged(body, r.strip); // final step 3: morph (text changes only) instead of re-creating the strip
    setHtmlIfChanged(note, esc(r.note || (!hintDone && sheetMq.matches ? HINT_TEXT : '')));
    fitTargets(s);
    updateDial(s, /lvl-(\w+)/.exec(r.strip)?.[1] ?? 'na');
    const t = viewerTitle(s);
    setText(titleRig, t.rig);
    setText(titleCond, t.conditions); // J4: the targets live in the readout's Targets row now
    renderPanes(s);
    const u = q<HTMLButtonElement>('#undo');
    const d = q<HTMLButtonElement>('#redo');
    if (u.disabled === canUndo()) u.disabled = !canUndo();
    if (d.disabled === canRedo()) d.disabled = !canRedo();
  }

  // ---- share popover ----
  const isOpen = () => (nativePopover ? pop.matches(':popover-open') : !pop.hidden);
  function opened(): void {
    q('#share-wa').setAttribute('href', waHref());
    q<HTMLButtonElement>('#share-copy').focus();
  }
  function closed(): void {
    const a = document.activeElement;
    if (!a || a === document.body || pop.contains(a)) openBtn.focus();
  }
  function setOpen(open: boolean): void {
    if (nativePopover) {
      if (open) pop.showPopover();
      else pop.hidePopover();
      return;
    }
    pop.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    if (open) opened();
    else closed();
  }
  const onToggle = (e: Event) => {
    if ((e as ToggleEvent).newState === 'open') opened();
    else closed();
  };
  if (nativePopover) pop.addEventListener('toggle', onToggle);

  function setStatus(text: string, clearAfterMs = 4000): void {
    const el = q('#share-status');
    el.textContent = text;
    clearTimeout(statusTimer);
    if (clearAfterMs > 0) statusTimer = setTimeout(() => (el.textContent = ''), clearAfterMs);
  }

  function showLinkFallback(url: string): void {
    const box = q('#share-fallback');
    const input = q<HTMLInputElement>('#share-url');
    box.hidden = false;
    input.value = url;
    input.focus();
    input.select();
    setStatus("Couldn't copy automatically. The link is selected below: copy it.", 0);
  }

  /** Old-school copy via an off-screen textarea inside the popover (focus never leaves it); manual copy last. */
  function fallbackCopy(url: string): void {
    const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    let ok = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.readOnly = true;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      pop.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch {
      ok = false;
    }
    back?.focus({ preventScroll: true });
    if (ok) setStatus('Link copied.');
    else showLinkFallback(url);
  }

  /** Must start synchronously inside the click handler (user activation for the clipboard). */
  function copyLink(): void {
    const url = currentShareUrl();
    const clip = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
    if (clip && typeof clip.writeText === 'function') {
      try {
        clip.writeText(url).then(
          () => setStatus('Link copied.'),
          () => fallbackCopy(url),
        );
        return;
      } catch {
        /* fall through */
      }
    }
    fallbackCopy(url);
  }

  function nativeShare(): void {
    const s = getState();
    const url = currentShareUrl(s);
    const text = shareText(s, url).split('\n').slice(0, 2).join('\n');
    navigator.share({ title: 'Barelang Rig Designer', text, url }).catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      copyLink();
    });
  }

  async function savePng(btn: HTMLButtonElement): Promise<void> {
    const s = getState();
    btn.disabled = true;
    setStatus('Making the image…', 0);
    try {
      const blob = await exportPng(s, location.host + location.pathname);
      downloadBlob(blob, pngFilename(s));
      setStatus('Image saved.');
    } catch {
      setStatus("Couldn't make the image on this device.");
    } finally {
      btn.disabled = false;
    }
  }

  // ---- events ----
  const onClick = (e: Event) => {
    const t = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-action]') : null;
    if (!t || !viewer.contains(t)) return;
    switch (t.dataset.action) {
      case 'undo':
        undo();
        break;
      case 'redo':
        redo();
        break;
      case 'share-open':
        if (!nativePopover) setOpen(!isOpen());
        break;
      case 'share-close':
        if (!nativePopover) setOpen(false);
        break;
      case 'share-copy':
        copyLink();
        break;
      case 'share-wa':
        // refresh the href so the link carries the current state (the default action runs after this handler)
        t.setAttribute('href', waHref());
        break;
      case 'share-native':
        nativeShare();
        break;
      case 'share-png':
        if (t instanceof HTMLButtonElement) void savePng(t);
        break;
    }
  };

  function setPane(p: Pane): void {
    paneByRoute[route] = p;
    panes.dataset.pane = p;
    syncToggle();
    renderPanes(getState()); // the newly shown pane at once
  }
  const onChange = (e: Event) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || el.name !== 'viewer-pane') return;
    setPane(el.value === 'water' || el.value === 'action' ? el.value : 'closeup');
  };

  /** CP7b: a tap on a diagram hotspot opens its parameter group (sheet mode) or focuses the control in the rail. */
  const onPaneClick = (e: Event) => {
    const t = e.target instanceof Element ? e.target.closest('[data-hot]') : null;
    const id = t?.getAttribute('data-hot');
    if (!id) return;
    if (!hintDone) {
      hintDone = true;
      safeSet(HINT_KEY, '1');
    }
    opts.onHot?.(id);
    if (viewer.isConnected) update(getState());
  };
  const onMq = () => update(getState());

  const onKey = (e: KeyboardEvent) => {
    if (!viewer.isConnected) return;
    if (e.key === 'Escape' && !nativePopover && isOpen()) {
      setOpen(false);
      return;
    }
    if (!(e.ctrlKey || e.metaKey)) return;
    const a = document.activeElement;
    if (a instanceof HTMLInputElement && (a.type === 'number' || a.type === 'text')) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if ((k === 'z' && e.shiftKey) || k === 'y') {
      e.preventDefault();
      redo();
    }
  };

  viewer.addEventListener('click', onClick);
  viewer.addEventListener('change', onChange);
  panes.addEventListener('click', onPaneClick);
  sheetMq.addEventListener('change', onMq);
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', onDragStart, true);
  document.addEventListener('pointerup', onDragEnd, true);
  document.addEventListener('pointercancel', onDragEnd, true);

  return {
    update,
    pane: () => paneByRoute[route],
    setPane,
    setHotActive(id) {
      hotActive = id;
      applyHot();
    },
    dispose() {
      disposed = true;
      sheetMq.removeEventListener('change', onMq);
      action?.dispose();
      ro.disconnect();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDragStart, true);
      document.removeEventListener('pointerup', onDragEnd, true);
      document.removeEventListener('pointercancel', onDragEnd, true);
      if (nativePopover) pop.removeEventListener('toggle', onToggle);
      clearTimeout(statusTimer);
      if (isOpen()) setOpen(false);
    },
  };
}
