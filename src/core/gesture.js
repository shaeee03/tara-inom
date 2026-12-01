// Gesture engine: drag-and-drop, press-and-hold, circular motion, shaking.
// Broadcasts active drag state on document.body (.is-dragging) so target glows only illuminate during active interaction.
import { still } from './dom.js';

export function draggable(node, opts) {
  let start = null, dragging = false, ox = 0, oy = 0, pid = null, hot = null;
  const scale = () => (opts.stage ? opts.stage.scale() : 1);
  const hit = (x, y) => {
    for (const t of opts.targets()) {
      if (!t.el || (t.accepts && !t.accepts())) continue;
      const r = t.el.getBoundingClientRect(), pad = 32;
      if (x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad) return t;
    }
    return null;
  };
  const setTargets = on => {
    document.body.classList.toggle('is-dragging', on);
    for (const t of opts.targets()) {
      if (!t.el) continue;
      const valid = on && (!t.accepts || t.accepts());
      t.el.classList.toggle('drag-target', valid);
    }
  };
  const down = e => {
    if (e.button > 0 || node.getAttribute('aria-disabled') === 'true') return;
    start = { x: e.clientX, y: e.clientY };
    pid = e.pointerId;
    node.setPointerCapture(pid);
  };
  const move = e => {
    if (!start || e.pointerId !== pid) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!dragging && Math.hypot(dx, dy) > 6) {
      dragging = true;
      node.classList.add('dragging');
      setTargets(true);
      opts.onPick && opts.onPick();
    }
    if (!dragging) return;
    e.preventDefault();
    const s = scale();
    ox = dx / s;
    oy = dy / s;
    node.style.translate = `${ox}px ${oy}px`;
    const t = hit(e.clientX, e.clientY);
    if (t !== hot) {
      hot && hot.el.classList.remove('hot');
      hot = t;
      hot && hot.el.classList.add('hot');
    }
    opts.onMove && opts.onMove(e, t);
  };
  const up = e => {
    if (!start || e.pointerId !== pid) return;
    try { node.releasePointerCapture(pid); } catch (er) {}
    const wasDrag = dragging;
    start = null;
    dragging = false;
    node.classList.remove('dragging');
    setTargets(false);
    hot && hot.el.classList.remove('hot');
    if (!wasDrag) { node.style.translate = ''; opts.onTap && opts.onTap(); return; }
    const t = hit(e.clientX, e.clientY);
    hot = null;
    if (t) t.onDrop(node, { ox, oy });
    else { snapHome(node, ox, oy); opts.onCancel && opts.onCancel(); }
  };
  const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onTap && opts.onTap(true); } };
  node.style.touchAction = 'none';
  if (!node.hasAttribute('tabindex')) node.tabIndex = 0;
  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', up);
  node.addEventListener('pointercancel', up);
  node.addEventListener('keydown', key);
  return () => {
    setTargets(false);
    node.removeEventListener('pointerdown', down);
    node.removeEventListener('pointermove', move);
    node.removeEventListener('pointerup', up);
    node.removeEventListener('pointercancel', up);
    node.removeEventListener('keydown', key);
  };
}

export function snapHome(node, ox = 0, oy = 0) {
  if (still()) { node.style.translate = ''; return; }
  node.animate([{ translate: `${ox}px ${oy}px` }, { translate: '0px 0px' }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  node.style.translate = '';
}

/** Press and hold. onTick(dt seconds) while held; works with pointer and Space/Enter. */
export function holdable(node, { onStart, onTick, onEnd }) {
  let raf = 0, last = 0, held = false;
  const loop = t => { if (!held) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; onTick(dt); raf = requestAnimationFrame(loop); };
  const begin = e => {
    if (held) return;
    if (e.type === 'pointerdown') { if (e.button > 0) return; node.setPointerCapture(e.pointerId); }
    e.preventDefault();
    held = true;
    last = performance.now();
    onStart && onStart();
    raf = requestAnimationFrame(loop);
  };
  const end = () => { if (!held) return; held = false; cancelAnimationFrame(raf); onEnd && onEnd(); };
  const kd = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) begin(e); };
  const ku = e => { if (e.key === ' ' || e.key === 'Enter') end(); };
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', begin);
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', end);
  node.addEventListener('lostpointercapture', end);
  node.addEventListener('keydown', kd);
  node.addEventListener('keyup', ku);
  return () => {
    end();
    node.removeEventListener('pointerdown', begin);
    node.removeEventListener('pointerup', end);
    node.removeEventListener('pointercancel', end);
    node.removeEventListener('lostpointercapture', end);
    node.removeEventListener('keydown', kd);
    node.removeEventListener('keyup', ku);
  };
}

/** Circular motion around a centre (stirring, cranking). */
export function circular(node, { center, onTurn, onStart, onEnd }) {
  let last = null, total = 0, active = false;
  const c = () => { if (center) return center(); const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const down = e => { if (e.button > 0) return; node.setPointerCapture(e.pointerId); active = true; last = null; onStart && onStart(); };
  const move = e => {
    if (!active) return;
    e.preventDefault();
    const [cx, cy] = c();
    const a = Math.atan2(e.clientY - cy, e.clientX - cx);
    if (last !== null) {
      let d = a - last;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      total += Math.abs(d);
      onTurn(d, total);
    }
    last = a;
  };
  const up = () => { if (!active) return; active = false; last = null; onEnd && onEnd(); };
  const key = e => { if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); const d = Math.PI / 2; total += d; onTurn(d, total); } };
  node.style.touchAction = 'none';
  if (!node.hasAttribute('tabindex')) node.tabIndex = 0;
  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', up);
  node.addEventListener('pointercancel', up);
  node.addEventListener('keydown', key);
  return {
    reset: () => { total = 0; },
    dispose: () => {
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', up);
      node.removeEventListener('keydown', key);
    }
  };
}

export function shakeable(node, { stage, onShake, onEnd }) {
  let y0 = null, lastY = 0, dir = 0, count = 0, pid;
  const down = e => { if (e.button > 0) return; pid = e.pointerId; node.setPointerCapture(pid); y0 = e.clientY; lastY = e.clientY; dir = 0; };
  const move = e => {
    if (y0 === null) return;
    e.preventDefault();
    const dy = e.clientY - lastY;
    if (Math.abs(dy) > 4) { const d = Math.sign(dy); if (dir && d !== dir) { count++; onShake(count, (e.clientY - y0) / (stage ? stage.scale() : 1)); } dir = d; lastY = e.clientY; }
    node.style.translate = `0 ${Math.max(-80, Math.min(80, (e.clientY - y0) / (stage ? stage.scale() : 1)))}px`;
  };
  const up = () => { if (y0 === null) return; y0 = null; node.style.translate = ''; onEnd && onEnd(count); count = 0; };
  const key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); count += 2; onShake(count, 0); node.animate([{ translate: '0 -14px' }, { translate: '0 14px' }, { translate: '0 0' }], { duration: 180 }); } };
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', up);
  node.addEventListener('pointercancel', up);
  node.addEventListener('keydown', key);
  return () => {
    node.removeEventListener('pointerdown', down);
    node.removeEventListener('pointermove', move);
    node.removeEventListener('pointerup', up);
    node.removeEventListener('pointercancel', up);
    node.removeEventListener('keydown', key);
  };
}
