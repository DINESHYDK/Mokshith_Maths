/**
 * Playtest mode, for developers only: `npm run dev`, then open /?playtest=1.
 * Every built level is open and progress is saved apart from the real player's.
 * In a production build `import.meta.env.DEV` is false, so this is always off. Demo accounts get the same tools from the server (docs/DEMO_ACCOUNTS.md).
 */
export const isPlaytest = (dev, search) => Boolean(dev) && new URLSearchParams(search).get('playtest') === '1';

export const PLAYTEST = import.meta.env.DEV && typeof window !== 'undefined' && isPlaytest(true, window.location.search);
