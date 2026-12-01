// Asset access. Every image comes from the manifest; asking for an id that is not there is a bug, so it throws.
import { MANIFEST } from '../assets/manifest.js';
import { el } from './dom.js';

export const meta = id => { const a = MANIFEST[id]; if (!a) throw new Error('Unknown asset: ' + id); return a; };
export const aspect = id => meta(id).w / meta(id).h;
/** <div class="art"><img></div> — sprites are never stretched (object-fit: contain). */
export function art(id, alt = '') { const a = meta(id); const d = el('div', { class: 'art', 'data-asset': id }); const i = el('img', { src: a.file, alt, draggable: 'false', decoding: 'async' }); d.append(i); return d; }
/** Rect that keeps the sprite's own proportions: centred on cx, standing on `bottom`, `h` tall (world px). */
export const at = (id, cx, bottom, h) => { const w = h * aspect(id); return [Math.round(cx - w / 2), Math.round(bottom - h), Math.round(w), Math.round(h)]; };
/** Same, both layouts (the site is desktop-first; the tall layout reuses the wide one). */
export const AT = (id, cx, bottom, h) => { const r = at(id, cx, bottom, h); return { wide: r, tall: r }; };
export const img = id => meta(id).file;
