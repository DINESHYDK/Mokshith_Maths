/**
 * Zero-asset Web Audio API arcade sound synthesizer.
 * Muted by default per design.md Section 7 (Optional Sound Effects).
 */

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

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

  vol.gain.setValueAtTime(0.0001, now);
  vol.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playKeyPop(enabled) {
  if (!enabled) return;
  playTone({ freq: 280, slideTo: 420, type: 'triangle', duration: 0.045, gain: 0.06 });
}

export function playCorrectChime(enabled, isFast = false) {
  if (!enabled) return;
  playTone({ freq: isFast ? 587 : 523, type: 'triangle', duration: 0.09, gain: 0.09, delay: 0 });
  playTone({ freq: isFast ? 880 : 659, type: 'triangle', duration: 0.14, gain: 0.09, delay: 0.065 });
}

export function playNemesisFanfare(enabled) {
  if (!enabled) return;
  playTone({ freq: 523, type: 'triangle', duration: 0.1, gain: 0.09, delay: 0 });
  playTone({ freq: 659, type: 'triangle', duration: 0.1, gain: 0.09, delay: 0.08 });
  playTone({ freq: 784, type: 'triangle', duration: 0.1, gain: 0.09, delay: 0.16 });
  playTone({ freq: 1046, type: 'triangle', duration: 0.22, gain: 0.1, delay: 0.24 });
}

export function playGentleOops(enabled) {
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

/* World finished (FX-27). The bat hit is a stand-in until there is a real recording. */
export function playBatHit(enabled) {
  if (!enabled) return;
  playNoise({ from: 1900, to: 500, q: 1.2, duration: 0.07, gain: 0.35 });
  playTone({ freq: 330, slideTo: 150, type: 'triangle', duration: 0.09, gain: 0.16 });
  playNoise({ from: 500, to: 2600, q: 2, duration: 0.5, gain: 0.05, delay: 0.06 });
}

export function playStarLand(enabled, index) {
  if (!enabled) return;
  const freq = [659, 784, 1047][index];
  playTone({ freq, type: 'triangle', duration: 0.22, gain: 0.1 });
  playTone({ freq: freq * 2, duration: 0.3, gain: 0.04, delay: 0.03 });
}

/** Notes that climb while she glows. */
export function playGrowing(enabled) {
  if (!enabled) return;
  [262, 294, 330, 392, 440, 523, 587, 659, 784].forEach((freq, i) => {
    playTone({ freq, duration: 0.34, gain: 0.03 + i * 0.006, delay: i * 0.27 });
  });
}

export function playGrown(enabled) {
  if (!enabled) return;
  [523, 659, 784, 1047].forEach((freq, i) => playTone({ freq, type: 'triangle', duration: 0.7, gain: 0.07, delay: i * 0.03 }));
  [1319, 1568, 2093].forEach((freq, i) => playTone({ freq, duration: 0.25, gain: 0.04, delay: 0.25 + i * 0.09 }));
}

/* The real gift (FX-29) */
export function playGiftLand(enabled) {
  if (!enabled) return;
  playTone({ freq: 130, slideTo: 55, duration: 0.22, gain: 0.22 });
  playNoise({ from: 420, to: 160, duration: 0.14, gain: 0.2 });
}

/** Each tap climbs, so the third one feels close. */
export function playGiftTap(enabled, index) {
  if (!enabled) return;
  playNoise({ from: 900 + index * 500, q: 2, duration: 0.09, gain: 0.14 });
  [392, 523, 659].slice(0, index + 1).forEach((freq, i) => playTone({ freq, type: 'triangle', duration: 0.16, gain: 0.08, delay: i * 0.07 }));
}

/** Lid pops, the chocolate spins up, a big chord as it arrives, then sparkles. Timed to Gift.css. */
export function playGiftOpen(enabled) {
  if (!enabled) return;
  playTone({ freq: 180, slideTo: 720, type: 'triangle', duration: 0.16, gain: 0.16, delay: 0.4 });
  playNoise({ from: 500, to: 5200, q: 0.8, duration: 0.8, gain: 0.1, delay: 0.42 });
  [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319].forEach((freq, i) => playTone({ freq, duration: 0.3, gain: 0.05, delay: 0.75 + i * 0.19 }));
  [131, 262, 523, 659, 784, 1047].forEach((freq) => playTone({ freq, type: 'triangle', duration: 1.8, gain: 0.06, delay: 2.85 }));
  [1568, 2093, 1760, 2637, 2093, 3136].forEach((freq, i) => playTone({ freq, duration: 0.35, gain: 0.03, delay: 3.1 + i * 0.13 }));
}

export function playUnlock(enabled) {
  if (!enabled) return;
  [0, 0.18].forEach((delay) => playNoise({ from: 2400, q: 4, duration: 0.04, gain: 0.16, delay }));
  playTone({ freq: 392, type: 'triangle', duration: 0.14, gain: 0.09, delay: 0.5 });
  playTone({ freq: 784, type: 'triangle', duration: 0.4, gain: 0.09, delay: 0.6 });
}
