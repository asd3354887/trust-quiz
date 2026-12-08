/* quiz PWA: network-first; never cache HTML shell */
const CACHE = 'quiz-shell-trustquiz_v1-1796736785';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const isShell = e.request.mode === 'navigate' || /\.(html?)$/i.test(u.pathname) || /\/$/.test(u.pathname);
  if (isShell) {
    e.respondWith(fetch(e.request, {cache: 'no-store'}).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && u.origin === location.origin && /\.(png|js|json)$/i.test(u.pathname)) {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request)));
});
