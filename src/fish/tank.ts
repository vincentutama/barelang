// 2D swim tank (PLAN 4.CP7 7c). CSS keyframes only (transform), no rAF: this module builds the markup and runs the
// pause logic (button, IntersectionObserver < 10 % visible, document.hidden, reduced motion starts paused).
import type { Species } from '../types';
import { fishSvg } from './render';

export function tankHtml(sp: Species): string {
  const scene =
    sp.zone === 'bottom'
      ? '<div class="tk-sand"></div><div class="tk-reef tk-reef-1"></div><div class="tk-reef tk-reef-2"></div>'
      : sp.zone === 'surface'
        ? '<div class="tk-surface"></div>'
        : '';
  const fish = fishSvg(sp.fish, { idPrefix: 'tk', label: `${sp.name} swimming (drawing, not to scale)`, seed: sp.id });
  return `<figure class="tank" id="tank" data-zone="${sp.zone}" data-swim="${sp.group}">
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
