// Small scene helpers shared by rooms: place an asset on the stage, and a museum tag that sits beside an object.
import { el } from '../core/dom.js';
import { art } from '../core/assets.js';

export function kit(stage) {
  const put = (id, rects, { grab = false, target = false, label = '', cls = '' } = {}) => {
    const n = el('div', { class: `${grab ? 'grab ' : ''}${target ? 'target ' : ''}${cls}`, 'data-id': id });
    n.append(art(id, label)); if (label) n.setAttribute('aria-label', label);
    if (grab || target) { n.tabIndex = 0; n.setAttribute('role', 'button'); }
    stage.add(n, rects); return n;
  };
  const tag = el('div', { class: 'tag', role: 'note' }); stage.world.append(tag); let t;
  const label = (node, html, side = 'auto', ms = 12000) => {
    const r = stage.rect(node); if (!r) return; const [x, y, w] = r;
    if (side === 'auto') side = x + w + 600 > 3200 ? 'left' : 'right';
    tag.innerHTML = html; tag.className = 'tag on ' + side;
    tag.style.left = (side === 'right' ? x + w + 24 : x - 24) + 'px'; tag.style.top = Math.max(200, y - 10) + 'px';
    tag.style.translate = side === 'right' ? '0 0' : '-100% 0'; clearTimeout(t); if (ms) t = setTimeout(() => tag.classList.remove('on'), ms);
  };
  /** a fixed wall plaque for process notes, so it never covers the tools in use */
  const plaque = (html, at) => { const [x, y] = at[stage.mode]; tag.innerHTML = html; tag.className = 'tag on plaque'; Object.assign(tag.style, { left: x + 'px', top: y + 'px', translate: '0 0' }); clearTimeout(t); };
  const hide = () => tag.classList.remove('on');
  return { put, label, plaque, hide, tag };
}

/** One-line caption in the scene (the room's quiet voice; no character). */
export function caption(stage, rects) {
  const c = el('div', { class: 'cap voice', 'aria-live': 'polite' }); stage.add(c, rects);
  let t; return (head, line = '', ms = 9000) => { c.innerHTML = `<span class="d">${head}</span>${line}`; c.classList.add('on'); clearTimeout(t); if (ms) t = setTimeout(() => c.classList.remove('on'), ms); };
}
