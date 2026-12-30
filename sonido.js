// Blasones · sonido. Efectos y música grabados (carpeta son/, creados con ElevenLabs). Mientras no estén descargados, los efectos se sintetizan aquí.
(function(root){
'use strict';
const AC=root.AudioContext||root.webkitAudioContext, OC=root.OfflineAudioContext||root.webkitOfflineAudioContext, DIR='./son/', LETRA={efectos:'-b',oro:'-b',edo:'-a'}; // cada grupo lleva una letra que cambia si cambian sus archivos: también en sw.js (M) y en ui.js (SONES)
let cx=null, sal=null, fin=null, eco=null, ruido=null, edo=false, tUso=0, volvio=false; const vol={ef:.7,mu:.6,sil:true};
const az=(a,b)=>a+Math.random()*(b-a), espera=ms=>new Promise(r=>setTimeout(r,ms));
/* ---------- Contexto ---------- */
// «playback» suena aunque el aparato esté en silencio; «ambient» respeta el silencio y convive con lo que suene en otras aplicaciones
function sesion(){ try{ if(navigator.audioSession) navigator.audioSession.type=vol.sil?'playback':'ambient'; }catch(e){} }
function abre(){ if(!AC) return false; if(cx) return true; sesion(); let c; try{ c=new AC(); }catch(e){ return false; }
  fin=c.createDynamicsCompressor(); fin.threshold.value=-3; fin.ratio.value=20; fin.knee.value=0; fin.attack.value=.002; fin.release.value=.12; fin.connect(c.destination);
  sal=c.createDynamicsCompressor(); sal.threshold.value=-14; sal.ratio.value=4; sal.connect(fin);
  const N=c.sampleRate; ruido=c.createBuffer(1,N,N); const d=ruido.getChannelData(0); for(let i=0;i<N;i++) d[i]=Math.random()*2-1; eco=null; cx=c; return true; }
function rehaz(){ const c=cx; cx=null; pista=null; larga=null; vivos.clear(); try{ c.close().catch(()=>{}); }catch(e){} if(abre()) cx.resume().catch(()=>{}); }
/* ---------- Efectos grabados: un solo archivo con todos dentro ---------- */
let ind=null, datos=null, base=0, pide=null, tPide=0; const bufs=new Map(), en=new Map(), ult={}, tn={}, vivos=new Map(); let larga=null;
const lab=n=>{ for(const f of n?[48000,44100]:[32000,44100]) try{ return new OC(n?1:2,1,f); }catch(e){} return cx; }; // decodifica sin necesitar un toque; la música, a 32 kHz para gastar menos memoria
const abreAudio=(c,b)=>new Promise((a,z)=>{ const p=c.decodeAudioData(b,a,z); if(p&&p.catch) p.catch(z); });
function carga(){ if(ind||roto||pide||Date.now()-tPide<15000) return; tPide=Date.now(); (pide=fetch(DIR+'efectos'+LETRA.efectos+'.bin').then(r=>{ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b=>{ const n=new DataView(b).getUint32(0,true), j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))); datos=b; base=4+n; ind=j; pide=null; prepara(); }).catch(()=>{ pide=null; })); }
const epoca=L=>L.c?'c':edo?'e':'o', LARGOS=/^(victoria|derrota)$/;
function saca(n,k,i){ const q=n+k+i; if(bufs.has(q)) return Promise.resolve(bufs.get(q)); if(!en.has(q)){ const [o,l]=ind[n][k][i]; en.set(q,abreAudio(lab(true),datos.slice(base+o,base+o+l)).then(b=>{ bufs.set(q,b); en.delete(q); return b; },e=>{ en.delete(q); throw e; })); } return en.get(q); }
let prep=0; async function prepara(){ const yo=++prep; let no=0; for(const n in ind){ if(LARGOS.test(n)) continue; const k=epoca(ind[n]); for(let i=0;i<ind[n][k].length;i++){ try{ await saca(n,k,i); }catch(e){ if(yo===prep&&++no>2&&!bufs.size){ ind=null; pide=null; roto=true; } } if(yo!==prep||!ind) return; } } }
let roto=false, nL=0; // el aparato no entiende el formato: se queda con los sintetizados
const FIJO=/turno|sabe|gracia|premio|alarma|recluta|victoria|derrota|toque|elige|error/, CADA={casco:720,rueda:620,paso:230}, VECES={obra:[0,.2,.43],piedra:[0,.27],paso:[0,.13]}, FALTA={pica:'choque',sigilo:'choque',muro:'derrumbe',piedra:'obra',flecha:'golpe',relincho:'casco',alarma:'recluta'};
function pon(b,g,n,t){ const s=cx.createBufferSource(), a=cx.createGain(); s.buffer=b; if(!FIJO.test(n)) s.playbackRate.value=az(.95,1.05); a.gain.value=g; s.connect(a); a.connect(sal); s.start(t||0); const v={s,a}; if(CADA[n]) vivos.set(n,v); if(LARGOS.test(n)) larga=v; s.onended=()=>{ a.disconnect(); if(larga===v) larga=null; if(vivos.get(n)===v) vivos.delete(n); }; }
function lanza(n,g){ const L=ind&&ind[n]; if(!L) return sint(FALTA[n]||n,g); const k=epoca(L), V=L[k], c=cx;
  (VECES[n]||[0]).forEach((z,j)=>{ let i=Math.random()*V.length|0; if(V.length>1&&i===ult[n]) i=(i+1)%V.length; ult[n]=i; const b=bufs.get(n+k+i), f=g*V[i][2]*(j?az(.7,.95):1); if(b) return pon(b,f,n,cx.currentTime+z); const t=Date.now(), q=nL; saca(n,k,i).then(b=>{ if(cx===c&&(q===nL||!LARGOS.test(n))&&!document.hidden&&Date.now()-t<(LARGOS.test(n)?2500:350)) pon(b,f,n,cx.currentTime+z); },()=>{ if(cx===c) sint(FALTA[n]||n,g); }); }); }
function toca(n,g){ if(!vol.ef||document.hidden||!F[FALTA[n]||n]||!abre()) return; const t=Date.now(); if(t-(tn[n]||0)<(CADA[n]||45)) return; tn[n]=t; tUso=t; if(LARGOS.test(n)){ nL++; apaga(larga,.3); larga=null; calla(.5); tMus=t+11000; } const c=cx, va=()=>{ if(cx===c&&c.state==='running') lanza(n,vol.ef*(g||1)); }; if(cx.state==='running') return va(); const p=cx.resume(); if(p&&p.then) p.then(()=>{ if(Date.now()-t<700) va(); }).catch(()=>{}); }
const apaga=(v,s)=>{ if(!v||!cx) return; const t=cx.currentTime, p=v.a.gain; try{ p.cancelScheduledValues(t); p.setValueAtTime(p.value,t); p.linearRampToValueAtTime(.0001,t+s); v.s.stop(t+s+.03); }catch(e){} };
/* Se acaba el movimiento: los cascos y las ruedas no siguen sonando */
function para(){ for(const [,v] of vivos) apaga(v,.3); vivos.clear(); }
/* ---------- Efectos sintetizados, de reserva ---------- */
function tono(d,f,t,dur,g,o){ o=o||{}; const s=cx.createOscillator(), a=cx.createGain(); s.type=o.tipo||'sine'; s.frequency.setValueAtTime(f,t); if(o.a) s.frequency.exponentialRampToValueAtTime(o.a,t+(o.ta||dur)); a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+(o.at||.004)); if(o.sos) a.gain.setValueAtTime(g,t+o.sos); a.gain.exponentialRampToValueAtTime(.0001,t+dur); let z=s; if(o.lp){ const q=cx.createBiquadFilter(); q.type='lowpass'; q.frequency.setValueAtTime(o.lp,t); if(o.lp2) q.frequency.exponentialRampToValueAtTime(o.lp2,t+dur); s.connect(q); z=q; } z.connect(a); a.connect(d); s.start(t); s.stop(t+dur+.02); }
function soplo(d,t,dur,g,tipo,f,f2,q,at){ const s=cx.createBufferSource(), b=cx.createBiquadFilter(), a=cx.createGain(); s.buffer=ruido; s.loop=true; b.type=tipo; b.frequency.setValueAtTime(f,t); if(f2) b.frequency.exponentialRampToValueAtTime(f2,t+dur); b.Q.value=q||.7; a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+(at||.003)); a.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(b); b.connect(a); a.connect(d); s.start(t,Math.random()*.6); s.stop(t+dur+.02); }
/* cuerda pulsada (Karplus-Strong): guitarra en el Siglo de Oro, koto en Edo */
const cuerdas=new Map(); function cuerda(d,f,t,g,larga){ const k=Math.round(f)+(edo?'e':'o')+(larga?'l':''); let b=cuerdas.get(k); if(!b){ const N=cx.sampleRate, P=Math.max(2,Math.round(N/f)), L=N*(larga?2.6:1.3)|0, r=new Float32Array(P); let z=0; for(let i=0;i<P;i++){ z+=((Math.random()*2-1)-z)*(edo?.75:.5); r[i]=z; } b=cx.createBuffer(1,L,N); const x=b.getChannelData(0), am=edo?.4985:.4975; let ma=0; for(let i=0;i<L;i++){ const j=i%P, n=(j+1)%P; x[i]=r[j]; r[j]=(r[j]+r[n])*am; ma=Math.max(ma,Math.abs(x[i])); } for(let i=0;i<L;i++) x[i]*=Math.min(1,(L-i)/(N*.15))/ma; if(cuerdas.size>60) cuerdas.clear(); cuerdas.set(k,b); } const s=cx.createBufferSource(), a=cx.createGain(); s.buffer=b; a.gain.value=g; s.connect(a); a.connect(d); s.start(t); }
const tambor=(d,t,g,f)=>{ tono(d,f||120,t,.38,g,{a:(f||120)*.45,ta:.16}); soplo(d,t,.06,g*.35,'lowpass',900); };
const metal=(d,t,g,b)=>{ for(const [m,p,z] of [[1,.5,.34],[1.58,.36,.26],[2.24,.3,.2],[2.91,.22,.15],[4.07,.14,.1]]) tono(d,b*m*az(.99,1.01),t,z,g*p,{tipo:'triangle',at:.001}); soplo(d,t,.05,g*.8,'bandpass',4200,2600,1.1); };
const trompa=(d,f,t,dur,g)=>{ tono(d,f,t,dur,g,{tipo:'sawtooth',lp:f*5,lp2:f*2.2,at:.03,sos:dur*.55}); tono(d,f*1.004,t,dur,g*.6,{tipo:'sawtooth',lp:f*4,lp2:f*2,at:.04,sos:dur*.55}); };
const F={
  toque:(d,t)=>{ tono(d,560,t,.05,.1,{a:430}); },
  elige:(d,t)=>{ tono(d,edo?620:520,t,.09,.1,{a:edo?700:590}); soplo(d,t,.03,.05,'bandpass',2400,0,1); },
  error:(d,t)=>{ tono(d,190,t,.12,.14,{a:150,tipo:'triangle'}); },
  paso:(d,t)=>{ soplo(d,t,.07,.2,'lowpass',az(520,700),240); soplo(d,t+.11,.06,.14,'lowpass',az(480,640),220); },
  casco:(d,t)=>{ for(const [z,g] of [[0,.24],[.075,.17],[.16,.2]]){ tono(d,az(170,210),t+z,.05,g,{a:110}); soplo(d,t+z,.035,g*.8,'bandpass',az(1000,1500),0,1.6); } },
  rueda:(d,t)=>{ soplo(d,t,.28,.18,'lowpass',300,180,.7,.05); },
  choque:(d,t)=>{ metal(d,t,.2,edo?1650:1150); soplo(d,t+.02,.1,.2,'lowpass',800,200); },
  arma:(d,t)=>{ if(edo){ soplo(d,t,.2,.7,'bandpass',2600,900,1.6,.02); cuerda(d,196,t,.12); tono(d,150,t+.16,.09,.3,{a:90}); } else { soplo(d,t,.2,.5,'lowpass',3400,320); tono(d,150,t,.12,.3,{a:60}); } },
  canon:(d,t)=>{ soplo(d,t,.09,.42,'bandpass',1700,700,.8); tono(d,95,t,.62,.62,{a:34,ta:.35}); soplo(d,t,.5,.5,'lowpass',1500,110); },
  golpe:(d,t)=>{ soplo(d,t,.09,.24,'lowpass',700,180); tono(d,120,t,.1,.2,{a:70}); },
  cae:(d,t)=>{ soplo(d,t,.22,.2,'lowpass',420,120); tono(d,140,t+.02,.26,.16,{a:62}); },
  derrumbe:(d,t)=>{ for(let k=0;k<6;k++) soplo(d,t+k*.085+az(0,.03),.2,.32-k*.035,'lowpass',az(420,900),130); tono(d,70,t,.5,.3,{a:36}); },
  obra:(d,t)=>{ for(const z of [0,.17]){ tono(d,az(820,940),t+z,.05,.17,{a:560}); soplo(d,t+z,.04,.16,'bandpass',1800,0,1.2); } },
  moneda:(d,t)=>{ tono(d,1318,t,.2,.07,{tipo:'triangle'}); tono(d,1976,t+.07,.26,.06,{tipo:'triangle'}); },
  recluta:(d,t)=>{ for(const [z,g] of [[0,.24],[.11,.18],[.17,.18],[.28,.32]]) edo?tambor(d,t+z,g,135):soplo(d,t+z,.09,g,'bandpass',1300,700,.8); },
  turno:(d,t)=>{ if(edo){ tambor(d,t,.34,98); cuerda(d,293.7,t+.16,.16); cuerda(d,440,t+.3,.13); } else { for(const [m,g,z] of [[1,.12,1.5],[2.01,.07,1],[2.76,.05,.7],[5.4,.02,.3]]) tono(d,392*m,t,z,g,{at:.002}); } },
  sabe:(d,t)=>{ (edo?[293.7,392,440,587.3]:[329.6,415.3,493.9,659.3]).forEach((f,k)=>cuerda(d,f,t+k*.085,.2,k===3)); },
  gracia:(d,t)=>{ for(const f of [261.6,329.6,392]) tono(d,f,t,1.1,.06,{at:.18,tipo:'triangle'}); },
  premio:(d,t)=>{ if(edo){ tambor(d,t,.4,110); [293.7,440,587.3].forEach((f,k)=>cuerda(d,f,t+.1+k*.12,.24,true)); tambor(d,t+.46,.45,90); } else { trompa(d,392,t,.17,.09); trompa(d,523.3,t+.16,.17,.09); trompa(d,659.3,t+.32,.6,.1); tambor(d,t+.32,.25,98); } },
  victoria:(d,t)=>{ if(edo){ [0,.22,.44,.55,.66].forEach((z,k)=>tambor(d,t+z,.35+k*.04,100)); [293.7,392,440,587.3,880].forEach((f,k)=>cuerda(d,f,t+.7+k*.13,.26,true)); } else { [[392,0,.2],[392,.2,.12],[523.3,.34,.24],[659.3,.6,.24],[784,.86,.95]].forEach(([f,z,l])=>{ trompa(d,f,t+z,l,.1); trompa(d,f*.75,t+z,l,.05); }); [0,.34,.6,.86].forEach(z=>tambor(d,t+z,.28,92)); } },
  derrota:(d,t)=>{ (edo?[440,392,311.1,293.7]:[329.6,293.7,261.6,246.9]).forEach((f,k)=>cuerda(d,f/2,t+k*.34,.3,true)); tambor(d,t+1.3,.4,70); } };
const NIV={toque:3.200,elige:3.200,error:3.500,paso:6,casco:1,rueda:7,choque:6.500,arma:[3.200,1.800],canon:2.700,golpe:5,cae:3,derrumbe:3.600,obra:1.300,moneda:3.200,recluta:[2.600,.9],turno:[2,1.500],sabe:1.100,gracia:1.300,premio:[1.300,.8],victoria:[1.250,.8],derrota:.7}; // igualados midiendo el pico de cada uno
const SECO=/toque|elige|error|paso|casco|rueda/;
function sala(){ if(eco) return eco; const N=cx.sampleRate, L=N*1.5|0, imp=cx.createBuffer(2,L,N); for(let k=0;k<2;k++){ const d=imp.getChannelData(k); let z=0; for(let i=0;i<L;i++){ z+=((Math.random()*2-1)-z)*.35; d[i]=z*Math.pow(1-i/L,3.2); } } eco=cx.createConvolver(); eco.buffer=imp; const g=cx.createGain(); g.gain.value=.55; eco.connect(g); g.connect(sal); return eco; }
function sint(n,g){ const v=NIV[n]||1, a=cx.createGain(); a.gain.value=g*(v.length?v[edo?1:0]:v); a.connect(sal); if(!SECO.test(n)){ const e=cx.createGain(); e.gain.value=.34; a.connect(e); e.connect(sala()); } F[n](a,cx.currentTime+.004); setTimeout(()=>a.disconnect(),3500); }
/* ---------- Música: una pista cada vez, con silencios entre medias ---------- */
const PISTAS={menu:['menu'],calma:['calma1','calma2','calma3'],tension:['tension']}, HUECO={menu:[5,9],calma:[14,32],tension:[4,8]}, vez={calma:Math.random()*3|0}, NM=.6;
let esc=null, pista=null, buscando=0, tMus=0, idMus=0;
function calla(s){ buscando=0; if(pista){ apaga(pista,s); pista=null; } }
/* Qué se está jugando: 'menu', 'calma' o 'tension'. De la tensión a la calma se deja acabar la pista, salvo que la partida acabe o empiece otra (corta) */
function escena(e,corta){ nL++; apaga(larga,.8); larga=null; const a=esc, t=pista&&/tension/.test(pista.n); esc=e; if(e===a&&!(corta&&t)||t&&(e==='tension'||e==='calma'&&!corta)) return; const hay=pista; calla(corta||e==='tension'?.9:1.6); tMus=Date.now()+(hay?e==='tension'?500:1500:0); }
let nB=0, sin=0; async function arranca(){ const yo=buscando=++nB, L=PISTAS[esc], n=(edo?'edo-':'oro-')+L[(vez[esc]||0)%L.length], e=edo; let b=null; try{ const r=await fetch(DIR+n+LETRA[n.slice(0,3)]+'.m4a'); if(!r.ok) throw new Error(r.status); const d=await r.arrayBuffer(); if(buscando!==yo) return; b=await abreAudio(lab(false),d); }catch(x){ if(buscando===yo){ buscando=0; vez[esc]=(vez[esc]||0)+1; tMus=Date.now()+(++sin%L.length?500:20000); } return; } // si falta una pista, se prueba con la siguiente
  if(buscando!==yo) return; buscando=0; if(!cx||!vol.mu||edo!==e||document.hidden){ tMus=Date.now()+500; return; } sin=0; vez[esc]=(vez[esc]||0)+1;
  const s=cx.createBufferSource(), a=cx.createGain(), t=cx.currentTime, v={s,a,n}; s.buffer=b; a.gain.setValueAtTime(.0001,t); a.gain.linearRampToValueAtTime(vol.mu*NM,t+.25); s.connect(a); a.connect(fin); s.start(); pista=v; s.onended=()=>{ a.disconnect(); s.buffer=null; if(pista===v){ pista=null; const [x,y]=HUECO[esc]||[5,9]; tMus=Date.now()+az(x,y)*1000; } }; }
let reloj=-1; function late(){ if(!cx||cx.state!=='running'||document.hidden) return; if(cx.currentTime===reloj) volvio=true; reloj=cx.currentTime; carga(); if(vol.mu&&esc&&!pista&&!buscando&&!larga&&Date.now()>tMus) arranca(); if(!vol.mu&&!pista&&Date.now()-tUso>12000) cx.suspend().catch(()=>{}); }
/* ---------- Ajustes y desbloqueo ---------- */
function ajusta(o){ const nada=!(vol.ef||vol.mu); if(o.ef!=null) vol.ef=o.ef; if(o.sil!=null&&o.sil!==vol.sil){ vol.sil=o.sil; sesion(); if(!vol.sil&&mudo) mudo.pause(); }
  if(o.mu!=null&&o.mu!==vol.mu){ const a=vol.mu; vol.mu=o.mu; if(!o.mu) calla(.4); else if(!a) tMus=0; else if(pista){ const t=cx.currentTime, p=pista.a.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value,t); p.linearRampToValueAtTime(o.mu*NM,t+.2); } }
  if(o.edo!=null&&o.edo!==edo){ edo=o.edo; if(ind) prepara(); if(pista||buscando){ calla(1.2); tMus=Date.now()+1100; } }
  if(!(vol.ef||vol.mu)){ if(mudo) mudo.pause(); } else if(nada&&idMus) despierta(); // el toque que enciende el sonido llega aquí cuando ya ha pasado por despierta()
  if(!idMus){ idMus=setInterval(late,500); setTimeout(carga,700); } }
/* En iPhone y iPad anteriores a 16.4 no hay audioSession: un audio mudo en bucle hace que el resto suene aunque estén en silencio */
let mudo=null; function truco(){ if(navigator.audioSession||!vol.sil||!(/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1))) return; if(!mudo){ const n=8000, b=new DataView(new ArrayBuffer(44+n)), w=(o,s)=>{ for(let i=0;i<s.length;i++) b.setUint8(o+i,s.charCodeAt(i)); }; w(0,'RIFF'); b.setUint32(4,36+n,true); w(8,'WAVEfmt '); b.setUint32(16,16,true); b.setUint16(20,1,true); b.setUint16(22,1,true); b.setUint32(24,8000,true); b.setUint32(28,8000,true); b.setUint16(32,1,true); b.setUint16(34,8,true); w(36,'data'); b.setUint32(40,n,true); for(let i=0;i<n;i++) b.setUint8(44+i,128); mudo=new Audio(URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}))); mudo.loop=true; } if(mudo.paused){ const p=mudo.play(); if(p&&p.catch) p.catch(()=>{}); } }
/* iOS solo deja sonar tras un toque, y corta el audio al salir de la aplicación. Al volver, o tras una llamada, a veces el contexto dice que suena y está parado, o no quiere arrancar: entonces se rehace */
let mira=false, malos=0;
function despierta(){ if(!(vol.ef||vol.mu)||!abre()) return; truco(); carga(); if(cx.state!=='running'){ volvio=true; tUso=Date.now(); cx.resume().catch(()=>{}); }
  if(volvio&&!mira){ mira=true; const c=cx, t=c.currentTime; setTimeout(()=>{ mira=false; if(c!==cx||document.hidden||!(vol.ef||vol.mu)) return; if(c.currentTime>t){ volvio=false; malos=0; } else if(c.state==='running'||++malos>1){ malos=0; rehaz(); } },900); } }
if(typeof document!=='undefined'){ for(const e of ['touchend','click']) document.addEventListener(e,despierta,{passive:true,capture:true}); document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(mudo) mudo.pause(); if(cx&&cx.state==='running') cx.suspend().catch(()=>{}); } else { volvio=true; if(cx&&vol.mu) cx.resume().catch(()=>{}); } }); }
/* Para las pruebas */
const dime=()=>({ctx:cx&&cx.state,hz:cx&&cx.sampleRate,banco:!!ind,listos:bufs.size,roto,esc,pista:pista&&pista.n,buscando,larga:!!larga,falta:Math.max(0,tMus-Date.now()),vol:{...vol},edo});
root.SON={toca,para,escena,ajusta,dime,nombres:[...new Set([...Object.keys(F),...Object.keys(FALTA)])],_nodo:()=>fin};
})(self);
