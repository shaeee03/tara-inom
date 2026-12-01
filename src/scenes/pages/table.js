// Room 05 · Sandali Lang, Maupo Ka Muna — the intimate closing table.
// Centers on pulling in the chair, inspecting the visitor's creations on tb-hapag, writing a reflection note,
// and sharing the closing two-glass toast. Extended essays live in Curator's Note drawers.
import T from '../../content.js';
import { el, esc, inline, md, panel, still } from '../../core/dom.js';
import { state, save } from '../../core/state.js';
import { MANIFEST } from '../../assets/manifest.js';
import { extra } from '../../assets/extra.js';
import { sfx, unlock } from '../../core/audio.js';
import { thumbURL } from '../../core/thumbs.js';
import { collect, openJournal, printJournal, saveJournal } from '../../core/journal.js';
import { drinkCanvas } from '../../components/artwork.js';
import { paras, parts, find, sprite, go, roomSeq, curatorsHTML } from './kit.js';

const BOTTLE = { Tuba: 'bar-tuba', Lambanog: 'bar-lambanog', Bahalina: 'bar-bahalina', Basi: 'bar-basi', Tapuy: 'bar-tapuy', Laksoy: 'bar-laksoy', Kinutil: 'bar-tuba', Mangganog: 'bar-coupe' };
const ARTS = [
  ['wk-sap', 'workshop', 'Sap became tuba in the burnay jar.'],
  ['wk-still', 'workshop', 'Fire and a still drew out lambanog.'],
  ['bar-mixglass', 'workshop', 'You composed a drink at the bar.'],
  ['pk-tahoat', 'coffee/papakape', 'Papakape turned taho into coffee.'],
  ['wk-jar', 'history', 'Basi carried a people’s history.'],
  ['bar-tagayan', 'history', 'One glass, passed around a table.'],
];
const VIEW = { y0: 650, h: 1150 }, STAND = (1800 - 1418) / VIEW.h * 100;
const BENCH = { x0: 1300, w: 1900, y0: 700, h: 800 }, bx = x => (x - BENCH.x0) / BENCH.w * 100;

export function mount(host) {
  const P = T.p5;
  const pg = el('article', { class: 'room5' });
  const Q = parts(P.question), H = parts(P.hapag), arts = Q.filter(p => p.level === 3);
  const qa = P.question.slice(1, P.question.indexOf('---'));
  const qEnd = P.question.slice(P.question.lastIndexOf('---') + 1);
  const hl = P.hands, cl = P.closing.slice(1), E = P.entrance;
  const HANDS = [
    ['tb-hands-harvest', 'Pag-aani', 'Harvest', hl[4]],
    ['tb-hands-sap', 'Pagkuha ng katas', 'Gathering sap', hl[5]],
    ['tb-hands-roast', 'Pagsangag', 'Roasting', hl[6]],
    ['tb-hands-pour', 'Pagsasalin', 'Pouring for someone', hl[7]],
  ];
  const opt = (H.find(p => /Would you like/.test(p.h))?.lines || []).filter(l => l.startsWith('[Option')).map(l => l.slice(9, -1).trim());

  pg.innerHTML = `
  <section class="r5-open" aria-label="Take a seat">
    <div class="r5-o-copy">
      <p class="meta-k r5-k">Room 05 · Closing Table</p>
      <h1 class="d">${esc(E[0].replace('# ', ''))}</h1>
      <p class="r5-tag">${esc(E[1].replace(/\*/g, ''))}</p>
      <p class="r5-o-hint" aria-live="polite">Pull the chair closer.</p>
      <div class="r5-o-more">
        <p>${esc(E[2])} ${esc(E[8])}</p>
        <p class="r5-o-q d">${esc(E[10])} <b>${esc(E[11].replace(/\*/g, ''))}</b></p>
        <div class="r5-act">
          <button class="btn solid" data-go="#hapag">Tingnan ang hapag ↓</button>
          <button class="linkish" data-note="question">Read Curator’s Note →</button>
        </div>
      </div>
    </div>
    <div class="r5-o-scene">
      <button class="r5-chair" data-cursor="grab" aria-label="An empty chair. Pull it closer to sit down (Enter)."><img src="${extra('tb-chair').file}" alt="" draggable="false"></button>
      <i class="r5-floor" aria-hidden="true"></i>
    </div>
  </section>

  <section class="r5-hapag" id="hapag">
    <div class="r5-hh">
      <p class="meta-k r5-num">I · Ang Hapag Natin</p>
      <h2 class="d">${esc(P.hapag[0].replace('# ', ''))}</h2>
      <p class="r5-tag">${esc(P.hapag[1].replace(/\*/g, ''))}</p>
    </div>
    <div class="r5-tw">
      <img class="tbl" src="${extra('tb-hapag').file}" alt="A long wooden table under a capiz window, with an empty chair at the end." draggable="false">
      <div class="r5-objs" role="list"></div>
    </div>
    <div class="r5-under">
      <div class="r5-label paper-surface" aria-live="polite"></div>
      <div class="r5-hp">
        <p class="r5-pull d">${esc(P.hapag[7])} ${esc(P.hapag[8])}</p>
        <p>${esc(P.hapag[2])} ${esc(P.hapag[3])}</p>
        <button class="linkish" data-note="question">Six ways craft becomes art →</button>
      </div>
    </div>
  </section>

  <section class="r5-hands">
    <div class="r5-hands-head">
      <p class="meta-k r5-num">II · The Hands</p>
      <h2 class="d">${esc(hl[0].replace('# ', ''))}</h2>
      <p class="r5-tag">${esc(hl[1].replace(/\*/g, ''))}</p>
    </div>
    <div class="r5-hands-grid">
      ${HANDS.map(([id, fil, en, line]) => `<figure class="r5-hand">
        <img src="${extra(id).file}" alt="Hands: ${en.toLowerCase()}" loading="lazy">
        <figcaption><span class="meta-k r5-hk">${fil} · ${en}</span><p class="d">${esc(line || '')}</p></figcaption>
      </figure>`).join('')}
    </div>
    <p class="r5-pull center d">${esc(hl[10])} ${esc(hl[11])}</p>
  </section>

  <section class="r5-journal" id="journal5">
    <p class="meta-k r5-num">III · Your Archive</p>
    <h2 class="d">${esc(P.journal[0].replace('# ', ''))}</h2>
    <p class="r5-tag">${esc(P.journal[1].replace(/\*/g, ''))}</p>
    <div class="r5-jstrip"></div>
    <div class="r5-jcount"></div>
    <div class="r5-act">
      <button class="btn solid" data-journal>Open my journal</button>
      <button class="btn" data-print>Print it</button>
      <button class="btn" data-save>Save it as a file</button>
    </div>
  </section>

  <section class="r5-leave" id="leave">
    <div>
      <p class="meta-k r5-num">IV · Leave a Note</p>
      <h2 class="d">${esc(find(H, 'Leave Something').h)}</h2>
      <p>${esc(find(H, 'Leave Something').lines.slice(0, 2).join(' '))}</p>
      <p class="src">Kept in this browser only.</p>
    </div>
    <form class="r5-form paper-surface">
      ${H.filter(p => p.level === 3 && p.lines.some(l => /text field/i.test(l))).map((p, i) => `<label><span>${esc(p.h)}</span><textarea rows="2" name="f${i}" ${i < 2 ? 'required' : ''} maxlength="400"></textarea></label>`).join('')}
      <fieldset><legend>Where should it rest?</legend>${opt.map((l, i) => `<label class="opt"><input type="radio" name="share" value="${i}" ${i ? 'checked' : ''}> ${i ? 'Set it on the table below, without my name' : esc(l)}</label>`).join('')}</fieldset>
      <button class="btn solid">Iwan ang aking kuwento</button>
      <div class="r5-thanks" hidden>${paras(find(H, 'After Leaving').lines, 3)}</div>
    </form>
    <div class="r5-shared"><h3>Sa ibabaw ng mesa</h3><div class="notes"></div></div>
  </section>

  <section class="r5-final" aria-label="The last toast">
    <div class="r5-bench">
      <img src="${extra('en-room').file}" alt="The bench from the entrance, with the same two glasses." draggable="false">
      <button class="glass a" data-cursor="grab" style="left:${bx(2000)}%;height:${196 / BENCH.h * 100}%" aria-label="The small shared glass: bring it to the other glass, or press Enter">${sprite('bar-tagayan')}</button>
      <button class="glass b" data-cursor="grab" style="left:${bx(2470)}%;height:${300 / BENCH.h * 100}%" aria-label="The tall glass: press Enter to clink">${sprite('bar-baso')}</button>
    </div>
    <div class="r5-fcopy">
      <p class="slow d">${cl.slice(-4, -1).map(esc).join(' · ')}</p>
      <p class="r5-hint" aria-live="polite">The same two glasses from the entrance. Bring one to the other.</p>
      <p class="r5-last d">${esc(cl[cl.length - 1].replace(/\*/g, ''))}</p>
      <p><button class="linkish" data-note="closing">Read The Art of Lingering →</button></p>
    </div>
  </section>

  <footer class="r5-end">
    <p class="r5-pull d">${esc(P.final[4])} ${esc(P.final[5])}</p>
    <div class="r5-act">
      <a class="btn solid" href="#entrance">Balik sa simula</a>
      <button class="btn" data-journal>Open my journal</button>
      <button class="btn" data-curators>Meet the curators</button>
      <button class="btn" data-read>Explore our sources</button>
    </div>
    ${roomSeq({ prev: { id: 'coffee', n: '04', t: 'Mula Tagay Hanggang Tasa' } })}
  </footer>`;
  host.append(pg);

  let alive = true;
  const timers = new Set();
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); alive && f(); }, ms); timers.add(t); };
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); } }), { threshold: 0.25 });
  if (still()) pg.querySelectorAll('.r5-hand').forEach(f => f.classList.add('seen'));
  else pg.querySelectorAll('.r5-hand').forEach(f => io.observe(f));

  // ---- Curator's Note drawers for Room 05 essays ----
  pg.querySelectorAll('[data-note]').forEach(b => {
    b.onclick = () => {
      sfx('page');
      if (b.dataset.note === 'question') {
        const artsList = arts.map((a, i) => `<li><b>${i + 1}. ${esc(a.h)}</b> — ${inline(a.lines.filter(Boolean)[0] || '')} (${esc(ARTS[i][2])})</li>`).join('');
        panel(`Curator’s Note · ${P.question[0].replace('# ', '')}`, `<div class="exh"><p class="principle">Room 05 · Curatorial Essay</p><h2>${esc(P.question[0].replace('# ', ''))}</h2>${paras(qa, 2)}<h3>Six Ways Craft Approaches Art</h3><ul>${artsList}</ul>${paras(qEnd, 2)}</div>`, 'reader');
      } else {
        panel(`Curator’s Note · ${P.closing[0].replace('# ', '')}`, `<div class="exh"><p class="principle">Room 05 · Closing Essay</p><h2>${esc(P.closing[0].replace('# ', ''))}</h2>${paras(cl, 3)}${paras(P.final.slice(2, 4), 2)}</div>`, 'reader');
      }
    };
  });

  // ---- Pull chair closer ----
  const open = pg.querySelector('.r5-open'), chair = pg.querySelector('.r5-chair');
  const sit = () => {
    if (open.classList.contains('seated')) return;
    unlock(); sfx('wood'); chair.style.translate = ''; open.classList.add('seated');
    pg.querySelector('.r5-o-hint').textContent = 'Maupo ka muna.';
    chair.setAttribute('aria-label', 'The chair, pulled in.');
  };
  {
    let x0 = null, y0 = 0, moved = 0;
    chair.addEventListener('pointerdown', e => { if (open.classList.contains('seated')) return; x0 = e.clientX; y0 = e.clientY; moved = 0; chair.setPointerCapture(e.pointerId); chair.classList.add('lift'); });
    chair.addEventListener('pointermove', e => {
      if (x0 === null) return;
      const dx = Math.min(0, e.clientX - x0), dy = Math.max(0, e.clientY - y0);
      moved = Math.max(moved, Math.hypot(dx, dy));
      chair.style.translate = `${dx * 0.6}px ${dy * 0.4}px`;
      if (moved > 90) { x0 = null; chair.classList.remove('lift'); sit(); }
    });
    const up = () => { if (x0 === null) return; x0 = null; chair.classList.remove('lift'); if (moved < 8) sit(); else chair.style.translate = ''; };
    chair.addEventListener('pointerup', up); chair.addEventListener('pointercancel', up);
    chair.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sit(); } });
  }

  drawTable(pg, () => alive);
  drawJournal(pg, () => alive);
  drawNotes(pg);

  pg.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(pg, b.dataset.go));
  pg.querySelectorAll('[data-journal]').forEach(b => b.onclick = () => openJournal());
  pg.querySelector('[data-print]').onclick = () => printJournal();
  pg.querySelector('[data-save]').onclick = () => saveJournal();
  pg.querySelectorAll('[data-read]').forEach(b => b.onclick = () => document.querySelector('.mast [data-read]')?.click());
  pg.querySelector('[data-curators]').onclick = () => { sfx('page'); panel('Meet the curators', curatorsHTML() + md(T.global.disclaimer), 'reader'); };
  pg.querySelector('.r5-form').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const r = { a: f.get('f0'), b: f.get('f1'), c: f.get('f2') || '', share: f.get('share') === '1', date: Date.now() };
    state.reflections = state.reflections || [];
    state.reflections.push(r);
    save(); sfx('page');
    e.target.querySelector('.r5-thanks').hidden = false;
    e.target.querySelector('button').disabled = true;
    drawNotes(pg, true);
    drawTable(pg, () => alive);
  };

  // ---- Final toast ----
  const fin = pg.querySelector('.r5-final'), ga = fin.querySelector('.glass.a'), gb = fin.querySelector('.glass.b');
  let clinked = false;
  const clink = () => {
    unlock(); sfx('clink'); fin.classList.remove('clinked'); void fin.offsetWidth; fin.classList.add('clinked');
    if (!clinked) {
      clinked = true;
      later(() => {
        fin.classList.add('cheers');
        fin.querySelector('.r5-hint').textContent = 'Salamat sa pagsama. Hanggang sa susunod na kuwento.';
      }, still() ? 0 : 500);
    }
  };
  [ga, gb].forEach(g => {
    let x0 = null, moved = 0;
    const k = () => g.closest('.r5-bench').clientWidth / BENCH.w;
    g.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; g.setPointerCapture(e.pointerId); g.classList.add('lift'); });
    g.addEventListener('pointermove', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      moved = Math.max(moved, Math.abs(dx));
      g.style.translate = `${dx}px -${12 * k() * 10}px`;
      const ra = ga.getBoundingClientRect(), rb = gb.getBoundingClientRect();
      if (ra.right > rb.left + ra.width * 0.2) { x0 = null; g.style.translate = ''; g.classList.remove('lift'); clink(); }
    });
    const up = () => { if (x0 === null) return; x0 = null; g.classList.remove('lift'); g.style.translate = ''; if (moved < 6) clink(); };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clink(); } });
  });

  return () => { alive = false; timers.forEach(clearTimeout); io.disconnect(); pg.remove(); };
}

const when = t => t ? new Date(t).toLocaleDateString('en-PH', { month: 'long', day: 'numeric' }) : '';
function things() {
  const m = collect(), out = [];
  m.ex.slice(0, 4).forEach(n => out.push({ t: 'bottle', id: BOTTLE[n] || 'bar-tuba', h: 30, k: 'Natuklasan · Room 02', title: n, d: (T.p2.exhibits.find(x => x.name === n) || {}).tag || 'Discovered at the workbench.', href: '#workshop' }));
  m.works.filter(w => w.kind === 'drink').slice(0, 3).forEach(w => out.push({ t: 'drink', c: w, h: 25, k: 'Your composition · Room 02', title: w.title, d: [w.vessel, [...new Set(w.materials || [])].join(', ')].filter(Boolean).join(' · '), when: w.date, href: '#workshop/bar' }));
  m.cups.slice(0, 2).forEach(c => out.push({ t: 'cup', c, id: 'cf-cup', h: 12, k: 'Brewed · Room 04', title: c.coffee, d: `Ground, bloomed and poured over at the coffee bench${c.art ? ', with a drawing on the surface' : ', served black'}.`, when: c.date, art: c.art ? c.id : null, href: '#coffee' }));
  m.works.filter(w => w.kind === 'latte').slice(0, 1).forEach(w => out.push({ t: 'cup', c: w, id: 'cf-cup', h: 12, k: 'Guhit sa tasa · Room 04', title: w.title, d: `Drawn on ${w.materials?.[0] || 'coffee'}.`, when: w.date, art: w.id, href: '#coffee' }));
  m.works.filter(w => w.kind === 'memory').slice(0, 2).forEach(w => out.push({ t: 'frame', c: w, h: 27, k: 'Mga Alaala Natin · Room 04', title: w.title, d: w.statement ? `“${w.statement}”` : `Inspired by ${w.inspiration || 'a memory'}.`, by: w.artist, when: w.date, art: w.id, href: '#coffee/studio' }));
  if (m.hist.length) out.push({ t: 'bottle', id: 'wk-jar', h: 26, k: 'Read · Room 03', title: `${m.hist.length} of 6 chapters`, d: m.hist.slice(0, 3).join(', ') + (m.hist.length > 3 ? '…' : ''), href: '#history' });
  (state.reflections || []).slice(-2).forEach(r => out.push({ t: 'note', h: 13, k: 'Iniwan mo', title: r.a, d: r.b || '', by: r.c ? 'Para kay ' + r.c : '', when: r.date, href: '#leave' }));
  return out.slice(0, 11);
}

async function drawTable(pg, alive) {
  const box = pg.querySelector('.r5-objs'), label = pg.querySelector('.r5-label');
  const m = collect(), xs = things();
  const guide = () => {
    const rooms = [
      ['Room 02 · Workshop & Bar', m.ex.length + m.works.filter(w => w.kind === 'drink').length > 0, '#workshop'],
      ['Room 03 · Histories', m.hist.length > 0, '#history'],
      ['Room 04 · Coffee & Memory Studio', m.cups.length + m.works.filter(w => w.kind !== 'drink').length > 0, '#coffee'],
    ];
    if (rooms.every(r => r[1])) return '';
    return `<div class="r5-guide"><p class="meta-k">Gathered across the rooms</p><ul class="r5-guide-list">${rooms.map(([name, ok, href]) => `<li class="${ok ? 'done' : ''}"><span>${ok ? '✓ ' : ''}${esc(name)}</span><a href="${href}">${ok ? 'Revisit →' : 'Explore →'}</a></li>`).join('')}</ul></div>`;
  };
  if (!xs.length) {
    box.innerHTML = `<div class="r5-empty" role="listitem"><span class="obj" style="left:24%;bottom:${STAND}%;height:17%">${sprite('bar-tagayan')}</span>
      <span class="r5-card paper-surface" style="left:41%;bottom:${STAND - 1}%"><b>Wala pa rito.</b> The table is set and waiting. What you find and make in the other rooms will be laid out here.</span></div>`;
    label.innerHTML = `<p class="meta-k lk">The table</p><h3>Nothing gathered yet</h3><p>One glass, waiting. Whatever you ferment, brew, draw, or compose in the other rooms will return here.</p>${guide()}`;
    return;
  }
  const n = xs.length, L = 6, R = 70, step = n > 1 ? (R - L) / (n - 1) : 0;
  box.innerHTML = xs.map((x, i) => `<button class="obj ${x.t}" role="listitem" data-i="${i}" style="left:${(n > 1 ? L + i * step : 38).toFixed(1)}%;bottom:${x.t === 'note' ? STAND - 4 : STAND}%;height:${x.h}%;${x.t === 'note' ? `--r:${i % 2 ? 5 : -4}deg` : ''}" aria-label="${esc(x.title || '')}: ${esc(x.k)}">${
    x.t === 'note' ? `<span class="paper paper-surface">${esc(String(x.title || '').slice(0, 50))}</span>` : x.t === 'frame' ? '<span class="fr"><i></i></span>' : x.t === 'drink' ? '' : sprite(x.id)}</button>`).join('');

  await Promise.all(xs.map(async (x, i) => {
    const b = box.querySelector(`[data-i="${i}"]`);
    if (x.t === 'drink') { try { const cv = await drinkCanvas(x.c, 260); if (alive()) b.append(cv); } catch (e) { b.innerHTML = sprite('bar-baso'); } }
    if (x.art) { x.url = await thumbURL(x.art); if (x.t === 'frame' && x.url && alive()) b.querySelector('.fr i').style.backgroundImage = `url(${x.url})`; }
  }));
  if (!alive()) return;
  const show = i => {
    const x = xs[i];
    box.querySelectorAll('.obj').forEach(o => o.classList.toggle('on', +o.dataset.i === i));
    label.innerHTML = `<p class="meta-k lk">${esc(x.k)}</p><h3>${esc(x.title || 'Walang Pamagat')}</h3>${x.url ? `<img class="lthumb ${x.t}" src="${x.url}" alt="">` : ''}<p>${esc(x.d || '')}</p>
      <p class="lm">${[x.by, when(x.when)].filter(Boolean).map(esc).join(' · ')}</p><p><a href="${x.href}">Where this came from →</a></p>`;
  };
  box.onclick = e => { const b = e.target.closest('.obj'); if (b) { sfx('tap'); show(+b.dataset.i); } };
  box.onfocusin = e => { const b = e.target.closest('.obj'); if (b) show(+b.dataset.i); };
  label.innerHTML = `<p class="meta-k lk">The table</p><h3>${xs.length} ${xs.length === 1 ? 'thing' : 'things'} from your visit</h3><p>Select any object on the table to inspect its accession label.</p>${guide()}`;
}

async function drawJournal(pg, alive) {
  const m = collect(), strip = pg.querySelector('.r5-jstrip');
  const counts = [
    ['Natuklasan', m.ex.length, '#workshop'],
    ['Kabanata', m.hist.length, '#history'],
    ['Kape', m.coffees.length, '#coffee'],
    ['Likha', m.works.length, '#workshop/bar'],
    ['Iniwang salita', m.notes.length, '#leave'],
  ];
  pg.querySelector('.r5-jcount').innerHTML = counts.map(([h, c, href]) => `<a href="${href}"><b class="d num-tab">${c}</b><span>${h}</span></a>`).join('');
  if (!m.works.length) {
    strip.innerHTML = '<p class="r5-jempty">Your works will appear here as small pictures: drinks you serve at the bar, drawings on coffee, and memories you compose.</p>';
    return;
  }
  const { artworkEl } = await import('../../components/artwork.js');
  const els = await Promise.all(m.works.slice(0, 8).map(w => artworkEl(w, 220).catch(() => null)));
  if (!alive()) return;
  strip.innerHTML = '';
  m.works.slice(0, 8).forEach((w, i) => {
    const f = document.createElement('figure'); f.className = 'jw k-' + w.kind;
    const d = document.createElement('div'); d.className = 'jw-i';
    if (els[i]) d.append(els[i]);
    f.append(d);
    f.insertAdjacentHTML('beforeend', `<figcaption><b>${esc(w.title || 'Walang Pamagat')}</b><span class="meta-k">${esc({ drink: 'Bar', latte: 'Latte', memory: 'Alaala' }[w.kind] || '')}</span></figcaption>`);
    strip.append(f);
  });
}

function drawNotes(pg, fresh = false) {
  const rs = (state.reflections || []).filter(r => r.share), box = pg.querySelector('.r5-shared .notes');
  box.innerHTML = rs.length ? rs.slice(-6).reverse().map((r, i) => `<blockquote class="paper-surface ${fresh && !i ? 'new' : ''}" style="--r:${[-1.4, 1.1, -0.8, 1.5, -1.1, 0.6][i]}deg"><p>${esc(r.a)}</p>${r.b ? `<p class="b">${esc(r.b)}</p>` : ''}${r.c ? `<cite>Para kay ${esc(r.c)}</cite>` : ''}</blockquote>`).join('')
    : '<p class="empty">No notes on this table yet.</p>';
}
