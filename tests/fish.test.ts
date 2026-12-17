// CP7a (PLAN 4.CP7): parametric fish renderer — structure, determinism, fit, sprite, distinct silhouettes.
import { describe, expect, it } from 'vitest';
import { SPECIES as ENTRY_SPECIES } from '../src/data/species';
import { SPECIES_ART, withArt } from '../src/data/species-art';
import { RELEASE_SPECIES } from '../src/data/species-release';
import { cephSvg, FISH_VB, fishSprite, fishSvg, fishUse, tailPath } from '../src/fish/render';
import { raySvg, releaseSprite } from '../src/fish/render-ray';
import { tankHtml, tankKind } from '../src/fish/tank';
import type { CephParams, RayParams, TailKind } from '../src/fish/params';

/** Minimal well-formedness check: every open tag is closed in order (self-closing tags allowed). */
function balanced(svg: string): boolean {
  const stack: string[] = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g)) {
    const [, close, name, self] = m;
    if (self) continue;
    if (close) {
      if (stack.pop() !== name) return false;
    } else stack.push(name!);
  }
  return stack.length === 0 && !/<[^>]*</.test(svg);
}

// entries with a side-view fish drawing (the 28 fish targets); CP9c: cephalopods (art, main sprite), rays (art) + the shark
// (fish params) in the release sprite
// CP10: drawing params live in species-art.ts (render chunk); the entry's SPECIES rows carry none
const SPECIES = ENTRY_SPECIES.map(withArt);
const DRAWN = SPECIES.filter((s) => s.fish);
const CEPHS = SPECIES.filter((s) => s.art);
const ALL = [...SPECIES, ...RELEASE_SPECIES];
const RAYS = RELEASE_SPECIES.filter((s) => s.art?.k === 'ray');
const SHARK = RELEASE_SPECIES.find((s) => s.kind === 'shark')!;

const ids = (svg: string) => [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
const refs = (svg: string) => [...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map((m) => (m[1] ?? m[2])!);
const COLOUR_OK = /^(none|url\(#[^)]+\)|#[0-9A-F]{6}|var\(--fish-edge, #EAF2F4\))$/;

/** Points along the body outline (all absolute M/C/L commands), mapped through the fit transform. */
function bodyPoints(svg: string, prefix: string): [number, number][] {
  expect(svg).toContain(`<use href="#${prefix}-b" fill="url(#${prefix}-g)"/>`);
  const d = new RegExp(`<path id="${prefix}-b" d="([^"]+)"`).exec(svg)![1]!;
  const t = /transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)"/.exec(svg)!;
  const [tx, ty, s] = [Number(t[1]), Number(t[2]), Number(t[3])];
  const pts: [number, number][] = [];
  let cur: [number, number] = [0, 0];
  for (const m of d.matchAll(/([MCLZ])([^MCLZ]*)/g)) {
    const n = m[2]!.trim() ? m[2]!.trim().split(/[\s,]+/).map(Number) : [];
    if (m[1] === 'M' || m[1] === 'L') {
      cur = [n[0]!, n[1]!];
      pts.push(cur);
    } else if (m[1] === 'C') {
      const [p1, p2, p3]: [number, number][] = [[n[0]!, n[1]!], [n[2]!, n[3]!], [n[4]!, n[5]!]];
      for (let i = 1; i <= 16; i++) {
        const k = i / 16;
        const u = 1 - k;
        pts.push([
          u * u * u * cur[0] + 3 * u * u * k * p1[0] + 3 * u * k * k * p2[0] + k * k * k * p3[0],
          u * u * u * cur[1] + 3 * u * u * k * p1[1] + 3 * u * k * k * p2[1] + k * k * k * p3[1],
        ]);
      }
      cur = p3;
    }
  }
  return pts.map(([x, y]) => [tx + x * s, ty + y * s]);
}

describe('fishSvg', () => {
  for (const sp of DRAWN) {
    it(`${sp.id}: well-formed, prefixed ids, resolving refs, hex colours, fits the box`, () => {
      const pre = `t-${sp.id}`;
      const svg = fishSvg(sp.fish!, { idPrefix: pre, label: `${sp.name} drawing` });
      expect(balanced(svg)).toBe(true);
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 120 60"[^>]*role="img"[^>]*aria-label="[^"]+"/);
      const all = ids(svg);
      expect(all.length).toBeGreaterThan(0);
      for (const id of all) expect(id.startsWith(pre)).toBe(true);
      for (const r of refs(svg)) expect(all).toContain(r);
      for (const m of svg.matchAll(/\s(fill|stroke|stop-color)="([^"]+)"/g)) expect(m[2], m[0]).toMatch(COLOUR_OK);
      for (const c of Object.values(sp.fish!.c)) expect(c).toMatch(/^#[0-9A-F]{6}$/);
      expect(svg).toContain('class="f-tail"');
      expect(svg).toContain('class="f-pec"');
      expect(svg).toContain('class="f-body"');
      expect(svg.match(/transform="/g)!.length).toBe(1);
      for (const [x, y] of bodyPoints(svg, pre)) {
        expect(x).toBeGreaterThanOrEqual(-1);
        expect(x).toBeLessThanOrEqual(FISH_VB.w + 1);
        expect(y).toBeGreaterThanOrEqual(-1);
        expect(y).toBeLessThanOrEqual(FISH_VB.h + 1);
      }
      // deterministic
      expect(fishSvg(sp.fish!, { idPrefix: pre, label: `${sp.name} drawing` })).toBe(svg);
    });
  }

  it('escapes the label', () => {
    expect(fishSvg(SPECIES[0]!.fish!, { idPrefix: 'x', label: 'a "b" <c>' })).toContain('aria-label="a &quot;b&quot; &lt;c&gt;"');
  });

  it('tailPath gives 5 different shapes', () => {
    const kinds: TailKind[] = ['forked', 'lunate', 'rounded', 'truncate', 'emarginate'];
    const paths = kinds.map((k) => tailPath(k, 80, 9, 15));
    expect(new Set(paths).size).toBe(5);
    for (const p of paths) expect(p).toMatch(/^M[-\d. MLQCZ]*Z$/);
  });
});

describe('fishSprite + fishUse', () => {
  const sprite = fishSprite(SPECIES);
  it('one symbol per species, defs at the root, refs resolve, under the size budget', () => {
    expect(balanced(sprite)).toBe(true);
    expect(sprite).not.toMatch(/NaN|undefined|Infinity/);
    expect(sprite.match(/<symbol /g)!.length).toBe(44);
    for (const sp of [...DRAWN, ...CEPHS]) expect(sprite).toContain(`<symbol id="fish-${sp.id}" viewBox="0 0 120 60">`);
    const all = ids(sprite);
    expect(new Set(all).size).toBe(all.length);
    for (const r of refs(sprite)) expect(all).toContain(r);
    // gradients + clipPaths live in the root <defs>, before any symbol
    const defsEnd = sprite.indexOf('</defs>');
    expect(sprite.indexOf('<symbol')).toBeGreaterThan(defsEnd);
    expect(sprite.slice(0, defsEnd)).toContain('id="fish-orange-spotted-grouper-g"');
    expect(sprite.slice(0, defsEnd)).toContain('id="fish-orange-spotted-grouper-c"');
    expect(sprite).toMatch(/^<svg id="fish-sprite" [^>]*width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">/);
    expect(sprite).not.toMatch(/display:\s*none/);
    // CP7 budget 40000 for 25 symbols = 1600 chars per symbol; kept per symbol (41 fish + 3 cephalopods, CP10)
    expect(sprite.length).toBeLessThanOrEqual(1600 * 44);
    // sprite mode: no animation classes
    expect(sprite).not.toMatch(/class="(f-|tk-)/);
  });

  it('CP9c: every one of the 53 entries has exactly one drawing (fish params or art); the main sprite holds no release species', () => {
    for (const sp of ALL) expect(!!sp.fish !== !!sp.art, sp.id).toBe(true);
    expect(DRAWN.length).toBe(41);
    expect(CEPHS.map((s) => s.id)).toEqual(['pencil-squid', 'bigfin-reef-squid', 'cuttlefish']);
    expect(RAYS.length).toBe(8);
    expect(SHARK.fish).toBeDefined();
    for (const sp of RELEASE_SPECIES) expect(sprite).not.toContain(`id="fish-${sp.id}"`);
  });

  it('CP9c: release sprite — 9 symbols, own root, refs resolve, ids never clash with the main sprite, per-symbol budget', () => {
    const rel = releaseSprite(RELEASE_SPECIES);
    expect(balanced(rel)).toBe(true);
    expect(rel).not.toMatch(/NaN|undefined|Infinity/);
    expect(rel).toMatch(/^<svg id="fish-sprite-rel" [^>]*width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">/);
    expect(rel.match(/<symbol /g)!.length).toBe(9);
    for (const sp of RELEASE_SPECIES) expect(rel).toContain(`<symbol id="fish-${sp.id}" viewBox="0 0 120 60">`);
    const all = ids(rel);
    expect(new Set(all).size).toBe(all.length);
    for (const r of refs(rel)) expect(all).toContain(r);
    const main = new Set(ids(sprite));
    for (const id of all) expect(main.has(id), id).toBe(false);
    expect(rel.indexOf('<symbol')).toBeGreaterThan(rel.indexOf('</defs>'));
    expect(rel).not.toMatch(/class="(f-|tk-)/);
    expect(rel.length).toBeLessThanOrEqual(1600 * 9);
  });

  it('fishUse points at the symbol', () => {
    expect(fishUse('orange-spotted-grouper')).toBe(
      '<svg class="fish-thumb" viewBox="0 0 120 60" aria-hidden="true" focusable="false"><use href="#fish-orange-spotted-grouper"/></svg>',
    );
    expect(fishUse('gt', 'big')).toContain('class="fish-thumb big"');
  });
});

describe('every fish looks different', () => {
  const sil = (id: string) => {
    const p = SPECIES.find((s) => s.id === id)!.fish!;
    return JSON.stringify([
      p.depth.toFixed(2),
      p.tail,
      (p.nose ?? 0.5).toFixed(1),
      (p.brow ?? 0).toFixed(1),
      p.mouth ?? 'medium',
      !!p.filament,
      !!p.underbite,
    ]);
  };
  const key = (id: string) => sil(id) + (SPECIES.find((s) => s.id === id)!.fish!.marks[0]?.k ?? '-');

  it('silhouette key + first mark differs for every pair of the 41 drawn', () => {
    const keys = DRAWN.map((s) => key(s.id));
    const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
    expect(dup).toEqual([]);
  });

  it('silhouette alone differs among the look-alike shortlist', () => {
    const list = ['talang', 'gt', 'pickhandle-barracuda', 'orange-spotted-grouper', 'malabar-red-snapper', 'whiptail-bream', 'tenggiri', 'cobia'];
    expect(new Set(list.map(sil)).size).toBe(list.length);
  });

  it('CP9b: the split species differ in silhouette from their old group mate', () => {
    for (const pair of [
      ['malabar-red-snapper', 'crimson-snapper'],
      ['bigeye-trevally', 'yellowspotted-trevally'],
      ['bigeye-trevally', 'coastal-trevally'],
      ['yellowspotted-trevally', 'coastal-trevally'],
    ])
      expect(sil(pair[0]!), pair.join(' / ')).not.toBe(sil(pair[1]!));
  });
});

/** Common checks of a standalone drawing: well-formed, prefixed ids, refs resolve, hex colours, one fit transform, deterministic. */
function standalone(svg: string, pre: string, again: string): void {
  expect(balanced(svg)).toBe(true);
  expect(svg).not.toMatch(/NaN|undefined|Infinity/);
  expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 120 60"[^>]*role="img"[^>]*aria-label="[^"]+"/);
  const all = ids(svg);
  for (const id of all) expect(id.startsWith(pre)).toBe(true);
  for (const r of refs(svg)) expect(all).toContain(r);
  for (const m of svg.matchAll(/\s(fill|stroke|stop-color)="([^"]+)"/g)) expect(m[2], m[0]).toMatch(COLOUR_OK);
  expect(svg.match(/transform="/g)!.length).toBe(1);
  for (const m of svg.matchAll(/\sd="([^"]+)"/g)) expect(m[1]).not.toMatch(/\d\.\d\d/); // 1 decimal
  expect(again).toBe(svg);
}

/** Outline points of the drawing's `${pre}-b` path (M/C/L/Z, absolute), through the fit transform. */
function outline(svg: string, pre: string): [number, number][] {
  const d = new RegExp(`<path id="${pre}-b" d="([^"]+)"`).exec(svg)![1]!;
  const t = /transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)"/.exec(svg)!;
  const [tx, ty, s] = [Number(t[1]), Number(t[2]), Number(t[3])];
  const n = d.replace(/[MCLZ]/g, ' ').trim().split(/\s+/).map(Number);
  const pts: [number, number][] = [];
  for (let i = 0; i + 1 < n.length; i += 2) pts.push([tx + n[i]! * s, ty + n[i + 1]! * s]);
  return pts;
}

describe('CP9c rays (top view), cephalopods and the shark', () => {
  for (const sp of RAYS) {
    it(`${sp.id}: ray drawing well-formed, fits the box, wing group animates`, () => {
      const pre = `r-${sp.id}`;
      const o = { idPrefix: pre, label: `${sp.name} drawing` };
      const svg = raySvg(sp.art as RayParams, o);
      standalone(svg, pre, raySvg(sp.art as RayParams, o));
      for (const c of Object.values((sp.art as RayParams).c)) expect(c).toMatch(/^#[0-9A-F]{6}$/);
      expect(svg).toContain('class="tk-wing"');
      for (const [x, y] of outline(svg, pre)) {
        expect(x).toBeGreaterThanOrEqual(-1);
        expect(x).toBeLessThanOrEqual(FISH_VB.w + 1);
        expect(y).toBeGreaterThanOrEqual(-1);
        expect(y).toBeLessThanOrEqual(FISH_VB.h + 1);
      }
    });
  }

  for (const sp of CEPHS) {
    it(`${sp.id}: cephalopod drawing well-formed, fits the box, mantle tip LEFT, fins animate`, () => {
      const pre = `c-${sp.id}`;
      const o = { idPrefix: pre, label: `${sp.name} drawing` };
      const a = sp.art as CephParams;
      const svg = cephSvg(a, o);
      standalone(svg, pre, cephSvg(a, o));
      expect(svg).toContain(a.fin === 'skirt' ? 'class="tk-skirt"' : 'class="tk-fin"');
      const pts = outline(svg, pre);
      for (const [x, y] of pts) {
        expect(x).toBeGreaterThanOrEqual(-1);
        expect(x).toBeLessThanOrEqual(FISH_VB.w / 2 + 10); // the mantle is the LEFT part; arms + tentacles trail right
        expect(y).toBeGreaterThanOrEqual(-1);
        expect(y).toBeLessThanOrEqual(FISH_VB.h + 1);
      }
      expect(Math.min(...pts.map((p) => p[0]))).toBeLessThan(4); // mantle tip at the left edge
    });
  }

  it('shark: heterocercal tail, 5 gill slits, black fin tips + pale band under the 1st-dorsal tip', () => {
    const f = SHARK.fish!;
    expect(f.heterocercal && f.gills === 5 && f.tips?.c === '#111111' && f.tips.band).toBeTruthy();
    const svg = fishSvg(f, { idPrefix: 'sh', label: 'shark' });
    standalone(svg, 'sh', fishSvg(f, { idPrefix: 'sh', label: 'shark' }));
    expect(svg).toContain(`fill="${f.tips!.c}"`);
    expect(svg).toContain(`fill="${f.tips!.band}"`);
    expect((/<path d="([^"]+)" stroke="#0B1F2A" stroke-width=".7"/.exec(svg)![1]!.match(/M/g) ?? []).length).toBe(5);
    // a plain fish has neither
    const plain = fishSvg(SPECIES[0]!.fish!, { idPrefix: 'p', label: 'p' });
    expect(plain).not.toContain('#111111');
  });

  it('the 9 release drawings differ in silhouette key or first pattern; the 3 cephalopods differ in silhouette', () => {
    const rkey = (p: RayParams) => JSON.stringify([p.form, p.tailFold ?? '-', p.dorsals ?? 0, p.pattern?.[0]?.k ?? '-', p.pattern?.[0]?.c ?? '-']);
    const keys = [...RAYS.map((s) => rkey(s.art as RayParams)), 'shark'];
    expect(new Set(keys).size).toBe(9);
    // the whiprays share the diamond: their first pattern tells them apart
    const ck = CEPHS.map((s) => { const a = s.art as CephParams; return `${a.k}|${a.fin}|${a.mantleD}`; });
    expect(new Set(ck).size).toBe(3);
  });

  it('tank: every entry gets its own drawing and motion kind; no placeholder', () => {
    const want: Record<string, string> = { 'pencil-squid': 'squid', 'bigfin-reef-squid': 'squid', cuttlefish: 'cuttle', 'blacktip-reef-shark': 'shark' };
    for (const sp of ALL) {
      const k = want[sp.id] ?? (sp.art?.k === 'ray' ? 'ray' : 'fish');
      expect(tankKind(sp), sp.id).toBe(k);
      const h = tankHtml(sp, raySvg);
      expect(h, sp.id).toContain(`data-kind="${k}"`);
      expect(h).toContain('id="tank-play"');
      expect(h).not.toMatch(/coming soon|tank-none/i);
      expect(h).toMatch(/role="img" aria-label="[^"]*\(drawing, not to scale\)"/);
      if (k === 'ray' || k === 'cuttle') expect(h, sp.id).toContain('data-zone="bottom"');
      if (k === 'squid') expect(h, sp.id).toContain('data-zone="mid"');
      expect(h).toContain(k === 'ray' ? 'class="tk-wing"' : k === 'squid' ? 'class="tk-fin"' : k === 'cuttle' ? 'class="tk-skirt"' : 'class="f-tail"');
    }
  });
});

describe('CP10: drawing params out of the entry chunk', () => {
  it('species.ts rows carry no fish/art; species-art.ts has exactly one drawing per target, in SPECIES order', () => {
    for (const s of ENTRY_SPECIES) expect(s.fish === undefined && s.art === undefined, s.id).toBe(true);
    expect(Object.keys(SPECIES_ART)).toEqual(ENTRY_SPECIES.map((s) => s.id));
    for (const [id, a] of Object.entries(SPECIES_ART)) expect(Number(!!a.fish) + Number(!!a.art), id).toBe(1);
  });
  it('withArt leaves release entries (inline params) untouched and is idempotent', () => {
    for (const r of RELEASE_SPECIES) expect(withArt(r)).toBe(r);
    for (const s of SPECIES) expect(withArt(s)).toBe(s);
  });
});
