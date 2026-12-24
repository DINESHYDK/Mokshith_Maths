import { useCallback, useEffect, useRef, useState } from 'react';

/** Where the app opens. `view` is null on a tab, or the screen on top of it. `world` is null for the newest open world. */
export const HOME = { tab: 'map', world: null, view: null, depth: 0, base: 0 };

/** Screens that are safe to reopen with the browser's Forward button. Rounds are not. */
const REOPENS = ['signin', 'worlds', 'onboarding', 'wall', 'my-match', 'match-rules', 'match-level', 'scoreboard'];
/** Leaving these by accident would lose work, so they may stop the Back button. */
const ROUNDS = ['level', 'placement', 'match', 'account', 'signin'];

const clean = (state) => {
  if (!state || typeof state.depth !== 'number') return HOME;
  return state.view && !REOPENS.includes(state.view) ? { ...state, view: null } : state;
};

/**
 * Tabs and screens, kept in step with the phone's Back button.
 * A round can stop Back by calling preventDefault() on the window's `app-back` event.
 */
export function useNav() {
  const [nav, setNav] = useState(HOME);
  const ref = useRef(HOME);
  const leaving = useRef(false); // a second tap must not go back twice

  const show = useCallback((next) => {
    ref.current = next;
    setNav(next);
  }, []);

  useEffect(() => {
    window.history.replaceState(HOME, '');
    const onPop = (e) => {
      const asked = leaving.current;
      leaving.current = false;
      const now = ref.current;
      if (!asked && ROUNDS.includes(now.view)) {
        const event = new Event('app-back', { cancelable: true });
        window.dispatchEvent(event);
        if (event.defaultPrevented) {
          window.history.pushState(now, '');
          return;
        }
      }
      show(clean(e.state));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [show]);

  const open = useCallback((change) => {
    const now = ref.current;
    // `base` remembers how deep the tab under the open screens is, for toBase.
    const next = { ...now, ...change, depth: now.depth + 1, base: now.view ? now.base : now.depth };
    window.history.pushState(next, '');
    show(next);
  }, [show]);

  const replace = useCallback((change) => {
    const next = { ...ref.current, ...change };
    window.history.replaceState(next, '');
    show(next);
  }, [show]);

  const goBack = useCallback((steps) => {
    if (leaving.current) return;
    if (!steps) {
      replace(HOME);
      return;
    }
    leaving.current = true;
    window.history.go(-steps);
  }, [replace]);

  const back = useCallback(() => goBack(Math.min(1, ref.current.depth)), [goBack]);
  const home = useCallback(() => goBack(ref.current.depth), [goBack]);

  /** Closes every open screen and shows the tab under them. */
  const toBase = useCallback(() => goBack(ref.current.depth - (ref.current.base ?? 0)), [goBack]);

  /** The map is always the first page, so Back from another tab returns to it. */
  const toTab = useCallback((tab) => {
    const now = ref.current;
    if (tab === now.tab && now.world === null) return;
    if (tab === 'map') home();
    else if (now.depth) replace({ tab, world: null });
    else open({ tab });
  }, [home, open, replace]);

  return { nav, open, replace, back, home, toBase, toTab };
}
