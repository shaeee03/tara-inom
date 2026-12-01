// Stage: a fixed logical "world" (in px) scaled to fit the viewport, with named camera shots.
// Two layouts: 'wide' (landscape, classroom projector) and 'tall' (phones). Each object has a rect per layout.
import { still } from './dom.js';

export function createStage(host, { worlds, shots, start, clamp = true }) {
  const view = document.createElement('div'); view.className = 'stage-view';
  const world = document.createElement('div'); world.className = 'world';
  view.append(world); host.append(view);
  let mode = null, shot = start, s = 1, objects = new Map(), listeners = new Set();
  const measure = () => {
    const m = innerWidth / innerHeight > 1.05 ? 'wide' : 'tall';
    const [W, H] = worlds[m]; world.style.width = W + 'px'; world.style.height = H + 'px';
    if (m !== mode) { mode = m; view.dataset.mode = m; for (const [node, r] of objects) place(node, r); listeners.forEach(f => f(m)); }
    frame(false);
  };
  const frame = (animate) => {
    const [x, y, w, h] = shots[mode][shot]; const vw = view.clientWidth, vh = view.clientHeight;
    s = Math.min(vw / w, vh / h); let ox = (vw - w * s) / 2 - x * s, oy = (vh - h * s) - y * s; // anchored to the floor: spare height becomes wall
    const [W, H] = worlds[mode]; // never show past the edge of the painted world
    if (clamp && W * s >= vw) ox = Math.min(0, Math.max(vw - W * s, ox)); if (clamp && H * s >= vh) oy = Math.min(0, Math.max(vh - H * s, oy));
    const t = `translate(${ox}px,${oy}px) scale(${s})`;
    if (animate && !still()) { const a = world.animate([{ transform: world.style.transform || t }, { transform: t }], { duration: 1100, easing: 'cubic-bezier(.65,0,.25,1)' }); a.onfinish = () => world.style.transform = t; world.style.transform = t; }
    else world.style.transform = t;
  };
  const place = (node, r) => { const [x, y, w, h] = r[mode] || r.wide; Object.assign(node.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); };
  const ro = new ResizeObserver(measure); ro.observe(view);
  measure();
  return {
    world, view,
    get mode() { return mode; }, get shot() { return shot; },
    scale: () => s,
    add(node, rects) { node.classList.add('obj'); objects.set(node, rects); place(node, rects); world.append(node); return node; },
    move(node, rects) { objects.set(node, rects); place(node, rects); },
    rect(node) { return objects.get(node)?.[mode]; },
    go(name) { if (name === shot) return; shot = name; frame(true); },
    jump(name) { shot = name; frame(false); },
    onMode(f) { listeners.add(f); },
    /** World coordinates (px) of a client point. */
    toWorld(cx, cy) { const r = world.getBoundingClientRect(); return [(cx - r.left) / s, (cy - r.top) / s]; },
    destroy() { ro.disconnect(); view.remove(); objects.clear(); },
  };
}
