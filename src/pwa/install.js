import { useSyncExternalStore } from 'react';

/** Installing the game on the phone, and keeping it working offline. */

/** True when this window is the installed game, not a browser tab. */
export const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// iPads call themselves Macs, but Macs have no touch screen.
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

let promptEvent = null;
let installed = false;
const listeners = new Set();
const tell = () => listeners.forEach((fn) => fn());

export function startPwa() {
  installed = isInstalled();
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // our own button asks instead
    promptEvent = e;
    tell();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    installed = true;
    tell();
  });
  // Ask the phone not to clear his progress when it runs low on space.
  if (installed) navigator.storage?.persist?.().catch(() => {});
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) reg.update().catch(() => {});
      });
    } catch {
      // The game still works online without it.
    }
  });
}

/** 'done' is installed, 'ask' can show the phone's own install box, 'apple' and 'menu' need steps by hand. */
const getState = () => {
  if (installed) return 'done';
  if (promptEvent) return 'ask';
  if (isApple()) return 'apple';
  return navigator.maxTouchPoints > 0 ? 'menu' : 'none';
};
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useInstallState = () => useSyncExternalStore(subscribe, getState);

export async function askToInstall() {
  const event = promptEvent;
  promptEvent = null; // it works only once
  await event?.prompt();
  await event?.userChoice;
  tell();
}
