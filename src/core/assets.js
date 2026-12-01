// Asset access and preloading. Every image comes from the manifest; unknown ids throw immediately.
import { MANIFEST } from '../assets/manifest.js';
import { EXTRA } from './extra-proxy.js';
import { el } from './dom.js';

export const meta = id => { const a = MANIFEST[id]; if (!a) throw new Error('Unknown asset: ' + id); return a; };
export const aspect = id => meta(id).w / meta(id).h;

/** <div class="art"><img></div> — sprites are never stretched (object-fit: contain). */
export function art(id, alt = '') {
  const a = meta(id);
  const d = el('div', { class: 'art', 'data-asset': id });
  const i = el('img', { src: a.file, alt, draggable: 'false', decoding: 'async' });
  d.append(i);
  return d;
}

/** Rect that keeps the sprite's own proportions: centred on cx, standing on `bottom`, `h` tall (world px). */
export const at = (id, cx, bottom, h) => {
  const w = h * aspect(id);
  return [Math.round(cx - w / 2), Math.round(bottom - h), Math.round(w), Math.round(h)];
};

/** Same, both layouts. */
export const AT = (id, cx, bottom, h) => {
  const r = at(id, cx, bottom, h);
  return { wide: r, tall: r };
};

export const img = id => meta(id).file;

const warmCache = new Map();
function warmUrl(src) {
  if (!src) return Promise.resolve();
  if (warmCache.has(src)) return warmCache.get(src);
  const p = new Promise(resolve => {
    const im = new Image();
    im.onload = im.onerror = () => resolve();
    im.src = src;
  });
  warmCache.set(src, p);
  return p;
}

/** Preload manifest or extra image ids before mounting heavy scenes. */
export function preload(ids = []) {
  const urls = ids.map(id => MANIFEST[id]?.file || EXTRA[id]?.file || id).filter(Boolean);
  return Promise.all(urls.map(warmUrl));
}
