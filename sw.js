/* Canopy Tree Studio — service worker
   Bump CACHE_VERSION on every release so returning users get the new build. */
const CACHE_VERSION = 'canopy-v1.2.1-b';
const SHELL = './';

// Only these are fetched up front; everything else is cached the first time it loads,
// so the worker keeps working however the repo's files are arranged.
const PRECACHE = [
  SHELL,
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // allSettled: a missing optional file must not abort the install
    await Promise.allSettled(PRECACHE.map(url => cache.add(new Request(url, { cache: 'reload' }))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // let CDN/font requests go to the network
  if (url.search) return;                            // never cache query-string responses
  if (url.pathname.includes('/beta/')) return;       // the beta is separate: never cache it or let it replace the app

  // Navigations: network first, fall back to the cached shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const preload = await event.preloadResponse;
        const res = preload || await fetch(req);
        const cache = await caches.open(CACHE_VERSION);
        cache.put(SHELL, res.clone());
        return res;
      } catch {
        const cache = await caches.open(CACHE_VERSION);
        return (await cache.match(req)) || (await cache.match(SHELL)) ||
               new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      }
    })());
    return;
  }

  // Assets: serve from cache immediately, refresh in the background.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const hit = await cache.match(req);
    const network = fetch(req).then(res => {
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    return hit || (await network) ||
           new Response('', { status: 504, statusText: 'Offline and not cached' });
  })());
});
