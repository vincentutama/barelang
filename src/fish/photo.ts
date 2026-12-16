// Real-life photo markup for the Fish tab (PLAN-PHOTOS CP8p) — pure string builders, every value via esc().
// Imported only by views/fish.ts (lazy fish chunk), like photos.ts.
import type { Photo } from '../data/photos';
import { esc } from '../views/html';

/** Attributes every photo <img> carries: CORS keeps the SW cache non-opaque; no referrer to the photo host. */
const IMG_ATTRS = 'crossorigin="anonymous" referrerpolicy="no-referrer" decoding="async"';

const link = (href: string, text: string) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;

/** "Photo: {author} · {licence} · {source}{ · note}" (inner HTML of a caption). Public domain has no licence link. */
export function creditHtml(p: Photo): string {
  const lic = p.licenceUrl ? link(p.licenceUrl, p.licence) : esc(p.licence);
  return `Photo: ${esc(p.author)} · ${lic} · ${link(p.sourceUrl, p.source)}${p.note ? ` · ${esc(p.note)}` : ''}`;
}

/** Detail-page figure (first child of .fd-side), or the "no verified photo" note. Not lazy: it is the LCP image. */
export function photoHtml(p: Photo | null): string {
  if (!p) return '<p class="fd-nophoto">No verified photo yet</p>';
  return `<figure class="fd-photo"><div class="fd-ph-frame"><button type="button" class="fd-ph-btn" aria-haspopup="dialog"><span class="vh">Enlarge photo: </span><img src="${esc(p.src)}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" ${IMG_ATTRS} fetchpriority="high"></button><p class="fd-ph-off" hidden></p></div><figcaption class="fd-ph-cap">${creditHtml(p)}</figcaption></figure>`;
}

/** List-card thumbnail laid over the SVG drawing (which shows again if the photo fails). Decorative: alt="". */
export function cardPhoto(p: Photo | null): string {
  if (!p) return '';
  return `<img class="fc-photo" src="${esc(p.thumb)}" alt="" width="110" height="55" loading="lazy" ${IMG_ATTRS}>`;
}

/** The enlarge dialog's content: Close first (focused on open), the same src (already cached), the same credit. */
export function dialogInnerHtml(p: Photo): string {
  return `<div class="ph-dlg-bar"><button type="button" class="btn ph-dlg-close">Close</button></div><img class="ph-dlg-img" src="${esc(p.src)}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" ${IMG_ATTRS}><p class="ph-dlg-cap">${creditHtml(p)}</p>`;
}
