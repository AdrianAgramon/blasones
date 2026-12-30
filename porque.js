// Blasones · por qué se resuelve un enigma. Repite la jugada con las reglas del juego y comprueba qué habría fallado sin cada paso.
(function(root){
'use strict';
const nodo=typeof module!=='undefined', M=nodo?require('./motor.js'):root.M, L=root.L||(a=>a);
const CD=S=>S.ciudades[0], gana=S=>!!(S.fin&&S.fin.gana===0);
const clon=S=>({...S,stats:{...S.stats},jug:S.jug.map(j=>({...j,res:j.res.slice()})),unidades:S.unidades.map(u=>({...u})),ciudades:S.ciudades.map(c=>({...c})),tiles:S.tiles.map(t=>t.fort?{...t,fort:{...t.fort}}:t)});
const nom=t=>M.UNI[t].nom.toLowerCase(), y=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+L(' y ',' and ')+a[a.length-1];
const cuerpo=t=>M.UNI[t].alc===1;
const an=s=>(/^[aeiou]/i.test(s)?'an ':'a ')+s, cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const plural=t=>{ const n=nom(t); if(root.IDIOMA==='en') return /man$/.test(n)?n.slice(0,-3)+'men':/ashigaru|samurai$|shinobi/.test(n)?n:n+'s'; return n==='tercio viejo'?'tercios viejos':n==='jinete samurái'?'jinetes samuráis':n==='samurái'?'samuráis':n==='cañón'?'cañones':n==='cañón ōzutsu'?'cañones ōzutsu':/^(ashigaru|shinobi)$/.test(n)?n:n+'s'; };



/* Prueba una jugada [tropa, casilla a la que va, casilla que ataca o -1]. Si no se puede, dice por qué. */
function prueba(S,a){ const u=M.unidad(S,a[0]); if(!u||u.j) return {no:'falta'}; if(u.atq) return {no:'gastada'}; const r={u:{...u},de:u.i,a:a[1],b:a[2],ruta:[u.i]};
  if(a[1]!==u.i){ const al=M.alcance(S,u), d=al.get(a[1]); if(!d||d.paso||(u.tipo==='catapulta'&&a[2]>=0)) return {no:'llega',u:r.u,a:a[1]}; r.ruta=M.ruta(al,a[1]); }
  if(a[2]>=0){ const o=M.objetivo(S,0,a[2]); if(!o) return {no:'vacio',u:r.u}; const p=M.pronostico(S,u,a[2],a[1]); if(!p) return {no:'alcance',u:r.u,o:{k:o.k,u:o.u&&{...o.u}}}; r.p={...p,o:{k:p.o.k,u:p.o.u&&{...p.o.u}}}; }
  return r; }
function aplica(S,a){ const u=M.unidad(S,a[0]); if(a[1]!==u.i) M.mover(S,u,a[1]); if(a[2]>=0&&!S.fin) M.atacar(S,u,a[2]); return S; }
/* Junta «moverse» y «atacar» de una misma tropa cuando van seguidos */
function junta(P){ const o=[]; for(const a of P){ const z=o[o.length-1]; if(z&&z[0]===a[0]&&z[2]<0) o[o.length-1]=[a[0],a[1],a[2]]; else o.push(a.slice()); } return o; }
function corre(S0,P){ let S=clon(S0); const F=[]; for(const a of P){ if(gana(S)) break; const r=prueba(S,a); if(r.no) return {no:r,F}; const antes=S; S=aplica(clon(S),a); F.push({...r,antes,S}); } return {F,S,gana:gana(S)}; }

/* Todas las jugadas posibles, para demostrar que una alternativa ya no lleva a ninguna parte */
function acciones(S){ const o=[], cd=CD(S).i; for(const u of S.unidades){ if(u.j||u.atq) continue; const al=M.alcance(S,u), alc=M.UNI[u.tipo].alc, c=al.get(cd); if(c&&!c.paso) o.push([u.id,cd,-1]); const pos=u.tipo==='catapulta'?(u.mov?[]:[u.i]):[...al.keys()].filter(i=>i===u.i||!al.get(i).paso); for(let t=0;t<S.tiles.length;t++){ if(!M.objetivo(S,0,t)) continue; for(const i of pos) if(i!==t&&M.dist(S,i,t)<=alc&&M.pronostico(S,u,t,i)) o.push([u.id,i,t]); } } return o; }
const llave=S=>S.unidades.map(u=>u.id+':'+u.j+u.i+'.'+u.hp+(u.atq?'x':'')).sort().join()+'|'+CD(S).hp+'|'+S.tiles.map((t,i)=>t.fort?i+'f'+t.fort.hp:'').join('');
function sinSalida(S0,tope){ const v=new Set(); let n=0, roto=false; const f=S=>{ if(gana(S)) return true; if(roto) return false; const k=llave(S); if(v.has(k)) return false; v.add(k); if(++n>tope){roto=true;return false;} for(const a of acciones(S)) if(f(aplica(clon(S),a))) return true; return false; }; const g=f(S0); return !g&&!roto; }

/* Lo mejor que otra tropa libre podría hacerle al mismo blanco en ese momento */
function otras(S,id,b){ const o=[]; for(const v of S.unidades){ if(v.j||v.atq||v.id===id) continue; const al=M.alcance(S,v), pos=v.tipo==='catapulta'?(v.mov?[]:[v.i]):[...al.keys()].filter(i=>i===v.i||!al.get(i).paso); let m=null; for(const i of pos){ if(i===b) continue; const p=M.pronostico(S,v,b,i); if(p&&(!m||(p.mata||p.convierte?99:p.dano)>(m.p.mata||m.p.convierte?99:m.p.dano))) m={v,i,p}; } if(m) o.push(m); } return o; }

/* Lo que se sabe antes de tocar nada: quién puede entrar y quién puede con la ciudad */
function candado(E,S0){ const cd=E.c[0], H=E.c[2], g0=S0.unidades.find(u=>u.j&&u.i===cd), mios=S0.unidades.filter(u=>!u.j), o=[], V=clon(S0); V.unidades=V.unidades.filter(u=>!u.j); V.tiles=V.tiles.map(t=>t.fort?{...t,fort:null}:t); CD(V).hp=0; const llega=(u,d)=>{ const Z={...V,unidades:[{...u}]}, al=M.alcance(Z,Z.unidades[0]); return [...al.keys()].some(i=>M.dist(Z,i,cd)<=d); };
  const F0=clon(S0);
  o.push(g0?L('La ciudad tiene '+H+' de vida y dentro hay un '+nom(g0.tipo)+' con '+g0.hp+'. Hacen falta tres cosas, en este orden: dejar la ciudad a cero, quitar de en medio al de dentro y entrar cuerpo a cuerpo.','The city has '+H+' health and there is '+an(nom(g0.tipo))+' inside with '+g0.hp+'. Three things are needed, in this order: bring the city to zero, remove the troop inside and walk in with a melee troop.'):L('La ciudad tiene '+H+' de vida y nadie dentro. Hacen falta dos cosas: dejarla a cero y entrar cuerpo a cuerpo.','The city has '+H+' health and nobody inside. Two things are needed: bring it to zero and walk in with a melee troop.'));
  const dan=mios.map(u=>{ const pos=u.tipo==='catapulta'?[u.i]:(()=>{ const Z={...V,unidades:[{...u}]}; return [...M.alcance(Z,Z.unidades[0]).keys()].filter(i=>i!==cd); })(); let d=0; for(const i of pos){ const p=M.dist(F0,i,cd)<=M.UNI[u.tipo].alc&&M.pronostico(F0,F0.unidades.find(v=>v.id===u.id),cd,i); if(p&&p.o.k==='ciudad') d=Math.max(d,p.bruto); } return {u,d}; });
  const ca=dan.filter(z=>z.u.tipo==='catapulta'&&z.d), rs=dan.filter(z=>z.u.tipo!=='catapulta').reduce((a,z)=>a+z.d,0), solo=dan.filter(z=>z.d>=H), top=dan.reduce((a,z)=>z.d>a.d?z:a);
  if(ca.length&&rs<H) o.push(ca.length>1?L('Sin los cañones no se derriba: el resto de tus tropas suma como mucho '+rs+'.','Without the cannons it cannot fall: all your other troops add up to '+rs+' at most.'):ca[0].d>=H?L('Solo el cañón puede con la ciudad: el resto de tus tropas suma como mucho '+rs+'. Guarda ese disparo para la ciudad.','Only the cannon can bring the city down: all your other troops add up to '+rs+' at most. Save that shot for the city.'):L('Sin el cañón no se derriba: el resto de tus tropas suma como mucho '+rs+'.','Without the cannon it cannot fall: all your other troops add up to '+rs+' at most.'));
  else if(!solo.length) o.push(L('Nadie la derriba de un golpe: el más fuerte, tu '+nom(top.u.tipo)+', le quita '+top.d+'. Hay que sumar.','Nobody can bring it down in one blow: the strongest, your '+nom(top.u.tipo)+', takes '+top.d+'. The blows must add up.'));
  else if(solo.length===1) o.push(L('Solo tu '+nom(solo[0].u.tipo)+' la derriba de un golpe.','Only your '+nom(solo[0].u.tipo)+' can bring it down in one blow.'));
  const me=mios.filter(u=>cuerpo(u.tipo)&&u.tipo!=='fraile'), en=me.filter(u=>llega(u,1)), igual=t=>mios.filter(u=>u.tipo===t).length>1;
  if(en.length===1){ const u=en[0]; o.push(L((igual(u.tipo)?'Solo uno de tus '+plural(u.tipo)+' llega a la ciudad en un turno':'Solo tu '+nom(u.tipo)+' llega a la ciudad en un turno')+': tiene que ser quien entre, y los demás le abren camino.',(igual(u.tipo)?'Only one of your '+plural(u.tipo)+' can reach the city this turn':'Only your '+nom(u.tipo)+' can reach the city this turn')+': it has to be the one that goes in, and the others clear its way.')); }
  else if(en.length===2&&me.length>2||en.length===2&&mios.length>3) o.push(en[0].tipo===en[1].tipo?L('Para entrar solo valen tus dos '+plural(en[0].tipo)+': guarda uno para el final.','Only your two '+plural(en[0].tipo)+' can go in: keep one for the end.'):L('Para entrar solo valen tu '+nom(en[0].tipo)+' y tu '+nom(en[1].tipo)+': guarda uno para el final.','Only your '+nom(en[0].tipo)+' and your '+nom(en[1].tipo)+' can go in: keep one for the end.'));
  return o; }
function explica(E,tema,pasos){
  const S0=M.enigma(E,tema), cd=E.c[0], P=junta(pasos.map(q=>q[1]===cd?[q[0],cd,-1]:q)), real=corre(S0,P); if(!real.gana) return null; P.length=real.F.length;
  // Pasos que sobran: sin ellos también se gana
  const sobra=new Set(); for(let k=0;k<P.length;k++){ const r=corre(S0,P.filter((_,i)=>i!==k&&!sobra.has(i))); if(r.gana) sobra.add(k); }
  const idx=P.map((_,k)=>k).filter(k=>!sobra.has(k)), Q=idx.map(k=>P[k]), F=corre(S0,Q).F, N=Q.length, num=j=>idx[j]+1;
  const g0=S0.unidades.find(u=>u.j&&u.i===cd), H=E.c[2], mios=S0.unidades.filter(u=>!u.j);
  const quien=(u,q)=>{ const h=S0.unidades.find(v=>v.id===u.id); return h&&h.i===cd&&g0&&u.id===g0.id?L(nom(u.tipo)+' de dentro',nom(u.tipo)+' inside'):q||S0.unidades.filter(v=>v.j&&v.tipo===u.tipo).length<2?L(nom(u.tipo)+' enemigo','enemy '+nom(u.tipo)):S0.unidades.filter(v=>v.j&&v.tipo===u.tipo&&v.hp===h.hp).length>1?L(nom(u.tipo)+' enemigo marcado en el mapa','enemy '+nom(u.tipo)+' marked on the map'):L(nom(u.tipo)+' enemigo que empezó con '+h.hp,'enemy '+nom(u.tipo)+' that started with '+h.hp); };
  const paso=j=>L('tu '+nom(F[j].u.tipo)+' (paso '+num(j)+')','your '+nom(F[j].u.tipo)+' (step '+num(j)+')');

  /* Qué se rompe después si se quita el paso k */
  function sin(k){ let S=clon(F[k].antes); for(let j=k+1;j<N;j++){ const f=F[j], r=prueba(S,Q[j]); if(r.no) return {j,no:r.no,S,r}; if(f.p){ if(r.p.o.k!==f.p.o.k||(f.p.o.u&&r.p.o.u.id!==f.p.o.u.id)) return {j,no:'tapado',S,r}; if(f.p.mata&&!r.p.mata) return {j,no:'corta',S,r,q:r.p.hp-r.p.dano}; if(r.p.muere) return {j,no:'muere',S,r}; } aplica(S,Q[j]); if(gana(S)) return {no:'nada'}; } return {no:'final',S}; }

  function motivo(k){ const f=F[k], x=sin(k), o=f.p&&f.p.o, b=o&&o.u, el=b?L('el ','the ')+quien(b):''; if(k===N-1) return remate(k);
    const cae=o&&(f.p.mata||f.p.convierte);
    if(x.no==='llega'){ const J=paso(x.j), ent=Q[x.j][1]===cd;
      if(!o) return L('Así deja libre su casilla para '+J+'.','This frees its tile for '+J+'.');
      if(o.k==='ciudad') return L('Con la ciudad en pie no puede entrar nadie: '+J+' se habría quedado a las puertas.','While the city still stands nobody can enter: '+J+' would have been stuck outside.');
      if(o.k==='fort') return L('La muralla cerraba el paso a '+J+'.','The wall was blocking '+J+'.');
      if(b.i===cd) return L('Con '+el+', la ciudad sigue ocupada y '+J+' no puede entrar.','With '+el+', the city is still held and '+J+' cannot enter.');
      if(F[x.j].ruta.includes(b.i)) return L('Estaba justo en el camino de '+J+'.','It stood right in the way of '+J+'.');
      return ent?L('Al pasar junto a un enemigo, una tropa se para en seco: con ese '+nom(b.tipo)+' ahí, '+J+' no llegaba a la ciudad.','A troop that steps next to an enemy stops dead: with that '+nom(b.tipo)+' there, '+J+' could not reach the city.'):L('Al pasar junto a un enemigo, una tropa se para en seco: con ese '+nom(b.tipo)+' ahí, '+J+' no llegaba a su sitio.','A troop that steps next to an enemy stops dead: with that '+nom(b.tipo)+' there, '+J+' could not get into position.'); }
    if(x.no==='tapado'||x.no==='alcance'&&o&&o.k!=='unidad'){ const J=L('el paso '+num(x.j),'step '+num(x.j)), w=F[x.j].p.o.u; return o.k==='fort'?L('Una tropa tras una muralla es intocable: primero la muralla y después '+J+'.','A troop behind a wall cannot be hurt: first the wall, then '+J+'.'):L('Mientras la ciudad tenga vida, '+(w?'el '+quien(w):'quien está dentro')+' es intocable. Por eso va antes que '+J+'.','While the city has health left, '+(w?'the '+quien(w):'whoever is inside')+' cannot be touched. That is why it comes before '+J+'.'); }
    if(x.no==='alcance'&&b) return L('El fraile solo convierte a quien tiene 4 de vida o menos: había que herirlo antes del paso '+num(x.j)+'.','The friar only converts troops with 4 health or less: it had to be wounded before step '+num(x.j)+'.');
    if(x.no==='corta'){ const c=F[x.j].p.o; if(o&&o.k===c.k&&(c.k!=='unidad'||c.u.id===b.id)) return suma(k,x.j,x.r.p); return L('Sin este paso, el golpe del paso '+num(x.j)+' no habría bastado.','Without this, the blow in step '+num(x.j)+' would not have been enough.'); }
    if(x.no==='muere') return L('Sin esto, '+paso(x.j)+' habría muerto en el intento.','Without this, '+paso(x.j)+' would have died trying.');
    if(x.no==='final'&&o) return L('Sin esto, la ciudad habría aguantado.','Without this, the city would have held.');
    return cae?'':L('Prepara el paso siguiente.','It sets up the next step.'); }
  const dicha=new Set();
  function suma(k,j,q){ const o=F[k].p.o, mismo=f=>f.p&&f.p.o.k===o.k&&(o.k!=='unidad'||f.p.o.u.id===o.u.id)&&(o.k!=='fort'||f.b===F[k].b), g=F.filter(mismo).map(f=>f.p.dano), T=g.reduce((a,b)=>a+b,0), c=o.k+(o.u?o.u.id:F[k].b), ya=dicha.has(c); dicha.add(c);
    return ya?L('Otro golpe de la misma suma: sin él, el paso '+num(j)+' solo quitaría '+q.dano+' de '+q.hp+'.','Another blow of the same sum: without it, step '+num(j)+' would only take '+q.dano+' of '+q.hp+'.'):L('Hay que sumar golpes: '+g.join(' + ')+' = '+T+'. Sin este, el paso '+num(j)+' solo quitaría '+q.dano+' de '+q.hp+'.','The blows add up: '+g.join(' + ')+' = '+T+'. Without this one, step '+num(j)+' would only take '+q.dano+' of '+q.hp+'.'); }
  function remate(k){ const f=F[k], o=f.p&&f.p.o; if(!o) return L('La ciudad ya no tiene vida ni nadie dentro: basta con pisarla.','The city has no health and nobody inside: stepping in is enough.');
    if(o.k==='ciudad') return L('Es una tropa cuerpo a cuerpo: al dejar la ciudad a cero, entra en ella.','It is a melee troop: when it brings the city to zero, it walks in.');
    return b0(o)?L('Al acabar cuerpo a cuerpo con quien está dentro, ocupa su sitio: la ciudad cae.','A melee troop that beats whoever is inside takes its place: the city falls.'):''; }
  const b0=o=>o.k==='unidad'&&o.u.i===cd;

  /* Por qué esa tropa y no otra */
  function eleccion(k){ const f=F[k], t=f.u.tipo; if(!f.p) return ''; const o=f.p.o, R=otras(f.antes,f.u.id,f.b).filter(z=>k<N-1||b0(o)||o.k==='ciudad'?(k<N-1||cuerpo(z.v.tipo)):true), logra=f.p.mata||f.p.convierte; let v='';
    if(t==='catapulta'&&o.k!=='unidad') v=L('Contra piedra, el cañón pega más del doble.','Against stone, the cannon hits more than twice as hard.');
    else if(t==='lancero'&&o.u&&o.u.tipo==='jinete') v=L('Las lanzas pegan un 70 % más a la caballería.','Pikes and spears hit cavalry 70% harder.');
    else if(t==='arquero'&&o.u&&(o.u.tipo==='lancero'||o.u.tipo==='espada')) v=L('Pega un 20 % más a la infantería y, de lejos, no recibe respuesta.','It hits infantry 20% harder and, from range, takes no reply.');
    else if((t==='jinete'||t==='shinobi')&&o.u&&(o.u.tipo==='arquero'||o.u.tipo==='catapulta')) v=L('Pega un 40 % más a los tiradores.','It hits ranged troops 40% harder.');
    else if(f.p.convierte) v=L('Le quedaban '+o.u.hp+' de vida: el fraile lo convierte sin pelear.','It had '+o.u.hp+' health left: the friar converts it without a fight.');
    if(!logra) return v; const ig=R.filter(z=>z.p.mata||z.p.convierte), J=z=>z.v.tipo===t?L('tu otro ','your other ')+nom(t):L('tu ','your ')+nom(z.v.tipo), pr=f.antes.unidades.every(v=>v.j||!v.atq), de=pr?'':L('De las tropas que quedaban, ','Of the troops left, ');
    if(!S_libres(f.antes,f.u.id)) return v;
    if(!R.length) return v+(v?' ':'')+cap(de+(k===N-1?L('nadie más podía rematar.','nobody else could finish the job.'):L('nadie más llegaba a ese blanco.','nobody else could reach that target.')));
    if(!ig.length){ const m=R.reduce((a,b)=>b.p.dano>a.p.dano?b:a); return v+(v?' ':'')+cap(de+L('nadie más podía de un golpe: '+J(m)+' solo quita '+m.p.dano+' de '+f.p.hp+'.','nobody else could do it in one blow: '+J(m)+' only takes '+m.p.dano+' of '+f.p.hp+'.')); }
    const mal=ig.every(z=>{ const S=aplica(clon(f.antes),[z.v.id,z.i,f.b]); const al=M.alcance(f.antes,z.v), pos=z.v.tipo==='catapulta'?[z.v.i]:[...al.keys()].filter(i=>(i===z.v.i||!al.get(i).paso)&&i!==f.b); return pos.every(i=>{ const p=M.pronostico(f.antes,z.v,f.b,i); return !p||!(p.mata||p.convierte)||sinSalida(aplica(clon(f.antes),[z.v.id,i,f.b]),TOPE); }); });
    if(mal) return v+(v?' ':'')+L(cap(y([...new Set(ig.map(J))]))+(new Set(ig.map(J)).size>1?' también podían, pero hacían falta después: si gastas una aquí, ya no se gana.':' también podía, pero hacía falta después: gastándolo aquí ya no se gana.'),cap(y([...new Set(ig.map(J))]))+(new Set(ig.map(J)).size>1?' could do it too, but were needed later: spend one here and the puzzle is lost.':' could do it too, but was needed later: spend it here and the puzzle is lost.'));
    return v; }
  const S_libres=(S,id)=>S.unidades.some(v=>!v.j&&!v.atq&&v.id!==id);

  /* En cuántos órdenes funcionan estos mismos pasos */
  function orden(){ if(N<2) return null; const val=[]; const f=(S,q)=>{ if(q.length===N){ if(gana(S)) val.push(q); return; } if(gana(S)||val.length>60) return; for(let j=0;j<N;j++){ if(q.includes(j)) continue; const r=prueba(S,Q[j]); if(r.no||r.p&&r.p.o.k!==F[j].p.o.k) continue; f(aplica(clon(S),Q[j]),[...q,j]); } }; f(clon(S0),[]);
    const lib=[]; for(let a=0;a<N;a++) for(let b=a+1;b<N;b++) if(val.some(q=>q.indexOf(b)<q.indexOf(a))) lib.push([a,b]);
    if(val.length===1) return {n:1,t:N===2?L('El orden importa: al revés no sale.','Order matters: the other way round it fails.'):L('El orden es obligado: con estos mismos pasos, cualquier otro orden falla.','The order is forced: with these same steps, any other order fails.')};
    if(lib.length===1) return {n:val.length,t:L('Los pasos '+num(lib[0][0])+' y '+num(lib[0][1])+' se pueden cambiar entre sí; el resto del orden es obligado.','Steps '+num(lib[0][0])+' and '+num(lib[0][1])+' can be swapped; the rest of the order is forced.')};
    const fijo=[]; for(let j=0;j<N;j++) if(!lib.some(p=>p.includes(j))) fijo.push(j);
    if(fijo.length===1&&fijo[0]===N-1) return {n:val.length,t:L('El único paso con sitio fijo es el último: '+(val.length>=fac(N-1)?'los demás van en el orden que quieras.':'los demás admiten algún cambio de orden.'),'The only step with a fixed place is the last one: '+(val.length>=fac(N-1)?'the others can go in any order.':'the others allow some changes of order.'))};
    if(fijo.length) return {n:val.length,t:L((fijo.length>1?'Los pasos '+y(fijo.map(j=>''+num(j)))+' tienen su sitio fijo':'El paso '+num(fijo[0])+' tiene su sitio fijo')+'; los demás admiten algún cambio de orden.',(fijo.length>1?'Steps '+y(fijo.map(j=>''+num(j)))+' have a fixed place':'Step '+num(fijo[0])+' has a fixed place')+'; the others allow some changes of order.')};
    return {n:val.length,t:L('Aquí el orden admite variantes; lo que no cambia es quién hace cada cosa.','Here the order can vary; what does not change is who does what.')}; }
  const fac=n=>n<2?1:n*fac(n-1);

  /* Qué hizo cada paso, con sus números */
  function hecho(f){ const n=cap(nom(f.u.tipo)), p=f.p; if(!p) return f.a===cd?L(n+' entra en la ciudad',n+' enters the city'):L(n+' se mueve',n+' moves'); const o=p.o, el=o.u?quien(o.u):'';
    if(p.convierte) return L(n+' convierte al '+el,n+' converts the '+el); const q=p.hp-p.dano;
    if(o.k==='ciudad') return q?L(n+' ataca la ciudad: '+p.hp+' − '+p.dano+' = '+q,n+' attacks the city: '+p.hp+' − '+p.dano+' = '+q):cuerpo(f.u.tipo)&&gana(f.S)?L(n+' derriba la ciudad ('+p.dano+') y entra',n+' brings the city down ('+p.dano+') and enters'):L(n+' deja la ciudad a cero ('+p.dano+')',n+' brings the city to zero ('+p.dano+')');
    if(o.k==='fort') return q?L(n+' ataca la muralla: '+p.hp+' − '+p.dano+' = '+q,n+' attacks the wall: '+p.hp+' − '+p.dano+' = '+q):L(n+' derriba la muralla ('+p.dano+')',n+' brings the wall down ('+p.dano+')');
    return q?L(n+' hiere al '+el+': '+p.hp+' − '+p.dano+' = '+q,n+' wounds the '+el+': '+p.hp+' − '+p.dano+' = '+q):gana(f.S)?L(n+' vence al '+el+' ('+p.dano+') y entra',n+' beats the '+el+' ('+p.dano+') and enters'):L(n+' elimina al '+el+' ('+p.dano+')',n+' takes out the '+el+' ('+p.dano+')'); }
  const lista=real.F.map((f,k)=>{ const j=idx.indexOf(k); return {id:f.u.id,tipo:f.u.tipo,de:f.de,a:f.a,b:f.b,ruta:f.ruta,antes:f.antes,S:f.S,sobra:j<0,que:hecho(f),por:j<0?L('No hacía falta: sin este paso también salía.','Not needed: it also works without this step.'):[motivo(j),eleccion(j)].filter(Boolean).join(' ')}; });
  return {candado:candado(E,S0),pasos:lista,orden:orden(),S0}; }
const TOPE=4000;
/* ¿Sigue habiendo solución desde aquí? true, false o null si no da tiempo a comprobarlo todo */
function sePuede(S0,tope){ const v=new Set(); let n=0, roto=false, sol=null; const cam=[]; const f=S=>{ if(gana(S)){ sol=cam.slice(); return true; } if(roto) return false; const k=llave(S); if(v.has(k)) return false; v.add(k); if(++n>tope){roto=true;return false;} const cd=CD(S).i, A=acciones(S); A.sort((a,b)=>(b[2]===cd)-(a[2]===cd)); for(const a of A){ cam.push(a); if(f(aplica(clon(S),a))) return true; cam.pop(); } return false; }; const g=f(S0); return {si:g?true:roto?null:false,sol,n}; }
const PORQUE={explica,junta,sePuede,candado:(E,tema)=>candado(E,M.enigma(E,tema))}; if(nodo) module.exports=PORQUE; else root.PORQUE=PORQUE;
})(typeof self!=='undefined'?self:globalThis);
