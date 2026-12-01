// Panel 2 game rules — pure data and functions, no DOM.
import T from '../../content.js';

export const D = k => T.p2.dialogue[k] || '';
export const exhibit = name => T.p2.exhibits.find(e => e.name === name);
export const COLORS = {
  coco: '#EFE8D6', cane: '#B9B56A', rice: '#F2EDE1', nipa: '#E4DAAE',
  Tuba: '#ECE1C5', Basi: '#8E3B2B', Tapuy: '#EFE5C9', nipaF: '#E0D4A4',
  Lambanog: '#F3F4EF', Laksoy: '#F1F3EC', Bahalina: '#6E2717', Kinutil: '#8A5A3A'
};
export const MATERIALS = {
  'wk-sap': { base: 'coco', i: 0 },
  'wk-cane': { base: 'cane', i: 1 },
  'wk-rice': { base: 'rice', i: 2 },
  'wk-nipa': { base: 'nipa', i: 3 },
};
export const ADDS = { 'wk-barok': 'barok', 'wk-egg': 'egg', 'wk-milk': 'milk', 'wk-tablea': 'tablea' };
export const ADD_NAMES = { barok: 'barok bark', egg: 'egg yolk', milk: 'milk', tablea: 'tablea' };

/** Paglikha jar state machine. Returns {ok, result?, why?} for an attempted action. */
export function canFerment(j) { return j.base && j.stage === 'raw' ? { ok: true } : { ok: false, why: j.base ? 'again' : 'empty' }; }
export function fermentResult(j) { return { coco: 'Tuba', cane: 'Basi', rice: 'Tapuy', nipa: null }[j.base]; }
export function canDistill(j) {
  if (j.stage !== 'fermented') return { ok: false, why: j.base ? 'raw' : 'empty' };
  if (j.base === 'coco' || j.base === 'nipa') return j.adds.size ? { ok: false, why: 'adds' } : { ok: true };
  return { ok: false, why: 'scope' };
}
export const distillResult = j => (j.base === 'coco' ? 'Lambanog' : 'Laksoy');
export function canAge(j) {
  if (!(j.base === 'coco' && j.stage === 'fermented')) return { ok: false, why: j.stage === 'raw' ? 'raw' : 'scope' };
  return j.adds.has('barok') ? { ok: true } : { ok: false, why: 'barok' };
}
export function canAdd(j) { return j.base === 'coco' && j.stage === 'fermented' ? { ok: true } : { ok: false, why: j.base ? 'scope' : 'empty' }; }
export const readyToStir = j => j.base === 'coco' && j.stage === 'fermented' && j.adds.has('egg') && j.adds.has('tablea');

export const WHY = {
  empty: 'Start with a material from the shelf: sap, sugarcane, rice or nipa.',
  raw: 'This material has not been fermented yet. Cover the jar with the cloth first.',
  again: 'It has already changed. Try another process, or rinse the jar in the basin.',
  scope: 'In this exhibition, this material is featured through a different documented process.',
  barok: 'Bahalina is associated with barok, a tannin-rich bark. It is in the tray on the bench.',
  adds: 'The flavourings belong to other preparations. Rinse the jar to start a distillation.',
};

/* ---------- Pagtitimpla bar ---------- */
// sensory values are illustrative only: [sweet, acid, bitter, aroma, body]
export const BOTTLES = [
  { id: 'bar-buko', name: 'Buko water', color: '#E6EDEF', s: [2, 0, 0, 1, 1] },
  { id: 'bar-tuba', name: 'Tuba', color: COLORS.Tuba, s: [2, 2, 0, 2, 2], req: 'Tuba' },
  { id: 'bar-lambanog', name: 'Lambanog', color: '#F1F2EE', s: [0, 0, 1, 3, 0], req: 'Lambanog' },
  { id: 'bar-bahalina', name: 'Bahalina', color: COLORS.Bahalina, s: [1, 1, 3, 2, 2], req: 'Bahalina' },
  { id: 'bar-basi', name: 'Basi', color: COLORS.Basi, s: [2, 2, 1, 2, 1], req: 'Basi' },
  { id: 'bar-tapuy', name: 'Tapuy', color: COLORS.Tapuy, s: [2, 1, 0, 3, 1], req: 'Tapuy' },
  { id: 'bar-laksoy', name: 'Laksoy', color: COLORS.Laksoy, s: [0, 0, 1, 3, 0], req: 'Laksoy' },
  { id: 'bar-salabat', name: 'Salabat', color: '#D9B262', s: [1, 0, 1, 3, 0] },
];

export const INGREDIENTS = {
  'bar-mango': { name: 'Mango', cat: 'Sweetness', color: '#F2B33D', s: [3, 1, 0, 1, 2] },
  'bar-panutsa': { name: 'Panutsa syrup', cat: 'Sweetness', color: '#8A4F22', s: [3, 0, 1, 1, 1] },
  'bar-calamansi': { name: 'Calamansi', cat: 'Acidity', color: '#C9D24E', s: [0, 3, 0, 2, 0] },
  'bar-tanglad': { name: 'Tanglad', cat: 'Aroma', color: '#C3CF8C', s: [0, 0, 0, 3, 0], float: true },
  'bar-pandan': { name: 'Pandan', cat: 'Aroma', color: '#5E9A4E', s: [1, 0, 0, 3, 0], float: true },
  'bar-luya': { name: 'Luya', cat: 'Aroma', color: '#D9B57E', s: [0, 0, 1, 3, 0] },
  'bar-cream': { name: 'Coconut cream', cat: 'Texture', color: '#FAF3E4', s: [1, 0, 0, 1, 3] },
};
INGREDIENTS['wk-egg'] = { name: 'Egg yolk', cat: 'Texture', color: '#F0B84A', s: [1, 0, 0, 0, 3] };
INGREDIENTS['wk-tablea'] = { name: 'Tablea', cat: 'Bitterness', color: '#5B3A2B', s: [1, 0, 3, 1, 2] };
INGREDIENTS['wk-milk'] = { name: 'Milk', cat: 'Texture', color: '#F4EEE2', s: [1, 0, 0, 0, 3] };

/** Strict two-drink guided tutorial (Revision 3): ONLY Mangganog (1st) and Kinutil (2nd). */
export const TUTORIAL_ORDERS = [
  { name: 'Mangganog', need: ['bar-lambanog', 'bar-mango', 'bar-calamansi'], opt: ['ice'] },
  { name: 'Kinutil', need: ['bar-tuba', 'wk-egg', 'wk-tablea'], opt: ['wk-milk'] },
];

/** Full Aklat reference orders for detection during Free Pour / Open Bar. */
export const ORDERS = [
  ...TUTORIAL_ORDERS,
  { name: 'Tuba', need: ['bar-tuba'] },
  { name: 'Lambanog', need: ['bar-lambanog'] },
  { name: 'Bahalina', need: ['bar-bahalina'] },
  { name: 'Basi', need: ['bar-basi'] },
  { name: 'Tapuy', need: ['bar-tapuy'] },
  { name: 'Laksoy', need: ['bar-laksoy'] },
];

/** What is still missing / what does not belong, for an order. */
export function checkOrder(o, parts) {
  const have = new Set(parts.filter(p => p.amount > 0 || p.key === 'ice').map(p => p.key));
  const missing = o.need.filter(k => !have.has(k));
  const extra = [...have].filter(k => !o.need.includes(k) && !(o.opt || []).includes(k));
  return { ok: !missing.length && !extra.length, missing, extra };
}

export const VESSELS = { 'bar-baso': 'Baso', 'bar-tagayan': 'Tagayan', 'bar-coupe': 'Coupe' };
export const GARNISH = { 'gar-pandan': 'Pandan knot', 'gar-tanglad': 'Tanglad stalk' };

export const CLUES = [
  'Hanapin natin ang espiritung mula sa niyog na dumaan sa pagdadalisay.',
  'Dagdagan natin ng tamis ng hinog na mangga, at asim ng calamansi.',
  'Ayan, tingnan mo ang mga nakaturo.',
];

export const isMangganog = parts => {
  const ids = new Set(parts.map(p => p.key));
  return ids.has('bar-lambanog') && ids.has('bar-mango') && ids.has('bar-calamansi') && [...ids].every(i => ['bar-lambanog', 'bar-mango', 'bar-calamansi', 'ice'].includes(i));
};

/** Illustrative curator's reading of a composition (not a tasting result). */
export function read(parts, { stirred, shaken, garnish }) {
  const all = { ...Object.fromEntries(BOTTLES.map(b => [b.id, b])), ...INGREDIENTS };
  const liquid = parts.filter(p => all[p.key]);
  const tot = liquid.reduce((a, p) => a + p.amount, 0) || 1;
  const v = [0, 0, 0, 0, 0];
  liquid.forEach(p => all[p.key].s.forEach((x, i) => v[i] += x * p.amount));
  const prof = v.map(x => x / tot / 3);
  const main = prof.slice(0, 4);
  const max = Math.max(...main), lead = main.indexOf(max), spread = max - Math.min(...main);
  const cats = new Set(liquid.map(p => (INGREDIENTS[p.key] || { cat: 'Foundation' }).cat));
  const role = ['the sweet elements', 'the bright, sour elements', 'the bitter elements', 'the aromatic elements'][lead];
  const obs = spread < 0.2
    ? 'No single element takes over; each one waits its turn. What inspired this composition?'
    : `You've given ${role} the leading role, while the others provide contrast. What inspired this composition?`;
  const words = cats.size >= 4 ? ['Bold', 'Experimental'] : cats.size <= 2 ? ['Traditional', 'Restrained'] : ['Balanced', 'Contemporary'];
  const tech = [spread < 0.2 ? 'Balance' : 'Emphasis', 'Composition', 'Personal Expression'];
  if (main.filter(x => x > 0.45).length >= 2) tech.unshift('Contrast');
  if (stirred || shaken) tech.push('Harmony');
  if (garnish) tech.push('Texture');
  const notes = T.p2.stationB.notes.filter(n => tech.some(t => n.h.toLowerCase() === t.toLowerCase())).slice(0, 2);
  return { profile: main, words, obs, tech, notes, materials: [...new Set(liquid.map(p => all[p.key].name))] };
}
