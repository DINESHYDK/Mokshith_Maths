/*
 * Offline support. The build (vite.config.js) fills in VERSION and FILES and writes this to dist/sw.js.
 * A new version waits until the app is fully closed, so a round is never cut off by an update.
 */
const VERSION = '__VERSION__';
const FILES = __FILES__;
const PREFIX = 'mathspark-app-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  // The server and the Coach dashboard always come from the internet, and are never kept here.
  if (request.method !== 'GET' || origin !== self.location.origin || /^\/(api\/|coach($|[./]))/.test(pathname)) return;
  event.respondWith(
    caches.open(CACHE)
      .then((cache) => cache.match(request.mode === 'navigate' ? '/' : request, { ignoreVary: true, ignoreSearch: true }))
      .then((saved) => saved ?? fetch(request))
  );
});
