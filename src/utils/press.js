import { buzz } from './haptics.js';
import { playKeyPop, wakeSound } from './sound.js';

/**
 * Every button pops and ticks the moment a finger touches it, not when the finger lifts.
 * On a page that scrolls it waits for the tap, or each swipe would pop.
 */
const QUIET = '.numpad__key:not(.numpad__key--back, .numpad__key--check)'; // digits pop when the round accepts them
const OWN_SOUND = '.wel-gully, .wl-loader, .gf-box, .gd__nudge';

let lastPop = -1000;

function scrolls(el) {
  for (let box = el.parentElement; box; box = box.parentElement) {
    const { overflowY, overflowX } = getComputedStyle(box);
    if (/auto|scroll/.test(overflowY) && box.scrollHeight > box.clientHeight + 1) return true;
    if (/auto|scroll/.test(overflowX) && box.scrollWidth > box.clientWidth + 1) return true;
  }
  return document.documentElement.scrollHeight > window.innerHeight + 1;
}

/** `isSoundOn` is asked at each press. Returns a function that stops listening. */
export function listenForPresses(isSoundOn) {
  let pressed = null;
  const respond = (button) => {
    if (button.matches(OWN_SOUND)) buzz('tap');
    else playKeyPop(isSoundOn());
    lastPop = performance.now();
  };
  const buttonOf = (event) => {
    const button = event.target.closest?.('button');
    return button && !button.disabled && !button.matches(QUIET) ? button : null;
  };
  const onDown = (event) => {
    pressed = null;
    if (isSoundOn()) wakeSound();
    const button = event.button ? null : buttonOf(event);
    if (!button || scrolls(button)) return;
    pressed = button;
    respond(button);
  };
  const onClick = (event) => {
    if (isSoundOn()) wakeSound(); // the first touch may not start sound until the finger lifts
    const button = buttonOf(event);
    if (button && button !== pressed) respond(button);
    pressed = null;
  };
  if (isSoundOn()) wakeSound(); // starting the sound engine is slow, so do it before the first tap
  // First in line, so the sound and buzz of a right answer can follow or replace these.
  document.addEventListener('pointerdown', onDown, true);
  document.addEventListener('click', onClick, true);
  return () => {
    document.removeEventListener('pointerdown', onDown, true);
    document.removeEventListener('click', onClick, true);
  };
}

/** For things to tap that may not be buttons. Quiet when a button has just popped. */
export function popOnce(soundEnabled) {
  if (performance.now() - lastPop > 600) playKeyPop(soundEnabled);
}
