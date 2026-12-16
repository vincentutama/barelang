// CP7b: the sheet-mode controller (lazy chunk; see sheet.ts for the pure parts). The viewer fills the screen; the
// existing parameter rail becomes a half-height bottom sheet (dialog) opened from the action bar or a diagram hotspot.
// No cloning, no DOM moves. Outside sheet mode, open() just focuses the control in the rail (desktop / landscape).
import type { AppState, Level, RigKind } from '../types';
import { displayName, speciesById } from '../data/species';
import { fmtOz } from '../diagram/closeup';
import { gradeText } from '../data/egi';
import { runChecks } from '../tackle/checks';
import { checkIcon } from './tackle';
import type { Pane } from './viewer';
import { hotTarget } from '../hot-target';
import { esc } from './html';
import { SHEET_GROUPS, SHEET_MQ, paneFor, requestSheet, takeRequest } from './sheet';
import type { SheetOptions, SheetRoute, Sheets } from './sheet';

const SHORT_RIG: Record<RigKind, string> = {
  paternoster: 'Paternoster',
  float: 'Float',
  slowPitch: 'Slow pitch',
  speedJig: 'Speed jig',
  microJig: 'Micro jig',
  inchiku: 'Inchiku',
  egi: 'Egi',
};
const SHORT_ROD: Record<string, string> = {
  micro: 'Micro jig',
  spj: 'Slow pitch',
  speed: 'Speed jig',
  tai: 'Tai rubber',
  bottom: 'Bottom',
  livebait: 'Live bait',
  eging: 'Eging',
  tiprun: 'Tip-run',
};
const SHORT_REEL: Record<string, string> = {
  sp3000: 'Spin 3000',
  sp4000: 'Spin 4000',
  sp6000: 'Spin 6000',
  sp8000: 'Spin 8000',
  'oh-small': 'Small OH',
  'oh-mid': 'Mid OH',
};

/** Worst level of the checks + its count ("All OK" / "2 warnings" / "1 problem"). */
export function checksValue(s: AppState): { level: Level; text: string } {
  const c = { ok: 0, warn: 0, bad: 0 };
  for (const r of runChecks(s)) c[r.level]++;
  if (c.bad) return { level: 'bad', text: `${c.bad} problem${c.bad === 1 ? '' : 's'}` };
  if (c.warn) return { level: 'warn', text: `${c.warn} warning${c.warn === 1 ? '' : 's'}` };
  return { level: 'ok', text: 'All OK' };
}

/** Action-bar value under each key's label. Pure. */
export function actValue(route: SheetRoute, group: string, s: AppState): string {
  if (route === 'designer') {
    switch (group) {
      case 'setup':
        return SHORT_RIG[s.rig.kind];
      case 'conditions':
        return `${s.conditions.depthM} m`;
      case 'targets': {
        const ids = s.conditions.species;
        if (!ids.length) return 'None';
        const sp0 = speciesById(ids[0]!);
        const first = sp0 ? displayName(sp0) : ids[0]!;
        return ids.length > 1 ? `${first} +${ids.length - 1}` : first;
      }
      case 'rig': {
        const r = s.rig;
        if (r.kind === 'paternoster') return `${fmtOz(r.sinkerOz)} oz`;
        if (r.kind === 'float') return `Bait ${r.stopperToBaitM} m`;
        if (r.kind === 'egi') return r.method === 'cast' ? `Egi ${gradeText(r.grade)}` : `TR ${gradeText(r.grade)}${r.sinkerG ? ` +${r.sinkerG} g` : ''}`;
        return `${r.jigGrams} g`;
      }
    }
    return '';
  }
  const t = s.tackle;
  switch (group) {
    case 'rod':
      return SHORT_ROD[t.rodId] ?? t.rodId;
    case 'reel':
      return SHORT_REEL[t.reelId] ?? t.reelId;
    case 'line':
      return t.main.kind === 'pe' ? `PE ${t.main.rating}` : `${t.main.rating} lb`;
    case 'leader':
      return `${t.leader.lb} lb`;
    case 'checks':
      return checksValue(s).text;
  }
  return '';
}


function sheetHeadHtml(route: SheetRoute): string {
  const tabs = SHEET_GROUPS[route]
    .map((g) => `<button type="button" id="sheet-tab-${g.id}" data-sheet-tab="${g.id}" aria-pressed="false">${esc(g.label)}</button>`)
    .join('');
  return `<div class="sheet-head"><span class="sheet-grip" aria-hidden="true"></span><div class="sheet-row"><div class="sheet-tabs seg-opts" role="group" aria-label="Parameter group">${tabs}</div><button type="button" id="sheet-done" class="btn">Done</button></div></div>`;
}


// ---- focus helpers ----
/** range/select/checkbox → itself; radio group name → its checked radio; number → its "−" stepper (no soft keyboard). */
export function focusEl(id: string | undefined): HTMLElement | null {
  if (!id) return null;
  const el = document.getElementById(id);
  if (el instanceof HTMLInputElement && el.type === 'number') {
    return document.querySelector<HTMLElement>(`[data-for="${CSS.escape(id)}"][data-step="-1"]`) ?? el;
  }
  if (el) return el;
  return document.querySelector<HTMLElement>(`input[type="radio"][name="${CSS.escape(id)}"]:checked`);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, summary, [tabindex]:not([tabindex="-1"])';
function visibleFocusables(root: Element): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => {
    if (el instanceof HTMLInputElement && el.type === 'radio' && !el.checked) {
      // a radio group is one tab stop (its checked radio)
      if (root.querySelector(`input[type="radio"][name="${CSS.escape(el.name)}"]:checked`)) return false;
    }
    if (el.localName !== 'summary' && el.closest('details:not([open])')) return false;
    // hidden sections / [hidden] have no boxes; the visually hidden inputs (.vh) keep a 1 px box
    return el.getClientRects().length > 0;
  });
}

export function mountSheets(root: HTMLElement, o: SheetOptions): Sheets {
  const route = o.route;
  const groups = SHEET_GROUPS[route];
  const html = document.documentElement;
  const rail = root.querySelector<HTMLElement>('#param-sheet')!;
  const actbar = root.querySelector<HTMLElement>('#actbar')!;
  const viewerEl = root.querySelector<HTMLElement>('#viewer')!;
  const screen = viewerEl.querySelector<HTMLElement>('.vw-screen')!;
  const strip = viewerEl.querySelector<HTMLElement>('#result-strip')!;
  const note = viewerEl.querySelector<HTMLElement>('#result-note')!;
  rail.insertAdjacentHTML('afterbegin', sheetHeadHtml(route));
  const mq = window.matchMedia(SHEET_MQ);

  let openGroup: string | null = null;
  let invoker: HTMLElement | null = null;
  let prevPane: Pane | null = null;
  let ignorePops = 0;
  const lastVal = new Map<string, string>();

  const key = (g: string) => document.getElementById(`act-${g}`);
  const titleOf = (g: string) => groups.find((x) => x.id === g)?.title ?? '';
  const appbar = () => document.querySelector<HTMLElement>('.appbar');

  function update(s: AppState): void {
    for (const g of groups) {
      // the Checks key: the worst level's colour on the value + its icon (16 px) in the label line (the value keeps the width)
      const d = route === 'tackle' && g.id === 'checks' ? checksValue(s) : null;
      const v = esc(actValue(route, g.id, s));
      const k = d ? `${v}|${d.level}` : v;
      if (lastVal.get(g.id) === k) continue;
      lastVal.set(g.id, k);
      const el = document.getElementById(`act-${g.id}-val`);
      if (el) el.innerHTML = v;
      if (d) {
        key(g.id)?.setAttribute('data-level', d.level);
        const lab = key(g.id)?.querySelector('.ak-label');
        if (lab) lab.innerHTML = `${checkIcon(d.level).replace('width="24" height="24"', 'width="16" height="16"')}${esc(g.label)}`;
      }
    }
  }

  /** Centre the hot rect of the open target in the visible diagram box (one read, one write). Without a hot target
   *  (action bar / switcher) a visible water pane is bottom-anchored (X1): the sky band pans out, the seabed labels
   *  (offset, current, zones) stay in view. */
  function centreHot(hot: string | undefined): void {
    if (!hot) {
      requestAnimationFrame(() => {
        if (o.viewer.pane() !== 'water') return;
        const box = viewerEl.querySelector<HTMLElement>('#water-box');
        if (box?.offsetParent) box.scrollTop = box.scrollHeight - box.clientHeight;
      });
      return;
    }
    requestAnimationFrame(() => {
      const rect = viewerEl.querySelector<SVGGraphicsElement>(`.diagram-box [data-hot="${CSS.escape(hot)}"]`);
      const box = rect?.closest<HTMLElement>('.diagram-box');
      if (!rect || !box || !box.offsetParent) return;
      const r = rect.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      box.scrollTop += r.top + r.height / 2 - (b.top + b.height / 2);
      box.scrollLeft += r.left + r.width / 2 - (b.left + b.width / 2);
    });
  }

  function focusIn(el: HTMLElement | null): void {
    if (!el) return;
    el.focus({ preventScroll: true });
    const shown = el.classList.contains('vh') ? (el.nextElementSibling as HTMLElement | null) ?? el : el;
    shown.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  /** Desktop / landscape: no sheet — bring the control into view in the rail and ring it until blur. */
  function focusInRail(group: string, focusId?: string): void {
    const el =
      focusEl(focusId) ??
      (() => {
        const sec = rail.querySelector<HTMLElement>(`[data-sheet-sec="${group}"]`);
        return sec ? (visibleFocusables(sec)[0] ?? null) : null;
      })();
    if (!el) return;
    const ring = el.closest<HTMLElement>('.field, fieldset, .stepper') ?? el;
    (ring === el ? el : ring).scrollIntoView({ block: 'nearest', behavior: 'instant' });
    el.focus({ preventScroll: true });
    ring.classList.add('hot-focus');
    el.addEventListener('blur', () => ring.classList.remove('hot-focus'), { once: true });
  }

  function setGroupAttrs(group: string): void {
    html.dataset.sheet = group;
    rail.setAttribute('aria-labelledby', titleOf(group));
    for (const g of groups) {
      key(g.id)?.setAttribute('aria-expanded', String(g.id === group));
      document.getElementById(`sheet-tab-${g.id}`)?.setAttribute('aria-pressed', String(g.id === group));
    }
  }

  function open(group: string, focusId?: string, inv?: HTMLElement, hot?: string): void {
    if (!groups.some((g) => g.id === group)) return;
    if (!mq.matches) {
      focusInRail(group, focusId);
      return;
    }
    const wasOpen = openGroup !== null;
    if (!wasOpen) {
      // freeze the diagram scale: the pane height of the closed layout (the viewer shrinks, the drawing keeps its size)
      const h = screen.clientHeight - strip.offsetHeight - note.offsetHeight;
      viewerEl.style.setProperty('--frozen-h', `${h}px`);
      invoker = inv ?? key(group);
      prevPane = o.viewer.pane();
    }
    const np = paneFor(group, o.viewer.pane());
    if (np) o.viewer.setPane(np);
    openGroup = group;
    setGroupAttrs(group);
    if (!wasOpen) {
      rail.setAttribute('role', 'dialog');
      rail.setAttribute('aria-modal', 'true');
      appbar()?.setAttribute('inert', '');
      actbar.setAttribute('inert', '');
      history.pushState({ ...(history.state ?? {}), brdSheet: 1 }, '');
    }
    o.viewer.setHotActive(hot ?? null);
    focusIn(focusEl(focusId) ?? document.getElementById(`sheet-tab-${group}`));
    centreHot(hot);
  }

  function close(c: { restoreFocus?: boolean; fromPop?: boolean; disposing?: boolean } = {}): void {
    if (openGroup === null) return;
    const g = openGroup;
    openGroup = null;
    delete html.dataset.sheet;
    rail.removeAttribute('role');
    rail.removeAttribute('aria-modal');
    rail.removeAttribute('aria-labelledby');
    appbar()?.removeAttribute('inert');
    actbar.removeAttribute('inert');
    for (const x of groups) key(x.id)?.setAttribute('aria-expanded', 'false');
    viewerEl.style.removeProperty('--frozen-h');
    o.viewer.setHotActive(null);
    if (prevPane && o.viewer.pane() !== prevPane) o.viewer.setPane(prevPane);
    prevPane = null;
    if (c.restoreFocus !== false) {
      const back = invoker?.isConnected && !invoker.closest('[inert]') ? invoker : key(g);
      back?.focus({ preventScroll: true });
    }
    invoker = null;
    const st = history.state as { brdSheet?: number } | null;
    if (!c.fromPop && st?.brdSheet) {
      if (c.disposing) {
        // a route change: never go back (it would undo the navigation) — just drop the marker
        const { brdSheet: _drop, ...rest } = st;
        history.replaceState(Object.keys(rest).length ? rest : null, '');
      } else {
        ignorePops++;
        history.back();
      }
    }
  }

  function hot(id: string, s: AppState): void {
    const t = hotTarget(id, s);
    if (!t) return;
    if (t.route !== route) {
      requestSheet(t.route, t.group, t.field, id);
      close({ restoreFocus: false, disposing: true });
      location.hash = `#${t.route}`;
      return;
    }
    open(t.group, t.field, undefined, id);
  }

  // ---- events ----
  const onClick = (e: Event) => {
    const t = e.target instanceof Element ? e.target : null;
    const opener = t?.closest<HTMLElement>('[data-sheet-open]');
    if (opener && actbar.contains(opener)) {
      const g = opener.dataset.sheetOpen ?? '';
      if (mq.matches) open(g, undefined, opener);
      return;
    }
    const tab = t?.closest<HTMLElement>('[data-sheet-tab]');
    if (tab && openGroup) {
      open(tab.dataset.sheetTab ?? '', undefined);
      return;
    }
    if (t?.closest('#sheet-done')) close();
  };
  /** Light dismiss: a tap outside the sheet (not on a hotspot) only closes it — it never presses what is underneath. */
  const onDocClick = (e: Event) => {
    if (openGroup === null) return;
    const t = e.target instanceof Element ? e.target : null;
    if (!t || rail.contains(t) || t.closest('[data-hot]')) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  const onKey = (e: KeyboardEvent) => {
    if (openGroup === null) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const list = visibleFocusables(rail);
    if (!list.length) return;
    const a = document.activeElement as HTMLElement | null;
    const i = a ? list.indexOf(a) : -1;
    let next: HTMLElement | null = null;
    if (i === -1) next = e.shiftKey ? list[list.length - 1]! : list[0]!;
    else if (e.shiftKey && i === 0) next = list[list.length - 1]!;
    else if (!e.shiftKey && i === list.length - 1) next = list[0]!;
    if (next) {
      e.preventDefault();
      focusIn(next);
    }
  };
  const onPop = () => {
    if (ignorePops > 0) {
      ignorePops--;
      return;
    }
    if (openGroup !== null) close({ fromPop: true });
  };
  const onMq = () => {
    if (!mq.matches) close({ restoreFocus: false });
  };
  // P3 (optional): drag the head down > 80 px → close
  let dragY: number | null = null;
  const onDown = (e: PointerEvent) => {
    if (openGroup !== null && e.target instanceof Element && e.target.closest('.sheet-head') && !e.target.closest('button')) dragY = e.clientY;
  };
  const onUp = (e: PointerEvent) => {
    if (dragY !== null && e.clientY - dragY > 80) close();
    dragY = null;
  };

  root.addEventListener('click', onClick);
  document.addEventListener('click', onDocClick, true);
  document.addEventListener('keydown', onKey);
  window.addEventListener('popstate', onPop);
  mq.addEventListener('change', onMq);
  rail.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);

  const p = takeRequest(route);
  if (p) {
    requestAnimationFrame(() => {
      if (rail.isConnected) open(p.group, p.focusId, undefined, p.hot);
    });
  }

  return {
    update,
    open,
    close,
    hot,
    dispose() {
      close({ restoreFocus: false, disposing: true });
      root.removeEventListener('click', onClick);
      document.removeEventListener('click', onDocClick, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', onPop);
      mq.removeEventListener('change', onMq);
      rail.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    },
  };
}
