// Room 04 · Mula sa Alaala — the Papakape visual archive.
// Horizontal Collection Headers sit ABOVE photography-led 3/2/1-column grids (zero heading-to-photo collision),
// paired with full-screen spreads, Collection IV text-only transparency, and explicit attribution & clearance notice.
import T from '../../content.js';
import { el, esc, inline, md, panel, still } from '../../core/dom.js';
import { MANIFEST } from '../../assets/manifest.js';
import { sfx } from '../../core/audio.js';
import { discover } from '../../core/state.js';
import { roomSeq } from '../pages/kit.js';

const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const COLNAME = {
  I: 'Mga Lasang Kinalakihan',
  II: 'Mga Kuwento ng Lugar',
  III: 'Sa Pagitan ng Tagay at Tasa',
  IV: 'Mga Lasang Malapit sa Tahanan',
};
export const CREDIT = 'Photograph: Papakape signature creations archive (public-release permission verification pending).';

export function mountPapakape(box) {
  const P = T.p4, D = P.drinks, A3 = P.act3;
  const photo = d => MANIFEST['pk-' + slug(d.name)];
  const withPhoto = D.map((d, i) => [d, i]).filter(([d]) => photo(d));
  const textOnly = D.map((d, i) => [d, i]).filter(([d]) => !photo(d));
  const cut = h => A3.indexOf(h);
  const i0 = cut('# The Art of Reimagining'), i2 = cut('## Our Collections');
  const colDesc = {};
  for (let k = i2 + 1; k < A3.length; k++) {
    const m = A3[k].match(/^\*\*Collection (I{1,3}|IV) — (.+)\*\*$/);
    if (m) colDesc[m[1]] = A3[k + 1];
  }

  const pg = el('article', { class: 'page papakape' });
  const introA = A3.slice(2, A3.indexOf('---')).filter(l => !l.startsWith('[') && !l.startsWith('#'));
  const introB = A3.slice(i0 + 2, A3.indexOf('---', i0)).filter(l => !l.startsWith('[') && !l.startsWith('#'));
  const para = (ls, n) => {
    const out = [];
    for (let k = 0; k < ls.length; k += n) out.push(ls.slice(k, k + n).join(' '));
    return out.map(t => `<p>${inline(t)}</p>`).join('');
  };
  const stack = withPhoto.slice(0, 5);
  const place = d => (d.meta.find(([k]) => k === 'Collection') || ['', ''])[1].replace('Crafted in ', '');

  pg.innerHTML = `<header class="pk-hero">
      <div class="pk-hero-t">
        <p class="kick">Room 04 · Part II · Reinterpretation</p>
        <h1 class="d">${esc(A3[i0 + 1].replace('## ', ''))}</h1>
        <p class="tagline">${esc(A3[1].replace(/\*/g, ''))}</p>
        <div class="lede">${para(introB.slice(0, 2), 2)}</div>
        <div class="pk-cta">
          <a class="btn solid" href="#pk-I" data-jump>See the creations ↓</a>
          <a class="btn" href="#coffee/studio">Make your own memory</a>
          <button class="linkish" data-pk-note>Read Curator’s Note →</button>
        </div>
      </div>
      <div class="pk-stack" aria-label="Featured Papakape creations">${stack.map(([d, i], k) => `<button class="pk-snap s${k}" data-i="${i}"><img src="${photo(d).file}" alt="${esc(d.name)} by Papakape"><span>${esc(d.name)}</span></button>`).join('')}</div>
    </header>

    <section class="pk-quote">
      <p class="big d">${esc(introA[1] || introA[0])}</p>
      <div class="pk-quote-cols prose">
        ${para(introA.slice(2, 4), 2)}
        <p><button class="linkish" data-pk-note>Read the full case study note →</button></p>
      </div>
    </section>

    <nav class="pk-strip" aria-label="All ten photographed creations">${withPhoto.map(([d, i]) => `<button class="pk-th" data-i="${i}"><img src="${photo(d).file}" alt="" loading="lazy"><span>${esc(d.name)}</span></button>`).join('')}</nav>

    ${['I', 'II', 'III'].map(c => {
      const xs = withPhoto.filter(([d]) => d.col === c);
      return `<section class="pk-col" id="pk-${c}">
        <header class="pk-col-h">
          <div class="pk-col-title">
            <p class="num">Collection ${c} · ${xs.length} ${xs.length === 1 ? 'creation' : 'creations'}</p>
            <h2 class="d">${esc(COLNAME[c])}</h2>
          </div>
          <p class="pk-col-deck">${esc(colDesc[c] || '')}</p>
        </header>
        <div class="pk-grid">${xs.map(([d, i]) => `<button class="pk" data-i="${i}">
          <span class="pk-frame"><img src="${photo(d).file}" alt="${esc(d.name)} by Papakape" loading="lazy"></span>
          <span class="pk-meta">${esc(place(d))}${d.principles ? ` · ${esc(d.principles.split(',')[0])}` : ''}</span>
          <span class="pk-n">${esc(d.name)}</span>
          <span class="pk-t">${esc(d.tag)}</span>
        </button>`).join('')}</div>
      </section>`;
    }).join('')}

    <section class="pk-col text-only" id="pk-IV">
      <header class="pk-col-h">
        <div class="pk-col-title">
          <p class="num">Collection IV · Text-only archive</p>
          <h2 class="d">${esc(COLNAME.IV)}</h2>
        </div>
        <p class="pk-col-deck">${esc(colDesc.IV || '')} Presented in words only — no archival photographs were supplied for these three creations.</p>
      </header>
      <div class="pk-text">${textOnly.map(([d]) => `<details><summary><span class="pk-sum-left"><span class="pk-n">${esc(d.name)}</span><span class="pk-t">${esc(d.tag)}</span></span><span class="meta-k pk-sum-k">Read note</span></summary><dl>${d.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        <h4>Ang alaala</h4>${d.memory.map(l => `<p>${inline(l)}</p>`).join('')}<h4>Ang bagong anyo</h4>${d.creation.map(l => `<p>${inline(l)}</p>`).join('')}<h4>The artistic interpretation</h4>${d.art.map(l => `<p>${inline(l)}</p>`).join('')}<p class="q">${esc(d.q)}</p><p class="src">${esc(d.source)}</p></details>`).join('')}</div>
    </section>

    <section class="pk-close prose">
      <p class="d pk-close-q">${esc(P.papakapeClose.filter(l => !l.startsWith('['))[0] || '')}</p>
      <p class="src">${esc(CREDIT)}</p>
      <p class="pk-cta"><a class="btn solid" href="#coffee/studio">Continue to Memory Studio →</a> <a class="btn" href="#coffee">Back to Coffee Bench</a></p>
    </section>
    ${roomSeq({ prev: { id: 'history', n: '03', t: 'Sa Bawat Salin, May Kasaysayan' }, next: { id: 'table', n: '05', t: 'Sandali Lang, Maupo Ka Muna' } })}`;
  box.append(pg);

  pg.querySelectorAll('.pk,.pk-snap,.pk-th').forEach(b => b.onclick = () => spread(+b.dataset.i, withPhoto.map(x => x[1])));
  pg.querySelector('[data-jump]').onclick = e => { e.preventDefault(); pg.querySelector('#pk-I').scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }); };
  pg.querySelectorAll('[data-pk-note]').forEach(b => b.onclick = () => {
    sfx('page');
    panel('Curator’s Note · Papakape Case Study', `<div class="exh"><p class="principle">Room 04 · Mula sa Alaala</p><h2>${esc(A3[i0 + 1].replace('## ', ''))}</h2>${para(introA.slice(2), 2)}${para(introB.slice(2), 2)}${md(P.curatorNote)}${md(P.papakapeClose.filter(l => !l.startsWith('[')))}</div>`, 'reader');
  });

  return () => { document.querySelector('.spread')?.remove(); pg.remove(); };
}

function spread(i, order, step = 0) {
  const D = T.p4.drinks, d = D[i], ph = MANIFEST['pk-' + slug(d.name)];
  document.querySelector('.spread')?.remove(); sfx('page');
  const sp = el('div', { class: 'spread', role: 'dialog', 'aria-modal': 'true', 'aria-label': d.name, 'data-step': step });
  const k = order.indexOf(i);
  sp.innerHTML = `<figure class="sp-photo"><img src="${ph.file}" alt="${esc(d.name)} by Papakape, as served"><figcaption>${esc(d.name)} · ${esc(CREDIT)}</figcaption></figure>
    <div class="sp-text"><p class="meta-k k">Collection ${esc(d.col)} · ${esc(COLNAME[d.col])} · ${k + 1} of ${order.length}</p><h2 class="d">${esc(d.name)}</h2><p class="tg">${esc(d.tag)}</p>
      <dl>${d.meta.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
      <section class="mv m0"><h3>Ang alaala</h3>${d.memory.map(l => `<p>${inline(l)}</p>`).join('')}</section>
      <section class="mv m1"><h3>Ang bagong anyo</h3>${d.creation.map(l => `<p>${inline(l)}</p>`).join('')}</section>
      <section class="mv m2"><h3>The artistic interpretation</h3>${d.art.map(l => `<p>${inline(l)}</p>`).join('')}<p><b>Principles:</b> ${esc(d.principles)}</p><p class="q">${esc(d.q)}</p><p class="src">${esc(d.source)}</p></section>
      <p class="sp-act"><button class="btn solid" data-next-step></button></p>
      <nav class="sp-nav"><button class="btn" data-prev aria-label="Previous creation">← Previous</button><button class="btn" data-next aria-label="Next creation">Next →</button><button class="btn" data-close>Back to collection</button></nav></div>`;
  document.body.append(sp); document.body.classList.add('lock');
  const labels = ['Tingnan ang bagong anyo →', 'Discover the artistic interpretation →', 'Back to collection'];
  const set = s => {
    sp.dataset.step = s;
    sp.querySelector('[data-next-step]').textContent = labels[s];
    sp.querySelectorAll('.mv').forEach((m, j) => m.hidden = j > s);
    if (s > 0) sp.querySelector('.m' + s).scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });
    if (s === 2) discover('Papakape: ' + d.name);
  };
  set(step);
  const close = () => { sp.remove(); document.body.classList.remove('lock'); document.removeEventListener('keydown', key); };
  const go = n => { close(); spread(order[(k + n + order.length) % order.length], order); };
  const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  document.addEventListener('keydown', key);
  sp.querySelector('[data-next-step]').onclick = () => { const s = +sp.dataset.step; if (s >= 2) return close(); set(s + 1); sfx('page'); };
  sp.querySelector('[data-close]').onclick = close;
  sp.querySelector('[data-prev]').onclick = () => go(-1);
  sp.querySelector('[data-next]').onclick = () => go(1);
  sp.querySelector('[data-next-step]').focus();
}
