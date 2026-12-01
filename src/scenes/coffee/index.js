// Room 04 · Mula Tagay Hanggang Tasa — integrated top editorial subnav, coffee bench, Papakape archive, Memory Studio.
import T from '../../content.js';
import { el, esc, md, panel, inline, $ } from '../../core/dom.js';
import { createStage } from '../../core/stage.js';
import { img } from '../../core/assets.js';
import { ambience, sfx } from '../../core/audio.js';
import { kit, caption } from '../../components/kit.js';
import { mountBench } from './bench.js';
import { mountPapakape } from './papakape.js';
import { mountStudio } from './studio.js';

export function mount(host, sub) {
  host.innerHTML = '';
  const room = el('div', { class: 'room coffee-room' });
  host.append(room);
  const nav = el('nav', { class: 'subnav', 'aria-label': 'Room 04 sections' },
    `<div class="subnav-links">
      <a href="#coffee" data-v=""><span>Mula sa Kamay</span><small>Coffee bench</small></a>
      <a href="#coffee/papakape" data-v="papakape"><span>Mula sa Alaala</span><small>Papakape</small></a>
      <a href="#coffee/studio" data-v="studio"><span>Ano ang Lasa ng Alaala Mo?</span><small>Memory Studio</small></a>
    </div>
    <div class="subnav-end">
      <button class="linkish" data-room>Read Curator’s Note →</button>
      <button type="button" class="subnav-toggle" aria-expanded="true" aria-label="Collapse or expand section navigation">Hide bar ▴</button>
    </div>`);
  room.append(nav);
  const toggleBtn = nav.querySelector('.subnav-toggle');
  const setCollapsed = next => {
    nav.classList.toggle('collapsed', next);
    toggleBtn.setAttribute('aria-expanded', String(!next));
    toggleBtn.textContent = next ? 'Room sections ▾' : 'Hide bar ▴';
  };
  toggleBtn.onclick = () => { sfx('tap'); setCollapsed(!nav.classList.contains('collapsed')); };
  nav.querySelector('[data-room]').onclick = () => { sfx('page'); panel('Room 04 · Mula Tagay Hanggang Tasa', roomHTML(), 'reader'); };

  let view = null, stop = null;
  const show = v => {
    v = v || ''; if (v === view) return;
    stop && stop(); stop = null; view = v;
    room.dataset.view = v || 'bench';
    if (v) setCollapsed(false);
    room.querySelector('.view')?.remove(); $('.find')?.remove();
    nav.querySelectorAll('a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const box = el('div', { class: 'view' });
    room.append(box); scrollTo(0, 0);
    if (v === 'papakape') stop = mountPapakape(box);
    else if (v === 'studio') stop = mountStudio(box);
    else stop = bench(box);
  };
  show(sub); ambience('coffee');

  const cleanup = () => { stop && stop(); $('.find')?.remove(); document.querySelector('.latte')?.remove(); ambience(null); room.remove(); };
  cleanup.sub = show;
  return cleanup;
}

function bench(box) {
  const scene = el('section', { class: 'scene coffee', 'aria-label': 'The coffee bench' });
  box.append(scene);
  const WIDE = { bench: [160, 100, 3040, 1710], jars: [160, 100, 3040, 1710], brew: [160, 100, 3040, 1710] };
  const TALL = { bench: [160, 100, 3040, 1710], jars: [860, 320, 2260, 1180], brew: [960, 800, 2140, 1000] };
  const stage = createStage(scene, { worlds: { wide: [3200, 1800], tall: [3200, 1800] }, shots: { wide: WIDE, tall: TALL }, start: 'bench' });
  stage.world.prepend(el('img', { class: 'room-bg', src: img('cf-bg'), alt: '', draggable: 'false' }));

  const cam = el('div', { class: 'bench-cam', role: 'group', 'aria-label': 'Coffee bench view' },
    `<button type="button" data-cam="bench" aria-pressed="true">Full Bench</button>
     <button type="button" data-cam="jars" aria-pressed="false">Jars &amp; Grinder</button>
     <button type="button" data-cam="brew" aria-pressed="false">Pour &amp; Serve</button>`);
  scene.append(cam);
  cam.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      sfx('tap');
      stage.go(b.dataset.cam);
      cam.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    };
  });

  const K = kit(stage);
  const ctx = { stage, scene, K };
  ctx.say = caption(stage, { wide: [900, 260, 860, 300], tall: [900, 260, 860, 300] });
  ctx.card = (html, actions = []) => {
    let c = $('.find');
    if (!c) { c = el('div', { class: 'find light', role: 'status' }); document.body.append(c); }
    c.className = 'find light on';
    c.innerHTML = `${html}<div class="row">${actions.map((a, i) => `<button class="${i ? 'linkish' : 'btn solid'}" data-a="${i}">${esc(a[0])}</button>`).join('')}</div>`;
    c.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { c.classList.remove('on'); actions[+b.dataset.a][1](); });
  };
  const stopB = mountBench(ctx);
  return () => { stopB(); stage.destroy(); scene.remove(); };
}

function roomHTML() {
  const P = T.p4;
  const c = P.coffees.map(x => `<h4>${esc(x.no)} · ${esc(x.name)}</h4><p class="tagline">${esc(x.tag)}</p>${x.origin.map(l => `<p>${inline(l)}</p>`).join('')}`).join('');
  return md(P.entrance) + md(P.act1) + md(P.collectionIntro) + c + md(P.coffeeClose) + md(P.sensory) + md(P.act2) + md(P.latte) + md(P.act3) + md(P.papakapeClose) + md(P.studio.slice(0, 6)) + md(P.return);
}
