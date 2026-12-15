const CACHE = 'mealplanner-v2';
const SHELL = ['/', '/index.html', '/style.css', '/app.js', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first for the app shell: always prefer the live version when
// online (this app changes often), falling back to the cache only when
// the network is unreachable. A cache-first strategy here silently served
// a stale app.js/style.css/index.html indefinitely, since nothing ever
// forced a refetch once a copy was cached.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Don't cache API calls or cross-origin requests (fonts, etc).
  if (url.pathname.startsWith('/api/')) return;
  if (!url.origin.includes(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
