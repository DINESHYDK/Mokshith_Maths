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
