// The visitor's exhibition journal, drawn from what this browser has kept: discoveries, works (redrawn drinks, stored
// previews of latte art and Memory Studio pieces), cups brewed and reflections. Opens in the side panel; can be printed
// or saved as one self-contained HTML file (images embedded), so it still opens after the browser data is cleared.
import T from '../content.js';
import { $, esc, panel } from './dom.js';
import { state } from './state.js';
import { sfx } from './audio.js';

const KIND = { drink: 'Komposisyon sa bar · Room 02', latte: 'Guhit sa tasa · Room 04', memory: 'Mga Alaala Natin · Room 04' };
const day = t => t ? new Date(t).toLocaleDateString('en-PH', { dateStyle: 'medium' }) : '';
const blobURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(null); f.readAsDataURL(b); });

/** Everything the journal shows, grouped. */
export function collect() {
  const f = state.found, keys = Object.keys(f);
  const ex = (T.p2.exhibits || []).map(x => x.name).filter(n => f[n]);
  const pick = re => [...new Set(keys.filter(k => re.test(k)).map(k => k.replace(re, '')))];
  return { ex, hist: pick(/^History: /).filter(x => x !== 'your answer'), coffees: pick(/^(Coffee|Cup): /), papakape: pick(/^Papakape: /),
    works: state.creations.slice().reverse(), cups: (state.cups || []).slice().reverse(), notes: (state.reflections || []).slice().reverse(), memories: state.memories || [] };
}

/** An image (data: URL) for a creation: drinks are repainted from their recipe; the others come from stored previews. */
export async function picture(c, size = 300) {
  try {
    if (c.kind === 'drink') { const { drinkCanvas } = await import('../components/artwork.js'); return (await drinkCanvas(c, size)).toDataURL('image/png'); }
    if (!c.id) return null; const { thumbBlob } = await import('./thumbs.js'); const b = await thumbBlob(c.id); return b ? blobURL(b) : null;
  } catch (e) { return null; }
}

async function body(forFile = false) {
  const m = collect(); const imgs = await Promise.all(m.works.map(w => picture(w, 260)));
  const cupImgs = await Promise.all(m.cups.map(c => c.art ? picture({ kind: 'latte', id: c.id }) : null));
  const list = xs => xs.length ? `<p class="jn-list">${xs.map(esc).join(' · ')}</p>` : '';
  const nothing = !m.ex.length && !m.hist.length && !m.coffees.length && !m.works.length && !m.notes.length;
  return `<div class="jn">
    <header class="jn-h"><p class="jn-k">Tara, Inom? · Ang Aklat ng Timpla at Alaala</p><h2>Ang inyong talaan</h2>
      <p class="jn-d">${esc(day(Date.now()))}. Kept in this browser only${forFile ? '; this copy was saved from it' : ''}.</p></header>
    ${nothing ? `<p class="jn-empty">Nothing has been kept yet. Discoveries in the workshop, drinks you serve at the bar, cups you brew and the memories you compose will gather here.</p>` : ''}
    ${m.works.length ? `<h3>Mga Sariling Likha <span>${m.works.length}</span></h3><div class="jn-works">${m.works.map((w, i) => `<figure class="jn-w k-${w.kind}">
      <div class="jn-img">${imgs[i] ? `<img src="${imgs[i]}" alt="${esc(w.title || '')}">` : `<i style="background:${esc(w.color || '#C9822F')}"></i>`}</div>
      <figcaption><b>${esc(w.title || 'Walang Pamagat')}</b><span>${esc(KIND[w.kind] || '')}</span>
      <span class="m">${esc([...(new Set(w.materials || []))].join(', '))}${w.vessel ? ' · ' + esc(w.vessel) : ''}</span>
      ${w.statement ? `<span class="q">“${esc(w.statement)}”</span>` : ''}${w.dedication ? `<span class="m">Para kay ${esc(w.dedication)}</span>` : ''}<span class="m">${esc(day(w.date))}</span></figcaption></figure>`).join('')}</div>` : ''}
    ${m.cups.length ? `<h3>Mga tasang tinimpla <span>${m.cups.length}</span></h3><div class="jn-cups">${m.cups.map((c, i) => `<figure>${cupImgs[i] ? `<img src="${cupImgs[i]}" alt="">` : '<i></i>'}<figcaption>${esc(c.coffee)}${c.art ? ', with a drawing' : ', black'}</figcaption></figure>`).join('')}</div>` : ''}
    ${m.ex.length ? `<h3>Mga Natuklasan <span>${m.ex.length}</span></h3>${list(m.ex)}` : ''}
    ${m.hist.length ? `<h3>Mga Kuwento ng Kasaysayan <span>${m.hist.length}</span></h3>${list(m.hist)}` : ''}
    ${m.coffees.length ? `<h3>Mga Kape ng Pilipinas <span>${m.coffees.length}</span></h3>${list(m.coffees)}` : ''}
    ${m.papakape.length ? `<h3>Papakape</h3>${list(m.papakape)}` : ''}
    ${m.notes.length ? `<h3>Mga iniwang salita</h3><div class="jn-notes">${m.notes.map(r => `<blockquote><p>${esc(r.a)}</p>${r.b ? `<p class="b">${esc(r.b)}</p>` : ''}${r.c ? `<cite>Para kay ${esc(r.c)}</cite>` : ''}</blockquote>`).join('')}</div>` : ''}
    ${m.memories.length ? `<h3>Alaala</h3>${m.memories.map(x => `<p class="jn-mem">“${esc(x.text)}”</p>`).join('')}` : ''}
  </div>`;
}

/** Open the journal in the side panel. */
export async function openJournal() {
  const p = panel('Your journal', '<p class="jn-wait">Opening your journal…</p>', 'reader wide jn-panel');
  const html = await body();
  if (!p.querySelector('.jn-wait')) return; // the panel was reused for something else meanwhile
  $('.pb', p).innerHTML = html + `<p class="jn-act"><button class="btn solid" data-print>Print</button><button class="btn" data-save>Save as a file</button><button class="linkish" data-wipe>Clear everything kept in this browser</button></p>`;
  $('[data-print]', p).onclick = printJournal; $('[data-save]', p).onclick = saveJournal;
  $('[data-wipe]', p).onclick = () => { if (confirm('Clear everything saved in this browser? Your works and reflections will be removed.')) { localStorage.removeItem('taraInom.v2'); try { indexedDB.deleteDatabase('taraInom.art'); } catch (e) {} location.reload(); } };
}

/** Print only the journal (print styles hide the rest of the page). */
export async function printJournal() {
  let sheet = $('#jn-print'); if (!sheet) { sheet = document.createElement('div'); sheet.id = 'jn-print'; document.body.append(sheet); }
  sheet.innerHTML = await body(true); document.body.classList.add('printing');
  await Promise.all([...sheet.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const done = () => { document.body.classList.remove('printing'); removeEventListener('afterprint', done); };
  addEventListener('afterprint', done); window.print(); setTimeout(done, 1500);
}

/** Download one self-contained HTML file. */
export async function saveJournal() {
  const css = `body{margin:0;background:#F3EADB;color:#2A1B12;font:16px/1.55 Georgia,'Times New Roman',serif}.jn{max-width:860px;margin:0 auto;padding:56px 32px}
.jn-k{font:13px system-ui,sans-serif;color:#9A5B2E;margin:0}.jn h2{font-weight:400;font-size:56px;line-height:1;margin:8px 0}.jn-d{color:#6b5847;font-style:italic}
.jn h3{font-weight:400;font-size:26px;border-top:1px solid #d8c8ad;padding-top:18px;margin:36px 0 14px}.jn h3 span{color:#9A5B2E;font-size:18px;margin-left:6px}
.jn-works{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}.jn-w{margin:0;break-inside:avoid}.jn-img{aspect-ratio:4/5;display:flex;align-items:flex-end;justify-content:center;background:#ebdfcb}
.jn-img img{max-width:100%;max-height:100%;object-fit:contain}.jn-w.k-memory .jn-img img,.jn-w.k-latte .jn-img img{width:100%;height:100%;object-fit:cover}.jn-img i{width:46%;aspect-ratio:1;border-radius:50%;margin:auto}
.jn-w figcaption{display:flex;flex-direction:column;gap:2px;margin-top:10px}.jn-w b{font-weight:400;font-size:21px}.jn-w span{font:12.5px/1.4 system-ui,sans-serif;color:#6b5847}.jn-w .q{font:italic 15px Georgia,serif;color:#2A1B12}
.jn-cups{display:flex;flex-wrap:wrap;gap:20px}.jn-cups figure{margin:0;width:120px;font:12.5px system-ui,sans-serif}.jn-cups img,.jn-cups i{display:block;width:120px;height:120px;border-radius:50%;object-fit:cover;background:#5a3520}
.jn-notes{display:grid;grid-template-columns:1fr 1fr;gap:18px}.jn-notes blockquote{margin:0;background:#fffaf0;padding:18px}.jn-notes p{margin:0 0 6px;font-size:20px}.jn-notes .b{font-size:15px;color:#6b5847}cite{font:12.5px system-ui;color:#9A5B2E}
@media print{body{background:#fff}.jn-img{background:#f6f0e6}}`;
  const html = `<!doctype html><html lang="fil"><head><meta charset="utf-8"><title>Tara, Inom? · My journal</title><style>${css}</style></head><body>${await body(true)}</body></html>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'tara-inom-journal.html';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); sfx('page');
}
