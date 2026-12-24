/**
 * Vibration (FX-03). Android only: iPhones have no way to do this from a web page.
 * Numbers are milliseconds: on, off, on... Each new buzz replaces the one before it.
 * The game sounds in sound.js start these, so a moment is always felt and heard together.
 */
const PATTERNS = {
  // A phone's motor needs about 25 ms to be felt at all, and a page can only make a buzz longer, not stronger.
  tap: 30,
  dial: 30,
  right: [50, 50, 80],
  six: [50, 45, 50, 45, 140],
  win: [60, 50, 60, 50, 60, 50, 180],
  oops: 100, // one soft nudge, never a buzzer
  sparkle: [35, 50, 35, 50, 70],
  giggle: [30, 75, 30, 75, 30],
  // The celebration, in step with the recordings
  bat: [0, 65, 110],
  star: 70,
  growing: [28, 164, 32, 143, 36, 122, 42, 104, 48, 78, 54, 119, 220], // hits at 0.97 s
  grown: [40, 960, 240], // hits at 1 s
  step: 50,
  land: 130,
  unlock: [60, 120, 40, 280, 110],
  // The gift
  giftLand: 160,
  giftTap: 70,
  giftOpen: [0, 400, 100, 250, 30, 160, 33, 157, 36, 154, 39, 151, 42, 148, 45, 145, 48, 142, 51, 139, 54, 136, 57, 333, 320],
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
