/* Service worker: hanya menyimpan berkas tampilan. Data dari Google tidak pernah disimpan di sini.
   Naikkan VERSI setiap kali berkas frontend berubah. */
const VERSI = 'sm-1.0.0';
const INTI = ['./', 'index.html', 'css/style.css?v=1.0.0', 'js/config.js', 'js/api.js?v=1.0.0', 'js/app.js?v=1.0.0', 'js/admin.js?v=1.0.0', 'manifest.json', 'img/logo.webp', 'video/hero-nmax.webp', 'fonts/afacad-700.woff2', 'fonts/instrument-400.woff2', 'fonts/instrument-600.woff2', 'fonts/mono-600.woff2', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return;      // API Google, foto Drive, dan video langsung ke jaringan
  if (e.request.mode === 'navigate' || /config\.js$/.test(u.pathname)) { e.respondWith(fetch(e.request).then(r => { if (r.ok) { const s = r.clone(); caches.open(VERSI).then(c => c.put(e.request.mode === 'navigate' ? 'index.html' : e.request, s)); } return r; }).catch(() => caches.match(e.request.mode === 'navigate' ? 'index.html' : e.request))); return; }
  e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => { if (r.ok) { const s = r.clone(); caches.open(VERSI).then(x => x.put(e.request, s)); } return r; })));
});
