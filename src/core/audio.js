// Audio manager. Sound effects are synthesised until recorded files are supplied (add recordings to FILES below).
// To use a recording: put it in assets/audio/ and add its path to FILES below; play() prefers files when present.
import { state, save } from './state.js';
const FILES = { /* e.g. pour: 'assets/audio/pour.mp3' */ };
let ac, master, gestured = false, pourNode = null, amb = null;
const buffers = {};
function ctx() {
  if (!gestured) return null; // browsers refuse audio before the first tap/key
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = state.settings.volume; master.connect(ac.destination); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume(); return ac;
}
const ok = () => state.settings.sound && ctx();
function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function env(g, t, a, d, v) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function tone(f, d, type = 'sine', v = .1, delay = 0) { if (!ok()) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(g).connect(master); env(g, t, .004, d, v); o.start(t); o.stop(t + d + .05); }
function hiss(d, f, q, v, type = 'bandpass', delay = 0, glide) { if (!ok()) return; const t = ac.currentTime + delay, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(d + .1); fl.type = type; fl.frequency.setValueAtTime(f, t); if (glide) fl.frequency.exponentialRampToValueAtTime(glide, t + d); fl.Q.value = q; s.connect(fl).connect(g).connect(master); env(g, t, .01, d, v); s.start(t); s.stop(t + d + .1); }
async function file(name) { if (!FILES[name] || !ok()) return false; try { if (!buffers[name]) buffers[name] = await ac.decodeAudioData(await (await fetch(FILES[name])).arrayBuffer()); const s = ac.createBufferSource(); s.buffer = buffers[name]; s.connect(master); s.start(); return true; } catch (e) { return false; } }
const SFX = {
  clink: () => { tone(2650, .8, 'sine', .06); tone(3720, .6, 'sine', .04, .01); },
  cup: () => { tone(1500, .3, 'triangle', .06); tone(2300, .2, 'sine', .03, .01); },
  drop: () => { tone(1700 + Math.random() * 700, .15, 'sine', .05); hiss(.05, 4000, 1, .04); },
  ice: () => { tone(2900 + Math.random() * 900, .12, 'triangle', .05); tone(4200, .08, 'sine', .03, .03); },
  plop: () => { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(700, t + .09); o.connect(g).connect(master); env(g, t, .004, .12, .09); o.start(t); o.stop(t + .15); },
  bubble: () => { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(320 + Math.random() * 300, t); o.frequency.exponentialRampToValueAtTime(900, t + .07); o.connect(g).connect(master); env(g, t, .004, .08, .04); o.start(t); o.stop(t + .1); },
  rattle: () => { for (let i = 0; i < 3; i++) tone(2400 + Math.random() * 1600, .05, 'square', .015, i * .03); },
  page: () => { hiss(.3, 2400, .6, .1, 'bandpass', 0, 5200); },
  grind: () => hiss(.09, 900 + Math.random() * 500, 3, .07),
  thud: () => { tone(110, .2, 'sine', .2); hiss(.05, 500, 1, .1, 'lowpass'); },
  wood: () => { hiss(.38, 240, 2.2, .09, 'bandpass', 0, 480); tone(92, .26, 'sine', .18, .34); hiss(.06, 600, 1, .08, 'lowpass', .34); }, // a chair pulled across a wooden floor
  tap: () => tone(880, .08, 'triangle', .025),
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 1.4, 'sine', .035, i * .09)),
  hm: () => { tone(180, .35, 'triangle', .04); tone(150, .3, 'triangle', .03, .25); },
  fire: () => hiss(.25, 300, .5, .05, 'lowpass'),
};
export const sfx = name => { if (!state.settings.sound) return; file(name).then(used => { if (!used && ok() && SFX[name]) SFX[name](); }); };
export function pour(on) {
  if (!on) { if (pourNode) { const { s, g } = pourNode; g.gain.linearRampToValueAtTime(0, ac.currentTime + .12); s.stop(ac.currentTime + .15); pourNode = null; } return; }
  if (pourNode || !ok()) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise(4); s.loop = true; f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 1.3; f.frequency.linearRampToValueAtTime(1400, ac.currentTime + 4);
  g.gain.value = 0; g.gain.linearRampToValueAtTime(.1, ac.currentTime + .08); s.connect(f).connect(g).connect(master); s.start(); pourNode = { s, g };
}
// soft room tone per scene
export function ambience(kind) {
  if (amb) { const a = amb; a.g.gain.linearRampToValueAtTime(0, ac.currentTime + 1); setTimeout(() => { try { a.s.stop(); } catch (e) {} }, 1200); amb = null; }
  if (!kind || !ok()) return; const p = { workshop: [320, .035], coffee: [560, .03] }[kind] || [400, .02];
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(4); s.loop = true; f.type = 'bandpass'; f.frequency.value = p[0]; f.Q.value = .5;
  g.gain.value = 0; g.gain.linearRampToValueAtTime(p[1], ac.currentTime + 2); s.connect(f).connect(g).connect(master); s.start(); amb = { s, g, kind };
}
export function setSound(on) { state.settings.sound = on; save(); if (!on) { pour(false); const k = amb && amb.kind; ambience(null); amb = null; ambience.last = k; } else if (ambience.last) ambience(ambience.last); }
export function setVolume(v) { state.settings.volume = v; save(); if (master) master.gain.value = v; }
export const unlock = () => { gestured = true; return ctx(); };
