// Fatture Agenti - funzionamento senza internet. (c) 2026 Vincenzo Muià
const CACHE = 'fatture-agenti-v0.10.0';
const FILE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png', './logo-gecom.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // cache:'no-cache' = chiedo sempre al server se c'è una versione nuova (niente copie vecchie della memoria del browser)
  e.respondWith(fetch(new Request(e.request, {cache: 'no-cache'})).then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request)));
});
