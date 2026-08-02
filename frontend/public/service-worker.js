// Minimal service worker: just enough for browsers' PWA installability
// criteria (a controlling service worker with a fetch handler). No offline
// caching strategy — every request just passes through to the network.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
