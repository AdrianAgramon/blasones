// Guarda el juego entero en el aparato y lo sirve siempre desde ahí: funciona en modo avión.
const V='blasones-351', A='blasones-arte-b', S='blasones-son-a'; // V cambia en cada versión; A solo cuando cambian los atlas, para no volver a bajarlos; S no cambia: cada sonido nuevo lleva otra letra en M y los que ya no están se borran al activar
const F=['./','./index.html','./estilo.css','./idioma.js','./temas.js','./enigmas.js','./motor.js','./porque.js','./ia.js','./sonido.js','./ui.js','./arte.js','./arte-datos.js','./manifest.webmanifest','./icono-180.png','./icono-512.png'];
const I=['edo','oro'].flatMap(t=>['0','1','t','-p0','-pt'].map(n=>'./img/'+t+n+'b.webp'));
const M=['efectos-b.bin',...['oro-b','edo-a'].flatMap(t=>['menu','calma1','calma2','calma3','tension'].map(n=>t.replace('-','-'+n+'-')+'.m4a'))].map(f=>'./son/'+f);
const nuevo=f=>new Request(f,{cache:'reload'});
// El sonido no retrasa la instalación: se baja después, o cuando el juego lo pide, y cada archivo una sola vez
// La bajada se da por perdida si pasan 30 s sin que llegue nada, y solo vale si llega entera
const baja=async u=>{ const k=new AbortController(); let z; const vivo=()=>{ clearTimeout(z); z=setTimeout(()=>k.abort(),30000); }; try{ vivo(); const r=await fetch(nuevo(u),{signal:k.signal}); if(r.status!==200||!r.body) return r; const l=r.body.getReader(), t=[]; let n=0; for(;;){ const {done,value}=await l.read(); if(done) break; vivo(); t.push(value); n+=value.length; } const e=+r.headers.get('content-length'); if(e&&!r.headers.get('content-encoding')&&n<e) throw new Error('a medias'); return new Response(new Blob(t),{headers:{'content-type':r.headers.get('content-type')||'audio/mp4'}}); }finally{ clearTimeout(z); } };
const vuelo=new Map(); const suena=u=>{ if(!vuelo.has(u)) vuelo.set(u,(async()=>{ const c=await caches.open(S), r=await c.match(u); if(r) return r; const n=await baja(u); if(n.status===200) await c.put(u,n.clone()).catch(()=>{}); return n; })().finally(()=>vuelo.delete(u))); return vuelo.get(u).then(r=>r.clone()); };
const sones=async()=>{ const c=await caches.open(S); let no=0; for(const f of M){ const u=new URL(f,self.location).href; if(await c.match(u)) continue; await suena(u).catch(()=>{}); if(!await c.match(u)&&++no>1) break; } if(no) throw new Error('faltan'); }; // sin red o sin sitio, a la segunda se deja para más tarde
const llena=()=>Promise.all([caches.open(V).then(c=>c.addAll(F.map(nuevo))),caches.open(A).then(async c=>{ for(const f of I) if(!await c.match(f)) await c.add(nuevo(f)); })]);
const limpia=async()=>{ const c=await caches.open(S), si=new Set(M.map(f=>new URL(f,self.location).href)); for(const q of await c.keys()) if(!si.has(q.url)) await c.delete(q); };
self.addEventListener('install',e=>e.waitUntil(llena().then(()=>self.skipWaiting())));
self.addEventListener('message',e=>{ if(e.data==='son') e.waitUntil(sones().then(()=>e.source&&e.source.postMessage('sones'),()=>{})); });
// Si el sistema ha borrado parte de lo guardado, la página pide que se complete
self.addEventListener('message',e=>{ if(e.data==='repara') e.waitUntil(llena().then(()=>e.source&&e.source.postMessage('lista'),()=>{})); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('blasones-')&&x!==V&&x!==A&&x!==S).map(x=>caches.delete(x)))).then(limpia,()=>{}).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return; const u=e.request.url.split(/[?#]/)[0]; if(/\/son\/[\w-]+\.(bin|m4a)$/.test(u)&&u.startsWith(self.registration.scope)) return e.respondWith(suena(u)); e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html').then(x=>x||fetch(e.request)):fetch(e.request)))); });
