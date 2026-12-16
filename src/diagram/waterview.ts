// Boat → seabed SVG (spec §7.2, PLAN CP3b). Pure string builder, fixed 360×270 viewBox.
import type { AppState } from '../types';
import { CURRENTS } from '../data/rigs';
import { leanFor, leanLevel } from '../tackle/checks';
import { targetZones, zoneBand, zoneNames } from '../species-advice';
import type { Zone } from '../types';
import type { Box } from './shared';
import {
  COLOURS,
  boxesOverlap,
  textBox,
  textBoxes,
  boat,
  currentArrows,
  dimH,
  dimV,
  float,
  grad2,
  line,
  n,
  reef,
  svgRoot,
  text,
} from './shared';
import { hotLayer, unionBox } from '../hot';
import { egiFallSeconds, fallDriftM } from '../physics';
import { egiSpm } from '../data/egi';
import { jetty, miniEgi, seagrass } from './egi';
import type { HotBox } from '../hot';

export const WATER_W = 360;
export const WATER_H = 270;

const TOP = 56; // waterline
const BOTTOM = 34; // space below the seabed
const BOAT_X = 110;
const LINE_X = BOAT_X + 26; // where the fishing line enters the water
const fmt1 = (x: number) => String(Number(x.toFixed(1)));

/** opts.hot (screen viewer only, CP7b): append the hotspot layer. Without it the output is byte-identical to CP7a. */
export function waterviewSvg(state: AppState, idPrefix = 'wv', opts: { hot?: boolean } = {}): string {
  const D = state.conditions.depthM;
  const cur = CURRENTS[state.conditions.current];
  const v = cur.ms;
  const lean = leanFor(state);
  const isFloat = state.rig.kind === 'float';
  // CP9d: casting egi = jetty + free fall (no lean); tip-run = drifting boat, line at the lean angle (aim ≤ 45°)
  const egi = state.rig.kind === 'egi' ? state.rig : null;
  const cast = egi?.method === 'cast';
  const holds = lean !== null && lean.holds;
  const offset = holds ? lean.offsetM : 0;
  const s = Math.min((WATER_H - TOP - BOTTOM) / D, (WATER_W - LINE_X - 30) / Math.max(offset, 0.3 * D));
  const seabedY = TOP + D * s;
  const p = idPrefix;

  let b = '';
  b += `<rect x="0" y="0" width="${WATER_W}" height="${TOP}" fill="${COLOURS.ground}"/>`;
  b += `<rect x="0" y="${TOP}" width="${WATER_W}" height="${n(seabedY - TOP)}" fill="url(#${p}-water)"/>`;
  // 4.Y + J1: one band per target zone, under everything (a darker tint keeps every light label ≥ 4.5:1), with dashed
  // edges, a 6-unit bar and a "{names} zone" label placed last (see zoneLabels)
  const zones = targetZones(state.conditions.species);
  const bands: { z: Zone; top: number; bottom: number }[] = [];
  for (const z of zones) {
    const zb = zoneBand(z, D);
    const y = TOP + zb.fromM * s;
    const h = (zb.toM - zb.fromM) * s;
    bands.push({ z, top: y, bottom: y + h });
    b += `<rect x="0" y="${n(y)}" width="${WATER_W}" height="${n(h)}" fill="${COLOURS.ground}" fill-opacity="0.35"/>`;
    b += line(0, y, WATER_W, y, COLOURS.chartreuse, 1.2, '5 4');
    b += line(0, y + h, WATER_W, y + h, COLOURS.chartreuse, 1.2, '5 4');
    b += `<rect x="0" y="${n(y)}" width="6" height="${n(h)}" fill="${COLOURS.chartreuse}"/>`;
  }
  const zoneText = zones.length
    ? ` Target zone${zones.length > 1 ? 's' : ''}: ${zones.map((z) => `${z} (${zoneNames(state.conditions.species, z).join(', ')})`).join(', ')}.`
    : '';
  b += `<rect x="0" y="${n(seabedY)}" width="${WATER_W}" height="${n(WATER_H - seabedY)}" fill="${COLOURS.seabed}"/>`;
  b += line(0, seabedY, WATER_W, seabedY, COLOURS.sand, 2);
  b += line(0, TOP, WATER_W, TOP, COLOURS.current, 1.5);

  if (egi) {
    // no anchor: the boat drifts (tip-run), or the angler casts from a jetty
    b += text(8, 16, cast ? 'Cast from the jetty (pelantar)' : 'Jerk ~5 times, then stop (Yamashita)', { size: 15, fill: COLOURS.muted });
  } else {
    // anchor rope ≈ 3× depth, up-current (left), clipped at the edge
    const ropeM = 3 * D;
    const ax0 = BOAT_X - 34;
    const horiz = Math.sqrt(ropeM * ropeM - D * D) * s;
    const ax1 = ax0 - horiz;
    const clipY = ax1 < 0 ? TOP + ((ax0 - 0) / horiz) * (seabedY - TOP) : seabedY;
    b += line(ax0, TOP - 8, Math.max(0, ax1), clipY, COLOURS.muted, 1.2, '3 3');
    b += text(8, 16, `anchor rope ≈ 3× depth = ${Math.round(ropeM)} m`, { size: 15, fill: COLOURS.muted });
  }

  // reef down-current
  const rigX = LINE_X + offset * s;
  // G2: always visible — if the rig sits near the right edge, draw the reef behind the weight
  const reefX = rigX + 24 > WATER_W - 90 ? WATER_W - 110 : Math.max(rigX + 24, 230);
  b += egi ? seagrass(reefX, WATER_W - 4, seabedY) : reef(reefX, WATER_W - 4, seabedY);
  if (cast) b += jetty(BOAT_X + 20, TOP, seabedY);

  // current arrows (left), length ∝ speed
  b += currentArrows(8, TOP + 8, Math.max(30, seabedY - TOP - 30), v);
  b += text(8, seabedY - 8, `${v} m/s`, { size: 15, fill: COLOURS.current });

  // depth
  b += dimV(WATER_W - 14, TOP, seabedY, `${D} m`, 'l');

  // CP7b hotspots: the water body first (everything else wins over it), the big shapes next, small targets last
  const curLen = 10 + 38 * v;
  const hot: HotBox[] = [{ id: 'water', x1: 0, y1: TOP, x2: WATER_W, y2: seabedY }];
  for (const bd of bands) hot.push({ id: `zone-${bd.z}`, x1: 0, y1: bd.top, x2: WATER_W, y2: bd.bottom });
  hot.push({ id: 'reef', x1: reefX, y1: seabedY - 36, x2: WATER_W - 4, y2: seabedY });
  let lineBox: { x1: number; y1: number; x2: number; y2: number };

  let label: string;
  if (egi && cast) {
    const spm = egiSpm(egi)!;
    const fall = egiFallSeconds(D, spm);
    const drift = fallDriftM(v, D, spm);
    const fx = 250;
    const sb = seabedY;
    const tipX = BOAT_X + 10;
    const tipY = TOP - 34;
    // rod tip on the jetty → slack line to where the egi landed; dashed free fall; jerk, jerk, fall near the bottom
    b += line(tipX - 30, TOP - 14, tipX, tipY, COLOURS.text, 2.5);
    b += `<path d="M${n(tipX)} ${n(tipY)} Q${n((tipX + fx) / 2)} ${n(TOP - 26)} ${n(fx)} ${n(TOP)}" fill="none" stroke="${COLOURS.chartreuse}" stroke-width="1.8"/>`;
    b += line(fx, TOP, fx, sb - 6, COLOURS.leader, 1.8, '6 5');
    const zz: [number, number][] = [
      [fx, sb - 6],
      [fx - 14, sb - 34],
      [fx - 20, sb - 30],
      [fx - 34, sb - 58],
    ];
    b += `<path d="M${zz.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')}" fill="none" stroke="${COLOURS.chartreuse}" stroke-width="2"/>`;
    b += `<path d="M${n(fx - 34)} ${n(sb - 58)} Q${n(fx - 44)} ${n(sb - 40)} ${n(fx - 52)} ${n(sb - 10)}" fill="none" stroke="${COLOURS.chartreuse}" stroke-width="2" stroke-dasharray="4 4"/>`;
    b += miniEgi(fx - 56, sb - 10);
    const fallText = `≈ ${Math.round(fall)} s to the bottom`;
    const fy = TOP + (sb - TOP) * 0.4;
    b += text(fx - 8, fy, fallText, { size: 15, weight: 600, anchor: 'end' });
    b += text(fx - 26, sb - 68, 'jerk, jerk, fall', { size: 15, anchor: 'middle' });
    lineBox = unionBox(
      { x1: tipX, y1: tipY, x2: fx + 6, y2: sb },
      textBox(fx - 8, fy, 15, 'end', fallText),
      textBox(fx - 26, sb - 68, 15, 'middle', 'jerk, jerk, fall'),
    );
    label =
      `${D} m deep, ${cur.label.toLowerCase()} current ${v} m/s, egi cast from a jetty: it sinks about ${Math.round(fall)} s to the bottom ` +
      `(up to ${fmt1(drift)} m down-current if it drifts with the water), then jerk, jerk and let it fall; squid take on the fall (approx.)`;
  } else if (isFloat) {
    const fx = Math.min(WATER_W - 60, BOAT_X + 120);
    const rig = state.rig.kind === 'float' ? state.rig : null;
    const hang = Math.min((rig?.stopperToBaitM ?? 3) * s, seabedY - TOP - 6);
    b += `<path d="M${BOAT_X + 30} ${TOP - 10} Q${n((BOAT_X + fx) / 2)} ${TOP - 4} ${n(fx)} ${TOP - 6}" fill="none" stroke="${COLOURS.chartreuse}" stroke-width="1.8"/>`;
    b += float(fx, TOP);
    b += line(fx, TOP + 20, fx, TOP + hang, COLOURS.leader, 1.5);
    b += `<ellipse cx="${n(fx)}" cy="${n(TOP + hang + 4)}" rx="4" ry="8" fill="${COLOURS.metal}"/>`;
    b += text((BOAT_X + fx) / 2 + 12, TOP - 16, 'drifts back', { size: 15, anchor: 'middle' });
    b += text(fx + 12, TOP + hang / 2 + 8, `bait ${rig?.stopperToBaitM ?? 3} m down`, { size: 15 });
    lineBox = unionBox(
      { x1: BOAT_X + 30, y1: TOP - 30, x2: fx + 10, y2: TOP + hang + 12 },
      textBox(fx + 12, TOP + hang / 2 + 8, 15, 'start', `bait ${rig?.stopperToBaitM ?? 3} m down`),
    );
    label = `${D} m deep, ${cur.label.toLowerCase()} current ${v} m/s, float rig drifting back with the bait ${rig?.stopperToBaitM ?? 3} m below the float`;
  } else if (lean && lean.holds) {
    const th = (lean.deg * Math.PI) / 180;
    b += line(LINE_X, TOP - 10, LINE_X, TOP, COLOURS.chartreuse, 1.8);
    b += line(LINE_X, TOP, rigX, seabedY, COLOURS.chartreuse, 1.8);
    b += egi ? miniEgi(rigX - 2, seabedY - 8) : `<circle cx="${n(rigX)}" cy="${n(seabedY - 5)}" r="5" fill="${COLOURS.lead}" stroke="${COLOURS.metal}" stroke-width="1"/>`;
    // θ arc at the boat
    const r = 26;
    const ax = LINE_X;
    const ay = TOP;
    b += line(ax, ay, ax, ay + r + 8, COLOURS.muted, 1, '2 3');
    // G1: θ coloured by the lean check level (ok chartreuse · warn amber · bad red)
    const lvl = leanLevel(lean, state.rig.kind);
    const thColour = lvl === 'ok' ? COLOURS.chartreuse : lvl === 'warn' ? COLOURS.warn : COLOURS.danger;
    b += `<path d="M${ax} ${ay + r} A${r} ${r} 0 0 0 ${n(ax + r * Math.sin(th))} ${n(ay + r * Math.cos(th))}" fill="none" stroke="${thColour}" stroke-width="1.5"/>`;
    // I4: danger-level text uses the lighter dangerText (≥ 4.5:1 on the water fill); the arc keeps danger
    const thText = lvl === 'bad' ? COLOURS.dangerText : thColour;
    const thLabel = egi ? `Line ${Math.round(lean.deg)}° (aim ≤ 45°)` : `θ ${Math.round(lean.deg)}°`;
    const thPos: [number, number, 'start' | 'end'] = egi ? [WATER_W - 8, 36, 'end'] : [ax - 6, ay + r + 18, 'end'];
    b += text(thPos[0], thPos[1], thLabel, { size: 16, fill: thText, anchor: thPos[2], weight: 600 });
    // line out along the line, offset on the seabed
    const mx = (ax + rigX) / 2;
    const my = (ay + seabedY) / 2;
    const outText = `${fmt1(lean.lineOutM)} m out`;
    // right of the line unless it would run into the depth label, then left of it
    if (mx + 8 + outText.length * 8.5 < WATER_W - 56) b += text(mx + 8, my, outText, { size: 15, weight: 600 });
    else b += text(mx - 8, my + 4, outText, { size: 15, weight: 600, anchor: 'end' });
    if (offset * s > 24) b += dimH(seabedY + 28, ax, rigX, `${fmt1(offset)} m offset`, 9);
    else b += text(ax, seabedY + 20, `${fmt1(offset)} m offset`, { size: 15 });
    lineBox = unionBox(
      { x1: Math.min(LINE_X, rigX) - 6, y1: TOP - 10, x2: Math.max(LINE_X, rigX) + 6, y2: seabedY },
      egi ? null : textBox(ax - 6, ay + r + 18, 16, 'end', thLabel),
    );
    label = egi
      ? `${D} m deep, ${cur.label.toLowerCase()} current ${v} m/s, drifting boat, tip-run line leans ${Math.round(lean.deg)}° (aim 45° or less), ${fmt1(lean.lineOutM)} m out, egi ${fmt1(offset)} m down-current of the boat (approx.)`
      : `${D} m deep, ${cur.label.toLowerCase()} current ${v} m/s, line leans ${Math.round(lean.deg)}°, ${fmt1(lean.lineOutM)} m out, rig ${fmt1(offset)} m down-current of the boat`;
  } else {
    // won't hold: line streams off at ~70°, weight lifted off the bottom
    const th = (70 * Math.PI) / 180;
    const ax = LINE_X;
    const ay = TOP;
    const ex = WATER_W - 90;
    const ey = Math.min(ay + (ex - ax) / Math.tan(th), seabedY - 30);
    b += line(ax, ay, ex, ey, COLOURS.danger, 1.8);
    b += `<circle cx="${n(ex)}" cy="${n(ey + 5)}" r="5" fill="${COLOURS.lead}" stroke="${COLOURS.metal}" stroke-width="1"/>`;
    const nh = egi ? "egi won't get down" : "won't hold bottom";
    b += text((ax + ex) / 2, ey + 28, nh, { size: 16, fill: COLOURS.dangerText, anchor: 'middle', weight: 600 });
    lineBox = unionBox({ x1: ax - 6, y1: ay, x2: ex + 6, y2: ey + 10 }, textBox((ax + ex) / 2, ey + 28, 16, 'middle', nh));
    label = `${D} m deep, ${cur.label.toLowerCase()} current ${v} m/s: the weight won't hold bottom and the line streams off down-current`;
  }

  if (!cast) b += boat(BOAT_X, TOP);
  if (egi && !cast) {
    // drift arrow: the boat goes with the water (no anchor)
    b += line(BOAT_X - 30, TOP + 10, BOAT_X + 6, TOP + 10, COLOURS.current, 1.5, '4 3');
    b += `<path d="M${BOAT_X + 12} ${TOP + 10} L${BOAT_X + 4} ${TOP + 6} L${BOAT_X + 4} ${TOP + 14} Z" fill="${COLOURS.current}"/>`;
  }
  b += zoneLabels(b, bands, state.conditions.species, [
    cast ? { x1: 0, y1: TOP - 50, x2: BOAT_X + 20, y2: TOP } : { x1: BOAT_X - 38, y1: TOP - 26, x2: BOAT_X + 34, y2: TOP + 4 }, // boat / jetty
    { x1: reefX, y1: seabedY - 36, x2: WATER_W, y2: seabedY }, // reef + coral
  ]);
  if (opts.hot) {
    hot.push({ id: 'line', ...lineBox });
    hot.push({
      id: 'current',
      ...unionBox({ x1: 8, y1: TOP + 8, x2: 8 + curLen + 6, y2: seabedY - 22 }, textBox(8, seabedY - 8, 15, 'start', `${v} m/s`)),
    });
    hot.push({ id: 'depth', ...unionBox({ x1: WATER_W - 18, y1: TOP, x2: WATER_W - 10, y2: seabedY }, textBox(WATER_W - 20, (TOP + seabedY) / 2 + 4, 15, 'end', `${D} m`)) });
    hot.push(cast ? { id: 'boat', x1: 0, y1: TOP - 50, x2: BOAT_X + 20, y2: TOP } : { id: 'boat', x1: BOAT_X - 38, y1: TOP - 26, x2: BOAT_X + 34, y2: TOP + 4 });
    b += hotLayer(hot, WATER_W, WATER_H);
  }
  return svgRoot({
    idPrefix,
    w: WATER_W,
    h: WATER_H,
    label: zoneText ? `${label}.${zoneText}` : label,
    defs: grad2(`${p}-water`, COLOURS.water, '#0E2C38'),
    body: b,
  });
}

/** "Kerapu zone", "Tenggiri, Alu-alu zone", "Kerapu +2 zone". */
export function zoneLabel(names: string[]): string {
  return `${names.length > 2 ? `${names[0]} +${names.length - 1}` : names.join(', ')} zone`;
}

/** J1: one label per band. Tries inside the band (top, then bottom, right-aligned), then left-aligned at x = 70, then a
 *  legend in the sky band. Never dropped. Obstacles = every text already drawn + the given shapes. */
function zoneLabels(body: string, bands: { z: Zone; top: number; bottom: number }[], ids: string[], shapes: Box[]): string {
  const taken: Box[] = [...textBoxes(body), ...shapes];
  let out = '';
  for (const band of bands) {
    const str = zoneLabel(zoneNames(ids, band.z));
    const fits = (bx: Box) => bx.x1 >= 0 && bx.x2 <= WATER_W && bx.y1 >= 0 && bx.y2 <= WATER_H && !taken.some((t) => boxesOverlap(t, bx));
    const tries: [number, number, 'start' | 'end'][] = [
      [320, band.top + 18, 'end'],
      [320, band.bottom - 6, 'end'],
      [70, band.top + 18, 'start'],
      [70, band.bottom - 6, 'start'],
    ];
    let pick = tries.find(([x, y, a]) => band.bottom - band.top >= 20 && fits(textBox(x, y, 15, a, str)));
    if (!pick) {
      // sky legend: rows at 16, 34, 52; then any free row down the right / left edge; the last resort overlaps nothing new
      const rows: [number, number, 'start' | 'end'][] = [];
      for (let y = 16; y <= WATER_H - 4; y += 18) rows.push([352, y, 'end']);
      for (let y = TOP + 18; y <= WATER_H - 4; y += 18) rows.push([70, y, 'start']);
      pick = rows.find(([x, y, a]) => fits(textBox(x, y, 15, a, str))) ?? [352, 52, 'end'];
    }
    const [x, y, a] = pick;
    taken.push(textBox(x, y, 15, a, str));
    out += text(x, y, str, { size: 15, weight: 600, fill: COLOURS.chartreuse, anchor: a });
  }
  return out;
}
