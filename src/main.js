// Shell: minimal 3-zone header, hash router with asset preloading, journal, reading mode, settings.
import T from './content.js';
import { $, el, esc, inline, md, panel, initFootnotes, still } from './core/dom.js';
import { preload } from './core/assets.js';
import { state, save, on } from './core/state.js';
import { setSound, setVolume, unlock, sfx } from './core/audio.js';
import { openJournal } from './core/journal.js';

const ROOMS = [
  { n: '01', id: 'entrance', short: 'Entrance', t: 'Tara, Inom?', preload: ['en-room'], load: () => import('./scenes/pages/entrance.js') },
  { n: '02', id: 'workshop', short: 'Workshop', t: 'Ang Sining ng Pagtitimpla', preload: ['wk-bg'], load: () => import('./scenes/workshop/index.js') },
  { n: '03', id: 'history', short: 'Histories', t: 'Sa Bawat Salin, May Kasaysayan', preload: ['hs-ch1', 'hs-table'], load: () => import('./scenes/pages/history.js') },
  { n: '04', id: 'coffee', short: 'Coffee', t: 'Mula Tagay Hanggang Tasa', preload: ['cf-bg'], load: () => import('./scenes/coffee/index.js') },
  { n: '05', id: 'table', short: 'The Table', t: 'Sandali Lang, Maupo Ka Muna', preload: ['tb-chair', 'tb-hapag'], load: () => import('./scenes/pages/table.js') },
];
export const ROOM_LIST = ROOMS;
const root = $('#room');
let cleanup = null;

// ---------- persistent 3-zone header ----------
const mast = el('header', { class: 'mast' });
const count = () => (state.creations?.length || 0) + (state.cups?.length || 0);
mast.innerHTML = `<a class="mark" href="#entrance">Tara, Inom?</a>
<nav aria-label="Exhibition rooms">${ROOMS.map(r => `<a href="#${r.id}" data-room="${r.id}" title="${esc(r.n + ' · ' + r.t)}"><b>${r.n}</b><span>${esc(r.short)}</span></a>`).join('')}</nav>
<div class="tools">
  <button class="tool" data-sound aria-pressed="${!!state.settings.sound}" title="Toggle sound">${state.settings.sound ? 'Sound On' : 'Sound Off'}</button>
  <button class="tool" data-journal>Journal <span class="j-count">${count() || ''}</span></button>
  <button class="tool" data-read>Read</button>
  <button class="tool" data-settings aria-label="Settings">Settings</button>
</div>`;
document.body.prepend(mast);

const soundBtn = mast.querySelector('[data-sound]');
const jCountEl = mast.querySelector('.j-count');
const syncSound = () => {
  soundBtn.setAttribute('aria-pressed', !!state.settings.sound);
  soundBtn.textContent = state.settings.sound ? 'Sound On' : 'Sound Off';
};
const syncJournalCount = () => {
  const n = count();
  jCountEl.textContent = n > 0 ? String(n) : '';
};

mast.addEventListener('click', e => {
  if (e.target.closest('[data-sound]')) {
    unlock();
    const next = !state.settings.sound;
    setSound(next);
    if (next) sfx('chime');
    syncSound();
    return;
  }
  if (e.target.closest('[data-journal]')) return journal();
  if (e.target.closest('[data-read]')) return reader();
  if (e.target.closest('[data-settings]')) return settings();
});

// ---------- router with smooth crossfade & preloading ----------
let current = null, routeToken = 0;
async function route() {
  const [id, sub] = location.hash.slice(1).split('/');
  const room = ROOMS.find(r => r.id === id) || ROOMS[0];
  mast.querySelectorAll('nav a').forEach(a => a.dataset.room === room.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.body.dataset.room = room.id;
  document.title = `${room.t} · Tara, Inom?`;
  if (current === room.id && cleanup && cleanup.sub) { cleanup.sub(sub); return; }

  const token = ++routeToken;
  if (cleanup && !still()) {
    root.classList.add('leaving');
    await Promise.all([new Promise(r => setTimeout(r, 220)), preload(room.preload)]);
    if (token !== routeToken) return;
  } else {
    await preload(room.preload);
    if (token !== routeToken) return;
  }

  cleanup && cleanup();
  cleanup = null;
  root.innerHTML = '';
  current = room.id;
  scrollTo(0, 0);
  root.classList.remove('leaving');
  root.classList.add('arriving');
  setTimeout(() => root.classList.remove('arriving'), 520);

  const loading = el('p', { class: 'loading' }, esc(T.global.loading[Math.floor(Math.random() * T.global.loading.length)]));
  root.append(loading);
  try {
    const m = await room.load();
    if (token !== routeToken) return;
    loading.remove();
    cleanup = m.mount(root, sub);
  } catch (err) {
    loading.textContent = 'This room could not open. ' + err.message;
    console.error(err);
  }
}
addEventListener('hashchange', route);

// ---------- journal ----------
function journal() { openJournal(); }

// ---------- reading mode ----------
function render(v, depth = 3) {
  if (v == null) return '';
  if (typeof v === 'string') return v.startsWith('#') || v.startsWith('**') ? md([v]) : (/^\[(Button|Instruction|Option)/.test(v) ? '' : `<p>${inline(v)}</p>`);
  if (Array.isArray(v)) return v.every(x => typeof x === 'string') ? md(v) : v.map(x => render(x, depth)).join('');
  const h = v.h || v.title || v.name || v.t;
  let out = h ? `<h${Math.min(depth, 5)}>${inline(h)}</h${Math.min(depth, 5)}>` : '';
  for (const [k, x] of Object.entries(v)) {
    if (['h', 'title', 'name', 't', 'id', 'slug', 'color', 's', 'img', 'pos', 'lon', 'lat'].includes(k)) continue;
    if (Array.isArray(x) && x.length && Array.isArray(x[0])) {
      out += `<dl>${x.map(r => `<dt>${esc(r[0])}</dt><dd>${inline(String(r[1]))}</dd>`).join('')}</dl>`;
      continue;
    }
    out += render(x, depth + 1);
  }
  return out;
}

function reader(goto) {
  const sec = [
    ['Room 01 · Tara, Inom?', T.p1],
    ['Room 02 · Ang Sining ng Pagtitimpla', T.p2],
    ['Room 03 · Sa Bawat Salin, May Kasaysayan', T.p3],
    ['Room 04 · Mula Tagay Hanggang Tasa', T.p4],
    ['Room 05 · Sandali Lang, Maupo Ka Muna', T.p5]
  ];
  const refs = Object.entries(T.refs).map(([i, r]) => `<li id="ref-${i}">[${i}] ${esc(r.t)}${r.u ? ` <a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.l || 'Link')}</a>` : ''}</li>`).join('');
  panel('Reading mode', `<nav class="rtoc">${sec.map((s, i) => `<a href="#" data-go="r${i}">${esc(s[0])}</a>`).join('')}<a href="#" data-go="rrefs">References</a></nav>
    ${sec.map((s, i) => `<section id="r${i}" class="rsec"><h2 class="d">${esc(s[0])}</h2>${render(s[1])}</section>`).join('')}
    <section class="rsec">${md(T.global.disclaimer)}${md(T.global.about)}${md(T.global.ack)}</section>
    <section id="rrefs" class="rsec"><h2 class="d">References</h2><ol class="refs">${refs}</ol></section>`, 'reader wide');
  if (goto) setTimeout(() => document.getElementById(goto)?.scrollIntoView(), 350);
  $('#panel .rtoc').onclick = e => {
    const a = e.target.closest('[data-go]');
    if (a) { e.preventDefault(); document.getElementById(a.dataset.go).scrollIntoView({ behavior: 'smooth' }); }
  };
}

// ---------- settings ----------
function settings() {
  const s = state.settings;
  panel('Settings', `<div class="settings"><h2 class="d">Make yourself comfortable</h2>
    <label class="row"><span>Sound</span><input type="checkbox" data-k="sound" ${s.sound ? 'checked' : ''}></label>
    <label class="row"><span>Volume</span><input type="range" min="0" max="1" step=".05" value="${s.volume ?? 0.6}" data-k="volume"></label>
    <label class="row"><span>Reduce movement</span><input type="checkbox" data-k="still" ${s.still ? 'checked' : ''}></label>
  </div>`, 'reader');
  $('#panel .settings').onchange = e => {
    const k = e.target.dataset.k, v = e.target.type === 'checkbox' ? e.target.checked : +e.target.value;
    if (k === 'sound') { unlock(); setSound(v); if (v) sfx('chime'); syncSound(); }
    if (k === 'volume') setVolume(v);
    if (k === 'still') { s.still = v; save(); document.body.classList.toggle('still', v); }
  };
}

// ---------- boot ----------
document.body.classList.toggle('still', !!state.settings.still);
addEventListener('pointerdown', unlock, { once: true });
addEventListener('keydown', unlock, { once: true });
initFootnotes();
route();
document.addEventListener('ti:open', e => ({
  journal,
  settings,
  reader: () => reader(),
  sources: () => reader('rrefs'),
  curators: () => panel('Meet the curators', md(T.global.about) + md(T.global.ack) + md(T.global.disclaimer), 'reader')
}[e.detail]?.()));
on(type => {
  if (type === 'creation' || type === 'found') {
    syncJournalCount();
    if (type === 'creation') mast.querySelector('[data-journal]').animate?.([{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], { duration: 360 });
  }
});
