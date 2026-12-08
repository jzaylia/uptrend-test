// Offline support for the web version (the iPhone and Android apps carry their files inside the app
// and do not use this). Saves the app's own files on first visit, then serves them from the cache,
// checking for updates in the background. It never stores or sends anyone's entries.
const CACHE = 'uptrend-v1';
const FILES = [
  './', './index.html', './manifest.webmanifest', './privacy.html', './terms.html', './support.html',
  './css/fonts.css', './css/tokens.css', './css/legal.css',
  './assets/mark.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => cached);
    return cached || fresh;
  }));
});
