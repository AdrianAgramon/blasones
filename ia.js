// Blasones · inteligencia de los reinos rivales. Generador: entrega los sucesos de uno en uno para animarlos.
(function (root) {
'use strict';
const M=typeof module!=='undefined'?require('./motor.js'):root.M;
const {UNI,MEJ,TEC,EDADES}=M;
const LL=['granja','serreria','mina','cantera'];
function campo(S,meta){ const d=new Float32Array(S.tiles.length).fill(999), q=[meta]; d[meta]=0;
  while(q.length){ let b=0; for(let k=1;k<q.length;k++) if(d[q[k]]<d[q[b]])b=k; const i=q.splice(b,1)[0]; for(const n of M.vecinos(S,i)){ const t=S.tiles[n]; if(!M.pisable(t)) continue; const c=d[i]+(t.cam!=null&&S.tiles[i].cam!=null?.5:t.t==='llano'?1:1.7)+(t.fort?2:0); if(c<d[n]-.01){d[n]=c; if(!q.includes(n))q.push(n);} } } return d; }
const amenazas=(S,j,r)=>S.ciudades.filter(c=>c.j===j).map(c=>{ const v=S.unidades.filter(u=>u.j!==j&&!M.enPaz(S,u.j,j)&&M.dist(S,u.i,c.i)<=r), d=v.length&&campo(S,c.i); return {c,n:v.filter(u=>M.dist(S,u.i,c.i)<=UNI[u.tipo].alc||(d[u.i]<=r*2&&!M.ciudadEn(S,u.i)&&!S.tiles[u.i].fort)).length}; }).filter(x=>x.n).sort((a,b)=>b.n-a.n);

function elige(S,j){ const J=S.jug[j], mias=S.unidades.filter(u=>u.j===j), n={}; mias.forEach(u=>n[u.tipo]=(n[u.tipo]||0)+1);
  const cs=S.ciudades.filter(c=>c.j===j); const cerca=S.unidades.filter(u=>u.j!==j&&cs.some(c=>M.dist(S,c.i,u.i)<=8)); const e={}; cerca.forEach(u=>e[u.tipo]=(e[u.tipo]||0)+1); const T=cerca.length||1;
  const p={lancero:1+2.2*(e.jinete||0)/T, arquero:1.1+1.1*((e.lancero||0)+(e.espada||0))/T, jinete:.9+1.6*((e.arquero||0)+(e.catapulta||0))/T, espada:1.9, catapulta:1.5, fraile:.7, shinobi:1.1};
  return M.tipos(S).filter(k=>M.edadU(S,j,k)<=J.edad).map(k=>[k,p[k]/(1+(n[k]||0)*(k==='catapulta'?1.3:.45))*(M.puede(S,j,UNI[k].coste)?1:.55)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]); }

function vias(S,j){ const cap=S.ciudades.find(c=>c.j===j&&c.cap); if(!cap) return null; const d=campo(S,cap.i); for(const c of S.ciudades.filter(c=>c.j===j&&c!==cap).sort((a,b)=>d[a.i]-d[b.i])){ let i=c.i,g=0; while(i!==cap.i&&g++<40){ i=M.vecinos(S,i).filter(n=>M.pisable(S.tiles[n])).sort((a,b)=>d[a]-d[b])[0]; if(i==null) break; if(i!==cap.i&&S.tiles[i].cam==null&&!M.ciudadEn(S,i)){ const ev=M.construir(S,j,i,'camino'); if(ev) return ev; } } }
  for(let i=0;i<S.tiles.length;i++) if(S.tiles[i].cam==null&&M.duenoDe(S,i)===j&&M.vecinos(S,i).some(n=>S.tiles[n].cam===j||n===cap.i)){ const ev=M.construir(S,j,i,'camino'); if(ev) return ev; } return null; }
const RIT=[{ed:[8,20,34],q:0,via:0},{ed:[6,15,26],q:.5,via:1},{ed:[5,13,23],q:1,via:1}], ORT=['arado','hachas','picos','malla','flechas','sillares','forja','herraduras','hospital','caminos'];
function* reino(S,j){ const J=S.jug[j], D=RIT[S.dif]; let vi=0;
  for(let g=0;g<18;g++){ const cs=S.ciudades.filter(c=>c.j===j); if(!cs.length) return; const ing=M.ingresos(S,j), nu=S.unidades.filter(u=>u.j===j).length, am=amenazas(S,j,3); let ev=null;
    const quiero=Math.round(2+cs.length*1.2+Math.min(4,S.turno/8)+D.q), come=ing[0]>1||J.res[0]>25+nu*2;
    // la próxima época se ahorra aparte: solo se gasta lo que sobra de ella
    const co=M.costeEdad(S,j), toca=!!co&&S.turno>=D.ed[J.edad], res=toca&&!am.length&&nu>cs.length*.7?co:null, sobra=k=>J.res[k]-(res&&res[k]||0), cabe=c=>!res||c.every((x,k)=>!x||sobra(k)>=x);
    for(let k=0;k<12;k++){ const q=[0,1,2,3].sort((a,b)=>sobra(a)*(a===3?1.5:1)-sobra(b)*(b===3?1.5:1)); if(res?sobra(q[0])<0&&sobra(q[3])>=20:J.res[q[3]]>85&&J.res[q[0]]<60) M.cambiar(S,j,q[3],q[0]); else break; }
    const alista=(lista,libre)=>{ if(!come) return null; const tipos=elige(S,j); for(const c of lista) for(const t of tipos.slice(0,am.length?5:2)){ if(!libre&&!cabe(UNI[t].coste)) continue; const r=M.entrenar(S,c,t); if(r) return r; } return null; };
    if(am.length) ev=alista(am.map(x=>x.c),1);
    if(!ev&&toca&&nu>=2) ev=M.subirEdad(S,j);
    if(!ev&&nu<=cs.length*.7) ev=alista(cs,1);
    if(!ev&&J.res[1]>=8){ // mejoras: la materia de la que ando más corto
      const nec=[ing[0]/1.1,ing[1],ing[2]*1.15,ing[3]*1.7+1]; const orden=LL.slice().sort((a,b)=>nec[LL.indexOf(a)]-nec[LL.indexOf(b)]); if(S.turno>12&&!M.puertos(S,j)) orden.push('puerto');
      fuera: for(const k of orden) if(cabe(MEJ[k].coste)) for(const c of cs){ if(M.usados(S,c)>=M.huecos(c)) continue; for(const i of M.radio(S,c.i,2)) if(S.tiles[i].c===c.id&&!S.tiles[i].mej&&MEJ[k].en(S.tiles[i])){ ev=M.construir(S,j,i,k); if(ev) break fuera; } } }
    if(!ev&&nu<quiero*(res?.8:1)) ev=alista(cs.slice().sort((a,b)=>(b.cap?1:0)-(a.cap?1:0)));
    if(!ev) for(const c of cs.slice().sort((a,b)=>a.niv-b.niv)) if(c.niv<4&&cabe(M.costeNiv(c))&&(ev=M.crecer(S,c))) break;
    if(!ev&&S.catan&&vi<2&&S.ruta!==j&&D.via&&S.turno>6&&J.res[1]>=20&&J.res[3]>=10&&cabe(M.CAMINO.coste)){ ev=vias(S,j); vi++; }
    if(!ev) for(const k of ORT) if(!J.tec[k]&&cabe(M.costeTec(S,j,k))&&(ev=M.investigar(S,j,k))) break;
    if(!ev&&J.edad>=3) for(const c of cs) if((ev=M.maravilla(S,c))) break;
    if(!ev&&nu<quiero*1.5&&J.res.reduce((a,b)=>a+b,0)>150) ev=alista(cs);
    if(!ev) return; yield ev; } }

function metaDe(S,j){ const cs=S.ciudades.filter(c=>c.j===j), us=S.unidades.filter(u=>u.j===j); let b=null,bs=1e9; for(const c of S.ciudades) if(c.j!==j&&!M.enPaz(S,c.j,j)){ const d1=cs.length?Math.min(...cs.map(x=>M.dist(S,x.i,c.i))):0, d2=us.length?us.reduce((a,u)=>a+M.dist(S,u.i,c.i),0)/us.length:0; const def=S.unidades.filter(u=>u.j===c.j&&u.j>=0&&M.dist(S,u.i,c.i)<=2).length; const s=d1+d2*.6+def*1.1+(c.j<0?-3:0)-(c.mar?8:0)+c.hp*.05; if(s<bs){bs=s;b=c;} } return b; }

function* tropas(S,j){ const J=S.jug[j], barb=J.barb; const orden={catapulta:0,fraile:5,shinobi:2,arquero:1,jinete:2,espada:3,lancero:4};
  const lista=S.unidades.filter(u=>u.j===j).sort((a,b)=>orden[a.tipo]-orden[b.tipo]).map(u=>u.id); const campos={}; const cam=i=>campos[i]||(campos[i]=campo(S,i));
  let meta=barb?null:metaDe(S,j); const cap=S.ciudades.find(c=>c.j===j&&c.cap); let guardia=-1; const asalto=meta&&S.unidades.filter(u=>u.j===j&&M.dist(S,u.i,meta.i)<=4).length>=4;
  const sitio=cap?S.unidades.filter(x=>x.j!==j&&!M.enPaz(S,x.j,j)&&M.dist(S,x.i,cap.i)<=3).length:0; if(cap&&(lista.length>4||sitio)){ const g=S.unidades.filter(u=>u.j===j&&u.tipo!=='catapulta').sort((a,b)=>M.dist(S,a.i,cap.i)-M.dist(S,b.i,cap.i))[0]; if(g)guardia=g.id; }
  const van={}, aldeas=()=>S.ciudades.filter(c=>c.j<0&&(van[c.id]||0)<3);
  for(const id of lista){ if(S.fin) return; const u=M.unidad(S,id); if(!u) continue; const al=M.alcance(S,u), A=UNI[u.tipo]; const enem=S.unidades.filter(x=>x.j!==j&&!M.enPaz(S,x.j,j));
    const peligro=i=>enem.reduce((a,x)=>{const d=M.dist(S,x.i,i),r=UNI[x.tipo]; return a+(d<=r.alc+r.mov?(d<=r.alc?1.4:.7)*r.atk/3:0);},0);
    // 1. entrar en una ciudad indefensa
    let hecho=false; if(A.alc===1) for(const c of S.ciudades) if(c.j!==j&&c.hp<=0&&al.has(c.i)&&!al.get(c.i).paso){ const ev=M.mover(S,u,c.i); if(ev){yield ev;hecho=true;break;} } if(hecho) continue;
    // 2. mejor ataque
    let mj=null,ms=.8+(S.dif===0&&!barb?1.2:0); const pos=u.tipo==='catapulta'?[u.i]:[...al.keys()].filter(i=>i===u.i||!al.get(i).paso);
    const obj=new Set(enem.map(x=>x.i)); S.ciudades.forEach(c=>{if(c.j!==j&&c.hp>0)obj.add(c.i);}); S.tiles.forEach((t,i)=>{if(t.fort&&M.duenoDe(S,i)!==j)obj.add(i);});
    for(const i of pos){ const pel=peligro(i); for(const t of obj){ if(M.dist(S,i,t)>A.alc) continue; const p=M.pronostico(S,u,t,i); if(!p) continue; let s;
        if(p.convierte) s=14+UNI[p.o.u.tipo].atk; else if(p.o.k==='unidad') s=p.dano*(1+UNI[p.o.u.tipo].atk*.12)+(p.mata?7:0);
        else if(p.o.k==='ciudad'){ s=p.dano*1.25+(p.mata&&A.alc===1&&!M.unidadEn(S,t)?40:p.mata?8:0)+(p.o.c.mar?6:0); if(meta&&p.o.c!==meta&&p.o.c.j>=0) s*=.7; }
        else s=p.dano*.35+(p.mata?2:0)+(asalto&&S.tiles[t].c===meta.id?p.dano*.35+2.5:0);
        s-=p.ret*.95+(p.muere?9:0)+pel*(A.alc>1?.7:.35)*(barb?.3:1); if(S.tiles[i].t!=='llano') s+=.4; if(A.alc>1) s+=M.dist(S,i,t)*.3; if(id===guardia&&i!==cap.i) s-=sitio>1||cap.hp<14?9:M.dist(S,i,cap.i)>2?6:0;
        if(s>ms){ms=s;mj={i,t};} } }
    if(mj){ if(mj.i!==u.i){ const ev=M.mover(S,u,mj.i); if(ev) yield ev; } const ev=M.atacar(S,u,mj.t); if(ev) yield ev; continue; }
    // 3. moverse
    let dest=null, para=0;
    if(barb){ const cs=S.ciudades.filter(c=>c.j!==j).sort((a,b)=>M.dist(S,u.i,a.i)-(a.cap?2:0)-M.dist(S,u.i,b.i)+(b.cap?2:0)); dest=cs[0]&&cs[0].i; }
    else { const am=amenazas(S,j,3).filter(x=>M.dist(S,u.i,x.c.i)<=7).sort((a,b)=>M.dist(S,u.i,a.c.i)-M.dist(S,u.i,b.c.i))[0];
      if(u.hp<=4){ const c=S.ciudades.filter(c=>c.j===j).sort((a,b)=>M.dist(S,u.i,a.i)-M.dist(S,u.i,b.i))[0]; if(c){dest=c.i;} }
      else if(id===guardia) dest=cap.i; else if(am) dest=am.c.i;
      else if(meta){ let mt=meta; if(!barb){ const v=aldeas().sort((a,b)=>cam(a.i)[u.i]-cam(b.i)[u.i])[0]; if(v&&cam(v.i)[u.i]<=9&&u.tipo!=='catapulta'){ mt=v; van[v.id]=(van[v.id]||0)+1; } } dest=mt.i; const f=cam(dest), cerca=S.unidades.filter(x=>x.j===j&&f[x.i]<=6.5).length, def=mt.j<0?0:S.unidades.filter(x=>x.j===mt.j&&M.dist(S,x.i,mt.i)<=3).length; const hace=mt.j<0?(mt.hp>6?2:1):Math.min(6,3+Math.ceil(def*.8)); if(cerca<hace&&S.turno%11<8) para=4.5; } }
    if(dest==null) continue; const f=cam(dest); let bi=u.i,bv=Math.max(f[u.i],para)+(M.unidadEn(S,u.i)&&0);
    for(const i of al.keys()){ if(i===u.i||al.get(i).paso) continue; const v=Math.max(f[i],para)+peligro(i)*(A.alc>1?(barb?.4:.8):barb?0:.25)-(S.tiles[i].t!=='llano'?.2:0); if(v<bv-.05){bv=v;bi=i;} }
    if(bi!==u.i){ const ev=M.mover(S,u,bi); if(ev) yield ev; const q=u.tipo!=='catapulta'&&!u.atq&&M.unidad(S,id); if(q&&!barb) {} } } }

function* turno(S){ const j=S.actual, J=S.jug[j]; if(!J.barb) yield* reino(S,j); yield* tropas(S,j); if(!J.barb&&!S.fin) yield* reino(S,j); }
const IA={turno}; if(typeof module!=='undefined') module.exports=IA; else root.IA=IA;
})(typeof self!=='undefined'?self:this);
