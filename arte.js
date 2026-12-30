// Blasones · arte hecho por código: sprites 3D (con el color de cada reino), agua, y partículas.
(function(root){
'use strict';
const D=root.ATLAS||{}, pag={}, tin=new Map(); let alCargar=()=>{};
let suf='', fina=true; // suf: '-p' mientras se pinta una portada (atlas pequeño); fina: suavizado bueno, salvo con los dedos en el mapa
function carga(id){ const a=D[id]; if(!a||pag[id]) return; const P=pag[id]={ok:false,b:[],t:null}, base=a.a||a.p.length; let n=base+(a.t?1:0); const f=(src,pon,cuenta,v)=>{const i=new Image(); i.onload=()=>{ (i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{ if(pag[id]!==P) return; pon(i); if(cuenta&&!--n){P.ok=true; a.p.slice(base).forEach((s,k)=>f(s,i=>P.b[base+k]=i)); alCargar();}}); }; i.onerror=()=>{ if((v||0)<20) setTimeout(()=>{ if(pag[id]===P) f(src,pon,cuenta,(v||0)+1); },3000); }; i.src=src;}; a.p.slice(0,base).forEach((s,k)=>f(s,i=>P.b[k]=i,1)); if(a.t) f(a.t,i=>P.t=i,1); }
function libera(id){ const P=pag[id]; if(!P) return; delete pag[id]; for(const i of [...P.b,P.t]) if(i) i.src=''; for(const [k,c] of tin) if(k.startsWith(id+'|')){ c.width=c.height=0; tin.delete(k); } }
const hay=(id,n)=>{ id+=suf; return !!(pag[id]&&pag[id].ok&&D[id].s[n]); };
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function tinta(id,col,f){ const k=id+'|'+col+'|'+f[7]+'|'+f[8]; let c=tin.get(k); if(c){ tin.delete(k); tin.set(k,c); return c; } const w=f[9],h=f[10], t=pag[id].t; c=lienzo(w,h); const x=c.getContext('2d'); x.drawImage(t,f[7],f[8],w,h,0,0,w,h); x.globalCompositeOperation='multiply'; x.fillStyle=col; x.fillRect(0,0,w,h); x.globalCompositeOperation='destination-in'; x.drawImage(t,f[7],f[8],w,h,0,0,w,h); tin.set(k,c); if(tin.size>420){ const [v,z]=tin.entries().next().value; z.width=z.height=0; tin.delete(v); } return c; }
const E=31.177/92; // píxeles de mundo por píxel de sprite
// o: {est, q (0..1), col, e (escala), inv (mira a la izquierda), al (alfa)}
// La sombra de las tropas va aparte (s_nombre y s_nombrei) y nunca se voltea: así cae siempre hacia el mismo lado que la de árboles y edificios.
function pinta(c,id,n,x,y,o){ if(!hay(id,n)) return false; id+=suf; o=o||{}; const so=o.col!=='#ffffff'&&D[id].s['s_'+n+(o.inv?'i':'')]; if(so&&!(o.est==='muere'&&o.q>.95)){ const f=so.f[0], e=E*(o.e||1); if(pag[id].b[f[0]]){ c.save(); c.translate(x,y); c.scale(e,e); c.globalAlpha*=(o.al==null?1:o.al)*(o.est==='muere'?1-(o.q||0):1); c.drawImage(pag[id].b[f[0]],f[1],f[2],f[3],f[4],-f[5],-f[6],f[3],f[4]); c.restore(); } } const s=D[id].s[n], est=s.c[o.est]?o.est:'quieto', [ini,num]=s.c[est], k=ini+Math.min(num-1,Math.max(0,Math.floor((o.q||0)*num))), f=pag[id].b[(s.f[k]||[0])[0]]?s.f[k]:s.f[0], e=E*(o.e||1)*(s.z||1); if(!f) return false; const m=o.inv?-1:1;
  c.save(); c.translate(x,y); c.scale(m*e,e); if(o.al!=null) c.globalAlpha*=o.al; c.imageSmoothingQuality=fina?'high':'low'; c.drawImage(pag[id].b[f[0]],f[1],f[2],f[3],f[4],-f[5],-f[6],f[3],f[4]);
  if(f[7]!=null&&o.col&&pag[id].t){ if(o.col==='#ffffff') c.drawImage(pag[id].t,f[7],f[8],f[9],f[10],-f[11],-f[12],f[9],f[10]); else c.drawImage(tinta(id,o.col,f),-f[11],-f[12]); } c.restore(); return true; }
/* ---- agua: ruido periódico en dos capas que se deslizan ---- */
const aguas={}; function texAgua(col,luz){ const k=col+luz; if(aguas[k]) return aguas[k]; const N=192,g=[]; let s=7; const az=()=>(s=(s*16807)%2147483647)/2147483647; const P=[6,12,24]; for(const p of P){const q=[];for(let i=0;i<p*p;i++)q.push(az());g.push(q);} const su=t=>t*t*(3-2*t);
  const v=(o,x,y)=>{const p=P[o],a=x/N*p,b=y/N*p,i=a|0,j=b|0,f=su(a-i),h=su(b-j),G=(m,n)=>g[o][(n%p)*p+(m%p)];return (G(i,j)*(1-f)+G(i+1,j)*f)*(1-h)+(G(i,j+1)*(1-f)+G(i+1,j+1)*f)*h;};
  const h=(x,y)=>v(0,x,y)*.5+v(1,x,y)*.32+v(2,x,y)*.18, A=lienzo(N,N),B=lienzo(N,N),a=A.getContext('2d'),b=B.getContext('2d'),ia=a.createImageData(N,N),ib=b.createImageData(N,N), c=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){ const z=h(x,y), d=z-h((x+2)%N,(y+3)%N), k=(y*N+x)*4, u=1+(z-.5)*.34+d*1.25; for(let m=0;m<3;m++) ia.data[k+m]=Math.min(255,c[m]*u+d*26); ia.data[k+3]=255; const r=Math.pow(1-Math.abs(z*2-1),18)*.5; ib.data[k]=luz[0];ib.data[k+1]=luz[1];ib.data[k+2]=luz[2];ib.data[k+3]=255*r; }
  a.putImageData(ia,0,0); b.putImageData(ib,0,0); return aguas[k]={A,B}; }
function agua(c,col,luz,t,x0,y0,x1,y1){ const w=texAgua(col,luz); if(!w.p){w.p=c.createPattern(w.A,'repeat');w.q=c.createPattern(w.B,'repeat');} const cap=(p,dx,dy,e)=>{ c.save(); c.translate(dx,dy); c.scale(e,e*.8); c.fillStyle=p; c.fillRect((x0-dx)/e,(y0-dy)/e/.8,(x1-x0)/e,(y1-y0)/e/.8); c.restore(); }; const s=t/1000; cap(w.p,(s*3.2)%192,(s*1.8)%153,1); c.globalAlpha=.34; cap(w.q,-(s*4.5)%125,(s*2.6)%100,.65); c.globalAlpha=.24; cap(w.q,(s*2.2)%211,-(s*3)%169,1.1); c.globalAlpha=1; }
/* ---- partículas ---- */
const par=[]; const az=(a,b)=>a+Math.random()*(b-a);
function suelta(tipo,x,y,o){ o=o||{}; const t=performance.now(), n=o.n; const add=p=>par.length<420&&par.push({t0:t+(p.r||0),...p});
  if(tipo==='polvo') for(let k=0;k<(n||6);k++) add({x:x+az(-9,9),y:y+az(-2,3),vx:az(-14,14),vy:az(-16,-4),g:6,d:az(380,720),r0:az(1.5,3),r1:az(6,11),c:o.c||'196,172,126',a:.5});
  else if(tipo==='humo') for(let k=0;k<(n||12);k++) add({x:x+az(-4,4),y:y+az(-4,4),vx:(o.dx||0)*az(10,46)+az(-7,7),vy:(o.dy||0)*az(10,40)+az(-20,-6),g:-9,d:az(700,1500),r:az(0,90),r0:az(3,5),r1:az(12,21),c:o.c||'226,222,214',a:.62});
  else if(tipo==='chispa') for(let k=0;k<(n||12);k++) add({x,y,vx:az(-90,90),vy:az(-110,10),g:230,d:az(240,480),r0:az(1.2,2.2),r1:.3,c:o.c||(k%3?'255,214,120':'255,250,225'),a:1,luz:1});
  else if(tipo==='fuego'){ add({x,y,vx:0,vy:0,g:0,d:130,r0:o.r||13,r1:4,c:'255,226,140',a:1,luz:1}); add({x,y,vx:0,vy:0,g:0,d:90,r0:(o.r||13)*.55,r1:2,c:'255,255,240',a:1,luz:1}); }
  else if(tipo==='astilla') for(let k=0;k<(n||12);k++) add({x:x+az(-6,6),y:y+az(-6,2),vx:az(-70,70),vy:az(-120,-30),g:280,d:az(500,850),r0:az(1.6,3.2),r1:1.4,c:o.c||['150,130,104','104,84,62','190,172,140'][k%3],a:1,cu:1});
  else if(tipo==='confeti') for(let k=0;k<(n||26);k++) add({x:x+az(-12,12),y:y-20,vx:az(-60,60),vy:az(-130,-50),g:130,d:az(900,1700),r0:az(2,3.4),r1:2,c:k%3?o.c:'255,236,180',a:1,cu:1});
  else if(tipo==='chimenea') add({x,y,vx:az(2,7),vy:az(-13,-8),g:-1,d:az(1700,2600),r0:1.4,r1:az(5,8),c:'235,232,226',a:.3,amb:1}); }
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join();
function dibujaP(c,t){ for(let k=par.length-1;k>=0;k--){ const p=par[k], q=(t-p.t0)/p.d; if(q>=1){ par.splice(k,1); continue; } if(q<0) continue; const s=(t-p.t0)/1000, x=p.x+p.vx*s*(1-q*.35), y=p.y+p.vy*s*(1-q*.35)+p.g*s*s/2, r=p.r0+(p.r1-p.r0)*q; c.globalAlpha=p.a*(1-q*q); if(p.luz) c.globalCompositeOperation='lighter';
    if(p.cu){ c.save(); c.translate(x,y); c.rotate(s*9+k); c.fillStyle='rgb('+p.c+')'; c.fillRect(-r,-r*.5,r*2,r); c.restore(); }
    else if(p.luz){ c.fillStyle='rgb('+p.c+')'; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
    else { const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba('+p.c+',1)'); g.addColorStop(.55,'rgba('+p.c+',.55)'); g.addColorStop(1,'rgba('+p.c+',0)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); } c.globalCompositeOperation='source-over'; } c.globalAlpha=1; }
root.ARTE={carga,libera,hay,set suf(v){suf=v;},set fina(v){fina=v;},tiene:(id,n,e)=>hay(id,n)&&!!D[id].s[n].c[e],pinta,agua,suelta,dibujaP,rgb,vivas:()=>par.some(p=>!p.amb),limpia:()=>{par.length=0;},set alCargar(f){alCargar=f;}};
})(self);
