// Liquid inside a painted vessel. `behind`: drawn under translucent glass, filling from the bottom of the mask.
// `mouth`: drawn on top, inside the vessel's opening (opaque cups, jars). Masks live in the manifest (0–100 units).
import { meta } from '../core/assets.js';
const NS = 'http://www.w3.org/2000/svg'; let uid = 0;
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
export const mix = layers => { let w = 0; const c = [0, 0, 0]; layers.forEach(l => { const v = hex(l.color); for (let i = 0; i < 3; i++) c[i] += v[i] * l.amount; w += l.amount; }); return w ? '#' + c.map(v => Math.round(v / w).toString(16).padStart(2, '0')).join('') : '#000000'; };
export const shade = (h, t) => '#' + hex(h).map(v => Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t).toString(16).padStart(2, '0')).join('');
function bbox(d) { const n = d.match(/-?\d*\.?\d+/g).map(Number); const xs = [], ys = []; // straight-line + quadratic + arc paths: sample points
  const s = document.createElementNS(NS, 'svg'); s.style.cssText = 'position:absolute;width:0;height:0'; const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); document.body.append(s); const b = p.getBBox(); s.remove(); return b; }

export function liquid(node, assetId, { capacity = 10 } = {}) {
  const a = meta(assetId); if (!a.mask) throw new Error('No liquid mask for ' + assetId);
  const id = 'lq' + (uid++), mode = a.liquid, b = bbox(a.mask);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.classList.add('liquid', mode);
  svg.innerHTML = `<defs><clipPath id="${id}"><path d="${a.mask}"/></clipPath></defs><g clip-path="url(#${id})"><g class="layers"></g><g class="bub"></g><g class="ice"></g></g>`;
  node.append(svg);
  const g = svg.querySelector('.layers'), bub = svg.querySelector('.bub'), ice = svg.querySelector('.ice');
  let layers = [], blended = false, cubes = 0;
  const total = () => layers.reduce((s, l) => s + l.amount, 0);
  function draw() {
    if (mode === 'mouth') { const f = Math.min(1, total() / capacity); if (layers.length && f < .98) { g.innerHTML = `<ellipse cx="${b.x + b.width / 2}" cy="${b.y + b.height * .55}" rx="${b.width / 2 * Math.sqrt(f)}" ry="${b.height / 2 * Math.sqrt(f)}" fill="${mix(layers)}" opacity="${.55 + .45 * f}"/>`; return; }
      g.innerHTML = layers.length ? `<rect x="0" y="0" width="100" height="100" fill="${mix(layers)}"/><ellipse cx="${b.x + b.width * .62}" cy="${b.y + b.height * .38}" rx="${b.width * .16}" ry="${b.height * .14}" fill="#fff" opacity=".22"/>` : ''; return; }
    const H = b.height, bottom = b.y + H; let y = bottom, s = '';
    if (blended && layers.length) { const h = Math.min(1, total() / capacity) * H; y -= h; s = `<rect x="0" y="${y}" width="100" height="${h + .5}" fill="${mix(layers)}" opacity=".9"/>`; }
    else layers.forEach(l => { const h = l.amount / capacity * H; y -= h; s += `<rect x="0" y="${y}" width="100" height="${h + .5}" fill="${l.color}" opacity=".9"/>`; });
    if (layers.length) s += `<rect x="0" y="${y}" width="100" height="1.4" fill="#fff" opacity=".35"/>`;
    g.innerHTML = s;
    ice.innerHTML = [...Array(cubes)].map((_, i) => `<rect x="${b.x + 10 + (i * 27) % Math.max(10, b.width - 30)}" y="${Math.max(b.y + 2, Math.min(bottom - 14, y - 3 + (i % 2) * 8))}" width="15" height="12" rx="2" fill="#f2fbff" opacity=".75" stroke="#fff" stroke-width=".6" transform="rotate(${(i * 23) % 30 - 15} ${b.x + 17 + (i * 27) % Math.max(10, b.width - 30)} ${y})"/>`).join('');
  }
  draw();
  return {
    get layers() { return layers; }, get total() { return total(); }, get full() { return total() >= capacity - .01; }, get blended() { return blended; }, get cubes() { return cubes; }, capacity,
    add(color, amount, key) { const room = capacity - total(); amount = Math.min(amount, room); if (amount <= 0) return 0; const top = layers[layers.length - 1]; if (top && top.key === key && !blended) top.amount += amount; else layers.push({ color, amount, key }); if (blended && layers.length > 1) blended = false; draw(); return amount; },
    setLayers(ls, bl = false) { layers = ls.map(l => ({ ...l })); blended = bl; draw(); },
    color: () => mix(layers), blend() { if (layers.length) { blended = true; draw(); } },
    cube() { cubes = Math.min(5, cubes + 1); draw(); }, setCubes(n) { cubes = n; draw(); },
    bubbles(n) { bub.innerHTML = n ? [...Array(n)].map((_, i) => `<circle cx="${b.x + 8 + (i * 31) % (b.width - 16)}" cy="${b.y + b.height - 4}" r="${1 + i % 3}" fill="#fff" opacity=".7" style="animation:lq-rise ${1 + (i % 5) * .3}s ${i * .13}s infinite"/>`).join('') : ''; },
    clear() { layers = []; blended = false; cubes = 0; bub.innerHTML = ''; draw(); },
    remove() { svg.remove(); },
  };
}
