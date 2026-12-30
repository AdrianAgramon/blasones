// Guarda el juego entero en el aparato y lo sirve siempre desde ahí: funciona en modo avión.
const V='blasones-342', A='blasones-arte-b'; // V cambia en cada versión; A solo cuando cambian los atlas, para no volver a bajar las imágenes
const F=['./','./index.html','./estilo.css','./idioma.js','./temas.js','./enigmas.js','./motor.js','./porque.js','./ia.js','./sonido.js','./ui.js','./arte.js','./arte-datos.js','./manifest.webmanifest','./icono-180.png','./icono-512.png'];
const I=['edo','oro'].flatMap(t=>['0','1','t','-p0','-pt'].map(n=>'./img/'+t+n+'b.webp'));
const nuevo=f=>new Request(f,{cache:'reload'});
const llena=()=>Promise.all([caches.open(V).then(c=>c.addAll(F.map(nuevo))),caches.open(A).then(async c=>{ for(const f of I) if(!await c.match(f)) await c.add(nuevo(f)); })]);
self.addEventListener('install',e=>e.waitUntil(llena().then(()=>self.skipWaiting())));
// Si el sistema ha borrado parte de lo guardado, la página pide que se complete
self.addEventListener('message',e=>{ if(e.data==='repara') e.waitUntil(llena().then(()=>e.source&&e.source.postMessage('lista'),()=>{})); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('blasones-')&&x!==V&&x!==A).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return; e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html').then(x=>x||fetch(e.request)):fetch(e.request)))); });
