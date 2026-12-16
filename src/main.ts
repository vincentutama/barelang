// Screen switching by hash (#designer, #tackle, #fish, #guide) + startup.
import './styles.css';
import type { Route } from './types';
import { STORAGE_LAST, getState, initStore, listenerCount, parseHash, safeSet, subscribe } from './state';
import { render as renderDesigner } from './views/designer';
import { render as renderTackle } from './views/tackle';
import { SPECIES } from './data/species';

// CP8p: the Fish tab hotlinks photos from Wikimedia; open the (CORS) connections while the fish chunk loads. Only on
// the Fish tab, so other tabs never contact Wikimedia.
let preconnected = false;
function preconnectPhotos(): void {
  if (preconnected) return;
  preconnected = true;
  for (const host of ['https://upload.wikimedia.org', 'https://thumb.wikimedia.org']) {
    const l = document.createElement('link');
    l.rel = 'preconnect';
    l.href = host;
    l.crossOrigin = 'anonymous';
    document.head.append(l);
  }
}

/** Each view renders into the root and returns its dispose function. */
/** A lazy, precached view chunk; "Loading…" only if it takes > 150 ms. */
function lazyView(load: () => Promise<{ render: (root: HTMLElement) => () => void }>, before?: () => void) {
  return (root: HTMLElement): (() => void) => {
    before?.();
    let d: (() => void) | null = null;
    let dead = false;
    const t = setTimeout(() => (root.innerHTML = '<p class="muted">Loading…</p>'), 150);
    void load().then((m) => {
      clearTimeout(t);
      if (!dead) d = m.render(root);
    });
    return () => {
      dead = true;
      clearTimeout(t);
      d?.();
    };
  };
}

const VIEWS: Record<Route, (root: HTMLElement) => () => void> = {
  designer: renderDesigner,
  tackle: renderTackle,
  // CP7c: the Fish tab (glossary, swim tank, species facts) is a lazy, precached chunk; "Loading…" only if it takes > 150 ms
  fish: lazyView(() => import('./views/fish'), preconnectPhotos),
  // CP9d: the Guide (setups, tips, squid section) is a lazy, precached chunk too (entry budget)
  guide: lazyView(() => import('./views/guide')),
};

const svg = (paths: string) =>
  `<svg class="tab-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const TABS: { route: Route; label: string; icon: string }[] = [
  // line + swivel + hook
  { route: 'designer', label: 'Designer', icon: svg('<path d="M12 2v7"/><circle cx="12" cy="11" r="2"/><path d="M12 13v4a4 4 0 0 1-8 0v-1l2 2"/>') },
  // rod + reel
  { route: 'tackle', label: 'Tackle', icon: svg('<path d="M3 21 21 3"/><circle cx="8" cy="16" r="3"/><path d="M18 3h3v3"/>') },
  // fish outline
  { route: 'fish', label: 'Fish', icon: svg('<path d="M2 12c2.6-4 6-6 10-6 3.2 0 5.4 1.6 7 3.4L22 7v10l-3-2.4C17.4 16.4 15.2 18 12 18c-4 0-7.4-2-10-6z"/><circle cx="7" cy="11" r="1"/>') },
  // open book
  { route: 'guide', label: 'Guide', icon: svg('<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>') },
];

function shell(app: HTMLElement): HTMLElement {
  // CP7a: one hidden fish sprite (gradients + symbols) for every species thumbnail, first child of <body>. The renderer
  // is a lazy chunk (entry budget); the <use> thumbnails resolve as soon as the sprite lands (precached → ~1 frame).
  void import('./fish/render').then(({ fishSprite }) => {
    if (!document.getElementById('fish-sprite')) document.body.insertAdjacentHTML('afterbegin', fishSprite(SPECIES));
  });
  // Phones: the nav is a fixed bottom tab bar and the brand is hidden; ≥ 900 px: one top app bar (PLAN 4.V, 4.W C1)
  app.innerHTML = `
<header class="appbar">
  <span class="brand">${TABS[0]!.icon.replace('class="tab-icon"', 'class="brand-icon"')}Barelang Rig Designer</span>
  <nav class="tabbar" aria-label="Main">
    ${TABS.map((t) => `<a class="tab" id="tab-${t.route}" href="#${t.route}">${t.icon}<span>${t.label}</span></a>`).join('')}
  </nav>
</header>
<main id="view" tabindex="-1"></main>`;
  return app.querySelector<HTMLElement>('#view')!;
}

let dispose: (() => void) | null = null;

function route(view: HTMLElement): void {
  const { route: r } = parseHash(location.hash);
  document.documentElement.dataset.route = r; // CSS: app shell for designer/tackle, scroll padding under the viewer
  for (const t of TABS) {
    const a = document.getElementById(`tab-${t.route}`);
    if (!a) continue;
    if (t.route === r) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  dispose?.(); // unsubscribe + drop listeners of the previous view before building the next one
  dispose = VIEWS[r](view);
}

/** Save the last-used state (debounced). Nothing is saved until the user changes something,
 *  so opening a share link never overwrites the saved state on its own (spec §7.2). */
function persist(): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  subscribe(() => {
    // first change after opening a share link: drop ?s= so a reload shows the edited rig, not the link
    const h = parseHash(location.hash);
    if (h.share !== null) history.replaceState(history.state, '', `#${h.route}`); // CP7b: keeps an open sheet's marker
    clearTimeout(timer);
    timer = setTimeout(() => safeSet(STORAGE_LAST, JSON.stringify(getState())), 300);
  });
}

const app = document.getElementById('app');
if (app) {
  const start = parseHash(location.hash);
  // a valid share link stays in the URL until the first change (reload shows it again); a bad one is stripped at once
  if (initStore(start.share) !== 'share' && start.share !== null) history.replaceState(null, '', `#${start.route}`);
  persist();
  const view = shell(app);
  route(view);
  window.addEventListener('hashchange', () => {
    // a share link pasted into an open tab / the installed app: start over so startup imports it
    if (parseHash(location.hash).share !== null) {
      location.reload();
      return;
    }
    route(view);
  });
  if (import.meta.env.DEV) window.__brdListeners = listenerCount;
}

declare global {
  interface Window {
    /** DEV only: number of store subscribers (CP4 acceptance: no leaks across tab switches). */
    __brdListeners?: () => number;
  }
}
