// Fish tab (PLAN 4.CP7 7c): glossary list (#fish) + species detail with a 2D swim tank (#fish?id={id}). Lazy chunk:
// species-info.ts, glossary.ts and tank.ts are imported only from here.
import type { Species } from '../types';
import { SPECIES_GROUPS, speciesById } from '../data/species';
import { SPECIES_INFO, type SpeciesInfo } from '../data/species-info';
import { RIG_LABELS } from '../data/rigs';
import { commit, getState, parseHash, update } from '../state';
import { fishUse } from '../fish/use';
import { filterSpecies, fmtMax, fmtWeight, neighbours, riskTags, type FishFilter } from '../fish/glossary';
import { mountTank, tankHtml } from '../fish/tank';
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

function cardHtml(sp: Species): string {
  const info = SPECIES_INFO[sp.id];
  return `<a class="fish-card" id="fish-card-${sp.id}" href="#fish?id=${sp.id}"><span class="fc-picw">${fishUse(sp.id, 'fc-pic')}${cardPhoto(PHOTOS[sp.id] ?? null)}</span><span class="fc-txt"><span class="fc-name">${esc(sp.name)}</span><span class="fc-en">${esc(sp.english)}</span><i class="fc-sci">${esc(sp.sci)}</i>${info ? `<span class="fc-typ">Typical ${esc(fmtWeight(info.typicalKg))}</span>` : ''}</span></a>`;
}

function gridHtml(): string {
  const hits = filterSpecies(query, filter);
  if (!hits.length) return `<p class="fish-empty">No fish match '${esc(query.trim())}'.</p>`;
  const ids = new Set(hits.map((s) => s.id));
  return SPECIES_GROUPS.map((g) => {
    const list = g.ids.filter((id) => ids.has(id));
    if (!list.length) return '';
    return `<section class="fish-group" aria-labelledby="fish-g-${g.id}"><h2 class="fish-g-title" id="fish-g-${g.id}">${esc(g.label)}</h2><div class="fish-grid">${list.map((id) => cardHtml(speciesById(id)!)).join('')}</div></section>`;
  }).join('');
}

const countText = () => {
  const n = filterSpecies(query, filter).length;
  return `${n} fish`;
};

function listHtml(): string {
  const opts = FILTERS.map(
    (f) =>
      `<span class="opt"><input type="radio" class="vh" name="fish-filter" id="fish-filter-${f.id}" value="${f.id}"${f.id === filter ? ' checked' : ''}><label for="fish-filter-${f.id}">${f.label}</label></span>`,
  ).join('');
  return `<section class="view fish-list" aria-labelledby="fish-list-title">
  <h1 id="fish-list-title">Fish of Barelang</h1>
  <p class="muted fish-intro">25 species caught around Batam, Rempang and Galang: what they look like, how they live and how to catch them.</p>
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
  const back = backTo ? document.getElementById(`fish-card-${backTo}`) : null;
  backTo = null;
  if (back) back.focus(); // back from a detail: the card we came from (scrolled into view)
  else scrollTo(0, 0);
  return () => {
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onInput);
    unwatch();
  };
}

// ---------------------------------------------------------------------------
// Detail
// ---------------------------------------------------------------------------

function namesHtml(info: SpeciesInfo): string {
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

function detailHtml(sp: Species, info: SpeciesInfo): string {
  const targeted = getState().conditions.species.includes(sp.id);
  const typ = fmtWeight(info.typicalKg);
  const cm = info.typicalCm ? `${info.typicalCm[0]}–${info.typicalCm[1]} cm` : '';
  const max = fmtMax(info);
  const bar = info.typicalCm
    ? `<div class="fd-bar" aria-hidden="true"><i style="left:${((info.typicalCm[0] / info.maxCm) * 100).toFixed(1)}%;width:${(((info.typicalCm[1] - info.typicalCm[0]) / info.maxCm) * 100).toFixed(1)}%"></i></div>`
    : '';
  const zone = ZONE_LABEL[sp.zone] + (info.depthM ? ` · ${info.depthM[0]}–${info.depthM[1]} m` : '');
  const rigs = sp.rigs.map((k) => RIG_LABELS[k]).join(', ');
  const tags = riskTags(info);
  const { prev, next } = neighbours(sp.id);
  const p = speciesById(prev)!;
  const n = speciesById(next)!;
  const sec = (id: string, title: string, body: string) =>
    `<section class="fd-sec" aria-labelledby="fd-${id}"><h2 id="fd-${id}">${title}</h2>${body}</section>`;
  const cta = targeted
    ? `<button type="button" class="btn fd-cta" id="fish-use" data-targeted="1">Open in the designer</button>`
    : `<button type="button" class="btn btn-accent fd-cta" id="fish-use">Target in the designer</button>`;
  // DOM: the title block first, so Tab from the focused title reaches All fish → tank → CTA → sections; CSS places it
  // under the size line (phones) or at the top of the right column (≥ 900).
  return `<article class="view fish-detail" aria-labelledby="fish-title">
  <header class="fd-head">
    <h1 id="fish-title" tabindex="-1">${esc(sp.name)}</h1>
    <p class="fd-sub">${esc(sp.english)} · <i>${esc(sp.sci)}</i> · ${esc(info.family)}</p>
    <div class="fd-names"><span class="fd-names-h">Also called:</span> <ul>${namesHtml(info)}</ul>${info.namesNote ? ` <span class="fd-names-note">${esc(info.namesNote)}</span>` : ''}</div>
  </header>
  <p class="fd-top"><a id="fish-back" class="btn" href="#fish"><span aria-hidden="true">←</span> All fish</a></p>
  <div class="fd-grid">
    <div class="fd-side">
      ${photoHtml(PHOTOS[sp.id] ?? null)}
      ${tankHtml(sp)}
      <div class="fd-size"><p class="fd-size-line">Typical catch ${esc(typ)}${cm ? `, ${cm}` : ''} · max ${esc(max)}</p>${bar}</div>
      <dl class="fd-facts">
        <div><dt>Typical catch (approx.)</dt><dd>${esc(typ)}</dd></div>
        <div><dt>Max reported</dt><dd>${esc(max)}</dd></div>
        <div><dt>Zone</dt><dd>${esc(zone)}</dd></div>
        <div><dt>Best rigs</dt><dd>${esc(rigs)}</dd></div>
      </dl>
      ${tags.length ? `<ul class="fd-tags" aria-label="Handling risks">${tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${cta}
    </div>
    <div class="fd-main">
      <div class="fd-body">
        ${sec('bio', 'Biology &amp; habitat', `<p>${esc(info.habitat)}</p>`)}
        ${sec('id', 'Anatomy &amp; ID', `<p>${esc(info.idFeatures)}</p>`)}
        ${sec('beh', 'Behaviour &amp; feeding', `<p>${esc(info.behaviour)}</p>`)}
        ${sec('fishing', 'Fishing it around Barelang', `<p>${esc(info.fishing)}</p>${info.season ? `<p><strong>Season.</strong> ${esc(info.season)}</p>` : ''}`)}
        ${sec('handling', 'Handling &amp; eating', `<p>${esc(info.handling)}</p>`)}
        ${sec(
          'src',
          'Sources',
          `<ul class="fd-src">${info.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}<li>Names: talkaboutfish.com (Malaysia) and Indonesian trade names</li></ul>`,
        )}
        <nav class="fd-nav" aria-label="More fish">
          <a class="btn" id="fish-prev" href="#fish?id=${p.id}"><span aria-hidden="true">←</span> ${esc(p.name)}</a>
          <a class="btn" id="fish-next" href="#fish?id=${n.id}">${esc(n.name)} <span aria-hidden="true">→</span></a>
        </nav>
      </div>
    </div>
  </div>
</article>`;
}

function renderDetail(root: HTMLElement, sp: Species, info: SpeciesInfo): () => void {
  root.innerHTML = detailHtml(sp, info);
  const disposeTank = mountTank(root.querySelector<HTMLElement>('#tank')!);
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
    if (!(e.target as Element).closest('#fish-use')) return;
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

/** Fish tab: the list, or one species when the hash has a known `?id=`. Returns dispose. */
export function render(root: HTMLElement): () => void {
  const { id } = parseHash(location.hash);
  const sp = id ? speciesById(id) : undefined;
  const info = sp ? SPECIES_INFO[sp.id] : undefined;
  if (sp && info) return renderDetail(root, sp, info);
  if (id !== null) history.replaceState(history.state, '', '#fish'); // unknown id → the list
  return renderList(root);
}
