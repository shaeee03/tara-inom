// Small DOM helpers + exhibition text renderer (footnotes, light markdown, side drawers).
import T from '../content.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const el = (tag, attrs = {}, html = '') => {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'style') e.style.cssText = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  if (html) e.innerHTML = html;
  return e;
};
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const still = () => document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function inline(s) {
  let h = esc(s);
  h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+?)\*/g, '$1<em>$2</em>');
  return h.replace(/\s?\[(\d+(?:,\s*\d+)*)\]/g, (m, n) => `<button class="fn" data-r="${n.replace(/\s/g, '')}" aria-label="Source ${n}">${n.replace(/\s/g, '')}</button>`);
}
export const paras = (lines, cls = '') => lines.filter(l => l && !l.startsWith('[')).map(l => `<p${cls ? ` class="${cls}"` : ''}>${inline(l)}</p>`).join('');

/** Render markdown-ish content lines (headings, emphasis, lists). */
export function md(lines) {
  let out = '', list = '';
  const flush = () => { if (list) { out += `<ul>${list}</ul>`; list = ''; } };
  for (const raw of lines) {
    const l = (raw || '').trim();
    if (!l || l === '---' || /^\[(Button|Instruction|Completion|Option|Text field|Optional)/.test(l)) { flush(); continue; }
    if (l.startsWith('- ')) { list += `<li>${inline(l.slice(2))}</li>`; continue; }
    flush();
    const m = l.match(/^(#{1,3})\s+(.+)$/);
    if (m) { out += `<h${m[1].length + 1}>${inline(m[2].replace(/\*\*/g, ''))}</h${m[1].length + 1}>`; continue; }
    if (/^\*\*[^*]+\*\*$/.test(l)) { out += `<h4>${inline(l.slice(2, -2))}</h4>`; continue; }
    if (/^\*[^*].*\*$/.test(l)) {
      const t = l.slice(1, -1);
      out += /^(Primary source|Source|The transformation)/.test(t) ? `<p class="src">${inline(t)}</p>` : `<p class="tagline">${inline(t)}</p>`;
      continue;
    }
    out += `<p>${inline(l)}</p>`;
  }
  flush();
  return out;
}

// Footnote popover, global
let pop;
export function initFootnotes() {
  pop = el('div', { class: 'fnpop', role: 'tooltip' });
  document.body.append(pop);
  document.addEventListener('click', e => {
    const f = e.target.closest('.fn');
    if (!f) { if (!e.target.closest('.fnpop')) pop.style.display = 'none'; return; }
    e.preventDefault();
    pop.innerHTML = f.dataset.r.split(',').map(i => {
      const r = T.refs[i];
      return r ? `<p style="margin:0 0 6px"><span class="meta-k" style="margin-right:6px">[${i}]</span>${esc(r.t)}${r.u ? ` <a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.l || 'Open')}</a>` : ''}</p>` : '';
    }).join('');
    const r = f.getBoundingClientRect();
    pop.style.display = 'block';
    pop.style.left = Math.max(12, Math.min(r.left + scrollX - 20, scrollX + innerWidth - 380)) + 'px';
    pop.style.top = (r.bottom + scrollY + 8) + 'px';
  });
}

let toastT;
export function toast(msg) {
  let t = $('.toast');
  if (!t) { t = el('div', { class: 'toast', role: 'status' }); document.body.append(t); }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2600);
}

// Side panel (exhibit text, curator's notes, journal, reader, settings) — one at a time.
export function panel(title, html, cls = '') {
  let p = $('#panel');
  if (!p) {
    p = el('aside', { id: 'panel', class: 'panel', 'aria-modal': 'false', role: 'dialog' });
    document.body.append(p);
    p.addEventListener('click', e => { if (e.target.closest('[data-close]')) closePanel(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  }
  p.className = 'panel ' + cls;
  p.innerHTML = `<div class="ph"><span>${esc(title)}</span><button class="x" data-close>Close</button></div><div class="pb">${html}</div>`;
  requestAnimationFrame(() => { p.classList.add('open'); $('.x', p).focus(); });
  return p;
}
export function closePanel() { const p = $('#panel'); if (p) p.classList.remove('open'); }
