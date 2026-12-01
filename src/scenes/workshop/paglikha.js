// Station A · Paglikha — heritage workshop. Drag-only target glows, contextual cursors, quiet step rail.
import T from '../../content.js';
import { el, esc, inline, still } from '../../core/dom.js';
import { draggable, holdable, circular, snapHome } from '../../core/gesture.js';
import { liquid } from '../../components/liquid.js';
import { sfx } from '../../core/audio.js';
import { AT } from '../../core/assets.js';
import * as R from './rules.js';

const rel = (base, fx, fy, fw, fh) => Object.fromEntries(Object.entries(base).map(([k, [x, y, w, h]]) => [k, [x + w * fx, y + h * fy, w * fw, h * fh]]));
const R2 = r => ({ wide: r, tall: r });
const SHELF = 392, BENCH = 1500, FRONT = 1592;
const L = {
  'wk-sap': AT('wk-sap', 150, SHELF, 230), 'wk-cane': AT('wk-cane', 330, SHELF, 250), 'wk-rice': AT('wk-rice', 545, SHELF, 140), 'wk-nipa': AT('wk-nipa', 760, SHELF, 175),
  'wk-cloth': AT('wk-cloth', 935, SHELF, 100), 'wk-book': AT('wk-book', 1080, SHELF, 96),
  'wk-barok': AT('wk-barok', 115, BENCH, 105), 'wk-egg': AT('wk-egg', 262, BENCH, 78), 'wk-milk': AT('wk-milk', 390, BENCH - 4, 118), 'wk-tablea': AT('wk-tablea', 520, BENCH, 92),
  'wk-jar': AT('wk-jar', 800, BENCH + 10, 360), 'wk-still': AT('wk-still', 1215, BENCH, 380), 'wk-receiver': AT('wk-receiver', 1470, BENCH + 2, 170),
  'wk-basin': AT('wk-basin', 330, FRONT, 100),
  niche: R2([915, 556, 540, 640]),
};
const JAR_IN_NICHE = AT('wk-jar', 1185, 1186, 300);
const clothOn = j => { const [x, y, w] = j.wide; const cw = w * 0.62, ch = cw / 1.15; return R2([x + (w - cw) / 2, y - ch * 0.16, cw, ch]); };
const spoonAt = j => { const [x, y, w] = j.wide; const h = w * 0.62; return R2([x + w * 0.5, y - h * 0.62, h * 0.49, h]); };

export function mountPaglikha(ctx) {
  const { stage, isko } = ctx;
  const off = [], A = T.p2.stationA;
  const J = { base: null, stage: 'raw', adds: new Set(), covered: false, inNiche: false, busy: false, found: null };
  let selected = null;
  const N = {}; ctx.nodes = N;

  for (const id of ['wk-sap', 'wk-cane', 'wk-rice', 'wk-nipa', 'wk-barok', 'wk-egg', 'wk-milk', 'wk-tablea', 'wk-cloth'])
    N[id] = ctx.put(id, L[id], { grab: true, cursor: 'grab', label: label(id) });
  N.cloth = N['wk-cloth'];
  N.niche = el('div', { class: 'target niche-hit', 'aria-label': 'The cool shelf (for ageing)', role: 'button', tabindex: '0' });
  stage.add(N.niche, L.niche);
  N.jar = ctx.put('wk-jar', L['wk-jar'], { grab: true, target: true, cursor: 'grab', label: 'Burnay jar' });
  N.jar.style.zIndex = 5;
  N.still = ctx.put('wk-still', L['wk-still'], { target: true, label: 'Distilling vessel' });
  N.recv = ctx.put('wk-receiver', L['wk-receiver'], { label: 'Receiving bottle' });
  N.book = ctx.put('wk-book', L['wk-book'], { grab: true, label: 'Ang Aklat ng Timpla, the recipe journal' });
  N.basin = ctx.put('wk-basin', L['wk-basin'], { target: true, label: 'Wash basin: rinse the jar' });
  N.clothOn = ctx.put('wk-cloth-on', clothOn(L['wk-jar'])); N.clothOn.hidden = true; N.clothOn.style.zIndex = 6;
  N.spoon = ctx.put('wk-spoon', spoonAt(L['wk-jar'])); N.spoon.hidden = true; N.spoon.style.zIndex = 4;
  N.fire = el('div', { class: 'fire', 'aria-hidden': 'true' });
  N.fire.dataset.cursor = 'hold';
  stage.add(N.fire, rel(L['wk-still'], 0.08, 0.62, 0.4, 0.3));

  const glow = n => { if (still()) return; n.classList.remove('becomes'); void n.offsetWidth; n.classList.add('becomes'); setTimeout(() => n.classList.remove('becomes'), 2200); };
  const jarL = liquid(N.jar, 'wk-jar'), recvL = liquid(N.recv, 'wk-receiver', { capacity: 1 });
  const clock = el('div', { class: 'clock', 'aria-live': 'polite' }); stage.add(clock, rel(L['wk-jar'], -0.62, 0.1, 0.55, 0.3));
  const veil = el('div', { class: 'veil', 'aria-hidden': 'true' }); stage.add(veil, R2([0, 0, 1560, 1800]));

  function label(id) {
    const m = R.MATERIALS[id]; if (m) return A.materials[m.i].h;
    if (R.ADDS[id]) return R.ADD_NAMES[R.ADDS[id]];
    return id === 'wk-cloth' ? 'Indigo cloth: cover the jar to ferment' : '';
  }
  const surface = () => {
    if (!J.base) { jarL.clear(); return; }
    jarL.setLayers([{ color: J.found ? R.COLORS[J.found] : J.stage === 'fermented' && J.base === 'nipa' ? R.COLORS.nipaF : R.COLORS[J.base], amount: 1 }], true);
  };
  const say = (k, m) => isko.say(R.D(k) || k, m);
  const refuse = (node, why) => {
    if (node && node !== N.jar) snapHome(node);
    else if (node) moveJar(J.inNiche ? JAR_IN_NICHE : L['wk-jar']);
    isko.ponder(); isko.say(R.WHY[why] || R.D('When a different process is needed')); sfx('thud');
  };

  function examine(node, id) {
    const m = R.MATERIALS[id]; let h = '';
    if (m || id === 'flav') {
      const b = A.materials[m ? m.i : 4];
      const pr = b.p.find(l => /^Artistic principle/.test(l)) || '';
      h = `<h4>${esc(b.h)}</h4>${b.p.filter(l => !/^Artistic principle/.test(l)).slice(0, 2).map(l => `<p>${inline(l)}</p>`).join('')}<small>${esc(pr)}</small>`;
    } else if (R.ADDS[id]) {
      const b = A.materials[4];
      h = `<h4>${esc(R.ADD_NAMES[R.ADDS[id]])}</h4><p>${inline(b.p[0])}</p><small>Used here for Kinutil and Bahalina.</small>`;
    } else {
      const t = { 'wk-jar': 0, 'wk-still': 1, 'wk-receiver': 2 }[id];
      if (t === undefined) return;
      const b = A.tools[t];
      h = `<h4>${esc(b.h)}</h4>${b.p.slice(0, 2).map(l => `<p>${inline(l)}</p>`).join('')}`;
    }
    ctx.label(node, h, stage.rect(node)[0] > 1000 ? 'left' : 'right');
    say('When the visitor examines an ingredient', 'curious');
    isko.lookAt(node);
  }
  const process = i => { const b = A.processes[i]; return `<h4>${esc(b.h)}</h4>${b.p.filter(l => !l.startsWith('[')).slice(0, 2).map(l => `<p>${inline(l)}</p>`).join('')}`; };

  async function pourInto(node) {
    const a = stage.rect(node), j = stage.rect(N.jar);
    const dx = j[0] + j[2] * 0.5 - (a[0] + a[2] * 0.5), dy = j[1] - a[3] * 0.9 - a[1];
    node.classList.add('busy'); node.style.translate = '';
    if (!still()) await node.animate([
      { translate: '0 0', rotate: '0deg' },
      { translate: `${dx}px ${dy}px`, rotate: '0deg', offset: 0.45 },
      { translate: `${dx}px ${dy}px`, rotate: '-62deg', offset: 0.7 },
      { translate: `${dx}px ${dy}px`, rotate: '-62deg', offset: 0.85 },
      { translate: '0 0', rotate: '0deg' },
    ], { duration: 1500, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.catch(() => {});
    node.classList.remove('busy');
  }

  async function addMaterial(node) {
    const id = node.dataset.id, base = R.MATERIALS[id].base;
    if (ctx.lesson && ctx.lesson() && id !== 'wk-sap') {
      snapHome(node);
      isko.say('Sa unang aralin, katas ng niyog muna. Start with the coconut sap on the top left.', 'curious');
      isko.point(N['wk-sap']);
      return;
    }
    if (J.base) return refuse(node, J.base === base ? 'again' : 'adds');
    if (J.inNiche) return refuse(node, 'scope');
    J.base = base; J.stage = 'raw'; J.busy = true; sfx('drop'); setTimeout(() => sfx('plop'), 700);
    await pourInto(node);
    J.busy = false; surface(); say('When the visitor selects their first material', 'curious');
    ctx.tut && ctx.tut('material');
    setTimeout(() => { isko.point(N.cloth); isko.say('Takpan natin, saka maghintay. Drape the cloth over the jar.'); setTimeout(() => isko.point(null), 1800); }, 2400);
  }

  async function addFlavour(node) {
    const k = R.ADDS[node.dataset.id]; const c = R.canAdd(J); if (!c.ok) return refuse(node, c.why);
    if (J.adds.has(k)) return snapHome(node);
    await pourInto(node); J.adds.add(k); sfx('plop'); node.setAttribute('aria-disabled', 'true');
    say('When the visitor selects an unexpected element', 'curious');
    if (R.readyToStir(J)) enableStir();
    else if (k === 'barok') { isko.point(N.niche); isko.say('Ilagay natin sa malamig na istante. Set the jar in the cool niche.'); setTimeout(() => isko.point(null), 2000); }
  }

  function cover(node) {
    const c = R.canFerment(J); if (!c.ok) return refuse(node, c.why);
    node.hidden = true; node.style.translate = ''; N.clothOn.hidden = false; J.covered = true; sfx('page');
    ctx.label(N.jar, process(0)); say('When the visitor discovers fermentation', 'curious'); setJarMode('ferment');
    ctx.tut && ctx.tut('cover');
  }

  function moveJar(rects) { stage.move(N.jar, rects); stage.move(N.clothOn, clothOn(rects)); stage.move(clock, rel(rects, -0.62, 0.1, 0.55, 0.3)); N.jar.style.translate = ''; }
  function toNiche() { const c = R.canAge(J); if (!c.ok) return refuse(N.jar, c.why); J.inNiche = true; moveJar(JAR_IN_NICHE); sfx('thud'); ctx.label(N.jar, process(2), 'left'); say('When the visitor discovers aging', 'curious'); setJarMode('age'); }
  async function toStill() {
    const c = R.canDistill(J); if (!c.ok) return refuse(N.jar, c.why);
    if (N.still.dataset.charged) return refuse(N.jar, 'again');
    moveJar(L['wk-jar']); sfx('drop'); N.still.dataset.charged = J.base; N.still.dataset.result = R.distillResult(J);
    J.base = null; J.stage = 'raw'; J.adds.clear(); J.found = null; surface(); resetAdds();
    ctx.tut && ctx.tut('still');
    ctx.label(N.still, process(1), 'left'); isko.point(N.fire); isko.say('Painitin natin. Press and hold the fire.'); setTimeout(() => isko.point(null), 2000);
    N.fire.classList.add('ready'); N.fire.tabIndex = 0; N.fire.setAttribute('role', 'button'); N.fire.setAttribute('aria-label', 'Hold to heat the still');
  }
  function rinse() {
    if (!J.base && !J.inNiche) return snapHome(N.jar);
    moveJar(L['wk-jar']); Object.assign(J, { base: null, stage: 'raw', covered: false, inNiche: false, found: null });
    J.adds.clear(); resetAdds(); surface(); N.clothOn.hidden = true; N.cloth.hidden = false; setJarMode('drag');
    isko.wipe(); say('When the visitor resets the workshop'); sfx('drop');
  }
  const resetAdds = () => ['wk-barok', 'wk-egg', 'wk-milk', 'wk-tablea'].forEach(i => N[i].removeAttribute('aria-disabled'));

  let jarHold = null, jarStir = null, jarDrag = null;
  function timeHold(kind) {
    let p = 0, bt = 0; const total = kind === 'age' ? 3.2 : 3.4;
    return holdable(N.jar, {
      onStart: () => { N.jar.classList.add('working'); isko.lookAt(N.jar); },
      onTick: dt => {
        p = Math.min(1, p + dt / total); const n = kind === 'age' ? Math.ceil(p * 12) : Math.ceil(p * 7);
        clock.innerHTML = `<span class="d">${n}</span>${kind === 'age' ? 'buwan' : 'araw'}`; clock.classList.add('on');
        veil.style.opacity = (0.5 - 0.5 * Math.cos(p * Math.PI * 2 * (kind === 'age' ? 6 : 4))) * 0.36;
        if (kind === 'ferment') { bt += dt; if (bt > 0.22) { bt = 0; sfx('bubble'); } N.clothOn.style.scale = `1 ${1 + Math.sin(p * 40) * 0.015}`; }
        else jarL.setLayers([{ color: mix2(R.COLORS.Tuba, R.COLORS.Bahalina, p), amount: 1 }], true);
        if (p >= 1) finish(kind);
      },
      onEnd: () => { N.jar.classList.remove('working'); veil.style.opacity = 0; if (p < 1 && p > 0) isko.say('Hindi naman tayo nagmamadali. Keep holding: time is part of the craft.'); },
    });
  }
  function finish(kind) {
    setJarMode('none'); clock.classList.remove('on'); veil.style.opacity = 0;
    if (kind === 'ferment') {
      J.stage = 'fermented'; J.covered = false; N.clothOn.hidden = true; N.clothOn.style.scale = ''; N.cloth.hidden = false; snapHome(N.cloth);
      const r = R.fermentResult(J);
      if (r) { J.found = r; surface(); glow(N.jar); ctx.found(r); }
      else { surface(); isko.say('Fermented nipa sap. In the Butuan tradition, it goes on to the still.', 'curious'); isko.point(N.still); setTimeout(() => isko.point(null), 2000); }
    } else { J.found = 'Bahalina'; surface(); glow(N.jar); ctx.found('Bahalina'); }
    setJarMode('drag');
  }
  function enableStir() {
    setJarMode('stir'); N.spoon.hidden = false; ctx.label(N.jar, process(3)); isko.point(N.jar); isko.say('Haluin mo nang paikot. Stir in circles.'); setTimeout(() => isko.point(null), 1600);
  }
  const mix2 = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16)); const A1 = h(a), B1 = h(b); return '#' + A1.map((v, i) => Math.round(v + (B1[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  function setJarMode(m) {
    jarHold && jarHold(); jarHold = null; jarStir && jarStir.dispose(); jarStir = null; jarDrag && jarDrag(); jarDrag = null;
    N.jar.dataset.mode = m;
    if (m === 'drag') {
      N.jar.dataset.cursor = 'grab';
      jarDrag = draggable(N.jar, { stage, targets: () => jarTargets, onPick: () => ctx.hideLabel(), onTap: () => { if (placeSelectedOn(N.jar)) return; examine(N.jar, 'wk-jar'); select(N.jar); } });
    } else if (m === 'ferment' || m === 'age') {
      N.jar.dataset.cursor = 'hold';
      jarHold = timeHold(m);
      N.jar.setAttribute('aria-label', m === 'age' ? 'Hold to let the months pass' : 'Hold to let the days pass');
    } else if (m === 'stir') {
      N.jar.dataset.cursor = 'stir';
      let t0 = 0;
      jarStir = circular(N.jar, {
        onTurn: (d, tot) => {
          N.spoon.style.rotate = `${Math.sin(tot * 2) * 14}deg`;
          if (tot - t0 > 1.2) { t0 = tot; sfx('plop'); }
          jarL.setLayers([{ color: mix2(R.COLORS.Tuba, R.COLORS.Kinutil, Math.min(1, tot / 12)), amount: 1 }], true);
          if (tot > 12) { jarStir.dispose(); jarStir = null; N.spoon.hidden = true; J.stage = 'composed'; J.found = 'Kinutil'; surface(); glow(N.jar); ctx.found('Kinutil'); setJarMode('drag'); }
        }
      });
      N.jar.setAttribute('aria-label', 'Stir the jar: circle around it, or use the arrow keys');
    } else {
      delete N.jar.dataset.cursor;
    }
  }

  const jarTarget = { el: N.jar, accepts: () => !J.inNiche || true, onDrop: n => (R.MATERIALS[n.dataset.id] ? addMaterial(n) : R.ADDS[n.dataset.id] ? addFlavour(n) : cover(n)) };
  const jarTargets = [{ el: N.still, onDrop: toStill }, { el: N.niche, onDrop: toNiche }, { el: N.basin, onDrop: rinse }];

  function select(node) {
    document.querySelectorAll('.workshop .ready.sel-t').forEach(t => t.classList.remove('ready', 'sel-t'));
    if (selected === node) { selected = null; node.classList.remove('selected'); return; }
    document.querySelectorAll('.workshop .selected').forEach(s => s.classList.remove('selected'));
    selected = node; node.classList.add('selected');
    const ts = node === N.jar ? jarTargets : [jarTarget];
    ts.forEach(t => t.el.classList.add('ready', 'sel-t'));
  }
  function placeSelectedOn(targetEl) {
    if (!selected) return false;
    const ts = selected === N.jar ? jarTargets : [jarTarget];
    const t = ts.find(x => x.el === targetEl); if (!t) return false;
    const n = selected; selected = null; n.classList.remove('selected');
    document.querySelectorAll('.workshop .sel-t').forEach(x => x.classList.remove('ready', 'sel-t'));
    t.onDrop(n); return true;
  }

  for (const id of ['wk-sap', 'wk-cane', 'wk-rice', 'wk-nipa', 'wk-barok', 'wk-egg', 'wk-milk', 'wk-tablea', 'wk-cloth']) {
    off.push(draggable(N[id], {
      stage,
      targets: () => [jarTarget],
      onPick: () => { ctx.hideLabel(); isko.lookAt(N[id]); },
      onTap: () => { if (N[id].getAttribute('aria-disabled') === 'true') return; examine(N[id], id); select(N[id]); },
    }));
  }
  for (const t of [N.jar, N.still, N.niche, N.basin]) {
    const h = e => { if ((e.type === 'click' || e.key === 'Enter') && placeSelectedOn(t)) { e.stopPropagation(); e.preventDefault(); } };
    t.addEventListener('click', h, true); t.addEventListener('keydown', h, true);
  }
  N.book.addEventListener('click', () => ctx.book());
  N.book.addEventListener('keydown', e => e.key === 'Enter' && ctx.book());
  N.still.addEventListener('click', () => { if (!selected && !N.still.dataset.charged) examine(N.still, 'wk-still'); });

  let fp = 0, ft = 0;
  off.push(holdable(N.fire, {
    onStart: () => { if (!N.still.dataset.charged) { isko.say(R.WHY.raw.replace('Cover the jar with the cloth first.', 'Bring a fermented jar to the still first.')); return; } N.fire.classList.add('lit'); N.still.classList.add('lit'); isko.lookAt(N.recv); },
    onTick: dt => { if (!N.still.dataset.charged) return; fp = Math.min(1, fp + dt / 3.2); ft += dt; if (ft > 0.3) { ft = 0; sfx('drop'); } recvL.setLayers([{ color: R.COLORS[N.still.dataset.result], amount: fp }]); if (fp >= 1) done(); },
    onEnd: () => { N.fire.classList.remove('lit'); N.still.classList.remove('lit'); },
  }));
  function done() {
    const name = N.still.dataset.result; delete N.still.dataset.charged; fp = 0;
    N.fire.classList.remove('lit', 'ready'); N.still.classList.remove('lit');
    glow(N.recv); ctx.found(name); setTimeout(() => recvL.clear(), 6000);
  }
  N.recv.addEventListener('click', () => examine(N.recv, 'wk-receiver'));
  const esc2 = e => {
    if (e.key === 'Escape' && selected) {
      selected.classList.remove('selected'); selected = null;
      document.querySelectorAll('.workshop .sel-t').forEach(x => x.classList.remove('ready', 'sel-t'));
    }
  };
  document.addEventListener('keydown', esc2);
  setJarMode('drag');

  const REPLAY_MAT = { Tuba: 'wk-sap', Lambanog: 'wk-sap', Bahalina: 'wk-sap', Kinutil: 'wk-sap', Basi: 'wk-cane', Tapuy: 'wk-rice', Laksoy: 'wk-nipa' };
  const REPLAY_STEPS = {
    Tuba: '1. Drag coconut sap into the jar · 2. Drape indigo cloth · 3. Hold the jar to ferment.',
    Lambanog: '1. Ferment coconut sap into tuba · 2. Drag the jar to the still · 3. Hold the fire.',
    Bahalina: '1. Ferment tuba · 2. Add barok bark · 3. Set jar in the cool niche · 4. Hold to age.',
    Kinutil: '1. Ferment tuba · 2. Add egg yolk, milk & tablea · 3. Stir in circles.',
    Basi: '1. Drag sugarcane into the jar · 2. Drape indigo cloth · 3. Hold the jar to ferment.',
    Tapuy: '1. Drag glutinous rice into the jar · 2. Drape indigo cloth · 3. Hold the jar to ferment.',
    Laksoy: '1. Ferment nipa palm sap · 2. Move the jar to the still · 3. Hold the fire to distil.',
  };
  ctx.replayPaglikha = name => {
    if (J.busy) return;
    moveJar(L['wk-jar']);
    Object.assign(J, { base: null, stage: 'raw', covered: false, inNiche: false, found: null });
    J.adds.clear();
    resetAdds();
    surface();
    recvL.clear();
    delete N.still.dataset.charged;
    N.fire.classList.remove('lit', 'ready');
    N.still.classList.remove('lit');
    N.clothOn.hidden = true;
    N.cloth.hidden = false;
    N.spoon.hidden = true;
    setJarMode('drag');
    const startId = REPLAY_MAT[name] || 'wk-sap';
    ctx.note = `<h4>Replay · ${esc(name)}</h4><p>${esc(REPLAY_STEPS[name] || '')}</p>`;
    ctx.drawSide && ctx.drawSide();
    if (N[startId]) {
      isko.point(N[startId]);
      setTimeout(() => isko.point(null), 2600);
    }
    isko.say(`Ulitin natin ang ${name}. ${REPLAY_STEPS[name] || ''}`, 'curious');
    sfx('drop');
  };

  return () => { off.forEach(f => f()); jarHold && jarHold(); jarStir && jarStir.dispose(); jarDrag && jarDrag(); document.removeEventListener('keydown', esc2); };
}
