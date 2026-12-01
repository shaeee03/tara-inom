// Mang Isko, in words only. There is no character illustration, so he is a voice: a subtitle that types itself out
// with a little timing (a pause before he answers, slower on "…", quicker when he is pleased), plus a pulse on whatever he points at.
import { el, esc, still } from '../core/dom.js';
import { sfx } from '../core/audio.js';

export function createVoice(host, { name = 'Mang Isko', role = 'your guide in the workshop' } = {}) {
  const box = el('div', { class: 'voice-line', role: 'status', 'aria-live': 'polite' });
  box.innerHTML = `<b>${esc(name)}</b><span class="vt"></span>`;
  host.append(box);
  const txt = box.querySelector('.vt'); let timer = 0, hideT = 0, pointed = null, mood = 'neutral';
  const CUE = { happy: '', curious: '', surprised: '' };
  const api = {
    el: box,
    say(text, m) {
      if (!text) return; if (m) api.mood(m); clearTimeout(timer); clearTimeout(hideT);
      box.classList.add('on'); box.dataset.mood = mood; txt.textContent = ''; sfx('hm');
      const words = String(text).split(' '); let i = 0;
      if (still()) { txt.textContent = text; } else {
        const step = () => { if (i >= words.length) return; txt.textContent += (i ? ' ' : '') + words[i]; const w = words[i++];
          timer = setTimeout(step, /[.?!…]$/.test(w) ? 260 : /,$/.test(w) ? 140 : mood === 'happy' ? 45 : 70); };
        timer = setTimeout(step, mood === 'curious' ? 320 : 160);
      }
      hideT = setTimeout(() => box.classList.remove('on'), 5200 + text.length * 50);
    },
    mood(m) { mood = m || 'neutral'; box.dataset.mood = mood; },
    /** draw attention to an object in the scene (or stop) */
    point(node) { pointed && pointed.classList.remove('pointed'); pointed = node || null; if (pointed) { pointed.classList.add('pointed'); setTimeout(() => pointed && pointed.classList.remove('pointed'), 2400); } },
    celebrate() { api.mood('happy'); if (!still()) box.animate([{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 420, easing: 'ease-out' }); },
    ponder() { api.mood('curious'); },
    wipe() {}, look() {}, lookAt() {},
    destroy() { clearTimeout(timer); clearTimeout(hideT); pointed && pointed.classList.remove('pointed'); box.remove(); },
  };
  return api;
}
