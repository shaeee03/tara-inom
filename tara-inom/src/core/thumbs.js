// Artwork previews live in IndexedDB (not localStorage): small JPEG/PNG blobs keyed by creation id.
// Drinks don't need one — they are redrawn from their saved recipe (vessel + layers). Latte art and Memory Studio works do.
const DB = 'taraInom.art', STORE = 'thumbs'; let dbp = null;
const db = () => dbp || (dbp = new Promise((res, rej) => { if (!('indexedDB' in window)) return rej(new Error('no idb')); const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
const tx = async (mode, f) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(STORE, mode); const q = f(t.objectStore(STORE)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
/** shrink a canvas to `max` px and store it */
export async function putThumb(id, canvas, max = 520, type = 'image/jpeg') {
  try { const k = Math.min(1, max / Math.max(canvas.width, canvas.height)); const c = document.createElement('canvas'); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
    const x = c.getContext('2d'); if (type === 'image/jpeg') { x.fillStyle = '#F3EADB'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(canvas, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, type, .82)); await tx('readwrite', s => s.put(blob, id)); return true; } catch (e) { return false; }
}
const urls = new Map();
/** an object URL for a stored preview, or null */
export async function thumbURL(id) {
  if (urls.has(id)) return urls.get(id);
  try { const b = await tx('readonly', s => s.get(id)); if (!b) return null; const u = URL.createObjectURL(b); urls.set(id, u); return u; } catch (e) { return null; }
}
export const newId = kind => kind + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/** the stored preview itself (for embedding in a saved journal), or null */
export async function thumbBlob(id) { try { return (await tx('readonly', s => s.get(id))) || null; } catch (e) { return null; } }
