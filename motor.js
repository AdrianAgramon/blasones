// Blasones · reglas del juego. Sin pantalla: se puede ejecutar en Node para simular partidas.
(function (root) {
'use strict';
const L=root.L||(a=>a);
const K = 2.6;
const UNI = {
  lancero:   {nom:'Lancero',   coste:[12,6,0],  atk:3,  def:3,  mov:2, alc:1, edad:0, des:'Barato y firme. Machaca a la caballería.'},
  arquero:   {nom:'Arquero',   coste:[6,12,4],  atk:3,  def:1,  mov:2, alc:2, edad:0, des:'Dispara a 2 casillas. Fuerte contra infantería, frágil de cerca.'},
  jinete:    {nom:'Jinete',    coste:[20,0,14], atk:4,  def:2,  mov:4, alc:1, edad:1, des:'Muy rápido. Caza arqueros y catapultas; malo contra muros.'},
  espada:    {nom:'Espadachín',coste:[16,0,22], atk:5,  def:4,  mov:2, alc:1, edad:2, des:'El mejor cuerpo a cuerpo.'},
  catapulta: {nom:'Catapulta', coste:[0,26,26], atk:5,  def:0.5,mov:1, alc:3, edad:2, des:'Derriba murallas y ciudades desde 3 casillas. No puede mover y disparar.'},
  fraile:    {nom:'Fraile', coste:[10,0,28], atk:0, def:1, mov:2, alc:2, edad:2, tema:'oro', des:''},
  shinobi:   {nom:'Shinobi',coste:[14,0,24], atk:4.5, def:1, mov:3, alc:1, edad:2, tema:'edo', des:''}
};
const MEJ = {
  granja:   {nom:'Granja',   coste:[0,10,0,0],  da:[3,0,0,0], en:t=>t.t==='llano'&&!t.oro, des:'+3 comida'},
  serreria: {nom:'Serrería', coste:[0,8,0,0],   da:[0,3,0,0], en:t=>t.t==='bosque', des:'+3 madera'},
  mina:     {nom:'Mina',     coste:[0,15,0,0],  da:[0,0,4,0], en:t=>!!t.oro, des:'+4 oro'},
  cantera:  {nom:'Cantera',  coste:[0,10,0,0],  da:[0,0,0,3], en:t=>t.t==='colina'&&!t.oro, des:'+3 piedra'},
  puerto:   {nom:'Puerto',   coste:[0,22,0,4],  da:[0,0,2,0], en:t=>!!t.costa&&t.t==='llano'&&!t.oro, des:'+2 oro y mejora tu mercado'}
};
const FORT = {
  muralla: {nom:'Muralla', coste:[0,4,0,8],  hp:16, def:3, des:'Cierra el paso al enemigo. Los tuyos la cruzan y quedan protegidos.'},
  torre:   {nom:'Torre',   coste:[0,14,8,12], hp:14, def:3, des:'Dispara sola a 2 casillas al acabar tu turno (4 de daño).'}
};
const EDADES = [
  {nom:'Edad Oscura'}, 
  {nom:'Edad Feudal',       coste:[45,35,0],   trae:'Jinetes y torres'},
  {nom:'Edad de los Castillos', coste:[85,0,65,20],  trae:'Espadachines y catapultas'},
  {nom:'Edad Imperial',     coste:[140,0,120,45], trae:'La maravilla'}
];
const TEC = {
  arado:     {nom:'Arado',            edad:0, coste:[0,20,10], des:'Cada granja da +1 comida'},
  hachas:    {nom:'Hachas dobles',    edad:0, coste:[15,0,10], des:'Cada serrería da +1 madera'},
  picos:     {nom:'Picos de hierro',  edad:1, coste:[20,20,0], des:'Cada mina da +2 oro y cada cantera +1 piedra'},
  flechas:   {nom:'Puntas de acero',  edad:1, coste:[0,25,20], des:'Tiradores +1 de ataque'},
  malla:     {nom:'Cota de malla',    edad:1, coste:[25,0,25], des:'Tropas cuerpo a cuerpo +1 de defensa'},
  caminos:   {nom:'Caminos',          edad:1, coste:[0,30,15], des:'+1 de movimiento al salir de tu territorio'},
  sillares:  {nom:'Muros de sillar',  edad:2, coste:[0,20,25,30], des:'Ciudades +8 de vida y +1 de defensa'},
  herraduras:{nom:'Herraduras',       edad:2, coste:[40,0,30], des:'Jinetes +1 de ataque'},
  hospital:  {nom:'Hospitales',       edad:2, coste:[35,25,0], des:'Tus tropas se curan el doble'},
  forja:     {nom:'Forja imperial',   edad:3, coste:[50,0,70], des:'Todas las tropas +1 de ataque'}
};
const CAMINO={coste:[0,4,0,2]};
const MARAVILLA = {coste:[110,110,110,70], turnos:10};
const NOMBRES = ['Valdeoro','Peñafiel','Montalbo','Riofrío','Alcázar','Santillán','Torrelara','Bermeja','Cuéllar','Olmedo','Lerma','Aranda','Briviesca','Sepúlveda','Almazán','Medinaceli','Atienza','Buitrago','Sigüenza','Trujillo','Frías','Ucero'];
const REINOS = ['Azur','Gules','Oro','Púrpura'];

function rnd(S){ let t=S.rng=(S.rng+0x6D2B79F5)|0; t=Math.imul(t^t>>>15,1|t); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }
const ri=(S,n)=>Math.floor(rnd(S)*n);

const bon=(S,j)=>S.jug[j].bon;
const reb=(S,j,co)=>bon(S,j)==='saber'?co.map(x=>Math.round(x*.75)):co;
const costeTec=(S,j,k)=>reb(S,j,TEC[k].coste), costeEdad=(S,j)=>EDADES[S.jug[j].edad+1]&&reb(S,j,EDADES[S.jug[j].edad+1].coste);
const edadU=(S,j,k)=>k==='jinete'&&bon(S,j)==='caballo'?0:k==='catapulta'&&bon(S,j)==='canon'?1:UNI[k].edad;
const tipos=S=>Object.keys(UNI).filter(k=>!UNI[k].tema||UNI[k].tema===S.tema);
const clave=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b), enPaz=(S,a,b)=>!!(S.paz&&a>=0&&b>=0&&S.paz[clave(a,b)]>=S.turno);
const cacheV={};
function vecinos(S,i){
  const k=S.W+'x'+S.H; let c=cacheV[k];
  if(!c){ c=cacheV[k]=[]; for(let y=0;y<S.H;y++)for(let x=0;x<S.W;x++){ const o=y&1, L=[[1,0],[o?1:0,-1],[o?0:-1,-1],[-1,0],[o?0:-1,1],[o?1:0,1]];
    c.push(L.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<S.W&&b<S.H).map(([a,b])=>b*S.W+a)); } }
  return c[i];
}
function dist(S,a,b){
  const ax=a%S.W, ay=(a/S.W)|0, bx=b%S.W, by=(b/S.W)|0;
  const aq=ax-((ay-(ay&1))>>1), bq=bx-((by-(by&1))>>1), dq=aq-bq, dr=ay-by;
  return Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr));
}
function radio(S,i,r){ const o=[]; const y0=(i/S.W)|0, x0=i%S.W; for(let y=Math.max(0,y0-r);y<=Math.min(S.H-1,y0+r);y++)for(let x=Math.max(0,x0-r-1);x<=Math.min(S.W-1,x0+r+1);x++){const k=y*S.W+x; if(dist(S,i,k)<=r)o.push(k);} return o; }
const pisable=t=>t.t!=='agua'&&t.t!=='monte';
const unidadEn=(S,i)=>S.unidades.find(u=>u.i===i);
const unidad=(S,id)=>S.unidades.find(u=>u.id===id);
const ciudadEn=(S,i)=>S.ciudades.find(c=>c.i===i);
const duenoDe=(S,i)=>{const c=S.tiles[i].c; return c<0?-1:S.ciudades[c].j;};
const maxHpC=(S,c)=>10+6*c.niv+(c.j>=0&&S.jug[c.j].tec.sillares?8:0);
const maxHpU=u=>u.vet?14:10;
const radioC=c=>c.niv>=2?2:1;
const huecos=c=>2+2*c.niv;
const usados=(S,c)=>S.tiles.reduce((n,t)=>n+(t.c===c.id&&t.mej?1:0),0);
const puede=(S,j,co)=>S.jug[j].res.every((r,k)=>r>=(co[k]||0));
const paga=(S,j,co)=>co.forEach((x,k)=>S.jug[j].res[k]-=x);

function reclama(S,c){ for(const i of radio(S,c.i,radioC(c))) if(S.tiles[i].c<0) S.tiles[i].c=c.id; }

/* ---------- Mapa ---------- */
function ruido(S,W,H,esc){ const gw=Math.ceil(W/esc)+2, gh=Math.ceil(H/esc)+2, g=Array.from({length:gw*gh},()=>rnd(S)); const f=t=>t*t*(3-2*t);
  return (x,y)=>{ const u=x/esc,v=y/esc,a=u|0,b=v|0,p=f(u-a),q=f(v-b),G=(m,n)=>g[n*gw+m]; return (G(a,b)*(1-p)+G(a+1,b)*p)*(1-q)+(G(a,b+1)*(1-p)+G(a+1,b+1)*p)*q; }; }
function componente(S,ini){ const v=new Set([ini]),q=[ini]; while(q.length){const i=q.pop(); for(const n of vecinos(S,i)) if(!v.has(n)&&pisable(S.tiles[n])){v.add(n);q.push(n);}} return v; }

function nueva(op){
  // op: {semilla,tam:'p'|'m'|'g',rivales,dif:0..2,modo:'conquista'|'asedio'|'maravilla',hasta,edad,res,mision}
  const D={p:[10,13],m:[13,17],g:[16,21]}[op.tam||'p'];
  for(let intento=0;intento<200;intento++){
    const S={v:2,varia:op.varia===false?0:1,tema:op.tema||'oro',paz:{},enfado:{},rng:(op.semilla+intento*7919)|0,W:D[0],H:D[1],modo:op.modo||'conquista',dif:op.dif==null?1:op.dif,mision:op.mision==null?-1:op.mision,turno:1,actual:0,sig:1,tiles:[],ciudades:[],unidades:[],jug:[],fin:null,expl:[],hasta:op.hasta||0,prox:null,
      stats:{bajas:0,perdidas:0,tomadas:0}};
    if(S.modo!=='asedio') S.metaG=op.metaG||{p:10,m:12,g:14}[op.tam||'p']+(op.dura==null?3:op.dura); if(op.olaK) S.olaK=op.olaK; // meta de gloria a medida (misiones y duración)
    if(genera(S,op)) return S;
  }
  throw new Error('mapa');
}
function genera(S,op){
  const {W,H}=S, asedio=S.modo==='asedio', n=asedio?1:1+op.rivales;
  const Q={montes:[.27,.6,.6,.5],abierto:[.27,.8,.74,.68],bosque:[.29,.74,.42,.6]}[op.relieve]||[.3,.72,.6,.6]; const alt=ruido(S,W,H,3.4), hum=ruido(S,W,H,2.6), det=ruido(S,W,H,1.3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const b=Math.min(x,y,W-1-x,H-1-y), h=alt(x,y)*.75+det(x,y)*.25-(asedio?0:(b===0?.2:b===1?.05:0)), m=hum(x,y);
    let t='llano'; if(h<Q[0])t='agua'; else if(h>Q[1])t='monte'; else if(m>Q[2])t='bosque'; else if(h>Q[3])t='colina';
    S.tiles.push({t,oro:0,mej:null,fort:null,c:-1});
  }
  let mejor=null; const visto=new Set();
  S.tiles.forEach((t,i)=>{ if(pisable(t)&&!visto.has(i)){const c=componente(S,i); c.forEach(k=>visto.add(k)); if(!mejor||c.size>mejor.size)mejor=c;} });
  if(!mejor||mejor.size<W*H*.6) return false;
  S.tiles.forEach((t,i)=>{ if(pisable(t)&&!mejor.has(i)) t.t='agua'; });
  // capitales
  const cand=[...mejor].filter(i=>{const x=i%W,y=(i/W)|0; return x>=2&&y>=2&&x<W-2&&y<H-2&&radio(S,i,2).filter(k=>mejor.has(k)).length>=14;});
  if(cand.length<n) return false;
  let caps;
  if(asedio){ const cen=((H/2)|0)*W+((W/2)|0); caps=[cand.sort((a,b)=>dist(S,a,cen)-dist(S,b,cen))[0]]; }
  else { let bm=-1; for(let k=0;k<60;k++){ const p=[]; while(p.length<n)p.push(cand[ri(S,cand.length)]); let d=99; for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)d=Math.min(d,dist(S,p[a],p[b])); if(d>bm){bm=d;caps=p;} }
    if(bm<(n>2?6:7)) return false;
    if(op.hueco&&op.tam&&op.tam!=='p'&&caps.some(i=>radio(S,i,4).filter(k=>mejor.has(k)).length<30)) return false; // nadie empieza arrinconado (hueco: solo en mapas creados desde la 3.4.1, para no cambiar los ya empezados)
    // el jugador empieza abajo
    caps.sort((a,b)=>b-a); }
  const nom=(op.nombres||NOMBRES).slice(); for(let k=nom.length-1;k>0;k--){const z=ri(S,k+1);[nom[k],nom[z]]=[nom[z],nom[k]];}
  const pon=(i,j,cap)=>{ const c={id:S.ciudades.length,i,j,nom:cap&&op.casas?op.casas[j].cap:nom[S.ciudades.length%nom.length],niv:cap?2:1,hp:0,cap:!!cap,ent:0,mar:0}; S.tiles[i].t='llano'; S.tiles[i].oro=0; S.ciudades.push(c); reclama(S,c); return c; };
  const total=asedio?3:{p:7,m:11,g:15}[op.tam||'p'];
  const mult=MULT[S.dif];
  for(let j=0;j<n;j++) S.jug.push({id:j,nom:op.casas?op.casas[j].nom:REINOS[j],casa:op.casas?op.casas[j].n:j,bon:op.casas?op.casas[j].bon:null,hum:j===0,res:[...(op.res||[30,30,20]),op.res?25:12].slice(0,4),edad:op.edad||0,tec:{},vivo:true,mult:j===0?1:mult});
  if(asedio) S.jug.push({id:1,nom:op.barb||L('Bárbaros','Barbarians'),casa:-1,hum:false,res:[0,0,0],edad:0,tec:{},vivo:true,mult:1,barb:true});
  caps.forEach((i,j)=>pon(i,j,true));
  // recursos justos alrededor de cada capital
  for(const i of caps){ const an=radio(S,i,2).filter(k=>k!==i); for(const k of vecinos(S,i)) if(!pisable(S.tiles[k])) S.tiles[k].t='llano';
    const cu=t=>an.filter(k=>S.tiles[k].t===t), baraja=()=>an[ri(S,an.length)];
    for(let g=0;g<200&&cu('bosque').length<4;g++){const k=baraja(); if(S.tiles[k].t!=='bosque')S.tiles[k].t='bosque';}
    for(let g=0;g<200&&cu('llano').length<6;g++){const k=baraja(); if(S.tiles[k].t!=='bosque'||cu('bosque').length>4)S.tiles[k].t='llano';}
    for(let g=0;g<200&&cu('colina').length<2;g++){const k=baraja(); if(S.tiles[k].t==='monte'||(S.tiles[k].t==='llano'&&cu('llano').length>5))S.tiles[k].t='colina';}
    let o=0; for(let g=0;g<300&&o<2;g++){const k=baraja(),t=S.tiles[k]; if(!t.oro&&pisable(t)&&t.t!=='bosque'){t.oro=1;o++;}} }
  // aldeas
  const tierra=[...mejor].filter(i=>{const x=i%W,y=(i/W)|0;return x>=1&&y>=1&&x<W-1&&y<H-1;});
  for(const dm of [4,3]) for(let g=0;g<400&&S.ciudades.length<total;g++){ const i=tierra[ri(S,tierra.length)];
    if(!pisable(S.tiles[i])||S.ciudades.some(c=>dist(S,c.i,i)<dm)||(asedio&&dist(S,caps[0],i)>5)) continue;
    pon(i,asedio?0:-1,false); const an=vecinos(S,i).filter(k=>pisable(S.tiles[k])&&!ciudadEn(S,k)); if(an.length&&rnd(S)<.75){const t=S.tiles[an[ri(S,an.length)]]; t.t=t.t==='bosque'?'colina':t.t; t.oro=1;} }
  if(S.ciudades.length<total) return false;
  const c0=componente(S,caps[0]); if(S.ciudades.some(c=>!c0.has(c.i))) return false;
  S.ciudades.forEach(c=>c.hp=c.j<0?10:maxHpC(S,c));
  S.tiles.forEach((t,i)=>{ if(t.c<0&&pisable(t)&&t.t!=='bosque'&&rnd(S)<.04)t.oro=1; });
  numera(S); catan(S);
  for(let j=0;j<n;j++){ const c=S.ciudades[j]; crea(S,j,'lancero',c.i); const l=libreJunto(S,c); if(l>=0)crea(S,j,S.dif>1&&j>0?'arquero':'lancero',l);
    if(asedio){ const m=libreJunto(S,c); if(m>=0)crea(S,j,'arquero',m); } }
  S.expl=S.tiles.map(()=>0); if(asedio){ S.expl=S.tiles.map(()=>1); prepOla(S,2); }
  explora(S);
  S.unidades.forEach(u=>{u.mov=false;u.atq=false;});
  return true;
}
function numera(S){ S.tiles.forEach((t,i)=>{ delete t.n; if(pisable(t)&&vecinos(S,i).some(k=>S.tiles[k].t==='agua')) t.costa=1; }); }
function catan(S){ S.v=3; S.catan=1; S.ia2=1; S.ruta=-1; S.ejer=-1; S.jug.forEach(J=>{ while(J.res.length<4) J.res.push(12); J.bajas=0; }); }
const MULT=[.65,.9,1.1]; // lo que ingresan los rivales según la dificultad
function migra(S){ if(!S.ia2&&S.modo!=='enigma'){ S.ia2=1; S.jug.forEach(J=>{ if(!J.hum&&!J.barb) J.mult=Math.round((J.mult-.1)*100)/100; }); } if(S.varia==null&&S.modo!=='enigma') S.varia=S.tutor?0:1; if(S.v>=3||S.modo==='enigma') return S; numera(S); catan(S); return S; }
function crea(S,j,tipo,i){ const u={id:S.sig++,tipo,j,i,hp:10,mov:true,atq:true,vet:false,bajas:0}; S.unidades.push(u); return u; }
function libreJunto(S,c){ const f=vecinos(S,c.i).filter(k=>pisable(S.tiles[k])&&!unidadEn(S,k)&&!ciudadEn(S,k)&&!(S.tiles[k].fort&&duenoDe(S,k)!==c.j)); return f.length?f[0]:-1; }

/* ---------- Visión ---------- */
function visible(S,j){ const v=new Uint8Array(S.tiles.length), m=(i,r)=>{for(const k of radio(S,i,r))v[k]=1;};
  for(const u of S.unidades) if(u.j===j) m(u.i,(u.tipo==='jinete'?3:2)+(S.tiles[u.i].t==='colina'?1:0));
  for(const c of S.ciudades) if(c.j===j) m(c.i,3);
  S.tiles.forEach((t,i)=>{ if(t.fort&&t.fort.tipo==='torre'&&duenoDe(S,i)===j) m(i,3); });
  return v; }
function explora(S){ const v=visible(S,0); let n=0; for(let i=0;i<v.length;i++) if(v[i]&&!S.expl[i]){S.expl[i]=1;n++;} return n; }

/* ---------- Economía ---------- */
/* Cosechas variables. Cada mejora rinde entre 1 y 4 (la mina, entre 2 y 5) y de media lo de siempre. Lo que dará se decide un turno antes,
   así que el jugador lo ve venir. Las temporadas, buenas o malas, tocan a un recurso durante unos turnos y a todos los reinos por igual. */
const varia=(t,b)=>Math.max(1-b,t.r||0);
const TIRA={0:[.1,.3,.6],1:[0,.02,.25],'-1':[.4,.75,.95]}; // hasta dónde llega cada resultado: −2, −1, 0 y, si no, +1
function rinde(S,t,nuevo){ const k=MEJ[t.mej].da.findIndex(v=>v>0), T=S.tmp, s=T&&T.k===k?T.s:0; if(!nuevo&&rnd(S)>=.5) return; const x=rnd(S), a=TIRA[s]; t.r=x<a[0]?-2:x<a[1]?-1:x<a[2]?0:1; }
function temporada(S,ev){ if(S.tmp){ if(--S.tmp.n>0) return -1; const k=S.tmp.k; ev.push({e:'temporadaFin',k,s:S.tmp.s}); S.tmp=null; S.calma=S.turno+3; return k; }
  if(S.turno<4||S.turno<(S.calma||0)||rnd(S)>=.16) return -1; const x=rnd(S); S.tmp={k:x<.4?0:x<.55?1:x<.85?2:3,s:rnd(S)<.58?-1:1,n:3+ri(S,3)}; ev.push({e:'temporada',...S.tmp}); return S.tmp.k; }
function cosecha(S,j,ev){ if(!S.varia) return; S.tiles.forEach((t,i)=>{ if(t.mej&&duenoDe(S,i)===j){ t.u=t.r||0; rinde(S,t); } }); if(j) return; const k=temporada(S,ev); if(k>=0) for(const t of S.tiles) if(t.mej&&MEJ[t.mej].da[k]) rinde(S,t,true); }
/* Lo que dará una casilla en la próxima cosecha y lo que da de media */
function rinden(S,i){ const t=S.tiles[i], D=t.mej&&MEJ[t.mej]; if(!D) return null; const J=S.jug[duenoDe(S,i)], k=D.da.findIndex(v=>v>0), x=J?(t.mej==='granja'&&J.tec.arado||t.mej==='serreria'&&J.tec.hachas||t.mej==='cantera'&&J.tec.picos?1:0)+(t.mej==='mina'&&J.tec.picos?2:0):0; return {k,n:D.da[k]+varia(t,D.da[k])+x,media:D.da[k]+x,ult:D.da[k]+Math.max(1-D.da[k],t.u||0)+x}; }
function ingresos(S,j){ const J=S.jug[j], r=[0,0,0,0]; if(J.barb) return r;
  for(const c of S.ciudades) if(c.j===j){ const b=c.niv-1+(c.cap?2:0); r[0]+=2+b; r[1]+=2+b; r[2]+=1+b; r[3]+=(c.cap?2:0)+(c.niv>=3?1:0); }
  for(let i=0;i<S.tiles.length;i++){ const t=S.tiles[i]; if(t.mej&&t.c>=0&&S.ciudades[t.c].j===j){ const d=MEJ[t.mej].da; for(let k=0;k<4;k++) if(d[k]) r[k]+=d[k]+varia(t,d[k]);
    if(t.mej==='granja'&&J.tec.arado)r[0]++; if(t.mej==='serreria'&&J.tec.hachas)r[1]++; if(t.mej==='mina'&&J.tec.picos)r[2]+=2; if(t.mej==='cantera'&&J.tec.picos)r[3]++; } }
  if(J.bon==='oro') r[2]+=3;
  for(let k=0;k<4;k++) r[k]=Math.round(r[k]*J.mult);
  r[0]-=S.unidades.filter(u=>u.j===j&&!(J.bon==='infan'&&u.tipo==='lancero')).length; return r; }

/* ---------- Movimiento ---------- */
function puntos(S,u){ return UNI[u.tipo].mov+(S.jug[u.j].tec.caminos&&duenoDe(S,u.i)===u.j?1:0); }
function alcance(S,u){ // Map casilla -> {resto, prev}
  const res=new Map([[u.i,{r:puntos(S,u),p:-1}]]); if(u.mov||u.atq) return res;
  const oc=new Map(); S.unidades.forEach(x=>oc.set(x.i,x)); const cd=new Map(); S.ciudades.forEach(c=>cd.set(c.i,c));
  const shi=u.tipo==='shinobi', zoc=i=>!shi&&vecinos(S,i).some(n=>{const x=oc.get(n);return x&&x.j!==u.j&&!enPaz(S,x.j,u.j);});
  const cola=[u.i];
  while(cola.length){ let b=0; for(let k=1;k<cola.length;k++) if(res.get(cola[k]).r>res.get(cola[b]).r)b=k; const i=cola.splice(b,1)[0], r=res.get(i).r; if(r<=0) continue;
    for(const n of vecinos(S,i)){ const t=S.tiles[n]; if(!pisable(t)) continue; const o=oc.get(n); if(o&&o.j!==u.j) continue;
      const c=cd.get(n); let fin=false; if(c&&c.j!==u.j){ if(c.hp>0||enPaz(S,c.j,u.j)||UNI[u.tipo].alc>1) continue; fin=true; }
      if(t.fort&&duenoDe(S,n)!==u.j) continue;
      const via=(S.tiles[i].cam!=null||cd.has(i))&&(t.cam!=null||(c&&c.j===u.j)); let q=Math.max(0,r-(via?.5:t.t==='llano'||shi?1:2)); if(fin||zoc(n)) q=0;
      const a=res.get(n); if(!a||q>a.r){ res.set(n,{r:q,p:i}); if(!cola.includes(n))cola.push(n); } } }
  for(const [i] of res) if(i!==u.i&&oc.has(i)) res.get(i).paso=true; // se cruza, pero no se puede parar
  return res; }
function ruta(al,i){ const o=[i]; let g=0; while(al.get(o[0]).p>=0&&g++<60)o.unshift(al.get(o[0]).p); return o; }

function mover(S,u,i){ const al=alcance(S,u), d=al.get(i); if(!d||i===u.i||d.paso) return null; const ev=[{e:'mueve',id:u.id,j:u.j,ruta:ruta(al,i)}];
  u.i=i; u.mov=true; const c=ciudadEn(S,i); if(c&&c.j!==u.j) captura(S,c,u,ev); return ev; }

/* ---------- Combate ---------- */
const EF=(a,b)=>{ if(a==='lancero'&&b==='jinete')return 1.7; if(a==='arquero'&&(b==='lancero'||b==='espada'))return 1.2; if((a==='jinete'||a==='shinobi')&&(b==='arquero'||b==='catapulta'||b==='fraile'))return 1.4; return 1; };
const EFM={lancero:.8,arquero:.5,jinete:.5,espada:1,catapulta:2.2,fraile:0,shinobi:.6};
function ataqueU(S,u){ const T=S.jug[u.j].tec; return UNI[u.tipo].atk+(u.vet?1:0)+(T.forja?1:0)+(u.tipo==='arquero'&&T.flechas?1:0)+(u.tipo==='jinete'&&T.herraduras?1:0)+((u.tipo==='catapulta'||u.tipo==='arquero')&&bon(S,u.j)==='canon'?1:0); }
function defensaU(S,u){ const T=S.jug[u.j].tec; return UNI[u.tipo].def+(u.vet?1:0)+(T.malla&&UNI[u.tipo].alc===1?1:0)+(bon(S,u.j)==='infan'&&(u.tipo==='lancero'||u.tipo==='espada')?1:0); }
function objetivo(S,j,i){ const de=ciudadEn(S,i)||S.tiles[i].fort?duenoDe(S,i):-1, qu=unidadEn(S,i); if(enPaz(S,j,de)||(qu&&enPaz(S,j,qu.j))) return null; const c=ciudadEn(S,i); if(c&&c.j!==j&&c.hp>0) return {k:'ciudad',c}; const t=S.tiles[i]; if(t.fort&&duenoDe(S,i)!==j) return {k:'fort',f:t.fort}; const u=unidadEn(S,i); if(u&&u.j!==j) return {k:'unidad',u}; return null; }
function defCiudad(S,c){ const g=unidadEn(S,c.i); return (c.j<0?1.2:1.5+c.niv*.5)+(c.j>=0&&S.jug[c.j].tec.sillares?1:0)+(g&&g.j===c.j?defensaU(S,g)*.4:0); }
function pronostico(S,u,i,desde){ const o=objetivo(S,u.j,i); if(!o) return null; if(desde==null)desde=u.i; const d=dist(S,desde,i), A=UNI[u.tipo]; if(d>A.alc||d<1) return null; if(u.tipo==='fraile') return o.k==='unidad'&&o.u.hp<=4&&o.u.tipo!=='fraile'?{o,dano:0,bruto:0,ret:0,mata:false,muere:false,convierte:true,hp:o.u.hp}:null;
  const pes=u=>.5+.5*u.hp/maxHpU(u); let a=ataqueU(S,u), df, fd, hp, ret=false;
  if(o.k==='unidad'){ const v=o.u; a*=EF(u.tipo,v.tipo); df=defensaU(S,v)*EF(v.tipo,u.tipo)*(S.tiles[i].t==='bosque'||S.tiles[i].t==='colina'?1.3:1); fd=df*pes(v); hp=v.hp; ret=UNI[v.tipo].alc>=d&&v.tipo!=='fraile'; }
  else if(o.k==='ciudad'){ a*=EFM[u.tipo]; df=defCiudad(S,o.c); fd=df; hp=o.c.hp; ret=d===1; }
  else { a*=EFM[u.tipo]; df=FORT[o.f.tipo].def; fd=df; hp=o.f.hp; ret=o.f.tipo==='torre'&&d===1; }
  if(u.tipo==='shinobi') ret=false; const fa=a*pes(u), dano=Math.max(1,Math.round(fa/(fa+fd)*a*K)); const mata=dano>=hp; let r=0; if(ret&&!mata) r=Math.max(o.k==='unidad'&&df<1?0:1,Math.round(fd/(fa+fd)*df*K*(o.k==='unidad'?1:.7)));
  return {o,dano:Math.min(dano,hp),bruto:dano,ret:r,mata,muere:r>=u.hp,hp}; }
function baja(S,u,ev,por){ S.unidades=S.unidades.filter(x=>x!==u); ev.push({e:'muere',id:u.id,i:u.i,j:u.j,tipo:u.tipo});
  if(u.j===0)S.stats.perdidas++; if(por&&por.j===0)S.stats.bajas++; if(por&&S.catan&&por.j>=0&&!S.jug[por.j].barb){ S.jug[por.j].bajas++; ejercito(S,ev); }
  if(por&&por.hp>0&&S.unidades.includes(por)){ por.bajas++; if(por.bajas>=2&&!por.vet){por.vet=true;por.hp=Math.min(14,por.hp+4);ev.push({e:'vet',id:por.id,i:por.i,j:por.j});} } }
function atacar(S,u,i){ if(u.atq||(u.tipo==='catapulta'&&u.mov)) return null; const p=pronostico(S,u,i); if(!p) return null; if(p.convierte){ const v=p.o.u, de=v.j; v.j=u.j; v.mov=v.atq=true; u.mov=u.atq=true; if(u.j===0)S.stats.bajas++; if(de===0)S.stats.perdidas++; const ev=[{e:'convierte',id:v.id,por:u.id,de:u.i,i,j:u.j,contra:de}], c=ciudadEn(S,i); if(c&&c.j===de&&c.hp<=0) captura(S,c,v,ev); return ev; } const ev=[{e:'ataca',id:u.id,j:u.j,tipo:u.tipo,de:u.i,a:i,dano:p.dano,ret:Math.min(p.ret,u.hp)}]; u.atq=true; u.mov=true;
  const entra=()=>{ const c=ciudadEn(S,i); if(c&&c.j!==u.j&&c.hp<=0&&!unidadEn(S,i)&&UNI[u.tipo].alc===1){ ev.push({e:'mueve',id:u.id,j:u.j,ruta:[u.i,i]}); u.i=i; captura(S,c,u,ev); } };
  const contra=p.o.k==='unidad'?p.o.u:null; ev[0].contra=contra?contra.j:duenoDe(S,i);
  if(p.o.k==='unidad'){ p.o.u.hp-=p.bruto; if(p.o.u.hp<=0){ baja(S,p.o.u,ev,u); entra(); } }
  else if(p.o.k==='ciudad'){ p.o.c.hp=Math.max(0,p.o.c.hp-p.bruto); if(p.o.c.hp===0) entra(); }
  else { p.o.f.hp-=p.bruto; if(p.o.f.hp<=0){ S.tiles[i].fort=null; ev.push({e:'derrumbe',i}); } }
  if(p.ret){ u.hp-=p.ret; if(u.hp<=0) baja(S,u,ev,contra); }
  return ev; }
function captura(S,c,u,ev){ const antes=c.j; c.j=u.j; c.mar=0; c.ent=9; u.mov=true; u.atq=true; c.hp=Math.ceil(maxHpC(S,c)*.4); if(!S.jug[u.j].barb) S.jug[u.j].res[2]+=antes<0?8:20;
  if(u.j===0)S.stats.tomadas++; reclama(S,c); if(S.catan) S.tiles.forEach(t=>{ if(t.c===c.id&&t.cam!=null) t.cam=u.j; }); ev.push({e:'captura',c:c.id,i:c.i,de:antes,a:u.j});
  if(antes>=0){ const era=c.cap; c.cap=false; const q=S.ciudades.filter(x=>x.j===antes);
    if(S.modo==='asedio'&&era){ S.fin={gana:1,mot:L('Ha caído '+c.nom+', tu capital.',c.nom+', your capital, has fallen.')}; return; }
    if(!q.length){ S.jug[antes].vivo=false; S.unidades=S.unidades.filter(x=>x.j!==antes); ev.push({e:'cae',j:antes}); if(S.catan) ejercito(S,ev); }
    else if(era) q.sort((a,b)=>b.niv-a.niv)[0].cap=true; }
  fin(S); }
function fin(S){ if(S.fin||S.modo==='asedio') return; if(!S.jug[0].vivo){S.fin={gana:1,mot:L('Has perdido todas tus ciudades.','You have lost all your cities.')};return;}
  if(S.jug.every(x=>x.id===0||!x.vivo)){S.fin={gana:0,mot:L('No queda ningún reino en pie frente a ti.','No other kingdom is left standing.')};return;}
  if(!S.catan){ for(const x of S.jug) if(S.ciudades.filter(c=>c.j===x.id).length>=meta(S)){ S.fin={gana:x.id,mot:L('Domina casi todas las ciudades.','Holds almost every city.')}; return; } return; }
  for(const x of S.jug) if(x.vivo&&!x.barb&&gloria(S,x.id)>=metaG(S)){ S.fin={gana:x.id,mot:(x.id===0?L('Has reunido ','You reached '):x.nom+L(' ha reunido ',' reached '))+gloria(S,x.id)+L(' puntos de gloria.',' glory.')}; return; } }
const metaG=S=>S.metaG||({130:10,221:12,336:14}[S.W*S.H]||12);
function desglose(S,j){ const cs=S.ciudades.filter(c=>c.j===j), J=S.jug[j]; return [['Ciudades',cs.length],['Ciudades de nivel 3 o más',cs.filter(c=>c.niv>=3).length],['Época',J.edad],['Más caminos unidos que nadie',S.ruta===j?2:0],['Más enemigos vencidos que nadie',S.ejer===j?2:0]]; }
const gloria=(S,j)=>desglose(S,j).reduce((a,x)=>a+x[1],0);
function red(S,j){ const v=new Set(); let m=0; S.tiles.forEach((t,i)=>{ if(t.cam!==j||v.has(i)) return; let n=0; const q=[i]; v.add(i); while(q.length){ const k=q.pop(); if(S.tiles[k].cam===j) n++; for(const z of vecinos(S,k)) if(!v.has(z)&&(S.tiles[z].cam===j||(ciudadEn(S,z)&&ciudadEn(S,z).j===j))){ v.add(z); q.push(z); } } m=Math.max(m,n); }); return m; }
function premio(S,ev,campo,min,val,nom){ const a=S[campo], x=S.jug.filter(z=>z.vivo&&!z.barb).map(z=>[z.id,val(z.id)]).sort((p,q)=>q[1]-p[1]); const tiene=a>=0&&S.jug[a].vivo?val(a):0; if(a>=0&&tiene<min) S[campo]=-1; const [g,n]=x[0]||[-1,0]; if(n>=min&&g!==a&&n>(a>=0&&tiene>=min?tiene:0)){ S[campo]=g; ev.push({e:'premio',j:g,campo,nom}); } }
const caminosP=(S,ev)=>premio(S,ev,'ruta',5,j=>red(S,j),'más caminos unidos que nadie'), ejercito=(S,ev)=>premio(S,ev,'ejer',3,j=>S.jug[j].bajas,'más enemigos vencidos que nadie');
const meta=S=>Math.ceil(S.ciudades.length*.75);

/* ---------- Acciones de reino ---------- */
function entrenar(S,c,tipo){ const U=UNI[tipo], J=S.jug[c.j]; if((U.tema&&U.tema!==S.tema)||J.edad<edadU(S,c.j,tipo)||c.ent>=(c.niv>=3?2:1)||!puede(S,c.j,U.coste)) return null; let i=c.i; const g=unidadEn(S,i); if(g){ i=libreJunto(S,c); if(i<0) return null; } paga(S,c.j,U.coste); c.ent++; const u=crea(S,c.j,tipo,i); return [{e:'nace',id:u.id,i,j:c.j}]; }
function opciones(S,j,i){ const t=S.tiles[i], o=[]; if(ciudadEn(S,i)||!pisable(t)) return o; if(duenoDe(S,i)!==j){ if(S.catan&&duenoDe(S,i)<0&&t.cam==null&&vecinos(S,i).some(k=>S.tiles[k].cam===j)) o.push({k:'camino',tipo:'cam'}); return o; } const c=S.ciudades[t.c];
  if(!t.mej&&!t.fort) for(const k in MEJ) if(MEJ[k].en(t)) o.push({k,tipo:'mej',lleno:usados(S,c)>=huecos(c)});
  if(S.catan&&t.cam==null) o.push({k:'camino',tipo:'cam'});
  if(!t.fort&&!t.mej){ o.push({k:'muralla',tipo:'fort'}); o.push({k:'torre',tipo:'fort',edad:S.jug[j].edad<1}); } return o; }
function construir(S,j,i,k){ const o=opciones(S,j,i).find(x=>x.k===k); if(!o||o.lleno||o.edad) return null; const en=unidadEn(S,i); if(en&&en.j!==j) return null; if(k==='camino'){ const J=S.jug[j], ev=[{e:'obra',i,j,k}]; if(!puede(S,j,CAMINO.coste)) return null; paga(S,j,CAMINO.coste); S.tiles[i].cam=j; caminosP(S,ev); return ev; }
  const D=MEJ[k]||FORT[k]; if(!puede(S,j,D.coste)) return null; paga(S,j,D.coste); if(MEJ[k])S.tiles[i].mej=k; else S.tiles[i].fort={tipo:k,hp:D.hp,max:D.hp}; return [{e:'obra',i,j,k}]; }
function derribar(S,j,i){ if(duenoDe(S,i)!==j) return null; S.tiles[i].mej=null; S.tiles[i].fort=null; return [{e:'derrumbe',i}]; }
const costeNiv=c=>[14*c.niv,14*c.niv,c.niv>=3?30:0,8*c.niv];
function crecer(S,c){ if(c.niv>=4||!puede(S,c.j,costeNiv(c))) return null; paga(S,c.j,costeNiv(c)); c.niv++; c.hp+=6; reclama(S,c); return [{e:'crece',i:c.i,j:c.j}]; }
function investigar(S,j,k){ const J=S.jug[j],T=TEC[k]; if(J.tec[k]||J.edad<T.edad||!puede(S,j,costeTec(S,j,k))) return null; paga(S,j,costeTec(S,j,k)); J.tec[k]=1; if(k==='sillares')S.ciudades.forEach(c=>{if(c.j===j)c.hp+=8;}); return [{e:'tec',j,k}]; }
function subirEdad(S,j){ const J=S.jug[j],E=EDADES[J.edad+1]; if(!E||!puede(S,j,costeEdad(S,j))) return null; paga(S,j,costeEdad(S,j)); J.edad++; return [{e:'edad',j,n:J.edad}]; }
const CAMBIO=[20,10];
function cambiar(S,j,de,a){ const r=S.jug[j].res; if(de===a||r[de]<CAMBIO[0]) return null; r[de]-=CAMBIO[0]; r[a]+=razon(S,j); return [{e:'cambio',j}]; }
const puertos=(S,j)=>S.tiles.filter((t,i)=>t.mej==='puerto'&&duenoDe(S,i)===j).length;
const razon=(S,j)=>[10,15,18][Math.min(2,puertos(S,j))];
function maravilla(S,c){ if(S.modo==='asedio'||S.jug[c.j].edad<3||c.niv<3||c.mar||S.ciudades.some(x=>x.j===c.j&&x.mar)||!puede(S,c.j,MARAVILLA.coste)) return null; paga(S,c.j,MARAVILLA.coste); c.mar=MARAVILLA.turnos; return [{e:'maravilla',i:c.i,j:c.j}]; }

/* ---------- Turnos ---------- */
function disparos(S,j,ev){ const tiro=(i,r,d)=>{ const v=S.unidades.filter(u=>u.j!==j&&!enPaz(S,u.j,j)&&dist(S,u.i,i)<=r&&!(S.tiles[u.i].fort&&duenoDe(S,u.i)===u.j)&&!(ciudadEn(S,u.i)&&ciudadEn(S,u.i).j===u.j)).sort((a,b)=>a.hp-b.hp)[0]; if(!v) return; v.hp-=d; ev.push({e:'tiro',de:i,a:v.i,dano:d,j,contra:v.j}); if(v.hp<=0) baja(S,v,ev,{j,hp:0}); };
  for(const c of S.ciudades) if(c.j===j&&c.hp>0) tiro(c.i,2,1+c.niv);
  S.tiles.forEach((t,i)=>{ if(t.fort&&t.fort.tipo==='torre'&&duenoDe(S,i)===j) tiro(i,2,4); }); }
function finTurno(S){ const ev=[], j=S.actual; if(S.fin) return ev; if(!S.jug[j].barb) disparos(S,j,ev);
  const H=S.jug[j].tec.hospital?2:1; for(const u of S.unidades) if(u.j===j&&!u.mov&&!u.atq){ const c=ciudadEn(S,u.i); u.hp=Math.min(maxHpU(u),u.hp+H*(c?4:duenoDe(S,u.i)===j?2:1)); }
  for(const f of S.unidades) if(f.j===j&&f.tipo==='fraile') for(const n of vecinos(S,f.i)){ const v=unidadEn(S,n); if(v&&v.j===j) v.hp=Math.min(maxHpU(v),v.hp+3); }
  if(S.catan){ caminosP(S,ev); fin(S); if(S.fin) return ev; }
  do{ S.actual++; if(S.actual>=S.jug.length){S.actual=0;S.turno++;} }while(!S.jug[S.actual].vivo);
  inicio(S,S.actual,ev); return ev; }
function inicio(S,j,ev){ const J=S.jug[j];
  if(S.modo==='asedio'&&j===0&&S.turno>S.hasta){ S.fin={gana:0,mot:L('Has resistido los '+S.hasta+' turnos de asedio.','You held out for all '+S.hasta+' turns of the siege.')}; return; }
  for(const u of S.unidades) if(u.j===j){u.mov=false;u.atq=false;}
  if(J.barb){ ola(S,ev); return; }
  const g=ingresos(S,j); for(let k=0;k<4;k++) J.res[k]+=g[k]; cosecha(S,j,ev);
  if(J.res[0]<0){ J.res[0]=0; for(const u of S.unidades.filter(u=>u.j===j)) u.hp=Math.max(1,u.hp-2); ev.push({e:'hambre',j}); }
  for(const c of S.ciudades) if(c.j===j){ c.ent=0; if(!vecinos(S,c.i).some(n=>{const u=unidadEn(S,n);return u&&u.j!==j;})) c.hp=Math.min(maxHpC(S,c),c.hp+3);
    if(c.mar){ c.mar--; if(c.mar===0){ S.fin={gana:j,mot:j===0?L('Tu gran obra sigue en pie. El mundo se rinde ante ella.','Your wonder still stands. The world bows to it.'):L('La gran obra de '+J.nom+' ha resistido.','The wonder of '+J.nom+' has held.')}; return; } ev.push({e:'mar',j,i:c.i,q:c.mar}); } }
  if(j===0) S.tiles.forEach((t,i)=>{ if(t.fort&&t.fort.hp<t.fort.max&&!vecinos(S,i).some(n=>{const u=unidadEn(S,n);return u&&u.j!==duenoDe(S,i);})) t.fort.hp=Math.min(t.fort.max,t.fort.hp+2); }); }

/* ---------- Treguas ---------- */
const fuerza=(S,j)=>S.unidades.reduce((n,u)=>n+(u.j===j?UNI[u.tipo].atk*u.hp/10:0),0)+S.ciudades.filter(c=>c.j===j).length*2;
const costeTregua=S=>[0,0,25+15*S.jug[0].edad];
function tregua(S,j){ if(!S.jug[j].vivo||enPaz(S,0,j)||(S.enfado[j]||0)>S.turno||!puede(S,0,costeTregua(S))) return null; if(S.jug.filter(x=>x.vivo&&!x.barb).length<3) return {no:L('Sois los últimos en pie: no hay tregua que valga.','You two are the last ones standing: no truce now.')};
  S.enfado[j]=S.turno+4; if(fuerza(S,j)>1.7*fuerza(S,0)) return {no:S.jug[j].nom+L(' se ve más fuerte que tú y la rechaza.',' feels stronger than you and refuses.')}; if(S.ciudades.filter(c=>c.j===0).length>=meta(S)*.7) return {no:S.jug[j].nom+L(' teme tu dominio y la rechaza.',' fears your power and refuses.')};
  paga(S,0,costeTregua(S)); S.paz[clave(0,j)]=S.turno+8; S.enfado[j]=S.turno+14; return {si:L('Tregua con '+S.jug[j].nom+' durante 8 turnos.','Truce with '+S.jug[j].nom+' for 8 turns.')}; }

/* ---------- Asedio ---------- */
const LADOS=['norte','este','sur','oeste'];
const cadaOla=S=>S.dif>1?2:3, finOlas=S=>S.hasta-4; // la última oleada llega con tiempo de combatir
function prepOla(S,t){ const n=Math.round((2+t*(.38+.1*S.dif))*(S.olaK||1)*(S.dif?1:.8)*(t+cadaOla(S)>finOlas(S)?1.4:1)); const lados=[ri(S,4)]; if(t>=7&&rnd(S)<.35+S.dif*.2){const o=(lados[0]+1+ri(S,3))%4; lados.push(o);} S.prox={t,n,lados}; }
function ola(S,ev){ const P=S.prox; if(!P||S.turno<P.t) return; const {W,H}=S, en={0:i=>((i/W)|0)<=1,1:i=>i%W>=W-2,2:i=>((i/W)|0)>=H-2,3:i=>i%W<=1}; const cap=componente(S,S.ciudades[0].i);
  for(let k=0;k<P.n;k++){ const L=P.lados[k%P.lados.length]; const f=[...cap].filter(i=>en[L](i)&&!unidadEn(S,i)&&duenoDe(S,i)<0); if(!f.length) continue; const q=S.turno/S.hasta,x=rnd(S); const tipo=q>=.4&&k%5===4?'catapulta':q>=.58&&x<.3?'espada':q>=.3&&x<.5?'jinete':x<.72?'lancero':'arquero'; const u=crea(S,1,tipo,f[ri(S,f.length)]); u.mov=u.atq=false; }
  S.jug[1].tec=S.turno>=14&&S.dif>0?{malla:1,flechas:1}:{}; ev.push({e:'ola',lados:P.lados,n:P.n}); if(S.turno+cadaOla(S)<=finOlas(S)) prepOla(S,S.turno+cadaOla(S)); else S.prox=null; }

/* ---------- Enigmas: tomar la ciudad en un turno ---------- */
function enigma(E,tema){ const W=7,H=8, S={v:2,tema,paz:{},enfado:{},rng:1,W,H,modo:'enigma',dif:1,mision:-1,turno:1,actual:0,sig:99,fin:null,prox:null,hasta:0,stats:{bajas:0,perdidas:0,tomadas:0},expl:Array(W*H).fill(1),
  tiles:[...E.m].map(z=>({t:{'.':'llano',b:'bosque',c:'colina',m:'monte','~':'agua','#':'llano'}[z],oro:0,mej:null,fort:z==='#'?{tipo:'muralla',hp:E.hm,max:16}:null,c:-1})),
  ciudades:[{id:0,i:E.c[0],j:1,nom:'',niv:E.c[1],hp:E.c[2],cap:true,ent:0,mar:0}],
  unidades:E.u.map((u,k)=>({id:k+1,j:u[0],tipo:u[1],i:u[2],hp:u[3],mov:false,atq:false,vet:false,bajas:0})),
  jug:[0,1].map(j=>({id:j,nom:'',casa:j,bon:null,hum:!j,res:[0,0,0],edad:3,tec:{},vivo:true,mult:1}))}; for(const i of radio(S,E.c[0],2)) S.tiles[i].c=0; return S; }

const M={MULT,fuerza,EF,EFM,CAMINO,migra,gloria,desglose,metaG,red,razon,puertos,enigma,enPaz,tregua,costeTregua,costeTec,costeEdad,edadU,tipos,UNI,MEJ,FORT,EDADES,TEC,MARAVILLA,REINOS,LADOS,nueva,vecinos,dist,radio,pisable,unidadEn,unidad,ciudadEn,duenoDe,maxHpC,maxHpU,huecos,usados,puede,ingresos,rinden,puntos,alcance,ruta,mover,ataqueU,defensaU,defCiudad,objetivo,pronostico,atacar,entrenar,opciones,construir,derribar,costeNiv,crecer,investigar,subirEdad,maravilla,cambiar,CAMBIO,finTurno,visible,explora,meta,rnd,ri,libreJunto};
if(typeof module!=='undefined') module.exports=M; else root.M=M;
})(typeof self!=='undefined'?self:this);
