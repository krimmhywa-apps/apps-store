const C='muslim-v7';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js','prayer.js','quran.json','manifest.json','/icons/muslim.png?v=2','/icons/muslim-512.png?v=2','brand/logo-light.png','brand/symbol.svg','adhan.mp3','cities.json','voices/index.json'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// network first (fresh when online), cache fallback (offline). Big static data: cache first.
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;const u=new URL(e.request.url);if(u.origin!=location.origin)return;
 const big=/(quran|cities)\.json$|\.mp3$/.test(u.pathname);
 const net=()=>fetch(e.request,{cache:'no-cache'}).then(x=>{if(x.ok&&!u.pathname.includes('/voices/')){const y=x.clone();caches.open(C).then(c=>c.put(e.request,y))}return x});
 e.respondWith(big?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request)))});
