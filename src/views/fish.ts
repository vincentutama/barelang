// Fish tab (PLAN 4.CP7 7c + CP9b): glossary list (#fish) + species detail with a 2D swim tank (#fish?id={id}). Lazy chunk:
// glossary.ts, tank.ts and the release rows are imported only from here. CP9e E1: a page's facts are one more small lazy
// module (data/info/{id}.ts), the release facts + ray renderer a lazy release chunk; the list needs neither.
import type { Species } from '../types';
import { SPECIES_GROUPS, displayName } from '../data/species';
import type { Lookalike, SpeciesInfo } from '../data/species-info';
import { RELEASE_SPECIES, releaseById, type ReleaseInfo } from '../data/species-release';
import { SPECIES_INDEX } from '../data/species-index';
import type { Photo } from '../data/photos';
import { resolveSpeciesId } from '../data/species-aliases';
import { RIG_LABELS } from '../data/rigs';
import { commit, getState, parseHash, update } from '../state';
import { fishUse } from '../fish/use';
import {
  entryById,
  filterSpecies,
  fmtMax,
  fmtWeight,
  loadEntryInfo,
  loadRelease,
  neighbours,
  riskTags,
  showBadge,
  statusLine,
  statusText,
  type EntryInfo,
  type FishFilter,
} from '../fish/glossary';
import { mountTank, tankHtml, type RayDraw } from '../fish/tank';
import { cardPhoto, dialogInnerHtml, photoHtml } from '../fish/photo';
import { PHOTOS } from '../data/photos';
import { esc } from './html';

// Filter/search survive a trip to a detail and back (memory only).
let query = '';
let filter: FishFilter = 'all';
let backTo: string | null = null; // the card to focus when the list follows a detail

const FILTERS: readonly { id: FishFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'reef', label: 'Reef' },
  { id: 'small', label: 'Small' },
  { id: 'pelagic', label: 'Pelagic' },
  { id: 'squid', label: 'Squid & cuttlefish' },
  { id: 'rays', label: 'Rays & sharks' },
];
const ZONE_LABEL: Record<Species['zone'], string> = { bottom: 'Bottom', mid: 'Mid water', surface: 'Surface' };
const REGION: Record<SpeciesInfo['names'][number]['region'], string> = {
  MY: 'Malaysia',
  ID: 'Indonesia',
  Riau: 'Riau',
  anglers: 'anglers',
};

// ---------------------------------------------------------------------------
// Photo fallback (CP8p): img errors don't bubble → one capturing listener per view, plus a check after mount for
// images that failed before the listener existed.
// ---------------------------------------------------------------------------

function failPhoto(img: HTMLImageElement): void {
  if (img.classList.contains('fc-photo')) {
    img.remove(); // the SVG drawing underneath shows
    return;
  }
  const btn = img.closest<HTMLButtonElement>('.fd-ph-btn');
  if (!btn) return;
  img.hidden = true;
  btn.disabled = true;
  const off = btn.parentElement?.querySelector<HTMLElement>('.fd-ph-off');
  if (off) {
    off.textContent = navigator.onLine ? "Photo didn't load" : 'Photo unavailable offline';
    off.hidden = false;
  }
}

function watchPhotos(root: HTMLElement): () => void {
  const onError = (e: Event) => {
    if (e.target instanceof HTMLImageElement) failPhoto(e.target);
  };
  root.addEventListener('error', onError, true);
  checkPhotos(root);
  return () => root.removeEventListener('error', onError, true);
}

function checkPhotos(root: HTMLElement): void {
  for (const img of root.querySelectorAll<HTMLImageElement>('.fc-photo, .fd-ph-btn img'))
    if (img.complete && !img.naturalWidth) failPhoto(img);
}

// ---------------------------------------------------------------------------
// List
// ---------------------------------------------------------------------------

/** "(name varies)" after a name whose Batam use is uncertain (SPECIES.md "?"). */
const varies = (sp: Species, cls: string) => (sp.nameVaries ? ` <span class="${cls}">(name varies)</span>` : '');

function cardHtml(sp: Species): string {
  const e = SPECIES_INDEX[sp.id];
  const status = e?.iucn ? { iucn: e.iucn } : undefined;
  const badge = status && showBadge(status) ? `<span class="fc-badge">${esc(statusText(status))}</span>` : '';
  const line = releaseById(sp.id)
    ? '<span class="fc-typ">Know &amp; release</span>'
    : e?.typ
      ? `<span class="fc-typ">Typical ${esc(fmtWeight(e.typ))}</span>`
      : '';
  const pic = fishUse(sp.id, 'fc-pic');
  return `<a class="fish-card" id="fish-card-${sp.id}" href="#fish?id=${sp.id}"><span class="fc-picw">${pic}${cardPhoto(PHOTOS[sp.id] ?? null)}</span><span class="fc-txt"><span class="fc-name">${esc(displayName(sp))}${varies(sp, 'fc-var')}</span><span class="fc-en">${esc(sp.english)}</span><i class="fc-sci">${esc(sp.sci)}</i>${line}${badge}</span></a>`;
}

function gridHtml(): string {
  const hits = filterSpecies(query, filter);
  if (!hits.length) return `<p class="fish-empty">No fish match '${esc(query.trim())}'.</p>`;
  const ids = new Set(hits.map((s) => s.id));
  return SPECIES_GROUPS.map((g) => {
    const list = g.ids.filter((id) => ids.has(id));
    if (!list.length) return '';
    return `<section class="fish-group" aria-labelledby="fish-g-${g.id}"><h2 class="fish-g-title" id="fish-g-${g.id}">${esc(g.label)}</h2><div class="fish-grid">${list.map((id) => cardHtml(entryById(id)!)).join('')}</div></section>`;
  }).join('');
}

const countText = () => {
  const n = filterSpecies(query, filter).length;
  return `${n} species`;
};

function listHtml(): string {
  const opts = FILTERS.map(
    (f) =>
      `<span class="opt"><input type="radio" class="vh" name="fish-filter" id="fish-filter-${f.id}" value="${f.id}"${f.id === filter ? ' checked' : ''}><label for="fish-filter-${f.id}">${f.label}</label></span>`,
  ).join('');
  return `<section class="view fish-list" aria-labelledby="fish-list-title">
  <h1 id="fish-list-title">Fish of Barelang</h1>
  <p class="muted fish-intro">${SPECIES_GROUPS.reduce((n, g) => n + g.ids.length, 0)} species around Batam, Rempang and Galang: what they look like, how they live and how to catch them. Rays and sharks are here to know and release.</p>
  <div class="fish-controls">
    <div class="fish-search"><label for="fish-q">Search</label><input type="search" id="fish-q" autocomplete="off" spellcheck="false" placeholder="Name, English or scientific" value="${esc(query)}"></div>
    <fieldset class="fish-filter"><legend class="vh">Group</legend><div class="seg-opts">${opts}</div></fieldset>
    <p class="fish-count" id="fish-count" aria-live="polite">${countText()}</p>
  </div>
  <div id="fish-results">${gridHtml()}</div>
</section>`;
}

function renderList(root: HTMLElement): () => void {
  root.innerHTML = listHtml();
  const results = root.querySelector<HTMLElement>('#fish-results')!;
  const count = root.querySelector<HTMLElement>('#fish-count')!;
  const refresh = () => {
    results.innerHTML = gridHtml();
    count.textContent = countText();
    checkPhotos(results);
  };
  const onInput = (e: Event) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'fish-q') query = t.value;
    else if (t.name === 'fish-filter') filter = t.value as FishFilter;
    else return;
    refresh();
  };
  root.addEventListener('input', onInput);
  root.addEventListener('change', onInput);
  const unwatch = watchPhotos(root);
  // the ray / shark thumbnails come with the release chunk, after the target cards have painted (same-size slots)
  let dead = false;
  const rel = setTimeout(() => void loadRelease().then((m) => !dead && ensureReleaseSprite(m.releaseSprite)), 0);
  const back = backTo ? document.getElementById(`fish-card-${backTo}`) : null;
  backTo = null;
  if (back) back.focus(); // back from a detail: the card we came from (scrolled into view)
  else scrollTo(0, 0);
  return () => {
    dead = true;
    clearTimeout(rel);
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onInput);
    unwatch();
  };
}

// ---------------------------------------------------------------------------
// Detail
// ---------------------------------------------------------------------------

function namesHtml(info: Pick<SpeciesInfo, 'names'>): string {
  // one entry per name; the same name in two regions → "kerapu balong ID · MY"
  const merged = new Map<string, { regions: string[]; uncertain: boolean }>();
  for (const n of info.names) {
    const m = merged.get(n.name) ?? { regions: [], uncertain: false };
    if (!m.regions.includes(n.region)) m.regions.push(n.region);
    m.uncertain ||= !!n.uncertain;
    merged.set(n.name, m);
  }
  return [...merged]
    .map(
      ([name, m]) =>
        `<li><span class="fn-name">${esc(name)}</span> ${m.regions
          .map((r) => `<abbr class="fn-rg" title="${REGION[r as keyof typeof REGION]}">${esc(r)}</abbr>`)
          .join(' ')}${m.uncertain ? ' <span class="fn-unc">(name varies)</span>' : ''}</li>`,
    )
    .join('');
}

function lookalikesHtml(list: readonly Lookalike[]): string {
  return `<ul class="fd-look">${list
    .map((l) => {
      const name = l.id && entryById(l.id) ? `<a href="#fish?id=${l.id}">${esc(l.name)}</a>` : `<strong>${esc(l.name)}</strong>`;
      return `<li>${name}: ${esc(l.tell)}</li>`;
    })
    .join('')}</ul>`;
}

function detailHtml(sp: Species, e: EntryInfo, ray?: RayDraw): string {
  const info: SpeciesInfo | ReleaseInfo = e.info;
  const release = e.release ? e.info : null;
  const target = e.release ? null : e.info;
  const targeted = getState().conditions.species.includes(sp.id);
  const typ = target ? fmtWeight(target.typicalKg) : '';
  const cm = target?.typicalCm ? `${target.typicalCm[0]}–${target.typicalCm[1]} cm` : '';
  const max = fmtMax(info);
  const bar = target?.typicalCm
    ? `<div class="fd-bar" aria-hidden="true"><i style="left:${((target.typicalCm[0] / info.maxCm) * 100).toFixed(1)}%;width:${(((target.typicalCm[1] - target.typicalCm[0]) / info.maxCm) * 100).toFixed(1)}%"></i></div>`
    : '';
  const zone = ZONE_LABEL[sp.zone] + (info.depthM ? ` · ${info.depthM[0]}–${info.depthM[1]} m` : '');
  const rigs = sp.rigs.map((k) => RIG_LABELS[k]).join(', ');
  const tags = riskTags(info);
  const { prev, next } = neighbours(sp.id);
  const p = entryById(prev)!;
  const n = entryById(next)!;
  const sec = (id: string, title: string, body: string) =>
    `<section class="fd-sec" aria-labelledby="fd-${id}"><h2 id="fd-${id}">${title}</h2>${body}</section>`;
  const cta = !sp.target
    ? ''
    : targeted
      ? `<button type="button" class="btn fd-cta" id="fish-use" data-targeted="1">Open in the designer</button>`
      : `<button type="button" class="btn btn-accent fd-cta" id="fish-use">Target in the designer</button>`;
  const name = displayName(sp);
  const names = info.names.length
    ? `<span class="fd-names-h">Also called:</span> <ul>${namesHtml(info)}</ul>${info.namesNote ? ` <span class="fd-names-note">${esc(info.namesNote)}</span>` : ''}`
    : `<span class="fd-names-note">${esc(info.namesNote ?? 'No local name was found.')}</span>`;
  const sizeLine = target
    ? `Typical catch ${esc(typ)}${cm ? `, ${cm}` : ''} · max ${esc(max)}`
    : `Max reported ${esc(max)}${info.maxNote ? ` (${esc(info.maxNote)})` : ''}`;
  const facts = target
    ? `<div><dt>Typical catch (approx.)</dt><dd>${esc(typ)}</dd></div>
        <div><dt>Max reported</dt><dd>${esc(max)}</dd></div>
        <div><dt>Zone</dt><dd>${esc(zone)}</dd></div>
        <div><dt>Best rigs</dt><dd>${esc(rigs)}</dd></div>`
    : `<div><dt>Max reported</dt><dd>${esc(max)}</dd></div>
        <div><dt>Zone</dt><dd>${esc(zone)}</dd></div>
        <div><dt>Status</dt><dd>${esc(statusText(release!.status))}</dd></div>`;
  const banner = release
    ? `<div class="fd-release" role="note" aria-labelledby="fd-rel-h"><p class="fd-rel-h" id="fd-rel-h">Know &amp; release</p><p>${esc(statusLine(release.status))}</p><p>${esc(release.status.local)}</p><p>Not a target: this app never suggests a rig for it. If one takes your bait, release it as below.</p></div>`
    : '';
  const photoSp = target?.photoSpecies ? `<p class="fd-scinote">Photo: ${esc(target.photoSpecies)}.</p>` : '';
  const body = release
    ? `${sec('bio', 'Biology &amp; habitat', `<p>${esc(release.habitat)}</p>`)}
        ${sec('id', 'Anatomy &amp; ID', `<p>${esc(release.idFeatures)}</p>`)}
        ${release.behaviour ? sec('beh', 'Behaviour &amp; feeding', `<p>${esc(release.behaviour)}</p>`) : ''}
        ${sec('safety', 'Safety', `<p>${esc(release.safety)}</p>`)}
        ${sec('release', 'Release', `<p>${esc(release.release)}</p>`)}`
    : `${sec('bio', 'Biology &amp; habitat', `<p>${esc(target!.habitat)}</p>`)}
        ${sec('id', 'Anatomy &amp; ID', `<p>${esc(target!.idFeatures)}</p>`)}
        ${sec('beh', 'Behaviour &amp; feeding', `<p>${esc(target!.behaviour)}</p>`)}
        ${sec('fishing', 'Fishing it around Barelang', `<p>${esc(target!.fishing)}</p>${target!.season ? `<p><strong>Season.</strong> ${esc(target!.season)}</p>` : ''}`)}
        ${sec('handling', 'Handling &amp; eating', `<p>${esc(target!.handling)}</p>`)}`;
  // DOM: the title block first, so Tab from the focused title reaches All fish → tank → CTA → sections; CSS places it
  // under the size line (phones) or at the top of the right column (≥ 900).
  return `<article class="view fish-detail" aria-labelledby="fish-title">
  <header class="fd-head">
    <h1 id="fish-title" tabindex="-1">${esc(name)}${varies(sp, 'fd-var')}</h1>
    <p class="fd-sub">${esc(sp.english)} · <i>${esc(sp.sci)}</i> · ${esc(info.family)}</p>
    ${info.sciNote ? `<p class="fd-scinote">${esc(info.sciNote)}</p>` : ''}${photoSp}
    <div class="fd-names">${names}</div>
  </header>
  <p class="fd-top"><a id="fish-back" class="btn" href="#fish"><span aria-hidden="true">←</span> All fish</a></p>
  <div class="fd-grid">
    <div class="fd-side">
      ${photoHtml(PHOTOS[sp.id] ?? null)}
      ${tankHtml(sp, ray)}
      <div class="fd-size"><p class="fd-size-line">${sizeLine}</p>${bar}</div>
      <dl class="fd-facts">
        ${facts}
      </dl>
      ${tags.length ? `<ul class="fd-tags" aria-label="Handling risks">${tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${cta}
    </div>
    <div class="fd-main">
      ${banner}
      <div class="fd-body">
        ${body}
        ${info.lookalikes?.length ? sec('look', 'Look-alikes', lookalikesHtml(info.lookalikes)) : ''}
        ${sec(
          'src',
          'Sources',
          `<ul class="fd-src">${info.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}<li>Names: talkaboutfish.com (Malaysia) and Indonesian trade names</li></ul>`,
        )}
        <nav class="fd-nav" aria-label="More fish">
          <a class="btn" id="fish-prev" href="#fish?id=${p.id}"><span aria-hidden="true">←</span> ${esc(displayName(p))}</a>
          <a class="btn" id="fish-next" href="#fish?id=${n.id}">${esc(displayName(n))} <span aria-hidden="true">→</span></a>
        </nav>
      </div>
    </div>
  </div>
</article>`;
}

function renderDetail(root: HTMLElement, sp: Species, e: EntryInfo, ray?: RayDraw): () => void {
  root.innerHTML = detailHtml(sp, e, ray);
  const tank = root.querySelector<HTMLElement>('#tank');
  const disposeTank = tank ? mountTank(tank) : () => {};
  const unwatch = watchPhotos(root);
  const photo = PHOTOS[sp.id] ?? null;
  let dlg: HTMLDialogElement | null = null;
  let refocus = true;
  const openPhoto = () => {
    if (!photo) return;
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'fd-ph-dlg';
      dlg.className = 'ph-dlg';
      dlg.setAttribute('aria-label', `Photo: ${sp.english}`);
      dlg.innerHTML = dialogInnerHtml(photo);
      dlg.addEventListener('close', () => {
        if (refocus) root.querySelector<HTMLElement>('.fd-ph-btn')?.focus();
      });
      dlg.addEventListener('click', (e) => {
        const d = dlg!;
        if ((e.target as Element).closest('.ph-dlg-close')) return d.close();
        if (e.target !== d) return;
        const r = d.getBoundingClientRect(); // a click on the backdrop targets the dialog itself, outside its box
        const me = e as MouseEvent;
        if (me.clientX < r.left || me.clientX > r.right || me.clientY < r.top || me.clientY > r.bottom) d.close();
      });
      dlg.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return; // keep Tab inside the dialog (Esc is native)
        const f = [...dlg!.querySelectorAll<HTMLElement>('button, a[href]')];
        const i = f.indexOf(document.activeElement as HTMLElement);
        const n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : i === f.length - 1 ? 0 : i + 1;
        e.preventDefault();
        f[n]?.focus();
      });
      root.querySelector('.fish-detail')!.append(dlg);
    }
    dlg.showModal();
    dlg.querySelector<HTMLElement>('.ph-dlg-close')!.focus();
  };
  const onClick = (e: Event) => {
    if ((e.target as Element).closest('.fd-ph-btn')) return openPhoto();
    if (!sp.target || !(e.target as Element).closest('#fish-use')) return;
    if (!getState().conditions.species.includes(sp.id)) {
      update((d) => void d.conditions.species.push(sp.id), 'structure'); // one undo step
      commit();
    }
    location.hash = '#designer';
  };
  root.addEventListener('click', onClick);
  root.querySelector<HTMLElement>('#fish-title')!.focus({ preventScroll: true });
  scrollTo(0, 0);
  return () => {
    // runs after the hash changed: only a step to the list (not to another tab) focuses this fish's card there
    backTo = parseHash(location.hash).route === 'fish' ? sp.id : null;
    root.removeEventListener('click', onClick);
    unwatch();
    if (dlg?.open) {
      refocus = false;
      dlg.close();
    }
    disposeTank();
  };
}

/** CP9c: the know-and-release thumbnails (rays top view, the shark side view) live in a second sprite with the same
 *  `#fish-{id}` symbol ids as the main sprite; CP9e E1: built from the lazy release chunk. */
function ensureReleaseSprite(sprite: (list: typeof RELEASE_SPECIES) => string): void {
  if (!document.getElementById('fish-sprite-rel')) document.body.insertAdjacentHTML('afterbegin', sprite(RELEASE_SPECIES));
}

/** CP9e E1: start the detail photo (the LCP image) while the page's facts load; the <img> later reuses the response
 *  (same URL, same CORS mode and referrer policy as photoHtml). */
function preloadPhoto(p: Photo | null): void {
  if (!p) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  img.setAttribute('fetchpriority', 'high');
  img.src = p.src;
}

/** Fish tab: the list, or one species when the hash has a known `?id=`. Returns dispose. */
export function render(root: HTMLElement): () => void {
  const raw = parseHash(location.hash).id;
  // CP9b: an old id (#fish?id=kuwe) → the new one, without a history entry; the alias is never kept in the URL
  const id = raw === null ? null : resolveSpeciesId(raw);
  if (id !== null && id !== raw) history.replaceState(history.state, '', `#fish?id=${encodeURIComponent(id)}`);
  const sp = id ? entryById(id) : undefined;
  if (!sp) {
    if (id !== null) history.replaceState(history.state, '', '#fish'); // unknown id → the list
    return renderList(root);
  }
  preloadPhoto(PHOTOS[sp.id] ?? null);
  // one render once the facts are in ("Loading…" only if that takes > 150 ms, like the lazy views)
  let dead = false;
  let dispose: (() => void) | null = null;
  const t = setTimeout(() => (root.innerHTML = '<p class="muted">Loading…</p>'), 150);
  void Promise.all([loadEntryInfo(sp.id), releaseById(sp.id) ? loadRelease() : null]).then(([info, rel]) => {
    clearTimeout(t);
    if (dead) return;
    if (info) dispose = renderDetail(root, sp, info, rel?.raySvg);
    else {
      history.replaceState(history.state, '', '#fish');
      dispose = renderList(root);
    }
  });
  return () => {
    dead = true;
    clearTimeout(t);
    dispose?.();
  };
}
