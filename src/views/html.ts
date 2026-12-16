// Tiny template + DOM helpers shared by the views.

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape user/data text for HTML text and attribute contexts. */
export function esc(v: unknown): string {
  return String(v).replace(/[&<>"']/g, (c) => ESC[c]!);
}

/** Format a number with at most `dp` decimals (no trailing zeros). */
export function fmt(n: number, dp = 1): string {
  return String(Number(n.toFixed(dp)));
}

/** Id of the focused element ('' if none). Call before replacing markup. */
export function focusedId(): string {
  return document.activeElement instanceof HTMLElement ? document.activeElement.id : '';
}

/** After a re-render: if focus was lost (it sits on body), put it back on the element with that id. */
export function restoreFocusById(id: string): void {
  if (!id) return;
  const a = document.activeElement;
  if (a && a !== document.body && a.id) return; // focus is still somewhere real
  document.getElementById(id)?.focus({ preventScroll: true });
}

const lastHtml = new WeakMap<Element, string>();

/** Set innerHTML only when the markup changed (cheap diffing for live panels). Returns true if it was set. */
export function setHtmlIfChanged(el: Element | null | undefined, html: string): boolean {
  if (!el || lastHtml.get(el) === html) return false;
  el.innerHTML = html;
  lastHtml.set(el, html);
  return true;
}

/** Forget (null) or set the markup cached for an element written some other way. */
export function setHtmlCache(el: Element, html: string | null): void {
  if (html === null) lastHtml.delete(el);
  else lastHtml.set(el, html);
}

let tpl: HTMLTemplateElement | null = null;
function parse(html: string): DocumentFragment {
  tpl ??= document.createElement('template');
  tpl.innerHTML = html;
  return tpl.content;
}

/** P3: a diagram box holds one root <svg>. Keep that element (and its place in the layout) and swap only its children,
 *  copying the root's attributes (aria-label, viewBox, …); the new markup is parsed once in a reusable <template>.
 *  Unchanged markup is skipped. With the box a block (styles.css), the svg is its own layout root. */
export function patchSvgIfChanged(box: Element | null | undefined, html: string): boolean {
  if (!box || lastHtml.get(box) === html) return false;
  const root = box.firstElementChild;
  const next = root?.localName === 'svg' && box.childNodes.length === 1 ? parse(html).firstElementChild : null;
  if (!root || !next || next.localName !== 'svg' || next.nextSibling) {
    box.innerHTML = html;
  } else {
    syncAttrs(root, next);
    keepEqualChildren(root, next); // final step 3: unchanged shapes keep their layout objects
  }
  if (tpl) tpl.innerHTML = '';
  lastHtml.set(box, html);
  return true;
}

/** Like setHtmlIfChanged, but morphs the live nodes in place: same-kind nodes are kept and only changed attributes /
 *  text are written; others are swapped, extras removed. For the rail's rig body (a species tick re-ranks one select):
 *  the rail keeps its nodes, focus and scroll. Static markup only (callers re-apply live form values afterwards). */
export function patchHtmlIfChanged(el: Element | null | undefined, html: string): boolean {
  if (!el || lastHtml.get(el) === html) return false;
  if (!el.firstChild) el.innerHTML = html;
  else {
    morphChildren(el, parse(html));
    if (tpl) tpl.innerHTML = '';
  }
  lastHtml.set(el, html);
  return true;
}

/** Pairwise: an old child equal to the new one (isEqualNode, native) stays; any other is replaced by the new node.
 *  No attribute writes (no second parse of path data), so it is cheaper than a full morph for SVG. */
function keepEqualChildren(pa: Node, pb: Node): void {
  let x = pa.firstChild;
  let y = pb.firstChild;
  while (y) {
    const ny = y.nextSibling;
    if (!x) pa.appendChild(y);
    else {
      const nx = x.nextSibling;
      if (!x.isEqualNode(y)) pa.replaceChild(y, x);
      x = nx;
    }
    y = ny;
  }
  while (x) {
    const nx = x.nextSibling;
    pa.removeChild(x);
    x = nx;
  }
}

function syncAttrs(a: Element, b: Element): void {
  const ba = b.attributes;
  let same = a.attributes.length === ba.length;
  for (let i = 0; i < ba.length; i++) {
    const at = ba[i]!;
    if (a.getAttribute(at.name) !== at.value) {
      a.setAttribute(at.name, at.value);
      same = false;
    }
  }
  if (!same) {
    const aa = a.attributes;
    for (let i = aa.length - 1; i >= 0; i--) if (!b.hasAttribute(aa[i]!.name)) a.removeAttribute(aa[i]!.name);
  }
}

function morphChildren(pa: Node, pb: Node): void {
  let x = pa.firstChild;
  let y = pb.firstChild;
  while (y) {
    const ny = y.nextSibling;
    if (!x) pa.appendChild(y);
    else if (x.nodeType === y.nodeType && x.nodeName === y.nodeName) {
      if (x.nodeType === 1) {
        syncAttrs(x as Element, y as Element);
        morphChildren(x, y);
      } else if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue;
      x = x.nextSibling;
    } else {
      const nx = x.nextSibling;
      pa.replaceChild(y, x);
      x = nx;
    }
    y = ny;
  }
  while (x) {
    const nx = x.nextSibling;
    pa.removeChild(x);
    x = nx;
  }
}

/** Run fn at most once per animation frame; cancel() drops a pending call. */
export function rafScheduler(fn: () => void): { schedule(): void; cancel(): void } {
  let id = 0;
  return {
    schedule() {
      if (id) return;
      id = requestAnimationFrame(() => {
        id = 0;
        fn();
      });
    },
    cancel() {
      if (id) cancelAnimationFrame(id);
      id = 0;
    },
  };
}

declare global {
  interface Window {
    /** DEV only: render count per view (CP4 acceptance: no leaked subscriptions). */
    __brdRenders?: Record<string, number>;
  }
}

/** DEV only: count a view render. */
export function countRender(view: string): void {
  if (!import.meta.env.DEV) return;
  const r = (window.__brdRenders ??= {});
  r[view] = (r[view] ?? 0) + 1;
}
