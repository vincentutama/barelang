// CP8p (PLAN-PHOTOS): hotlinked species photos — data shape, licences, hosts, markup.
import { describe, expect, it } from 'vitest';
import { PHOTOS, type Photo } from '../src/data/photos';
import { SPECIES, SPECIES_GROUPS } from '../src/data/species';
import { RELEASE_SPECIES } from '../src/data/species-release';
import { SPECIES_ALIASES } from '../src/data/species-aliases';

const ALL = [...SPECIES, ...RELEASE_SPECIES];
import { cardPhoto, creditHtml, dialogInnerHtml, photoHtml } from '../src/fish/photo';

const LICENCES = new Set([
  'Public domain',
  'CC0',
  ...['2.0', '2.5', '3.0', '4.0'].flatMap((v) => [`CC BY ${v}`, `CC BY-SA ${v}`]),
]);
const HOSTS = new Set(['upload.wikimedia.org', 'thumb.wikimedia.org', 'inaturalist-open-data.s3.amazonaws.com']);
const photos = Object.entries(PHOTOS).filter((e): e is [string, Photo] => e[1] !== null);

describe('photos data (CP8p)', () => {
  it('every species id has an entry (photo or null), glossary order, nothing extra', () => {
    expect(Object.keys(PHOTOS)).toEqual(SPECIES_GROUPS.flatMap((g) => g.ids));
    expect(Object.keys(PHOTOS)).toHaveLength(53);
    for (const sp of ALL) expect(PHOTOS[sp.id], sp.id).not.toBeUndefined();
  });
  it('CP9b: no alias id as a key', () => {
    for (const a of Object.keys(SPECIES_ALIASES)) expect(Object.hasOwn(PHOTOS, a), a).toBe(false);
  });
  it('licence is allowed; licenceUrl https creativecommons.org, null only for Public domain', () => {
    for (const [id, p] of photos) {
      expect(LICENCES.has(p.licence), id).toBe(true);
      if (p.licence === 'Public domain') expect(p.licenceUrl, id).toBeNull();
      else expect(p.licenceUrl, id).toMatch(/^https:\/\/creativecommons\.org\//);
    }
  });
  it('src and thumb are https on the 3 hosts, no query', () => {
    for (const [id, p] of photos)
      for (const u of [p.src, p.thumb]) {
        const url = new URL(u);
        expect(url.protocol, id).toBe('https:');
        expect(HOSTS.has(url.hostname), `${id} ${url.hostname}`).toBe(true);
        expect(url.search + url.hash, id).toBe('');
      }
  });
  it('CP9e size rule: Commons src is a 960px- thumb, or 500px- when the original is narrower (never the original); thumb 250px- or original', () => {
    for (const [id, p] of photos) {
      if (p.source !== 'Wikimedia Commons') continue;
      const thumbOrOrig = (u: string, w: number) =>
        /\/commons\/thumb\//.test(u) ? new RegExp(`/${w}px-[^/]+$`).test(u) : /\/commons\/[0-9a-f]\/[0-9a-f]{2}\/[^/]+$/.test(u);
      const m = p.src.match(/^https:\/\/thumb\.wikimedia\.org\/wikipedia\/commons\/thumb\/.+\/(960|500)px-[^/]+$/);
      expect(m, `${id} src ${p.src}`).not.toBeNull();
      if (m![1] === '500') expect(p.w, `${id} 500px- thumb width`).toBe(500);
      expect(thumbOrOrig(p.thumb, 250), `${id} thumb`).toBe(true);
    }
  });
  it('CP9e size rule: iNaturalist src is "medium" (long side 500, keeps the detail image ≈ ≤ 150 kB) or "large" (≤ 1024)', () => {
    for (const [id, p] of photos) {
      if (p.source !== 'iNaturalist') continue;
      const m = p.src.match(/\/(medium|large)\.jpe?g$/);
      expect(m, `${id} src`).not.toBeNull();
      expect(Math.max(p.w, p.h), id).toBe(m![1] === 'medium' ? 500 : Math.max(p.w, p.h));
      expect(Math.max(p.w, p.h), id).toBeLessThanOrEqual(1024);
    }
  });
  it('0 < w ≤ 960 (Commons; a portrait file may be taller), integers', () => {
    for (const [id, p] of photos) {
      for (const n of [p.w, p.h]) {
        expect(Number.isInteger(n), id).toBe(true);
        expect(n, id).toBeGreaterThan(0);
      }
      if (p.source === 'Wikimedia Commons') {
        expect(p.w, id).toBeLessThanOrEqual(960);
        if (p.h > 960) expect(p.w, `${id} portrait`).toBeLessThan(p.h);
      }
    }
  });
  it('alt starts with the english name', () => {
    for (const [id, p] of photos) {
      const english = ALL.find((s) => s.id === id)!.english.replace(/\s*\(.*\)$/, '');
      expect(p.alt.startsWith(`${english}, `), `${id}: ${p.alt}`).toBe(true);
    }
  });
  it('author non-empty, no < > & or "(c)"', () => {
    for (const [id, p] of photos) {
      expect(p.author.trim().length, id).toBeGreaterThan(0);
      expect(p.author.length, id).toBeLessThanOrEqual(80);
      expect(p.author, id).not.toMatch(/[<>&]|\(c\)/i);
    }
  });
  it('sourceUrl is commons…/wiki/File: or www.inaturalist.org/observations/', () => {
    for (const [id, p] of photos) {
      if (p.source === 'Wikimedia Commons') expect(p.sourceUrl, id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      else expect(p.sourceUrl, id).toMatch(/^https:\/\/www\.inaturalist\.org\/observations\/\d+$/);
    }
  });
});

describe('photo markup (CP8p)', () => {
  const p = PHOTOS['orange-spotted-grouper']!;
  it('photoHtml attrs + rel=noopener + null text', () => {
    const h = photoHtml(p);
    expect(h).toMatch(/^<figure class="fd-photo"><div class="fd-ph-frame"><button type="button" class="fd-ph-btn" aria-haspopup="dialog">/);
    const img = /<img [^>]+>/.exec(h)![0];
    for (const a of [`src="${p.src}"`, `width="${p.w}"`, `height="${p.h}"`, `alt="${p.alt}"`, 'crossorigin="anonymous"', 'referrerpolicy="no-referrer"', 'decoding="async"', 'fetchpriority="high"'])
      expect(img).toContain(a);
    expect(img).not.toContain('loading=');
    expect(h).toContain('<span class="vh">Enlarge photo: </span>');
    expect(h).toContain('<p class="fd-ph-off" hidden></p>');
    const links = h.match(/<a [^>]+>/g)!;
    expect(links).toHaveLength(2);
    for (const a of links) expect(a).toMatch(/target="_blank" rel="noopener"/);
    expect(h).toContain(`<figcaption class="fd-ph-cap">Photo: ${p.author} · `);
    expect(photoHtml(null)).toBe('<p class="fd-nophoto">No verified photo yet</p>');
  });
  it('public domain = plain licence text; note goes in the caption; text is escaped', () => {
    const pd: Photo = { ...p, licence: 'Public domain', licenceUrl: null, note: 'reference specimen', author: 'A "B" <C>' };
    const c = creditHtml(pd);
    expect(c).toContain('A &quot;B&quot; &lt;C&gt; · Public domain · <a ');
    expect(c.endsWith(' · reference specimen')).toBe(true);
    expect(c.match(/<a /g)).toHaveLength(1);
  });
  it('cardPhoto has alt="" and loading=lazy', () => {
    const c = cardPhoto(p);
    expect(c).toBe(
      `<img class="fc-photo" src="${p.thumb}" alt="" width="110" height="55" loading="lazy" crossorigin="anonymous" referrerpolicy="no-referrer" decoding="async">`,
    );
    expect(cardPhoto(null)).toBe('');
  });
  it('the dialog shows the same src and the same credit, Close first', () => {
    const d = dialogInnerHtml(p);
    expect(d.indexOf('ph-dlg-close')).toBeLessThan(d.indexOf('<img'));
    expect(d).toContain(`src="${p.src}"`);
    expect(d).toContain('crossorigin="anonymous"');
    expect(d).toContain(creditHtml(p));
  });
});
