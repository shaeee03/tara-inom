// Room 01 · Tara, Inom? — the invitation. A painted room (en-room) with a bench on the right; two glasses wait on it.
// Bring one glass to the other (drag, or press Enter on either) and they clink: "Tara, inom?". The way in is always open.
// Below: the hands behind three drinks, the question, three short readings that open on request, and the five rooms
// standing on the same painted table that returns in Room 05.
import T from '../../content.js';
import { el, esc, inline, still } from '../../core/dom.js';
import { sfx, unlock } from '../../core/audio.js';
import { extra } from '../../assets/extra.js';
import { paras, sprite } from './kit.js';

const ROOM = ['entrance', 'workshop', 'history', 'coffee', 'table'];
const SHELF = ['bar-tagayan', 'wk-jar', 'bar-basi', 'cf-jar-barako', 'cf-cup'];
// en-room.jpg, 3200×1800: the bench top runs x 1200–3140; glasses stand on it at y ≈ 1224. The wall left of x 1450 is kept for text.
const BENCH_Y = 1224, GLASS = { a: ['bar-tagayan', 2000, 196], b: ['bar-baso', 2470, 300] };

export function mount(host) {
  const P = T.p1, N = P.narrative; const pg = el('article', { class: 'room1' });
  const hands = N[4].match(/The hands[^.]*\./g) || [];
  const H = [['en-hands-coconut', 'Katas ng niyog', 'Coconut sap'], ['en-hands-rice', 'Palay at tubo', 'Rice and sugarcane'], ['en-hands-coffee', 'Kape', 'Coffee']];
  const room = extra('en-room');
  pg.innerHTML = `
  <section class="r1-open" aria-label="The invitation">
    <div class="r1-world"><img class="r1-bg" src="${room.file}" alt="A quiet room with capiz windows and an empty wooden bench." draggable="false">
      ${['a', 'b'].map(k => { const [id, x, h] = GLASS[k]; return `<button class="r1-glass ${k}" data-k="${k}" style="left:${x}px;top:${BENCH_Y - h}px;height:${h}px" aria-label="${k === 'a' ? 'A small shared glass' : 'A tall glass'}: bring it to the other glass to say Tara, inom?">${sprite(id)}</button>`; }).join('')}
      <div class="r1-cheer" aria-hidden="true">Tara, inom?</div>
    </div>
    <div class="r1-copy">
      <p class="r1-kick">${esc(P.entrance[0])} ${esc(P.entrance[1])}</p>
      <h1 class="r1-title">Tara, inom?</h1>
      <p class="r1-sub">${esc(P.subtitle)}</p>
      <p class="r1-hint" aria-live="polite">Bring one glass to the other.</p>
      <p class="r1-act"><a class="btn solid r1-enter" href="#workshop">Pumasok · enter the workshop</a><button class="linkish" data-go=".r1-hands">or read first ↓</button></p>
    </div>
  </section>

  <section class="r1-lede">
    <p class="r1-q">${esc(N[0])}</p>
    <div class="r1-lede-b">${paras(N.slice(1, 3), 2)}</div>
  </section>

  <section class="r1-hands" aria-label="The hands behind the drinks">
    <h2 class="r1-h">${esc(N[3])}</h2>
    ${H.map(([id, fil, en], i) => `<figure class="r1-hand ${i % 2 ? 'flip' : ''}"><img src="${extra(id).file}" alt="Hands: ${en.toLowerCase()}" loading="lazy">
      <figcaption><span class="r1-k">${fil} · ${en}</span><p>${esc(hands[i] || '')}</p></figcaption></figure>`).join('')}
    <div class="r1-after">${paras(N.slice(5, 7), 2)}</div>
  </section>

  <section class="r1-ask"><p>${esc(N[7])}</p><h2>${esc(N[8])}</h2></section>

  <section class="r1-more" aria-label="Before you enter">
    <div class="r1-tabs" role="tablist">
      <button role="tab" aria-selected="true" aria-controls="r1-t0">${sprite('wk-sap')}<b>About the exhibition</b><span>Sap, cane, rice and coffee, and what they become.</span></button>
      <button role="tab" aria-selected="false" aria-controls="r1-t1">${sprite('bar-cube')}<b>${esc(P.curator.h)}</b><span>A curator's note on something that does not last.</span></button>
      <button role="tab" aria-selected="false" aria-controls="r1-t2">${sprite('wk-jar')}<b>${esc(P.lensTitle)}</b><span>Mingei, and making special.</span></button>
    </div>
    <div class="r1-panels">
      <div role="tabpanel" id="r1-t0">
        <ol class="r1-becomes">${[['wk-sap', 'Coconut sap', ['bar-tuba', 'bar-lambanog'], 'tuba, lambanog'], ['wk-cane', 'Sugarcane', ['bar-basi'], 'basi'], ['wk-rice', 'Rice', ['bar-tapuy'], 'tapuy'], ['cf-jar-barako', 'Coffee', ['cf-cup'], 'the cups we hold']]
          .map(([a, an, bs, bn]) => `<li><span class="from">${sprite(a)}<b>${an}</b></span><span class="to">${bs.map(b => sprite(b)).join('')}<b>${bn}</b></span></li>`).join('')}</ol>
        ${paras(P.about.slice(0, 2), 2)}<details><summary>Read the rest</summary>${paras(P.about.slice(2), 2)}</details></div>
      <div role="tabpanel" id="r1-t1" hidden>${paras(P.curator.p.slice(0, 1), 1)}<p class="r1-pull">${esc(P.curator.p[1])}</p>${paras(P.curator.p.slice(2), 2)}</div>
      <div role="tabpanel" id="r1-t2" hidden><div class="r1-lenses"><div><h3>${esc(P.mingei.h)}</h3>${paras(P.mingei.p, 2)}</div><div><h3>${esc(P.special.h)}</h3>${paras(P.special.p.slice(0, 3), 2)}<p class="r1-pull sm">${esc(P.special.p[3])} ${esc(P.special.p[4])}</p></div></div></div>
    </div>
  </section>

  <section class="r1-journey" aria-label="The five rooms">
    <div class="r1-j-h"><h2>Five rooms, one table</h2><p>Begin anywhere. The glass on the left comes back at the end.</p></div>
    <div class="r1-table"><img class="tbl" src="${extra('tb-hapag').file}" alt="" draggable="false">
      ${P.journey.map((j, i) => `<a class="r1-stop" style="--x:${10 + i * 15}%;--h:${[7.5, 10.5, 11, 8.5, 6.5][i]}vw" href="#${ROOM[i]}">${sprite(SHELF[i])}<span class="lbl"><span class="n">${esc(j.n)}</span>${esc(j.t)}</span></a>`).join('')}</div>
    <ol class="r1-j-d">${P.journey.map((j, i) => `<li><a href="#${ROOM[i]}"><span class="n">${esc(j.n)}</span><b>${esc(j.t)}</b><span>${esc(j.d)}</span></a></li>`).join('')}</ol>
  </section>

  <section class="r1-coda"><p>${esc(P.transition[0])} ${esc(P.transition[1])}</p><p class="r1-pull">${esc(P.transition[2])}</p><a class="btn solid" href="#workshop">Tara, sa workshop →</a></section>`;
  host.append(pg);

  // ---- the opening scene: a painted room scaled to cover the screen, anchored so the bench always shows ----
  const open = pg.querySelector('.r1-open'), world = pg.querySelector('.r1-world'); let s = 1;
  const fit = () => {
    const vw = open.clientWidth, vh = open.clientHeight, narrow = vw / vh < 1.15; open.classList.toggle('narrow', narrow);
    if (narrow) { s = vw / 2150; world.style.transform = `translate(${-1100 * s}px,${vh - 1800 * s}px) scale(${s})`; }
    else { s = Math.max(vw / 3200, vh / 1800); const ox = Math.min(0, vw - 3180 * s); world.style.transform = `translate(${ox}px,${(vh - 1800 * s) / 2}px) scale(${s})`; }
  };
  const ro = new ResizeObserver(fit); ro.observe(open); fit();
  // ---- the invitation ----
  const ga = pg.querySelector('.r1-glass.a'), gb = pg.querySelector('.r1-glass.b'), hint = pg.querySelector('.r1-hint'); let clinked = false;
  const clink = () => {
    unlock(); sfx('clink'); open.classList.remove('clinked'); void open.offsetWidth; open.classList.add('clinked');
    if (!clinked) { clinked = true; hint.textContent = 'Tara! Someone is waiting behind the counter.'; pg.querySelector('.r1-enter').classList.add('ready'); }
  };
  [ga, gb].forEach(g => {
    let x0 = null, moved = 0;
    g.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; g.setPointerCapture(e.pointerId); g.classList.add('lift'); });
    g.addEventListener('pointermove', e => {
      if (x0 === null) return; const dx = (e.clientX - x0) / s; moved = Math.max(moved, Math.abs(dx)); g.style.translate = `${dx}px -18px`;
      const ra = ga.getBoundingClientRect(), rb = gb.getBoundingClientRect(); if (ra.right > rb.left + 6) { x0 = null; g.classList.remove('lift'); g.style.translate = ''; clink(); }
    });
    const up = () => { if (x0 === null) return; x0 = null; g.classList.remove('lift'); g.style.translate = ''; if (moved < 8) clink(); };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clink(); } });
  });
  // ---- reading: tabs, and a gentle reveal for each pair of hands (narrative movement only) ----
  pg.querySelector('.r1-tabs').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (!b) return; pg.querySelectorAll('.r1-tabs [role=tab]').forEach(x => x.setAttribute('aria-selected', x === b)); pg.querySelectorAll('.r1-panels [role=tabpanel]').forEach(p => p.hidden = p.id !== b.getAttribute('aria-controls')); sfx('page'); });
  pg.querySelectorAll('[data-go]').forEach(b => b.onclick = () => pg.querySelector(b.dataset.go).scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }));
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); } }), { threshold: .35 });
  if (still()) pg.querySelectorAll('.r1-hand').forEach(h => h.classList.add('seen')); else pg.querySelectorAll('.r1-hand').forEach(h => io.observe(h));
  return () => { ro.disconnect(); io.disconnect(); pg.remove(); };
}
