// Vorlage für den Service Worker. Der Build setzt Dateiliste und Version ein (scripts/vite-inhalt.ts).
const DATEIEN = __DATEIEN__;
const PRAEFIX = `patisserie-lernapp:${self.registration.scope}:`;
const LAGER = PRAEFIX + '__VERSION__';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(LAGER)
    .then((lager) => lager.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen.filter((n) => n.startsWith(PRAEFIX) && n !== LAGER).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(LAGER).then(async (lager) => {
    const treffer = await lager.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true });
    return treffer ?? fetch(request);
  }));
});
