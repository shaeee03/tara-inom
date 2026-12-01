// Room 01 · Tara, Inom? — arrival doorway, gesture invitation, and interactive Material Transformation Exhibit.
import T from '../../content.js';
import { el, esc, panel, still } from '../../core/dom.js';
import { sfx, unlock } from '../../core/audio.js';
import { extra } from '../../assets/extra.js';
import { paras, sprite, roomSeq } from './kit.js';

const ROOM = ['entrance', 'workshop', 'history', 'coffee', 'table'];
const SHELF = ['bar-tagayan', 'wk-jar', 'bar-basi', 'cf-jar-barako', 'cf-cup'];
const BENCH_Y = 1224, GLASS = { a: ['bar-tagayan', 2000, 196], b: ['bar-baso', 2470, 300] };

// Interactive Material Transformation Exhibit data (strictly grounded in documented exhibition content)
const MATERIALS = [
  {
    id: 'coconut',
    sprite: 'wk-sap',
    name: 'Coconut sap',
    fil: 'Katas ng niyog',
    principle: 'Transformation & Technique',
    routes: [
      {
        id: 'tuba',
        label: 'Fermentation → Tuba',
        process: 'Fermentation (Pagbuburo)',
        vessel: 'bar-tuba',
        result: 'Tuba',
        region: 'Across coconut regions, including the Visayas',
        note: 'Fresh sap collected in bamboo containers ferments naturally in earthen jars, becoming milky pale tuba — documented in Pigafetta’s 1521 chronicle.',
        cta: { label: 'Ferment tuba in Room 02 →', href: '#workshop' },
      },
      {
        id: 'lambanog',
        label: 'Distillation → Lambanog',
        process: 'Distillation (Pagdadalisay)',
        vessel: 'bar-lambanog',
        result: 'Lambanog',
        region: 'Southern Tagalog (Quezon, Laguna, Batangas)',
        note: 'Passing fermented coconut wine through a still separates volatile spirits by heat, yielding clear lambanog from the very same palm sap.',
        cta: { label: 'Distil lambanog in Room 02 →', href: '#workshop' },
      },
      {
        id: 'bahalina',
        label: 'Maturation → Bahalina',
        process: 'Aging with barok (Pagpapahinog)',
        vessel: 'bar-bahalina',
        result: 'Bahalina',
        region: 'Visayan traditions',
        note: 'Resting fermented tuba with tannin-rich barok mangrove bark over months deepens its color to reddish-brown.',
        cta: { label: 'Age bahalina in Room 02 →', href: '#workshop' },
      },
    ],
  },
  {
    id: 'sugarcane',
    sprite: 'wk-cane',
    name: 'Sugarcane',
    fil: 'Tubo',
    principle: 'Medium & Cultural Identity',
    routes: [
      {
        id: 'basi',
        label: 'Fermentation → Basi',
        process: 'Crushed & fermented (Pagbuburo)',
        vessel: 'bar-basi',
        result: 'Basi',
        region: 'Ilocos',
        note: 'Pressed sugarcane juice fermented in burnay jars becomes reddish-amber basi — central enough to Ilocano livelihoods to spark the 1807 Basi Revolt.',
        cta: { label: 'Read the 1807 story in Room 03 →', href: '#history' },
      },
    ],
  },
  {
    id: 'rice',
    sprite: 'wk-rice',
    name: 'Rice',
    fil: 'Palay',
    principle: 'Ritual & Reinterpretation',
    routes: [
      {
        id: 'tapuy',
        label: 'Starter & fermentation → Tapuy',
        process: 'Fermentation with bubod (Pagbuburo)',
        vessel: 'bar-tapuy',
        result: 'Tapuy',
        region: 'Cordillera and neighboring regions',
        note: 'Cooked glutinous rice inoculated with traditional fermentation starter transforms a daily staple into ceremonial pale rice wine.',
        cta: { label: 'Craft tapuy in Room 02 →', href: '#workshop' },
      },
    ],
  },
  {
    id: 'coffee',
    sprite: 'cf-jar-barako',
    name: 'Coffee',
    fil: 'Kape',
    principle: 'Origin & Contemporary Expression',
    routes: [
      {
        id: 'cups',
        label: 'Roast, grind & pour → The cups we hold',
        process: 'Roasting, grinding & pour-over',
        vessel: 'cf-cup',
        result: 'Philippine Coffee',
        region: 'Batangas, Benguet, Sagada, Mt. Apo, Cavite, Iloilo',
        note: 'Cultivated cherries across upland and lowland microclimates are roasted, ground, and poured — linking agricultural craft to contemporary café culture.',
        cta: { label: 'Brew at the Coffee Bench →', href: '#coffee' },
      },
    ],
  },
];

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
    <div class="r1-stage">
      <div class="r1-world">
        <img class="r1-bg" src="${room.file}" alt="A quiet room with capiz windows and an empty wooden bench." draggable="false">
        ${['a', 'b'].map(k => {
          const [id, x, h] = GLASS[k];
          return `<button class="r1-glass ${k}" data-k="${k}" data-cursor="grab" style="left:${x}px;top:${BENCH_Y - h}px;height:${h}px" aria-label="${k === 'a' ? 'A small shared glass' : 'A tall glass'}: bring it to the other glass to say Tara, inom?">${sprite(id)}</button>`;
        }).join('')}
        <div class="r1-cheer" aria-hidden="true">
          <span class="r1-cheer-k">Spirits of the Archipelago</span>
          <b class="d">Tara, inom?</b>
          <span class="r1-cheer-sub">May naghihintay sa loob · A table is ready</span>
        </div>
      </div>
    </div>
    <div class="r1-scrim" aria-hidden="true"></div>
    <div class="r1-copy">
      <p class="r1-kick meta-k">Room 01 · ${esc(P.entrance[0])} ${esc(P.entrance[1])}</p>
      <h1 class="r1-title d">Tara, inom?</h1>
      <p class="r1-sub">${esc(P.subtitle)}</p>
      <p class="r1-hint" aria-live="polite">Bring one glass to the other, or step inside.</p>
      <div class="r1-modes" role="group" aria-label="Choose how to enter the workshop">
        <a class="btn solid r1-enter r1-mode" href="#workshop/guided">
          <span>Matuto Muna</span>
          <small>Guided Experience →</small>
        </a>
        <a class="btn r1-mode" href="#workshop/freepour">
          <span>Ikaw Naman</span>
          <small>Free Pour →</small>
        </a>
      </div>
      <p class="r1-act">
        <button class="linkish" data-go=".r1-lede">Read overview ↓</button>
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

  <section class="r1-more" aria-label="Material transformation exhibit">
    <div class="r1-more-head">
      <p class="meta-k">Interactive Material Index</p>
      <h2 class="d">From harvest to vessel</h2>
      <p class="r1-more-sub">Select a raw agricultural material to trace how technique turns everyday harvest into distinct cultural vessels.</p>
    </div>

    <div class="r1-tx">
      <div class="r1-tx-tabs" role="tablist" aria-label="Agricultural materials">
        ${MATERIALS.map((m, i) => `<button class="r1-tx-tab" role="tab" data-mat-idx="${i}" aria-selected="${i === 0}" aria-controls="r1-tx-panel">
          <span class="r1-tx-ico">${sprite(m.sprite)}</span>
          <span class="r1-tx-lbl"><b>${esc(m.name)}</b><small>${esc(m.fil)}</small></span>
        </button>`).join('')}
      </div>

      <div class="r1-tx-stage" id="r1-tx-panel" role="tabpanel" aria-live="polite"></div>
    </div>

    <div class="r1-lenses-inline">
      <span class="meta-k">Curatorial essays:</span>
      <button class="linkish" data-cur="exhibition">About the exhibition</button>
      <span class="sep" aria-hidden="true">·</span>
      <button class="linkish" data-cur="curator">${esc(P.curator.h)}</button>
      <span class="sep" aria-hidden="true">·</span>
      <button class="linkish" data-cur="lens">${esc(P.lensTitle)}</button>
    </div>
  </section>

  <section class="r1-journey" aria-label="The five rooms">
    <div class="r1-j-h">
      <div><p class="meta-k">Exhibition Map</p><h2 class="d">Five rooms, one table</h2></div>
      <p>Begin anywhere. The glass on the left returns at the end.</p>
    </div>
    <div class="r1-table"><img class="tbl" src="${extra('tb-hapag').file}" alt="" draggable="false">
      ${P.journey.map((j, i) => `<a class="r1-stop" style="--x:${10 + i * 15}%;--h:${[7.5, 10.5, 11, 8.5, 6.5][i]}vw" href="#${ROOM[i]}">${sprite(SHELF[i])}<span class="lbl"><span class="n num-tab">${esc(j.n)}</span>${esc(j.t)}</span></a>`).join('')}
    </div>
    <ol class="r1-j-d">${P.journey.map((j, i) => `<li><a href="#${ROOM[i]}"><span class="meta-k n">${esc(j.n)}</span><b>${esc(j.t)}</b><span>${esc(j.d)}</span></a></li>`).join('')}</ol>
  </section>

  <section class="r1-coda">
    <p>${esc(P.transition[0])} ${esc(P.transition[1])}</p>
    <p class="r1-pull d">${esc(P.transition[2])}</p>
    <div class="r1-coda-modes">
      <a class="btn solid r1-mode" href="#workshop/guided"><span>Matuto Muna</span><small>Guided Experience →</small></a>
      <a class="btn r1-mode" href="#workshop/freepour"><span>Ikaw Naman</span><small>Free Pour →</small></a>
    </div>
  </section>
  ${roomSeq({ next: { id: 'workshop', n: '02', t: 'Ang Sining ng Pagtitimpla' } })}`;
  host.append(pg);

  // ---- Interactive Material Transformation controller ----
  let matIdx = 0, routeIdx = 0;
  const stagePanel = pg.querySelector('#r1-tx-panel');
  const tabs = [...pg.querySelectorAll('.r1-tx-tab')];
  function renderMaterial(animate = false) {
    const m = MATERIALS[matIdx];
    const r = m.routes[routeIdx] || m.routes[0];
    tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === matIdx)));
    stagePanel.innerHTML = `
      <div class="r1-tx-visual ${animate ? 'morphing' : ''}">
        <figure class="r1-tx-node from">
          <div class="r1-tx-spr">${sprite(m.sprite)}</div>
          <figcaption><span class="meta-k">Raw Harvest</span><b>${esc(m.name)}</b></figcaption>
        </figure>
        <div class="r1-tx-trace">
          <span class="r1-tx-proc">${esc(r.process)}</span>
          <span class="r1-tx-arrow" aria-hidden="true">→</span>
          ${m.routes.length > 1 ? `<div class="r1-tx-forks" role="group" aria-label="Transformation paths for ${esc(m.name)}">
            ${m.routes.map((rt, ri) => `<button type="button" class="r1-fork ${ri === routeIdx ? 'on' : ''}" data-fork="${ri}">${esc(rt.result)}</button>`).join('')}
          </div>` : ''}
        </div>
        <figure class="r1-tx-node to">
          <div class="r1-tx-spr">${sprite(r.vessel)}</div>
          <figcaption><span class="meta-k">Resulting Vessel</span><b>${esc(r.result)}</b></figcaption>
        </figure>
      </div>
      <div class="r1-tx-info">
        <p class="meta-k">${esc(m.principle)} · ${esc(r.region)}</p>
        <h3 class="d">${esc(m.name)} → ${esc(r.result)}</h3>
        <p>${esc(r.note)}</p>
        <div class="r1-tx-act">
          <a class="btn solid" href="${esc(r.cta.href)}">${esc(r.cta.label)}</a>
        </div>
      </div>`;
    stagePanel.querySelectorAll('[data-fork]').forEach(b => {
      b.onclick = () => {
        routeIdx = +b.dataset.fork;
        sfx('tap');
        renderMaterial(true);
      };
    });
  }
  tabs.forEach(t => {
    t.onclick = () => {
      matIdx = +t.dataset.matIdx;
      routeIdx = 0;
      sfx('tap');
      renderMaterial(true);
    };
  });
  renderMaterial(false);

  // ---- Opening doorway scale + subtle pointer parallax ----
  const open = pg.querySelector('.r1-open'), stageBox = pg.querySelector('.r1-stage'), world = pg.querySelector('.r1-world');
  const bgImg = pg.querySelector('.r1-bg');
  const ga = pg.querySelector('.r1-glass.a'), gb = pg.querySelector('.r1-glass.b'), hint = pg.querySelector('.r1-hint');
  let s = 1;
  const fit = () => {
    const vw = open.clientWidth, vh = open.clientHeight, narrow = vw / vh < 1.15;
    open.classList.toggle('narrow', narrow);
    const sw = stageBox.clientWidth || vw;
    const sh = stageBox.clientHeight || vh;
    if (narrow) {
      s = Math.max(sw / 1720, sh / 1380);
      const ox = Math.max(sw - 3200 * s, Math.min(0, sw * 0.5 - 2235 * s));
      const oy = Math.max(sh - 1800 * s, Math.min(0, sh - 1560 * s));
      world.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${s.toFixed(4)})`;
    } else {
      s = Math.max(sw / 3200, sh / 1800);
      const ox = Math.min(0, sw - 3180 * s);
      world.style.transform = `translate(${ox.toFixed(1)}px,${((sh - 1800 * s) / 2).toFixed(1)}px) scale(${s.toFixed(4)})`;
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
      panel(`Curator’s Note · ${P.curator.h}`, `<div class="exh"><p class="principle">Room 01 · Curatorial Essay</p><h2>${esc(P.curator.h)}</h2>${paras(P.curator.p, 2)}<h3>The Shared Thread</h3>${paras(N.slice(5, 7), 2)}</div>`, 'reader');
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
  }), { threshold: 0.2 });
  if (still()) pg.querySelectorAll('.r1-hand').forEach(h => h.classList.add('seen'));
  else pg.querySelectorAll('.r1-hand').forEach(h => io.observe(h));

  return () => { ro.disconnect(); io.disconnect(); open.removeEventListener('pointermove', onMoveParallax); pg.remove(); };
}
