// Room 02 · Ang Sining ng Pagtitimpla — one continuous workshop: Paglikha (left) opens into Pagtitimpla (right).
// Quiet edge step rail tracks progress cleanly on the stage edge; side rail manages the lesson and Ang Aklat ng Timpla.
import T from '../../content.js';
import { el, esc, inline, panel, $, still } from '../../core/dom.js';
import { createStage } from '../../core/stage.js';
import { art, img } from '../../core/assets.js';
import { createVoice } from '../../components/voice.js';
import { ambience, sfx } from '../../core/audio.js';
import { discover, state } from '../../core/state.js';
import { D, exhibit } from './rules.js';
import { mountPaglikha } from './paglikha.js';
import { mountBar } from './bar.js';

export function mount(host) {
  host.innerHTML = '';
  const scene = el('section', { class: 'scene workshop', 'aria-label': "Room 02, the artisan's workshop" });
  host.append(scene);
  const side = el('aside', { class: 'ws-side' });
  const box = el('div', { class: 'ws-stage' });
  scene.append(side, box);

  const WIDE_SHOT = {
    paglikha: [0, 120, 1600, 1490],
    'paglikha-shelf': [0, 120, 1600, 1490],
    'paglikha-bench': [0, 120, 1600, 1490],
    bar: [1600, 290, 1600, 1320],
    'bar-bottles': [1600, 290, 1600, 1320],
    'bar-serve': [1600, 290, 1600, 1320],
  };
  const TALL_SHOT = {
    paglikha: [0, 120, 1600, 1650],
    'paglikha-shelf': [20, 160, 1020, 980],
    'paglikha-bench': [460, 580, 1140, 1180],
    bar: [1600, 290, 1600, 1490],
    'bar-bottles': [1620, 320, 1040, 1040],
    'bar-serve': [2080, 540, 1120, 1210],
  };
  const stage = createStage(box, { worlds: { wide: [3200, 1800], tall: [3200, 1800] }, shots: { wide: WIDE_SHOT, tall: TALL_SHOT }, start: 'paglikha', clamp: false });
  const bg = el('img', { class: 'room-bg', src: img('wk-bg'), alt: '', draggable: 'false' });
  stage.world.prepend(bg);

  const camBar = el('div', { class: 'ws-cam', role: 'group', 'aria-label': 'Workshop camera view' });
  const rail = el('aside', { class: 'edge-rail', 'aria-label': 'Craft steps' });
  box.append(camBar, rail);

  function drawCam() {
    const half = scene.dataset.shot || 'paglikha';
    const cur = stage.shot;
    const opts = half === 'bar'
      ? [['bar', 'Full Bar'], ['bar-bottles', 'Bottles'], ['bar-serve', 'Mix & Serve']]
      : [['paglikha', 'Full Bench'], ['paglikha-shelf', 'Shelf & Sap'], ['paglikha-bench', 'Jar & Still']];
    camBar.innerHTML = opts.map(([s, lbl]) => `<button type="button" data-cam="${s}" aria-pressed="${cur === s}">${lbl}</button>`).join('');
    camBar.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        sfx('tap');
        stage.go(b.dataset.cam);
        drawCam();
      };
    });
  }

  const ctx = { stage, scene };
  ctx.put = (id, rects, { grab = false, target = false, label = '', cls = '', cursor = '' } = {}) => {
    const n = el('div', { class: `${grab ? 'grab ' : ''}${target ? 'target ' : ''}${cls}`, 'data-id': id });
    if (cursor) n.dataset.cursor = cursor;
    n.append(art(id, label));
    if (label) n.setAttribute('aria-label', label);
    if (grab || target) { n.tabIndex = 0; n.setAttribute('role', 'button'); }
    stage.add(n, rects);
    return n;
  };

  const tag = el('div', { class: 'tag', role: 'note' });
  stage.world.append(tag);
  let tagT;
  ctx.label = (node, html, sideDir = 'right') => {
    if (ctx.lesson && ctx.lesson() && scene.dataset.shot === 'paglikha') {
      ctx.note = html;
      const n = $('.ws-note');
      if (n) { n.innerHTML = html; n.hidden = false; }
      return;
    }
    tag.innerHTML = html;
    tag.className = 'tag on ' + sideDir;
    const r = stage.rect(node);
    if (!r) return;
    const [x, y, w] = r;
    tag.style.left = (sideDir === 'right' ? x + w + 24 : x - 24) + 'px';
    tag.style.top = Math.max(300, Math.min(y, 1100)) + 'px';
    tag.style.translate = sideDir === 'right' ? '0 0' : '-100% 0';
    clearTimeout(tagT);
    tagT = setTimeout(() => tag.classList.remove('on'), 9000);
  };
  ctx.hideLabel = () => tag.classList.remove('on');

  const isko = createVoice(stage.world);
  ctx.isko = isko;
  isko.el.classList.add('in-world');

  ctx.found = (name, more = '') => {
    const first = discover(name);
    const x = exhibit(name);
    isko.celebrate();
    isko.say(D('When the visitor completes a heritage discovery'), 'happy');
    sfx('chime');
    let card = $('.find');
    if (!card) { card = el('div', { class: 'find', role: 'status' }); document.body.append(card); }
    card.innerHTML = `<div class="k">${first ? 'Bagong tuklas · ' : ''}Exhibit No. ${esc(x.no)}</div>
      <h3>${esc(x.name)}</h3>
      <p>${esc(x.tag)} ${esc((x.meta.find(m => m[0] === 'Classification') || ['', ''])[1])}.${more ? ' ' + esc(more) : ''}</p>
      <div class="row"><button class="btn solid" data-read>Read the exhibit</button><button class="linkish" data-dismiss>Keep going</button></div>`;
    card.classList.add('on');
    card.querySelector('[data-read]').onclick = () => { card.classList.remove('on'); ctx.showExhibit(name); };
    card.querySelector('[data-dismiss]').onclick = () => card.classList.remove('on');
    clearTimeout(ctx.ft);
    ctx.ft = setTimeout(() => card.classList.remove('on'), 12000);
    ctx.tut && ctx.tut(name);
    drawSide();
    drawEdgeRail();
    ctx.onFound && ctx.onFound(name);
  };

  ctx.showExhibit = name => { const x = exhibit(name); panel('Ang Aklat ng Timpla', exhibitHTML(x), 'exh-panel'); sfx('page'); };
  ctx.book = () => { sfx('page'); isko.say(D('When the visitor opens the journal')); panel('Ang Aklat ng Timpla', bookHTML(), 'exh-panel'); };
  document.addEventListener('click', ctx.onBook = e => { const b = e.target.closest('[data-exh]'); if (b) ctx.showExhibit(b.dataset.exh); });

  const TUT = [
    ['material', 'Kunin ang katas', 'Drag the coconut sap into the burnay jar.'],
    ['cover', 'Takpan', 'Drag the indigo cloth onto the jar.'],
    ['Tuba', 'Hintayin', 'Press and hold the jar to ferment tuba.'],
    ['still', 'Ilipat sa kalan', 'Drag the jar onto the still.'],
    ['Lambanog', 'Padaanin sa apoy', 'Press and hold the fire under the still.'],
  ];
  const HOW = {
    Tuba: 'coconut sap + cloth, then wait',
    Lambanog: 'tuba, then the still',
    Bahalina: 'tuba + barok bark, rested in the cool niche',
    Kinutil: 'tuba + egg yolk + tablea, stirred',
    Basi: 'sugarcane + cloth, then wait',
    Tapuy: 'rice + cloth, then wait',
    Laksoy: 'nipa sap: ferment, then the still',
    Mangganog: 'made at the bar: lambanog, mango, calamansi',
  };
  let tstep = Math.min(TUT.length, +(localStorage.getItem('taraInom.tut') || 0));
  ctx.tut = key => {
    if (tstep < TUT.length && TUT[tstep][0] === key) {
      tstep++;
      try { localStorage.setItem('taraInom.tut', tstep); } catch (_) {}
      drawSide();
      drawEdgeRail();
    }
  };

  function drawEdgeRail() {
    const shot = scene.dataset.shot || 'paglikha';
    if (shot === 'paglikha') {
      if (tstep < TUT.length) {
        rail.innerHTML = `<p class="er-k">Paglikha · Step ${tstep + 1} / ${TUT.length}</p>
          <ol>${TUT.map(([, h, d], i) => `<li class="${i < tstep ? 'done' : i === tstep ? 'cur' : ''}"><span class="n">${i < tstep ? '✓' : i + 1}</span><span>${esc(h)}</span>${i === tstep ? `<small>${esc(d)}</small>` : ''}</li>`).join('')}</ol>`;
      } else {
        rail.innerHTML = `<p class="er-k">Paglikha · Open Bench</p>
          <ol><li class="cur"><span class="n">·</span><span>Material → Jar</span><small>Drag sap, cane, rice, or nipa.</small></li>
          <li><span class="n">·</span><span>Cloth / Niche / Still</span><small>Ferment, age with barok, or distil.</small></li></ol>`;
      }
    } else if (ctx.barRail) {
      rail.innerHTML = ctx.barRail();
    }
  }
  ctx.drawEdgeRail = drawEdgeRail;

  function drawSide() {
    const shot = scene.dataset.shot || 'paglikha', st = shot === 'bar' ? T.p2.stationB : T.p2.stationA;
    const ex = T.p2.exhibits, n = ex.filter(x => state.found[x.name]).length;
    const tabs = `<div class="ws-tabs" role="tablist">
      <button role="tab" data-go="paglikha" aria-selected="${shot === 'paglikha'}"><b>Paglikha</b><small>the workbench</small></button>
      <button role="tab" data-go="bar" aria-selected="${shot === 'bar'}"><b>Pagtitimpla</b><small>the bar</small></button>
    </div>`;
    let body = '';
    if (shot === 'paglikha') {
      body = tstep < TUT.length
        ? `<h3>Unang aralin <span class="num-tab">${tstep + 1} / ${TUT.length}</span></h3>
           <ol class="tut">${TUT.map(([, h, d], i) => `<li class="${i < tstep ? 'done' : i === tstep ? 'cur' : ''}"><b>${h}</b>${i === tstep ? `<p>${d}</p>` : ''}</li>`).join('')}</ol>
           <div class="ws-note" ${ctx.note ? '' : 'hidden'}>${ctx.note || ''}</div>
           <button class="linkish" data-skip>Skip the lesson</button>`
        : `<h3>Ikaw na</h3><p class="ws-p">Every drink in the Aklat can be crafted here or poured at the bar.</p>`;
    } else {
      body = `<h3>Sa bar</h3>
        <p class="ws-p"><i>Matuto muna</i> teaches Mangganog first and Kinutil second. Switch to <b>Free Pour / Open Bar</b> anytime to compose freely.</p>`;
    }
    side.innerHTML = `<p class="meta-k ws-k">Room 02 · ${esc(T.p2.title)}</p>${tabs}<h2>${esc(st.title)}</h2><p class="ws-tag">${esc(st.tagline)}</p>
      <button class="ws-aklat" data-aklat><span class="bk" aria-hidden="true"></span><span><b>Ang Aklat ng Timpla</b><small class="num-tab">${n} of ${ex.length} drinks discovered</small></span></button>
      ${body}
      <ul class="ws-found">${ex.map(x => `<li class="${state.found[x.name] ? 'on' : ''}"><button data-exh="${esc(x.name)}" title="${esc(HOW[x.name] || '')}"><i></i>${esc(x.name)}</button><span>${state.found[x.name] ? 'nagawa' : esc(HOW[x.name] || '')}</span></li>`).join('')}</ul>
      <button class="linkish ws-about" data-read-room>Read Curator’s Note →</button>`;
    side.querySelectorAll('[data-go]').forEach(b => b.onclick = () => walkTo(b.dataset.go));
    side.querySelector('[data-aklat]').onclick = () => ctx.book();
    side.querySelector('[data-read-room]').onclick = () => panel('Room 02 · The Art of Making', roomHTML(), 'reader');
    side.querySelector('[data-skip]')?.addEventListener('click', () => {
      tstep = TUT.length;
      try { localStorage.setItem('taraInom.tut', tstep); } catch (_) {}
      drawSide();
      drawEdgeRail();
    });
  }
  ctx.drawSide = drawSide;
  ctx.lesson = () => tstep < TUT.length;

  const VOICE = { paglikha: [60, 560, 760], bar: [1660, 1000, 590] };
  const placeVoice = name => { const [x, y, w] = VOICE[name]; Object.assign(isko.el.style, { left: x + 'px', top: y + 'px', width: w + 'px' }); };
  const walkTo = async name => {
    if (name === scene.dataset.shot) return;
    ctx.hideLabel();
    $('.find')?.classList.remove('on');
    box.classList.add('fading');
    await new Promise(r => setTimeout(r, still() ? 0 : 240));
    scene.dataset.shot = name;
    stage.world.dataset.half = name;
    placeVoice(name);
    stage.jump(name);
    box.classList.remove('fading');
    drawSide();
    drawCam();
    drawEdgeRail();
    isko.say(name === 'bar' ? T.p2.stationB.tagline + ' Mang Isko has Mangganog and Kinutil on the board.' : T.p2.stationA.tagline);
    ctx.onShot && ctx.onShot(name);
  };
  ctx.walkTo = walkTo;
  scene.dataset.shot = 'paglikha';
  stage.world.dataset.half = 'paglikha';
  placeVoice('paglikha');

  const A = mountPaglikha(ctx), B = mountBar(ctx);
  drawSide();
  drawCam();
  drawEdgeRail();
  if (location.hash.includes('bar')) setTimeout(() => walkTo('bar'), 50);
  ambience('workshop');
  setTimeout(() => {
    if (scene.dataset.shot === 'paglikha') {
      isko.say(D('When the visitor arrives') + (tstep < TUT.length ? ' Follow the quiet step rail on the right.' : ' Tap anything to examine it.'));
    }
  }, 700);

  return () => {
    A(); B(); isko.destroy(); stage.destroy();
    document.removeEventListener('click', ctx.onBook);
    $('.find')?.remove();
    document.querySelector('.work')?.remove();
    ambience(null);
    scene.remove();
  };
}

function exhibitHTML(x) {
  return `<article class="exh"><p class="principle">Exhibit No. ${esc(x.no)} · ${esc(x.principle)}</p><h2>${esc(x.name)}</h2><p class="tg">${esc(x.tag)}</p>
  <dl>${x.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  <h3>The Story Behind the Glass</h3>${x.story.map(l => `<p>${inline(l)}</p>`).join('')}<h3>The Craft</h3>${x.craft.map(l => `<p>${inline(l)}</p>`).join('')}
  <h3>Why We Consider It Art</h3>${x.art.map(l => `<p>${inline(l)}</p>`).join('')}<p class="q">${esc(x.q)}</p></article>`;
}
function bookHTML() {
  const J = T.p2.journalIntro;
  return `<div class="exh"><h2>${esc(J.h)}</h2><p class="tg">${esc(J.tag)}</p>${J.p.map(l => `<p>${inline(l)}</p>`).join('')}
  <ol class="toc">${T.p2.exhibits.map(x => `<li><button data-exh="${esc(x.name)}"><span>${esc(x.no)}</span><b>${esc(x.name)}</b><i>${state.found[x.name] ? 'discovered' : esc(x.tag)}</i></button></li>`).join('')}</ol>
  ${state.creations.length ? `<h3>Sariling Likha</h3><p>${state.creations.map(c => esc(c.title)).join(' · ')}</p>` : ''}
  <h3>The Journal's Closing Note</h3>${T.p2.journalClose.map(l => `<p>${inline(l)}</p>`).join('')}</div>`;
}
function roomHTML() {
  const p = T.p2, a = p.stationA, b = p.stationB;
  const blk = x => x.map(k => `<h4>${esc(k.h)}</h4>${k.p.filter(l => !l.startsWith('[')).map(l => `<p>${inline(l)}</p>`).join('')}`).join('');
  return `<h2>${esc(p.title)}</h2><p class="tagline">${esc(p.tagline)}</p>${p.intro.map(l => `<p>${inline(l)}</p>`).join('')}
  <h3>Meet Your Guide: ${esc(p.guide.name)}</h3><p>${esc(p.guide.quote.join(' '))}</p>${p.note.map(l => `<p class="src">${esc(l)}</p>`).join('')}
  <h3>${esc(a.title)}</h3><p class="tagline">${esc(a.tagline)}</p>${a.intro.map(l => `<p>${inline(l)}</p>`).join('')}<h3>The Materials</h3>${blk(a.materials)}<h3>The Artisan's Tools</h3>${blk(a.tools)}<h3>The Processes</h3>${blk(a.processes)}
  <h3>${esc(b.title)}</h3><p class="tagline">${esc(b.tagline)}</p>${b.intro.map(l => `<p>${inline(l)}</p>`).join('')}<h4>${esc(b.apprentice.h)}</h4>${b.apprentice.p.filter(l => !l.startsWith('[')).map(l => `<p>${inline(l)}</p>`).join('')}<h4>${esc(b.artisan.h)}</h4>${b.artisan.p.filter(l => !l.startsWith('[')).map(l => `<p>${inline(l)}</p>`).join('')}
  <h3>The Ingredient Shelf</h3>${blk(b.shelf)}<h3>Your Artisan's Notes</h3>${blk(b.notes)}<h3>Next</h3>${p.transition.map(l => `<p>${inline(l)}</p>`).join('')}`;
}
