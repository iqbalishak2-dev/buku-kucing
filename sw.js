// Origin GitHub Pages dikongsi dengan app lain: hanya sentuh cache yang bermula dengan PRE.
const PRE='buku-kucing-', V=PRE+'v5';
const FILES=['./','index.html','style.css','kaca.css','i18n.js','cat.js','app.js','cloud.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png','fonts/fredoka.woff2','fonts/nunito.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&await c.match('./'))||fetch(e.request)));
});
