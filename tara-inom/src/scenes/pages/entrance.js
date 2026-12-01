// Room 01 · Tara, Inom? — arrival doorway & gesture invitation.
// Tight, gallery-paced statements (max 2–3 sentences per beat); extended curator essays open in the Curator's Note drawer.
import T from '../../content.js';
import { el, esc, inline, panel, still } from '../../core/dom.js';
import { sfx, unlock } from '../../core/audio.js';
import { extra } from '../../assets/extra.js';
import { paras, sprite } from './kit.js';

const ROOM = ['entrance', 'workshop', 'history', 'coffee', 'table'];
const SHELF = ['bar-tagayan', 'wk-jar', 'bar-basi', 'cf-jar-barako', 'cf-cup'];
const BENCH_Y = 1224, GLASS = { a: ['bar-tagayan', 2000, 196], b: ['bar-baso', 2470, 300] };

export function mount(host) {
  const P = T.p1, N = P.narrative;
  const pg = el('article', { class: 'room1' });
  const hands = N[4].match(/The hands[^.]*\./g) || [];
  const H = [
    ['en-hands-coconut', 'Katas ng niyog', 'Coconut sap'],
    ['en-hands-rice', 'Palay at tubo', 'Rice and sugarcane'],
    ['en-hands-coffee', 'Kape', 'Coffee'],
  ];
  const room = extra('en-room');

  pg.innerHTML = `
  <section class="r1-open" aria-label="The invitation">
    <div class="r1-world">
      <img class="r1-bg" src="${room.file}" alt="A quiet room with capiz windows and an empty wooden bench." draggable="false">
      ${['a', 'b'].map(k => {
        const [id, x, h] = GLASS[k];
        return `<button class="r1-glass ${k}" data-k="${k}" data-cursor="grab" style="left:${x}px;top:${BENCH_Y - h}px;height:${h}px" aria-label="${k === 'a' ? 'A small shared glass' : 'A tall glass'}: bring it to the other glass to say Tara, inom?">${sprite(id)}</button>`;
      }).join('')}
      <div class="r1-cheer" aria-hidden="true">Tara, inom?</div>
    </div>
    <div class="r1-scrim" aria-hidden="true"></div>
    <div class="r1-copy">
      <p class="r1-kick meta-k">Room 01 · ${esc(P.entrance[0])} ${esc(P.entrance[1])}</p>
      <h1 class="r1-title d">Tara, inom?</h1>
      <p class="r1-sub">${esc(P.subtitle)}</p>
      <p class="r1-hint" aria-live="polite">Bring one glass to the other.</p>
      <p class="r1-act">
        <a class="btn solid r1-enter" href="#workshop">Pumasok · enter the workshop</a>
        <button class="linkish" data-go=".r1-lede">or read first ↓</button>
      </p>
    </div>
  </section>

  <section class="r1-lede">
    <p class="r1-q d">${esc(N[0])}</p>
    <div class="r1-lede-b">
      ${paras(N.slice(1, 2), 2)}
      <p><button class="linkish" data-cur="exhibition">Read Curator’s Note →</button></p>
    </div>
  </section>

  <section class="r1-hands" aria-label="The hands behind the drinks">
    <div class="r1-hands-head">
      <p class="meta-k">Materials &amp; Makers</p>
      <h2 class="r1-h d">${esc(N[3])}</h2>
    </div>
    ${H.map(([id, fil, en], i) => `<figure class="r1-hand ${i % 2 ? 'flip' : ''}">
      <div class="r1-hand-media"><img src="${extra(id).file}" alt="Hands: ${en.toLowerCase()}" loading="lazy"></div>
      <figcaption><span class="meta-k r1-k">${fil} · ${en}</span><p class="d">${esc(hands[i] || '')}</p></figcaption>
    </figure>`).join('')}
  </section>

  <section class="r1-ask">
    <p class="meta-k">${esc(N[7])}</p>
    <h2 class="d">${esc(N[8])}</h2>
    <div class="r1-ask-note">
      <p>${esc(P.curator.p[1])}</p>
      <button class="linkish" data-cur="curator">Read Curator’s Note on craftsmanship &amp; art →</button>
    </div>
  </section>

  <section class="r1-more" aria-label="Before you enter">
    <div class="r1-more-head">
      <p class="meta-k">What materials become</p>
      <h2 class="d">From harvest to vessel</h2>
    </div>
    <ol class="r1-becomes">${[
      ['wk-sap', 'Coconut sap', ['bar-tuba', 'bar-lambanog'], 'tuba, lambanog'],
      ['wk-cane', 'Sugarcane', ['bar-basi'], 'basi'],
      ['wk-rice', 'Rice', ['bar-tapuy'], 'tapuy'],
      ['cf-jar-barako', 'Coffee', ['cf-cup'], 'the cups we hold'],
    ].map(([a, an, bs, bn]) => `<li><span class="from">${sprite(a)}<b>${an}</b></span><span class="to">${bs.map(b => sprite(b)).join('')}<b>${bn}</b></span></li>`).join('')}</ol>
    <div class="r1-lenses-bar">
      <button class="btn" data-cur="exhibition">About the exhibition</button>
      <button class="btn" data-cur="curator">${esc(P.curator.h)}</button>
      <button class="btn" data-cur="lens">${esc(P.lensTitle)}</button>
    </div>
  </section>

  <section class="r1-journey" aria-label="The five rooms">
    <div class="r1-j-h">
      <div><p class="meta-k">Exhibition Map</p><h2 class="d">Five rooms, one table</h2></div>
      <p>Begin anywhere. The glass on the left comes back at the end.</p>
    </div>
    <div class="r1-table"><img class="tbl" src="${extra('tb-hapag').file}" alt="" draggable="false">
      ${P.journey.map((j, i) => `<a class="r1-stop" style="--x:${10 + i * 15}%;--h:${[7.5, 10.5, 11, 8.5, 6.5][i]}vw" href="#${ROOM[i]}">${sprite(SHELF[i])}<span class="lbl"><span class="n num-tab">${esc(j.n)}</span>${esc(j.t)}</span></a>`).join('')}
    </div>
    <ol class="r1-j-d">${P.journey.map((j, i) => `<li><a href="#${ROOM[i]}"><span class="meta-k n">${esc(j.n)}</span><b>${esc(j.t)}</b><span>${esc(j.d)}</span></a></li>`).join('')}</ol>
  </section>

  <section class="r1-coda">
    <p>${esc(P.transition[0])} ${esc(P.transition[1])}</p>
    <p class="r1-pull d">${esc(P.transition[2])}</p>
    <a class="btn solid" href="#workshop">Tara, sa workshop →</a>
  </section>`;
  host.append(pg);

  // ---- Opening doorway scale + subtle pointer parallax ----
  const open = pg.querySelector('.r1-open'), world = pg.querySelector('.r1-world');
  const bgImg = pg.querySelector('.r1-bg');
  let s = 1;
  const fit = () => {
    const vw = open.clientWidth, vh = open.clientHeight, narrow = vw / vh < 1.15;
    open.classList.toggle('narrow', narrow);
    if (narrow) {
      s = vw / 2150;
      world.style.transform = `translate(${-1100 * s}px,${vh - 1800 * s}px) scale(${s})`;
    } else {
      s = Math.max(vw / 3200, vh / 1800);
      const ox = Math.min(0, vw - 3180 * s);
      world.style.transform = `translate(${ox}px,${(vh - 1800 * s) / 2}px) scale(${s})`;
    }
  };
  const ro = new ResizeObserver(fit); ro.observe(open); fit();

  const onMoveParallax = e => {
    if (still() || open.classList.contains('narrow')) return;
    const rx = (e.clientX / innerWidth - 0.5) * 14;
    const ry = (e.clientY / innerHeight - 0.5) * 8;
    bgImg.style.transform = `translate(${-rx * 0.5}px, ${-ry * 0.5}px) scale(1.015)`;
    ga.style.transform = `translate(${rx * 0.4}px, ${ry * 0.25}px)`;
    gb.style.transform = `translate(${rx * 0.45}px, ${ry * 0.3}px)`;
  };
  open.addEventListener('pointermove', onMoveParallax);

  // ---- Two-glass toast ----
  const ga = pg.querySelector('.r1-glass.a'), gb = pg.querySelector('.r1-glass.b'), hint = pg.querySelector('.r1-hint');
  let clinked = false;
  const clink = () => {
    unlock(); sfx('clink'); open.classList.remove('clinked'); void open.offsetWidth; open.classList.add('clinked');
    if (!clinked) {
      clinked = true;
      hint.textContent = 'Tara! Someone is waiting behind the counter.';
      pg.querySelector('.r1-enter').classList.add('ready');
    }
  };
  [ga, gb].forEach(g => {
    let x0 = null, moved = 0;
    g.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; g.setPointerCapture(e.pointerId); g.classList.add('lift'); });
    g.addEventListener('pointermove', e => {
      if (x0 === null) return;
      const dx = (e.clientX - x0) / s;
      moved = Math.max(moved, Math.abs(dx));
      g.style.translate = `${dx}px -18px`;
      const ra = ga.getBoundingClientRect(), rb = gb.getBoundingClientRect();
      if (ra.right > rb.left + 6) { x0 = null; g.classList.remove('lift'); g.style.translate = ''; clink(); }
    });
    const up = () => { if (x0 === null) return; x0 = null; g.classList.remove('lift'); g.style.translate = ''; if (moved < 8) clink(); };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clink(); } });
  });

  // ---- Curator's Note drawers ----
  const openNote = kind => {
    sfx('page');
    if (kind === 'curator') {
      panel(`Curator’s Note · ${P.curator.h}`, `<div class="exh"><p class="principle">Room 01 · Curatorial Essay</p><h2>${esc(P.curator.h)}</h2>${paras(P.curator.p, 2)}<h3>${esc(N[5] ? 'The Shared Thread' : '')}</h3>${paras(N.slice(5, 7), 2)}</div>`, 'reader');
    } else if (kind === 'lens') {
      panel(`Curator’s Note · ${P.lensTitle}`, `<div class="exh"><p class="principle">Theoretical Framework</p><h2>${esc(P.lensTitle)}</h2><h3>${esc(P.mingei.h)}</h3>${paras(P.mingei.p, 2)}<h3>${esc(P.special.h)}</h3>${paras(P.special.p, 2)}</div>`, 'reader');
    } else {
      panel('Curator’s Note · About the Exhibition', `<div class="exh"><p class="principle">Room 01 · Exhibition Overview</p><h2>Tara, Inom?</h2><p class="tg">${esc(P.subtitle)}</p>${paras(N.slice(1, 3), 2)}<h3>Materials &amp; Transformations</h3>${paras(P.about, 2)}</div>`, 'reader');
    }
  };
  pg.querySelectorAll('[data-cur]').forEach(b => b.onclick = () => openNote(b.dataset.cur));
  pg.querySelectorAll('[data-go]').forEach(b => b.onclick = () => pg.querySelector(b.dataset.go)?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }));

  const io = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); }
  }), { threshold: 0.25 });
  if (still()) pg.querySelectorAll('.r1-hand').forEach(h => h.classList.add('seen'));
  else pg.querySelectorAll('.r1-hand').forEach(h => io.observe(h));

  return () => { ro.disconnect(); io.disconnect(); open.removeEventListener('pointermove', onMoveParallax); pg.remove(); };
}
