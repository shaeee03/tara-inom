// The finished drink tasting card modal & Canvas 2D exporter — Fraunces + Plus Jakarta Sans only (zero monospace).
import { el, esc, inline } from '../../core/dom.js';
import { meta } from '../../core/assets.js';
import { mix } from '../../components/liquid.js';
import { addCreation, state } from '../../core/state.js';
import { sfx } from '../../core/audio.js';

const VNAME = { 'bar-baso': 'Baso', 'bar-tagayan': 'Tagayan', 'bar-coupe': 'Coupe', 'cf-cup': 'Ceramic cup' };
const GNAME = { 'gar-tanglad': 'tanglad stalk', 'gar-pandan': 'pandan knot' };
const today = () => new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
const cache = {};
const load = src => cache[src] || (cache[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));

export function bbox(d) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.style.cssText = 'position:absolute;width:0;height:0';
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d); s.append(p); document.body.append(s);
  const b = p.getBBox(); s.remove();
  return { x: b.x, y: b.y, w: b.width, h: b.height };
}

/** Paints the finished composition (the real vessel sprite + its liquid) onto a canvas. */
export async function paintWork(cv, { vessel, layers, blended, cubes = 0, garnish, bg = '#EFE6D6', plinth = true, texture = '', base = 0.76, scale = 0.5 }) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
  if (plinth) {
    c.fillStyle = '#D9CDB8'; c.fillRect(W * 0.26, H * base, W * 0.48, H * (1 - base));
    c.fillStyle = '#00000012'; c.fillRect(W * 0.26, H * base, W * 0.48, 5);
  }
  const m = meta(vessel), im = await load(m.file);
  const vh = H * scale, vw = vh * m.w / m.h, x = (W - vw) / 2, y = H * base - vh;
  c.fillStyle = 'rgba(40,30,20,.14)'; c.beginPath(); c.ellipse(W / 2, H * base, vw * 0.46, 12, 0, 0, 7); c.fill();
  const total = layers.reduce((a, l) => a + l.amount, 0);

  const tex = (top, b) => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (texture === 'Creamy') { c.fillStyle = '#F6ECD8'; c.globalAlpha = 0.9; c.fillRect(0, top, 100, Math.max(4, b.h * 0.12)); }
    if (texture === 'Foamy') { c.fillStyle = '#FFF8EC'; c.globalAlpha = 0.85; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(b.x + rnd() * b.w, top + rnd() * 6, 0.8 + rnd() * 2.2, 0, 7); c.fill(); } }
    if (texture === 'Grainy') { c.fillStyle = '#00000040'; for (let i = 0; i < 160; i++) c.fillRect(b.x + rnd() * b.w, top + rnd() * (b.y + b.h - top), 0.7, 0.5); }
    c.globalAlpha = 1;
  };
  const drawLiquid = () => {
    if (!layers.length || !m.mask) return;
    const b = bbox(m.mask); c.save(); c.translate(x, y); c.scale(vw / 100, vh / 100); c.clip(new Path2D(m.mask));
    if (m.liquid === 'mouth') { c.fillStyle = mix(layers); c.fillRect(0, 0, 100, 100); tex(b.y, b); c.restore(); return; }
    let yy = b.y + b.h; const lvl = Math.min(1, total / 10); c.globalAlpha = texture === 'Light' ? 0.5 : 0.8;
    if (blended) { const h = lvl * b.h; c.fillStyle = mix(layers); c.fillRect(0, yy - h, 100, h); yy -= h; }
    else layers.forEach(l => { const h = l.amount / 10 * b.h; c.fillStyle = l.color; c.fillRect(0, yy - h, 100, h + 0.4); yy -= h; });
    c.globalAlpha = 0.7; c.fillStyle = '#F4FBFF';
    for (let i = 0; i < Math.min(cubes, 4); i++) c.fillRect(b.x + 10 + (i * 27) % Math.max(10, b.w - 30), Math.max(yy - 3, b.y + 2) + (i % 2) * 8, 15, 12);
    c.globalAlpha = 1; tex(yy, b); c.restore();
  };

  if (im) c.drawImage(im, x, y, vw, vh);
  if (m.liquid !== 'mouth') { c.save(); c.globalCompositeOperation = 'multiply'; drawLiquid(); c.restore(); } else drawLiquid();
  if (garnish) { const g = meta(garnish), gi = await load(g.file); if (gi) { const gh = vh * 0.32, gw = gh * g.w / g.h; c.drawImage(gi, x + vw * 0.66, y - gh * 0.45, gw, gh); } }
}

export function showResult(o) {
  document.querySelector('.work')?.remove();
  const r = o.reading, vName = VNAME[o.vessel] || 'Vessel';
  const ov = el('div', { class: 'work', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Your composition' });
  ov.innerHTML = `<div class="work-in">
    <figure class="work-fig"><canvas width="900" height="1100" aria-label="Your finished composition in a ${esc(vName)}"></canvas></figure>
    <div class="work-label paper-surface">
      <p class="meta-k work-k">${o.apprentice ? (o.title === 'Mangganog' ? 'Recreated · documented contemporary composition' : 'Served at the bar · from Ang Aklat ng Timpla') : 'Bagong Likha · new work'}</p>
      <label class="work-t"><span class="sr">Title of your work</span><input value="${esc(o.title || (o.apprentice ? 'Mangganog' : 'Walang Pamagat'))}" maxlength="48" spellcheck="false"></label>
      <label class="work-a">by <input value="${esc(state.settings.artist || 'Bisita')}" maxlength="32" aria-label="Your name"></label>
      <p class="work-m num-tab">${esc(r.materials.join(', ') || 'Ice')}${o.garnish ? `, ${esc(GNAME[o.garnish])}` : ''}. Served in a ${esc(vName.toLowerCase())}. ${today()}.</p>
      <p class="work-w"><i>${r.words.join(' · ')}</i></p>
      <p class="work-o">${esc(r.obs)}</p>
      ${r.notes.map(n => `<div class="work-n"><b>${esc(n.h)}</b> ${n.p.map(inline).join(' ')}</div>`).join('')}
      <p class="work-tech">Techniques at work: ${r.tech.map(esc).join(', ')}</p>
      <p class="work-small">An illustrative curator's reading of your choices, not a tasting note or a recipe.</p>
      <div class="work-act">
        <button class="btn solid" data-keep>Keep in my journal</button>
        <a class="btn" data-dl download="likha.png" href="#">Download label</a>
        <button class="btn" data-again>Make another</button>
      </div>
      <p class="work-saved" hidden></p>
    </div><button class="x" data-close aria-label="Close">×</button></div>`;
  document.body.append(ov); sfx('chime');
  const cv = ov.querySelector('canvas'); paintWork(cv, o);
  const title = ov.querySelector('.work-t input'), artist = ov.querySelector('.work-a input');
  title.focus({ preventScroll: true });
  const close = () => { ov.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc_);
  ov.querySelector('[data-close]').onclick = close;
  ov.querySelector('[data-again]').onclick = () => { close(); o.onAgain && o.onAgain(); };
  ov.querySelector('[data-keep]').onclick = e => {
    state.settings.artist = artist.value;
    addCreation({ kind: 'drink', title: title.value || 'Walang Pamagat', artist: artist.value, vessel: vName, vesselId: o.vessel, layers: o.layers.map(l => ({ color: l.color, amount: +l.amount.toFixed(3) })), blended: !!o.blended, cubes: o.cubes || 0, materials: r.materials, garnish: o.garnish ? GNAME[o.garnish] : '', words: r.words, obs: r.obs, color: mix(o.layers), date: Date.now() });
    e.target.disabled = true; e.target.textContent = 'Kept in your journal'; sfx('page');
  };
  ov.querySelector('[data-dl]').onclick = async e => {
    e.preventDefault();
    const card = document.createElement('canvas'); card.width = 1200; card.height = 1500;
    await labelCard(card, cv, { title: title.value, artist: artist.value, line: ov.querySelector('.work-m').textContent, words: r.words.join(' · '), obs: r.obs });
    const url = card.toDataURL('image/png');
    const s = ov.querySelector('.work-saved');
    try { const t = document.createElement('a'); t.href = url; t.download = (title.value || 'likha').replace(/\W+/g, '-').toLowerCase() + '.png'; document.body.append(t); t.click(); t.remove(); } catch (_) {}
    s.hidden = false; s.innerHTML = `If the download didn't start, press and hold (or right-click) the card to save it.<img src="${url}" alt="Your label card">`;
  };
}

/** A printable gallery-label card painted in Fraunces + Plus Jakarta Sans. */
export async function labelCard(card, cv, { title, artist, line, words, obs, kicker = 'Tara, Inom? · Room 02 · Pagtitimpla' }) {
  const c = card.getContext('2d'), W = card.width;
  await document.fonts.ready;
  c.fillStyle = '#FCFAF6'; c.fillRect(0, 0, W, card.height);
  c.drawImage(cv, 0, 0, 900, 1100, 260, 40, 680, 831);
  c.fillStyle = '#302720'; c.fillRect(100, 1000, W - 200, 1.5);
  c.font = '600 20px "Plus Jakarta Sans", sans-serif'; c.fillStyle = '#984D32'; c.fillText(kicker.toUpperCase(), 100, 1046);
  c.font = 'italic 72px "Fraunces", Georgia, serif'; c.fillStyle = '#302720'; c.fillText(title || 'Walang Pamagat', 100, 1138);
  c.font = '500 28px "Plus Jakarta Sans", sans-serif'; c.fillText('by ' + (artist || 'Bisita'), 100, 1190);
  c.font = '25px "Plus Jakarta Sans", sans-serif'; c.fillStyle = '#685B4F'; wrap(c, line, 100, 1248, W - 200, 34);
  c.font = 'italic 32px "Fraunces", Georgia, serif'; c.fillStyle = '#984D32'; c.fillText(words, 100, 1362);
  c.font = '22px "Plus Jakarta Sans", sans-serif'; c.fillStyle = '#685B4F'; wrap(c, obs, 100, 1412, W - 200, 30);
}

export function wrap(c, text, x, y, w, lh) {
  let line = '';
  for (const word of String(text).split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (c.measureText(t).width > w && line) { c.fillText(line, x, y); y += lh; line = word; }
    else line = t;
  }
  c.fillText(line, x, y);
  return y;
}
