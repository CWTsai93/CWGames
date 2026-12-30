/* 賀卡時光 — 離線快取
   頁面和程式：先連網拿最新版，沒網路才用快取，所以改版不用改版本號。
   模型和字型：很大又不會變，存過就直接用。換模型時才把 BIG 的版本號 +1。
   只清理自己的快取（heka- 開頭），不會動到方塊時光。 */
const APP = 'heka-app-v1', BIG = 'heka-big-v1';
const SHELL = ['./', './index.html', './style.css', './app.js', './cutout-worker.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-32.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('heka-') && n !== APP && n !== BIG).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.headers.has('x-heka-get')) return; /* 使用者按「下載去背功能」時，由頁面自己存 */
  const big = /\/heka\/(ort|model)\//.test(u.pathname) || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (big && /\/heka\/model\//.test(u.pathname)) { e.respondWith(caches.open(BIG).then(c => c.match(q)).then(h => h || fetch(q))); return; }
  if (big) { e.respondWith(caches.open(BIG).then(async c => { const hit = await c.match(q); if (hit) return hit; const r = await fetch(q); if (r.ok) c.put(q, r.clone()).catch(() => {}); return r; })); return; }
  if (u.origin !== location.origin) return;
  const key = q.mode === 'navigate' ? './index.html' : q;
  e.respondWith(fetch(q).then(r => { if (r.ok) { const y = r.clone(); caches.open(APP).then(c => c.put(key, y)).catch(() => {}); } return r; }).catch(() => caches.open(APP).then(c => c.match(key))));
});
