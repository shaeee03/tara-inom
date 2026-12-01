// Room 02 · Ang Sining ng Pagtitimpla — one continuous workshop: Paglikha (left) opens into Pagtitimpla (right).
// Supports discoverable Guided (Matuto Muna) vs Free Pour (Ikaw Naman) entry/switching without losing progress,
// permanent preparation instructions + Replay button, illustrated beverage icons, and explicit continuation CTA to Pagtitimpla.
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

const PAGLIKHA_DRINKS = new Set(['Tuba', 'Lambanog', 'Bahalina', 'Kinutil', 'Basi', 'Tapuy', 'Laksoy']);
const FOUND_ART = {
  Tuba: 'bar-tuba',
  Lambanog: 'bar-lambanog',
  Bahalina: 'bar-bahalina',
  Kinutil: 'bar-tagayan',
  Basi: 'bar-basi',
  Tapuy: 'bar-tapuy',
  Laksoy: 'bar-laksoy',
  Mangganog: 'bar-coupe',
};
const HOW = {
  Tuba: 'coconut sap + cloth, then ferment',
  Lambanog: 'tuba in the still + hold fire',
  Bahalina: 'tuba + barok bark, aged in niche',
  Kinutil: 'tuba + egg yolk + milk + tablea, stir',
  Basi: 'sugarcane + cloth, then ferment',
  Tapuy: 'rice + cloth, then ferment',
  Laksoy: 'nipa sap: ferment, then still + fire',
  Mangganog: 'at the bar: lambanog, mango, calamansi',
};

export function mount(host, sub) {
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

  const TUT = [
    ['material', 'Kunin ang katas', 'Drag coconut sap into the burnay jar.'],
    ['cover', 'Takpan', 'Drag the indigo cloth onto the jar.'],
    ['Tuba', 'Hintayin', 'Press and hold the jar to ferment tuba.'],
    ['still', 'Ilipat sa kalan', 'Drag the jar onto the still.'],
    ['Lambanog', 'Padaanin sa apoy', 'Press and hold the fire under the still.'],
  ];
  let tstep = Math.min(TUT.length, +(localStorage.getItem('taraInom.tut') || 0));
  let wsMode = sub === 'freepour' ? 'freepour' : (sub === 'guided' ? 'guided' : (tstep < TUT.length ? 'guided' : 'freepour'));
  let justFound = null;

  const hasPaglikha = () => [...PAGLIKHA_DRINKS].some(d => state.found[d]);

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

  const ctx = { stage, scene, get wsMode() { return wsMode; } };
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
    justFound = name;
    isko.celebrate();
    isko.say(D('When the visitor completes a heritage discovery'), 'happy');
    sfx('chime');
    let card = $('.find');
    if (!card) { card = el('div', { class: 'find', role: 'status' }); document.body.append(card); }
    const showNextBar = PAGLIKHA_DRINKS.has(name) && scene.dataset.shot === 'paglikha';
    card.innerHTML = `<div class="k">${first ? 'Bagong tuklas · ' : ''}Exhibit No. ${esc(x.no)}</div>
      <h3>${esc(x.name)}</h3>
      <p>${esc(x.tag)} ${esc((x.meta.find(m => m[0] === 'Classification') || ['', ''])[1])}.${more ? ' ' + esc(more) : ''}</p>
      <div class="row">
        ${showNextBar ? '<button class="btn solid" data-to-bar>Tumuloy sa Pagtitimpla →</button>' : '<button class="btn solid" data-read>Read the exhibit</button>'}
        ${showNextBar ? '<button class="btn" data-read>Read exhibit</button>' : ''}
        <button class="linkish" data-dismiss>Keep going</button>
      </div>`;
    card.classList.add('on');
    card.querySelector('[data-to-bar]')?.addEventListener('click', () => { card.classList.remove('on'); walkTo('bar'); });
    card.querySelector('[data-read]').onclick = () => { card.classList.remove('on'); ctx.showExhibit(name); };
    card.querySelector('[data-dismiss]').onclick = () => card.classList.remove('on');
    clearTimeout(ctx.ft);
    ctx.ft = setTimeout(() => card.classList.remove('on'), 14000);
    ctx.tut && ctx.tut(name);
    drawSide();
    drawEdgeRail();
    ctx.onFound && ctx.onFound(name);
    setTimeout(() => { justFound = null; }, 1800);
  };

  ctx.showExhibit = name => { const x = exhibit(name); panel('Ang Aklat ng Timpla', exhibitHTML(x), 'exh-panel'); sfx('page'); };
  ctx.book = () => { sfx('page'); isko.say(D('When the visitor opens the journal')); panel('Ang Aklat ng Timpla', bookHTML(), 'exh-panel'); };

  const replayDrink = async name => {
    $('.panel.open .x')?.click();
    $('.find')?.classList.remove('on');
    if (name === 'Mangganog') {
      await walkTo('bar');
      ctx.replayBarDrink && ctx.replayBarDrink('Mangganog');
      return;
    }
    await walkTo('paglikha');
    ctx.replayPaglikha && ctx.replayPaglikha(name);
  };

  document.addEventListener('click', ctx.onBook = e => {
    const b = e.target.closest('[data-exh]');
    if (b) { ctx.showExhibit(b.dataset.exh); return; }
    const rep = e.target.closest('[data-replay-modal]');
    if (rep) { replayDrink(rep.dataset.replayModal); }
  });

  ctx.tut = key => {
    if (wsMode === 'guided' && tstep < TUT.length && TUT[tstep][0] === key) {
      tstep++;
      try { localStorage.setItem('taraInom.tut', tstep); } catch (_) {}
      drawSide();
      drawEdgeRail();
    }
  };
  ctx.lesson = () => wsMode === 'guided' && tstep < TUT.length;

  ctx.setWsMode = (nextMode, fromBar = false) => {
    if (nextMode !== 'guided' && nextMode !== 'freepour') return;
    if (wsMode === nextMode && !fromBar) return;
    wsMode = nextMode;
    scene.dataset.mode = wsMode;
    if (nextMode === 'guided' && tstep >= TUT.length) {
      // Allow immediate guided engagement cleanly without erasing discovered drinks
      ctx.note = '<h4>Matuto Muna · Guided</h4><p>Follow the steps below, or press “Restart guided steps” to run the Tuba &amp; Lambanog sequence again.</p>';
    }
    if (!fromBar && ctx.setBarMode) ctx.setBarMode(wsMode);
    drawSide();
    drawEdgeRail();
    if (!fromBar) {
      sfx('page');
      isko.say(wsMode === 'guided'
        ? 'Matuto Muna: sundan natin ang mga hakbang nang paisa-isa.'
        : 'Ikaw Naman: lahat ng sangkap at bote ay bukas para sa iyo.', 'curious');
    }
  };

  function drawEdgeRail() {
    const shot = scene.dataset.shot || 'paglikha';
    const nextBtn = hasPaglikha() && shot === 'paglikha'
      ? `<button type="button" class="er-next" data-go-bar>Tumuloy sa Pagtitimpla →</button>`
      : '';
    if (shot === 'paglikha') {
      if (wsMode === 'guided' && tstep < TUT.length) {
        rail.innerHTML = `<p class="er-k">Matuto Muna · Step ${tstep + 1} / ${TUT.length}</p>
          <ol>${TUT.map(([, h, d], i) => `<li class="${i < tstep ? 'done' : i === tstep ? 'cur' : ''}"><span class="n">${i < tstep ? '✓' : i + 1}</span><span>${esc(h)}</span>${i === tstep ? `<small>${esc(d)}</small>` : ''}</li>`).join('')}</ol>${nextBtn}`;
      } else {
        rail.innerHTML = `<p class="er-k">${wsMode === 'guided' ? 'Matuto Muna · Open Bench' : 'Ikaw Naman · Free Pour'}</p>
          <ol><li class="cur"><span class="n">·</span><span>Material → Jar</span><small>Drag sap, cane, rice, or nipa.</small></li>
          <li><span class="n">·</span><span>Cloth / Niche / Still</span><small>Ferment, age with barok, or distil.</small></li></ol>${nextBtn}`;
      }
      rail.querySelector('[data-go-bar]')?.addEventListener('click', () => walkTo('bar'));
    } else if (ctx.barRail) {
      rail.innerHTML = ctx.barRail();
    }
  }
  ctx.drawEdgeRail = drawEdgeRail;

  function drawSide() {
    const shot = scene.dataset.shot || 'paglikha', st = shot === 'bar' ? T.p2.stationB : T.p2.stationA;
    const ex = T.p2.exhibits, n = ex.filter(x => state.found[x.name]).length;
    const tabs = `<div class="ws-tabs" role="tablist" aria-label="Workshop station">
      <button role="tab" data-go="paglikha" aria-selected="${shot === 'paglikha'}"><b>Paglikha</b><small>the workbench</small></button>
      <button role="tab" data-go="bar" aria-selected="${shot === 'bar'}"><b>Pagtitimpla</b><small>the bar</small></button>
    </div>`;
    const modePick = `<div class="ws-modes" role="group" aria-label="Experience mode">
      <button type="button" class="ws-mode-card" data-ws-mode="guided" aria-pressed="${wsMode === 'guided'}">
        <img src="${img('wk-book')}" alt="" draggable="false">
        <span><b>Matuto Muna</b><small>Guided Experience</small></span>
      </button>
      <button type="button" class="ws-mode-card" data-ws-mode="freepour" aria-pressed="${wsMode === 'freepour'}">
        <img src="${img('bar-mixglass')}" alt="" draggable="false">
        <span><b>Ikaw Naman</b><small>Free Pour</small></span>
      </button>
    </div>`;

    let body = '';
    if (shot === 'paglikha') {
      if (wsMode === 'guided') {
        body = tstep < TUT.length
          ? `<h3>Matuto Muna <span class="num-tab">${tstep + 1} / ${TUT.length}</span></h3>
             <ol class="tut">${TUT.map(([, h, d], i) => `<li class="${i < tstep ? 'done' : i === tstep ? 'cur' : ''}"><b>${h}</b>${i === tstep ? `<p>${d}</p>` : ''}</li>`).join('')}</ol>
             <div class="ws-note" ${ctx.note ? '' : 'hidden'}>${ctx.note || ''}</div>
             <button class="linkish" data-skip>Switch to Ikaw Naman (Free Pour) →</button>`
          : `<h3>Matuto Muna · Completed</h3>
             <p class="ws-p">You finished the guided basics. Prepare more heritage drinks or <button class="linkish" data-restart-tut>restart the guided steps</button>.</p>
             <div class="ws-note" ${ctx.note ? '' : 'hidden'}>${ctx.note || ''}</div>`;
      } else {
        body = `<h3>Ikaw Naman · Free Pour</h3>
          <p class="ws-p">All shelf materials and counter tools are unlocked. Craft any beverage or press <b>Replay</b> on a drink below for instructions.</p>
          <div class="ws-note" ${ctx.note ? '' : 'hidden'}>${ctx.note || ''}</div>`;
      }
    } else {
      body = `<h3>${wsMode === 'guided' ? 'Matuto Muna · Sa Bar' : 'Ikaw Naman · Sa Bar'}</h3>
        <p class="ws-p">${wsMode === 'guided'
          ? 'Follow the chalkboard for Mangganog first and Kinutil second, or switch to <b>Ikaw Naman</b> anytime without losing progress.'
          : 'All eight heritage bottles and eleven counter ingredients are unlocked on the bar counter.'}</p>`;
    }

    const contBar = shot === 'paglikha' && hasPaglikha()
      ? `<button type="button" class="btn solid ws-cont-bar" data-go="bar">Tumuloy sa Pagtitimpla →</button>`
      : '';

    side.innerHTML = `<p class="meta-k ws-k">Room 02 · ${esc(T.p2.title)}</p>
      ${tabs}
      ${modePick}
      <h2>${esc(st.title)}</h2>
      <p class="ws-tag">${esc(st.tagline)}</p>
      ${contBar}
      <button class="ws-aklat" data-aklat><span class="bk" aria-hidden="true"></span><span><b>Ang Aklat ng Timpla</b><small class="num-tab">${n} of ${ex.length} drinks discovered</small></span></button>
      ${body}
      <ul class="ws-found">${ex.map(x => {
        const done = !!state.found[x.name];
        const fresh = justFound === x.name;
        const ico = FOUND_ART[x.name] || 'bar-tuba';
        return `<li class="${done ? 'on' : ''}${fresh ? ' just' : ''}">
          <span class="ws-found-ico"><img src="${img(ico)}" alt="" loading="lazy" draggable="false"></span>
          <div class="ws-found-main">
            <div class="ws-found-top">
              <button type="button" class="ws-found-name" data-exh="${esc(x.name)}" title="Read exhibit for ${esc(x.name)}">${esc(x.name)}</button>
              ${done ? '<span class="ws-badge">Nagawa</span>' : ''}
            </div>
            <span class="ws-how">${esc(HOW[x.name] || '')}</span>
          </div>
          ${done ? `<button type="button" class="ws-replay" data-replay="${esc(x.name)}" aria-label="Replay ${esc(x.name)}">Replay</button>` : ''}
        </li>`;
      }).join('')}</ul>
      <button class="linkish ws-about" data-read-room>Read Curator’s Note →</button>`;

    side.querySelectorAll('[data-go]').forEach(b => b.onclick = () => walkTo(b.dataset.go));
    side.querySelectorAll('[data-ws-mode]').forEach(b => b.onclick = () => ctx.setWsMode(b.dataset.wsMode));
    side.querySelector('[data-aklat]').onclick = () => ctx.book();
    side.querySelector('[data-read-room]').onclick = () => panel('Room 02 · The Art of Making', roomHTML(), 'reader');
    side.querySelectorAll('[data-replay]').forEach(b => b.onclick = () => replayDrink(b.dataset.replay));
    side.querySelector('[data-skip]')?.addEventListener('click', () => ctx.setWsMode('freepour'));
    side.querySelector('[data-restart-tut]')?.addEventListener('click', () => {
      tstep = 0;
      try { localStorage.setItem('taraInom.tut', 0); } catch (_) {}
      ctx.note = '';
      wsMode = 'guided';
      drawSide();
      drawEdgeRail();
      isko.say('Matuto Muna: start again with the coconut sap on the upper left shelf.');
    });
  }
  ctx.drawSide = drawSide;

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
  scene.dataset.mode = wsMode;
  stage.world.dataset.half = 'paglikha';
  placeVoice('paglikha');

  const A = mountPaglikha(ctx), B = mountBar(ctx);
  drawSide();
  drawCam();
  drawEdgeRail();

  const applySub = nextSub => {
    if (nextSub === 'guided' || nextSub === 'freepour') {
      ctx.setWsMode(nextSub);
      walkTo('paglikha');
    } else if (nextSub === 'bar') {
      walkTo('bar');
    }
  };
  if (sub === 'bar') setTimeout(() => walkTo('bar'), 50);

  ambience('workshop');
  setTimeout(() => {
    if (scene.dataset.shot === 'paglikha') {
      isko.say(D('When the visitor arrives') + (ctx.lesson() ? ' Follow the quiet step rail on the right.' : ' Tap anything to examine or craft freely.'));
    }
  }, 700);

  const destroy = () => {
    A(); B(); isko.destroy(); stage.destroy();
    document.removeEventListener('click', ctx.onBook);
    $('.find')?.remove();
    document.querySelector('.work')?.remove();
    ambience(null);
    scene.remove();
  };
  destroy.sub = applySub;
  return destroy;
}

function exhibitHTML(x) {
  return `<article class="exh"><p class="principle">Exhibit No. ${esc(x.no)} · ${esc(x.principle)}</p><h2>${esc(x.name)}</h2><p class="tg">${esc(x.tag)}</p>
  <p><button type="button" class="btn" data-replay-modal="${esc(x.name)}">Prepare again in workshop →</button></p>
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
