// Guarda el juego entero en el aparato y lo sirve siempre desde ahí: funciona en modo avión.
const V='blasones-33';
const F=['./','./index.html','./estilo.css','./temas.js','./enigmas.js','./motor.js','./ia.js','./ui.js','./arte.js','./arte-datos.js','./img/edo0.webp','./img/edo1.webp','./img/edo2.webp','./img/edot.webp','./img/oro0.webp','./img/oro1.webp','./img/oro2.webp','./img/orot.webp','./manifest.webmanifest','./icono-180.png','./icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('blasones-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return; e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html').then(x=>x||fetch(e.request)):fetch(e.request)))); });
