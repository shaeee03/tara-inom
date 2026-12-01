/* Shell: 3-zone header with full room labels on desktop + mobile exhibition drawer, safe skip link, hash router, journal, reading mode, settings. */
import T from './content.js';
import { $, el, esc, inline, md, panel, initFootnotes, still } from './core/dom.js';
import { preload } from './core/assets.js';
import { state, save, on } from './core/state.js';
import { setSound, setVolume, unlock, sfx, ambience } from './core/audio.js';
import { openJournal } from './core/journal.js';
import { initStains, clearStains } from './core/stains.js';
import { curatorsHTML } from './scenes/pages/kit.js';

const ROOMS = [
  { n: '01', id: 'entrance', short: 'Entrance', t: 'Tara, Inom?', preload: ['en-room'], load: () => import('./scenes/pages/entrance.js') },
  { n: '02', id: 'workshop', short: 'Workshop', t: 'Ang Sining ng Pagtitimpla', preload: ['wk-bg'], load: () => import('./scenes/workshop/index.js') },
  { n: '03', id: 'history', short: 'Histories', t: 'Sa Bawat Salin, May Kasaysayan', preload: ['hs-ch1', 'hs-table'], load: () => import('./scenes/pages/history.js') },
  { n: '04', id: 'coffee', short: 'Coffee House', t: 'Mula Tagay Hanggang Tasa', preload: ['cf-bg'], load: () => import('./scenes/coffee/index.js') },
  { n: '05', id: 'table', short: 'The Table', t: 'Sandali Lang, Maupo Ka Muna', preload: ['tb-chair', 'tb-hapag'], load: () => import('./scenes/pages/table.js') },
];
export const ROOM_LIST = ROOMS;
const root = $('#room');
let cleanup = null;

// Fix skip-link so clicking #room focuses main without triggering hashchange room reset
document.querySelector('.skip-link')?.addEventListener('click', e => {
  e.preventDefault();
  root.focus();
  root.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });
});

// ---------- persistent 3-zone header ----------
const mast = el('header', { class: 'mast' });
const count = () => (state.creations?.length || 0) + (state.cups?.length || 0);
mast.innerHTML = `<a class="mark" href="#entrance">Tara, Inom?</a>
<nav aria-label="Exhibition rooms">${ROOMS.map(r => `<a href="#${r.id}" data-room="${r.id}" title="${esc(r.n + ' · ' + r.t)}"><b>${r.n}</b><span>${esc(r.short)}</span></a>`).join('')}</nav>
<button class="mob-room-btn" type="button" aria-expanded="false" aria-controls="mob-rooms-drawer"><b>01</b><span>Entrance</span><span aria-hidden="true">▾</span></button>
<div class="tools">
  <button class="tool" data-sound aria-pressed="${!!state.settings.sound}" title="Toggle sound">${state.settings.sound ? 'Sound On' : 'Sound Off'}</button>
  <button class="tool" data-journal>Journal <span class="j-count">${count() || ''}</span></button>
  <button class="tool" data-read>Read</button>
  <button class="tool" data-settings aria-label="Settings">Settings</button>
</div>`;
document.body.prepend(mast);

const mobDrawer = el('div', { id: 'mob-rooms-drawer', class: 'mast-drawer', role: 'dialog', 'aria-label': 'Exhibition rooms and tools' });
mobDrawer.innerHTML = `<ul class="mast-drawer-list">${ROOMS.map(r => `<li><a href="#${r.id}" data-room="${r.id}"><b>${r.n}</b><span>${esc(r.short)}</span><small>${esc(r.t)}</small></a></li>`).join('')}</ul>
  <div class="mast-drawer-tools">
    <button type="button" data-sound>${state.settings.sound ? 'Sound On' : 'Sound Off'}</button>
    <button type="button" data-read>Reading mode</button>
    <button type="button" data-settings>Settings</button>
  </div>`;
document.body.append(mobDrawer);

const mobBtn = mast.querySelector('.mob-room-btn');
const closeMobDrawer = () => {
  mobDrawer.classList.remove('open');
  mobBtn.setAttribute('aria-expanded', 'false');
};
mobBtn.addEventListener('click', () => {
  const next = !mobDrawer.classList.contains('open');
  mobDrawer.classList.toggle('open', next);
  mobBtn.setAttribute('aria-expanded', String(next));
});
mobDrawer.addEventListener('click', e => {
  if (e.target.closest('a')) { closeMobDrawer(); return; }
  if (e.target.closest('[data-sound]')) { toggleSound(); return; }
  if (e.target.closest('[data-read]')) { closeMobDrawer(); return reader(); }
  if (e.target.closest('[data-settings]')) { closeMobDrawer(); return settings(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobDrawer(); });
document.addEventListener('pointerdown', e => {
  if (mobDrawer.classList.contains('open') && !e.target.closest('#mob-rooms-drawer') && !e.target.closest('.mob-room-btn')) {
    closeMobDrawer();
  }
});

const soundBtn = mast.querySelector('[data-sound]');
const mobSoundBtn = mobDrawer.querySelector('[data-sound]');
const jCountEl = mast.querySelector('.j-count');
const syncSound = () => {
  const onSound = !!state.settings.sound;
  soundBtn.setAttribute('aria-pressed', onSound);
  soundBtn.textContent = onSound ? 'Sound On' : 'Sound Off';
  mobSoundBtn.textContent = onSound ? 'Sound On' : 'Sound Off';
};
const toggleSound = () => {
  unlock();
  const next = !state.settings.sound;
  setSound(next);
  if (next) sfx('chime');
  syncSound();
};
const syncJournalCount = () => {
  const n = count();
  jCountEl.textContent = n > 0 ? String(n) : '';
};

mast.addEventListener('click', e => {
  if (e.target.closest('[data-sound]')) return toggleSound();
  if (e.target.closest('[data-journal]')) { closeMobDrawer(); return journal(); }
  if (e.target.closest('[data-read]')) { closeMobDrawer(); return reader(); }
  if (e.target.closest('[data-settings]')) { closeMobDrawer(); return settings(); }
});

// ---------- router with smooth crossfade, focus restoration & preloading ----------
let current = null, routeToken = 0, initialRoute = true;
async function route() {
  const raw = location.hash.slice(1);
  if (raw === 'room') return;
  const [id, sub] = raw.split('/');
  const room = ROOMS.find(r => r.id === id) || ROOMS[0];
  closeMobDrawer();
  mast.querySelectorAll('nav a').forEach(a => a.dataset.room === room.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  mobDrawer.querySelectorAll('a').forEach(a => a.dataset.room === room.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  mobBtn.querySelector('b').textContent = room.n;
  mobBtn.querySelector('span').textContent = room.short;

  document.body.dataset.room = room.id;
  document.title = `${room.t} · Tara, Inom?`;
  ambience(room.id);
  if (current === room.id && cleanup && cleanup.sub) { cleanup.sub(sub); return; }

  const token = ++routeToken;
  if (cleanup && !still()) {
    root.classList.add('leaving');
    await Promise.all([new Promise(r => setTimeout(r, 200)), preload(room.preload)]);
    if (token !== routeToken) return;
  } else {
    await preload(room.preload);
    if (token !== routeToken) return;
  }

  cleanup && cleanup();
  cleanup = null;
  clearStains();
  root.innerHTML = '';
  current = room.id;
  scrollTo(0, 0);
  root.classList.remove('leaving');
  root.classList.add('arriving');
  setTimeout(() => root.classList.remove('arriving'), 460);

  const loading = el('p', { class: 'loading' }, esc(T.global.loading[Math.floor(Math.random() * T.global.loading.length)]));
  root.append(loading);
  try {
    const m = await room.load();
    if (token !== routeToken) return;
    loading.remove();
    cleanup = m.mount(root, sub);
    if (!initialRoute) root.focus({ preventScroll: true });
    initialRoute = false;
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
    <section class="rsec">${md(T.global.disclaimer)}${curatorsHTML()}</section>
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
initStains();
route();
document.addEventListener('ti:open', e => ({
  journal,
  settings,
  reader: () => reader(),
  sources: () => reader('rrefs'),
  curators: () => panel('Meet the curators', curatorsHTML() + md(T.global.disclaimer), 'reader')
}[e.detail]?.()));
on(type => {
  if (type === 'creation' || type === 'found') {
    syncJournalCount();
    if (type === 'creation') mast.querySelector('[data-journal]').animate?.([{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], { duration: 360 });
  }
});
