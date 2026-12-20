// Würfeltaverne als App: Dieser kleine Helfer läuft im Hintergrund.
// Er holt die Seite immer frisch vom Server – so hat jeder nach einem Update sofort die neueste Version.
// Nur wenn gar kein Internet da ist, zeigt er die zuletzt geladene Seite (spielen geht dann aber nicht).
const CACHE = 'wuerfeltaverne-1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // Schriften, Online-Dienst usw. nicht anfassen
  const key = url.origin + url.pathname; // ?v=… (frisch laden) zählt als dieselbe Seite
  e.respondWith((async () => {
    try {
      const res = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })); // beim Server nachfragen, ob es Neues gibt
      if (res.ok) { const c = await caches.open(CACHE); await c.put(key, res.clone()); }
      return res;
    } catch (err) {
      const hit = await caches.match(key);
      if (hit) return hit;
      throw err;
    }
  })());
});
