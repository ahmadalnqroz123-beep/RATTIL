// Service worker: lets the app open and work without internet.
const SHELL = 'quran-shell-v8';   // the app files
const DATA = 'quran-data-v1';     // Quran text, tafsir and fonts (kept across updates)
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'adhkar.js', 'quran-search.json', 'terms.html', 'privacy.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== SHELL && k !== DATA).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = (c, req, res) => c.put(req, res).catch(() => {});

// app files: use the network when online (so edits show up), the cache when offline
async function networkFirst(req) {
  const c = await caches.open(SHELL);
  try { const r = await fetch(req); if (r.ok) save(c, req, r.clone()); return r; }
  catch {
    return (await c.match(req, { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? await c.match('index.html') : Response.error());
  }
}
// Quran text and tafsir never change: serve from the cache, fetch once if missing
async function cacheFirst(req) {
  const c = await caches.open(DATA);
  const hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.ok) save(c, req, r.clone()); return r;
}
// fonts: show the cached copy and refresh it in the background
async function staleWhileRevalidate(req) {
  const c = await caches.open(DATA);
  const hit = await c.match(req);
  const net = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') save(c, req, r.clone()); return r; }).catch(() => null);
  return hit || (await net) || Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (u.origin === self.location.origin) return e.respondWith(networkFirst(req));
  if (u.hostname === 'api.alquran.cloud' && !u.pathname.includes('/search/')) return e.respondWith(cacheFirst(req));
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return e.respondWith(staleWhileRevalidate(req));
});

// tapping an adhan notification brings the app to the front (or opens it)
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./index.html');
  }));
});
