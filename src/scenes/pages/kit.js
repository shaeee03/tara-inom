// Shared pieces for the editorial rooms (01, 03, 05): paragraphs from the one-line-per-sentence script, optional
// illustrations with designed fallbacks, a heading parser, room continuity footer, and the two-glass "Tara!" toast.
import T from '../../content.js';
import { esc, inline, md, still } from '../../core/dom.js';
import { MANIFEST } from '../../assets/manifest.js';
import { extra } from '../../assets/extra.js';
import { sfx } from '../../core/audio.js';

const clean = ls => ls.filter(l => l && l !== '---' && !/^\[(Button|Instruction|Option|Text field|Optional|Discovered|Visited|Explored|Visitor)/.test(l));
/** Group short script lines into real paragraphs (about `n` lines each), keeping headings out. */
export function paras(lines, n = 3) {
  const out = []; let buf = [];
  const flush = () => { if (buf.length) out.push(`<p>${inline(buf.join(' '))}</p>`); buf = []; };
  for (const l of clean(lines)) { if (/^#/.test(l)) { flush(); continue; } buf.push(l.replace(/^\*(.+)\*$/, '$1')); if (buf.length >= n || /[?:]$/.test(l)) flush(); }
  flush(); return out.join('');
}
/** Split a block of script lines on "## " / "### " headings: [{h, level, lines}] (lines before the first heading get h ''). */
export function parts(lines) {
  const out = [{ h: '', level: 1, lines: [] }];
  for (const l of lines) { const m = l.match(/^(#{1,3})\s+(.+)/); if (m) out.push({ h: m[2], level: m[1].length, lines: [] }); else out[out.length - 1].lines.push(l); }
  return out;
}
export const find = (ps, h) => ps.find(p => p.h.toLowerCase().startsWith(h.toLowerCase())) || { h, lines: [] };
export const sprite = (id, cls = '') => MANIFEST[id] ? `<img class="spr ${cls}" src="${MANIFEST[id].file}" alt="" draggable="false">` : '';
/** An optional illustration if it has been supplied; otherwise a small arrangement of existing sprites. */
export function pic(id, fallbackIds = [], cls = '') {
  const x = extra(id);
  if (x) return `<figure class="xpic ${cls}"><img src="${x.file}" alt="" loading="lazy"></figure>`;
  return `<figure class="xpic fb ${cls}">${fallbackIds.map((f, i) => sprite(f, 'f' + i)).join('')}</figure>`;
}
/** Explicit previous / next room footer bar for clear cross-room continuity. */
export function roomSeq({ prev, next }) {
  return `<nav class="room-seq" aria-label="Exhibition sequence">
    ${prev ? `<a class="prev" href="#${esc(prev.id)}"><span>← Previous room · ${esc(prev.n)}</span><b>${esc(prev.t)}</b></a>` : '<span></span>'}
    ${next ? `<a class="next" href="#${esc(next.id)}"><span>Next room · ${esc(next.n)} →</span><b>${esc(next.t)}</b></a>` : ''}
  </nav>`;
}
/** Two glasses on a table: drag one to the other (or tap either) and they clink. */
export function toast(root, onClink) {
  const a = root.querySelector('.glass.a'), b = root.querySelector('.glass.b'); let done = false;
  const clink = () => {
    sfx('clink'); root.classList.remove('clinked'); void root.offsetWidth; root.classList.add('clinked');
    if (!done) { done = true; onClink && onClink(); }
  };
  [a, b].forEach(g => {
    let x0 = null, moved = 0;
    g.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; g.setPointerCapture(e.pointerId); g.classList.add('lift'); });
    g.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); g.style.translate = `${dx}px -14px`;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); if (ra.right > rb.left + ra.width * .25) { x0 = null; g.style.translate = ''; g.classList.remove('lift'); clink(); } });
    const up = () => { if (x0 === null) return; x0 = null; g.classList.remove('lift'); g.style.translate = ''; if (moved < 6) clink(); };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clink(); } });
  });
}
export const glasses = (left = 'bar-tagayan', right = 'bar-baso') => `<div class="clink-set"><button class="glass a" aria-label="A glass: drag it to the other glass, or press Enter, to say Tara!">${sprite(left)}</button><button class="glass b" aria-label="Another glass: tap to clink">${sprite(right)}</button><span class="clink-word" aria-hidden="true">Tara!</span></div>`;
export const go = (pg, sel) => pg.querySelector(sel)?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });

/** Shared Meet the Curators view: exact four curators equal-weight + Technology & Creative Assistance + acknowledgments. */
export function curatorsHTML() {
  const team = ['Trisha G. Espiritu', 'Timothy Lawrence G. Andal', 'Seth Anastacia Miclat', 'Marius Premediles'];
  const about = T.global.about;
  const teamIdx = about.indexOf('## The Curatorial Team');
  const intro = about.slice(0, teamIdx >= 0 ? teamIdx : about.length).filter(l => l !== '---');
  const foot = about.slice(about.lastIndexOf('---') + 1).filter(l => l !== '---');
  return `<div class="curators-panel">
    ${md(intro)}
    <hr>
    <h3>The Curatorial Team</h3>
    <ul class="curators-team">${team.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    <div class="curators-assist">
      <p class="meta-k">Technology &amp; Creative Assistance</p>
      <p>Developed with the assistance of Claude, ChatGPT, and Google AI Studio.</p>
    </div>
    <hr>
    <p class="curators-course">${foot.map(esc).join(' · ')}</p>
    ${md(T.global.ack)}
  </div>`;
}
export { esc, inline };
