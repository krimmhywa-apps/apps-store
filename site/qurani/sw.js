/* قرآني — service worker: التطبيق يفتح أوفلاين بعد أول تحميل */
const V = 'qurani-store-v1';
const CORE = [
  './', 'index.html', 'styles.css', 'app.js', 'fonts.css', 'manifest.webmanifest',
  'fonts/Cairo-var-arabic.woff2', 'fonts/Cairo-var-latin.woff2', 'fonts/Hafs-400.woff2',
  'fonts/Amiri-700.woff2', 'fonts/AmiriQuran-400.woff2',
  'lib/adhan.js', 'data/quran.json', 'data/adhkar.json',
  'brand/logo-header.png','audio/chime1.mp3','audio/chime2.mp3','icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE).catch(() => {});
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const pagesHost = /(^|\.)qurani-trial\.pages\.dev$/.test(url.hostname);
  if (!sameOrigin && !(pagesHost && url.pathname.includes('/pages/'))) return;

  // صفحات المصحف: من الكاش الأول، وأول ما تتفتح تتخزن
  if (url.pathname.includes('/pages/')) {
    e.respondWith((async () => {
      const c = await caches.open(V);
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok) c.put(req, res.clone());
      return res;
    })());
    return;
  }

  // تنقّل: الشبكة الأول وبعدها النسخة المخزنة
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        const c = await caches.open(V);
        c.put('index.html', res.clone());
        return res;
      } catch (err) {
        const c = await caches.open(V);
        return (await c.match('index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }

  // باقي الأصول: الشبكة الأول (عشان التحديثات توصل فوراً) والكاش بديل أوفلاين
  e.respondWith((async () => {
    const c = await caches.open(V);
    try {
      const res = await fetch(req);
      if (res && res.ok) c.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(req);
      if (hit) return hit;
      throw err;
    }
  })());
});
