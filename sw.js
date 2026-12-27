// PlannerPro: работа без интернета. Сначала всегда сеть (обновления приходят сразу), кэш — только если сети нет.
const CACHE = 'pp-app-v1';
const LIBS = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const own = url.origin === location.origin && !url.pathname.startsWith('/__/');
  if (!own && !LIBS.includes(url.hostname)) return;          // данные, новости и Firebase не кэшируются
  const net = fetch(req, req.mode === 'navigate' ? { cache: 'no-cache' } : undefined).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
    return res;
  });
  e.respondWith(net.catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(r => r || Response.error())));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')));
});
