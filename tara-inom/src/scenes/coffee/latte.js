// Guhit sa Tasa — coffee surface fluid canvas + Fraunces/Plus Jakarta Sans gallery print card.
import T from '../../content.js';
import { el, esc, inline, still } from '../../core/dom.js';
import { sfx, pour as pourSound } from '../../core/audio.js';
import { shade } from '../../components/liquid.js';
import { createFluid } from '../../components/fluid.js';
import { wrap } from '../workshop/result.js';
import { addCreation, state } from '../../core/state.js';
import { putThumb, newId } from '../../core/thumbs.js';

export function openLatte({ coffee, name, onDone }) {
  const P = T.p4.latte;
  const lines = P.filter(l => !l.startsWith('[') && !l.startsWith('#'));
  const ov = el('div', { class: 'latte', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Draw on the surface of the coffee' });
  ov.innerHTML = `<div class="latte-in">
    <div class="latte-cup"><canvas width="900" height="900" tabindex="0" aria-label="Coffee surface. Press and hold to pour milk; move while holding to draw. Keyboard: hold Space to pour, arrow keys to move."></canvas><i class="latte-tip" aria-hidden="true"></i></div>
    <div class="latte-text">
      <p class="meta-k k">Guhit sa Tasa · ${esc(name)}</p>
      <h2 class="d">${esc(P[0].replace('# ', ''))}</h2>
      <p class="tg">${inline(lines[0].replace(/\*/g, ''))}</p>
      ${lines.slice(1, 3).map(l => `<p>${inline(l)}</p>`).join('')}
      <p class="src">Press and hold to pour milk. Move while holding to pull it into a pattern.</p>
      <div class="work-act"><button class="btn" data-again>Start again</button><button class="btn solid" data-done>Sign my artwork</button></div>
      <div class="latte-sign" hidden>
        <label>Signed by <input maxlength="32" value="${esc(state.settings.artist || '')}" placeholder="your name"></label>
        <div class="latte-end">${P.slice(P.indexOf('## Your Artwork') + 1).filter(l => !l.startsWith('[')).map(l => `<p>${inline(l)}</p>`).join('')}</div>
        <div class="work-act"><button class="btn solid" data-keep>Preserve a virtual impression</button><button class="btn" data-close>Back to bench</button></div>
        <p class="work-saved" hidden></p>
      </div>
    </div>
  </div>`;
  document.body.append(ov);

  const cv = ov.querySelector('canvas'), c = cv.getContext('2d'), W = 900, R = 400, tip = ov.querySelector('.latte-tip');
  const F = createFluid(128), G = F.N, fc = document.createElement('canvas'); fc.width = fc.height = G;
  const fx = fc.getContext('2d'), img = fx.createImageData(G, G);
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const baseRGB = new Float32Array(G * G * 3);
  {
    const c0 = hex(shade(coffee, 0.34)), c1 = hex(shade(coffee, 0.2)), c2 = hex(shade(coffee, 0.02));
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const r = Math.hypot(x - G / 2 + 0.5, y - G / 2 + 0.5) / (G * 0.47);
      const t = Math.min(1, r), a = t < 0.75 ? t / 0.75 : 1, b = t < 0.75 ? 0 : (t - 0.75) / 0.25;
      for (let k = 0; k < 3; k++) baseRGB[(y * G + x) * 3 + k] = (c0[k] * (1 - a) + c1[k] * a) * (1 - b) + c2[k] * b;
    }
  }
  const MILK = [250, 243, 229], speck = document.createElement('canvas'); speck.width = speck.height = W;
  { const k = speck.getContext('2d'); for (let i = 0; i < 260; i++) { k.fillStyle = `rgba(255,236,200,${Math.random() * 0.06})`; k.beginPath(); k.arc(W / 2 + (Math.random() - 0.5) * R * 1.8, W / 2 + (Math.random() - 0.5) * R * 1.8, Math.random() * 6, 0, 7); k.fill(); } }

  function render() {
    const d = F.density(), px = img.data;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const k = F.IX(x + 1, y + 1), o = (y * G + x) * 4, b = (y * G + x) * 3, v = d[k];
      const tt = Math.min(1, Math.max(0, (v - 0.05) / 0.25)), m = tt * tt * (3 - 2 * tt), edge = m > 0 && m < 1 ? 0.9 : 1;
      for (let j = 0; j < 3; j++) px[o + j] = (baseRGB[b + j] * (1 - m) + MILK[j] * m) * edge;
      px[o + 3] = 255;
    }
    fx.putImageData(img, 0, 0);
    c.save(); c.clearRect(0, 0, W, W); c.beginPath(); c.arc(W / 2, W / 2, R, 0, 7); c.clip();
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(fc, W / 2 - R / 0.94, W / 2 - R / 0.94, 2 * R / 0.94, 2 * R / 0.94);
    c.drawImage(speck, 0, 0); c.restore();
  }
  render();

  let down = false, last = null, vel = [0, 0], pourT = 0, raf = 0, drew = false, live = true;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
  const toU = p => [(p[0] - (W / 2 - R / 0.94)) / (2 * R / 0.94), (p[1] - (W / 2 - R / 0.94)) / (2 * R / 0.94)];
  const loop = () => {
    if (!live) return;
    if (down) { pourT = Math.min(1, pourT + 0.02); const [ux, uy] = toU(last); F.pour(ux, uy, 0.03 + 0.04 * pourT, 0.28, vel[0] * 0.8, vel[1] * 0.8, 0.3 * (1 - pourT * 0.6)); vel = [vel[0] * 0.6, vel[1] * 0.6]; drew = true; }
    if (down || F.moving()) { F.step(still() ? 0.2 : 0.1); render(); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const start = p => { down = true; last = p; pourT = 0; vel = [0, 0]; pourSound(true); };
  const moveTo = p => { if (!down) return; const a = toU(last), b = toU(p); vel = [(b[0] - a[0]) * G * 0.6 + vel[0] * 0.4, (b[1] - a[1]) * G * 0.6 + vel[1] * 0.4]; last = p; };
  const end = () => { down = false; pourSound(false); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); start(pt(e)); });
  cv.addEventListener('pointermove', e => { const p = pt(e); tip.style.left = (p[0] / W * 100) + '%'; tip.style.top = (p[1] / W * 100) + '%'; moveTo(p); });
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.style.touchAction = 'none';

  let kp = [W / 2, W / 2];
  cv.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
    if (e.key === ' ' && !down) { e.preventDefault(); start(kp.slice()); }
    if (k) { e.preventDefault(); kp = [kp[0] + k[0], kp[1] + k[1]]; tip.style.left = (kp[0] / W * 100) + '%'; tip.style.top = (kp[1] / W * 100) + '%'; moveTo(kp.slice()); }
  });
  cv.addEventListener('keyup', e => { if (e.key === ' ') end(); });
  cv.focus();

  const close = im => { end(); live = false; cancelAnimationFrame(raf); ov.remove(); document.removeEventListener('keydown', onEsc); onDone && onDone(im); };
  const onEsc = e => { if (e.key === 'Escape') close(drew ? cv.toDataURL('image/png') : null); };
  document.addEventListener('keydown', onEsc);
  ov.querySelector('[data-again]').onclick = () => { F.reset(); render(); drew = false; sfx('drop'); };
  ov.querySelector('[data-done]').onclick = () => { ov.querySelector('.latte-sign').hidden = false; ov.querySelector('[data-done]').hidden = true; ov.querySelector('.latte-sign input').focus(); sfx('page'); };
  ov.querySelector('[data-close]').onclick = () => close(drew ? cv.toDataURL('image/png') : null);

  ov.querySelector('[data-keep]').onclick = async () => {
    const who = ov.querySelector('.latte-sign input').value || 'Bisita';
    state.settings.artist = who;
    const id = newId('latte');
    addCreation({ id, kind: 'latte', title: 'Guhit sa Tasa', artist: who, materials: [name, 'milk'], coffee, color: shade(coffee, 0.3), date: Date.now() });
    putThumb(id, cv, 420, 'image/png');
    const card = document.createElement('canvas'); card.width = 1200; card.height = 1500;
    const k = card.getContext('2d');
    await document.fonts.ready;
    k.fillStyle = '#FBF6EC'; k.fillRect(0, 0, 1200, 1500);
    k.fillStyle = '#EADCC5'; k.beginPath(); k.arc(600, 560, 470, 0, 7); k.fill();
    k.drawImage(cv, 150, 110, 900, 900);
    k.fillStyle = '#2A211A'; k.fillRect(100, 1110, 1000, 1.5);
    k.font = '600 20px "Plus Jakarta Sans", sans-serif'; k.fillStyle = '#8D492A'; k.fillText('TARA, INOM? · ROOM 04 · GUHIT SA TASA', 100, 1158);
    k.font = 'italic 72px "Fraunces", Georgia, serif'; k.fillStyle = '#2A211A'; k.fillText('Guhit sa Tasa', 100, 1248);
    k.font = '500 28px "Plus Jakarta Sans", sans-serif'; k.fillText('by ' + who, 100, 1298);
    k.font = '25px "Plus Jakarta Sans", sans-serif'; k.fillStyle = '#625345';
    wrap(k, `Milk on ${name}. ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}. An artwork that cannot stay forever.`, 100, 1358, 1000, 34);
    const url = card.toDataURL('image/png');
    const a = document.createElement('a'); a.href = url; a.download = 'guhit-sa-tasa.png'; document.body.append(a); a.click(); a.remove();
    const s = ov.querySelector('.work-saved');
    s.hidden = false; s.innerHTML = `Kept in your journal. If the download didn't start, press and hold (or right-click) the card to save it.<img src="${url}" alt="Your latte art card">`;
    sfx('chime');
  };
}
