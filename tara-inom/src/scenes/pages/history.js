// Room 03 · Sa Bawat Salin, May Kasaysayan — the archive in six chapters. A rail on the left fills like a glass as you read
// (sap → basi → coffee). Each chapter has one thing to do: open an archive card, examine objects, look closer at a painting
// series, slide between two workplaces, line up four coffees, compare two tables and answer a question.
// No historical images are reproduced: the paintings and the manuscript are described in words only.
import T from '../../content.js';
import { el, esc, inline, still } from '../../core/dom.js';
import { state, save, discover } from '../../core/state.js';
import { reveal } from './reveal.js';
import { sfx } from '../../core/audio.js';
import { paras, parts, find, sprite, pic, go } from './kit.js';

const ERA = ['Before 1521', 'Across communities', 'Ilocos, 1807', 'From workshop to factory', 'From the farm to the café', '2013, 2021, today'];
const clean = ls => ls.filter(l => l && l !== '---' && !l.startsWith('['));
const li = ls => clean(ls).map(l => `<li>${inline(l)}</li>`).join('');

export function mount(host) {
  const P = T.p3, CH = P.ch; const pg = el('article', { class: 'room3' });
  const E = P.entrance;
  pg.innerHTML = `
  <header class="r3-hero">
    <p class="r3-k">Room 03</p><h1>${esc(E[0].replace('# ', ''))}</h1><p class="r3-tag">${esc(E[1].replace(/\*/g, ''))}</p>
    <div class="r3-hero-b">${paras(E.slice(2, 6), 2)}<p class="r3-pull">${esc(E[6])} ${esc(E[7])}</p><button class="btn solid" data-go="#ch1">Buksan ang kasaysayan ↓</button></div>
    <ol class="r3-index">${CH.map((c, i) => `<li><a href="#ch${i + 1}" data-go="#ch${i + 1}"><span>${c.n}</span><b>${esc(c.lines[0].replace('# ', ''))}</b><i>${ERA[i]}</i></a></li>`).join('')}</ol>
  </header>
  <div class="r3-wrap">
    <nav class="r3-rail" aria-label="Chapters"><div class="gauge"><i></i></div><ol>${CH.map((c, i) => `<li><a href="#ch${i + 1}" data-go="#ch${i + 1}"><span>${c.n}</span>${esc(c.lines[0].replace('# ', ''))}</a></li>`).join('')}</ol></nav>
    <div class="r3-chs">${CH.map((c, i) => chapter(c, i, P)).join('')}</div>
  </div>`;
  host.append(pg);
  // ---- interactions ----
  pg.querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); go(pg, a.dataset.go); });
  pg.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => { const t = pg.querySelector(b.dataset.toggle); t.hidden = !t.hidden; b.setAttribute('aria-expanded', !t.hidden); b.textContent = t.hidden ? b.dataset.open : b.dataset.close; });
  pg.querySelectorAll('.r3-objs').forEach(box => box.addEventListener('click', e => { const b = e.target.closest('[data-obj]'); if (!b) return; box.querySelectorAll('[data-obj]').forEach(x => x.setAttribute('aria-pressed', x === b)); box.querySelectorAll('.obj-txt').forEach(t => t.hidden = t.dataset.for !== b.dataset.obj); }));
  pg.querySelectorAll('.r3-tabs').forEach(box => box.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (!b) return; box.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', x === b)); box.querySelectorAll('[role=tabpanel]').forEach(p => p.hidden = p.id !== b.getAttribute('aria-controls')); }));
  pg.querySelectorAll('.cmp').forEach(compare);
  pg.querySelectorAll('.r3-study').forEach(st => { const notes = JSON.parse(st.querySelector('template.notes').innerHTML); const out = st.querySelector('.study-note');
    st.addEventListener('click', e => { const b = e.target.closest('.spot'); if (!b) return; st.querySelectorAll('.spot').forEach(x => x.classList.toggle('on', x === b)); const [h, t] = notes[+b.dataset.note]; out.innerHTML = `<b>${esc(h)}.</b> ${esc(t)}`; sfx('page'); }); });
  const poll = pg.querySelector('.r3-poll');
  if (poll) { const show = v => { poll.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); poll.querySelector('.after').hidden = !v; };
    show(state.settings.poll || ''); poll.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; state.settings.poll = b.dataset.v; save(); show(b.dataset.v); discover('History: your answer'); }); }
  // rail: the gauge fills as you read, and changes from sap to basi to coffee
  const gauge = pg.querySelector('.gauge i'), chs = [...pg.querySelectorAll('.r3-ch')], links = [...pg.querySelectorAll('.r3-rail a')];
  const COLS = [[239, 230, 200], [224, 209, 160], [142, 59, 43], [170, 120, 70], [90, 55, 33], [58, 35, 23]];
  const onScroll = () => {
    const wrap = pg.querySelector('.r3-chs').getBoundingClientRect(); const f = Math.max(0, Math.min(1, (innerHeight * .5 - wrap.top) / wrap.height));
    const k = f * (COLS.length - 1), a = COLS[Math.floor(k)], b = COLS[Math.min(COLS.length - 1, Math.ceil(k))], t = k % 1;
    gauge.style.height = (f * 100) + '%'; gauge.style.background = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
    let cur = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < innerHeight * .45) cur = i; }); links.forEach((l, i) => l.classList.toggle('on', i === cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) discover('History: ' + x.target.dataset.title); }), { threshold: .3 });
  chs.forEach(c => io.observe(c));
  const stop = () => {};
  return () => { stop(); io.disconnect(); removeEventListener('scroll', onScroll); pg.remove(); };
}

function head(c, i) {
  const title = c.lines[0].replace('# ', ''), tag = (c.lines[1] || '').replace(/\*/g, '');
  return `<header class="r3-ch-h"><p class="r3-num">Chapter ${c.n} · <span>${ERA[i]}</span></p><h2>${esc(title)}</h2><p class="r3-tag">${esc(tag)}</p></header>`;
}
function lens(p) { return `<aside class="r3-lens r3-block"><p class="k">The artistic lens</p>${p.map(x => { const b = x.lines.find(l => /^\*\*.+\*\*$/.test(l)); const h = x.h && x.h !== 'The Artistic Lens' ? x.h : b ? b.replace(/\*/g, '') : ''; return `${h ? `<h3>${esc(h)}</h3>` : ''}${paras(x.lines.filter(l => !l.startsWith('**')), 2)}`; }).join('')}</aside>`; }

function chapter(c, i, P) {
  const ps = parts(c.lines), intro = c.lines.slice(1, c.lines.indexOf('---')), id = 'ch' + (i + 1), title = c.lines[0].replace('# ', '');
  const after = h => { const k = ps.findIndex(p => p.h.startsWith(h)); return k < 0 ? [] : ps.slice(k + 1); };
  let body = '';
  if (i === 0) { // Before the Bottles: the archive card
    const enc = find(ps, 'An Encounter'), arc = find(ps, 'From the Archive'), note = find(ps, 'A Note on'), know = find(ps, 'Knowledge Before'), lz = after('Knowledge Before');
    const notes = [['25%', '74%', 'A halved coconut shell', 'A cup made from the same palm that gives the sap.'], ['62%', '30%', 'An earthenware jar', 'Clay vessels hold a liquid while it changes, and keep it afterwards.'], ['70%', '76%', 'A bamboo tube', 'Hollow bamboo is light, strong and close at hand: a natural container.']];
    body = `<div class="r3-study r3-block"><div class="study-img"><div class="study-pic">${pic('hs-ch1', ['wk-sap', 'wk-jar'])}${notes.map(([x, y, h, t], k) => `<button class="spot" style="left:${x};top:${y}" data-note="${k}" aria-label="${h}"><i></i></button>`).join('')}</div>
        <p class="study-note" aria-live="polite"><b>Look closer.</b> Select a point on the objects.</p><p class="src">An illustration of the kinds of objects involved, not a historical artifact.</p></div>
        <div>${paras(intro.slice(1), 2)}</div><template class="notes">${JSON.stringify(notes.map(n => [n[2], n[3]]))}</template></div>
      <div class="r3-2 r3-block"><div><h3>${esc(enc.h)}</h3>${paras(enc.lines, 2)}</div>
        <div class="card-archive"><p class="k">From the archive</p><p class="date">${esc(clean(arc.lines)[0].replace(/\*/g, ''))}</p><ul>${li(clean(arc.lines).slice(1))}</ul>
          <button class="btn" data-toggle="#${id}-note" data-open="Examine the historical account" data-close="Close the note" aria-expanded="false">Examine the historical account</button>
          <div id="${id}-note" class="note" hidden><h4>${esc(note.h)}</h4>${paras(note.lines, 2)}<p class="src">The manuscript itself is not reproduced on this site.</p></div></div></div>
      <div class="r3-block"><h3>${esc(know.h)}</h3>${paras(know.lines, 2)}</div>${lens(lz)}`;
  } else if (i === 1) { // The Art of Gathering: examine three objects
    const objs = [['The Jar', 'wk-jar', null], ['The Shared Glass', 'bar-tagayan', null], ['The Table', null, 'hs-table']];
    body = `<div class="r3-block r3-lead">${paras(intro.slice(1), 2)}</div>
      <div class="r3-objs r3-block"><p class="k">Examine the objects: the jar, the shared glass, and the table that holds them together</p>
        <div class="gather">${sprite('wk-jar', 'g-jar')}${pic('hs-table', [], 'g-table')}
          <button data-obj="0" aria-pressed="true" class="hs" style="left:9%;top:34%"><b>The Jar</b></button><button data-obj="1" aria-pressed="false" class="hs" style="left:63%;top:20%"><b>The Shared Glass</b></button><button data-obj="2" aria-pressed="false" class="hs" style="left:56%;top:72%"><b>The Table</b></button></div>
        ${objs.map(([h], k) => `<div class="obj-txt" data-for="${k}" ${k ? 'hidden' : ''}><h3>${h}</h3>${paras(find(ps, h).lines, 2)}</div>`).join('')}</div>${lens(after('The Artistic Lens'))}`;
  } else if (i === 2) { // Basi Revolt: the catalogue record, then looking closer (in words)
    const rev = ps.find(p => p.h === 'A Revolt Remembered Through Art'), rec = clean(rev.lines).slice(0, 7), txt = clean(rev.lines).slice(7);
    const look = find(ps, 'Looking Closer'), tabs = ['Composition', 'Color', 'Scale and Space', 'Narrative', 'Perspective'];
    body = `<div class="r3-2 r3-block"><div><p class="r3-year">1807</p>${paras(intro.slice(1), 2)}</div>${pic('hs-ch3', ['wk-cane', 'bar-basi', 'wk-jar'], 'r3-pic big')}</div>
      <div class="r3-2 r3-block"><div><h3>${esc(rev.h)}</h3>${paras(txt, 2)}</div>
        <div class="card-label"><p class="k">Catalogue record</p><p class="t">${esc(rec[0].replace(/\*/g, ''))}</p><dl>${['Artist', 'Date', 'Medium', 'Size', 'Collection', 'Status'].map((k, j) => `<dt>${k}</dt><dd>${inline(rec[j + 1] || '')}</dd>`).join('')}</dl><p class="src">The fourteen paintings are not reproduced here.</p></div></div>
      <div class="r3-tabs r3-block"><h3>${esc(look.h)}</h3><p class="r3-small">${inline(clean(look.lines)[0] || '')}</p>
        <div role="tablist">${tabs.map((t, k) => `<button role="tab" aria-selected="${k === 0}" aria-controls="${id}-t${k}">${t}</button>`).join('')}</div>
        ${tabs.map((t, k) => `<div role="tabpanel" id="${id}-t${k}" ${k ? 'hidden' : ''}>${paras(find(ps, t).lines, 2)}<p class="prompt">${esc(P.prompts[k] || '')}</p></div>`).join('')}</div>${lens(after('The Artistic Lens'))}`;
  } else if (i === 3) { // Workshop and factory: slide between two places
    const a = find(ps, 'The Artisanal'), b = find(ps, 'The Industrial'), q = find(ps, 'Compare the Two');
    body = `<div class="r3-block r3-lead">${paras(intro.slice(1), 2)}</div>
      <div class="cmp r3-block" data-l="${esc(a.h)}" data-r="${esc(b.h)}">
        <div class="pane l">${pic('hs-artisanal', ['wk-still', 'wk-jar'], 'cmp-pic')}<div class="pane-t"><h3>${esc(a.h)}</h3><ul>${li(a.lines)}</ul></div></div>
        <div class="pane r">${pic('hs-industrial', ['bar-lambanog', 'bar-lambanog', 'bar-lambanog', 'bar-lambanog', 'bar-lambanog', 'bar-lambanog'], 'cmp-pic rowx')}<div class="pane-t"><h3>${esc(b.h)}</h3><ul>${li(b.lines)}</ul></div></div>
        <span class="cmp-lab l">${esc(a.h)}</span><span class="cmp-lab r">${esc(b.h)}</span>
        <input type="range" min="5" max="95" value="50" aria-label="Move the divider between the artisanal workshop and the industrial distillery"><span class="handle" aria-hidden="true"></span></div>
      <p class="src cmp-cap">Drag the divider, or use the arrow keys. Both are illustrations of kinds of workplaces, not photographs of a particular distillery.</p>
      <div class="r3-qs r3-block">${clean(q.lines).map(l => `<p>${inline(l)}</p>`).join('')}</div>${lens(after('The Artistic Lens'))}`;
  } else if (i === 4) { // Another kind of cup: four coffees
    const h = find(ps, 'From the Household');
    body = `<div class="r3-2 r3-block"><div>${paras(intro.slice(1, 6), 2)}</div><div class="steamy">${pic('hs-ch5', ['cf-jar-barako', 'cf-cup'], 'r3-pic')}<span class="steam" aria-hidden="true"><i></i><i></i><i></i></span></div></div>
      <div class="r3-four r3-block"><p>${inline(intro[6] || '')}</p><div class="row">${[['cf-jar-benguet', 'Arabica'], ['cf-jar-barako', 'Liberica'], ['cf-jar-excelsa', 'Excelsa'], ['cf-jar-leon', 'Robusta']].map(([s, n]) => `<figure>${sprite(s)}<figcaption>${n}</figcaption></figure>`).join('')}</div><p class="src">Painted jars are illustrations, not identification images.</p>${paras(intro.slice(7), 2)}</div>
      <div class="r3-block"><h3>${esc(h.h)}</h3>${paras(h.lines, 2)}</div>${lens(after('The Artistic Lens'))}`;
  } else { // Same invitation, different table
    const st = find(ps, 'A Changing'), sl = clean(st.lines), tp = find(ps, 'The Coffee Shop'), tg = find(ps, 'Tara, Tagay'), tk = find(ps, 'Tara, Kape'), ch = find(ps, 'What Has Changed'), re = find(ps, 'What Has Remained'), qs = find(ps, 'A Question'), af = find(ps, 'After Responding'), tr = find(ps, 'Transition');
    const n = s => +(s.match(/(\d+)%/) || [0, 0])[1], y = s => (s.match(/(\d{4})/) || [0, ''])[1];
    const opts = qs.lines.filter(l => l.startsWith('[Option:')).map(l => l.slice(9, -1).trim());
    body = `<div class="r3-block r3-lead">${paras(intro.slice(1), 2)}</div>
      <div class="r3-2 r3-block"><div class="bars"><p class="k">${esc(st.h)}</p>${sl.slice(0, 2).map(s => `<div class="bar"><span class="y">${y(s)}</span><span class="b"><i style="--v:${n(s)}%"></i></span><span class="v">${n(s)}%</span></div>`).join('')}<p class="src">${inline(sl[2] || '')} ${inline(sl[3] || '')}</p></div><div>${paras(sl.slice(4), 2)}</div></div>
      <div class="r3-block"><h3>${esc(tp.h)}</h3>${paras(tp.lines, 2)}</div>
      <div class="cmp r3-block">
        <div class="pane l">${pic('hs-tagay', ['bar-lambanog', 'bar-tagayan', 'bar-tuba'], 'cmp-pic')}<div class="pane-t"><h3>${esc(tg.h)}</h3><ul>${li(tg.lines)}</ul></div></div>
        <div class="pane r">${pic('hs-kape', ['cf-kettle', 'cf-cup', 'cf-jar-sagada'], 'cmp-pic')}<div class="pane-t"><h3>${esc(tk.h)}</h3><ul>${li(tk.lines)}</ul></div></div>
        <span class="cmp-lab l">${esc(tg.h)}</span><span class="cmp-lab r">${esc(tk.h)}</span>
        <input type="range" min="5" max="95" value="50" aria-label="Move the divider between the two tables"><span class="handle" aria-hidden="true"></span></div>
      <p class="src cmp-cap">Two familiar tables, painted for this exhibition. Neither represents every Filipino gathering.</p>
      <div class="r3-2 r3-block r3-cr"><div><h3>${esc(ch.h)}</h3><ul class="big">${li(ch.lines)}</ul></div><div><h3>${esc(re.h)}</h3><ul class="big">${li(re.lines.slice(0, 3))}</ul>${paras(re.lines.slice(3), 2)}</div></div>
      <div class="r3-poll r3-block"><h3>${esc(qs.h)}</h3><p class="q">${esc(qs.lines[0])}</p><div class="opts">${opts.map(o => `<button data-v="${esc(o)}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><div class="after" hidden>${paras(af.lines, 3)}</div></div>
      <div class="r3-tr r3-block">${paras(tr.lines.slice(0, 5), 3)}<p class="r3-pull">${esc(tr.lines[5] || '')} ${esc(tr.lines[6] || '')}</p><a class="btn solid" href="#coffee">Tara, kape naman →</a></div>`;
  }
  return `<section class="r3-ch" id="${id}" data-title="${esc(title)}">${head(c, i)}${body}</section>`;
}

function compare(box) {
  const r = box.querySelector('.pane.r'), input = box.querySelector('input'), handle = box.querySelector('.handle');
  const set = v => { r.style.clipPath = `inset(0 0 0 ${v}%)`; handle.style.left = v + '%'; input.value = v; box.classList.toggle('left', v > 60); box.classList.toggle('right', v < 40); };
  input.addEventListener('input', () => set(+input.value));
  let drag = false; const at = e => { const b = box.getBoundingClientRect(); set(Math.max(5, Math.min(95, (e.clientX - b.left) / b.width * 100))); };
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('pointerdown', e => { if (e.target === input) return; e.preventDefault(); drag = true; box.setPointerCapture(e.pointerId); at(e); });
  box.addEventListener('pointermove', e => drag && at(e)); box.addEventListener('pointerup', () => drag = false); box.addEventListener('pointercancel', () => drag = false);
  set(50);
}
