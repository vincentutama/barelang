// CP9d: the egi (squid jig) rig — physics (step 16), data (15/17), sanitize + share (14), checks (18), diagrams (19),
// key numbers, presets (21). Numbers are the plan's; they are approx. in the UI.
import { beforeAll, describe, expect, it } from 'vitest';
import type { AppState, EgiRig } from '../src/types';
import { egiFallSeconds, fallDriftM, leanAngle, recommendTipRunSinkerG, withinLimit } from '../src/physics';
import { EGI_CAST, TR_EGI_G, egiGrams, egiRow, egiSpm, sinksFor } from '../src/data/egi';
import { LEADER_LB } from '../src/data/lines';
import { rodById } from '../src/data/rods';
import { EXTRA_PRESETS, PRESETS, loadPreset, SETUP_PRESETS } from '../src/data/presets';
import { LIMIT_DEG, RIG_LABELS, defaultRig, isJigKind } from '../src/data/rigs';
import {
  applyPreset,
  canUndo,
  commit,
  decodeShare,
  defaultState,
  encodeShare,
  getState,
  initStore,
  resetStoreForTests,
  sanitize,
  undo,
  update,
} from '../src/state';
import { runChecks } from '../src/tackle/checks';
import type { CheckId } from '../src/tackle/checks';
import { keyNumbers, pngFilename, shareText } from '../src/share';
import { CLOSEUP_H, CLOSEUP_W, closeupSvg, loadEgiCloseup } from '../src/diagram/closeup';
import { WATER_H, WATER_W, waterviewSvg } from '../src/diagram/waterview';
import { boxesOverlap, textBoxes } from '../src/diagram/shared';
import { actValue } from '../src/views/sheet-ctl';
import { resultsHtml } from '../src/views/viewer';
import { rigFit, speciesAdvice } from '../src/species-advice';
import { SQUID_GUIDE } from '../src/data/guide';

// CP9d: the egi close-up is a lazy chunk
beforeAll(() => loadEgiCloseup());

const PE06 = 0.128;
const PE08 = 0.148;
const deg = (D: number, v: number, g: number, d = PE06) => {
  const r = leanAngle(D, v, d, g, 'lead');
  return r.holds ? Math.round(r.deg * 100) / 100 : null;
};
function make(id: string, mut?: (s: AppState) => void): AppState {
  const p = loadPreset(id)!;
  const s: AppState = { v: 1, conditions: p.conditions, rig: p.rig, tackle: p.tackle };
  mut?.(s);
  return s;
}
const egi = (s: AppState) => s.rig as EgiRig;
const level = (s: AppState, id: CheckId) => runChecks(s).find((r) => r.id === id)!;

describe('physics (step 16: PE 0.6 = 0.128 mm, TR egi 30 g)', () => {
  it('tip-run lean angles', () => {
    expect(deg(20, 0.3, 30)).toBe(15.35);
    expect(deg(30, 0.3, 30)).toBe(23.4);
    expect(deg(20, 0.6, 30)).toBeNull(); // no hold
    expect(deg(20, 0.6, 60)).toBe(31.97); // + 30 g sinker
    expect(deg(40, 0.6, 90)).toBe(44.91);
    expect(withinLimit(44.91, LIMIT_DEG.egi)).toBe(true); // ok via D1
    expect(deg(40, 0.6, 90, PE08)).toBe(54.72);
  });
  it('recommendTipRunSinkerG: lightest TR sinker within 45°', () => {
    for (const D of [20, 30, 40]) expect(recommendTipRunSinkerG(D, 0.3, PE06, 30, 45)).toBe(0);
    expect(recommendTipRunSinkerG(20, 0.6, PE06, 30, 45)).toBe(15);
    expect(recommendTipRunSinkerG(30, 0.6, PE06, 30, 45)).toBe(40);
    expect(recommendTipRunSinkerG(40, 0.6, PE06, 30, 45)).toBe(60);
    for (const D of [20, 30, 40]) expect(recommendTipRunSinkerG(D, 1.0, PE06, 30, 45)).toBeNull();
  });
  it('free fall: 5 m × 5.0 s/m = 25 s; drift at 0.3 m/s ≤ 7.5 m', () => {
    expect(egiFallSeconds(5, 5.0)).toBe(25);
    expect(fallDriftM(0.3, 5, 5.0)).toBeCloseTo(7.5, 9);
  });
  it('LIMIT_DEG.egi = 45 (Yamashita line at 45°); egi is not a jig kind', () => {
    expect(LIMIT_DEG.egi).toBe(45);
    expect(isJigKind('egi')).toBe(false);
    expect(RIG_LABELS.egi).toBe('Egi (squid jig)');
  });
});

describe('data (steps 15, 17)', () => {
  it('cast table (Yamashita Egi-Oh K / Q LIVE)', () => {
    expect(EGI_CAST.map((r) => [r.grade, r.sink, r.g, r.spm])).toEqual([
      [2, 'standard', null, 6.75],
      [2.5, 'standard', 11, 5],
      [3, 'standard', 15, 3],
      [3.5, 'standard', 22, 3],
      [4, 'standard', 26, 3],
      [3, 'shallow', 15, 6],
      [3.5, 'shallow', 20, 6],
      [4, 'shallow', 24, 6],
      [3.5, 'deep', 25, 2],
    ]);
    expect(TR_EGI_G).toEqual({ 3: 21, 3.5: 30 });
    expect(sinksFor(2.5)).toEqual(['standard']);
    expect(sinksFor(3)).toEqual(['shallow', 'standard']);
    expect(sinksFor(3.5)).toEqual(['shallow', 'standard', 'deep']);
    expect(egiRow(2, 'deep').spm).toBe(6.75); // falls back to standard
  });
  it('rods and leaders', () => {
    expect(rodById('eging')).toMatchObject({ lengthFt: `8'3"–8'6"`, reel: 'spinning', pe: { min: 0.3, max: 1 }, weightG: { min: 10, max: 26 } });
    expect(rodById('tiprun')).toMatchObject({ lengthFt: `6'6"–7'0"`, reel: 'spinning', pe: { min: 0.4, max: 1 }, weightG: { min: 20, max: 90 } });
    expect(LEADER_LB.slice(0, 5)).toEqual([6, 8, 10, 12, 16]);
  });
  it('weights and sink rates per rig', () => {
    expect(egiGrams({ kind: 'egi', method: 'tiprun', grade: 3, sink: 'standard', sinkerG: 0 })).toBe(21);
    expect(egiGrams({ kind: 'egi', method: 'cast', grade: 2, sink: 'standard', sinkerG: 0 })).toBeNull();
    expect(egiSpm({ kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 0 })).toBeNull();
  });
});

describe('sanitize (step 14) + share round-trip', () => {
  const rig = (r: Record<string, unknown>) => sanitize({ rig: { kind: 'egi', ...r } }).rig as EgiRig;
  it('defaults: cast 2.5 standard 0; tip-run 3.5 standard 0', () => {
    expect(defaultRig('egi')).toEqual({ kind: 'egi', method: 'cast', grade: 2.5, sink: 'standard', sinkerG: 0 });
    expect(rig({})).toEqual({ kind: 'egi', method: 'cast', grade: 2.5, sink: 'standard', sinkerG: 0 });
    expect(rig({ method: 'tiprun' })).toEqual({ kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 0 });
  });
  it('snaps grade, sink and sinker', () => {
    expect(rig({ grade: 2.6 }).grade).toBe(2.5);
    expect(rig({ grade: 9 }).grade).toBe(4);
    expect(rig({ grade: 2.5, sink: 'shallow' }).sink).toBe('standard'); // shallow needs ≥ 3
    expect(rig({ grade: 3, sink: 'shallow' }).sink).toBe('shallow');
    expect(rig({ grade: 3, sink: 'deep' }).sink).toBe('standard'); // deep only 3.5
    expect(rig({ grade: 3.5, sink: 'deep' }).sink).toBe('deep');
    expect(rig({ grade: 4, sink: 'mud' }).sink).toBe('standard');
    expect(rig({ method: 'tiprun', grade: 2.5 }).grade).toBe(3.5);
    expect(rig({ method: 'tiprun', grade: 3 }).grade).toBe(3);
    expect(rig({ method: 'tiprun', grade: 3.5, sink: 'deep' }).sink).toBe('standard'); // tip-run ignores sink
    expect(rig({ method: 'tiprun', sinkerG: 12 }).sinkerG).toBe(10);
    expect(rig({ method: 'tiprun', sinkerG: 999 }).sinkerG).toBe(60);
    expect(rig({ method: 'tiprun', sinkerG: 'x' }).sinkerG).toBe(0);
    expect(rig({ method: 'cast', sinkerG: 30 }).sinkerG).toBe(0); // forced 0 for cast
    expect(rig({ method: 'boat' }).method).toBe('cast');
  });
  it.each(['cumi-dermaga', 'sotong-tiprun'])('%s survives encode → decode unchanged', (id) => {
    const s = make(id, (x) => {
      if (egi(x).method === 'tiprun') egi(x).sinkerG = 15;
    });
    const back = decodeShare(encodeShare(s))!;
    expect(back).toEqual(sanitize(s));
    expect(back.rig).toEqual(s.rig);
    expect(back.conditions.species).toEqual(s.conditions.species);
  });
  it('an egi link stays v:1 and keeps the field names (additive)', () => {
    const raw = JSON.parse(atob(encodeShare(make('sotong-tiprun')).replace(/-/g, '+').replace(/_/g, '/')));
    expect(raw.v).toBe(1);
    expect(Object.keys(raw.rig).sort()).toEqual(['grade', 'kind', 'method', 'sink', 'sinkerG']);
  });
});

describe('presets (step 21)', () => {
  it('CP9e: the Setup chips are the 4 spec presets + both egi presets (2 × 3); they stay in the Guide too', () => {
    expect(PRESETS.map((p) => p.id)).toEqual(['kerapu-reef', 'tenggiri-live', 'talang-speed', 'micro-mixed']);
    expect(SETUP_PRESETS.map((p) => p.id)).toEqual([...PRESETS.map((p) => p.id), 'cumi-dermaga', 'sotong-tiprun']);
    expect(EXTRA_PRESETS.map((p) => p.id)).toContain('cumi-dermaga');
    expect(EXTRA_PRESETS.map((p) => p.id)).toContain('sotong-tiprun');
  });
  it('the Guide squid section opens both presets', () => {
    expect(SQUID_GUIDE.presets.map((p) => p.id)).toEqual(['cumi-dermaga', 'sotong-tiprun']);
    for (const p of SQUID_GUIDE.presets) expect(loadPreset(p.id)!.label).toBe(p.label);
    expect(SQUID_GUIDE.items.find((i) => i.title.startsWith('Colours'))!.title).toContain('retailer');
  });
  it('Cumi dari dermaga', () => {
    const s = make('cumi-dermaga');
    expect(loadPreset('cumi-dermaga')!.label).toBe('Cumi dari dermaga');
    expect(s.conditions).toEqual({ depthM: 5, current: 'light', clarity: 'green', species: ['pencil-squid', 'bigfin-reef-squid'] });
    expect(s.rig).toEqual({ kind: 'egi', method: 'cast', grade: 2.5, sink: 'standard', sinkerG: 0 });
    expect(s.tackle).toMatchObject({ rodId: 'eging', reelId: 'sp3000', main: { kind: 'pe', rating: 0.6 }, leader: { material: 'fluoro', lb: 10, lengthM: 1 } });
  });
  it('Sotong tip-run', () => {
    const s = make('sotong-tiprun');
    expect(loadPreset('sotong-tiprun')!.label).toBe('Sotong tip-run');
    expect(s.conditions).toEqual({ depthM: 20, current: 'light', clarity: 'green', species: ['bigfin-reef-squid', 'cuttlefish'] });
    expect(s.rig).toEqual({ kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 0 });
    expect(s.tackle).toMatchObject({ rodId: 'tiprun', reelId: 'sp3000', main: { kind: 'pe', rating: 0.6 }, leader: { material: 'fluoro', lb: 10, lengthM: 1.5 } });
  });
  it('the squid targets suit the egi; the advice never suggests it for fish', () => {
    expect([...rigFit(['pencil-squid', 'cuttlefish']).keys()]).toEqual(['egi']);
    const s = defaultState(); // paternoster
    s.conditions.species = ['bigfin-reef-squid'];
    expect(speciesAdvice(s).suggest?.kind).toBe('egi');
    expect(speciesAdvice(make('cumi-dermaga')).suggest).toBeNull();
  });
});

describe('checks (step 18)', () => {
  it('both presets: every row ok, fixed texts', () => {
    for (const id of ['cumi-dermaga', 'sotong-tiprun']) {
      const rows = runChecks(make(id));
      expect(rows.map((r) => r.level), id).toEqual(Array(9).fill('ok'));
    }
    const c = runChecks(make('cumi-dermaga'));
    expect(c.find((r) => r.id === 'lean')!.detail).toBe('Free fall ≈ 25 s to the bottom (5.0 s/m, approx.). No lean limit while casting.');
    expect(c.find((r) => r.id === 'drag')!.detail).toBe('Set drag to 1.1–1.4 kg (approx.)');
    for (const id of ['weak-link', 'snood-tangle', 'wire'] as const) expect(c.find((r) => r.id === id)!.detail).toBe('Not used on an egi.');
    const t = runChecks(make('sotong-tiprun'));
    expect(t.find((r) => r.id === 'lean')!.detail).toBe('15° from vertical, 20.7 m of line out (approx.). Within the 45° tip-run line.');
  });
  it('rod-weight: the method needs its rod', () => {
    expect(level(make('cumi-dermaga', (s) => void (s.tackle.rodId = 'tiprun')), 'rod-weight').level).toBe('warn');
    expect(level(make('cumi-dermaga', (s) => void (s.tackle.rodId = 'tiprun')), 'rod-weight').detail).toContain('Eging (shore squid)');
    expect(level(make('sotong-tiprun', (s) => void (s.tackle.rodId = 'eging')), 'rod-weight').detail).toContain('Tip-run (boat squid)');
    expect(level(make('sotong-tiprun', (s) => void (s.tackle.rodId = 'micro')), 'rod-weight').level).toBe('warn');
  });
  it('rod-weight: egi grams outside the rod range warn; 2.0 is ok by grade', () => {
    expect(level(make('cumi-dermaga', (s) => void (egi(s).grade = 2)), 'rod-weight').level).toBe('ok');
    expect(level(make('cumi-dermaga', (s) => void (egi(s).grade = 4)), 'rod-weight').level).toBe('ok'); // 26 g = max
    expect(level(make('sotong-tiprun', (s) => void (egi(s).sinkerG = 60)), 'rod-weight').level).toBe('ok'); // 90 g = max
    expect(level(make('sotong-tiprun', (s) => void (egi(s).sinkerG = 50)), 'rod-weight').level).toBe('ok');
    expect(level(make('sotong-tiprun', (s) => Object.assign(egi(s), { grade: 3, sinkerG: 0 })), 'rod-weight').level).toBe('ok'); // 21 g
  });
  it('rod-pe: the existing logic with the new ranges', () => {
    expect(level(make('cumi-dermaga', (s) => void (s.tackle.main.rating = 1.5)), 'rod-pe').level).toBe('warn');
    expect(level(make('cumi-dermaga', (s) => void (s.tackle.main.rating = 3)), 'rod-pe').level).toBe('bad');
  });
  it('leader: 6–12 lb ok, 16 warn, ≥ 20 bad; > 1.5 m warn', () => {
    const lr = (lb: number, m = 1) =>
      level(
        make('cumi-dermaga', (s) => {
          s.tackle.leader.lb = lb;
          s.tackle.leader.lengthM = m;
        }),
        'leader-ratio',
      );
    for (const lb of [6, 8, 10, 12]) expect(lr(lb).level, String(lb)).toBe('ok');
    expect(lr(16).level).toBe('warn');
    expect(lr(16).detail).toContain('Heavier than the 1.5–3 号 eging leader');
    expect(lr(20).level).toBe('bad');
    expect(lr(50).level).toBe('bad');
    expect(lr(10, 0.5).level).toBe('ok');
    expect(lr(10, 1.5).level).toBe('ok');
    expect(lr(10, 2).level).toBe('warn');
    expect(lr(20, 2).level).toBe('bad');
  });
  it('lean: tip-run ≤ 45 ok, > 45 warn with the sinker, no hold bad', () => {
    const at = (D: number, cur: AppState['conditions']['current'], sinkerG: number, pe = 0.6) =>
      level(
        make('sotong-tiprun', (s) => {
          s.conditions.depthM = D;
          s.conditions.current = cur;
          egi(s).sinkerG = sinkerG;
          s.tackle.main.rating = pe;
        }),
        'lean',
      );
    expect(at(40, 'moderate', 60).level).toBe('ok'); // 44.91° via D1
    const w = at(40, 'moderate', 60, 0.8); // 54.72°
    expect(w.level).toBe('warn');
    expect(w.detail).toContain('Over the 45° tip-run line');
    const nh = at(20, 'moderate', 0);
    expect(nh.level).toBe('bad');
    expect(nh.detail).toContain('Clip on a 15 g TR sinker');
    expect(at(20, 'strong', 0).detail).toContain('Nothing up to 60 g holds');
  });
  it('capacity: an overhead reel warns', () => {
    const r = level(make('sotong-tiprun', (s) => void (s.tackle.reelId = 'oh-small')), 'capacity');
    expect(r.level).toBe('warn');
    expect(r.detail).toBe('Eging uses a 2500–3000 spinning reel: pick Spinning 3000.');
  });
  it('the other rigs keep their levels with the new leader list', () => {
    expect(runChecks(make('micro-mixed')).map((r) => r.level)).toEqual(Array(9).fill('ok'));
  });
});

describe('key numbers, share text, PNG name (step 19)', () => {
  it('cast: egi / sink / fall time, lean N/A', () => {
    const k = keyNumbers(make('cumi-dermaga'));
    expect(k).toMatchObject({ rigLabel: 'Egi (squid jig)', lean: '—', level: 'na', limitDeg: 45 });
    expect(k.rows).toEqual([
      ['Egi', '2.5 · 11 g'],
      ['Sink (approx.)', '5.0 s/m'],
      ['Fall (approx.)', '25 s'],
      ['Drag (approx.)', '1.1–1.4 kg'],
    ]);
    expect(resultsHtml(make('cumi-dermaga')).strip).toContain('Fall (approx.)');
  });
  it('tip-run: lean, line out, egi + sinker, model sinker', () => {
    const k = keyNumbers(make('sotong-tiprun'));
    expect(k).toMatchObject({ lean: '15°', word: 'OK', level: 'ok' });
    expect(k.rows).toEqual([
      ['Line out', '20.7 m'],
      ['Egi + sinker', '30 g'],
      ['Sinker (model)', '0 g'],
      ['Drag (approx.)', '1.1–1.4 kg'],
    ]);
    const m = keyNumbers(make('sotong-tiprun', (s) => void (s.conditions.current = 'moderate')));
    expect(m.lean).toBe('—');
    expect(m.note).toBe('Clip on a 15 g TR sinker to keep the line within 45° (approx.).');
  });
  it('share text + file name', () => {
    expect(shareText(make('cumi-dermaga'), 'U').split('\n')[1]).toBe(
      'Egi 2.5 · standard · ≈ 11 g · ≈ 5.0 s/m: free fall 25 s to the bottom, drag 1.1–1.4 kg (approx.).',
    );
    expect(shareText(make('sotong-tiprun'), 'U').split('\n')[0]).toContain('Targets: Bigfin reef squid · Sotong, Cuttlefish · Sotong.');
    expect(pngFilename(make('sotong-tiprun'))).toBe('barelang-rig-egi-20m.png');
  });
  it('action-bar value', () => {
    expect(actValue('designer', 'setup', make('cumi-dermaga'))).toBe('Egi');
    expect(actValue('designer', 'rig', make('cumi-dermaga'))).toBe('Egi 2.5');
    expect(actValue('designer', 'rig', make('sotong-tiprun', (s) => void (egi(s).sinkerG = 15)))).toBe('TR 3.5 +15 g');
    expect(actValue('tackle', 'rod', make('sotong-tiprun'))).toBe('Tip-run');
  });
});

describe('diagrams (step 19)', () => {
  const ALL: [string, AppState][] = [];
  for (const g of [2, 2.5, 3, 3.5, 4] as const)
    for (const sink of ['shallow', 'standard', 'deep'] as const) {
      const s = make('cumi-dermaga');
      s.rig = sanitize({ rig: { kind: 'egi', method: 'cast', grade: g, sink } }).rig;
      ALL.push([`cast ${g} ${sink}`, s]);
    }
  for (const g of [3, 3.5] as const)
    for (const sinkerG of [0, 7, 60]) {
      const s = make('sotong-tiprun');
      s.rig = { kind: 'egi', method: 'tiprun', grade: g, sink: 'standard', sinkerG };
      ALL.push([`tiprun ${g} +${sinkerG}`, s]);
    }
  it.each(ALL)('%s: labels fit 360 px, never overlap, text ≥ 15', (_n, s) => {
    for (const [svg, w, h] of [
      [closeupSvg(s), CLOSEUP_W, CLOSEUP_H],
      [waterviewSvg(s), WATER_W, WATER_H],
    ] as const) {
      const boxes = textBoxes(svg);
      for (const b of boxes) {
        expect(b.x1, b.s).toBeGreaterThanOrEqual(-0.5);
        expect(b.x2, b.s).toBeLessThanOrEqual(w + 0.5);
        expect(b.y1, b.s).toBeGreaterThanOrEqual(0);
        expect(b.y2, b.s).toBeLessThanOrEqual(h);
      }
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++)
          expect(boxesOverlap(boxes[i]!, boxes[j]!), `"${boxes[i]!.s}" × "${boxes[j]!.s}"`).toBe(false);
      for (const m of svg.matchAll(/font-size="([\d.]+)"/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(15);
      expect(svg).not.toMatch(/NaN|undefined|Infinity|class=|var\(/);
    }
  });
  it('close-up labels (cast)', () => {
    const svg = closeupSvg(make('cumi-dermaga'));
    for (const t of ['Egi 2.5 · standard · ≈ 11 g · ≈ 5.0 s/m', 'Kanna (spikes, no barbs)', 'Lead keel', 'leader 1 m, 10 lb', 'PE 0.6 braid', '≈ 25 s to the bottom at 5 m (approx.)'])
      expect(svg).toContain(`>${t}</text>`);
  });
  it('close-up labels (tip-run + sinker)', () => {
    const svg = closeupSvg(make('sotong-tiprun', (s) => void (egi(s).sinkerG = 15)));
    for (const t of ['TR egi 3.5 · ≈ 30 g', 'TR sinker 15 g', 'Kanna (spikes, no barbs)']) expect(svg).toContain(`>${t}</text>`);
    expect(svg).not.toContain('>Lead keel<');
  });
  it('water view: the fall (cast) and the 45° line (tip-run)', () => {
    const c = waterviewSvg(make('cumi-dermaga'));
    expect(c).toContain('>≈ 25 s to the bottom</text>');
    expect(c).toContain('>jerk, jerk, fall</text>');
    expect(c).not.toContain('anchor rope');
    const t = waterviewSvg(make('sotong-tiprun'));
    expect(t).toContain('>Line 15° (aim ≤ 45°)</text>');
    expect(t).toContain('>Jerk ~5 times, then stop (Yamashita)</text>');
    expect(t).toContain('aria-label="20 m deep, light current 0.3 m/s, drifting boat, tip-run line leans 15° (aim 45° or less)');
    expect(waterviewSvg(make('sotong-tiprun', (s) => void (s.conditions.current = 'strong')))).toContain("egi won&apos;t get down");
  });
});

describe('store (one undo step per change)', () => {
  it('preset → method switch → undo', () => {
    resetStoreForTests();
    expect(applyPreset('cumi-dermaga')).toBe(true);
    expect(getState().rig).toEqual({ kind: 'egi', method: 'cast', grade: 2.5, sink: 'standard', sinkerG: 0 });
    update((d) => {
      if (d.rig.kind === 'egi') d.rig.method = 'tiprun';
    }, 'structure');
    commit();
    // sanitize snaps 2.5 → 3.5 for tip-run
    expect(getState().rig).toEqual({ kind: 'egi', method: 'tiprun', grade: 3.5, sink: 'standard', sinkerG: 0 });
    expect(canUndo()).toBe(true);
    undo();
    expect((getState().rig as EgiRig).method).toBe('cast');
    expect((getState().rig as EgiRig).grade).toBe(2.5);
    resetStoreForTests();
  });
  it('a shared egi link loads at startup', () => {
    resetStoreForTests();
    expect(initStore(encodeShare(make('sotong-tiprun')))).toBe('share');
    expect(getState().rig.kind).toBe('egi');
    resetStoreForTests();
  });
});
