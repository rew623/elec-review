/* 뷰어를 인터넷 없이도 열리게. 저장해 둔 것을 바로 보여 주고, 새 것은 뒤에서 받아 다음에 쓴다 (tools/viewer-build.js가 viewer/sw.js로) */
const C = 'viewer-c41db310f907', F = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(F.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((K) => Promise.all(K.filter((k) => k.startsWith('viewer-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((h) => h || fetch(e.request)));
});
