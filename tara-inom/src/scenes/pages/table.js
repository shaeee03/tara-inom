// Room 05 · Sandali Lang, Maupo Ka Muna — the closing table.
// Pull the chair in (drag or tap) and the room's opening words appear. Then the long painted table (tb-hapag) holds what this
// visitor actually found and made: bottles for discoveries, their bar compositions repainted from the saved recipe, cups
// they brewed, Memory Studio pieces and reflection notes. Each object opens a museum label. Six ways craft approaches art,
// the hands (four paintings, slowly), the journal, a handwritten reflection kept in this browser, and the last toast on
// the same bench and the same two glasses that opened Room 01.
import T from '../../content.js';
import { el, esc, inline, md, panel, still } from '../../core/dom.js';
import { state, save } from '../../core/state.js';
import { MANIFEST } from '../../assets/manifest.js';
import { extra } from '../../assets/extra.js';
import { sfx, unlock } from '../../core/audio.js';
import { thumbURL } from '../../core/thumbs.js';
import { collect, openJournal, printJournal, saveJournal } from '../../core/journal.js';
import { drinkCanvas } from '../../components/artwork.js';
import { paras, parts, find, sprite, go } from './kit.js';

const BOTTLE = { Tuba: 'bar-tuba', Lambanog: 'bar-lambanog', Bahalina: 'bar-bahalina', Basi: 'bar-basi', Tapuy: 'bar-tapuy', Laksoy: 'bar-laksoy', Kinutil: 'bar-tuba', Mangganog: 'bar-coupe' };
const ARTS = [['wk-sap', 'workshop', 'Sap became tuba in the burnay jar.'], ['wk-still', 'workshop', 'Fire and a still drew out lambanog.'],
  ['bar-mixglass', 'workshop', 'You composed a drink at the bar.'], ['pk-tahoat', 'coffee/papakape', 'Papakape turned taho into coffee.'],
  ['wk-jar', 'history', 'Basi carried a people’s history.'], ['bar-tagayan', 'history', 'One glass, passed around a table.']];
// tb-hapag.jpg is 3200×1800. The table top runs edge to edge at y ≈ 1350–1450; the chair stands at x 2420–3040.
// The view shows y 650–1800, so things set on the table stand at 33% from the bottom; they are laid out between x 5% and 72%.
const VIEW = { y0: 650, h: 1150 }, STAND = (1800 - 1418) / VIEW.h * 100;
// en-room.jpg (Room 01): bench top at y 1224; the small shared glass at x 2000, the tall glass at x 2470. View: x 1300–3200, y 700–1500.
const BENCH = { x0: 1300, w: 1900, y0: 700, h: 800 }, bx = x => (x - BENCH.x0) / BENCH.w * 100;

export function mount(host) {
  const P = T.p5; const pg = el('article', { class: 'room5' });
  const Q = parts(P.question), H = parts(P.hapag), arts = Q.filter(p => p.level === 3);
  const qa = P.question.slice(1, P.question.indexOf('---')); const qEnd = P.question.slice(P.question.lastIndexOf('---') + 1);
  const hl = P.hands, cl = P.closing.slice(1), E = P.entrance;
  const HANDS = [['tb-hands-harvest', 'Pag-aani', 'Harvest', hl[4]], ['tb-hands-sap', 'Pagkuha ng katas', 'Gathering sap', hl[5]], ['tb-hands-roast', 'Pagsangag', 'Roasting', hl[6]], ['tb-hands-pour', 'Pagsasalin', 'Pouring for someone', hl[7]]];
  const opt = (H.find(p => /Would you like/.test(p.h))?.lines || []).filter(l => l.startsWith('[Option')).map(l => l.slice(9, -1).trim());
  pg.innerHTML = `
  <section class="r5-open" aria-label="Take a seat">
    <div class="r5-o-copy">
      <p class="r5-k">Room 05</p><h1>${esc(E[0].replace('# ', ''))}</h1><p class="r5-tag">${esc(E[1].replace(/\*/g, ''))}</p>
      <p class="r5-o-hint" aria-live="polite">Pull the chair closer.</p>
      <div class="r5-o-more">${paras(E.slice(2, 8), 3)}<p class="r5-pull">${esc(E[8])} ${esc(E[9])}</p><p class="r5-o-q">${esc(E[10])} <b>${esc(E[11].replace(/\*/g, ''))}</b></p>
        <button class="btn solid" data-go="#hapag">Tingnan ang hapag ↓</button></div>
    </div>
    <div class="r5-o-scene"><button class="r5-chair" aria-label="An empty chair. Pull it closer to sit down (Enter)."><img src="${extra('tb-chair').file}" alt="" draggable="false"></button><i class="r5-floor" aria-hidden="true"></i></div>
  </section>

  <section class="r5-hapag" id="hapag">
    <div class="r5-hh"><p class="r5-num">I</p><h2>${esc(P.hapag[0].replace('# ', ''))}</h2><p class="r5-tag">${esc(P.hapag[1].replace(/\*/g, ''))}</p></div>
    <div class="r5-tw"><img class="tbl" src="${extra('tb-hapag').file}" alt="A long wooden table under a capiz window, with an empty chair at the end." draggable="false"><div class="r5-objs" role="list"></div></div>
    <div class="r5-under"><div class="r5-label" aria-live="polite"></div><div class="r5-hp">${paras(P.hapag.slice(2, 7), 3)}<p class="r5-pull sm">${esc(P.hapag[7])} ${esc(P.hapag[8])}</p></div></div>
  </section>

  <section class="r5-question">
    <p class="r5-num">II</p><h2>${esc(P.question[0].replace('# ', ''))}</h2>
    <div class="r5-2"><div>${paras(qa.slice(0, 5), 2)}</div><div>${paras(qa.slice(5, 8), 2)}</div></div>
    <ol class="r5-arts">${arts.map((a, i) => `<li><a href="#${ARTS[i][1]}">${MANIFEST[ARTS[i][0]]?.kind === 'photo' ? `<img class="ph" src="${MANIFEST[ARTS[i][0]].file}" alt="">` : sprite(ARTS[i][0])}<span class="n">${i + 1}</span><b>${esc(a.h)}</b><span class="d">${inline(a.lines.filter(Boolean)[0] || '')}</span><span class="w">${ARTS[i][2]}</span></a></li>`).join('')}</ol>
    <div class="r5-2"><div>${paras(qa.slice(8, 15), 2)}</div><div><p class="r5-pull">${esc(qEnd.filter(Boolean)[0] || '')}</p><p>${esc(qEnd.filter(Boolean)[1] || '')}</p></div></div>
  </section>

  <section class="r5-hands">
    <p class="r5-num">III</p><h2>${esc(hl[0].replace('# ', ''))}</h2><p class="r5-tag">${esc(hl[1].replace(/\*/g, ''))}</p>
    <div class="r5-hl">${paras(hl.slice(2, 4), 2)}</div>
    ${HANDS.map(([id, fil, en, line], i) => `<figure class="r5-hand ${i % 2 ? 'flip' : ''}"><img src="${extra(id).file}" alt="Hands: ${en.toLowerCase()}" loading="lazy"><figcaption><span class="r5-hk">${fil} · ${en}</span><p>${esc(line || '')}</p></figcaption></figure>`).join('')}
    <div class="r5-hl after">${paras(hl.slice(8, 10), 2)}</div>
    <p class="r5-pull center">${esc(hl[10])} ${esc(hl[11])}</p>
  </section>

  <section class="r5-journal" id="journal5">
    <p class="r5-num">IV</p><h2>${esc(P.journal[0].replace('# ', ''))}</h2><p class="r5-tag">${esc(P.journal[1].replace(/\*/g, ''))}</p>
    <div class="r5-jstrip"></div>
    <div class="r5-jcount"></div>
    <div class="r5-act"><button class="btn solid" data-journal>Open my journal</button><button class="btn" data-print>Print it</button><button class="btn" data-save>Save it as a file</button></div>
    <p class="src">The journal lives in this browser. Saving it as a file keeps a copy, with pictures, that opens anywhere.</p>
  </section>

  <section class="r5-leave" id="leave">
    <div><p class="r5-num">V</p><h2>${esc(find(H, 'Leave Something').h)}</h2>${paras(find(H, 'Leave Something').lines, 2)}
      <p class="src">What you write stays in this browser. It is not sent anywhere and no one else can read it.</p></div>
    <form class="r5-form">
      ${H.filter(p => p.level === 3 && p.lines.some(l => /text field/i.test(l))).map((p, i) => `<label><span>${esc(p.h)}</span><textarea rows="2" name="f${i}" ${i < 2 ? 'required' : ''} maxlength="400"></textarea></label>`).join('')}
      <fieldset><legend>Where should it rest?</legend>${opt.map((l, i) => `<label class="opt"><input type="radio" name="share" value="${i}" ${i ? 'checked' : ''}> ${i ? 'Set it on the table below, without my name' : esc(l)}</label>`).join('')}</fieldset>
      <button class="btn solid">Iwan ang aking kuwento</button>
      <div class="r5-thanks" hidden>${paras(find(H, 'After Leaving').lines, 3)}</div>
    </form>
    <div class="r5-shared"><h3>Sa ibabaw ng mesa</h3><p class="src">Notes left at this table, in this browser.</p><div class="notes"></div></div>
  </section>

  <section class="r5-linger">
    <p class="r5-num">VI</p><h2>${esc(P.closing[0].replace('# ', ''))}</h2>
    <div class="stanzas">${stanzas(cl.slice(0, cl.length - 4))}</div>
    <p class="slow">${cl.slice(-4, -1).map(esc).join('<br>')}</p>
  </section>

  <section class="r5-final" aria-label="The last toast">
    <div class="r5-bench"><img src="${extra('en-room').file}" alt="The bench from the entrance, with the same two glasses." draggable="false">
      <button class="glass a" style="left:${bx(2000)}%;height:${196 / BENCH.h * 100}%" aria-label="The small shared glass: bring it to the other glass, or press Enter">${sprite('bar-tagayan')}</button>
      <button class="glass b" style="left:${bx(2470)}%;height:${300 / BENCH.h * 100}%" aria-label="The tall glass: press Enter to clink">${sprite('bar-baso')}</button></div>
    <div class="r5-fcopy"><p class="r5-hint" aria-live="polite">The same two glasses from the entrance. Bring one to the other.</p>
      <p class="r5-last">${esc(cl[cl.length - 1].replace(/\*/g, ''))}</p></div>
  </section>

  <footer class="r5-end">${paras(P.final.slice(2, 4), 2)}<p class="r5-pull">${esc(P.final[4])} ${esc(P.final[5])}</p>
    <div class="r5-act"><a class="btn solid" href="#entrance">Balik sa simula</a><button class="btn" data-journal>Open my journal</button><button class="btn" data-curators>Meet the curators</button><button class="btn" data-read>Explore our sources</button></div></footer>`;
  host.append(pg);

  let alive = true; const timers = new Set(); const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); alive && f(); }, ms); timers.add(t); };
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); } }), { threshold: .3 });
  pg.querySelectorAll('.r5-hand').forEach(f => io.observe(f));

  // ---- the chair ----
  const open = pg.querySelector('.r5-open'), chair = pg.querySelector('.r5-chair');
  const sit = () => { if (open.classList.contains('seated')) return; unlock(); sfx('wood'); chair.style.translate = ''; open.classList.add('seated');
    pg.querySelector('.r5-o-hint').textContent = 'Maupo ka muna.'; chair.setAttribute('aria-label', 'The chair, pulled in.'); };
  { let x0 = null, y0 = 0, moved = 0;
    chair.addEventListener('pointerdown', e => { if (open.classList.contains('seated')) return; x0 = e.clientX; y0 = e.clientY; moved = 0; chair.setPointerCapture(e.pointerId); chair.classList.add('lift'); });
    chair.addEventListener('pointermove', e => { if (x0 === null) return; const dx = Math.min(0, e.clientX - x0), dy = Math.max(0, e.clientY - y0); moved = Math.max(moved, Math.hypot(dx, dy));
      chair.style.translate = `${dx * .6}px ${dy * .4}px`; if (moved > 90) { x0 = null; chair.classList.remove('lift'); sit(); } });
    const up = () => { if (x0 === null) return; x0 = null; chair.classList.remove('lift'); if (moved < 8) sit(); else chair.style.translate = ''; };
    chair.addEventListener('pointerup', up); chair.addEventListener('pointercancel', up);
    chair.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sit(); } });
  }

  drawTable(pg, () => alive); drawJournal(pg, () => alive); drawNotes(pg);

  // ---- wiring ----
  pg.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(pg, b.dataset.go));
  pg.querySelectorAll('[data-journal]').forEach(b => b.onclick = () => openJournal());
  pg.querySelector('[data-print]').onclick = () => printJournal();
  pg.querySelector('[data-save]').onclick = () => saveJournal();
  pg.querySelectorAll('[data-read]').forEach(b => b.onclick = () => document.querySelector('.mast [data-read]')?.click());
  pg.querySelector('[data-curators]').onclick = () => panel('Meet the curators', md(T.global.about) + md(T.global.ack), 'reader');
  pg.querySelector('.r5-form').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target); const r = { a: f.get('f0'), b: f.get('f1'), c: f.get('f2') || '', share: f.get('share') === '1', date: Date.now() };
    state.reflections = state.reflections || []; state.reflections.push(r); save(); sfx('page');
    e.target.querySelector('.r5-thanks').hidden = false; e.target.querySelector('button').disabled = true; drawNotes(pg, true); drawTable(pg, () => alive);
  };

  // ---- the last toast, on the entrance bench ----
  const fin = pg.querySelector('.r5-final'), ga = fin.querySelector('.glass.a'), gb = fin.querySelector('.glass.b'); let clinked = false;
  const clink = () => { unlock(); sfx('clink'); fin.classList.remove('clinked'); void fin.offsetWidth; fin.classList.add('clinked');
    if (!clinked) { clinked = true; later(() => { fin.classList.add('cheers'); fin.querySelector('.r5-hint').textContent = 'Salamat sa pagsama. Hanggang sa susunod na kuwento.'; }, still() ? 0 : 500); } };
  [ga, gb].forEach(g => { let x0 = null, moved = 0; const k = () => g.closest('.r5-bench').clientWidth / BENCH.w;
    g.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; g.setPointerCapture(e.pointerId); g.classList.add('lift'); });
    g.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); g.style.translate = `${dx}px -${12 * k() * 10}px`;
      const ra = ga.getBoundingClientRect(), rb = gb.getBoundingClientRect(); if (ra.right > rb.left + ra.width * .2) { x0 = null; g.style.translate = ''; g.classList.remove('lift'); clink(); } });
    const up = () => { if (x0 === null) return; x0 = null; g.classList.remove('lift'); g.style.translate = ''; if (moved < 6) clink(); };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clink(); } }); });

  return () => { alive = false; timers.forEach(clearTimeout); io.disconnect(); pg.remove(); };
}

function stanzas(lines) { // the closing text as short stanzas
  const out = []; let cur = [];
  lines.filter(Boolean).forEach(l => { cur.push(l); if (cur.length >= 4 || cur.join(' ').length > 170) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  return out.map(s => `<p class="stanza">${s.map(l => inline(l)).join(' ')}</p>`).join('');
}

const when = t => t ? new Date(t).toLocaleDateString('en-PH', { month: 'long', day: 'numeric' }) : '';
/** What goes on the table, in a deliberate order: tall bottles at the back of the eye, glasses and cups between, paper in front. */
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
  const box = pg.querySelector('.r5-objs'), label = pg.querySelector('.r5-label'); const xs = things();
  if (!xs.length) {
    box.innerHTML = `<div class="r5-empty" role="listitem"><span class="obj" style="left:24%;bottom:${STAND}%;height:17%">${sprite('bar-tagayan')}</span>
      <span class="r5-card" style="left:41%;bottom:${STAND - 1}%"><b>Wala pa rito.</b> The table is set and waiting. What you find and make in the other rooms will be laid out here.</span></div>`;
    label.innerHTML = `<p class="lk">The table</p><h3>Nothing yet</h3><p>One glass, waiting. Start at the workbench in Room 02 or the coffee bench in Room 04; whatever you keep comes back here.</p><p><a href="#workshop">Go to the workshop →</a></p>`;
    return;
  }
  const n = xs.length, L = 6, R = 70, step = n > 1 ? (R - L) / (n - 1) : 0;
  box.innerHTML = xs.map((x, i) => `<button class="obj ${x.t}" role="listitem" data-i="${i}" style="left:${(n > 1 ? L + i * step : 38).toFixed(1)}%;bottom:${x.t === 'note' ? STAND - 4 : STAND}%;height:${x.h}%;${x.t === 'note' ? `--r:${i % 2 ? 5 : -4}deg` : ''}" aria-label="${esc(x.title || '')}: ${esc(x.k)}">${
    x.t === 'note' ? `<span class="paper">${esc(String(x.title || '').slice(0, 50))}</span>` : x.t === 'frame' ? '<span class="fr"><i></i></span>' : x.t === 'drink' ? '' : sprite(x.id)}</button>`).join('');
  // repaint drinks and fetch previews
  await Promise.all(xs.map(async (x, i) => { const b = box.querySelector(`[data-i="${i}"]`);
    if (x.t === 'drink') { try { const cv = await drinkCanvas(x.c, 260); if (alive()) b.append(cv); } catch (e) { b.innerHTML = sprite('bar-baso'); } }
    if (x.art) { x.url = await thumbURL(x.art); if (x.t === 'frame' && x.url && alive()) b.querySelector('.fr i').style.backgroundImage = `url(${x.url})`; } }));
  if (!alive()) return;
  const show = i => { const x = xs[i]; box.querySelectorAll('.obj').forEach(o => o.classList.toggle('on', +o.dataset.i === i));
    label.innerHTML = `<p class="lk">${esc(x.k)}</p><h3>${esc(x.title || 'Walang Pamagat')}</h3>${x.url ? `<img class="lthumb ${x.t}" src="${x.url}" alt="">` : ''}<p>${esc(x.d || '')}</p>
      <p class="lm">${[x.by, when(x.when)].filter(Boolean).map(esc).join(' · ')}</p><p><a href="${x.href}">Where this came from →</a></p>`; };
  box.onclick = e => { const b = e.target.closest('.obj'); if (b) { sfx('tap'); show(+b.dataset.i); } };
  box.onfocusin = e => { const b = e.target.closest('.obj'); if (b) show(+b.dataset.i); };
  label.innerHTML = `<p class="lk">The table</p><h3>${xs.length} ${xs.length === 1 ? 'thing' : 'things'} from your visit</h3><p>Choose anything on the table to read its label.</p>`;
}

async function drawJournal(pg, alive) {
  const m = collect(), strip = pg.querySelector('.r5-jstrip');
  const counts = [['Natuklasan', m.ex.length, '#workshop'], ['Kabanata', m.hist.length, '#history'], ['Kape', m.coffees.length, '#coffee'], ['Likha', m.works.length, '#workshop/bar'], ['Iniwang salita', m.notes.length, '#leave']];
  pg.querySelector('.r5-jcount').innerHTML = counts.map(([h, c, href]) => `<a href="${href}"><b>${c}</b><span>${h}</span></a>`).join('');
  if (!m.works.length) { strip.innerHTML = '<p class="r5-jempty">Your works will appear here as small pictures: drinks you serve at the bar, drawings on coffee, and memories you compose.</p>'; return; }
  const { artworkEl } = await import('../../components/artwork.js');
  const els = await Promise.all(m.works.slice(0, 8).map(w => artworkEl(w, 220).catch(() => null)));
  if (!alive()) return;
  strip.innerHTML = ''; m.works.slice(0, 8).forEach((w, i) => { const f = document.createElement('figure'); f.className = 'jw k-' + w.kind; const d = document.createElement('div'); d.className = 'jw-i'; if (els[i]) d.append(els[i]); f.append(d);
    f.insertAdjacentHTML('beforeend', `<figcaption><b>${esc(w.title || 'Walang Pamagat')}</b><span>${esc({ drink: 'Bar', latte: 'Latte', memory: 'Alaala' }[w.kind] || '')}</span></figcaption>`); strip.append(f); });
}

function drawNotes(pg, fresh = false) {
  const rs = (state.reflections || []).filter(r => r.share), box = pg.querySelector('.r5-shared .notes');
  box.innerHTML = rs.length ? rs.slice(-6).reverse().map((r, i) => `<blockquote class="${fresh && !i ? 'new' : ''}" style="--r:${[-2, 1.5, -1, 2.2, -1.6, .8][i]}deg"><p>${esc(r.a)}</p>${r.b ? `<p class="b">${esc(r.b)}</p>` : ''}${r.c ? `<cite>Para kay ${esc(r.c)}</cite>` : ''}</blockquote>`).join('')
    : '<p class="empty">No notes on this table yet.</p>';
}
