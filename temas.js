// Blasones · las dos ambientaciones: nombres, facciones, colores y campañas.
(function(root){
'use strict';
const BON={infan:'Infantería +1 de defensa',caballo:'Jinetes desde la primera época',oro:'+4 de oro por turno',canon:'Cañones una época antes y +1 de ataque',saber:'Épocas e investigación cuestan un 25 % menos'};
const TEMAS={
oro:{ id:'oro', nom:'Siglo de Oro', sub:'Tercios, plata y murallas', barb:'Corsarios', mar:'El Escorial',
  casas:[
   {id:'es',nom:'España',cap:'Toledo',bon:'infan',pat:'aspa',c:'#c22a24',o:'#7e1512',g:'#fff'},
   {id:'fr',nom:'Francia',cap:'París',bon:'caballo',pat:'palos',c:'#2f62c9',o:'#1b3d86',g:'#fff'},
   {id:'in',nom:'Inglaterra',cap:'Londres',bon:'oro',pat:'cruz',c:'#efe9da',o:'#d98f88',g:'#2a211c'},
   {id:'ho',nom:'Holanda',cap:'Ámsterdam',bon:'saber',pat:'fajas',c:'#ea7d1c',o:'#a9510a',g:'#fff'},
   {id:'tu',nom:'Turquía',cap:'Estambul',bon:'canon',pat:'luna',c:'#2a8a54',o:'#155231',g:'#fff'}],
  ciudades:['Breda','Amberes','Nápoles','Milán','Orán','Lepanto','Gravelinas','Rocroi','Pavía','Ostende','Lisboa','Palermo','Túnez','Malta','Génova','Sevilla','Cádiz','Bruselas','Maastricht','Mesina','Argel','Zaragoza'],
  uni:{lancero:['Piquero','Barato y firme. Su pica larga frena a la caballería.'],arquero:['Arcabucero','Dispara a 2 casillas. Fuerte contra infantería, frágil de cerca.'],jinete:['Jinete','Muy rápido. Caza arcabuceros y cañones; malo contra muros.'],espada:['Tercio viejo','Veteranos de Flandes. El mejor cuerpo a cuerpo.'],catapulta:['Cañón','Derriba murallas y ciudades desde 3 casillas. No puede mover y disparar.'],fraile:['Fraile','Cura 3 de vida por turno a las tropas vecinas y convierte a tu bando a enemigos con 4 de vida o menos.']},
  mej:{granja:'Trigal',serreria:'Serrería',mina:'Mina',cantera:'Cantera',puerto:'Puerto'}, fort:{muralla:'Muralla',torre:'Torre vigía'},
  edades:[['Reyes Católicos',''],['Carlos I','Jinetes y torres'],['Felipe II','Tercios viejos, cañones y frailes'],['Felipe IV','El Escorial']],
  tec:{arado:'Acequias',hachas:'Sierras de agua',picos:'Plata de Potosí',flechas:'Pólvora fina',malla:'Coseletes',caminos:'Camino Español',sillares:'Traza italiana',herraduras:'Caballos andaluces',hospital:'Hospital de Malinas',forja:'Acero toledano'},
  suelo:{llano:['#d9c06a','#a88b3c'],bosque:['#b3ae5c','#7f7a35'],colina:['#c99a5e','#94683a'],monte:['#b0a494','#7d7264']},
  agua:'#1c4a63', niebla:'#173c51', velo:'20,26,34',
  mis:[
   {id:'pavia',n:'Pavía, 1525',d:'Conquista. Carlos I contra Francia. Con consejos para aprender.',op:{tam:'p',rivales:1,dif:0,casa:0,riv:[1],cap:'Milán',nombres:['Pavía','Lodi','Cremona','Alessandria','Novara','Piacenza','Parma']}},
   {id:'malta',n:'Malta, 1565',d:'Defensa. Aguanta 12 turnos hasta que llegue el socorro de Sicilia.',op:{tam:'p',modo:'asedio',hasta:12,dif:1,casa:0,barb:'Otomanos',cap:'Birgu',nombres:['Senglea','San Telmo','Mdina'],res:[50,60,40]}},
   {id:'flandes',n:'Flandes, 1568',d:'Conquista. Holanda se rebela e Inglaterra ronda la costa.',op:{tam:'m',rivales:2,dif:1,casa:0,riv:[3,2],cap:'Bruselas',nombres:['Breda','Amberes','Ostende','Maastricht','Gante','Brujas','Lovaina','Malinas','Dunkerque','Nimega','Haarlem']}},
   {id:'escorial',n:'El Escorial, 1563',d:'Levanta el monasterio y consérvalo 10 turnos, o conquista.',op:{tam:'m',rivales:2,dif:1,edad:1,casa:0,riv:[1,4],res:[60,60,50]}},
   {id:'breda',n:'Breda, 1625',d:'Conquista. Holanda sola, sin nadie más que la distraiga.',op:{tam:'m',rivales:1,dif:1,edad:1,casa:0,riv:[3],cap:'Bruselas',nombres:['Breda','Amberes','Ostende','Maastricht','Gante','Brujas','Lovaina','Malinas','Dunkerque','Nimega','Haarlem'],relieve:'abierto'}},
   {id:'rocroi',n:'Rocroi, 1643',d:'Defensa. 20 turnos, varias direcciones, cañones.',op:{tam:'m',modo:'asedio',hasta:20,dif:2,edad:1,casa:0,barb:'Franceses',cap:'Rocroi',nombres:['Sedan','Mézières','Avesnes'],res:[60,60,40]}},
   {id:'sol',n:'Donde no se pone el sol',d:'Conquista. Mapa enorme y tres potencias en contra.',op:{tam:'g',rivales:3,dif:2,casa:0,riv:[1,2,4]}}]},
edo:{ id:'edo', nom:'Edo', kan:'江戸', sub:'Clanes, castillos y katanas', barb:'Rōnin', mar:'Castillo de Edo',
  casas:[
   {id:'to',nom:'Tokugawa',cap:'Edo',bon:'saber',pat:'hojas',c:'#2f4fa8',o:'#182c68',g:'#fff'},
   {id:'sa',nom:'Sanada',cap:'Ueda',bon:'caballo',pat:'monedas',c:'#d23a2a',o:'#891c12',g:'#fff'},
   {id:'sh',nom:'Shimazu',cap:'Kagoshima',bon:'infan',pat:'aro',c:'#7d48a8',o:'#4d2670',g:'#fff'},
   {id:'mo',nom:'Mōri',cap:'Hagi',bon:'oro',pat:'puntos',c:'#e6ad2e',o:'#a06f0c',g:'#33230a'}],
  ciudades:['Osaka','Kioto','Nagoya','Sendai','Kanazawa','Himeji','Matsumoto','Nagasaki','Hakata','Nikkō','Odawara','Shimabara','Matsue','Kōchi','Kumamoto','Wakayama','Hikone','Hiroshima','Okayama','Mito','Aizu','Nara'],
  uni:{lancero:['Ashigaru','Infantería de lanza, barata y firme. Frena a la caballería.'],arquero:['Arquero','Dispara a 2 casillas. Fuerte contra infantería, frágil de cerca.'],jinete:['Jinete samurái','Muy rápido. Caza arqueros y cañones; malo contra muros.'],espada:['Samurái','Katana en mano, el mejor cuerpo a cuerpo.'],catapulta:['Cañón ōzutsu','Derriba murallas y castillos desde 3 casillas. No puede mover y disparar.'],shinobi:['Shinobi','El terreno y los enemigos vecinos no lo frenan, y golpea sin recibir respuesta. Muy frágil.']},
  mej:{granja:'Arrozal',serreria:'Serrería',mina:'Mina',cantera:'Cantera',puerto:'Puerto'}, fort:{muralla:'Muralla',torre:'Torre yagura'},
  edades:[['Era Keichō',''],["Era Kan'ei",'Jinetes samuráis y torres'],['Era Genroku','Samuráis, cañones y shinobi'],['Era Bunka','El Castillo de Edo']],
  tec:{arado:'Terrazas de arroz',hachas:'Leñadores de Kiso',picos:'Oro de Sado',flechas:'Arcos de bambú',malla:'Armadura tosei-gusoku',caminos:'Ruta Tōkaidō',sillares:'Muros ishigaki',herraduras:'Caballos de Nanbu',hospital:'Medicina rangaku',forja:'Acero tamahagane'},
  suelo:{llano:['#b5cc8e','#7d9560'],bosque:['#93b27c','#5f7d50'],colina:['#d8c99c','#a3925f'],monte:['#a9bccb','#73889a']},
  agua:'#2b6691', niebla:'#224f75', velo:'22,34,66',
  mis:[
   {id:'sekigahara',n:'Sekigahara, 1600',d:'Conquista. Tokugawa contra Mōri. Con consejos para aprender.',op:{tam:'p',rivales:1,dif:0,casa:0,riv:[3]}},
   {id:'sanadamaru',n:'Sanada-maru, 1614',d:'Defensa. Eres Sanada: aguanta 12 turnos ante Osaka.',op:{tam:'p',modo:'asedio',hasta:12,dif:1,casa:1,barb:'Tokugawa',cap:'Osaka',nombres:['Sanada-maru','Tennōji','Sakai'],res:[50,60,40]}},
   {id:'oeste',n:'Los señores del oeste',d:'Conquista. Shimazu y Mōri no aceptan al nuevo shōgun.',op:{tam:'m',rivales:2,dif:1,casa:0,riv:[2,3]}},
   {id:'castillo',n:'La gran torre, 1607',d:'Levanta el Castillo de Edo y consérvalo 10 turnos, o conquista.',op:{tam:'m',rivales:2,dif:1,edad:1,casa:0,riv:[1,2],res:[60,60,50]}},
   {id:'kiso',n:'Los pasos de Kiso',d:'Conquista. Sanada contra Tokugawa entre montañas.',op:{tam:'m',rivales:1,dif:1,edad:1,casa:1,riv:[0],relieve:'montes'}},
   {id:'shimabara',n:'Shimabara, 1637',d:'Defensa. 20 turnos contra los rebeldes, varias direcciones.',op:{tam:'m',modo:'asedio',hasta:20,dif:2,edad:1,casa:0,barb:'Rebeldes',cap:'Shimabara',nombres:['Tomioka','Hara','Amakusa'],res:[60,60,40]}},
   {id:'shogun',n:'Un solo shōgun',d:'Conquista. Mapa enorme y tres clanes en contra.',op:{tam:'g',rivales:3,dif:2,casa:0,riv:[1,2,3]}}]}
};
const R={TEMAS,BON}; if(typeof module!=='undefined') module.exports=R; else Object.assign(root,R);
})(typeof self!=='undefined'?self:this);
