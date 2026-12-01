// Room 03 · Sa Bawat Salin, May Kasaysayan — Art-first visual exhibition archive.
// Photography and illustrations occupy 60–70% of each spread with zoom inspection, hotspots, before/after sliders,
// explicit source-status markers (Documented Record vs Curatorial Lens vs Illustrative Plate), and room continuity footer.
import T from '../../content.js';
import { el, esc, inline, panel, still } from '../../core/dom.js';
import { state, save, discover } from '../../core/state.js';
import { sfx } from '../../core/audio.js';
import { extra } from '../../assets/extra.js';
import { paras, parts, find, sprite, pic, go, roomSeq } from './kit.js';

const ERA = ['Before 1521', 'Across communities', 'Ilocos, 1807', 'From workshop to factory', 'From the farm to the café', '2013, 2021, today'];
const clean = ls => ls.filter(l => l && l !== '---' && !l.startsWith('['));
const li = ls => clean(ls).map(l => `<li>${inline(l)}</li>`).join('');

export function mount(host) {
  const P = T.p3, CH = P.ch, E = P.entrance;
  const pg = el('article', { class: 'room3' });
  const notesMap = new Map();

  pg.innerHTML = `
  <header class="r3-hero">
    <p class="meta-k r3-k">Room 03 · Archival Exhibition</p>
    <h1 class="d">${esc(E[0].replace('# ', ''))}</h1>
    <p class="r3-tag">${esc(E[1].replace(/\*/g, ''))}</p>
    <div class="r3-hero-b">
      <p class="r3-pull d">${esc(E[6])} ${esc(E[7])}</p>
      <p class="r3-hero-lead">${inline(E[2])}</p>
      <div class="r3-hero-act">
        <button class="btn solid" data-go="#ch1">Buksan ang kasaysayan ↓</button>
        <button class="linkish" data-open-note="intro">Read Curator’s Note →</button>
      </div>
    </div>
    <ol class="r3-index">${CH.map((c, i) => `<li style="--i:${i}"><a href="#ch${i + 1}" data-go="#ch${i + 1}"><span class="meta-k">${c.n}</span><b>${esc(c.lines[0].replace('# ', ''))}</b><i>${ERA[i]}</i></a></li>`).join('')}</ol>
  </header>
  <div class="r3-wrap">
    <nav class="r3-rail" aria-label="Chapters">
      <div class="gauge"><i></i></div>
      <ol>${CH.map((c, i) => `<li style="--i:${i}"><a href="#ch${i + 1}" data-go="#ch${i + 1}"><span class="meta-k">${c.n}</span>${esc(c.lines[0].replace('# ', ''))}</a></li>`).join('')}</ol>
    </nav>
    <div class="r3-chs">${CH.map((c, i) => chapter(c, i, P, notesMap)).join('')}</div>
  </div>
  ${roomSeq({ prev: { id: 'workshop', n: '02', t: 'Ang Sining ng Pagtitimpla' }, next: { id: 'coffee', n: '04', t: 'Mula Tagay Hanggang Tasa' } })}`;
  host.append(pg);

  notesMap.set('intro', {
    k: 'Room 03 · Introduction',
    title: E[0].replace('# ', ''),
    html: paras(E.slice(2, 6), 2),
  });

  // ---- Zoom Lightbox for hero-scale plates ----
  const zoomPlate = (src, alt, cap) => {
    if (!src) return;
    sfx('page');
    document.querySelector('.r3-zoom')?.remove();
    const z = el('div', { class: 'r3-zoom', role: 'dialog', 'aria-modal': 'true', 'aria-label': alt || 'Archival plate detail' });
    z.innerHTML = `<button class="btn r3-zoom-close" aria-label="Close inspection">Close ×</button>
      <figure><img src="${esc(src)}" alt="${esc(alt || '')}">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
    document.body.append(z);
    document.body.classList.add('lock');
    const close = () => { z.remove(); document.body.classList.remove('lock'); document.removeEventListener('keydown', onK); };
    const onK = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onK);
    z.addEventListener('click', e => { if (e.target === z || e.target.closest('.r3-zoom-close')) close(); });
    z.querySelector('.r3-zoom-close').focus();
  };

  pg.querySelectorAll('[data-zoom]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.zoom;
      const x = extra(id);
      if (x) zoomPlate(x.file, btn.dataset.alt, btn.dataset.cap);
    });
  });

  // ---- Curator's Note drawers ----
  pg.querySelectorAll('[data-open-note]').forEach(b => {
    b.onclick = () => {
      const entry = notesMap.get(b.dataset.openNote);
      if (!entry) return;
      sfx('page');
      panel(`Curator’s Note · ${entry.title}`, `<article class="exh"><p class="principle">${esc(entry.k)}</p><h2>${esc(entry.title)}</h2>${entry.html}</article>`, 'reader');
    };
  });

  pg.querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); go(pg, a.dataset.go); });

  pg.querySelectorAll('.r3-objs').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('[data-obj]'); if (!b) return;
    box.querySelectorAll('[data-obj]').forEach(x => x.setAttribute('aria-pressed', x === b));
    box.querySelectorAll('.obj-txt').forEach(t => t.hidden = t.dataset.for !== b.dataset.obj);
    sfx('tap');
  }));

  pg.querySelectorAll('.r3-tabs').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('[role=tab]'); if (!b) return;
    box.querySelectorAll('[role=tab]').forEach(x => x.setAttribute('aria-selected', x === b));
    box.querySelectorAll('[role=tabpanel]').forEach(p => p.hidden = p.id !== b.getAttribute('aria-controls'));
    sfx('page');
  }));

  pg.querySelectorAll('.cmp').forEach(compare);

  pg.querySelectorAll('.r3-study').forEach(st => {
    const notes = JSON.parse(st.querySelector('template.notes').innerHTML);
    const out = st.querySelector('.study-note');
    st.addEventListener('click', e => {
      const b = e.target.closest('.spot'); if (!b) return;
      st.querySelectorAll('.spot').forEach(x => x.classList.toggle('on', x === b));
      const [h, t] = notes[+b.dataset.note];
      out.innerHTML = `<b>${esc(h)}.</b> ${esc(t)}`;
      sfx('page');
    });
  });

  const poll = pg.querySelector('.r3-poll');
  if (poll) {
    const show = v => {
      poll.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
      poll.querySelector('.after').hidden = !v;
    };
    show(state.settings.poll || '');
    poll.addEventListener('click', e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      state.settings.poll = b.dataset.v; save(); show(b.dataset.v); discover('History: your answer'); sfx('tap');
    });
  }

  // ---- Beverage rail gauge (sap -> basi -> coffee) ----
  const gauge = pg.querySelector('.gauge i'), chs = [...pg.querySelectorAll('.r3-ch')], links = [...pg.querySelectorAll('.r3-rail a')];
  const COLS = [[239, 230, 200], [224, 209, 160], [152, 77, 50], [170, 120, 70], [90, 55, 33], [48, 39, 32]];
  const onScroll = () => {
    const wrap = pg.querySelector('.r3-chs').getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (innerHeight * 0.5 - wrap.top) / wrap.height));
    const k = f * (COLS.length - 1), a = COLS[Math.floor(k)], b = COLS[Math.min(COLS.length - 1, Math.ceil(k))], t = k % 1;
    gauge.style.height = (f * 100) + '%';
    gauge.style.background = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
    let cur = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < innerHeight * 0.45) cur = i; });
    links.forEach((l, i) => l.classList.toggle('on', i === cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) discover('History: ' + x.target.dataset.title);
  }), { threshold: 0.3 });
  chs.forEach(c => io.observe(c));

  return () => {
    io.disconnect();
    removeEventListener('scroll', onScroll);
    document.querySelector('.r3-zoom')?.remove();
    document.body.classList.remove('lock');
    pg.remove();
  };
}

function head(c, i, statusLabel) {
  const title = c.lines[0].replace('# ', ''), tag = (c.lines[1] || '').replace(/\*/g, '');
  return `<header class="r3-ch-h"><p class="meta-k r3-num">Chapter ${c.n} · <span>${ERA[i]}</span> · <span>${esc(statusLabel)}</span></p><h2 class="d">${esc(title)}</h2><p class="r3-tag">${esc(tag)}</p></header>`;
}

function lensHTML(p) {
  return p.map(x => {
    const b = x.lines.find(l => /^\*\*.+\*\*$/.test(l));
    const h = x.h && x.h !== 'The Artistic Lens' ? x.h : b ? b.replace(/\*/g, '') : 'The Artistic Lens';
    return `${h ? `<h3>${esc(h)}</h3>` : ''}${paras(x.lines.filter(l => !l.startsWith('**')), 2)}`;
  }).join('');
}

function chapter(c, i, P, notesMap) {
  const ps = parts(c.lines), intro = c.lines.slice(1, c.lines.indexOf('---')), id = 'ch' + (i + 1), title = c.lines[0].replace('# ', '');
  const after = h => { const k = ps.findIndex(p => p.h.startsWith(h)); return k < 0 ? [] : ps.slice(k + 1); };
  const statusMap = [
    'Documented Chronicle + Illustrative Plate',
    'Cultural Practice + Curatorial Lens',
    'Documented Uprising + Catalogue Record',
    'Historical Economics + Visual Comparison',
    'Agricultural Origins + Illustrative Plate',
    'Documented Data + Curatorial Reflection',
  ];
  let body = '';

  if (i === 0) {
    const enc = find(ps, 'An Encounter'), arc = find(ps, 'From the Archive'), note = find(ps, 'A Note on'), know = find(ps, 'Knowledge Before'), lz = after('Knowledge Before');
    const notes = [
      ['25%', '74%', 'A halved coconut shell', 'A cup made from the same palm that gives the sap.'],
      ['62%', '30%', 'An earthenware jar', 'Clay vessels hold a liquid while it changes, and keep it afterwards.'],
      ['70%', '76%', 'A bamboo tube', 'Hollow bamboo is light, strong and close at hand: a natural container.'],
    ];
    notesMap.set(`${id}-cur`, {
      k: `Chapter ${c.n} · ${ERA[i]} · Curatorial Interpretation`,
      title,
      html: `${paras(intro.slice(1), 2)}<h3>${esc(enc.h)}</h3>${paras(enc.lines, 2)}<h3>${esc(note.h)}</h3>${paras(note.lines, 2)}<h3>${esc(know.h)}</h3>${paras(know.lines, 2)}${lensHTML(lz)}`
    });
    body = `
    <div class="r3-spread hero-left r3-study">
      <div class="r3-plate-wrap">
        <div class="study-img">
          <div class="study-pic">${pic('hs-ch1', ['wk-sap', 'wk-jar'])}${notes.map(([x, y, h, t], k) => `<button class="spot" style="left:${x};top:${y}" data-note="${k}" aria-label="${h}"><i></i></button>`).join('')}</div>
          <button class="r3-inspect" data-zoom="hs-ch1" data-alt="Early vessels: bamboo tube, clay jar, coconut shell" data-cap="Illustrative reconstruction for this exhibition, not a surviving 1521 artifact.">Inspect plate ↗</button>
        </div>
        <p class="study-note" aria-live="polite"><b>Look closer.</b> Select a marker on the plate.</p>
      </div>
      <div class="r3-caption">
        ${paras(intro.slice(1, 3), 2)}
        <div class="card-archive paper-surface">
          <p class="meta-k">Documented Archive</p>
          <p class="date d">${esc(clean(arc.lines)[0].replace(/\*/g, ''))}</p>
          <ul>${li(clean(arc.lines).slice(1, 4))}</ul>
        </div>
        <button class="linkish" data-open-note="${id}-cur">Read Curator’s Note &amp; manuscript account →</button>
      </div>
      <template class="notes">${JSON.stringify(notes.map(n => [n[2], n[3]]))}</template>
    </div>`;
  } else if (i === 1) {
    const objs = [['The Jar', 'wk-jar', null], ['The Shared Glass', 'bar-tagayan', null], ['The Table', null, 'hs-table']];
    notesMap.set(`${id}-cur`, {
      k: `Chapter ${c.n} · ${ERA[i]} · Curatorial Interpretation`,
      title,
      html: `${paras(intro.slice(1), 2)}${objs.map(([h]) => `<h3>${esc(h)}</h3>${paras(find(ps, h).lines, 2)}`).join('')}${lensHTML(after('The Artistic Lens'))}`
    });
    body = `
    <div class="r3-spread hero-left r3-objs">
      <div class="r3-plate-wrap">
        <div class="gather">
          ${sprite('wk-jar', 'g-jar')}${pic('hs-table', [], 'g-table')}
          <button data-obj="0" aria-pressed="true" class="hs" style="left:11%;top:32%"><b>The Jar</b></button>
          <button data-obj="1" aria-pressed="false" class="hs" style="left:62%;top:20%"><b>The Shared Glass</b></button>
          <button data-obj="2" aria-pressed="false" class="hs" style="left:55%;top:70%"><b>The Table</b></button>
          <button class="r3-inspect" data-zoom="hs-table" data-alt="The gathering table and communal vessels" data-cap="Illustrative table depicting the vessels of tagayan.">Inspect table ↗</button>
        </div>
      </div>
      <div class="r3-caption">
        ${paras(intro.slice(1, 3), 2)}
        ${objs.map(([h], k) => `<div class="obj-txt" data-for="${k}" ${k ? 'hidden' : ''}><p class="meta-k">Object Study</p><h3>${h}</h3>${paras(find(ps, h).lines.slice(0, 2), 2)}</div>`).join('')}
        <button class="linkish" data-open-note="${id}-cur">Read Curator’s Note →</button>
      </div>
    </div>`;
  } else if (i === 2) {
    const rev = ps.find(p => p.h === 'A Revolt Remembered Through Art'), rec = clean(rev.lines).slice(0, 7), txt = clean(rev.lines).slice(7);
    const look = find(ps, 'Looking Closer'), tabs = ['Composition', 'Color', 'Scale and Space', 'Narrative', 'Perspective'];
    notesMap.set(`${id}-cur`, {
      k: `Chapter ${c.n} · ${ERA[i]} · Catalogue & Essay`,
      title,
      html: `${paras(intro.slice(1), 2)}<h3>${esc(rev.h)}</h3>${paras(txt, 2)}<h3>${esc(look.h)}</h3>${tabs.map(t => `<h4>${esc(t)}</h4>${paras(find(ps, t).lines, 2)}`).join('')}${lensHTML(after('The Artistic Lens'))}`
    });
    body = `
    <div class="r3-spread hero-left">
      <div class="r3-plate-wrap r3-plate-frame">
        ${pic('hs-ch3', ['wk-cane', 'bar-basi', 'wk-jar'], 'r3-pic big')}
        <button class="r3-inspect" data-zoom="hs-ch3" data-alt="1807 Basi Revolt archival illustration" data-cap="Illustrative scene referencing the 1807 Ilocos uprising; Esteban Villanueva’s 1821 paintings are not reproduced.">Inspect plate ↗</button>
      </div>
      <div class="r3-caption">
        <p class="r3-year d">1807</p>
        ${paras(intro.slice(1, 3), 2)}
        <div class="card-label paper-surface">
          <p class="meta-k">Catalogue record</p>
          <p class="t d">${esc(rec[0].replace(/\*/g, ''))}</p>
          <dl>${['Artist', 'Date', 'Medium', 'Size', 'Collection', 'Status'].map((k, j) => `<dt>${k}</dt><dd>${inline(rec[j + 1] || '')}</dd>`).join('')}</dl>
        </div>
      </div>
    </div>
    <div class="r3-tabs">
      <p class="meta-k">${esc(look.h)}</p>
      <div role="tablist">${tabs.map((t, k) => `<button role="tab" aria-selected="${k === 0}" aria-controls="${id}-t${k}">${t}</button>`).join('')}</div>
      ${tabs.map((t, k) => `<div role="tabpanel" id="${id}-t${k}" ${k ? 'hidden' : ''}><p class="tab-lead">${inline(find(ps, t).lines[0] || '')}</p><p class="prompt">${esc(P.prompts[k] || '')}</p></div>`).join('')}
      <p><button class="linkish" data-open-note="${id}-cur">Read Curator’s Note &amp; full series essay →</button></p>
    </div>`;
  } else if (i === 3) {
    const a = find(ps, 'The Artisanal'), b = find(ps, 'The Industrial'), q = find(ps, 'Compare the Two');
    notesMap.set(`${id}-cur`, {
      k: `Chapter ${c.n} · ${ERA[i]} · Economic History`,
      title,
      html: `${paras(intro.slice(1), 2)}<h3>${esc(a.h)}</h3><ul>${li(a.lines)}</ul><h3>${esc(b.h)}</h3><ul>${li(b.lines)}</ul>${lensHTML(after('The Artistic Lens'))}`
    });
    body = `
    <div class="r3-lead-row">
      ${paras(intro.slice(1, 3), 2)}
      <button class="linkish" data-open-note="${id}-cur">Read Curator’s Note →</button>
    </div>
    <div class="cmp r3-hero-cmp" data-l="${esc(a.h)}" data-r="${esc(b.h)}">
      <div class="pane l">${pic('hs-artisanal', ['wk-still', 'wk-jar'], 'cmp-pic')}<div class="pane-t"><h3>${esc(a.h)}</h3><ul>${li(a.lines.slice(0, 3))}</ul></div></div>
      <div class="pane r">${pic('hs-industrial', ['bar-lambanog', 'bar-lambanog', 'bar-lambanog', 'bar-lambanog'], 'cmp-pic rowx')}<div class="pane-t"><h3>${esc(b.h)}</h3><ul>${li(b.lines.slice(0, 3))}</ul></div></div>
      <span class="cmp-lab meta-k l">${esc(a.h)}</span><span class="cmp-lab meta-k r">${esc(b.h)}</span>
      <input type="range" min="5" max="95" value="50" aria-label="Move the divider between the artisanal workshop and the industrial distillery"><span class="handle" aria-hidden="true"></span>
    </div>
    <p class="src cmp-cap">Drag the divider or use arrow keys to compare artisanal and industrial distillation.</p>
    <div class="r3-qs">${clean(q.lines).slice(0, 2).map(l => `<p class="d">${inline(l)}</p>`).join('')}</div>`;
  } else if (i === 4) {
    const h = find(ps, 'From the Household');
    notesMap.set(`${id}-cur`, {
      k: `Chapter ${c.n} · ${ERA[i]} · Origins & Cultivation`,
      title,
      html: `${paras(intro.slice(1), 2)}<h3>${esc(h.h)}</h3>${paras(h.lines, 2)}${lensHTML(after('The Artistic Lens'))}`
    });
    body = `
    <div class="r3-spread hero-right">
      <div class="r3-caption">
        ${paras(intro.slice(1, 3), 2)}
        <h3>${esc(h.h)}</h3>
        ${paras(h.lines.slice(0, 2), 2)}
        <button class="linkish" data-open-note="${id}-cur">Read Curator’s Note →</button>
      </div>
      <div class="r3-plate-wrap steamy">
        ${pic('hs-ch5', ['cf-jar-barako', 'cf-cup'], 'r3-pic big')}
        <span class="steam" aria-hidden="true"><i></i><i></i><i></i></span>
        <button class="r3-inspect" data-zoom="hs-ch5" data-alt="Coffee cultivation and cup illustration" data-cap="Illustrative plate representing the four Philippine coffee varieties.">Inspect plate ↗</button>
      </div>
    </div>
    <div class="r3-four">
      <p class="meta-k">Four Coffee Varieties of the Archipelago</p>
      <div class="row">${[['cf-jar-benguet', 'Arabica'], ['cf-jar-barako', 'Liberica'], ['cf-jar-excelsa', 'Excelsa'], ['cf-jar-leon', 'Robusta']].map(([s, n]) => `<figure>${sprite(s)}<figcaption class="d">${n}</figcaption></figure>`).join('')}</div>
    </div>`;
  } else {
    const st = find(ps, 'A Changing'), sl = clean(st.lines), tp = find(ps, 'The Coffee Shop'), tg = find(ps, 'Tara, Tagay'), tk = find(ps, 'Tara, Kape'), ch = find(ps, 'What Has Changed'), re = find(ps, 'What Has Remained'), qs = find(ps, 'A Question'), af = find(ps, 'After Responding'), tr = find(ps, 'Transition');
    const n = s => +(s.match(/(\d+)%/) || [0, 0])[1], y = s => (s.match(/(\d{4})/) || [0, ''])[1];
    const opts = qs.lines.filter(l => l.startsWith('[Option:')).map(l => l.slice(9, -1).trim());
    notesMap.set(`${id}-cur`, {
      k: `Chapter ${c.n} · ${ERA[i]} · Contemporary Culture`,
      title,
      html: `${paras(intro.slice(1), 2)}<h3>${esc(st.h)}</h3>${paras(sl.slice(4), 2)}<h3>${esc(tp.h)}</h3>${paras(tp.lines, 2)}<h3>${esc(ch.h)}</h3><ul>${li(ch.lines)}</ul><h3>${esc(re.h)}</h3><ul>${li(re.lines)}</ul>${paras(tr.lines, 2)}`
    });
    body = `
    <div class="r3-lead-row">
      ${paras(intro.slice(1, 3), 2)}
      <button class="linkish" data-open-note="${id}-cur">Read Curator’s Note →</button>
    </div>
    <div class="bars">
      <p class="meta-k">${esc(st.h)}</p>
      ${sl.slice(0, 2).map(s => `<div class="bar"><span class="y d">${y(s)}</span><span class="b"><i style="--v:${n(s)}%"></i></span><span class="v d num-tab">${n(s)}%</span></div>`).join('')}
      <p class="src">${inline(sl[2] || '')}</p>
    </div>
    <div class="cmp r3-hero-cmp">
      <div class="pane l">${pic('hs-tagay', ['bar-lambanog', 'bar-tagayan', 'bar-tuba'], 'cmp-pic')}<div class="pane-t"><h3>${esc(tg.h)}</h3><ul>${li(tg.lines.slice(0, 3))}</ul></div></div>
      <div class="pane r">${pic('hs-kape', ['cf-kettle', 'cf-cup', 'cf-jar-sagada'], 'cmp-pic')}<div class="pane-t"><h3>${esc(tk.h)}</h3><ul>${li(tk.lines.slice(0, 3))}</ul></div></div>
      <span class="cmp-lab meta-k l">${esc(tg.h)}</span><span class="cmp-lab meta-k r">${esc(tk.h)}</span>
      <input type="range" min="5" max="95" value="50" aria-label="Move the divider between the two tables"><span class="handle" aria-hidden="true"></span>
    </div>
    <div class="r3-poll">
      <p class="meta-k">${esc(qs.h)}</p>
      <p class="q d">${esc(qs.lines[0])}</p>
      <div class="opts">${opts.map(o => `<button data-v="${esc(o)}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>
      <div class="after" hidden>${paras(af.lines.slice(0, 2), 2)}</div>
    </div>
    <div class="r3-tr">
      <p class="r3-pull d">${esc(tr.lines[5] || '')} ${esc(tr.lines[6] || '')}</p>
      <a class="btn solid" href="#coffee">Tara, kape naman →</a>
    </div>`;
  }

  return `<section class="r3-ch" id="${id}" data-title="${esc(title)}">${head(c, i, statusMap[i])}${body}</section>`;
}

function compare(box) {
  const r = box.querySelector('.pane.r'), input = box.querySelector('input'), handle = box.querySelector('.handle');
  const set = v => {
    r.style.clipPath = `inset(0 0 0 ${v}%)`;
    handle.style.left = v + '%';
    input.value = v;
    box.classList.toggle('left', v > 60);
    box.classList.toggle('right', v < 40);
  };
  input.addEventListener('input', () => set(+input.value));
  let drag = false;
  const at = e => { const b = box.getBoundingClientRect(); set(Math.max(5, Math.min(95, (e.clientX - b.left) / b.width * 100))); };
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('pointerdown', e => { if (e.target === input) return; e.preventDefault(); drag = true; box.setPointerCapture(e.pointerId); at(e); });
  box.addEventListener('pointermove', e => drag && at(e));
  box.addEventListener('pointerup', () => drag = false);
  box.addEventListener('pointercancel', () => drag = false);
  set(50);
}
