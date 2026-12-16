// Action view (PLAN 4.X): canvas + controls + the gated rAF loop. Lazy-loaded by viewer.ts the first time the pane shows.
import type { AppState } from '../types';
import { CURRENTS, RIG_LABELS } from '../data/rigs';
import { esc } from '../views/html';
import type { ActionCtx, ActionKind } from './pose';
import { actionKindOf, actionPhases, actionSteps, actionSummary, jigPose, phaseMiddle, viewSpan } from './pose';
import { egiSpm } from '../data/egi';
import { egiFallSeconds } from '../physics';
import type { Vec3 } from './project';
import { fitDistance, makeCamera } from './project';
import { SCENE_X, SCENE_Z, SPAN_MARGIN, bandHeight, drawPhaseBand, drawRig, drawScenery, timelineGroup } from './scene';

declare global {
  interface Window {
    /** DEV only: rolling average draw time of the Action canvas (ms). */
    __brdActionMs?: number;
  }
}

export interface ActionView {
  update(s: AppState): void;
  show(on: boolean): void;
  dispose(): void;
}

const PITCH = (12 * Math.PI) / 180;
const FOV = 0.62;
const YAW0 = -25;
const YAW_MAX = 70;
const SPEEDS = [
  { id: 'half', v: 0.5, label: '½×' },
  { id: '1', v: 1, label: '1×' },
  { id: '2', v: 2, label: '2×' },
] as const;

const ICON = (paths: string) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ICON_PAUSE = ICON('<path d="M8 5v14M16 5v14"/>');
const ICON_PLAY = ICON('<path d="M7 5l12 7-12 7z"/>');
const ICON_STEP = ICON('<path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/>');

export function ctxFor(s: AppState): ActionCtx {
  const r = s.rig;
  return {
    depthM: s.conditions.depthM,
    currentMs: CURRENTS[s.conditions.current]?.ms ?? 0.6,
    stopperToBaitM: r.kind === 'float' ? r.stopperToBaitM : 3,
    hooks: r.kind === 'paternoster' ? r.hooks : 2,
    ...(r.kind === 'egi' && r.method === 'cast' ? { fallS: egiFallSeconds(s.conditions.depthM, egiSpm(r)!) } : {}),
  };
}

const ACTION_LABELS: Record<ActionKind, string> = {
  ...(RIG_LABELS as Record<Exclude<ActionKind, 'egiCast' | 'egiTiprun'>, string>),
  egiCast: 'Egi casting (eging)',
  egiTiprun: 'Egi boat tip-run',
};

export function actionLabel(kind: ActionKind, ctx: ActionCtx): string {
  return `${ACTION_LABELS[kind]} action: ${actionSummary(kind, ctx)}`;
}

function boxHtml(playing: boolean): string {
  const speed = SPEEDS.map(
    (sp) =>
      `<span class="opt"><input type="radio" class="vh" name="action-speed" id="action-speed-${sp.id}" value="${sp.v}"${sp.v === 1 ? ' checked' : ''}><label for="action-speed-${sp.id}">${sp.label}</label></span>`,
  ).join('');
  return `<canvas id="action-canvas" role="img" tabindex="0" aria-label="" aria-describedby="action-steps"></canvas>
<ol id="action-steps" class="vh"></ol>
<div class="act-ctl">
  <button type="button" class="btn act-btn" id="action-play" aria-pressed="${playing}" aria-label="${playing ? 'Pause' : 'Play'}">${playing ? ICON_PAUSE : ICON_PLAY}</button>
  <button type="button" class="btn act-btn" id="action-step" aria-label="Next step" aria-disabled="${playing}">${ICON_STEP}</button>
  <fieldset class="seg act-speed"><legend class="vh">Speed</legend><div class="seg-opts">${speed}</div></fieldset>
</div>`;
}

export function mountAction(box: HTMLElement): ActionView {
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduced = !!mq?.matches;
  let playing = !reduced;
  box.innerHTML = boxHtml(playing);
  const canvas = box.querySelector<HTMLCanvasElement>('#action-canvas')!;
  const steps = box.querySelector<HTMLOListElement>('#action-steps')!;
  const playBtn = box.querySelector<HTMLButtonElement>('#action-play')!;
  const stepBtn = box.querySelector<HTMLButtonElement>('#action-step')!;
  const g = canvas.getContext('2d');

  let state: AppState | null = null;
  let kind: ActionKind | null = null;
  let ctx: ActionCtx = { depthM: 18, currentMs: 0.6, stopperToBaitM: 3, hooks: 2 };
  let ctxKey = '';
  let t = 0;
  let speed = 1;
  let yawDeg = YAW0;
  let cssW = 0;
  let cssH = 0;
  let dist = 10;
  let shown = false;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let avg = 0;
  let layer: HTMLCanvasElement | null = null;
  let layerKey = '';
  let band: HTMLCanvasElement | null = null;
  let bandKey = '';
  let fontsKey = 0;

  const running = () => shown && onScreen && !document.hidden && playing && cssW > 0 && cssH > 0;

  /** Framed height range: the span ± SPAN_MARGIN, plus headroom above the surface for the float body. */
  function frame(): { cy: number; halfH: number } {
    const sp = viewSpan(kind!, ctx);
    const top = sp.toM + (kind === 'float' ? 0.8 : 0);
    return { cy: (sp.fromM + top) / 2, halfH: (top - sp.fromM) / 2 + SPAN_MARGIN };
  }
  /** Where the 3D scene is framed: always clear of the timeline + caption (bottom); on a wide, short canvas (phone
   *  pane) also clear of the rod and reel (left). */
  function viewport(): { x: number; w: number; h: number } {
    const wide = cssW > 1.3 * cssH;
    const x = wide ? Math.min(110, cssW * 0.3) : 0;
    return { x, w: cssW - x, h: Math.max(60, cssH - (cssH < 260 ? 64 : 100)) };
  }
  function fit(): void {
    if (!kind) return;
    const v = viewport();
    dist = fitDistance(SCENE_X + 0.3, frame().halfH, FOV, v.w / Math.max(1, v.h)) + SCENE_Z;
  }

  function draw(): void {
    if (!g || !state || !kind || cssW <= 0 || cssH <= 0) return;
    const t0 = performance.now();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sp = viewSpan(kind, ctx);
    const yaw = (yawDeg * Math.PI) / 180;
    const v = viewport();
    const P0 = makeCamera({ w: v.w, h: v.h, yaw, pitch: PITCH, target: [0, frame().cy, 0], dist, fov: FOV });
    const P = (p: Vec3) => {
      const q = P0(p);
      q[0] += v.x;
      return q;
    };
    const pose = jigPose(kind, t, ctx);
    const phase = actionPhases(kind, ctx)[pose.index]!;
    // K5: ≈ 18 % of the framed span (16 % left it < 56 px at 1280×720 once the timeline took its strip); a short pane
    // (phone) gets up to 35 % so the lure stays ≥ 32 px
    const cam = { P, yaw, span: sp, lureFrac: Math.min(0.35, 0.18 * Math.max(1, 240 / v.h)) };
    const inp = { s: state, pose, phase, ctx, t };
    // the still scenery lives in an offscreen canvas, rebuilt only when the size, the turn or the rig changes; the caption
    // + timeline live in a small band layer at the bottom, rebuilt once per timeline segment
    const key = `${canvas.width}|${canvas.height}|${yawDeg}|${kind}|${ctxKey}|${fontsKey}`;
    if (key !== layerKey) {
      layer ??= document.createElement('canvas');
      layer.width = canvas.width;
      layer.height = canvas.height;
      const lg = layer.getContext('2d');
      if (lg) {
        lg.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawScenery(lg, cssW, cssH, inp, cam);
      }
      layerKey = key;
    }
    const bh = bandHeight(cssH);
    const bpx = Math.min(canvas.height, Math.round(bh * dpr));
    const bKey = `${key}|${timelineGroup(kind, ctx, pose.index)}`;
    if (bKey !== bandKey) {
      band ??= document.createElement('canvas');
      band.width = canvas.width;
      band.height = bpx;
      const bg = band.getContext('2d');
      if (bg) {
        bg.setTransform(dpr, 0, 0, dpr, 0, -(canvas.height - bpx));
        drawPhaseBand(bg, cssW, cssH, inp);
      }
      bandKey = bKey;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(layer!, 0, 0);
    g.drawImage(band!, 0, canvas.height - bpx);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lure = String(Math.round(drawRig(g, cssW, cssH, inp, cam)));
    if (canvas.dataset.lurePx !== lure) canvas.dataset.lurePx = lure;
    const id = `${pose.index}:${phase.id}`;
    if (canvas.dataset.phase !== id) canvas.dataset.phase = id;
    if (import.meta.env.DEV) {
      const ms = performance.now() - t0;
      avg = avg ? avg * 0.9 + ms * 0.1 : ms;
      window.__brdActionMs = avg;
    }
  }

  function tick(now: number): void {
    raf = 0;
    if (!running()) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    t += dt * speed;
    draw();
    raf = requestAnimationFrame(tick);
  }

  /** Start or stop the loop to match the gates (pane shown, on screen, page visible, playing). */
  function gate(): void {
    if (running()) {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function setPlaying(on: boolean): void {
    playing = on;
    playBtn.setAttribute('aria-pressed', String(on));
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
    playBtn.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
    stepBtn.setAttribute('aria-disabled', String(on));
    gate();
    if (!on) draw();
  }

  /** Paused keyframe: the middle of phase i. */
  function toPhase(i: number): void {
    if (!kind) return;
    t = phaseMiddle(kind, ctx, i);
    draw();
  }

  function syncText(): void {
    if (!kind) return;
    const label = actionLabel(kind, ctx);
    if (canvas.getAttribute('aria-label') !== label) {
      canvas.setAttribute('aria-label', label);
      steps.innerHTML = actionSteps(kind, ctx)
        .map((l) => `<li>${esc(l)}</li>`)
        .join('');
    }
  }

  // ---- observers ----
  const ro = new ResizeObserver((entries) => {
    const r = entries[entries.length - 1]!.contentRect;
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    if (w === cssW && h === cssH) return;
    cssW = w;
    cssH = h;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    fit();
    draw();
    gate();
  });
  ro.observe(canvas);
  const io =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver((es) => {
          onScreen = es[es.length - 1]!.isIntersecting;
          gate();
        })
      : null;
  io?.observe(canvas);
  const onVis = () => gate();
  document.addEventListener('visibilitychange', onVis);
  const onMotion = () => {
    reduced = !!mq?.matches;
    if (reduced && playing && kind) {
      setPlaying(false);
      toPhase(jigPose(kind, t, ctx).index);
    }
  };
  mq?.addEventListener('change', onMotion);
  void document.fonts?.ready.then(() => {
    fontsKey++;
    draw();
  });

  // ---- input ----
  const onClick = (e: Event) => {
    const b = e.target instanceof Element ? e.target.closest('button') : null;
    if (b === playBtn) setPlaying(!playing);
    else if (b === stepBtn && !playing && kind) toPhase(jigPose(kind, t, ctx).index + 1);
  };
  const onChange = (e: Event) => {
    const el = e.target;
    if (el instanceof HTMLInputElement && el.name === 'action-speed') speed = Number(el.value) || 1;
  };
  const setYaw = (deg: number) => {
    yawDeg = Math.max(-YAW_MAX, Math.min(YAW_MAX, deg));
    if (!raf) draw();
  };
  let dragX: number | null = null;
  const onDown = (e: PointerEvent) => {
    dragX = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (dragX === null) return;
    setYaw(yawDeg + (e.clientX - dragX) * 0.4);
    dragX = e.clientX;
  };
  const onUp = () => {
    dragX = null;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setYaw(yawDeg - 10);
    else if (e.key === 'ArrowRight') setYaw(yawDeg + 10);
    else if (e.key === 'Home') setYaw(YAW0);
    else return;
    e.preventDefault();
  };
  box.addEventListener('click', onClick);
  box.addEventListener('change', onChange);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('keydown', onKey);

  return {
    update(s: AppState): void {
      state = s;
      const k = actionKindOf(s.rig);
      const c = ctxFor(s);
      const key = `${c.depthM}|${c.currentMs}|${c.stopperToBaitM}|${c.hooks}|${c.fallS ?? ''}`;
      const kindChanged = k !== kind;
      ctx = c;
      if (kindChanged || key !== ctxKey) {
        kind = k;
        ctxKey = key;
        fit();
        syncText();
      }
      if (kindChanged) {
        t = 0;
        if (!playing) t = phaseMiddle(k, ctx, 0);
      }
      if (!raf) draw();
    },
    show(on: boolean): void {
      if (shown === on) return;
      shown = on;
      if (on) draw();
      gate();
    },
    dispose(): void {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      mq?.removeEventListener('change', onMotion);
      box.removeEventListener('click', onClick);
      box.removeEventListener('change', onChange);
    },
  };
}
