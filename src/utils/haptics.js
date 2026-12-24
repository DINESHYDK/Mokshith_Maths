/**
 * Vibration (FX-03). Android only: iPhones have no way to do this from a web page.
 * Numbers are milliseconds: on, off, on... Each new buzz replaces the one before it.
 * The game sounds in sound.js start these, so a moment is always felt and heard together.
 */
const PATTERNS = {
  tap: 12,
  dial: 15,
  right: [20, 45, 30],
  six: [25, 40, 25, 40, 60],
  win: [30, 50, 30, 50, 30, 50, 90],
  oops: 45, // one soft nudge, never a buzzer
  sparkle: [18, 50, 18, 50, 30],
  giggle: [12, 90, 12, 90, 12],
  // The celebration, in step with the recordings
  bat: [0, 65, 60],
  star: 35,
  growing: [12, 180, 15, 160, 18, 140, 22, 120, 26, 100, 30, 147, 120], // hits at 0.97 s
  grown: [18, 982, 140], // hits at 1 s
  step: 28,
  land: 80,
  unlock: [45, 135, 15, 305, 50],
  // The gift
  giftLand: 90,
  giftTap: 35,
  giftOpen: [0, 400, 60, 290, 15, 175, 15, 175, 18, 172, 18, 172, 22, 168, 22, 168, 26, 164, 26, 164, 30, 160, 30, 360, 180],
};

let on = false;

export const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

export function setHaptics(enabled) {
  if (on && !enabled && canVibrate()) navigator.vibrate(0);
  on = enabled;
}

export function buzz(name) {
  if (on && canVibrate()) navigator.vibrate(PATTERNS[name]);
}

/** A small tick for every button. The number pad makes its own, on touch, so it is left out. */
export function buzzButtons() {
  const onClick = (event) => {
    if (event.target.closest?.('button:not(:disabled)') && !event.target.closest('.numpad')) buzz('tap');
  };
  document.addEventListener('click', onClick, true); // first, so a right answer's own buzz can replace it
  return () => document.removeEventListener('click', onClick, true);
}
