// Station B · Pagtitimpla — the bar, made as simple as the Round 1 prototype:
//   1 tap a bottle → it pours into the mixing glass
//   2 tap fruit, herbs or ice → they drop in (optional)        · Haluin / Ibalik / Itapon under the glass
//   3 tap a glass → the drink is served and Mang Isko reads it
// The painted chalkboard holds the mode switch, the three steps and what is in the glass. Every object is a button.
import T from '../../content.js';
import { el, esc, still } from '../../core/dom.js';
import { liquid } from '../../components/liquid.js';
import { sfx, pour as pourSound } from '../../core/audio.js';
import { art, AT } from '../../core/assets.js';
import * as R from './rules.js';
import { showResult } from './result.js';
import { state, save } from '../../core/state.js';

const SHELF_A = 575, SHELF_B = 847, BACK = 1468, FRONT = 1566;
const BOTTLE_X = [1815, 2030, 2245, 2460];
const ING = [ // [id, cx, bottom, height]: two rows on the counter, left of the mixing glass
  ['bar-mango', 1665, 1432, 92], ['bar-calamansi', 1780, 1432, 82], ['bar-panutsa', 1895, 1432, 56], ['bar-cream', 2010, 1432, 92], ['wk-egg', 2125, 1432, 66],
  ['bar-luya', 1660, FRONT, 64], ['bar-pandan', 1770, FRONT, 96], ['bar-tanglad', 1875, FRONT, 96], ['wk-tablea', 1985, FRONT, 66], ['wk-milk', 2090, FRONT, 92], ['bar-ice', 2200, FRONT, 82],
];
const SHORT = { 'bar-cream': 'Cream', 'bar-panutsa': 'Panutsa', 'bar-ice': 'Ice', 'wk-egg': 'Egg yolk' };
const GLASS = AT('bar-mixglass', 2450, BACK + 10, 390);
const SPOON = AT('bar-spoon', 2640, BACK + 4, 200);
const VES = { 'bar-baso': AT('bar-baso', 2790, BACK, 230), 'bar-tagayan': AT('bar-tagayan', 2935, BACK, 130), 'bar-coupe': AT('bar-coupe', 3075, BACK, 210) };
const BOARD = { wide: [2748, 398, 392, 566], tall: [2748, 398, 392, 566] };
const CTRL = { wide: [2262, 1494, 390, 64], tall: [2262, 1494, 390, 64] };
const POUR = 2.4, ADD = 1.2;
const NAME = { ...Object.fromEntries(R.BOTTLES.map(b => [b.id, b.name])), ...Object.fromEntries(Object.entries(R.INGREDIENTS).map(([k, v]) => [k, v.name])), ice: 'Ice' };
// clear spirits are nearly invisible on painted glass: give them a faint cool tint so the level reads
const tint = c => { const v = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); return v.every(x => x > 225) ? '#C6D5DB' : c; };

export function mountBar(ctx) {
  const { stage, isko } = ctx; const N = {}; const timers = [];
  state.barOrders = state.barOrders || {};
  const firstOpen = () => Math.max(0, R.ORDERS.findIndex(o => !state.barOrders[o.name]));
  const S = { parts: [], stirred: false, mode: 'apprentice', order: firstOpen(), busy: false, hist: [], done: false };
  const order = () => R.ORDERS[S.order];
  // ---------- objects ----------
  R.BOTTLES.forEach((b, i) => { N[b.id] = ctx.put(b.id, AT(b.id, BOTTLE_X[i % 4], i < 4 ? SHELF_A : SHELF_B, 230), { grab: true, label: `${b.name}: tap to pour into the mixing glass` }); N[b.id].append(el('span', { class: 'name' }, esc(b.name))); });
  ING.forEach(([id, x, y, h]) => { N[id] = ctx.put(id, AT(id, x, y, h), { grab: true, label: `${NAME[id] || 'Ice'}: tap to add`, cls: 'ing' }); N[id].append(el('span', { class: 'name' }, esc(SHORT[id] || NAME[id]))); });
  N.glass = ctx.put('bar-mixglass', GLASS, { label: 'The mixing glass' }); N.glass.style.zIndex = 6;
  N.spoon = ctx.put('bar-spoon', SPOON, { grab: true, label: 'Bar spoon: tap to stir' }); N.spoon.style.zIndex = 7;
  for (const v of Object.keys(R.VESSELS)) { N[v] = ctx.put(v, VES[v], { grab: true, label: `${R.VESSELS[v]}: tap to serve the drink in this glass`, cls: 'vessel' }); N[v].append(el('span', { class: 'name' }, esc(R.VESSELS[v]))); }
  const GL = liquid(N.glass, 'bar-mixglass', { capacity: 10 });
  const VL = Object.fromEntries(Object.keys(R.VESSELS).map(v => [v, liquid(N[v], v, { capacity: 10 })]));
  const stream = el('div', { class: 'stream' }); stream.hidden = true; stage.world.append(stream);
  // a poured stream: an SVG arc in world space from the bottle's moving mouth to the liquid surface
  const NS = 'http://www.w3.org/2000/svg', flowSvg = document.createElementNS(NS, 'svg'); flowSvg.classList.add('flow'); flowSvg.setAttribute('width', '3200'); flowSvg.setAttribute('height', '1800');
  flowSvg.innerHTML = '<path class="f-body"/><path class="f-dash"/>'; stage.world.append(flowSvg);
  const flow = (x1, y1, x2, y2, color, w = 8) => { const d = `M${x1} ${y1}Q${x1 - 14} ${y1 + (y2 - y1) * .25} ${x2} ${y2}`; flowSvg.querySelectorAll('path').forEach(p => p.setAttribute('d', d)); flowSvg.style.setProperty('--fc', color); flowSvg.style.setProperty('--fw', w); flowSvg.classList.add('on'); };
  const rot = (dx, dy, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), si = Math.sin(a); return [dx * c - dy * si, dx * si + dy * c]; };
  const aim = (node, fx, fy, deg, tx, ty) => { const [x, y, w, h] = stage.rect(node); const [rx, ry] = rot(w * (fx - .5), h * (fy - .5), deg); return [tx - (x + w / 2 + rx), ty - (y + h / 2 + ry)]; };
  const ctrl = el('div', { class: 'bar-row', role: 'group', 'aria-label': 'Mixing glass controls' },
    `<button data-c="stir">Haluin <small>stir</small></button><button data-c="undo">Ibalik <small>undo</small></button><button data-c="empty">Itapon <small>empty</small></button>`);
  stage.add(ctrl, CTRL);
  const board = el('div', { class: 'chalk', role: 'region', 'aria-label': 'Chalkboard: mode, steps and what is in the glass' }); stage.add(board, BOARD);

  // ---------- chalkboard ----------
  const liquidParts = () => S.parts.filter(p => p.amount > 0);
  const have = k => S.parts.some(p => p.key === k);
  function contents() {
    if (!S.parts.length) return '<p class="ch-in empty">Walang laman pa. The glass is empty.</p>';
    const ice = S.parts.find(p => p.key === 'ice'); const ls = liquidParts().map(p => NAME[p.key]);
    return `<p class="ch-in"><span>Sa baso</span>${esc([...new Set(ls)].join(', '))}${ice ? `${ls.length ? ', ' : ''}ice ×${GL.cubes}` : ''}${S.stirred ? ' · <i>hinalo</i>' : ''}</p>`;
  }
  function drawBoard() {
    const tabs = `<div class="ctabs" role="tablist"><button role="tab" aria-selected="${S.mode === 'artisan'}" data-m="artisan">Ikaw naman</button><button role="tab" aria-selected="${S.mode === 'apprentice'}" data-m="apprentice">Matuto muna</button></div>`;
    if (S.mode === 'artisan') {
      const has = liquidParts().length > 0, extra = S.parts.some(p => R.INGREDIENTS[p.key] || p.key === 'ice');
      const items = [['Ibuhos', 'tap a bottle on the shelf'], ['Dagdagan', 'fruit, herbs or ice, if you like'], ['Isalin', 'tap a glass to serve it']];
      const done = [has, extra, false]; const cur = !has ? 0 : extra ? 2 : 1;
      board.innerHTML = `${tabs}<p class="ch-h">Ikaw naman.</p><p class="ch-s">Your own composition. There is no wrong answer.</p><ol class="ch-steps">${items.map(([a, b], i) => `<li class="${done[i] ? 'done' : ''} ${i === cur || (i === 2 && has) ? 'cur' : ''}"><b>${a}</b> <span>${b}</span></li>`).join('')}</ol>${contents()}`;
    } else {
      const o = order(), x = R.exhibit(o.name), meta = k => (x.meta.find(m => m[0] === k) || ['', ''])[1];
      const chk = R.checkOrder(o, S.parts); const have = new Set(S.parts.map(p => p.key));
      board.innerHTML = `${tabs}<div class="ord-nav"><button data-o="-1" aria-label="Previous order">‹</button><span>Order ${S.order + 1} of ${R.ORDERS.length}</span><button data-o="1" aria-label="Next order">›</button></div>
        <div class="ord-dots">${R.ORDERS.map((r, i) => `<button class="${state.barOrders[r.name] ? 'made' : ''} ${i === S.order ? 'cur' : ''}" data-i="${i}" title="${esc(r.name)}${state.barOrders[r.name] ? ' (made)' : ''}"></button>`).join('')}</div>
        <p class="ch-h">${esc(o.name)}${state.barOrders[o.name] ? ' <small>✓</small>' : ''}</p><p class="ch-s">${esc(meta('Classification'))}. ${esc(meta('Geographical context') || meta('Contemporary elements'))}.</p>
        <ul class="ch-steps check">${o.need.map(k => `<li class="${have.has(k) ? 'done' : ''}"><b>${esc(NAME[k])}</b></li>`).join('')}${(o.opt || []).map(k => `<li class="${have.has(k) ? 'done' : ''}"><b>${esc(NAME[k])}</b> <span>optional</span></li>`).join('')}<li class="${chk.ok ? 'cur' : ''}"><b>Isalin</b> <span>tap any glass</span></li></ul>`;
      board.querySelectorAll('[data-o]').forEach(b => b.onclick = () => setOrder((S.order + +b.dataset.o + R.ORDERS.length) % R.ORDERS.length));
      board.querySelectorAll('[data-i]').forEach(b => b.onclick = () => setOrder(+b.dataset.i));
    }
    board.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
  }
  function setMode(m) {
    if (m === S.mode || S.busy) return; S.mode = m; sfx('page'); empty(true); guide();
    if (m === 'apprentice') announce(); else isko.say('Ikaw naman. Make anything you like: start with a bottle.', 'curious');
  }
  function setOrder(i) { if (S.busy) return; S.order = i; sfx('page'); empty(true); guide(); announce(); }
  function announce() { const o = order(), x = R.exhibit(o.name); isko.say(`${o.name}: ${x.tag} ${o.need.length > 1 ? 'Only what it needs is lit.' : 'Find its bottle on the shelf.'}`, 'curious'); isko.point(N[o.need[0]]); }
  // Matuto muna greys out everything the current order does not use (the prototype's guided pour)
  function guide() {
    const o = order(), ok = new Set([...o.need, ...(o.opt || [])].map(k => k === 'ice' ? 'bar-ice' : k));
    [...R.BOTTLES.map(b => b.id), ...ING.map(i => i[0])].forEach(id => { const off = S.mode === 'apprentice' && !ok.has(id); N[id].classList.toggle('dim', off); N[id].setAttribute('aria-disabled', off ? 'true' : 'false'); });
  }
  // ---------- helpers ----------
  const snap = () => S.hist.push({ parts: S.parts.map(p => ({ ...p })), layers: GL.layers.map(l => ({ ...l })), blended: GL.blended, cubes: GL.cubes, stirred: S.stirred });
  const center = n => { const [x, y, w, h] = stage.rect(n); return [x + w / 2, y + h / 2]; };
  const surfaceY = () => { const [, y, , h] = stage.rect(N.glass); return y + h * (.87 - .78 * Math.min(1, GL.total / 10)); };
  const after = (ms, f) => timers.push(setTimeout(f, ms));
  const anim = (n, kf, o) => still() ? Promise.resolve() : n.animate(kf, { fill: 'forwards', ...o }).finished.catch(() => {});
  let alive = true; const LEFT = new Error('left the room');
  const wait = ms => new Promise((r, j) => setTimeout(() => alive ? r() : j(LEFT), still() ? 0 : ms)); // a pour in progress stops when the visitor leaves
  function blocked(id) {
    if (S.busy) return true;
    if (N[id]?.getAttribute('aria-disabled') === 'true') { isko.say('Hindi kasama ’yan sa order. Use the lit-up ones, or switch the board to Ikaw naman.', 'curious'); sfx('thud'); return true; }
    if (GL.full) { isko.say('Puno na ang baso. The glass is full: tap a glass on the right to serve it.', 'curious'); nudgeVessels(); return true; }
    return false;
  }
  function addPart(key, amount) { const last = S.parts[S.parts.length - 1]; if (last && last.key === key) last.amount += amount; else S.parts.push({ key, amount }); S.stirred = false; }

  // ---------- 1 · pour from a bottle ----------
  async function pour(b) {
    if (blocked(b.id)) return; S.busy = true; snap(); ctx.hideLabel(); const n = N[b.id];
    const g = stage.rect(N.glass), gx = g[0] + g[2] / 2, gtop = g[1], TILT = -122;
    // the bottle's mouth (top centre of the sprite) ends a little above and right of the glass centre
    const mx = gx + 18, my = gtop - 70; const [tx, ty] = aim(n, .5, .03, TILT, mx, my); const [ux, uy] = aim(n, .5, .5, 0, mx + 120, my - 120);
    n.classList.add('pouring'); sfx('cup');
    await anim(n, [{ translate: '0 0', rotate: '0deg' }, { translate: `0px -26px`, rotate: '0deg', offset: .2 }, { translate: `${ux}px ${uy}px`, rotate: '-35deg', offset: .65 }, { translate: `${tx}px ${ty}px`, rotate: TILT + 'deg' }], { duration: 760, easing: 'cubic-bezier(.45,0,.2,1)' });
    const col = tint(b.color); pourSound(true);
    for (let i = 0; i < 9; i++) { if (!still()) flow(mx, my, gx + 4, surfaceY(), col); await wait(70); GL.add(col, POUR / 9, b.id); }
    addPart(b.id, POUR); flowSvg.classList.remove('on'); pourSound(false); sfx('drop');
    await anim(n, [{ translate: `${tx}px ${ty}px`, rotate: TILT + 'deg' }, { translate: `${ux}px ${uy}px`, rotate: '-30deg', offset: .4 }, { translate: '0 0', rotate: '0deg' }], { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)' });
    n.getAnimations().forEach(a => a.cancel()); n.classList.remove('pouring'); S.busy = false;
    if (liquidParts().length === 1 && S.mode === 'artisan') isko.say(`${b.name}. Magandang simula. Add fruit, herbs or ice from the counter, or tap a glass to serve.`, 'curious'); else react();
    update();
  }
  // ---------- 2 · drop in fruit, herbs, cream, ice ----------
  async function toss(id) {
    if (blocked(id)) return; S.busy = true; snap(); ctx.hideLabel();
    const src = stage.rect(N[id]), [gx] = center(N.glass), gtop = stage.rect(N.glass)[1];
    const fly = el('div', { class: 'obj fly' }); fly.append(art(id === 'bar-ice' ? 'bar-cube' : id)); stage.world.append(fly);
    const w = id === 'bar-ice' ? 52 : src[2] * .6, h = id === 'bar-ice' ? 54 : src[3] * .6; Object.assign(fly.style, { left: (src[0] + src[2] / 2 - w / 2) + 'px', top: src[1] + 'px', width: w + 'px', height: h + 'px' });
    const dx = gx - (src[0] + src[2] / 2), dy = surfaceY() - h / 2 - src[1];
    sfx('drop');
    await anim(fly, [{ translate: '0 0', rotate: '0deg' }, { translate: `${dx * .55}px ${gtop - src[1] - 200}px`, rotate: '-40deg', offset: .55 }, { translate: `${dx}px ${dy}px`, rotate: '-80deg', opacity: .15 }], { duration: 600, easing: 'cubic-bezier(.4,0,.6,1)' });
    fly.remove();
    if (id === 'bar-ice') { GL.cube(); sfx('ice'); if (!have('ice')) S.parts.push({ key: 'ice', amount: 0 }); }
    else { const it = R.INGREDIENTS[id]; const got = GL.add(it.color, it.float ? ADD / 2 : ADD, id); addPart(id, got); sfx('plop'); if (!still()) N.glass.animate([{ scale: '1 1' }, { scale: '1.025 .975' }, { scale: '1 1' }], { duration: 240 }); }
    S.busy = false; react(); update();
  }
  // ---------- stir (optional) ----------
  async function stir() {
    if (S.busy) return; if (!liquidParts().length) { isko.say('Wala pang laman. Pour something first: tap a bottle on the shelf.', 'curious'); isko.point(N[S.mode === 'apprentice' ? order().need[0] : 'bar-buko']); return; }
    S.busy = true; snap(); const [sx, sy] = center(N.spoon), [gx] = center(N.glass), gtop = stage.rect(N.glass)[1];
    const tx = gx - sx, ty = gtop + 30 - (sy - stage.rect(N.spoon)[3] / 2);
    await anim(N.spoon, [{ translate: '0 0' }, { translate: `${tx}px ${ty - 80}px`, offset: .6 }, { translate: `${tx}px ${ty}px` }], { duration: 480 });
    for (let i = 0; i < 4; i++) { sfx('ice'); await anim(N.spoon, [{ translate: `${tx}px ${ty}px`, rotate: '0deg' }, { translate: `${tx - 26}px ${ty}px`, rotate: '-6deg' }, { translate: `${tx + 26}px ${ty}px`, rotate: '6deg' }, { translate: `${tx}px ${ty}px`, rotate: '0deg' }], { duration: 250 }); }
    GL.blend(); S.stirred = true;
    await anim(N.spoon, [{ translate: `${tx}px ${ty}px` }, { translate: '0 0' }], { duration: 420 }); N.spoon.getAnimations().forEach(a => a.cancel());
    S.busy = false; isko.say('Ayan, naghalo na. Now tap a glass to serve it.', 'happy'); nudgeVessels(); update();
  }
  // ---------- 3 · serve into a glass → Mang Isko reads it ----------
  async function serve(v) {
    if (S.busy) return;
    if (!liquidParts().length) { isko.say('Wala pang isasalin. Start with a bottle from the shelf.', 'curious'); isko.point(N[S.mode === 'apprentice' ? order().need[0] : 'bar-buko']); sfx('thud'); return; }
    if (S.mode === 'apprentice') { const c = R.checkOrder(order(), S.parts); if (!c.ok) { isko.say(`Kulang pa: ${c.missing.map(k => NAME[k].toLowerCase()).join(', ')}. Check the chalkboard.`, 'curious'); if (c.missing[0]) isko.point(N[c.missing[0] === 'ice' ? 'bar-ice' : c.missing[0]]); sfx('thud'); return; } }
    if (S.done) clearVessels();
    S.busy = true; document.querySelectorAll('.workshop .nudge').forEach(n => n.classList.remove('nudge'));
    const g = stage.rect(N.glass), t = stage.rect(N[v]);
    const tx = t[0] + t[2] / 2 - (g[0] + g[2] / 2) - g[3] * .40, ty = t[1] - g[1] - g[3] * .62;
    sfx('cup'); await anim(N.glass, [{ translate: '0 0', rotate: '0deg' }, { translate: `${tx}px ${ty - 40}px`, rotate: '20deg', offset: .5 }, { translate: `${tx}px ${ty}px`, rotate: '96deg' }], { duration: 720, easing: 'cubic-bezier(.4,0,.2,1)' });
    pourSound(true); const layers = GL.layers.map(l => ({ ...l })), blended = GL.blended || S.stirred, cubes = GL.cubes; const tot = layers.reduce((a, l) => a + l.amount, 0);
    const fit = Math.min(1, 8.5 / Math.max(tot, 1)) * (tot < 5 ? 1.5 : 1);
    for (let i = 1; i <= 8; i++) { await wait(65); VL[v].setLayers(layers.map(l => ({ ...l, amount: l.amount * fit * i / 8 })), blended); }
    VL[v].setCubes(Math.min(3, cubes)); pourSound(false);
    await anim(N.glass, [{ translate: `${tx}px ${ty}px`, rotate: '96deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 560, easing: 'cubic-bezier(.4,0,.2,1)' }); N.glass.getAnimations().forEach(a => a.cancel());
    N[v].classList.add('served'); sfx('chime'); S.done = v;
    const parts = S.parts.map(p => ({ ...p })); const o = order(); const recreated = S.mode === 'apprentice' ? R.checkOrder(o, parts).ok : R.checkOrder(R.ORDERS[7], parts).ok;
    const made = S.mode === 'apprentice' ? o.name : recreated ? 'Mangganog' : null;
    if (made) { state.barOrders[made] = true; save(); ctx.found(made, S.mode === 'apprentice' ? 'Served at the bar, as listed in the Aklat.' : 'You found a documented contemporary composition on your own.'); }
    else isko.say(R.D('When the visitor finishes an original creation'), 'happy');
    const reading = R.read(parts, { stirred: blended, shaken: false, garnish: null });
    GL.clear(); S.parts = []; S.hist = []; S.stirred = false;
    after(recreated ? 1300 : 700, () => { S.busy = false; update(); showResult({ vessel: v, layers: VL[v].layers, blended: VL[v].blended, cubes: VL[v].cubes, garnish: null, reading, apprentice: !!made, title: made || undefined,
      onAgain: () => { clearVessels(); if (S.mode === 'apprentice') { S.order = firstOpen(); if (R.ORDERS.every(r => state.barOrders[r.name])) isko.say('Nagawa mo na ang lahat ng walo! All eight drinks are in your Aklat. Try Ikaw naman next.', 'happy'); else { guide(); announce(); } } else isko.say(R.D('When the visitor resets the workshop') || 'Bagong simula. Tap a bottle.'); update(); } }); });
  }
  // ---------- undo / empty ----------
  function undo() { if (S.busy || !S.hist.length) return; const h = S.hist.pop(); S.parts = h.parts; S.stirred = h.stirred; GL.setLayers(h.layers, h.blended); GL.setCubes(h.cubes); sfx('drop'); isko.say(R.D('When the visitor changes their mind') || 'Sige, ibalik natin.'); update(); }
  function empty(quiet) { if (S.busy) return; S.parts = []; S.hist = []; S.stirred = false; GL.clear(); clearVessels(); if (!quiet) { sfx('drop'); isko.say('Bagong simula. Tap a bottle to begin again.'); } update(); }
  function clearVessels() { Object.keys(R.VESSELS).forEach(v => { VL[v].clear(); N[v].classList.remove('served'); }); S.done = false; }
  function nudgeVessels() { Object.keys(R.VESSELS).forEach(v => { N[v].classList.remove('nudge'); void N[v].offsetWidth; N[v].classList.add('nudge'); }); after(3400, () => Object.keys(R.VESSELS).forEach(v => N[v].classList.remove('nudge'))); }
  function react() {
    const liq = liquidParts(), tot = liq.reduce((a, p) => a + p.amount, 0), max = Math.max(0, ...liq.map(p => p.amount));
    if (S.mode === 'apprentice') { const c = R.checkOrder(order(), S.parts); isko.say(c.missing.length ? `Ayos. Kulang pa: ${c.missing.map(k => NAME[k].toLowerCase()).join(', ')}.` : `Kumpleto na ang ${order().name}! Tap any glass to serve it.`, c.missing.length ? 'curious' : 'happy'); if (!c.missing.length) nudgeVessels(); return; }
    const cats = new Set(liq.map(p => (R.INGREDIENTS[p.key] || { cat: 'Foundation' }).cat));
    if (GL.full) { isko.say('Puno na. Stir it if you like, then tap a glass to serve.', 'happy'); nudgeVessels(); }
    else if (tot >= 4 && max / tot > .72) isko.say(R.D('When one element dominates the composition'), 'curious');
    else if (cats.size >= 4) isko.say(R.D('When the visitor makes an unconventional composition'), 'surprised');
  }
  function update() {
    drawBoard(); const b = ctrl.querySelectorAll('button');
    b[0].disabled = S.busy || !liquidParts().length || S.stirred; b[1].disabled = S.busy || !S.hist.length; b[2].disabled = S.busy || (!S.parts.length && !S.done);
  }
  // ---------- wiring: every object is a plain button (click, Enter, Space) ----------
  // taps made while something is still pouring wait their turn instead of being lost
  let queue = Promise.resolve(), pending = 0;
  const q = f => () => { if (!alive || pending >= 5) return; pending++; queue = queue.then(() => alive && f()).catch(e => e !== LEFT && console.error(e)).finally(() => pending--); };
  const on = (n, f) => { n.addEventListener('click', f); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  R.BOTTLES.forEach(b => on(N[b.id], q(() => pour(b))));
  ING.forEach(([id]) => on(N[id], q(() => toss(id))));
  on(N.spoon, q(stir)); Object.keys(R.VESSELS).forEach(v => on(N[v], q(() => serve(v))));
  ctrl.addEventListener('click', e => { const c = e.target.closest('[data-c]')?.dataset.c; if (c === 'stir') q(stir)(); if (c === 'undo') q(undo)(); if (c === 'empty') q(() => empty())(); });
  guide(); update();
  const prevShot = ctx.onShot; ctx.onShot = name => { prevShot && prevShot(name); if (name === 'bar') { drawBoard(); after(2600, () => { if (!S.parts.length) { if (S.mode === 'apprentice') announce(); else { isko.say('Tap any bottle on the shelf to pour. The chalkboard keeps track.'); isko.point(N['bar-buko']); } } }); } };
  return () => { alive = false; timers.forEach(clearTimeout); pourSound(false); };
}
