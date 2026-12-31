const CACHE = 'ironforge-v1';
const SHELL = ['/', '/index.html', '/style.css', '/fitness.css', '/shared.js', '/fitness.js', '/meals.js', '/app.js', '/manifest.json'];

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
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone(); // before the page starts reading the body
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      }
      return res;
    }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' ? caches.match('/') : Response.error()))
  );
});

self.addEventListener('push', e => {
  let data = {};
  try { data = e.data.json(); } catch { /* ignore malformed payload */ }
  e.waitUntil(self.registration.showNotification(data.title || 'Iron Forge', {
    body: data.body || '',
    data: { url: data.url || '/' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = e.notification.data?.url || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(list => {
      for (const c of list) if ('focus' in c) return c.focus();
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
