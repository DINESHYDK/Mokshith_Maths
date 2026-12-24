/**
 * Game sounds. They are made in code, except four recordings (see RECORDINGS).
 * Each play function also starts that moment's vibration, even with the sound off. It has its own switch, see haptics.js.
 */

import batUrl from '../assets/sounds/bat.wav';
import growUrl from '../assets/sounds/grow.mp3';
import grownUrl from '../assets/sounds/grown.mp3';
import walkUrl from '../assets/sounds/walk.mp3';
import { buzz } from './haptics.js';

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx({ latencyHint: 'interactive' });
    // A phone puts silent sound hardware to sleep, and waking it delays the next tap. This hum is far too quiet to hear.
    const hum = audioCtx.createConstantSource();
    hum.offset.value = 0.00002;
    hum.connect(audioCtx.destination);
    hum.start();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) audioCtx.suspend().catch(() => {});
      else audioCtx.resume().catch(() => {});
    });
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/** Gets the sound ready before it is needed. */
export const wakeSound = () => void getContext();

/** How late this phone plays a sound, in ms. Bluetooth earphones add a lot. 0 means not known yet. */
export const soundDelay = () => Math.round(((audioCtx?.baseLatency ?? 0) + (audioCtx?.outputLatency ?? 0)) * 1000);

function playTone({ freq, type = 'sine', duration = 0.08, gain = 0.08, delay = 0, slideTo }) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }

  vol.gain.setValueAtTime(0, now);
  vol.gain.linearRampToValueAtTime(gain, now + 0.003); // quick, so a tap is heard at once
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playKeyPop(enabled) {
  buzz('tap');
  if (!enabled) return;
  playTone({ freq: 280, slideTo: 420, type: 'triangle', duration: 0.045, gain: 0.06 });
}

export function playCorrectChime(enabled, isFast = false) {
  buzz(isFast ? 'six' : 'right');
  if (!enabled) return;
  playTone({ freq: isFast ? 587 : 523, type: 'triangle', duration: 0.09, gain: 0.09, delay: 0 });
  playTone({ freq: isFast ? 880 : 659, type: 'triangle', duration: 0.14, gain: 0.09, delay: 0.065 });
}

export function playNemesisFanfare(enabled) {
  buzz('win');
  if (!enabled) return;
  playTone({ freq: 523, type: 'triangle', duration: 0.1, gain: 0.09, delay: 0 });
  playTone({ freq: 659, type: 'triangle', duration: 0.1, gain: 0.09, delay: 0.08 });
  playTone({ freq: 784, type: 'triangle', duration: 0.1, gain: 0.09, delay: 0.16 });
  playTone({ freq: 1046, type: 'triangle', duration: 0.22, gain: 0.1, delay: 0.24 });
}

export function playGentleOops(enabled) {
  buzz('oops');
  if (!enabled) return;
  // Soft warm descending nudge — never a harsh buzzer!
  playTone({ freq: 240, slideTo: 185, type: 'sine', duration: 0.13, gain: 0.07 });
}

/** A short breath of filtered noise, for hits and swishes. */
function playNoise({ from, to = from, q = 1, duration = 0.1, gain = 0.1, delay = 0 }) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, now);
  filter.frequency.exponentialRampToValueAtTime(to, now + duration);
  const vol = ctx.createGain();
  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(filter).connect(vol).connect(ctx.destination);
  source.start(now);
}

/*
 * World finished (FX-27). Four real recordings, chosen by the user:
 *   bat    a short swing, then the crack 65 ms in. Also in the welcome warm-up
 *   grow   a sweep that rises and hits at 0.97 s
 *   grown  a climbing tune that hits at 1.0 s
 *   walk   one quiet rustle of grass from 0.12 s, strongest at 0.24 s
 * WorldFinished.css is timed to these hits.
 */
const RECORDINGS = { bat: batUrl, grow: growUrl, grown: grownUrl, walk: walkUrl };
const loaded = {};

/** Call this early, so the recordings are ready when their moment comes. */
export function loadRecordings() {
  const ctx = getContext();
  if (!ctx) return;
  for (const [name, url] of Object.entries(RECORDINGS)) {
    loaded[name] ??= fetch(url)
      .then((file) => file.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((sound) => { loaded[name] = sound; })
      .catch(() => { delete loaded[name]; }); // the made-up sound plays instead
  }
}

/** Plays a recording. False means it is not ready. */
function playRecording(name, gain, { rate = 1, from = 0, fade = 0 } = {}) {
  const ctx = getContext();
  if (!ctx || !(loaded[name] instanceof AudioBuffer)) return false;
  const source = ctx.createBufferSource();
  const vol = ctx.createGain();
  source.buffer = loaded[name];
  source.playbackRate.value = rate;
  vol.gain.setValueAtTime(gain, ctx.currentTime);
  if (fade) vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + fade);
  source.connect(vol).connect(ctx.destination);
  source.start(0, from);
  return true;
}

export function playBatHit(enabled) {
  buzz('bat');
  if (!enabled || playRecording('bat', 0.8)) return;
  playNoise({ from: 1900, to: 500, q: 1.2, duration: 0.07, gain: 0.35, delay: 0.065 });
  playTone({ freq: 330, slideTo: 150, type: 'triangle', duration: 0.09, gain: 0.16, delay: 0.065 });
}

/** Her feet landing on the way to the next world. The grass recording has no clear hit, so a soft thump marks it. */
export function playStep(enabled, index, big = false) {
  buzz(big ? 'land' : 'step');
  if (!enabled) return;
  playTone({ freq: (big ? 150 : 175) - (index % 2) * 18, slideTo: 60, duration: big ? 0.2 : 0.09, gain: big ? 0.26 : 0.13 });
  if (playRecording('walk', big ? 7 : 5, { rate: [1, 0.92, 1.06, 0.95, 1.02][index % 5], from: 0.17, fade: big ? 0.36 : 0.24 })) return;
  playNoise({ from: index % 2 ? 900 : 1100, to: 500, q: 0.8, duration: 0.12, gain: 0.12 });
}

export function playStarLand(enabled, index) {
  buzz('star');
  if (!enabled) return;
  const freq = [659, 784, 1047][index];
  playTone({ freq, type: 'triangle', duration: 0.22, gain: 0.1 });
  playTone({ freq: freq * 2, duration: 0.3, gain: 0.04, delay: 0.03 });
}

/** While she charges up and glows. */
export function playGrowing(enabled) {
  buzz('growing');
  if (!enabled || playRecording('grow', 0.9)) return;
  [262, 294, 330, 392, 440, 523, 587, 659, 784].forEach((freq, i) => {
    playTone({ freq, duration: 0.34, gain: 0.03 + i * 0.006, delay: i * 0.27 });
  });
}

/** While the new Gully hops, then jumps. */
export function playGrown(enabled) {
  if (enabled && !playRecording('grown', 0.9)) playSparkle(enabled);
  buzz('grown');
}

export function playSparkle(enabled) {
  buzz('sparkle');
  if (!enabled) return;
  [523, 659, 784, 1047].forEach((freq, i) => playTone({ freq, type: 'triangle', duration: 0.7, gain: 0.07, delay: i * 0.03 }));
  [1319, 1568, 2093].forEach((freq, i) => playTone({ freq, duration: 0.25, gain: 0.04, delay: 0.25 + i * 0.09 }));
}

/* The real gift (FX-29) */
export function playGiftLand(enabled) {
  buzz('giftLand');
  if (!enabled) return;
  playTone({ freq: 130, slideTo: 55, duration: 0.22, gain: 0.22 });
  playNoise({ from: 420, to: 160, duration: 0.14, gain: 0.2 });
}

/** Each tap climbs, so the third one feels close. */
export function playGiftTap(enabled, index) {
  buzz('giftTap');
  if (!enabled) return;
  playNoise({ from: 900 + index * 500, q: 2, duration: 0.09, gain: 0.14 });
  [392, 523, 659].slice(0, index + 1).forEach((freq, i) => playTone({ freq, type: 'triangle', duration: 0.16, gain: 0.08, delay: i * 0.07 }));
}

/** Lid pops, the chocolate spins up, a big chord as it arrives, then sparkles. Timed to Gift.css. */
export function playGiftOpen(enabled) {
  buzz('giftOpen');
  if (!enabled) return;
  playTone({ freq: 180, slideTo: 720, type: 'triangle', duration: 0.16, gain: 0.16, delay: 0.4 });
  playNoise({ from: 500, to: 5200, q: 0.8, duration: 0.8, gain: 0.1, delay: 0.42 });
  [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319].forEach((freq, i) => playTone({ freq, duration: 0.3, gain: 0.05, delay: 0.75 + i * 0.19 }));
  [131, 262, 523, 659, 784, 1047].forEach((freq) => playTone({ freq, type: 'triangle', duration: 1.8, gain: 0.06, delay: 2.85 }));
  [1568, 2093, 1760, 2637, 2093, 3136].forEach((freq, i) => playTone({ freq, duration: 0.35, gain: 0.03, delay: 3.1 + i * 0.13 }));
}

/* Welcome screens (FX-28) */

/** Gully bounces. Each tap that wakes her is a little higher, so he hears that it is working. */
export function playBoing(enabled, index = 3) {
  if (!enabled) return;
  const freq = 170 * 2 ** ((index * 2) / 12);
  playTone({ freq: freq * 1.7, slideTo: freq, type: 'triangle', duration: 0.08, gain: 0.13 });
  playTone({ freq, slideTo: freq * 1.5, duration: 0.16, gain: 0.1, delay: 0.075 });
}

/** A sleepy "mmm" that rises, then sinks back. */
export function playYawn(enabled) {
  if (!enabled) return;
  playTone({ freq: 220, slideTo: 330, duration: 0.32, gain: 0.07, delay: 0.14 });
  playTone({ freq: 330, slideTo: 175, duration: 0.5, gain: 0.07, delay: 0.42 });
}

/** Hee hee hee! */
export function playGiggle(enabled) {
  buzz('giggle');
  if (!enabled) return;
  [880, 988, 880, 1047, 932].forEach((freq, i) => playTone({ freq, slideTo: freq * 1.18, type: 'triangle', duration: 0.075, gain: 0.07, delay: 0.14 + i * 0.105 }));
}

/** She lights up the lane: a warm chord swells for as long as the light spreads, with birdsong on top. */
export function playSunrise(enabled) {
  if (!enabled) return;
  [131, 196, 262, 330, 392].forEach((freq, i) => playTone({ freq, type: 'triangle', duration: 1.9 - i * 0.17, gain: 0.05, delay: i * 0.17 }));
  [523, 659, 784, 1047, 1319].forEach((freq, i) => playTone({ freq, duration: 0.4, gain: 0.045, delay: 0.5 + i * 0.13 }));
  [0, 0.16, 0.42].forEach((late) => playTone({ freq: 2350, slideTo: 3100, duration: 0.08, gain: 0.025, delay: 1.3 + late }));
}

/** The panel glides to the next page. */
export function playSwish(enabled) {
  if (enabled) playNoise({ from: 500, to: 2600, q: 0.9, duration: 0.24, gain: 0.07 });
}

/** The big stadium in her dream. */
export function playDream(enabled) {
  if (!enabled) return;
  [392, 494, 587, 740, 988, 1175].forEach((freq, i) => playTone({ freq, duration: 0.9, gain: 0.035, delay: 0.2 + i * 0.1 }));
}

/** One click of the dial. Bigger numbers sound higher. */
export function playDial(enabled, index = 0) {
  buzz('dial');
  if (!enabled) return;
  playNoise({ from: 2600, q: 5, duration: 0.025, gain: 0.12 });
  playTone({ freq: 392 * 2 ** (index / 12), type: 'triangle', duration: 0.07, gain: 0.07 });
}

export function playUnlock(enabled) {
  buzz('unlock');
  if (!enabled) return;
  [0, 0.18].forEach((delay) => playNoise({ from: 2400, q: 4, duration: 0.04, gain: 0.16, delay }));
  playTone({ freq: 392, type: 'triangle', duration: 0.14, gain: 0.09, delay: 0.5 });
  playTone({ freq: 784, type: 'triangle', duration: 0.4, gain: 0.09, delay: 0.6 });
}
