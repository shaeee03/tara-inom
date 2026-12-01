// Ano ang Lasa ng Alaala Mo? — the Memory Studio. A live collage: every choice changes the picture immediately.
// Left: the canvas (drag materials into the vessel, place marks anywhere, move the sun). Right: the five steps as one column.
import T from '../../content.js';
import { el, esc, inline, still } from '../../core/dom.js';
import { art, meta } from '../../core/assets.js';
import { paintWork, labelCard, wrap } from '../workshop/result.js';
import { addCreation, state, save } from '../../core/state.js';
import { putThumb, newId } from '../../core/thumbs.js';
import { sfx } from '../../core/audio.js';
import { mix, shade } from '../../components/liquid.js';

const INSP = { 'Sa Probinsya': '#DDE3C9', 'Tag-ulan': '#CDD3D6', 'Pasko': '#EBD6C8', 'Kusina ni Lola': '#EBDCC4', 'Pagkatapos ng Klase': '#E9E2C7', 'Sariling Alaala': '#EAE5DB' };
const COLOR = { 'Warm amber': '#C9822F', 'Deep brown': '#4A2A16', 'Soft cream': '#EFE2C6', 'Golden yellow': '#E2B13C', 'Muted green': '#7E8F5E', 'Earthy red': '#9C4A2E' };
const ATMOS = { Quiet: ['#ffffff', .0], Nostalgic: ['#C89B5B', .16], Playful: ['#F2C14E', .1], Intimate: ['#2A1B12', .22], Celebratory: ['#CF4429', .08], Melancholic: ['#5C6C86', .2], Familiar: ['#D9A066', .1] };
const MATS = [ // painted objects reused from the bar; real photos replace them via the manifest
  ['cf-jar-barako', 'Kape', '#3A2317'], ['bar-cream', 'Coconut cream', '#FAF3E4'], ['bar-mango', 'Mango', '#F2B33D'], ['bar-calamansi', 'Calamansi', '#C9D24E'],
  ['bar-panutsa', 'Panutsa', '#8A4F22'], ['bar-pandan', 'Pandan', '#5E9A4E'], ['bar-luya', 'Luya', '#D9B57E'], ['bar-tanglad', 'Tanglad', '#C3CF8C'], ['wk-tablea', 'Tablea', '#5B3A2B'], ['wk-milk', 'Gatas', '#F4EEE2'],
];
const VESSELS = [['bar-baso', 'Baso'], ['bar-coupe', 'Coupe'], ['bar-tagayan', 'Tagayan'], ['cf-cup', 'Ceramic cup']];
// marks for the collage: simple drawn glyphs (0–100 box)
const MARKS = {
  ulan: ['Rain', 'M50 6C40 30 26 46 26 62a24 24 0 0 0 48 0C74 46 60 30 50 6z'],
  dahon: ['Leaf', 'M10 90C10 40 40 10 92 8 90 60 60 90 10 90zM10 90 70 30'],
  bituin: ['Star', 'M50 4l12 32h34L68 56l10 36-28-22-28 22 10-36L4 36h34z'],
  usok: ['Steam', 'M40 96c-14-14 14-24 0-40s14-26 0-48M64 96c-14-14 14-24 0-40s14-26 0-48'],
  araw: ['Sun', 'M50 30a20 20 0 1 1 0 40 20 20 0 0 1 0-40zM50 4v14M50 82v14M4 50h14M82 50h14M18 18l10 10M72 72l10 10M18 82l10-10M72 28l10-10'],
  palay: ['Rice stalk', 'M50 98V20M50 30c-12-4-16-14-16-22 10 2 16 10 16 22zM50 48c12-4 16-14 16-22-10 2-16 10-16 22zM50 64c-12-4-16-14-16-22 10 2 16 10 16 22z'],
  alon: ['Wave', 'M4 60c12-16 24-16 36 0s24 16 36 0 20-12 20-12M4 80c12-16 24-16 36 0s24 16 36 0 20-12 20-12'],
  parol: ['Parol', 'M50 10l10 24 26 2-20 16 8 26-24-14-24 14 8-26-20-16 26-2zM40 80l-8 16M60 80l8 16M50 82v16'],
  ulap: ['Cloud', 'M24 74a16 16 0 0 1 2-32 22 22 0 0 1 42-6 16 16 0 0 1 10 38z'],
  bulaklak: ['Sampaguita', 'M50 50m-8 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0M50 42c-6-18 6-30 0-36-6 6 6 18 0 36M58 50c18-6 30 6 36 0-6-6-18 6-36 0M50 58c6 18-6 30 0 36 6-6-6-18 0-36M42 50c-18 6-30-6-36 0 6 6 18-6 36 0'],
};
const FILLED = new Set(['ulan', 'dahon', 'bituin', 'parol', 'ulap']);

export function mountStudio(box) {
  const S = T.p4.studio; const sec = steps(S);
  const M = { insp: '', text: '', color: '', other: '#B07A9A', senses: new Set(), texture: '', atmos: '', layers: [], marks: [], vessel: 'bar-baso', sun: .28, title: '', ded: '', stmt: '', artist: state.settings.artist || '' };
  const ov = el('div', { class: 'studio', role: 'region', 'aria-label': 'The Memory Studio' });
  const head = S[0].replace('# ', ''), sub = S[1].replace(/\*/g, '');
  ov.innerHTML = `<div class="st-canvas"><canvas width="900" height="1100" aria-label="Your composition. Drag materials into the vessel, marks anywhere, and the sun along the sky."></canvas>
      <p class="st-under"><button class="linkish" data-undo>Undo</button> · <button class="linkish" data-clear-marks>Clear marks</button> · <span>Drag a mark off the picture to remove it.</span></p></div>
    <div class="st-col">
      <header><p class="meta-k">Room 04 · Mula sa Alaala</p><h2 class="d">${esc(head)}</h2><p class="tg">${esc(sub)}</p>${S.slice(2, 6).filter(l => l !== '---').map(l => `<p>${inline(l)}</p>`).join('')}</header>
      <section><h3><span>I</span> ${esc(sec.I.h)}</h3>${sec.I.p.map(l => `<p>${inline(l)}</p>`).join('')}
        <ul class="words one" data-k="insp">${Object.keys(INSP).map(k => `<li><button aria-pressed="false" data-v="${esc(k)}"><b>${esc(k)}</b><small>${esc(sec.I.opts[k] || '')}</small></button></li>`).join('')}</ul>
        <label class="field"><span>Tell us about your memory.</span><textarea rows="3" data-f="text" maxlength="400"></textarea></label></section>
      <section><h3><span>II</span> ${esc(sec.II.h)}</h3>${sec.II.p.map(l => `<p>${inline(l)}</p>`).join('')}
        <h4>Color</h4><ul class="words swatches one" data-k="color">${Object.entries(COLOR).map(([k, c]) => `<li><button aria-pressed="false" data-v="${k}"><i style="background:${c}"></i>${k}</button></li>`).join('')}<li><button aria-pressed="false" data-v="Something else"><i class="other"></i>Something else <input type="color" value="#B07A9A" aria-label="Choose your own colour"></button></li></ul>
        <h4>Sensory character</h4><ul class="words inline multi" data-k="senses">${['Sweet', 'Bright', 'Rich', 'Delicate', 'Bitter', 'Refreshing', 'Contrasting', 'Comforting'].map(k => `<li><button aria-pressed="false" data-v="${k}">${k}</button></li>`).join('')}</ul>
        <h4>Texture</h4><ul class="words inline one" data-k="texture">${['Smooth', 'Creamy', 'Light', 'Layered', 'Grainy', 'Foamy'].map(k => `<li><button aria-pressed="false" data-v="${k}">${k}</button></li>`).join('')}</ul>
        <h4>Atmosphere</h4><ul class="words inline one" data-k="atmos">${Object.keys(ATMOS).map(k => `<li><button aria-pressed="false" data-v="${k}">${k}</button></li>`).join('')}</ul>
        <p class="src">Atmosphere changes the light. Drag the sun across the sky in the picture to move it.</p></section>
      <section><h3><span>III</span> ${esc(sec.III.h)}</h3>${sec.III.p.slice(0, 3).map(l => `<p>${inline(l)}</p>`).join('')}
        <div class="tray mats">${MATS.map(([id, n]) => `<button class="tray-obj" data-mat="${id}" aria-label="Add ${esc(n)} to the vessel">${art(id).outerHTML}<span>${esc(n)}</span></button>`).join('')}</div>
        <p class="src">Drag into the vessel, or tap to pour it in. Each one becomes a layer.</p>
        <h4>Marks of the memory</h4><div class="tray marks">${Object.entries(MARKS).map(([k, [n, d]]) => `<button class="tray-obj mark" data-mark="${k}" aria-label="Place a ${esc(n)} mark"><svg viewBox="0 0 100 100"><path d="${d}"/></svg><span>${esc(n)}</span></button>`).join('')}</div></section>
      <section><h3><span>IV</span> ${esc(sec.IV.h)}</h3>${sec.IV.p.map(l => `<p>${inline(l)}</p>`).join('')}
        <div class="tray vessels">${VESSELS.map(([id, n]) => `<button class="tray-obj" data-vessel="${id}" aria-pressed="${id === M.vessel}">${art(id).outerHTML}<span>${esc(n)}</span></button>`).join('')}</div></section>
      <section><h3><span>V</span> ${esc(sec.V.h)}</h3><p>${inline(sec.V.p[0])}</p>
        <label class="field"><span>What would you like it to be called?</span><input data-f="title" maxlength="48" placeholder="Title of the artwork"></label>
        <label class="field"><span>Who or what inspired it?</span><input data-f="ded" maxlength="80" placeholder="Dedication"></label>
        <label class="field"><span>What were you hoping to express through your choices?</span><textarea rows="3" data-f="stmt" maxlength="400" placeholder="Artist's statement"></textarea></label>
        <label class="field"><span>Your name</span><input data-f="artist" maxlength="32" value="${esc(M.artist)}"></label>
        <div class="work-act"><button class="btn solid" data-sign>Lagdaan ang iyong likha</button></div></section>
      <section class="st-final" hidden></section>
    </div>`;
  box.append(ov);
  const cv = ov.querySelector('canvas'), c = cv.getContext('2d'), W = 900, H = 1100;
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  let hist = []; // undo order
  // ---------- painting ----------
  let pending = false;
  const render = () => { if (pending) return; pending = true; requestAnimationFrame(async () => { pending = false; await draw(c); }); };
  async function draw(c) {
    const sky = INSP[M.insp] || '#F1E6D2', col = M.color === 'Something else' ? M.other : COLOR[M.color];
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    if (col) { const g = c.createLinearGradient(0, 0, 0, H * .78); g.addColorStop(0, shade(col, .55) + '00'); g.addColorStop(1, shade(col, .55)); c.fillStyle = g; c.fillRect(0, 0, W, H * .78); }
    // sun + light
    const sx = 90 + M.sun * (W - 180), sy = 210 - Math.sin(M.sun * Math.PI) * 120; const [tint, a] = ATMOS[M.atmos] || ['#fff', 0];
    const lg = c.createRadialGradient(sx, sy, 10, sx, sy, 760); lg.addColorStop(0, 'rgba(255,248,226,.75)'); lg.addColorStop(1, 'rgba(255,248,226,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, H);
    c.fillStyle = M.atmos === 'Melancholic' ? '#EEF1F4' : '#FFF4D6'; c.beginPath(); c.arc(sx, sy, 34, 0, 7); c.fill(); c.strokeStyle = '#1C1B1822'; c.lineWidth = 2; c.stroke();
    // table
    c.fillStyle = mix([{ color: shade(sky, -.12), amount: 1 }, { color: '#C9A57A', amount: 1 }]); c.fillRect(0, H * .78, W, H * .22); c.fillStyle = '#0000000c'; c.fillRect(0, H * .78, W, 4);
    // shadow away from the sun
    const dx = (W / 2 - sx) * .5; c.fillStyle = 'rgba(28,27,24,.16)'; c.beginPath(); c.ellipse(W / 2 + dx, H * .78 + 8, 170, 22, 0, 0, 7); c.fill();
    // vessel + liquid (shared painter)
    const layers = M.layers.length ? M.layers : []; off.getContext('2d').clearRect(0, 0, W, H);
    await paintWork(off, { vessel: M.vessel, layers: layers.map(l => ({ ...l, amount: Math.min(2.4, 9.5 / layers.length) })), blended: M.texture !== 'Layered' && layers.length > 0 && M.texture !== '', bg: null, plinth: false, texture: M.texture, base: .78 });
    c.drawImage(off, 0, 0);
    // marks
    M.marks.forEach(m => mark(c, m));
    // atmosphere wash
    if (a) { c.save(); c.globalAlpha = a; c.globalCompositeOperation = M.atmos === 'Intimate' || M.atmos === 'Melancholic' ? 'multiply' : 'soft-light'; c.fillStyle = tint; c.fillRect(0, 0, W, H); c.restore(); }
    if (M.atmos === 'Intimate') { const v = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 760); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,12,8,.45)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
    if (M.atmos === 'Celebratory') { let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; ['#CF4429', '#E2B13C', '#25336B', '#2D5A44'].forEach(cc => { c.fillStyle = cc; for (let i = 0; i < 14; i++) c.fillRect(r() * W, r() * H * .6, 8, 14); }); }
  }
  function mark(c, m) { const [, d] = MARKS[m.k]; c.save(); c.translate(m.x, m.y); c.rotate(m.r || 0); c.scale(m.s / 100, m.s / 100); c.translate(-50, -50); const p = new Path2D(d); const ink = M.color ? shade(M.color === 'Something else' ? M.other : COLOR[M.color], -.35) : '#1C1B18';
    if (FILLED.has(m.k)) { c.fillStyle = ink; c.globalAlpha = .85; c.fill(p); } else { c.strokeStyle = ink; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = .85; c.stroke(p); } c.restore(); }
  render();
  // ---------- choices (words) ----------
  ov.querySelectorAll('.words').forEach(ul => ul.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || e.target.tagName === 'INPUT') { if (e.target.tagName === 'INPUT') { M.color = 'Something else'; ul.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); } return; }
    const k = ul.dataset.k, v = b.dataset.v;
    if (ul.classList.contains('multi')) { const on = !M.senses.has(v); on ? M.senses.add(v) : M.senses.delete(v); b.setAttribute('aria-pressed', on); }
    else { const on = M[k] !== v; M[k] = on ? v : ''; ul.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', on && x === b)); }
    sfx('drop'); render();
  }));
  ov.querySelector('input[type=color]').addEventListener('input', e => { M.other = e.target.value; M.color = 'Something else'; ov.querySelectorAll('[data-k=color] button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === 'Something else')); render(); });
  ov.querySelectorAll('[data-f]').forEach(f => f.addEventListener('input', () => { M[f.dataset.f] = f.value; }));
  // ---------- dragging things onto the canvas ----------
  const toCanvas = (x, y) => { const r = cv.getBoundingClientRect(); return [(x - r.left) * W / r.width, (y - r.top) * H / r.height, x >= r.left && x <= r.right && y >= r.top && y <= r.bottom]; };
  function addMat(id) { const m = MATS.find(x => x[0] === id); if (M.layers.length >= 8) return; M.layers.push({ key: id, color: m[2], name: m[1], amount: 1 }); hist.push('L'); sfx('plop'); render(); pulse(); }
  const pulse = () => { if (!still()) cv.animate([{ scale: '1' }, { scale: '1.008' }, { scale: '1' }], { duration: 260 }); };
  function addMark(k, x = W * (.2 + Math.random() * .6), y = H * (.15 + Math.random() * .4)) { M.marks.push({ k, x, y, s: 90 + Math.random() * 40, r: (Math.random() - .5) * .5 }); hist.push('M'); sfx('page'); render(); }
  ov.querySelectorAll('.tray-obj').forEach(b => {
    let ghost = null, start = null, moved = false;
    b.addEventListener('pointerdown', e => { if (b.dataset.vessel) return; start = [e.clientX, e.clientY]; moved = false; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', e => { if (!start) return; if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) { moved = true; ghost = b.cloneNode(true); ghost.className = 'tray-ghost'; document.body.append(ghost); }
      if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; cv.classList.toggle('hot', toCanvas(e.clientX, e.clientY)[2]); } });
    b.addEventListener('pointerup', e => { if (!start) return; start = null; cv.classList.remove('hot'); if (ghost) { ghost.remove(); ghost = null; const [x, y, inside] = toCanvas(e.clientX, e.clientY); if (inside) { b.dataset.mat ? addMat(b.dataset.mat) : addMark(b.dataset.mark, x, y); } } });
    b.addEventListener('click', () => { if (moved) return; if (b.dataset.mat) addMat(b.dataset.mat); else if (b.dataset.mark) addMark(b.dataset.mark); else if (b.dataset.vessel) { M.vessel = b.dataset.vessel; ov.querySelectorAll('[data-vessel]').forEach(x => x.setAttribute('aria-pressed', x === b)); sfx('cup'); render(); } });
    b.style.touchAction = 'none';
  });
  // move the sun / marks directly on the canvas
  let grab = null;
  cv.addEventListener('pointerdown', e => { const [x, y] = toCanvas(e.clientX, e.clientY); const sx = 90 + M.sun * (W - 180), sy = 210 - Math.sin(M.sun * Math.PI) * 120;
    if (Math.hypot(x - sx, y - sy) < 70) grab = { sun: true }; else { const m = [...M.marks].reverse().find(m => Math.hypot(m.x - x, m.y - y) < m.s * .5); if (m) grab = { m, dx: m.x - x, dy: m.y - y }; }
    if (grab) { cv.setPointerCapture(e.pointerId); cv.classList.add('grabbing'); } });
  cv.addEventListener('pointermove', e => { const [x, y] = toCanvas(e.clientX, e.clientY); if (!grab) { const sx = 90 + M.sun * (W - 180), sy = 210 - Math.sin(M.sun * Math.PI) * 120; cv.style.cursor = Math.hypot(x - sx, y - sy) < 70 || M.marks.some(m => Math.hypot(m.x - x, m.y - y) < m.s * .5) ? 'grab' : ''; return; }
    if (grab.sun) M.sun = Math.max(0, Math.min(1, (x - 90) / (W - 180))); else { grab.m.x = x + grab.dx; grab.m.y = y + grab.dy; } render(); });
  const drop = e => { if (!grab) return; const [, , inside] = toCanvas(e.clientX, e.clientY); if (grab.m && !inside) { M.marks.splice(M.marks.indexOf(grab.m), 1); sfx('drop'); render(); } grab = null; cv.classList.remove('grabbing'); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.style.touchAction = 'none';
  cv.tabIndex = 0; cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); M.sun = Math.max(0, Math.min(1, M.sun + (e.key === 'ArrowRight' ? .05 : -.05))); render(); } });
  ov.querySelector('[data-undo]').onclick = () => { const h = hist.pop(); if (h === 'M') M.marks.pop(); else M.layers.pop(); sfx('drop'); render(); }; // the last thing added, material or mark
  ov.querySelector('[data-clear-marks]').onclick = () => { M.marks = []; hist = hist.filter(h => h !== 'M'); render(); };
  // ---------- finishing: the label ----------
  ov.querySelector('[data-sign]').onclick = () => {
    if (!M.layers.length) { ov.querySelector('.tray.mats').scrollIntoView({ behavior: 'smooth', block: 'center' }); ov.querySelector('.tray.mats').animate?.([{ outline: '3px solid #CF4429' }, { outline: '3px solid transparent' }], { duration: 1200 }); return; }
    const fin = ov.querySelector('.st-final'); const mats = M.layers.map(l => l.name); const insp = M.insp === 'Sariling Alaala' || !M.insp ? (M.text || 'A memory of my own') : M.insp + (M.text ? ` — ${M.text}` : '');
    const after = S.slice(S.indexOf('Collection: Mga Alaala Natin') + 2).filter(l => !l.startsWith('[') && l !== '---');
    const disclaimer = after.pop();
    fin.hidden = false; fin.innerHTML = `<div class="work-label"><p class="meta-k work-k">${esc(S[96].replace('## ', ''))}</p><h2 class="d"><i>${esc(M.title || 'Walang Pamagat')}</i></h2><p class="work-a">by ${esc(M.artist || 'Bisita')}</p>
      <dl><dt>Medium</dt><dd>Virtual sensory composition</dd><dt>Materials</dt><dd>${esc([...new Set(mats)].join(', '))}</dd><dt>Inspiration</dt><dd>${esc(insp)}</dd>${M.ded ? `<dt>Dedication</dt><dd>${esc(M.ded)}</dd>` : ''}${M.stmt ? `<dt>Statement</dt><dd>${esc(M.stmt)}</dd>` : ''}<dt>Character</dt><dd>${esc([M.color, ...M.senses, M.texture, M.atmos].filter(Boolean).join(', ') || 'Left open')}</dd><dt>Collection</dt><dd>Mga Alaala Natin</dd></dl>
      ${after.map(l => `<p>${inline(l)}</p>`).join('')}<p class="src">${esc(disclaimer || '')}</p>
      <div class="work-act"><button class="btn solid" data-save>Save my artwork to the journal</button><button class="btn" data-dl>Download the card</button><button class="btn" data-again>Create another memory</button><a class="btn" href="#table">Continue to the shared table</a></div><p class="work-saved" hidden></p></div>`;
    fin.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }); sfx('chime');
    fin.querySelector('[data-save]').onclick = e => { state.settings.artist = M.artist; const id = newId('memory'); addCreation({ id, kind: 'memory', title: M.title || 'Walang Pamagat', artist: M.artist, materials: mats, color: mix(M.layers), inspiration: insp, statement: M.stmt || '', dedication: M.ded || '', vesselId: M.vessel, date: Date.now() }); putThumb(id, cv, 560); state.memories = state.memories || []; if (M.text) state.memories.push({ text: M.text, date: Date.now() }); save(); e.target.disabled = true; e.target.textContent = 'Saved in your journal'; };
    fin.querySelector('[data-dl]').onclick = async () => { const card = document.createElement('canvas'); card.width = 1200; card.height = 1500; await labelCard(card, cv, { title: M.title || 'Walang Pamagat', artist: M.artist || 'Bisita', line: `Virtual sensory composition. ${[...new Set(mats)].join(', ')}. Inspired by ${insp}.`, words: [M.atmos, M.texture].filter(Boolean).join(' · ') || 'Mga Alaala Natin', obs: M.stmt || (M.ded ? 'For ' + M.ded : ''), kicker: 'Tara, Inom? · Room 04 · Mga Alaala Natin' });
      const url = card.toDataURL('image/png'); const a = document.createElement('a'); a.href = url; a.download = (M.title || 'alaala').replace(/\W+/g, '-').toLowerCase() + '.png'; document.body.append(a); a.click(); a.remove();
      const s = fin.querySelector('.work-saved'); s.hidden = false; s.innerHTML = `If the download didn't start, press and hold (or right-click) the card to save it.<img src="${url}" alt="Your memory card">`; };
    fin.querySelector('[data-again]').onclick = () => { ov.remove(); mountStudio(box); scrollTo(0, 0); };
    
  };
  return () => ov.remove();
}

function steps(S) { // pull headings, prose and option blurbs for each step from the content file
  const out = {}; let cur = null; const ids = ['I', 'II', 'III', 'IV', 'V'];
  S.forEach((l, i) => { const m = l.match(/^## Step ([IV]+) — (.+)/); if (m) { cur = m[1]; out[cur] = { h: m[2], p: [], opts: {} }; return; } if (!cur || l === '---') { if (l === '---') cur = null; return; }
    if (/^\*\*(.+)\*\*$/.test(l) && cur === 'I') { out.I.opts[l.slice(2, -2)] = S[i + 1]; return; } if (cur === 'I' && out.I.opts[S[i - 1]?.slice(2, -2)] === l) return;
    if (l.startsWith('#') || l.startsWith('[') || l.startsWith('- ') || l.startsWith('**')) return; if (cur === 'II' && l.endsWith('?') && out.II.p.length >= 1) { out.II.p[0] += ' ' + l; return; } out[cur].p.push(l); });
  ids.forEach(k => out[k] = out[k] || { h: '', p: [], opts: {} }); return out;
}
