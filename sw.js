/* 서비스워커 — src/sw.js를 고친다(루트의 sw.js는 tools/build.js가 만듦).
   · FILES = 파일마다 내용 지문. 업데이트할 때 지난 버전 캐시에 같은 지문이 있으면 그대로 옮기고, 바뀐 파일만 받는다(법령·품셈 5MB를 매번 다시 받지 않게)
   · 받은 파일의 지문이 다르면(올리는 중에 섞임) 설치를 멈추고 다음에 이어서 — 화면과 코드가 섞이지 않음
   · 바로 앞 버전 캐시를 하나 남겨 두어, 새 버전이 안 열리면 index.html의 안내에서 '이전 버전으로'(ROLLBACK) */
const VERSION = '12.73.0';
const FILES = {
 "index.html": "7bd336df36ae24f9",
 "go.html": "ce7c54deefaaf9b9",
 "app.css": "717e683d7fddfd8e",
 "app.js": "2cb01759e9726149",
 "kec-data.js": "5285a81d0d4807c3",
 "law-data.js": "8944204fe7a232eb",
 "kds-data.js": "827357371b1d2d63",
 "pum-data.js": "d0bb5d6cadff631f",
 "pum2-data.js": "87eb0b1293ed73e3",
 "pum3-data.js": "f5a9aadb60d0146d",
 "edu-data.js": "286b8cc62898951c",
 "cards-data.js": "e24086194e6d50f0",
 "cad-worker.js": "36f1aa7d3afd188d",
 "cad-dwg.js": "77044e37b9270257",
 "cad-fast.js": "933f3465f07478ea",
 "pdf.min.js": "5b5799e6f8c68066",
 "pdf.worker.min.js": "feabdf309770ed24",
 "manifest.json": "6538e9d0a89d57f0",
 "docs/review-std.md": "f69d318ccf0737a4",
 "data/news.json": "c9065b48fe08df75",
 "data/wonju-schools.json": "4e3ccb3143064f93",
 "data/wonju-bld.json": "2e05437a92c0efc6",
 "icons/icon.svg": "c93b0d6d101be692",
 "icons/icon-192.png": "53ee95c170474fb4",
 "icons/icon-512.png": "1fa7b76bf3aca82b",
 "icons/icon-maskable-192.png": "2c98ec2ba986a76e",
 "icons/icon-maskable-512.png": "bf930adbfa53d7b5",
 "icons/apple-touch-icon.png": "e7d831818e3fec9f"
};
const CACHE = 'shell-' + VERSION, CTL = 'ctl-v1', FONT_CACHE = 'fonts-v1', LIB_CACHE = 'libs-v1';
/* 서로 맞아야 하는 코드. 깃허브 서버는 주소 뒤 ?h= 를 무시하고 옛 저장본을 줄 수 있어, 지문이 다르면 받지 않고 다음에 다시(도면 판독기가 섞이면 도면을 옛 방식으로 읽는다) */
const CORE = /^(index\.html|app\.(js|css)|cad-[\w-]+\.js|pdf\.[\w.]*js)$/;
const at = (f) => new URL(f, self.registration.scope).href;
const sha = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
const shells = async () => (await caches.keys()).filter(k => k.startsWith('shell-') && k !== CACHE);
const put = (c, f, b, r) => c.put(at(f), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } }));

async function fill() {
  const c = await caches.open(CACHE), old = await Promise.all((await shells()).map(k => caches.open(k))), todo = Object.keys(FILES);
  const one = async (f) => {
    for (const o of [c, ...old]) { const r = await o.match(at(f)); if (!r) continue; const b = await r.arrayBuffer(); if (await sha(b) === FILES[f]) { if (o !== c) await put(c, f, b, r); return; } }
    const r = await fetch(at(f) + '?h=' + FILES[f], { cache: 'no-store' }); if (!r.ok) throw new Error(f + ' ' + r.status);
    const b = await r.arrayBuffer(); if (await sha(b) !== FILES[f] && CORE.test(f)) throw new Error('아직 올리는 중: ' + f);   // 자료 파일은 빌드 없이 바뀌었을 수 있어 그대로 받는다
    await put(c, f, b, r);
  };
  await Promise.all(Array.from({ length: 5 }, async () => { while (todo.length) await one(todo.shift()); }));
}
/* 지금 보여 줄 캐시: 보통은 이 버전, '이전 버전으로'를 눌렀으면 그 버전(다음 새 버전이 오면 풀림) */
let USE = null;
const use = () => USE || (USE = (async () => { const r = await (await caches.open(CTL)).match(at('__use')), n = r && await r.text(); return n && await caches.has(n) ? n : CACHE; })());

self.addEventListener('install', (e) => { e.waitUntil(fill()); });   // 새 버전은 기다렸다가 사용자가 누르거나(SKIP_WAITING) 앱을 새로 켤 때(SKIP_IF_ALONE) 바뀐다
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const o = (await shells()).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    for (const k of o.slice(0, -1)) await caches.delete(k);   // 바로 앞 버전 하나만 남김
    await (await caches.open(CTL)).delete(at('__use')); USE = null;
    self.clients.claim();   // 기다리지 않는다 — 바뀐 화면이 새로 열리는 동안 '바뀌는 중'이 1초쯤 길어진다
  })());
});
self.addEventListener('message', (e) => {
  const t = e.data && e.data.type, say = (v) => e.ports[0] && e.ports[0].postMessage(v);
  if (t === 'SKIP_WAITING') self.skipWaiting();
  if (t === 'SKIP_IF_ALONE') e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const ok = L.length <= 1; say(ok); if (ok) self.skipWaiting(); }));
  if (t === 'GET_VERSION') say(VERSION);
  if (t === 'PREV') e.waitUntil(shells().then(L => say(L.map(k => k.slice(6)).pop() || '')));
  if (t === 'ROLLBACK') e.waitUntil((async () => { const k = (await shells()).pop(); if (k) { await (await caches.open(CTL)).put(at('__use'), new Response(k)); USE = Promise.resolve(k); } say(k ? k.slice(6) : ''); })());
  if (t === 'FORWARD') e.waitUntil((async () => { await (await caches.open(CTL)).delete(at('__use')); USE = null; say(VERSION); })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') { e.respondWith(staleWhileRevalidate(req, FONT_CACHE)); return; }
  // 버전이 고정된 외부 라이브러리(CAD 판독기·3D)는 한 번 받으면 이 기기에 두고 쓴다
  if (url.origin === 'https://cdn.jsdelivr.net' || url.origin === 'https://cdnjs.cloudflare.com') { e.respondWith(cacheFirst(req, LIB_CACHE)); return; }
  if (url.origin !== location.origin) return;
  if (url.href.startsWith(at('viewer/'))) return;   // 남에게 주는 도면 뷰어는 제 서비스워커가 따로 있다(여기서 받으면 앱 화면이 대신 뜬다)
  // 새 버전을 받기 전까지는 설치된 버전(캐시)을 그대로 쓴다 → 화면·코드가 섞이지 않고, 인터넷이 없어도 열림
  e.respondWith((async () => {
    const cache = await caches.open(await use());
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match(at('index.html')) : null);
    if (hit) return hit;
    try { return await fetch(req); } catch (err) { return new Response('오프라인', { status: 503 }); }
  })());
});
async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}
// 시간 제한: 응답을 기다리는 요청이 남아 있으면 크롬이 새 버전으로 바꾸기를 미룬다
async function staleWhileRevalidate(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  const net = fetch(req, { signal: AbortSignal.timeout(12000) }).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}
