// Service worker: what makes the app installable and able to open offline.
//
// Strategy
//   - Page loads (navigations): network first, so you always get the newest
//     version when online; fall back to the cached page when offline.
//   - Everything else from our own origin (JS, CSS, icons): serve from cache
//     immediately, refresh the cache in the background ("stale-while-revalidate").
//   - Requests to other origins (Supabase) are never touched: data sync is the
//     app's job, not the cache's.
//
// Bump CACHE when this file's logic changes, so old caches are cleared.
const CACHE = 'exe-v1';
const scoped = (path) => new URL(path, self.registration.scope).href;
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map(scoped))));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(scoped('./index.html'), copy));
          return res;
        })
        .catch(async () => (await caches.match(scoped('./index.html'))) || Response.error()),
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      const fresh = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => hit || Response.error());
      return hit || fresh;
    }),
  );
});
