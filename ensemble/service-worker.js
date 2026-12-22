/* Hors ligne : tout est gardé en mémoire dès la première ouverture. Changer VERSION à chaque mise à jour.
   cache: 'reload' : on prend les fichiers sur le serveur, jamais une ancienne copie du navigateur. */
const VERSION = 'ensemble-4.33.1';
const FILES = ['./', 'index.html', 'confidentialite.html', 'privacy.html', 'conditions.html', 'terms.html', 'cloud-config.js', 'manifest.webmanifest', 'fonts/Atkinson-400.woff2', 'fonts/Atkinson-700.woff2', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('ensemble-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
