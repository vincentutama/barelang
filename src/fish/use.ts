// The fish thumbnail markup (PLAN 4.CP7 7a). Kept apart from render.ts so the entry chunk only needs this one-liner;
// the sprite it points at is built by render.ts, which main.ts loads lazily.

/** A thumbnail that points at the sprite symbol `#fish-{id}`. */
export function fishUse(id: string, cls?: string): string {
  return `<svg class="fish-thumb${cls ? ` ${cls}` : ''}" viewBox="0 0 120 60" aria-hidden="true" focusable="false"><use href="#fish-${id}"/></svg>`;
}
