// Global subtle beverage stains on unoccupied light editorial backgrounds across all 5 rooms.
// Stains sit strictly above background surfaces and strictly below all text, photos, canvases, and controls (z-index: -1 inside isolated stacking context).
import { el, still } from './dom.js';

const MAX_STAINS = 14;

const ROOM_PALETTES = {
  workshop: ['#8E3B2B', '#A85828', '#B87B3A', '#6E2717'], // basi, amber, bahalina
  history: ['#8E3B2B', '#984D32', '#B87B3A', '#5D3624'],  // archival basi & amber
  coffee: ['#4A2A16', '#684028', '#7D5133', '#3A2317'],   // espresso & barako rings
  entrance: ['#8E3B2B', '#984D32', '#5A3722', '#B57D3D'], // mixed invitation palette
  table: ['#8E3B2B', '#4A2A16', '#984D32', '#A86E34'],    // lingering table palette
};

const BLOCK_SELECTOR = [
  'a', 'button', 'input', 'textarea', 'select', 'option', 'label', 'summary', 'details',
  '[role="button"]', '[role="tab"]', '[role="slider"]', '[tabindex="0"]',
  'img', 'picture', 'figure', 'svg', 'canvas', 'video',
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'dt', 'dd', 'blockquote', 'figcaption', 'cite',
  '.obj', '.grab', '.target', '.chalk', '.tag', '.find', '.mast', '.mast-drawer', '.subnav',
  '.room-seq', '.edge-rail', '.ws-cam', '.bench-cam', '.panel', '.work', '.latte', '.spread', '.r3-zoom',
  '.card-archive', '.card-label', '.r3-poll', '.r5-form', '.r5-label', '.r5-shared blockquote',
  '.st-col', '.st-canvas-wrap', '.origin-card', '.r1-open', '.r1-tx', '.r1-table', '.r5-tw', '.r5-bench',
  '.r3-plate-wrap', '.cmp', '.pk', '.pk-snap', '.pk-th', '.pk-text', '.ws-stage', '.coffee .stage-view',
].join(',');

const stampCache = new Map();

function createStamp(kind, color) {
  const key = `${kind}:${color}`;
  if (stampCache.has(key)) return stampCache.get(key);

  const cv = document.createElement('canvas');
  cv.width = 160;
  cv.height = 160;
  const c = cv.getContext('2d');
  let seed = (color.charCodeAt(1) * 97 + kind.charCodeAt(0) * 31) || 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  c.translate(80, 80);

  if (kind === 'ring') {
    // Organic double-meniscus coffee / cup ring + tiny satellite specks
    const rx = 44 + rnd() * 10;
    const ry = 42 + rnd() * 10;
    c.fillStyle = color;
    c.globalAlpha = 0.07;
    c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const wob = 1 + Math.sin(a * 3 + 0.7) * 0.04 + Math.cos(a * 5) * 0.025;
      const px = Math.cos(a) * rx * wob;
      const py = Math.sin(a) * ry * wob;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.fill();

    // Irregular dried rim pooling
    for (let pass = 0; pass < 3; pass++) {
      c.strokeStyle = color;
      c.lineWidth = pass === 0 ? 3.2 : 1.4;
      c.globalAlpha = pass === 0 ? 0.24 : 0.16;
      c.beginPath();
      const gapStart = rnd() * Math.PI * 2;
      const gapLen = 0.45 + rnd() * 0.7;
      for (let i = 0; i <= 54; i++) {
        const a = gapStart + gapLen + (i / 54) * (Math.PI * 2 - gapLen);
        const dr = 1 + (pass - 1) * 0.03 + Math.sin(a * 4 + pass) * 0.035;
        const px = Math.cos(a) * rx * dr;
        const py = Math.sin(a) * ry * dr;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
    // 3 tiny satellite specks outside rim
    for (let i = 0; i < 4; i++) {
      const a = rnd() * Math.PI * 2;
      const dist = rx + 6 + rnd() * 16;
      c.globalAlpha = 0.2;
      c.beginPath();
      c.arc(Math.cos(a) * dist, Math.sin(a) * dist, 1.2 + rnd() * 2.4, 0, Math.PI * 2);
      c.fill();
    }
  } else if (kind === 'wash') {
    // Translucent paper-absorbed wine/basi splash with dried edge
    c.fillStyle = color;
    c.globalAlpha = 0.12;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const r = 34 + Math.sin(a * 2 + 1) * 9 + Math.cos(a * 5) * 6 + rnd() * 5;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.88;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 1.8;
    c.globalAlpha = 0.2;
    c.stroke();
  } else {
    // Scattered water/tea/espresso droplets
    c.fillStyle = color;
    const pts = [[0, 0, 9], [22, -14, 5], [-18, 16, 6], [14, 21, 3.5], [-26, -12, 3]];
    pts.forEach(([px, py, rad], i) => {
      c.globalAlpha = i === 0 ? 0.16 : 0.22;
      c.beginPath();
      c.ellipse(px, py, rad * (0.9 + rnd() * 0.25), rad * (0.85 + rnd() * 0.25), rnd() * 3, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = color;
      c.lineWidth = 1;
      c.globalAlpha = 0.24;
      c.stroke();
    });
  }

  const url = cv.toDataURL('image/png');
  stampCache.set(key, url);
  return url;
}

function getStainHost(target) {
  if (!target || !(target instanceof Element)) return null;
  // Find nearest light editorial surface host inside #room
  const roomRoot = document.getElementById('room');
  if (!roomRoot || !roomRoot.contains(target)) return null;
  const host = target.closest('.studio-wrap, .ws-side, .papakape, .room1, .room3, .room5') || roomRoot;
  host.classList.add('stain-host');
  let layer = host.querySelector(':scope > .stain-layer');
  if (!layer) {
    layer = el('div', { class: 'stain-layer', 'aria-hidden': 'true' });
    host.prepend(layer);
  }
  return { host, layer };
}

export function initStains() {
  let downPos = null;

  document.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.ctrlKey || e.metaKey || e.altKey || !e.isPrimary) {
      downPos = null;
      return;
    }
    downPos = { x: e.clientX, y: e.clientY, t: e.target };
  }, { passive: true });

  document.addEventListener('pointerup', e => {
    if (!downPos || !e.isPrimary) return;
    const { x, y } = downPos;
    downPos = null;

    // Ignore drags or scrolling swipes
    if (Math.hypot(e.clientX - x, e.clientY - y) > 6) return;

    // Ignore if any modal, drawer, or lightbox is open
    if (document.querySelector('.panel.open, .work, .latte, .spread, .r3-zoom, .mast-drawer.open')) return;

    // Ignore if user highlighted/selected text
    const sel = window.getSelection?.();
    if (sel && sel.toString().trim().length > 0) return;

    const target = e.target;
    if (!target || !(target instanceof Element)) return;

    // Ignore clicks on interactive controls, typography, images, canvases, or non-background panels
    if (target.closest(BLOCK_SELECTOR)) return;

    const resolved = getStainHost(target);
    if (!resolved) return;
    const { host, layer } = resolved;

    const roomId = document.body.dataset.room || 'entrance';
    const palette = ROOM_PALETTES[roomId] || ROOM_PALETTES.entrance;
    const color = palette[Math.floor(Math.random() * palette.length)];
    const kinds = roomId === 'coffee' ? ['ring', 'ring', 'droplets', 'wash'] : ['ring', 'wash', 'droplets'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];

    const rect = host.getBoundingClientRect();
    const px = e.clientX - rect.left + host.scrollLeft;
    const py = e.clientY - rect.top + host.scrollTop;
    const size = kind === 'ring' ? 76 + Math.random() * 44 : kind === 'wash' ? 64 + Math.random() * 42 : 48 + Math.random() * 28;
    const rot = Math.round(Math.random() * 360);

    const mark = el('span', { class: `stain-mark${still() ? ' still' : ''}` });
    mark.style.cssText = `left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;--rot:${rot}deg;background-image:url(${createStamp(kind, color)})`;
    layer.append(mark);

    const active = layer.querySelectorAll('.stain-mark:not(.fading)');
    if (active.length > MAX_STAINS) {
      const oldest = active[0];
      oldest.classList.add('fading');
      setTimeout(() => oldest.remove(), still() ? 10 : 650);
    }
  });
}

export function clearStains() {
  document.querySelectorAll('.stain-layer').forEach(l => l.remove());
}
