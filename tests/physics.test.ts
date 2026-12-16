import { describe, expect, it } from 'vitest';
import {
  dragSettingKg,
  leanAngle,
  lineDragPerM,
  OZ,
  recommendJigGrams,
  recommendSinkerOz,
  weightInWaterN,
  withinLimit,
} from '../src/physics';

const near = (a: number, b: number, tol: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const DEG_M = 0.5;
const N = 0.001;

function held(r: ReturnType<typeof leanAngle>) {
  if (!r.holds) throw new Error('expected holds:true');
  return r;
}

describe('§5.3 reference table', () => {
  it('A: 20 m, 0.6 m/s, PE 2, 6 oz lead → 20.1°, 21.3 m out, 7.3 m offset', () => {
    const r = held(leanAngle(20, 0.6, 0.235, 6 * OZ, 'lead'));
    near(r.deg, 20.1, DEG_M);
    near(r.lineOutM, 21.3, DEG_M);
    near(r.offsetM, 7.3, DEG_M);
  });
  it('B: 20 m, 0.6 m/s, PE 2, 4 oz lead → 31.0°', () => {
    near(held(leanAngle(20, 0.6, 0.235, 4 * OZ)).deg, 31.0, DEG_M);
  });
  it('C: 20 m, 0.6 m/s, PE 3, 4 oz lead → 38.6°', () => {
    near(held(leanAngle(20, 0.6, 0.285, 4 * OZ, 'lead')).deg, 38.6, DEG_M);
  });
  it('D: 15 m, 0.3 m/s, PE 1, 80 g lead → 5.5°', () => {
    near(held(leanAngle(15, 0.3, 0.165, 80, 'lead')).deg, 5.5, DEG_M);
  });
  it('E: 20 m, 0.6 m/s, PE 1.5, 120 g lead → 25.1°', () => {
    near(held(leanAngle(20, 0.6, 0.205, 120, 'lead')).deg, 25.1, DEG_M);
  });
  it('F: 30 m, 1.0 m/s, PE 2, 8 oz lead → holds:false', () => {
    expect(leanAngle(30, 1.0, 0.235, 8 * OZ, 'lead')).toEqual({ holds: false });
  });
});

describe('§5.3 more checks', () => {
  it('weightInWaterN(6 oz lead) ≈ 1.517 N', () => near(weightInWaterN(6 * 28.35, 'lead'), 1.517, N));
  it('weightInWaterN(100 g tungsten) ≈ 0.928 N', () => near(weightInWaterN(100, 'tungsten'), 0.928, N));
  it('lineDragPerM(PE 2, 0.6 m/s) ≈ 0.0520 N/m', () => near(lineDragPerM(0.235, 0.6), 0.05203, N));

  it('recommendSinkerOz(20, 0.6, 0.235) === 5', () => expect(recommendSinkerOz(20, 0.6, 0.235)).toBe(5));
  it('recommendSinkerOz(10, 0.3, 0.235) === 1', () => expect(recommendSinkerOz(10, 0.3, 0.235)).toBe(1));
  it('recommendSinkerOz(30, 1.0, 0.235) === null', () => expect(recommendSinkerOz(30, 1.0, 0.235)).toBeNull());

  it("recommendJigGrams(20, 0.6, 0.205, 'lead') === 120", () => {
    // 120 g gives 25.09° — accepted ONLY via D1 (whole-degree rounding: round(25.09) = 25 ≤ 25).
    // The literal rule (deg ≤ 25) would return 150.
    expect(recommendJigGrams(20, 0.6, 0.205, 'lead')).toBe(120);
    expect(recommendJigGrams(20, 0.6, 0.205, 'lead', 25)).toBe(120);
  });
  it("recommendJigGrams(20, 0.6, 0.165, 'lead') === 100", () =>
    expect(recommendJigGrams(20, 0.6, 0.165, 'lead')).toBe(100));
});

describe('extra (PLAN §3.5)', () => {
  it('withinLimit rounds to whole degrees (D1)', () => {
    expect(withinLimit(25.088, 25)).toBe(true);
    expect(withinLimit(25.5, 25)).toBe(false);
    expect(withinLimit(30.95, 30)).toBe(false);
  });
  it('dragSettingKg(30) → 3.402–4.082 kg', () => {
    const d = dragSettingKg(30);
    near(d.low, 3.402, N);
    near(d.high, 4.082, N);
  });
  it('leanAngle(20, 0.6, 0.235, 2 oz) → holds:false', () => {
    expect(leanAngle(20, 0.6, 0.235, 2 * 28.35).holds).toBe(false);
  });
  it('default material is lead', () => {
    expect(leanAngle(20, 0.6, 0.235, 170)).toEqual(leanAngle(20, 0.6, 0.235, 170, 'lead'));
  });
  it('zero current → vertical line', () => {
    const r = held(leanAngle(20, 0, 0.235, 100));
    near(r.deg, 0, 1e-9);
    near(r.lineOutM, 20, 1e-9);
  });
});
