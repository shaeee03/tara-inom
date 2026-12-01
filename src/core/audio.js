// Audio manager: warm slow-afternoon Filipino café instrumental jazz soundscape (continuous across rooms) + balanced SFX.
// To override any sound with a recorded file later, place it in assets/audio/ and map its key in FILES below.
import { state, save } from './state.js';

const FILES = { /* e.g. music: 'assets/audio/cafe-jazz.mp3' */ };
let ac = null;
let master = null;
let sfxBus = null;
let musicBus = null;
let musicFilter = null;
let musicSrc = null;
let musicBuffer = null;
let buildingMusic = null;
let pourNode = null;
let gestured = false;
let currentRoom = 'entrance';
const buffers = {};

// Room tonal character (continuous gentle EQ contour — never restarts the music)
const ROOM_TONE = {
  entrance: { freq: 3400, gain: 0.16 },
  workshop: { freq: 3000, gain: 0.17 },
  history: { freq: 2100, gain: 0.13 },
  coffee: { freq: 3900, gain: 0.19 },
  table: { freq: 3100, gain: 0.16 },
};

function ctx() {
  if (!gestured) return null;
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = state.settings.volume ?? 0.7;
      master.connect(ac.destination);

      sfxBus = ac.createGain();
      sfxBus.gain.value = 0.92;
      sfxBus.connect(master);

      musicFilter = ac.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = (ROOM_TONE[currentRoom] || ROOM_TONE.entrance).freq;
      musicFilter.Q.value = 0.65;

      musicBus = ac.createGain();
      musicBus.gain.value = 0;
      musicFilter.connect(musicBus).connect(master);
    } catch (_) {
      return null;
    }
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

const ok = () => state.settings.sound && ctx();

function noise(sec, context = ac) {
  const len = Math.max(1, Math.floor(context.sampleRate * sec));
  const b = context.createBuffer(1, len, context.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function env(g, t, a, d, v) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(f, d, type = 'sine', v = 0.1, delay = 0) {
  if (!ok()) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.connect(g).connect(sfxBus);
  env(g, t, 0.004, d, v);
  o.start(t);
  o.stop(t + d + 0.05);
}

function hiss(d, f, q, v, type = 'bandpass', delay = 0, glide) {
  if (!ok()) return;
  const t = ac.currentTime + delay;
  const s = ac.createBufferSource();
  const fl = ac.createBiquadFilter();
  const g = ac.createGain();
  s.buffer = noise(d + 0.1);
  fl.type = type;
  fl.frequency.setValueAtTime(f, t);
  if (glide) fl.frequency.exponentialRampToValueAtTime(glide, t + d);
  fl.Q.value = q;
  s.connect(fl).connect(g).connect(sfxBus);
  env(g, t, 0.01, d, v);
  s.start(t);
  s.stop(t + d + 0.1);
}

async function file(name) {
  if (!FILES[name] || !ok()) return false;
  try {
    if (!buffers[name]) {
      buffers[name] = await ac.decodeAudioData(await (await fetch(FILES[name])).arrayBuffer());
    }
    const s = ac.createBufferSource();
    s.buffer = buffers[name];
    s.connect(sfxBus);
    s.start();
    return true;
  } catch (_) {
    return false;
  }
}

const SFX = {
  clink: () => { tone(2650, 0.8, 'sine', 0.065); tone(3720, 0.6, 'sine', 0.042, 0.01); },
  cup: () => { tone(1500, 0.3, 'triangle', 0.06); tone(2300, 0.2, 'sine', 0.03, 0.01); },
  drop: () => { tone(1700 + Math.random() * 700, 0.15, 'sine', 0.05); hiss(0.05, 4000, 1, 0.04); },
  ice: () => { tone(2900 + Math.random() * 900, 0.12, 'triangle', 0.05); tone(4200, 0.08, 'sine', 0.03, 0.03); },
  plop: () => {
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(700, t + 0.09);
    o.connect(g).connect(sfxBus);
    env(g, t, 0.004, 0.12, 0.09);
    o.start(t); o.stop(t + 0.15);
  },
  bubble: () => {
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(320 + Math.random() * 300, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.07);
    o.connect(g).connect(sfxBus);
    env(g, t, 0.004, 0.08, 0.04);
    o.start(t); o.stop(t + 0.1);
  },
  rattle: () => { for (let i = 0; i < 3; i++) tone(2400 + Math.random() * 1600, 0.05, 'triangle', 0.022, i * 0.035); },
  page: () => hiss(0.3, 2400, 0.6, 0.095, 'bandpass', 0, 5200),
  grind: () => hiss(0.09, 900 + Math.random() * 500, 3, 0.075),
  thud: () => { tone(110, 0.2, 'sine', 0.2); hiss(0.05, 500, 1, 0.1, 'lowpass'); },
  wood: () => { hiss(0.38, 240, 2.2, 0.09, 'bandpass', 0, 480); tone(92, 0.26, 'sine', 0.18, 0.34); hiss(0.06, 600, 1, 0.08, 'lowpass', 0.34); },
  tap: () => tone(880, 0.08, 'triangle', 0.026),
  chime: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 1.35, 'sine', 0.036, i * 0.09)),
  hm: () => { tone(180, 0.35, 'triangle', 0.04); tone(150, 0.3, 'triangle', 0.03, 0.25); },
  fire: () => hiss(0.25, 300, 0.5, 0.05, 'lowpass'),
};

export const sfx = name => {
  if (!state.settings.sound) return;
  file(name).then(used => { if (!used && ok() && SFX[name]) SFX[name](); });
};

export function pour(on) {
  if (!on) {
    if (pourNode && ac) {
      const { s, g } = pourNode;
      try { g.gain.linearRampToValueAtTime(0, ac.currentTime + 0.12); s.stop(ac.currentTime + 0.15); } catch (_) {}
      pourNode = null;
    }
    return;
  }
  if (pourNode || !ok()) return;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise(4); s.loop = true;
  f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 1.3;
  f.frequency.linearRampToValueAtTime(1400, ac.currentTime + 4);
  g.gain.value = 0; g.gain.linearRampToValueAtTime(0.1, ac.currentTime + 0.08);
  s.connect(f).connect(g).connect(sfxBus);
  s.start();
  pourNode = { s, g };
}

// ---------- Seamless 8-bar / 26.67s Slow-Afternoon Café Jazz Loop (72 BPM, F Major) ----------
const midi = n => 440 * Math.pow(2, (n - 69) / 12);

async function buildCafeJazzLoop(sampleRate = 44100) {
  const bpm = 72;
  const beat = 60 / bpm; // 0.83333s
  const bars = 8;
  const loopDur = bars * 4 * beat; // ~26.6667s exact seamless period
  const totalSamples = Math.round(loopDur * sampleRate);
  const off = new OfflineAudioContext(2, totalSamples, sampleRate);

  // Subtle stereo room reverb via short seeded convolution impulse
  const irLen = Math.floor(sampleRate * 1.35);
  const ir = off.createBuffer(2, irLen, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let seed = ch === 0 ? 137 : 293;
    for (let i = 0; i < irLen; i++) {
      seed = (seed * 16807) % 2147483647;
      const envDecay = Math.pow(1 - i / irLen, 3.2);
      d[i] = ((seed / 2147483647) * 2 - 1) * envDecay * (i < 600 ? i / 600 : 1);
    }
  }
  const conv = off.createConvolver();
  conv.buffer = ir;
  const wetGain = off.createGain();
  wetGain.gain.value = 0.24;
  conv.connect(wetGain).connect(off.destination);

  const dryBus = off.createGain();
  dryBus.gain.value = 0.86;
  dryBus.connect(off.destination);
  dryBus.connect(conv);

  // Reusable noise buffer for brushed percussion & warm room air
  const brushBuf = noise(1.2, off);
  const airSrc = off.createBufferSource();
  airSrc.buffer = noise(loopDur, off);
  const airLp = off.createBiquadFilter(); airLp.type = 'bandpass'; airLp.frequency.value = 380; airLp.Q.value = 0.55;
  const airG = off.createGain(); airG.gain.value = 0.018;
  airSrc.connect(airLp).connect(airG).connect(dryBus);
  airSrc.start(0);

  // Play wrapped events seamlessly across loop boundary (t and t - loopDur so tails wrap cleanly into bar 1)
  function scheduleWrapped(startTime, dur, fn) {
    fn(startTime);
    if (startTime + dur > loopDur) fn(startTime - loopDur);
    if (startTime < 1.2) fn(startTime + loopDur);
  }

  // Warm felt piano / gentle Rhodes chord note
  function playPiano(note, start, dur, amp = 0.065, panPos = 0) {
    scheduleWrapped(start, dur + 0.8, t => {
      if (t + dur < -0.5 || t > loopDur + 0.5) return;
      const freq = midi(note);
      const p = off.createStereoPanner(); p.pan.value = panPos;
      const lp = off.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(2600, freq * 4.2);
      const g = off.createGain();
      const s = Math.max(0, t);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(amp, s + 0.022);
      g.gain.exponentialRampToValueAtTime(amp * 0.42, s + Math.min(dur * 0.45, 0.9));
      g.gain.exponentialRampToValueAtTime(0.0001, s + dur + 0.22);

      const o1 = off.createOscillator(); o1.type = 'sine'; o1.frequency.setValueAtTime(freq, s);
      const o2 = off.createOscillator(); o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, s);
      o2.detune.value = 2.5;
      const g2 = off.createGain(); g2.gain.value = 0.14;
      o1.connect(lp); o2.connect(g2).connect(lp);
      lp.connect(g).connect(p).connect(dryBus);
      o1.start(s); o2.start(s);
      o1.stop(s + dur + 0.28); o2.stop(s + dur + 0.28);
    });
  }

  // Warm plucked acoustic nylon guitar comp / melody note
  function playGuitar(note, start, dur, amp = 0.048, panPos = 0.26) {
    scheduleWrapped(start, dur + 0.4, t => {
      if (t + dur < -0.4 || t > loopDur + 0.4) return;
      const s = Math.max(0, t), freq = midi(note);
      const p = off.createStereoPanner(); p.pan.value = panPos;
      const lp = off.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(freq * 5, s);
      lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.9), s + 0.45);
      const g = off.createGain();
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(amp, s + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
      const o = off.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(freq, s);
      o.connect(lp).connect(g).connect(p).connect(dryBus);
      o.start(s); o.stop(s + dur + 0.05);
    });
  }

  // Warm upright acoustic bass
  function playBass(note, start, dur, amp = 0.14) {
    scheduleWrapped(start, dur + 0.2, t => {
      if (t + dur < -0.3 || t > loopDur + 0.3) return;
      const s = Math.max(0, t), freq = midi(note);
      const lp = off.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 280;
      const g = off.createGain();
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(amp, s + 0.024);
      g.gain.exponentialRampToValueAtTime(amp * 0.55, s + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
      const o = off.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(freq * 0.985, s);
      o.frequency.exponentialRampToValueAtTime(freq, s + 0.035);
      o.connect(lp).connect(g).connect(dryBus);
      o.start(s); o.stop(s + dur + 0.06);
    });
  }

  // Whisper-soft jazz brush sweep & ride tick
  function playBrush(start, dur, freq, amp, q = 1.6, panPos = -0.22) {
    scheduleWrapped(start, dur + 0.1, t => {
      if (t < 0 || t > loopDur) return;
      const src = off.createBufferSource(); src.buffer = brushBuf;
      const fl = off.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = freq; fl.Q.value = q;
      const g = off.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const p = off.createStereoPanner(); p.pan.value = panPos;
      src.connect(fl).connect(g).connect(p).connect(dryBus);
      src.start(t); src.stop(t + dur + 0.04);
    });
  }

  // 8-bar Filipino afternoon café chord progression (Fmaj9 -> D7b9 -> Gm9 -> C13 -> Am7 -> D9sus4 -> Gm9 -> C9sus4/C7)
  const PROG = [
    { root: 41, bassWalk: [41, 45, 48, 46], chord: [60, 64, 67, 69], melody: [[0, 76, 1.8], [2.66, 74, 1.1]] },
    { root: 38, bassWalk: [38, 42, 45, 43], chord: [60, 63, 66, 69], melody: [[0.66, 72, 1.5], [3.0, 69, 0.9]] },
    { root: 43, bassWalk: [43, 46, 50, 48], chord: [62, 65, 69, 72], melody: [[0, 74, 1.9], [2.66, 72, 1.1]] },
    { root: 36, bassWalk: [36, 40, 43, 40], chord: [58, 62, 64, 69], melody: [[0.5, 72, 1.4], [2.66, 70, 1.2]] },
    { root: 45, bassWalk: [45, 48, 52, 50], chord: [64, 67, 71, 72], melody: [[0, 76, 1.7], [2.66, 74, 1.1]] },
    { root: 38, bassWalk: [38, 45, 43, 42], chord: [60, 62, 67, 69], melody: [[0.66, 72, 1.4], [2.5, 74, 1.3]] },
    { root: 43, bassWalk: [43, 50, 46, 48], chord: [62, 65, 69, 70], melody: [[0, 74, 1.8], [2.66, 70, 1.1]] },
    { root: 36, bassWalk: [36, 43, 41, 40], chord: [58, 62, 64, 67], melody: [[0.5, 69, 1.6], [2.66, 72, 1.2]] },
  ];

  PROG.forEach((bar, bi) => {
    const barStart = bi * 4 * beat;
    // Piano warm rootless chord comping with gentle swing push on beat 2.66
    bar.chord.forEach((n, idx) => {
      playPiano(n, barStart + idx * 0.025, beat * 2.45, 0.048, -0.18 + idx * 0.08);
      playPiano(n, barStart + 2.66 * beat + idx * 0.02, beat * 1.25, 0.032, -0.14 + idx * 0.08);
    });
    // Acoustic nylon guitar delicate arpeggio / melody voice
    bar.melody.forEach(([bOff, note, d]) => {
      playGuitar(note, barStart + bOff * beat, d * beat, 0.044, 0.25);
    });
    // Walking upright bass on 1, 2, 3, 4 (subtle swing ghost on beat 3.66)
    bar.bassWalk.forEach((bNote, qi) => {
      const bTime = barStart + qi * beat + (qi % 2 ? 0.02 : 0);
      playBass(bNote, bTime, beat * 0.92, qi === 0 ? 0.14 : 0.105);
    });
    // Brushed percussion swing pattern: soft ride tick + gentle brush on 2 and 4
    for (let q = 0; q < 4; q++) {
      const qt = barStart + q * beat;
      playBrush(qt, 0.08, 4200, 0.015, 2.2, -0.24);
      if (q === 1 || q === 3) {
        playBrush(qt + 0.01, 0.22, 1850, 0.022, 1.2, -0.18);
        playBrush(qt + 0.66 * beat, 0.07, 4400, 0.011, 2.5, -0.24);
      }
    }
  });

  return off.startRendering();
}

async function ensureMusic() {
  if (!ok()) return;
  if (musicSrc) {
    syncRoomTone();
    return;
  }
  if (!musicBuffer && !buildingMusic) {
    buildingMusic = (async () => {
      try {
        if (FILES.music) {
          const buf = await ac.decodeAudioData(await (await fetch(FILES.music)).arrayBuffer());
          musicBuffer = buf;
        } else {
          musicBuffer = await buildCafeJazzLoop(ac?.sampleRate || 44100);
        }
      } catch (_) {
        musicBuffer = null;
      } finally {
        buildingMusic = null;
      }
    })();
  }
  if (buildingMusic) await buildingMusic;
  if (!ok() || !musicBuffer || musicSrc) return;

  musicSrc = ac.createBufferSource();
  musicSrc.buffer = musicBuffer;
  musicSrc.loop = true;
  musicSrc.connect(musicFilter);
  musicSrc.start();
  syncRoomTone();
}

function syncRoomTone() {
  if (!ac || !musicBus || !musicFilter) return;
  const now = ac.currentTime;
  const toneCfg = ROOM_TONE[currentRoom] || ROOM_TONE.entrance;
  const targetGain = state.settings.sound ? toneCfg.gain : 0;
  musicFilter.frequency.cancelScheduledValues(now);
  musicFilter.frequency.setValueAtTime(Math.max(400, musicFilter.frequency.value), now);
  musicFilter.frequency.exponentialRampToValueAtTime(toneCfg.freq, now + 1.1);
  musicBus.gain.cancelScheduledValues(now);
  musicBus.gain.setValueAtTime(musicBus.gain.value, now);
  musicBus.gain.linearRampToValueAtTime(targetGain, now + 1.1);
}

function stopMusic() {
  if (!ac || !musicBus) return;
  const now = ac.currentTime;
  musicBus.gain.cancelScheduledValues(now);
  musicBus.gain.setValueAtTime(musicBus.gain.value, now);
  musicBus.gain.linearRampToValueAtTime(0, now + 0.45);
}

// Called by rooms or router: smoothly adapts room ambience tone WITHOUT restarting music
export function ambience(kind) {
  if (kind) currentRoom = kind;
  if (!state.settings.sound) return;
  if (!gestured) return;
  ensureMusic();
}

export function setSound(on) {
  state.settings.sound = on;
  save();
  if (!on) {
    pour(false);
    stopMusic();
  } else if (gestured) {
    ensureMusic();
  }
}

export function setVolume(v) {
  state.settings.volume = v;
  save();
  if (master) master.gain.value = v;
}

export const unlock = () => {
  gestured = true;
  const c = ctx();
  if (c && state.settings.sound) ensureMusic();
  return c;
};
