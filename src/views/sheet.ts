// CP7b: phone-portrait "sheet mode" (PLAN 4.CP7 7b). The viewer fills the screen; the existing parameter rail becomes a
// half-height bottom sheet (dialog) opened from an action bar or a diagram hotspot. No cloning, no DOM moves: the rail
// keeps its ids; CSS shows only the open group's sections. Outside sheet mode, open() just focuses the control in the rail.
import type { AppState } from '../types';
import type { Pane } from './viewer';
import { esc } from './html';
import { getState } from '../state';

export const SHEET_MQ = '(max-width: 899.98px) and (orientation: portrait)';

export type SheetRoute = 'designer' | 'tackle';
export interface SheetGroup {
  id: string;
  label: string;
  /** id of the section's h2 (labels the dialog) */
  title: string;
}

export const SHEET_GROUPS: Readonly<Record<SheetRoute, readonly SheetGroup[]>> = {
  designer: [
    { id: 'setup', label: 'Setup', title: 'setup-title' },
    { id: 'conditions', label: 'Water', title: 'cond-title' },
    { id: 'targets', label: 'Targets', title: 'targets-title' },
    { id: 'rig', label: 'Rig', title: 'rig-title' },
  ],
  tackle: [
    { id: 'rod', label: 'Rod', title: 'rod-title' },
    { id: 'reel', label: 'Reel', title: 'reel-title' },
    { id: 'line', label: 'Line', title: 'main-title' },
    { id: 'leader', label: 'Leader', title: 'leader-title' },
    { id: 'checks', label: 'Checks', title: 'checks-title' },
  ],
};

/** Pane follow on open: Water/Targets show the water view, Rig the close-up. Never leaves Action. */
export function paneFor(group: string, current: Pane): Pane | null {
  if (current === 'action') return null;
  if ((group === 'conditions' || group === 'targets') && current === 'closeup') return 'water';
  if (group === 'rig' && current === 'water') return 'closeup';
  return null;
}

/** Action bar markup (host view appends it after the rail). The values arrive with the controller (sheet-ctl.ts). */
export function actbarHtml(route: SheetRoute): string {
  const keys = SHEET_GROUPS[route]
    .map(
      (g) =>
        `<button type="button" class="act-key" id="act-${g.id}" data-sheet-open="${g.id}" aria-controls="param-sheet" aria-expanded="false"><span class="ak-label">${esc(g.label)}</span><span class="ak-val" id="act-${g.id}-val"></span></button>`,
    )
    .join('');
  return `<nav class="actbar" id="actbar" aria-label="Edit parameters">${keys}</nav>`;
}

// ---- requests across a route change (a hotspot on #designer that opens a #tackle group) ----
let pending: { route: SheetRoute; group: string; focusId?: string; hot?: string } | null = null;
export function requestSheet(route: SheetRoute, group: string, focusId?: string, hot?: string): void {
  pending = { route, group, focusId, hot };
}
/** Consumed once by the next mount of that route. */
export function takeRequest(route: SheetRoute): typeof pending {
  const p = pending;
  if (!p || p.route !== route) return null;
  pending = null;
  return p;
}

export interface SheetViewer {
  pane(): Pane;
  setPane(p: Pane): void;
  setHotActive(id: string | null): void;
}

export interface Sheets {
  update(s: AppState): void;
  open(group: string, focusId?: string, invoker?: HTMLElement, hot?: string): void;
  close(o?: { restoreFocus?: boolean; fromPop?: boolean }): void;
  /** A hotspot tap (from the viewer). */
  hot(id: string, s: AppState): void;
  dispose(): void;
}

export interface SheetOptions {
  route: SheetRoute;
  viewer: SheetViewer;
}

/** The controller is a lazy, precached chunk (entry budget); the host gets it ~1 frame after mounting. A hotspot tap
 *  before that is queued. Returns a handle the host can dispose at any time. */
export function loadSheets(root: HTMLElement, o: SheetOptions, ready: (s: Sheets) => void): { hot(id: string, s: AppState): void; dispose(): void } {
  let sh: Sheets | null = null;
  let dead = false;
  let queued: string | null = null;
  void import('./sheet-ctl').then((m) => {
    if (dead || !root.isConnected) return;
    sh = m.mountSheets(root, o);
    ready(sh);
    if (queued) sh.hot(queued, getState());
  });
  return {
    hot(id, s) {
      if (sh) sh.hot(id, s);
      else queued = id;
    },
    dispose() {
      dead = true;
      sh?.dispose();
    },
  };
}
