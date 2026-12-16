// Share link, WhatsApp/share text, key numbers and the 1080×1920 PNG export (spec §8, PLAN CP5 §4.3).
// Pure helpers first; the DOM/canvas code runs only from click handlers.
import type { AppState, EgiRig, Level } from './types';
import { egiGrams, egiSpm, gradeText, spmText } from './data/egi';
import { egiFallSeconds } from './physics';
import { encodeShare } from './state';
import { CLARITIES, CURRENTS, JIG_RANGES, RIG_LABELS, isJigKind, limitDeg } from './data/rigs';
import { displayName, speciesById } from './data/species';
import { targetsText } from './species-advice';
import { rodById } from './data/rods';
import { reelById } from './data/reels';
import { mainBreakLb } from './data/lines';
import { dragSettingKg } from './physics';
import { leanFor, leanLevel, recommendFor } from './tackle/checks';
import { CLOSEUP_H, CLOSEUP_W, closeupSvg, loadEgiCloseup } from './diagram/closeup';
import { WATER_H, WATER_W, waterviewSvg } from './diagram/waterview';
import { COLOURS, SYSTEM_FONT } from './diagram/shared';
import { egiLabel } from './diagram/egi';

export interface KeyNumbers {
  rigLabel: string;
  lean: string; // '22°' | '—'
  word: string; // 'OK' | 'Leaning' | 'Too much' | "Won't hold" | 'N/A'
  level: Level | 'na'; // colour source (D6); float = 'na'
  limitDeg: number;
  lineOut: string; // '19.4 m' | '—'
  offset: string; // '7.2 m' | '—'
  recommended: string; // '4 oz' | '120 g' | 'None holds' | '—'
  drag: string; // '3.4–4.1 kg'
  note: string; // the note under the designer strip ('' if none)
  /** the four strip / PNG rows (label, value); every rig but the egi: Line out · Offset · Recommended · Drag */
  rows: [string, string][];
  /** the assumptions line of the PNG footer */
  foot: string;
}

const fmt1 = (x: number) => String(Number(x.toFixed(1)));
const FOOT = 'Estimate: straight line, same current at every depth, anchored boat. Check it against real trips.';
const FOOT_EGI = 'Estimate: maker sink rates (Yamashita), straight line, same current at every depth. Approx.: check it on the water.';
const stdRows = (k: Pick<KeyNumbers, 'lineOut' | 'offset' | 'recommended' | 'drag'>): [string, string][] => [
  ['Line out', k.lineOut],
  ['Offset', k.offset],
  ['Recommended', k.recommended],
  ['Drag (approx.)', k.drag],
];
const LEVEL_WORD: Record<Level, string> = { ok: 'OK', warn: 'Leaning', bad: 'Too much' };

/** One source for the designer strip, the share text and the PNG. */
export function keyNumbers(s: AppState): KeyNumbers {
  const { low, high } = dragSettingKg(Math.min(mainBreakLb(s.tackle.main), s.tackle.leader.lb));
  const base = {
    rigLabel: RIG_LABELS[s.rig.kind],
    limitDeg: limitDeg(s.rig.kind),
    drag: `${low.toFixed(1)}–${high.toFixed(1)} kg`,
  };
  if (s.rig.kind === 'float') {
    const k = { lineOut: '—', offset: '—', recommended: '—', drag: base.drag };
    return {
      ...base,
      ...k,
      lean: '—',
      word: 'N/A',
      level: 'na',
      note: `Not applicable: the float holds the bait at ${fmt1(s.rig.stopperToBaitM)} m; let it drift back with the current.`,
      rows: stdRows(k),
      foot: FOOT,
    };
  }
  if (s.rig.kind === 'egi') return egiNumbers(s, s.rig, base);
  const lean = leanFor(s)!;
  const level = leanLevel(lean, s.rig.kind);
  const rec = recommendFor(s);
  let recommended = '—';
  let note = '';
  if (rec) {
    if (rec.value === null) {
      recommended = 'None holds';
      note = 'None holds — thinner braid or wait for slack.';
    } else {
      recommended = `${rec.value} ${rec.unit}`;
      if (isJigKind(s.rig.kind)) {
        const r = JIG_RANGES[s.rig.kind];
        if (rec.value > r.max) note = `Recommended ${rec.value} g is above this rig's usual ${r.min}–${r.max} g.`;
        else if (rec.value < r.min) note = `Recommended ${rec.value} g is below this rig's usual ${r.min}–${r.max} g.`;
      }
    }
  }
  const k = {
    lineOut: lean.holds ? `${fmt1(lean.lineOutM)} m` : '—',
    offset: lean.holds ? `${fmt1(lean.offsetM)} m` : '—',
    recommended,
    drag: base.drag,
  };
  return {
    ...base,
    ...k,
    lean: lean.holds ? `${Math.round(lean.deg)}°` : '—',
    word: lean.holds ? LEVEL_WORD[level] : "Won't hold",
    level,
    note,
    rows: stdRows(k),
    foot: FOOT,
  };
}

/** CP9d step 19: egi / sink / fall time when casting (no lean); lean, line out and the sinker for tip-run. All approx. */
function egiNumbers(s: AppState, r: EgiRig, base: { rigLabel: string; limitDeg: number; drag: string }): KeyNumbers {
  const g = egiGrams(r);
  if (r.method === 'cast') {
    const spm = egiSpm(r)!;
    const fall = `${Math.round(egiFallSeconds(s.conditions.depthM, spm))} s`;
    return {
      ...base,
      lean: '—',
      word: 'N/A',
      level: 'na',
      lineOut: '—',
      offset: '—',
      recommended: '—',
      note: `Casting: the egi free-falls ≈ ${fall} to the bottom (approx.); jerk, jerk, then let it fall.`,
      rows: [
        ['Egi', `${gradeText(r.grade)}${g !== null ? ` · ${g} g` : ''}`],
        ['Sink (approx.)', `${spmText(spm)} s/m`],
        ['Fall (approx.)', fall],
        ['Drag (approx.)', base.drag],
      ],
      foot: FOOT_EGI,
    };
  }
  const lean = leanFor(s)!;
  const level = leanLevel(lean, 'egi');
  const rec = recommendFor(s);
  const recommended = rec?.value == null ? 'None holds' : `${rec.value} g`;
  let note = '';
  if (rec?.value == null) note = 'Nothing up to 60 g holds — thinner braid or wait for slower water.';
  else if (rec.value > r.sinkerG) note = `Clip on a ${rec.value} g TR sinker to keep the line within 45° (approx.).`;
  const lineOut = lean.holds ? `${fmt1(lean.lineOutM)} m` : '—';
  return {
    ...base,
    lean: lean.holds ? `${Math.round(lean.deg)}°` : '—',
    word: lean.holds ? LEVEL_WORD[level] : "Won't hold",
    level,
    lineOut,
    offset: lean.holds ? `${fmt1(lean.offsetM)} m` : '—',
    recommended,
    note,
    rows: [
      ['Line out', lineOut],
      ['Egi + sinker', `${(g ?? 0) + r.sinkerG} g`],
      ['Sinker (model)', recommended],
      ['Drag (approx.)', base.drag],
    ],
    foot: FOOT_EGI,
  };
}

/** '18 m · Moderate (0.6 m/s) · Green water · Kerapu' */
export function conditionsText(s: AppState): string {
  const c = s.conditions;
  const cur = CURRENTS[c.current];
  const species = c.species
    .map((id) => {
      const sp = speciesById(id);
      return sp ? displayName(sp) : id;
    })
    .join(', ');
  return [
    `${c.depthM} m`,
    `${cur.label.replace(/ \(.*\)$/, '')} (${cur.ms} m/s)`,
    `${CLARITIES[c.clarity].label} water`,
    ...(species ? [species] : []),
  ].join(' · ');
}

/** ['Bottom boat rod', 'Mid overhead · 300 m on the spool', 'PE 2 main line', '50 lb fluoro leader, 2 m'] */
export function tackleLines(s: AppState): string[] {
  const t = s.tackle;
  const main = t.main.kind === 'pe' ? `PE ${t.main.rating} main line` : `${t.main.rating} lb mono main line`;
  return [
    rodById(t.rodId)?.name ?? t.rodId,
    `${reelById(t.reelId)?.name ?? t.reelId} · ${t.spoolM} m on the spool`,
    main,
    `${t.leader.lb} lb ${t.leader.material} leader, ${t.leader.lengthM} m`,
  ];
}

/** Page URL without its hash + '#designer?s=<payload>'. */
export function shareUrl(pageUrl: string, s: AppState): string {
  const i = pageUrl.indexOf('#');
  return `${i === -1 ? pageUrl : pageUrl.slice(0, i)}#designer?s=${encodeShare(s)}`;
}

/** Two summary lines + the URL alone on the last line (WhatsApp makes it a link). */
export function shareText(s: AppState, url: string): string {
  const k = keyNumbers(s);
  const cur = CURRENTS[s.conditions.current];
  const targets = targetsText(s.conditions.species);
  const l1 = `Barelang Rig Designer: ${k.rigLabel}, ${s.conditions.depthM} m, ${cur.label.replace(/ \(.*\)$/, '').toLowerCase()} current (${cur.ms} m/s).${targets ? ` Targets: ${targets}.` : ''}`;
  let l2: string;
  if (s.rig.kind === 'egi' && s.rig.method === 'cast')
    l2 = `${egiLabel(s.rig)}: free fall ${k.rows[2]![1]} to the bottom, drag ${k.drag} (approx.).`;
  else if (s.rig.kind === 'egi')
    l2 = `${egiLabel(s.rig)}${s.rig.sinkerG ? ` + ${s.rig.sinkerG} g sinker` : ''}: line lean ${k.lean} (${k.word}, aim ≤ 45°), ${k.lineOut} out, drag ${k.drag} (approx.).`;
  else if (k.level === 'na') l2 = `Line lean: not applicable (float rig), drag ${k.drag} (approx.).`;
  else if (k.lean === '—') l2 = `Line lean: won't hold bottom, recommended ${k.recommended}, drag ${k.drag} (approx.).`;
  else l2 = `Line lean ${k.lean} (${k.word}), ${k.lineOut} out, recommended ${k.recommended}, drag ${k.drag} (approx.).`;
  return `${l1}\n${l2}\n${url}`;
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** 'barelang-rig-paternoster-18m.png' */
export function pngFilename(s: AppState): string {
  return `barelang-rig-${s.rig.kind.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}-${s.conditions.depthM}m.png`;
}

/** Rewrite width/height on the root <svg> tag only (viewBox and inner elements untouched). */
export function sizeSvg(svg: string, w: number, h: number): string {
  return svg.replace(/^<svg\b[^>]*>/, (tag) =>
    tag.replace(/(\s)width="[^"]*"/, `$1width="${w}"`).replace(/(\s)height="[^"]*"/, `$1height="${h}"`),
  );
}

// ---------------------------------------------------------------------------
// PNG export (canvas 1080×1920, system fonts only)
// ---------------------------------------------------------------------------

const PNG_W = 1080;
const PNG_H = 1920;
const LEVEL_COLOUR: Record<Level | 'na', string> = {
  ok: COLOURS.chartreuse,
  warn: COLOURS.warn,
  bad: COLOURS.danger,
  na: COLOURS.muted,
};

function loadSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      // some Safari versions reject decode() for SVG; the load event is enough there
      const d = img.decode?.();
      (d ? d.catch(() => {}) : Promise.resolve()).then(() => resolve(img));
    };
    img.onerror = () => reject(new Error('SVG image failed to load'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

const font = (weight: number, px: number) => `${weight} ${px}px ${SYSTEM_FONT}`;

/** Word-wrap into at most maxLines lines; the last one gets an ellipsis when cut. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const next = cur ? `${cur} ${words[i]}` : words[i]!;
    if (ctx.measureText(next).width <= width || !cur) {
      cur = next;
      continue;
    }
    lines.push(cur);
    cur = words[i]!;
    if (lines.length === maxLines) {
      cur = '';
      let last = lines[maxLines - 1]!;
      while (last && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1);
      lines[maxLines - 1] = `${last.trimEnd()}…`;
      return lines;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function roundedPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, 24);
  else ctx.rect(x, y, w, h);
}

/** Panel fill, the image clipped to the rounded corners, then the border on top. */
function panelWith(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  roundedPath(ctx, x, y, w, h);
  ctx.fillStyle = COLOURS.panel;
  ctx.fill();
  ctx.save();
  roundedPath(ctx, x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
  roundedPath(ctx, x, y, w, h);
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLOURS.border;
  ctx.stroke();
}

/** Render the share image. appAddress e.g. 'localhost:4173/barelang-rig-designer/'. */
export async function exportPng(s: AppState, appAddress: string): Promise<Blob> {
  const k = keyNumbers(s);
  if (s.rig.kind === 'egi') await loadEgiCloseup(); // CP9d: the egi drawing is a lazy chunk
  // diagrams at their target box size so the SVG is rasterised sharp, not scaled up from 360 px
  const cuW = 480;
  const cuH = Math.round((cuW * CLOSEUP_H) / CLOSEUP_W); // 640
  const wvW = 984;
  const wvH = Math.round((wvW * WATER_H) / WATER_W); // 738
  const [cu, wv] = await Promise.all([
    loadSvg(sizeSvg(closeupSvg(s, 'xc'), cuW, cuH)),
    loadSvg(sizeSvg(waterviewSvg(s, 'xw'), wvW, wvH)),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = PNG_W;
  canvas.height = PNG_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  ctx.fillStyle = COLOURS.ground;
  ctx.fillRect(0, 0, PNG_W, PNG_H);
  ctx.textBaseline = 'alphabetic';

  // header
  ctx.fillStyle = COLOURS.accent;
  ctx.font = font(700, 34);
  ctx.fillText('BARELANG RIG DESIGNER', 48, 72);
  ctx.fillStyle = COLOURS.text;
  ctx.font = font(800, 64);
  ctx.fillText(k.rigLabel.toUpperCase(), 48, 140, 984);
  ctx.fillStyle = COLOURS.muted;
  ctx.font = font(400, 34);
  wrap(ctx, conditionsText(s), 984, 2).forEach((l, i) => ctx.fillText(l, 48, 196 + i * 44));

  // close-up panel
  panelWith(ctx, cu, 48, 300, cuW, cuH);

  // numbers column (x 560–1032, y 300–960)
  const nx = 560;
  const nw = 472;
  ctx.fillStyle = LEVEL_COLOUR[k.level];
  ctx.font = font(800, 160);
  ctx.fillText(k.lean, nx, 420, nw);
  ctx.font = font(600, 40);
  ctx.fillText(k.word, nx, 466, nw);
  ctx.fillStyle = COLOURS.muted;
  ctx.font = font(400, 28);
  const naText = s.rig.kind === 'egi' ? 'line lean (casting: free fall)' : 'line lean (float rig)';
  ctx.fillText(k.level === 'na' ? naText : `line lean, limit ${k.limitDeg}°`, nx, 502, nw);
  let y = 552;
  for (const [label, value] of k.rows) {
    ctx.fillStyle = COLOURS.muted;
    ctx.font = font(400, 28);
    ctx.fillText(label, nx, y, nw);
    ctx.fillStyle = COLOURS.text;
    ctx.font = font(600, 44);
    ctx.fillText(value, nx, y + 44, nw);
    y += 76;
  }
  ctx.fillStyle = COLOURS.muted;
  ctx.font = font(400, 26);
  y += 2;
  for (const line of tackleLines(s)) {
    ctx.fillText(line, nx, y, nw); // maxWidth squeezes a long line instead of wrapping
    y += 32;
  }

  // water view panel
  panelWith(ctx, wv, 48, 980, wvW, wvH);

  // footer
  let fy = 1786;
  if (k.note) {
    ctx.fillStyle = COLOURS.warn;
    ctx.font = font(400, 28);
    ctx.fillText(wrap(ctx, k.note, 984, 1)[0] ?? '', 48, fy);
    fy += 40;
  }
  ctx.fillStyle = COLOURS.muted;
  ctx.font = font(400, 26);
  ctx.fillText(k.foot, 48, fy, 984);
  ctx.fillStyle = COLOURS.accent;
  ctx.fillText(appAddress, 48, fy + 40, 984);

  try {
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
    );
  } finally {
    canvas.width = canvas.height = 0; // iOS frees the backing store sooner
  }
}

/** Download via a temporary <a download>; the object URL is revoked later (Safari/Firefox need it alive). */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
