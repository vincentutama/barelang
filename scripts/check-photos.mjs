// Dev-only link check for the hotlinked fish photos (PLAN-PHOTOS CP8p). Not in CI or the npm scripts.
// Node ≥ 22.18 (imports the .ts data directly).
//   node scripts/check-photos.mjs            HEAD every src / thumb / sourceUrl, one request ≥ 1 s apart; exit 1 on a non-200 or a Commons original as src;
//                                          prints each src size (CP9e rule: iNaturalist src ≈ ≤ 150 kB)
//   node scripts/check-photos.mjs --verify   also re-query the Commons API and report author / licence drift
//   node scripts/check-photos.mjs --credits  rewrite the README "Credits" list between the credits markers
import { readFileSync, writeFileSync } from 'node:fs';
import { PHOTOS } from '../src/data/photos.ts';
import { SPECIES, displayName } from '../src/data/species.ts';
import { RELEASE_SPECIES } from '../src/data/species-release.ts';

const UA = 'barelang-rig-designer-dev/1.0 (https://github.com/vincentutama/barelang)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = new Set(process.argv.slice(2));
const name = (id) => [...SPECIES, ...RELEASE_SPECIES].find((s) => s.id === id);

if (args.has('--credits')) {
  const readme = new URL('../README.md', import.meta.url);
  const text = readFileSync(readme, 'utf8');
  const lines = Object.entries(PHOTOS).map(([id, p]) => {
    const sp = name(id);
    const head = `- ${displayName(sp)} (*${sp.sci}*)`;
    if (!p) return `${head}: no photo yet`;
    const lic = p.licenceUrl ? `[${p.licence}](${p.licenceUrl})` : p.licence;
    return `${head}: ${p.author}, ${lic}, [source](${p.sourceUrl})${p.note ? ` (${p.note})` : ''}`;
  });
  const re = /(<!-- credits:start -->\n)[\s\S]*?(<!-- credits:end -->)/;
  if (!re.test(text)) throw new Error('README has no <!-- credits:start --> / <!-- credits:end --> markers');
  writeFileSync(readme, text.replace(re, `$1${lines.join('\n')}\n$2`));
  console.log(`README credits: ${lines.length} species`);
  process.exit(0);
}

let lastLen = null; // content-length of the last HEAD (size rule)
async function head(url) {
  for (let i = 0; ; i++) {
    let r;
    try {
      r = await fetch(url, { method: 'HEAD', redirect: 'manual', headers: { 'User-Agent': UA } });
    } catch (e) {
      // a dropped connection (ECONNRESET) is retried like a 429, then reported, never a crash
      if (i === 3) return `NETERR ${e.cause?.code ?? e.message}`;
      await sleep(5000);
      continue;
    }
    if (r.status !== 429) {
      lastLen = Number(r.headers.get('content-length')) || null;
      return r.status;
    }
    if (i === 3) return 'THROTTLED';
    const wait = Number(r.headers.get('retry-after')) || 10;
    await sleep(wait * 1000);
  }
}

let bad = 0;
const srcKb = [];
let throttled = 0;
let ok = 0;
for (const [id, p] of Object.entries(PHOTOS)) {
  if (!p) {
    console.log(`${id} - null`);
    continue;
  }
  for (const kind of ['src', 'thumb', 'sourceUrl']) {
    // iNaturalist observation pages refuse scripted clients (403); check the observation through its public API instead
    const inat = kind === 'sourceUrl' && p.source === 'iNaturalist';
    const url = inat ? p.sourceUrl.replace('https://www.inaturalist.org/observations/', 'https://api.inaturalist.org/v1/observations/') : p[kind];
    const status = await head(url);
    // CP9e size rule: Commons src never the original (960px-, or 500px- under a narrower original); iNaturalist src ≈ ≤ 150 kB
    let size = '';
    if (kind === 'src') {
      const kb = lastLen ? Math.round(lastLen / 1024) : null;
      const orig = p.source === 'Wikimedia Commons' && !/\/commons\/thumb\/.+\/(960|500)px-[^/]+$/.test(p.src);
      size = ` ${kb ?? '?'} kB${orig ? ' ORIGINAL (use the largest standard thumb below its width)' : ''}${p.source === 'iNaturalist' && kb > 160 ? ' (over ~150 kB; medium is the smallest ≥ 500 px)' : ''}`;
      if (orig) bad++;
      if (kb) srcKb.push([id, kb]);
    }
    console.log(`${id} ${kind} ${status}${size} ${p[kind]}${inat ? ' (via the API)' : ''}`);
    if (status === 200) ok++;
    else if (status === 'THROTTLED') throttled++;
    else bad++;
    await sleep(1100);
  }
}

if (args.has('--verify')) {
  const commons = Object.entries(PHOTOS).filter(([, p]) => p?.source === 'Wikimedia Commons');
  const title = (p) => decodeURIComponent(p.sourceUrl.split('/wiki/')[1]).replace(/_/g, ' ');
  const clean = (h) =>
    h
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/^\(c\)\s*/i, '')
      .replace(/,\s*some rights reserved.*$/i, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
  for (let i = 0; i < commons.length; i += 50) {
    const chunk = commons.slice(i, i + 50);
    const u =
      'https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata&format=json&formatversion=2&titles=' +
      encodeURIComponent(chunk.map(([, p]) => title(p)).join('|'));
    const j = await (await fetch(u, { headers: { 'User-Agent': UA } })).json();
    const byTitle = new Map(j.query.pages.map((pg) => [pg.title, pg.imageinfo?.[0]?.extmetadata]));
    for (const [id, p] of chunk) {
      const m = byTitle.get(title(p));
      if (!m) {
        console.log(`${id} DRIFT file not found`);
        bad++;
        continue;
      }
      const author = clean(m.Artist?.value ?? m.Credit?.value ?? '');
      const lic = m.LicenseShortName?.value;
      if (author !== p.author) console.log(`${id} DRIFT author "${p.author}" → "${author}"`), bad++;
      if (lic !== p.licence) console.log(`${id} DRIFT licence "${p.licence}" → "${lic}"`), bad++;
    }
    await sleep(1100);
  }
}

if (args.has('--verify')) {
  // iNaturalist: licence + attribution from the API, same rules as the generator
  const LIC = { cc0: 'CC0', 'cc-by': 'CC BY 4.0', 'cc-by-sa': 'CC BY-SA 4.0' };
  for (const [id, p] of Object.entries(PHOTOS).filter(([, p]) => p?.source === 'iNaturalist')) {
    const obs = p.sourceUrl.split('/').pop();
    const pid = p.src.split('/photos/')[1].split('/')[0];
    const j = await (await fetch(`https://api.inaturalist.org/v1/observations/${obs}`, { headers: { 'User-Agent': UA } })).json();
    const o = j.results?.[0];
    const ph = o?.photos.find((x) => String(x.id) === pid);
    if (!ph) { console.log(`${id} DRIFT photo ${pid} not in observation ${obs}`); bad++; continue; }
    const lic = LIC[ph.license_code];
    if (lic !== p.licence) console.log(`${id} DRIFT licence "${p.licence}" → "${lic}"`), bad++;
    if (o.quality_grade !== 'research') console.log(`${id} DRIFT quality "${o.quality_grade}"`), bad++;
    await sleep(1100);
  }
}

const heavy = srcKb.filter(([, kb]) => kb > 160).map(([id, kb]) => `${id} ${kb} kB`);
console.log(`\nsrc sizes: max ${Math.max(...srcKb.map(([, kb]) => kb))} kB; over ~150 kB: ${heavy.join(", ") || "none"}`);
console.log(`${ok} × 200, ${bad} broken/drift, ${throttled} throttled`);
process.exit(bad ? 1 : 0);
