// Journal persistence + a tiny event bus. Everything the visitor does that should be remembered goes through here.
const KEY = 'taraInom.v2';
const base = { found: {}, creations: [], cups: [], memories: [], coffees: {}, drinks: {}, reflections: [], barOrders: {}, settings: { sound: true, volume: .7, still: false } };
let s = {};
try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { s = {}; }
for (const k in base) if (s[k] === undefined) s[k] = structuredClone(base[k]);
const subs = new Set();
export const state = s;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: keep in memory */ } }
export function emit(type, detail) { subs.forEach(f => f(type, detail)); }
export function on(f) { subs.add(f); return () => subs.delete(f); }
export function discover(name) { const first = !s.found[name]; s.found[name] = Date.now(); save(); emit('found', { name, first }); return first; }
export function addCreation(c) { c.id = c.id || (c.kind + '-' + Date.now().toString(36)); s.creations.push(c); if (s.creations.length > 24) s.creations.shift(); save(); emit('creation', c); }
