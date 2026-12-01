// Room 04 · Ano ang Lasa ng Alaala Mo? — 5-stage progressive Memory Studio with painterly canvas compositing.
import T from '../../content.js';
import { el, esc, inline, still } from '../../core/dom.js';
import { art } from '../../core/assets.js';
import { paintWork, labelCard } from '../workshop/result.js';
import { addCreation, state, save } from '../../core/state.js';
import { putThumb, newId } from '../../core/thumbs.js';
import { sfx } from '../../core/audio.js';
import { mix, shade } from '../../components/liquid.js';
import { roomSeq } from '../pages/kit.js';

const INSP = {
  'Sa Probinsya': '#DCE2CA',
  'Tag-ulan': '#CBD2D6',
  'Pasko': '#EDD5C5',
  'Kusina ni Lola': '#EBDBC2',
  'Pagkatapos ng Klase': '#EAE0C4',
  'Sariling Alaala': '#ECE6DC',
};
const COLOR = {
  'Warm amber': '#C9822F',
  'Deep brown': '#4A2A16',
  'Soft cream': '#EFE2C6',
  'Golden yellow': '#E2B13C',
  'Muted green': '#7E8F5E',
  'Earthy red': '#9C4A2E',
};
const ATMOS = {
  Quiet: ['#ffffff', 0],
  Nostalgic: ['#C89B5B', 0.16],
  Playful: ['#F2C14E', 0.1],
  Intimate: ['#2A1B12', 0.22],
  Celebratory: ['#CF4429', 0.08],
  Melancholic: ['#5C6C86', 0.2],
  Familiar: ['#D9A066', 0.1],
};
const MATS = [
  ['cf-jar-barako', 'Kape', '#3A2317'],
  ['bar-cream', 'Coconut cream', '#FAF3E4'],
  ['bar-mango', 'Mango', '#F2B33D'],
  ['bar-calamansi', 'Calamansi', '#C9D24E'],
  ['bar-panutsa', 'Panutsa', '#8A4F22'],
  ['bar-pandan', 'Pandan', '#5E9A4E'],
  ['bar-luya', 'Luya', '#D9B57E'],
  ['bar-tanglad', 'Tanglad', '#C3CF8C'],
  ['wk-tablea', 'Tablea', '#5B3A2B'],
  ['wk-milk', 'Gatas', '#F4EEE2'],
];
const VESSELS = [
  ['bar-baso', 'Baso'],
  ['bar-coupe', 'Coupe'],
  ['bar-tagayan', 'Tagayan'],
  ['cf-cup', 'Ceramic cup'],
];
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

const STAGES = [
  ['1', 'Memory'],
  ['2', 'Atmosphere'],
  ['3', 'Vessel & Drink'],
  ['4', 'Marks'],
  ['5', 'Title & Sign'],
];

const texCache = {};
const loadTex = src => texCache[src] || (texCache[src] = new Promise(r => {
  const i = new Image();
  i.onload = () => r(i);
  i.onerror = () => r(null);
  i.src = src;
}));

export function mountStudio(box) {
  const S = T.p4.studio;
  const sec = steps(S);
  const blank = () => ({
    insp: '',
    text: '',
    color: '',
    other: '#B07A9A',
    senses: [],
    texture: '',
    atmos: '',
    layers: [],
    marks: [],
    vessel: 'bar-baso',
    mixed: false,
    sun: 0.28,
    title: '',
    ded: '',
    stmt: '',
    artist: state.settings.artist || '',
  });
  let M = blank();
  let curStage = 0;
  let undoStack = [];
  let redoStack = [];
  let signed = false;
  let swirlPhase = 0.4;
  let swirlRAF = null;

  const snap = () => JSON.stringify(M);
  const pushUndo = () => {
    undoStack.push(snap());
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
    syncToolbar();
  };
  const restore = json => {
    M = JSON.parse(json);
    M.mixed = !!M.mixed;
    syncControls();
    syncToolbar();
    render();
  };

  const wrapEl = el('div', { class: 'studio-wrap' });
  const ov = el('div', { class: 'studio', role: 'region', 'aria-label': 'The Memory Studio' });
  const head = S[0].replace('# ', '');
  const sub = S[1].replace(/\*/g, '');

  ov.innerHTML = `
    <div class="st-canvas-wrap">
      <div class="st-canvas">
        <canvas width="900" height="1100" aria-label="Your composition. Drag materials into the vessel, marks anywhere, and the sun along the sky."></canvas>
      </div>
      <div class="st-toolbar">
        <div class="st-tools">
          <button type="button" class="linkish" data-undo disabled>Undo</button>
          <span class="sep" aria-hidden="true">·</span>
          <button type="button" class="linkish" data-redo disabled>Redo</button>
          <span class="sep" aria-hidden="true">·</span>
          <button type="button" class="linkish" data-clear-marks disabled>Clear marks</button>
          <span class="sep" aria-hidden="true">·</span>
          <button type="button" class="linkish" data-reset>Reset</button>
        </div>
        <p class="st-under">Drag sun in the sky · Drag marks off the canvas to remove</p>
      </div>
    </div>

    <div class="st-col">
      <header class="st-head">
        <p class="meta-k">Room 04 · Part III · Mula sa Alaala</p>
        <h2 class="d">${esc(head)}</h2>
        <p class="tg">${esc(sub)}</p>
      </header>

      <nav class="st-steps" role="tablist" aria-label="Studio stages">
        ${STAGES.map(([n, lbl], i) => `<button type="button" role="tab" class="st-step" data-stage="${i}" aria-selected="${i === 0}"><span class="n num-tab">${n}</span><span>${esc(lbl)}</span></button>`).join('')}
      </nav>

      <div class="st-stages">
        <section class="st-pane" data-pane="0">
          <h3><span>Step 01</span> ${esc(sec.I.h)}</h3>
          <p class="st-desc">${inline(sec.I.p[0] || '')}</p>
          <ul class="words one" data-k="insp">
            ${Object.keys(INSP).map(k => `<li><button type="button" aria-pressed="false" data-v="${esc(k)}"><b>${esc(k)}</b><small>${esc(sec.I.opts[k] || '')}</small></button></li>`).join('')}
          </ul>
          <label class="field">
            <span>Tell us about your memory.</span>
            <textarea rows="3" data-f="text" maxlength="400" placeholder="A street, an afternoon, a person, or an ordinary smell…"></textarea>
          </label>
        </section>

        <section class="st-pane" data-pane="1" hidden>
          <h3><span>Step 02</span> ${esc(sec.II.h)}</h3>
          <p class="st-desc">${inline(sec.II.p[0] || '')}</p>
          <h4>Color</h4>
          <ul class="words swatches one" data-k="color">
            ${Object.entries(COLOR).map(([k, c]) => `<li><button type="button" aria-pressed="false" data-v="${k}"><i style="background:${c}"></i>${k}</button></li>`).join('')}
            <li><button type="button" aria-pressed="false" data-v="Something else"><i class="other"></i>Something else <input type="color" value="#B07A9A" aria-label="Choose your own colour"></button></li>
          </ul>
          <h4>Sensory character</h4>
          <ul class="words inline multi" data-k="senses">
            ${['Sweet', 'Bright', 'Rich', 'Delicate', 'Bitter', 'Refreshing', 'Contrasting', 'Comforting'].map(k => `<li><button type="button" aria-pressed="false" data-v="${k}">${k}</button></li>`).join('')}
          </ul>
          <h4>Texture</h4>
          <ul class="words inline one" data-k="texture">
            ${['Smooth', 'Creamy', 'Light', 'Layered', 'Grainy', 'Foamy'].map(k => `<li><button type="button" aria-pressed="false" data-v="${k}">${k}</button></li>`).join('')}
          </ul>
          <h4>Atmosphere</h4>
          <ul class="words inline one" data-k="atmos">
            ${Object.keys(ATMOS).map(k => `<li><button type="button" aria-pressed="false" data-v="${k}">${k}</button></li>`).join('')}
          </ul>
        </section>

        <section class="st-pane" data-pane="2" hidden>
          <h3><span>Step 03</span> Vessel &amp; Drink</h3>
          <p class="st-desc">Pick a vessel first, then tap or drag ingredients onto the canvas to layer your drink.</p>
          <h4>Vessel</h4>
          <div class="tray vessels">
            ${VESSELS.map(([id, n]) => `<button type="button" class="tray-obj" data-vessel="${id}" aria-pressed="${id === M.vessel}">${art(id).outerHTML}<span>${esc(n)}</span></button>`).join('')}
          </div>
          <h4>Materials <small class="st-count num-tab">(0 / 8 layers)</small></h4>
          <div class="tray mats">
            ${MATS.map(([id, n]) => `<button type="button" class="tray-obj" data-mat="${id}" aria-label="Add ${esc(n)} to the vessel">${art(id).outerHTML}<span>${esc(n)}</span></button>`).join('')}
          </div>
          <div class="st-layers" aria-live="polite"></div>
        </section>

        <section class="st-pane" data-pane="3" hidden>
          <h3><span>Step 04</span> Marks &amp; Details</h3>
          <p class="st-desc">Drag or tap a symbol to scatter weather, foliage, and light across your study. Drag marks directly on the canvas to rearrange them.</p>
          <div class="tray marks">
            ${Object.entries(MARKS).map(([k, [n, d]]) => `<button type="button" class="tray-obj mark" data-mark="${k}" aria-label="Place a ${esc(n)} mark"><svg viewBox="0 0 100 100"><path d="${d}"/></svg><span>${esc(n)}</span></button>`).join('')}
          </div>
        </section>

        <section class="st-pane" data-pane="4" hidden>
          <h3><span>Step 05</span> ${esc(sec.V.h)}</h3>
          <p class="st-desc">${inline(sec.V.p[0] || '')}</p>
          <label class="field"><span>What would you like it to be called?</span><input data-f="title" maxlength="48" placeholder="Title of the artwork"></label>
          <label class="field"><span>Who or what inspired it?</span><input data-f="ded" maxlength="80" placeholder="Dedication"></label>
          <label class="field"><span>What were you hoping to express through your choices?</span><textarea rows="3" data-f="stmt" maxlength="400" placeholder="Artist's statement"></textarea></label>
          <label class="field"><span>Your name</span><input data-f="artist" maxlength="32" value="${esc(M.artist)}"></label>
          <p class="st-err" role="alert" hidden></p>
          <div class="work-act"><button type="button" class="btn solid" data-sign>Lagdaan ang iyong likha</button></div>
        </section>
      </div>

      <div class="st-foot">
        <button type="button" class="btn" data-prev-step disabled>← Back</button>
        <span class="st-prog num-tab">Step 1 of 5</span>
        <button type="button" class="btn solid" data-next-step>Continue →</button>
      </div>

      <section class="st-final" hidden></section>
    </div>`;

  wrapEl.append(ov);
  wrapEl.insertAdjacentHTML('beforeend', roomSeq({
    prev: { id: 'history', n: '03', t: 'Sa Bawat Salin, May Kasaysayan' },
    next: { id: 'table', n: '05', t: 'Sandali Lang, Maupo Ka Muna' },
  }));
  box.append(wrapEl);

  const cv = ov.querySelector('canvas');
  const c = cv.getContext('2d');
  const W = 900;
  const H = 1100;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;

  const stepTabs = [...ov.querySelectorAll('.st-step')];
  const panes = [...ov.querySelectorAll('.st-pane')];
  const prevBtn = ov.querySelector('[data-prev-step]');
  const nextBtn = ov.querySelector('[data-next-step]');
  const progTxt = ov.querySelector('.st-prog');
  const footBar = ov.querySelector('.st-foot');
  const finalSec = ov.querySelector('.st-final');
  const errEl = ov.querySelector('.st-err');

  function setStage(idx) {
    curStage = Math.max(0, Math.min(STAGES.length - 1, idx));
    if (signed) {
      signed = false;
      finalSec.hidden = true;
      footBar.hidden = false;
    }
    stepTabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === curStage)));
    panes.forEach((p, i) => { p.hidden = i !== curStage; });
    prevBtn.disabled = curStage === 0;
    nextBtn.hidden = curStage === STAGES.length - 1;
    progTxt.textContent = `Step ${curStage + 1} of ${STAGES.length}`;
    errEl.hidden = true;
  }

  stepTabs.forEach(t => { t.onclick = () => { sfx('tap'); setStage(+t.dataset.stage); }; });
  prevBtn.onclick = () => { sfx('tap'); setStage(curStage - 1); };
  nextBtn.onclick = () => { sfx('tap'); setStage(curStage + 1); };

  function animateSwirl() {
    if (swirlRAF) cancelAnimationFrame(swirlRAF);
    if (still()) {
      swirlPhase += 1.6;
      render();
      return;
    }
    const startPhase = swirlPhase;
    const t0 = performance.now();
    const dur = 520;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      swirlPhase = startPhase + ease * 2.4;
      render();
      if (p < 1) swirlRAF = requestAnimationFrame(step);
      else swirlRAF = null;
    };
    swirlRAF = requestAnimationFrame(step);
  }

  function syncToolbar() {
    ov.querySelector('[data-undo]').disabled = undoStack.length === 0;
    ov.querySelector('[data-redo]').disabled = redoStack.length === 0;
    ov.querySelector('[data-clear-marks]').disabled = M.marks.length === 0;
    const cnt = ov.querySelector('.st-count');
    if (cnt) cnt.textContent = `(${M.layers.length} / 8 layers)`;
    const layerBox = ov.querySelector('.st-layers');
    if (layerBox) {
      if (!M.layers.length) {
        layerBox.innerHTML = '<p class="src">No beverage layers added yet — pick or drag a flavor above.</p>';
        return;
      }
      const canMix = M.layers.length >= 2;
      const mixState = M.layers.length < 2
        ? 'Single pour · add another flavor to mix'
        : M.mixed
          ? 'Mixed · swirled blend'
          : 'Unmixed · distinct layers';
      layerBox.innerHTML = `
        <p class="meta-k">Layers in vessel</p>
        <div class="st-chips">${M.layers.map((l, i) => `<button type="button" class="st-chip" data-rm-layer="${i}" aria-label="Remove ${esc(l.name)}"><i style="background:${l.color}"></i>${esc(l.name)} <span aria-hidden="true">×</span></button>`).join('')}</div>
        <div class="st-mix-row">
          <button type="button" class="btn${M.mixed ? '' : ' solid'}" data-mix ${canMix ? '' : 'disabled'}>${M.mixed ? 'Stir again · Haluin' : 'Haluin · Mix drink'}</button>
          ${M.mixed && canMix ? '<button type="button" class="linkish" data-unmix>Separate back into layers</button>' : ''}
          <span class="st-mix-state">${esc(mixState)}</span>
        </div>`;
      layerBox.querySelectorAll('[data-rm-layer]').forEach(b => {
        b.onclick = () => {
          pushUndo();
          M.layers.splice(+b.dataset.rmLayer, 1);
          if (M.layers.length < 2) M.mixed = false;
          sfx('drop');
          syncToolbar();
          render();
        };
      });
      const mixBtn = layerBox.querySelector('[data-mix]');
      if (mixBtn) {
        mixBtn.onclick = () => {
          if (M.layers.length < 2) return;
          pushUndo();
          M.mixed = true;
          sfx('plop');
          syncToolbar();
          animateSwirl();
        };
      }
      const unmixBtn = layerBox.querySelector('[data-unmix]');
      if (unmixBtn) {
        unmixBtn.onclick = () => {
          pushUndo();
          M.mixed = false;
          sfx('tap');
          syncToolbar();
          render();
        };
      }
    }
  }

  function syncControls() {
    ov.querySelectorAll('.words').forEach(ul => {
      const k = ul.dataset.k;
      ul.querySelectorAll('button').forEach(b => {
        const v = b.dataset.v;
        const on = ul.classList.contains('multi') ? M.senses.includes(v) : M[k] === v;
        b.setAttribute('aria-pressed', String(on));
      });
    });
    ov.querySelectorAll('[data-vessel]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vessel === M.vessel)));
    ov.querySelector('input[type="color"]').value = M.other || '#B07A9A';
    ov.querySelectorAll('[data-f]').forEach(f => { f.value = M[f.dataset.f] || ''; });
  }

  // ---------- Painterly Canvas Compositing ----------
  let pending = false;
  const render = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(async () => {
      pending = false;
      await draw(c);
    });
  };

  async function draw(c) {
    const paperImg = await loadTex('assets/img/paper.jpg');

    const sky = INSP[M.insp] || '#EDE4D3';
    const col = M.color === 'Something else' ? M.other : COLOR[M.color];

    // 1. Base watercolor ground
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    // 2. Soft memory atmosphere lighting behind the vessel
    if (M.insp === 'Tag-ulan') {
      c.save();
      c.strokeStyle = 'rgba(48, 68, 88, 0.14)';
      c.lineWidth = 1.6;
      let s = 17;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 64; i++) {
        const rx = rnd() * W;
        const ry = rnd() * H * 0.76;
        const len = 28 + rnd() * 44;
        c.beginPath();
        c.moveTo(rx, ry);
        c.lineTo(rx - len * 0.28, ry + len);
        c.stroke();
      }
      c.restore();
    } else if (M.insp === 'Pasko') {
      c.save();
      [[190, 210, 120], [700, 170, 95], [540, 320, 140], [310, 420, 90]].forEach(([bx, by, br]) => {
        const bg = c.createRadialGradient(bx, by, 4, bx, by, br);
        bg.addColorStop(0, 'rgba(212, 164, 91, 0.28)');
        bg.addColorStop(1, 'rgba(212, 164, 91, 0)');
        c.fillStyle = bg;
        c.fillRect(bx - br, by - br, br * 2, br * 2);
      });
      c.restore();
    } else if (M.insp === 'Kusina ni Lola') {
      const hg = c.createLinearGradient(0, H * 0.35, 0, H * 0.78);
      hg.addColorStop(0, 'rgba(152, 77, 50, 0)');
      hg.addColorStop(1, 'rgba(152, 77, 50, 0.16)');
      c.fillStyle = hg;
      c.fillRect(0, H * 0.35, W, H * 0.43);
    } else if (M.insp === 'Pagkatapos ng Klase') {
      const sg = c.createLinearGradient(0, 0, W * 0.8, H * 0.78);
      sg.addColorStop(0, 'rgba(226, 177, 60, 0.2)');
      sg.addColorStop(1, 'rgba(226, 177, 60, 0)');
      c.fillStyle = sg;
      c.fillRect(0, 0, W, H * 0.78);
    }

    // 3. Chosen color wash
    if (col) {
      const g = c.createLinearGradient(0, 0, 0, H * 0.78);
      g.addColorStop(0, shade(col, 0.55) + '00');
      g.addColorStop(1, shade(col, 0.45));
      c.save();
      c.globalAlpha = 0.72;
      c.fillStyle = g;
      c.fillRect(0, 0, W, H * 0.78);
      c.restore();
    }

    // 4. Draggable sun & atmospheric radial glow
    const sx = 90 + M.sun * (W - 180);
    const sy = 210 - Math.sin(M.sun * Math.PI) * 120;
    const [tint, a] = ATMOS[M.atmos] || ['#fff', 0];
    const lg = c.createRadialGradient(sx, sy, 12, sx, sy, 760);
    lg.addColorStop(0, 'rgba(255, 248, 224, 0.82)');
    lg.addColorStop(1, 'rgba(255, 248, 224, 0)');
    c.fillStyle = lg;
    c.fillRect(0, 0, W, H);
    c.fillStyle = M.atmos === 'Melancholic' ? '#EEF1F4' : '#FFF4D6';
    c.beginPath();
    c.arc(sx, sy, 34, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(48, 39, 32, 0.16)';
    c.lineWidth = 2;
    c.stroke();

    // 5. Real cotton-rag paper texture pass over sky
    if (paperImg) {
      c.save();
      c.globalAlpha = 0.18;
      c.globalCompositeOperation = 'multiply';
      c.drawImage(paperImg, 0, 0, W, H);
      c.restore();
    }

    // 6. Grounded studio tabletop with warm timber tone, paper grain & horizon shadow
    const tableY = H * 0.78;
    const baseWood = mix([{ color: shade(sky, -0.14), amount: 1 }, { color: '#C69F73', amount: 1 }]);
    const tblGrad = c.createLinearGradient(0, tableY, 0, H);
    tblGrad.addColorStop(0, shade(baseWood, 0.04));
    tblGrad.addColorStop(1, shade(baseWood, -0.08));
    c.fillStyle = tblGrad;
    c.fillRect(0, tableY, W, H - tableY);
    if (paperImg) {
      c.save();
      c.beginPath();
      c.rect(0, tableY, W, H - tableY);
      c.clip();
      c.globalAlpha = 0.22;
      c.globalCompositeOperation = 'multiply';
      c.drawImage(paperImg, 0, 0, W, H);
      c.restore();
    }
    const edge = c.createLinearGradient(0, tableY, 0, tableY + 18);
    edge.addColorStop(0, 'rgba(48, 39, 32, 0.14)');
    edge.addColorStop(1, 'rgba(48, 39, 32, 0)');
    c.fillStyle = edge;
    c.fillRect(0, tableY, W, 18);
    c.fillStyle = 'rgba(48, 39, 32, 0.18)';
    c.fillRect(0, tableY, W, 2);

    // Directional shadow cast opposite the sun position (scaled per vessel footprint)
    const dx = (W / 2 - sx) * 0.45;
    const shadowRX = M.vessel === 'bar-tagayan' ? 104 : M.vessel === 'bar-baso' ? 116 : M.vessel === 'cf-cup' ? 142 : 128;
    const footOffsetX = M.vessel === 'cf-cup' ? -24 : 0;
    c.save();
    c.fillStyle = 'rgba(38, 26, 18, 0.18)';
    c.beginPath();
    c.ellipse(W / 2 + footOffsetX + dx * 0.55, tableY + 10, shadowRX + Math.abs(dx) * 0.16, 17, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 7. Vessel + liquid composition using shared artist painter
    const layers = M.layers.length ? M.layers : [];
    off.getContext('2d').clearRect(0, 0, W, H);
    await paintWork(off, {
      vessel: M.vessel,
      layers: layers.map(l => ({ ...l, amount: Math.min(2.4, 9.5 / layers.length) })),
      blended: !!M.mixed && layers.length > 0,
      swirlPhase,
      bg: null,
      plinth: false,
      texture: M.texture,
      base: 0.78,
    });
    c.drawImage(off, 0, 0);

    // 8. Placed symbolic marks
    M.marks.forEach(m => drawMark(c, m));

    // 9. Atmosphere wash + mood accents
    if (a) {
      c.save();
      c.globalAlpha = a;
      c.globalCompositeOperation = M.atmos === 'Intimate' || M.atmos === 'Melancholic' ? 'multiply' : 'soft-light';
      c.fillStyle = tint;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
    if (M.atmos === 'Intimate') {
      const v = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 760);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(20,12,8,.42)');
      c.fillStyle = v;
      c.fillRect(0, 0, W, H);
    }
    if (M.atmos === 'Celebratory') {
      let s = 3;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      ['#B84229', '#D4A45B', '#344F3C', '#2E4361'].forEach(cc => {
        c.fillStyle = cc;
        for (let i = 0; i < 12; i++) c.fillRect(r() * W, r() * H * 0.62, 8, 12);
      });
    }
  }

  function drawMark(c, m) {
    const [, d] = MARKS[m.k];
    c.save();
    c.translate(m.x, m.y);
    c.rotate(m.r || 0);
    c.scale(m.s / 100, m.s / 100);
    c.translate(-50, -50);
    const p = new Path2D(d);
    const ink = M.color ? shade(M.color === 'Something else' ? M.other : COLOR[M.color], -0.35) : '#302720';
    if (FILLED.has(m.k)) {
      c.fillStyle = ink;
      c.globalAlpha = 0.85;
      c.fill(p);
    } else {
      c.strokeStyle = ink;
      c.lineWidth = 5;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.globalAlpha = 0.85;
      c.stroke(p);
    }
    c.restore();
  }

  syncToolbar();
  render();

  // ---------- Choices & Form Bindings ----------
  ov.querySelectorAll('.words').forEach(ul => {
    ul.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || e.target.tagName === 'INPUT') {
        if (e.target.tagName === 'INPUT') {
          pushUndo();
          M.color = 'Something else';
          ul.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          render();
        }
        return;
      }
      pushUndo();
      const k = ul.dataset.k;
      const v = b.dataset.v;
      if (ul.classList.contains('multi')) {
        const idx = M.senses.indexOf(v);
        if (idx >= 0) M.senses.splice(idx, 1);
        else M.senses.push(v);
        b.setAttribute('aria-pressed', String(idx < 0));
      } else {
        const on = M[k] !== v;
        M[k] = on ? v : '';
        if (k === 'texture' && v === 'Layered' && on) {
          M.mixed = false;
          syncToolbar();
        }
        ul.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(on && x === b)));
      }
      sfx('drop');
      render();
    });
  });

  ov.querySelector('input[type="color"]').addEventListener('input', e => {
    M.other = e.target.value;
    M.color = 'Something else';
    ov.querySelectorAll('[data-k="color"] button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === 'Something else')));
    render();
  });

  ov.querySelectorAll('[data-f]').forEach(f => {
    f.addEventListener('input', () => { M[f.dataset.f] = f.value; });
  });

  // ---------- Drag & Tap Interactions ----------
  const toCanvas = (x, y) => {
    const r = cv.getBoundingClientRect();
    return [(x - r.left) * W / r.width, (y - r.top) * H / r.height, x >= r.left && x <= r.right && y >= r.top && y <= r.bottom];
  };

  function addMat(id) {
    const m = MATS.find(x => x[0] === id);
    if (!m || M.layers.length >= 8) return;
    pushUndo();
    M.layers.push({ key: id, color: m[2], name: m[1], amount: 1 });
    M.mixed = false;
    sfx('plop');
    syncToolbar();
    render();
    if (!still()) cv.animate([{ scale: '1' }, { scale: '1.008' }, { scale: '1' }], { duration: 240 });
  }

  function addMark(k, x = W * (0.18 + Math.random() * 0.64), y = H * (0.16 + Math.random() * 0.4)) {
    pushUndo();
    M.marks.push({ k, x, y, s: 90 + Math.random() * 36, r: (Math.random() - 0.5) * 0.45 });
    sfx('page');
    syncToolbar();
    render();
  }

  ov.querySelectorAll('.tray-obj').forEach(b => {
    let ghost = null, start = null, moved = false;
    b.addEventListener('pointerdown', e => {
      if (b.dataset.vessel) return;
      start = [e.clientX, e.clientY];
      moved = false;
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointermove', e => {
      if (!start) return;
      if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) {
        moved = true;
        ghost = b.cloneNode(true);
        ghost.className = 'tray-ghost';
        document.body.append(ghost);
      }
      if (ghost) {
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
        cv.classList.toggle('hot', toCanvas(e.clientX, e.clientY)[2]);
      }
    });
    b.addEventListener('pointerup', e => {
      if (!start) return;
      start = null;
      cv.classList.remove('hot');
      if (ghost) {
        ghost.remove();
        ghost = null;
        const [x, y, inside] = toCanvas(e.clientX, e.clientY);
        if (inside) {
          b.dataset.mat ? addMat(b.dataset.mat) : addMark(b.dataset.mark, x, y);
        }
      }
    });
    b.addEventListener('click', () => {
      if (moved) return;
      if (b.dataset.mat) addMat(b.dataset.mat);
      else if (b.dataset.mark) addMark(b.dataset.mark);
      else if (b.dataset.vessel) {
        pushUndo();
        M.vessel = b.dataset.vessel;
        ov.querySelectorAll('[data-vessel]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        sfx('cup');
        render();
      }
    });
    b.style.touchAction = 'none';
  });

  // Sun & canvas mark dragging
  let grab = null;
  cv.addEventListener('pointerdown', e => {
    const [x, y] = toCanvas(e.clientX, e.clientY);
    const sx = 90 + M.sun * (W - 180);
    const sy = 210 - Math.sin(M.sun * Math.PI) * 120;
    if (Math.hypot(x - sx, y - sy) < 70) {
      pushUndo();
      grab = { sun: true };
    } else {
      const m = [...M.marks].reverse().find(mk => Math.hypot(mk.x - x, mk.y - y) < mk.s * 0.55);
      if (m) {
        pushUndo();
        grab = { m, dx: m.x - x, dy: m.y - y };
      }
    }
    if (grab) {
      cv.setPointerCapture(e.pointerId);
      cv.classList.add('grabbing');
    }
  });
  cv.addEventListener('pointermove', e => {
    const [x, y] = toCanvas(e.clientX, e.clientY);
    if (!grab) {
      const sx = 90 + M.sun * (W - 180);
      const sy = 210 - Math.sin(M.sun * Math.PI) * 120;
      cv.style.cursor = Math.hypot(x - sx, y - sy) < 70 || M.marks.some(mk => Math.hypot(mk.x - x, mk.y - y) < mk.s * 0.55) ? 'grab' : '';
      return;
    }
    if (grab.sun) M.sun = Math.max(0, Math.min(1, (x - 90) / (W - 180)));
    else { grab.m.x = x + grab.dx; grab.m.y = y + grab.dy; }
    render();
  });
  const drop = e => {
    if (!grab) return;
    const [, , inside] = toCanvas(e.clientX, e.clientY);
    if (grab.m && !inside) {
      M.marks.splice(M.marks.indexOf(grab.m), 1);
      sfx('drop');
      syncToolbar();
      render();
    }
    grab = null;
    cv.classList.remove('grabbing');
  };
  cv.addEventListener('pointerup', drop);
  cv.addEventListener('pointercancel', drop);
  cv.style.touchAction = 'none';
  cv.tabIndex = 0;
  cv.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      M.sun = Math.max(0, Math.min(1, M.sun + (e.key === 'ArrowRight' ? 0.05 : -0.05)));
      render();
    }
  });

  // Toolbar controls
  ov.querySelector('[data-undo]').onclick = () => {
    if (!undoStack.length) return;
    redoStack.push(snap());
    const prev = undoStack.pop();
    sfx('drop');
    restore(prev);
  };
  ov.querySelector('[data-redo]').onclick = () => {
    if (!redoStack.length) return;
    undoStack.push(snap());
    const next = redoStack.pop();
    sfx('tap');
    restore(next);
  };
  ov.querySelector('[data-clear-marks]').onclick = () => {
    if (!M.marks.length) return;
    pushUndo();
    M.marks = [];
    sfx('drop');
    syncToolbar();
    render();
  };
  ov.querySelector('[data-reset]').onclick = () => {
    const dirty = M.layers.length || M.marks.length || M.insp || M.color || M.title;
    if (dirty && !confirm('Clear your current canvas and start a blank memory?')) return;
    undoStack = [];
    redoStack = [];
    M = blank();
    setStage(0);
    syncControls();
    syncToolbar();
    render();
  };

  // ---------- Finishing & Signing ----------
  ov.querySelector('[data-sign]').onclick = () => {
    if (!M.layers.length) {
      errEl.textContent = 'Add at least one beverage layer in Step 3 before signing your study.';
      errEl.hidden = false;
      setStage(2);
      ov.querySelector('.tray.mats').animate?.([{ outline: '3px solid #B84229' }, { outline: '3px solid transparent' }], { duration: 1200 });
      return;
    }
    signed = true;
    errEl.hidden = true;
    panes.forEach(p => { p.hidden = true; });
    footBar.hidden = true;
    const mats = M.layers.map(l => l.name);
    const insp = M.insp === 'Sariling Alaala' || !M.insp
      ? (M.text || 'A memory of my own')
      : M.insp + (M.text ? ` — ${M.text}` : '');
    const after = S.slice(S.indexOf('Collection: Mga Alaala Natin') + 2).filter(l => !l.startsWith('[') && l !== '---');
    const disclaimer = after.pop();

    finalSec.hidden = false;
    finalSec.innerHTML = `<div class="work-label paper-surface">
      <p class="meta-k work-k">${esc(S[96].replace('## ', ''))}</p>
      <h2 class="d"><i>${esc(M.title || 'Walang Pamagat')}</i></h2>
      <p class="work-a">by ${esc(M.artist || 'Bisita')}</p>
      <dl>
        <dt>Medium</dt><dd>Virtual sensory composition</dd>
        <dt>Materials</dt><dd>${esc([...new Set(mats)].join(', '))}</dd>
        <dt>Inspiration</dt><dd>${esc(insp)}</dd>
        ${M.ded ? `<dt>Dedication</dt><dd>${esc(M.ded)}</dd>` : ''}
        ${M.stmt ? `<dt>Statement</dt><dd>${esc(M.stmt)}</dd>` : ''}
        <dt>Character</dt><dd>${esc([M.color, ...M.senses, M.texture, M.atmos].filter(Boolean).join(', ') || 'Left open')}</dd>
        <dt>Collection</dt><dd>Mga Alaala Natin</dd>
      </dl>
      ${after.map(l => `<p>${inline(l)}</p>`).join('')}
      <p class="src">${esc(disclaimer || '')}</p>
      <div class="work-act">
        <button type="button" class="btn solid" data-save>Save to journal</button>
        <button type="button" class="btn" data-dl>Download PNG card</button>
        <button type="button" class="btn" data-edit>Edit choices</button>
        <button type="button" class="btn" data-again>Start new memory</button>
        <a class="btn" href="#table">To the table →</a>
      </div>
      <p class="work-saved" hidden></p>
    </div>`;

    sfx('chime');
    finalSec.querySelector('[data-save]').onclick = e => {
      state.settings.artist = M.artist;
      const id = newId('memory');
      addCreation({
        id,
        kind: 'memory',
        title: M.title || 'Walang Pamagat',
        artist: M.artist,
        materials: mats,
        layers: M.layers.map(l => ({ color: l.color, amount: +(Math.min(2.4, 9.5 / M.layers.length)).toFixed(3) })),
        color: mix(M.layers),
        inspiration: insp,
        statement: M.stmt || '',
        dedication: M.ded || '',
        vesselId: M.vessel,
        mixed: !!M.mixed,
        blended: !!M.mixed,
        date: Date.now(),
      });
      putThumb(id, cv, 560);
      state.memories = state.memories || [];
      if (M.text) state.memories.push({ text: M.text, date: Date.now() });
      save();
      e.target.disabled = true;
      e.target.textContent = 'Saved in your journal';
      sfx('page');
    };

    finalSec.querySelector('[data-dl]').onclick = async () => {
      const card = document.createElement('canvas');
      card.width = 1200;
      card.height = 1500;
      await labelCard(card, cv, {
        title: M.title || 'Walang Pamagat',
        artist: M.artist || 'Bisita',
        line: `Virtual sensory composition. ${[...new Set(mats)].join(', ')}. Inspired by ${insp}.`,
        words: [M.atmos, M.texture, M.layers.length > 1 ? (M.mixed ? 'Mixed (swirled)' : 'Layered') : ''].filter(Boolean).join(' · ') || 'Mga Alaala Natin',
        obs: M.stmt || (M.ded ? 'For ' + M.ded : ''),
        kicker: 'Tara, Inom? · Room 04 · Mga Alaala Natin',
      });
      const url = card.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = (M.title || 'alaala').replace(/\W+/g, '-').toLowerCase() + '.png';
      document.body.append(a);
      a.click();
      a.remove();
      const s = finalSec.querySelector('.work-saved');
      s.hidden = false;
      s.innerHTML = `If the download didn't start, press and hold (or right-click) the card below to save it.<img src="${url}" alt="Your memory card">`;
    };

    finalSec.querySelector('[data-edit]').onclick = () => {
      sfx('tap');
      setStage(4);
    };

    finalSec.querySelector('[data-again]').onclick = () => {
      wrapEl.remove();
      mountStudio(box);
      scrollTo(0, 0);
    };
  };

  return () => {
    if (swirlRAF) cancelAnimationFrame(swirlRAF);
    wrapEl.remove();
  };
}

function steps(S) {
  const out = {};
  let cur = null;
  const ids = ['I', 'II', 'III', 'IV', 'V'];
  S.forEach((l, i) => {
    const m = l.match(/^## Step ([IV]+) — (.+)/);
    if (m) { cur = m[1]; out[cur] = { h: m[2], p: [], opts: {} }; return; }
    if (!cur || l === '---') { if (l === '---') cur = null; return; }
    if (/^\*\*(.+)\*\*$/.test(l) && cur === 'I') { out.I.opts[l.slice(2, -2)] = S[i + 1]; return; }
    if (cur === 'I' && out.I.opts[S[i - 1]?.slice(2, -2)] === l) return;
    if (l.startsWith('#') || l.startsWith('[') || l.startsWith('- ') || l.startsWith('**')) return;
    if (cur === 'II' && l.endsWith('?') && out.II.p.length >= 1) { out.II.p[0] += ' ' + l; return; }
    out[cur].p.push(l);
  });
  ids.forEach(k => { out[k] = out[k] || { h: '', p: [], opts: {} }; });
  return out;
}
