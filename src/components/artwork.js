// Re-draws a visitor's saved work from what was stored: drinks from their recipe (vessel + layers), latte art and Memory
// Studio pieces from their stored preview (IndexedDB). Used by the journal and by the shared table in Room 05.
import { paintWork } from '../scenes/workshop/result.js';
import { thumbURL } from '../core/thumbs.js';
import { MANIFEST } from '../assets/manifest.js';

/** A canvas of the drink in its glass, transparent background. */
export async function drinkCanvas(c, size = 300) {
  const cv = document.createElement('canvas'); cv.width = size; cv.height = Math.round(size * 1.22);
  const v = c.vesselId || ({ Baso: 'bar-baso', Tagayan: 'bar-tagayan', Coupe: 'bar-coupe', 'Ceramic cup': 'cf-cup' }[c.vessel]) || 'bar-baso';
  const layers = c.layers && c.layers.length ? c.layers : [{ color: c.color || '#d9c7a6', amount: 6 }];
  await paintWork(cv, { vessel: v, layers, blended: c.blended ?? c.mixed ?? true, cubes: c.cubes || 0, bg: null, plinth: false, base: .95, scale: .88, maxWidthFrac: .84, maxTopMargin: .05 });
  cv.className = 'art-drink'; return cv;
}
/** Any creation as a small visual: an element you can put on a page. */
export async function artworkEl(c, size = 300) {
  if (c.kind === 'drink') return drinkCanvas(c, size);
  const u = c.id ? await thumbURL(c.id) : null;
  const wrap = document.createElement('span'); wrap.className = 'art-thumb k-' + c.kind;
  if (u) { const i = new Image(); i.src = u; i.alt = ''; wrap.append(i); }
  else if (c.kind === 'latte') { wrap.classList.add('blank'); wrap.style.setProperty('--c', c.coffee || '#3D2213'); }
  else { wrap.classList.add('blank'); wrap.style.setProperty('--c', c.color || '#C9822F'); }
  return wrap;
}
export const sprite = id => MANIFEST[id] ? MANIFEST[id].file : '';
