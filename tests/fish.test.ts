// CP7a (PLAN 4.CP7): parametric fish renderer — structure, determinism, fit, sprite, distinct silhouettes.
import { describe, expect, it } from 'vitest';
import { SPECIES } from '../src/data/species';
import { FISH_VB, fishSprite, fishSvg, fishUse, tailPath } from '../src/fish/render';
import type { TailKind } from '../src/fish/params';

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
  for (const sp of SPECIES) {
    it(`${sp.id}: well-formed, prefixed ids, resolving refs, hex colours, fits the box`, () => {
      const pre = `t-${sp.id}`;
      const svg = fishSvg(sp.fish, { idPrefix: pre, label: `${sp.name} drawing` });
      expect(balanced(svg)).toBe(true);
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 120 60"[^>]*role="img"[^>]*aria-label="[^"]+"/);
      const all = ids(svg);
      expect(all.length).toBeGreaterThan(0);
      for (const id of all) expect(id.startsWith(pre)).toBe(true);
      for (const r of refs(svg)) expect(all).toContain(r);
      for (const m of svg.matchAll(/\s(fill|stroke|stop-color)="([^"]+)"/g)) expect(m[2], m[0]).toMatch(COLOUR_OK);
      for (const c of Object.values(sp.fish.c)) expect(c).toMatch(/^#[0-9A-F]{6}$/);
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
      expect(fishSvg(sp.fish, { idPrefix: pre, label: `${sp.name} drawing` })).toBe(svg);
    });
  }

  it('escapes the label', () => {
    expect(fishSvg(SPECIES[0]!.fish, { idPrefix: 'x', label: 'a "b" <c>' })).toContain('aria-label="a &quot;b&quot; &lt;c&gt;"');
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
    expect(sprite.match(/<symbol /g)!.length).toBe(25);
    for (const sp of SPECIES) expect(sprite).toContain(`<symbol id="fish-${sp.id}" viewBox="0 0 120 60">`);
    const all = ids(sprite);
    expect(new Set(all).size).toBe(all.length);
    for (const r of refs(sprite)) expect(all).toContain(r);
    // gradients + clipPaths live in the root <defs>, before any symbol
    const defsEnd = sprite.indexOf('</defs>');
    expect(sprite.indexOf('<symbol')).toBeGreaterThan(defsEnd);
    expect(sprite.slice(0, defsEnd)).toContain('id="fish-kerapu-g"');
    expect(sprite.slice(0, defsEnd)).toContain('id="fish-kerapu-c"');
    expect(sprite).toMatch(/^<svg id="fish-sprite" [^>]*width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">/);
    expect(sprite).not.toMatch(/display:\s*none/);
    expect(sprite.length).toBeLessThanOrEqual(40000);
  });

  it('fishUse points at the symbol', () => {
    expect(fishUse('kerapu')).toBe(
      '<svg class="fish-thumb" viewBox="0 0 120 60" aria-hidden="true" focusable="false"><use href="#fish-kerapu"/></svg>',
    );
    expect(fishUse('gt', 'big')).toContain('class="fish-thumb big"');
  });
});

describe('every fish looks different', () => {
  const sil = (id: string) => {
    const p = SPECIES.find((s) => s.id === id)!.fish;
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
  const key = (id: string) => sil(id) + (SPECIES.find((s) => s.id === id)!.fish.marks[0]?.k ?? '-');

  it('silhouette key + first mark differs for every pair of the 25', () => {
    const keys = SPECIES.map((s) => key(s.id));
    const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
    expect(dup).toEqual([]);
  });

  it('silhouette alone differs among the look-alike shortlist', () => {
    const list = ['talang', 'gt', 'alu-alu', 'kerapu', 'kakap-merah', 'whiptail', 'tenggiri', 'cobia'];
    expect(new Set(list.map(sil)).size).toBe(list.length);
  });
});
