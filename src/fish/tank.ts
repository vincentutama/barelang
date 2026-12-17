// 2D swim tank (PLAN 4.CP7 7c). CSS keyframes only (transform), no rAF: this module builds the markup and runs the
// pause logic (button, IntersectionObserver < 10 % visible, document.hidden, reduced motion starts paused).
import type { Species } from '../types';
import { displayName } from '../data/species';
import { withArt } from '../data/species-art';
import { cephSvg, fishSvg } from './render';
import type { raySvg } from './render-ray';

/** The ray renderer, passed in by release pages (it lives in the lazy release chunk, CP9e E1). */
export type RayDraw = typeof raySvg;

/** CP9c tank motion per kind: fish (side swim), shark (slower swim + yaw), ray (glide + wing undulation), squid (hover, fin
 *  ripple, a jet now and then), cuttle (hover + skirt ripple). */
export type TankKind = 'fish' | 'shark' | 'ray' | 'squid' | 'cuttle';

export function tankKind(entry: Species): TankKind {
  const sp = withArt(entry);
  if (sp.art) return sp.art.k;
  return sp.kind === 'shark' ? 'shark' : 'fish';
}

/** The tank drawing for any entry: side-view fish / shark, top-view ray, side-view squid / cuttlefish. */
function drawing(entry: Species, label: string, ray?: RayDraw): string {
  const sp = withArt(entry);
  const o = { idPrefix: 'tk', label, seed: sp.id };
  if (sp.fish) return fishSvg(sp.fish, o);
  const a = sp.art!;
  if (a.k !== 'ray') return cephSvg(a, o);
  if (!ray) throw new Error(`tankHtml(${sp.id}): a ray page needs the release chunk's raySvg`);
  return ray(a, o);
}

export function tankHtml(sp: Species, ray?: RayDraw): string {
  const kind = tankKind(sp);
  // rays and cuttlefish sit on the bottom scene, squid in mid water (PLAN-SPECIES step 13); the rest by zone
  const zone = kind === 'ray' || kind === 'cuttle' ? 'bottom' : kind === 'squid' ? 'mid' : sp.zone;
  const scene =
    zone === 'bottom'
      ? '<div class="tk-sand"></div><div class="tk-reef tk-reef-1"></div><div class="tk-reef tk-reef-2"></div>'
      : zone === 'surface'
        ? '<div class="tk-surface"></div>'
        : '';
  const fish = drawing(sp, `${displayName(sp)} ${kind === 'ray' ? 'gliding' : kind === 'squid' || kind === 'cuttle' ? 'hovering' : 'swimming'} (drawing, not to scale)`, ray);
  return `<figure class="tank" id="tank" data-zone="${zone}" data-swim="${sp.group}" data-kind="${kind}">
  <div class="tk-scene" aria-hidden="true"><div class="tk-dots tk-dots-1"></div><div class="tk-dots tk-dots-2"></div>${scene}</div>
  <div class="swimmer"><div class="bob">${fish}</div></div>
  <button type="button" id="tank-play" class="btn vw-btn tank-play" aria-pressed="false">Pause animation</button>
</figure>`;
}

/** Wire the play/pause logic. Returns dispose. */
export function mountTank(tank: HTMLElement): () => void {
  const btn = tank.querySelector<HTMLButtonElement>('#tank-play')!;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let userPaused = reduced; // reduced motion: starts paused (fish centred); Play still works
  let offscreen = false;
  const sync = () => {
    tank.classList.toggle('is-paused', userPaused || offscreen || document.hidden);
    // reduced motion + an explicit Play: lift the global animation kill switch for the tank only
    tank.classList.toggle('is-forced', reduced && !userPaused);
    btn.setAttribute('aria-pressed', String(userPaused));
    btn.textContent = userPaused ? 'Play animation' : 'Pause animation';
  };
  const onClick = () => {
    userPaused = !userPaused;
    sync();
  };
  const onVis = () => sync();
  btn.addEventListener('click', onClick);
  document.addEventListener('visibilitychange', onVis);
  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (!e) return;
        offscreen = e.intersectionRatio < 0.1;
        sync();
      },
      { threshold: [0, 0.1, 0.2] },
    );
    io.observe(tank);
  }
  sync();
  return () => {
    btn.removeEventListener('click', onClick);
    document.removeEventListener('visibilitychange', onVis);
    io?.disconnect();
  };
}
