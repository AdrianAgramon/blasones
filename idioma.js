// Blasones · idioma. Cada texto lleva sus dos versiones juntas: L('español','english').
// Se lee una sola vez al arrancar; al cambiar de idioma en Ajustes, el juego se recarga.
(function(root){
'use strict';
let id='es'; try{ const c='blasones.ajustes', a=JSON.parse(localStorage.getItem(c)||'{}');
  // Sin elegir todavía: quien ya jugaba sigue en español; en un aparato nuevo manda el idioma del sistema
  if(!a.idioma){ const juega=Object.keys(localStorage).some(k=>/^blasones\./.test(k)&&k!==c); a.idioma=juega||/^(es|ca|gl|eu)/i.test(navigator.language||'es')?'es':'en'; localStorage.setItem(c,JSON.stringify(a)); }
  id=a.idioma==='en'?'en':'es'; }catch(e){}
root.IDIOMA=id; root.L=id==='en'?(a,b)=>b:a=>a;
try{ document.documentElement.lang=id; }catch(e){}
})(typeof self!=='undefined'?self:globalThis);
