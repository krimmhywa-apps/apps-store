// Network-first: on every open the app pulls the freshest files (including data.js question top-ups)
// and updates the cache; if offline it serves the last cached copy. Content updates need NO reinstall.
const C='puzzles-v5';self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js','data.js','manifest.json','/icons/puzzles.png?v=2','/icons/puzzles-512.png?v=2','brand/logo-light.png','brand/symbol.svg'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(e.request,y))}return x}).catch(()=>caches.match(e.request)))});
