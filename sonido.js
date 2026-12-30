// Blasones · sonido. Todo se sintetiza en el aparato: no hay ningún archivo de audio que descargar.
(function(root){
'use strict';
const AC=root.AudioContext||root.webkitAudioContext; let cx=null, sal=null, eco=null, ruido=null, tMus=0, idMus=0, tUso=0, edo=false; const vol={ef:.7,mu:0};
const az=(a,b)=>a+Math.random()*(b-a);
function monta(c){ const o={}; o.cx=c; o.sal=c.createDynamicsCompressor(); o.sal.threshold.value=-16; o.sal.ratio.value=5; o.sal.connect(c.destination);
  const N=c.sampleRate, L=N*1.5|0, imp=c.createBuffer(2,L,N); for(let k=0;k<2;k++){ const d=imp.getChannelData(k); let z=0; for(let i=0;i<L;i++){ z+=((Math.random()*2-1)-z)*.35; d[i]=z*Math.pow(1-i/L,3.2); } } o.eco=c.createConvolver(); o.eco.buffer=imp; const g=c.createGain(); g.gain.value=.55; o.eco.connect(g); g.connect(o.sal);
  o.ruido=c.createBuffer(1,N,N); const d=o.ruido.getChannelData(0); for(let i=0;i<N;i++) d[i]=Math.random()*2-1; return o; }
function abre(){ if(!AC) return false; if(!cx){ try{ if(navigator.audioSession) navigator.audioSession.type='ambient'; }catch(e){} try{ cx=new AC(); }catch(e){ return false; } ({sal,eco,ruido}=monta(cx)); } return true; }
/* piezas: un tono con caída y un soplo de ruido filtrado */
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
const niv=n=>{ const v=NIV[n]||1; return v.length?v[edo?1:0]:v; };
function lanza(n,g,cuando){ const t=(cuando||cx.currentTime)+.004, a=cx.createGain(); a.gain.value=g*niv(n); a.connect(sal); if(!SECO.test(n)){ const e=cx.createGain(); e.gain.value=.34; a.connect(e); e.connect(eco); } F[n](a,t); setTimeout(()=>a.disconnect(),3500); }
function toca(n,g){ if(!vol.ef||!F[n]||document.hidden||!abre()) return; tUso=Date.now(); if(cx.state!=='running'){ const p=cx.resume(); if(p&&p.then) p.then(()=>{ if(cx.state==='running') lanza(n,vol.ef*(g||1)); }).catch(()=>{}); return; } lanza(n,vol.ef*(g||1)); }
/* Música opcional: frases sueltas de cuerda sobre una escala, con mucho silencio */
const ESC={oro:[164.8,174.6,207.7,220,246.9,261.6,293.7,329.6,349.2,415.3,440],edo:[146.8,155.6,196,220,261.6,293.7,311.1,392,440,523.3]}; let grado=4;
function frase(){ if(!vol.mu||document.hidden||!cx||cx.state!=='running') return; tUso=Date.now(); const E=ESC[edo?'edo':'oro'], a=cx.createGain(); a.gain.value=vol.mu; a.connect(sal); const e=cx.createGain(); e.gain.value=.7; a.connect(e); e.connect(eco); let t=cx.currentTime+.06; const n=3+(Math.random()*5|0), ps=edo?.44:.26; if(Math.random()<.6) cuerda(a,E[0]/(Math.random()<.5?1:2)*(Math.random()<.7?1:1.5),t,.2,true); for(let k=0;k<n;k++){ grado=Math.max(0,Math.min(E.length-1,grado+[-2,-1,-1,1,1,2,3,-3][Math.random()*8|0])); if(k===n-1&&Math.random()<.7) grado=Math.random()<.5?0:edo?5:7; cuerda(a,E[grado],t,az(.13,.22),k===n-1||edo); if(!edo&&Math.random()<.22) cuerda(a,E[Math.min(E.length-1,grado+2)],t+.03,.11); t+=ps*(Math.random()<.25?2:Math.random()<.2?.5:1); } tMus=Date.now()+(t-cx.currentTime)*1000+az(1200,4200); setTimeout(()=>a.disconnect(),12000); }
function late(){ if(vol.mu&&cx&&Date.now()>tMus) frase(); if(cx&&cx.state==='running'&&!vol.mu&&Date.now()-tUso>12000) cx.suspend().catch(()=>{}); }
function ajusta(o){ if(o.ef!=null) vol.ef=o.ef; if(o.mu!=null){ vol.mu=o.mu; if(o.mu&&!idMus) tMus=0; } if(o.edo!=null) edo=o.edo; if(!idMus) idMus=setInterval(late,500); }
/* iOS solo deja sonar tras un toque, y corta el audio al salir de la aplicación */
function despierta(){ if(!(vol.ef||vol.mu)||!abre()) return; if(cx.state!=='running'){ tUso=Date.now(); cx.resume().catch(()=>{}); } }
if(typeof document!=='undefined'){ for(const e of ['touchend','click']) document.addEventListener(e,despierta,{passive:true,capture:true}); document.addEventListener('visibilitychange',()=>{ if(document.hidden&&cx&&cx.state==='running') cx.suspend().catch(()=>{}); }); }
/* Para las pruebas: compone un sonido fuera de línea y devuelve sus muestras */
async function prueba(n,e){ const o=new (root.OfflineAudioContext||root.webkitOfflineAudioContext)(1,44100*4,44100), v=[cx,sal,eco,ruido,edo]; const m=monta(o); cx=o; sal=m.sal; eco=m.eco; ruido=m.ruido; edo=!!e; cuerdas.clear(); const a=o.createGain(); a.gain.value=.7*niv(n); a.connect(sal); const w=o.createGain(); w.gain.value=.34; a.connect(w); w.connect(eco); F[n](a,.01); const b=await o.startRendering(); cuerdas.clear(); [cx,sal,eco,ruido,edo]=v; return b.getChannelData(0); }
root.SON={toca,ajusta,prueba,nombres:Object.keys(F)};
})(self);
