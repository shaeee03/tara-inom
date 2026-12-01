// Room 04 · the coffee bench — quiet edge step rail, contextual cursors, drag-only target glow, zero floating Hold/Tap badges.
import T from '../../content.js';
import { el, esc, inline, still, panel } from '../../core/dom.js';
import { holdable, draggable, snapHome } from '../../core/gesture.js';
import { liquid, shade } from '../../components/liquid.js';
import { sfx, pour as pourSound } from '../../core/audio.js';
import { AT, img } from '../../core/assets.js';
import { state, save, discover } from '../../core/state.js';
import { openLatte } from './latte.js';
import { putThumb, newId } from '../../core/thumbs.js';

export const COFFEES = [
  { k: 'barako', roast: '#2B160C' }, { k: 'benguet', roast: '#4A2A16' }, { k: 'sagada', roast: '#3D2213' },
  { k: 'apo', roast: '#43261A' }, { k: 'excelsa', roast: '#36200F' }, { k: 'leon', roast: '#2F1A0E' },
];
export function sections(lines) { const out = {}; let cur = null; for (const l of lines) { const m = l.match(/^##\s+(.+)/); if (m) { cur = m[1]; out[cur] = []; continue; } if (l === '---') { cur = null; continue; } if (cur) out[cur].push(l); } return out; }
const lens = sec => { const i = sec.findIndex(l => l.startsWith('### The Artistic Lens')); return i < 0 ? '' : `<p class="k">${esc(sec[i].replace('### ', ''))}</p>${sec.slice(i + 1).filter(l => !/^[[#]/.test(l)).slice(0, 2).map(l => `<p>${inline(l)}</p>`).join('')}`; };
const stageTag = (sec, title) => `<p class="k">${esc(title.match(/^Stage [IV]+/)?.[0] || '')} · ${esc((sec.find(l => /^\*\*/.test(l)) || '').replace(/\*/g, ''))}</p><h4>${esc(title.replace(/^Stage [IV]+ — /, ''))}</h4>${sec.filter(l => !/^[#[*]/.test(l)).slice(0, 2).map(l => `<p>${inline(l)}</p>`).join('')}${lens(sec)}`;

const SHELF = 412, COUNTER = 1478;
const G = AT('cf-grinder', 1000, COUNTER, 440).wide;
const L = {
  jar: i => AT('cf-jar-' + COFFEES[i].k, 1925 + i * 205, SHELF, 196),
  'cf-grinder': { wide: G, tall: G },
  'cf-dripper': AT('cf-dripper', 1450, COUNTER + 4, 470),
  'cf-kettle': AT('cf-kettle', 1890, COUNTER, 250),
  'cf-cup': AT('cf-cup', 2290, COUNTER + 6, 180),
  'cf-pitcher': AT('cf-pitcher', 2610, COUNTER, 205),
};
const HW = G[2] * 0.62, HH = HW * 86 / 176;
const HANDLE = [G[0] + G[2] * 0.5 - HW * 0.08, G[1] + G[3] * 0.04 - HH * 0.96, HW, HH];
const DW = G[2] * 0.56 / 0.72, DH = DW * 146 / 222;
const DRAWER = [G[0] + G[2] * 0.135, G[1] + G[3] * 0.668 - DH * 0.30, DW, DH];
const R2 = r => ({ wide: r, tall: r });
const PLAQUE = { wide: [2080, 540], tall: [2080, 540] };

export function mountBench(ctx) {
  let alive = true;
  const wait = ms => new Promise(r => setTimeout(() => alive && r(), still() ? 0 : ms));
  const { stage, K } = ctx;
  const P = T.p4, S2 = sections(P.act2), N = {}, off = [], timers = [];
  const st = { origin: null, ground: 0, loaded: false, brewed: 0, bloomed: false, inCup: false, done: false };
  const stg = n => Object.keys(S2).find(k => k.startsWith('Stage ' + n + ' '));

  // ---------- quiet edge step rail (replaces tabletop hint badges) ----------
  const rail = el('aside', { class: 'edge-rail', 'aria-label': 'Brewing steps' });
  ctx.scene.append(rail);
  const STEP = [
    ['Beans', 'Drag or pick a coffee jar on the shelf.'],
    ['Grind', 'Press & hold the grinder crank.'],
    ['Tip & Bloom', 'Tap drawer, then hold the kettle.'],
    ['Serve', 'Pour from dripper into the cup.'],
    ['Surface', 'Draw with milk, or tap cup to keep black.'],
  ];
  const drawSteps = k => {
    rail.innerHTML = `<p class="er-k">Pagtitimpla · Step ${Math.min(k + 1, 5)} / 5</p>
      <ol>${STEP.map(([h, d], i) => `<li class="${i < k ? 'done' : i === k ? 'cur' : ''}"><span class="n">${i < k ? '✓' : i + 1}</span><span>${esc(h)}</span>${i === k ? `<small>${esc(d)}</small>` : ''}</li>`).join('')}</ol>`;
  };
  drawSteps(0);

  // ---------- shelf jars & hairline origin index ----------
  COFFEES.forEach((c, i) => {
    const x = P.coffees[i];
    const n = K.put('cf-jar-' + c.k, L.jar(i), { grab: true, label: `${x.name}: tap to read, drag to grinder` });
    N[c.k] = n;
    const [jx, , jw] = stage.rect(n);
    const lab = el('div', { class: 'jar-label' }, `${esc(x.name.replace('Kapeng ', ''))}<small>${esc(x.meta[0][1])}</small>`);
    stage.add(lab, R2([jx - 16, SHELF + 36, jw + 32, 62]));
    lab.classList.remove('obj');
    off.push(draggable(n, {
      stage,
      targets: () => [{ el: N.grinder, accepts: () => st.origin === null || st.done, onDrop: () => { snapHome(n); useBeans(i); } }],
      onTap: () => examine(i),
    }));
  });

  const card = el('div', { class: 'origin-card' });
  stage.add(card, R2([330, 380, 450, 680]));
  card.classList.remove('obj');
  card.innerHTML = `<p class="meta-k">Philippine Origins</p><p class="k">${esc(P.collectionIntro[0].replace(/^#\s*/, ''))}</p>
    <ul>${P.coffees.map((x, i) => `<li data-i="${i}"><b>${esc(x.name)}</b><span>${esc(x.meta[1][1])}</span></li>`).join('')}</ul>
    <p class="src">Regions from exhibition sources.</p>`;
  card.querySelectorAll('li').forEach(li => li.onclick = () => examine(+li.dataset.i));

  // ---------- tools with contextual cursors ----------
  N.grinder = K.put('cf-grinder', L['cf-grinder'], { target: true, label: 'Grinder: hold to turn the crank' }); N.grinder.dataset.cursor = 'hold';
  const hopperFill = el('div', { class: 'hopper-beans' }, `<img src="${img('cf-grounds-mound')}" alt="" draggable="false">`);
  N.grinder.append(hopperFill);
  N.handle = K.put('cf-handle', R2(HANDLE), { label: '' }); N.handle.classList.add('crank'); N.handle.setAttribute('aria-hidden', 'true');
  N.drawer = K.put('cf-drawer', R2(DRAWER), { label: 'Grinder drawer' }); N.drawer.classList.add('drawer', 'closed'); N.drawer.dataset.cursor = 'pour'; N.drawer.append(el('div', { class: 'grounds' }));
  N.dripper = K.put('cf-dripper', L['cf-dripper'], { label: 'Pour-over dripper and glass server' }); N.dripper.dataset.cursor = 'pour';
  N.kettle = K.put('cf-kettle', L['cf-kettle'], { label: 'Kettle: hold to pour' }); N.kettle.dataset.cursor = 'hold';
  N.cup = K.put('cf-cup', L['cf-cup'], { label: 'Cup' }); N.cup.dataset.cursor = 'pour';
  N.pitcher = K.put('cf-pitcher', L['cf-pitcher'], { label: 'Milk pitcher: draw on the surface' }); N.pitcher.dataset.cursor = 'pour';

  const beansPour = el('div', { class: 'beans-pour', 'aria-hidden': 'true' }, `<img src="${img('cf-beans-pour')}" alt="" draggable="false">`);
  stage.add(beansPour, R2([G[0] + G[2] * 0.25, G[1] - 210, 210, 232]));
  beansPour.classList.remove('obj');

  const dRect = L['cf-dripper'].wide;
  const groundsPour = el('div', { class: 'grounds-pour', 'aria-hidden': 'true' }, `<img src="${img('cf-grounds-pour')}" alt="" draggable="false">`);
  stage.add(groundsPour, R2([dRect[0] + dRect[2] * 0.19, dRect[1] - 205, 196, 230]));
  groundsPour.classList.remove('obj');

  const server = liquid(N.dripper, 'cf-dripper', { capacity: 1 }), cup = liquid(N.cup, 'cf-cup', { capacity: 1 });
  const cone = el('div', { class: 'cone-grounds' }, `<img class="grounds-mound-img" src="${img('cf-grounds-mound')}" alt="" draggable="false">`); N.dripper.append(cone);

  const NS = 'http://www.w3.org/2000/svg';
  const flowSvg = document.createElementNS(NS, 'svg');
  flowSvg.classList.add('flow'); flowSvg.setAttribute('width', '3200'); flowSvg.setAttribute('height', '1800'); flowSvg.setAttribute('viewBox', '0 0 3200 1800');
  flowSvg.innerHTML = '<path class="f-body"/><path class="f-dash"/>';
  stage.world.append(flowSvg);
  const drops = el('div', { class: 'drops' }, '<i></i><i></i><i></i><i></i>'); drops.hidden = true; stage.world.append(drops);
  const drip = { set hidden(v) { drops.hidden = v; } };

  function flow(x1, y1, x2, y2, color, width = 7, bow = -0.25) {
    const cx = x1 + (x2 - x1) * 0.15 + (y2 - y1) * bow * 0.3, cy = y1 + (y2 - y1) * 0.05;
    const d = `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
    flowSvg.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
    flowSvg.style.setProperty('--fc', color); flowSvg.style.setProperty('--fw', width); flowSvg.classList.add('on');
  }
  const rot = (dx, dy, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c]; };
  const aim = (node, fx, fy, deg, tx, ty) => { const [x, y, w, h] = stage.rect(node); const [rx, ry] = rot(w * (fx - 0.5), h * (fy - 0.5), deg); return [tx - (x + w / 2 + rx), ty - (y + h / 2 + ry)]; };
  const say = ctx.say;
  const after = (ms, f) => timers.push(setTimeout(f, ms));

  function examine(i) {
    const x = P.coffees[i];
    card.querySelectorAll('li').forEach(li => li.classList.toggle('on', +li.dataset.i === i));
    sfx('cup');
    const canUse = st.origin === null || st.done;
    K.label(N[COFFEES[i].k], `<p class="k">No. ${esc(x.no)} · ${esc(x.meta[0][1])}</p><h4>${esc(x.name)}</h4><p>${esc(x.tag)}</p>
      <dl>${x.meta.slice(1).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p class="q">${esc(x.q)}</p>
      <p class="tag-act">${canUse ? `<button class="btn solid" data-use="${i}">Use these beans</button>` : ''}<button class="btn" data-coffee="${i}">Read the full entry</button></p>`, 'left', 0);
  }
  ctx.scene.addEventListener('click', ctx.onCoffee = e => {
    const u = e.target.closest('[data-use]'); if (u) { useBeans(+u.dataset.use); return; }
    const b = e.target.closest('[data-coffee]'); if (b) { const x = P.coffees[+b.dataset.coffee]; panel('Ang mga Kape ng Pilipinas', coffeeHTML(x), 'exh-panel'); discover('Coffee: ' + x.name); }
  });

  async function useBeans(i) {
    if (st.origin !== null && !st.done) return say('One coffee at a time.', 'Finish this cup first, or tap “Brew another”.');
    resetFlow(); st.origin = i; K.hide();
    const n = N[COFFEES[i].k]; n.classList.add('busy');
    const a = stage.rect(n), g = stage.rect(N.grinder);
    const dx = g[0] + g[2] / 2 - a[0] - a[2] / 2 + 40, dy = g[1] - a[3] - a[1] - 20;
    if (!still()) {
      after(540, () => { if (alive) { beansPour.classList.add('on'); sfx('rattle'); } });
      after(1260, () => { if (alive) beansPour.classList.remove('on'); });
      await n.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${dx}px ${dy}px`, rotate: '0deg', offset: 0.45 }, { translate: `${dx}px ${dy}px`, rotate: '-125deg', offset: 0.78 }, { translate: '0 0', rotate: '0deg' }], { duration: 1500, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.catch(() => {});
    }
    beansPour.classList.remove('on');
    n.classList.remove('busy'); sfx('rattle');
    N.grinder.dataset.filled = COFFEES[i].k;
    hopperFill.classList.add('on');
    hopperFill.style.opacity = '0.96';
    discover('Coffee: ' + P.coffees[i].name); drawSteps(1);
    K.plaque(stageTag(S2[stg('IV')], stg('IV')), PLAQUE);
    say('Paggiling', `${esc(P.coffees[i].name)} is in the hopper. Press and hold the grinder to turn the crank.`, 0);
  }

  let ang = 0, lastG = 0;
  off.push(holdable(N.grinder, {
    onStart: () => { if (st.origin === null) return say('Choose a coffee first.', 'Tap a jar on the shelf, then “Use these beans”.'); if (st.ground >= 1) return; N.grinder.classList.add('working'); },
    onTick: dt => {
      if (st.origin === null || st.ground >= 1) return;
      ang += dt * 5.5; crank(ang);
      if (ang - lastG > 1.1) { lastG = ang; sfx('grind'); }
      st.ground = Math.min(1, st.ground + dt / 3.2);
      hopperFill.style.opacity = String(Math.max(0.08, 1 - st.ground * 0.92));
      N.drawer.querySelector('.grounds').style.cssText = `height:${st.ground * 58}%;background:${shade(COFFEES[st.origin].roast, 0.28)}`;
      if (st.ground >= 1) ground();
    },
    onEnd: () => { N.grinder.classList.remove('working'); if (st.origin !== null && st.ground > 0 && st.ground < 1) say('Paggiling', 'Keep holding: a little more.', 0); },
  }));
  function crank(a) { const c = Math.cos(a), s = Math.sin(a); N.handle.style.transform = `scaleX(${c.toFixed(3)}) translateY(${(s * 4).toFixed(1)}px)`; N.handle.style.zIndex = s < 0 ? 0 : 3; }
  function ground() {
    N.grinder.classList.remove('working'); sfx('chime'); crank(0);
    hopperFill.classList.remove('on');
    N.drawer.classList.remove('closed'); N.drawer.classList.add('open'); drawSteps(2);
    say('The material has taken on another form.', 'Tap the drawer to tip the grounds into the dripper.', 0);
  }

  on(N.drawer, async () => {
    if (st.ground < 1 || st.loaded) return;
    const d = stage.rect(N.drawer), c = stage.rect(N.dripper);
    const dx = c[0] + c[2] * 0.42 - d[0] - d[2] / 2, dy = c[1] - d[1] - d[3] * 0.4;
    if (!still()) {
      after(600, () => { if (alive) groundsPour.classList.add('on'); });
      after(940, () => { if (alive) { cone.style.setProperty('--g', shade(COFFEES[st.origin].roast, 0.25)); cone.classList.add('on'); } });
      after(1280, () => { if (alive) groundsPour.classList.remove('on'); });
      await N.drawer.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${dx}px ${dy - 60}px`, rotate: '0deg', offset: 0.5 }, { translate: `${dx}px ${dy}px`, rotate: '-60deg', offset: 0.8 }, { translate: '0 0', rotate: '0deg' }], { duration: 1500, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.catch(() => {});
    }
    groundsPour.classList.remove('on');
    N.drawer.querySelector('.grounds').style.height = '0';
    N.drawer.classList.remove('open'); N.drawer.classList.add('closed'); sfx('drop');
    st.loaded = true; cone.style.setProperty('--g', shade(COFFEES[st.origin].roast, 0.25)); cone.classList.add('on');
    K.plaque(stageTag(S2[stg('V')], stg('V')), PLAQUE);
    say('Pagtitimpla', 'Press and hold the kettle. The first pour wets the grounds: let them bloom.', 0);
  });

  let pouring = false, bloomT = 0;
  const TILT = -26;
  const coneMouth = () => { const c = stage.rect(N.dripper); return [c[0] + c[2] * 0.42, c[1] + c[3] * 0.07]; };
  const KP = (() => { const [mx, my] = coneMouth(); const [dx, dy] = aim(N.kettle, 0.015, 0.24, TILT, mx + 70, my - 120); return { dx, dy }; })();

  off.push(holdable(N.kettle, {
    onStart: () => {
      if (!st.loaded || st.brewed >= 1) { if (!st.loaded) say('Not yet.', st.origin === null ? 'Choose a coffee first.' : 'Grind the beans and tip them into the dripper first.'); return; }
      K.hide(); N.kettle.style.translate = `${KP.dx}px ${KP.dy}px`; N.kettle.style.rotate = TILT + 'deg';
      after(380, () => { if (N.kettle.style.rotate) { pouring = true; placeStreams(); pourSound(true); } });
    },
    onTick: dt => {
      if (!pouring || st.brewed >= 1) return;
      if (!st.bloomed) { bloomT += dt; if (bloomT > 1.1) { st.bloomed = true; stopPour(); cone.classList.add('bloom'); say('Bloom.', 'The grounds rise. Let go, wait a breath, then hold the kettle again.', 0); return; } return; }
      st.brewed = Math.min(1, st.brewed + dt / 4.8);
      const c = COFFEES[st.origin].roast;
      server.setLayers([{ color: shade(c, 0.3 * (1 - st.brewed)), amount: st.brewed * 0.9 }], true);
      placeStreams();
      if (st.brewed >= 1) brewed();
    },
    onEnd: () => { stopPour(); N.kettle.style.translate = ''; N.kettle.style.rotate = ''; if (st.bloomed && st.brewed === 0) after(900, () => { cone.classList.remove('bloom'); say('Now pour in slow circles.', 'Hold the kettle again until the server is full.', 0); }); },
  }));

  function placeStreams() {
    const [mx, my] = coneMouth(); flow(mx + 70, my - 120, mx + 6, my + 34, '#d7e5ea', 6, -0.6);
    if (st.bloomed) {
      const c = stage.rect(N.dripper);
      const x = c[0] + c[2] * 0.40, top = c[1] + c[3] * 0.40, surf = c[1] + c[3] * (0.92 - 0.40 * st.brewed);
      Object.assign(drops.style, { left: (x - 4) + 'px', top: top + 'px', height: Math.max(10, surf - top) + 'px', '--dc': COFFEES[st.origin].roast });
      drops.hidden = false;
    }
  }
  function stopPour() { pouring = false; flowSvg.classList.remove('on'); drip.hidden = true; pourSound(false); }
  function brewed() {
    stopPour(); N.kettle.style.translate = ''; N.kettle.style.rotate = ''; sfx('chime'); drawSteps(3);
    say('The aroma of another story.', 'Tap the dripper to pour the coffee into the cup.', 0);
  }

  on(N.dripper, async () => {
    if (st.brewed < 1 || st.inCup) return;
    st.inCup = true;
    const c = stage.rect(N.cup), col = COFFEES[st.origin].roast, T2 = -58;
    const lipX = c[0] + c[2] * 0.34, lipY = c[1] + c[3] * 0.14;
    const [dx, dy] = aim(N.dripper, 0.05, 0.48, T2, lipX + 30, lipY - 150);
    N.dripper.classList.add('lifted'); N.dripper.style.translate = `${dx}px ${dy}px`; sfx('cup');
    await wait(560); N.dripper.style.rotate = T2 + 'deg'; await wait(520);
    flow(lipX + 30, lipY - 150, lipX + 4, lipY + 20, col, 9, -0.5); pourSound(true);
    const n = still() ? 1 : 24;
    for (let i = 1; i <= n; i++) { await wait(70); server.setLayers([{ color: col, amount: 0.9 * (1 - i / n) }], true); cup.setLayers([{ color: col, amount: i / n }], true); }
    flowSvg.classList.remove('on'); pourSound(false); server.clear(); cone.classList.remove('on', 'bloom');
    N.dripper.style.rotate = ''; await wait(400); N.dripper.style.translate = ''; await wait(500); N.dripper.classList.remove('lifted');
    sfx('cup'); drawSteps(4);
    K.plaque(stageTag(S2[stg('VI')], stg('VI')), PLAQUE);
    say('Paghahain', 'Tap the milk pitcher to draw on the surface, or tap the cup to keep it black.', 0);
  });

  on(N.pitcher, () => { if (!st.inCup || st.done) return; K.hide(); openLatte({ coffee: COFFEES[st.origin].roast, name: P.coffees[st.origin].name, onDone: im => finish(im) }); });
  on(N.cup, () => { if (st.inCup && !st.done) finish(null); });

  function finish(imgURL) {
    if (st.done) return; st.done = true; drawSteps(5);
    if (imgURL) { const s = N.cup.querySelector('.surface') || el('img', { class: 'surface', alt: '' }); s.src = imgURL; N.cup.append(s); }
    const x = P.coffees[st.origin]; const cupId = newId('cup');
    state.cups = state.cups || [];
    state.cups.push({ id: cupId, coffee: x.name, roast: COFFEES[st.origin].roast, art: !!imgURL, date: Date.now() });
    save(); discover('Cup: ' + x.name);
    if (imgURL) { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 420; c.getContext('2d').drawImage(im, 0, 0, 420, 420); putThumb(cupId, c, 420, 'image/png'); }; im.src = imgURL; }
    const done = S2['Your Cup Is Ready'] || [];
    ctx.card(`<p class="k">${esc(x.name)} · ${imgURL ? 'with your surface drawing' : 'served black'}</p><h3 class="d">Your cup is ready.</h3>${done.filter(l => !l.startsWith('[')).slice(0, 2).map(l => `<p>${inline(l)}</p>`).join('')}`,
      [['Explore Papakape →', () => { location.hash = '#coffee/papakape'; }], ['Brew another', () => resetFlow(true)]]);
  }
  function resetFlow(full) {
    Object.assign(st, { origin: null, ground: 0, loaded: false, brewed: 0, bloomed: false, inCup: false, done: false });
    bloomT = 0; ang = 0; crank(0); stopPour();
    beansPour.classList.remove('on'); groundsPour.classList.remove('on'); hopperFill.classList.remove('on');
    server.clear(); cup.clear(); N.cup.querySelector('.surface')?.remove(); cone.classList.remove('on', 'bloom');
    N.drawer.classList.remove('open'); N.drawer.classList.add('closed'); N.drawer.querySelector('.grounds').style.height = '0';
    N.grinder.dataset.filled = ''; drawSteps(0);
    if (full) { K.hide(); say('Choose a coffee.', 'Tap a jar on the shelf to read about it.', 0); }
  }
  function on(n, f) { n.tabIndex = 0; n.setAttribute('role', 'button'); n.addEventListener('click', f); n.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); f(); } }); }
  say(P.act1[0].replace(/^#\s*/, ''), `${esc(P.act1[1].replace(/\*/g, ''))} Tap a jar on the shelf to begin.`, 0);
  return () => { alive = false; off.forEach(f => f()); timers.forEach(clearTimeout); stopPour(); ctx.scene.removeEventListener('click', ctx.onCoffee); rail.remove(); };
}

export function coffeeHTML(x) {
  return `<article class="exh"><p class="principle">No. ${esc(x.no)} · ${esc(x.lens)}</p><h2>${esc(x.name)}</h2><p class="tg">${esc(x.tag)}</p>
  <dl>${x.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  <h3>Origin</h3>${x.origin.map(l => `<p>${inline(l)}</p>`).join('')}<h3>Character</h3>${x.character.map(l => `<p>${inline(l)}</p>`).join('')}
  <h3>The Artistic Lens</h3>${x.art.map(l => `<p>${inline(l)}</p>`).join('')}<p class="q">${esc(x.q)}</p></article>`;
}
