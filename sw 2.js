// Saves the app on the phone, then quietly fetches any newer version for next time.
const CACHE = 'cut-lift';
const FILES = ['./', 'index.html', 'icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => c.add('https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js').catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'GET' && ['raw.githubusercontent.com', 'cdn.jsdelivr.net'].includes(url.hostname)) {
    e.respondWith(caches.match(e.request.url).then(hit => hit || fetch(e.request.url, { mode: 'cors' }).then(async res => {
      if (res.ok) await (await caches.open(CACHE)).put(e.request.url, res.clone());
      return res;
    })));
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fresh));
});
