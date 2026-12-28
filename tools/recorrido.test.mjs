// Recorrido completo con un documento mínimo: portada, álbum, Rutas del Cerro, Vida libre, mapa, paseo guiado, Detener,
// caminata al poblado, volver al inicio con el paseo guardado y regreso a Aventura con su partida intacta. Viene del
// ensayo integral que preparó Pablo (28 dic) y está adaptado a esta rama: la portada todavía no tiene libreInicio ni
// ropaInicio, así que Vida libre se abre desde Rutas del Cerro. El dibujo y el audio se omiten.
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const raiz=fileURLToPath(new URL('../explora/',import.meta.url));
const leer=n=>readFileSync(resolve(raiz,n),'utf8');
const html=leer('index.html');
const scripts=[...html.matchAll(/<script defer src="([^"?]+\.js)/g)].map(m=>m[1]);
const entrada=html.split('<section id="inicio"')[1].split('</section>')[0];
const controles=[...entrada.matchAll(/<button [^>]*?id="([^"]+)"/g)].map(m=>m[1]);
test('La portada tiene un solo control de cada tipo',()=>{
 for(const id of ['jugar','album','rutas','peques','grandes','sonido','ajustes'])assert.equal(controles.filter(k=>k===id).length,1,'Control de portada '+id)
});
function comprobar(ancho,alto,peques,acceso){
 const ids={},eventos=[],almacen={},nada=()=>{};
 function elemento(tag,id=''){
  const attrs={},hijos=[];
  const e={tagName:tag.toUpperCase(),id,children:hijos,style:{setProperty:nada},className:'',textContent:'',dataset:{},
   isConnected:true,clientWidth:ancho,clientHeight:alto,open:false,
   getContext:()=>({setTransform:nada}),addEventListener:nada,focus:nada,setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],
   classList:{toggle:nada,add:nada,remove:nada},
   appendChild(h){hijos.push(h);return h},append(h){hijos.push(typeof h==='string'?{textContent:h}:h)},
   replaceChildren(){for(const h of hijos)h.isConnected=false;hijos.length=0},
   showModal(){e.open=true},close(){e.open=false},querySelector:s=>todos(e).find(c=>tiene(c,s.slice(1)))};
  return e
 }
 for(const [,tag,id] of html.matchAll(/<([a-z0-9]+)\b[^>]*?id="([^"]+)"/g))ids[id]=elemento(tag,id);
 const document={getElementById:k=>ids[k],createElement:elemento,createTextNode:t=>({textContent:t}),
  querySelectorAll:s=>s==='#inicio button'?controles.map(k=>ids[k]):[],addEventListener:nada};
 const contexto=vm.createContext({document,Image:class{},location:{hash:acceso},innerWidth:ancho,innerHeight:alto,
  window:{addEventListener:nada,matchMedia:()=>({matches:false})},localStorage:{getItem:k=>almacen[k],setItem:(k,v)=>almacen[k]=v},
  devicePixelRatio:1,performance:{now:()=>10},setTimeout:nada,clearTimeout:nada,
  requestAnimationFrame:fn=>eventos.push(fn),cancelAnimationFrame:nada,console});
 const ejecutar=c=>vm.runInContext(c,contexto);
 for(const n of scripts)vm.runInContext(leer(n),contexto,{filename:n});
 // Se conservan los controladores de la portada, el álbum, la navegación, el paseo y la partida.
 ejecutar(`
  listoYa=()=>{listo=true;menuInicio()};
  pintar=escenario=prepararSonido=croquisCerro=()=>{};
  personaje=galeria=()=>document.createElement('span');
  for(const juego of [concierto,fotografo,bosque,barro,vigilantes,conducir,comunidad])juego.pintarInsignia=()=>{};
  datos.voz=false;datos.sonido=false;
  bitmap.onload()
 `);
 const todos=n=>[n,...(n.children||[]).flatMap(todos)];
 const tiene=(e,k)=>(e.className||'').split(' ').includes(k);
 const clase=k=>todos(ids.contenido).filter(n=>tiene(n,k));
 const pulsar=b=>{assert(b?.onclick&&!b.disabled,'Botón disponible');b.onclick({stopPropagation:nada})};
 const seccion=i=>{pulsar(clase('campo-album')[i]);assert.equal(clase('campo-album')[i].getAttribute('aria-pressed'),'true')};
 if(acceso)ejecutar('cerrar()');
 pulsar(peques?ids.peques:ids.grandes);assert.equal(ejecutar('datos.peques'),peques);
 pulsar(ids.album);assert(ids.panel.open);ejecutar('cerrar()');
 ejecutar('reajustar()');
 pulsar(ids.jugar);assert.equal(ejecutar('fase().id'),'despertar');ejecutar('casa()');
 assert.match(ids.jugar.innerHTML,/Continuar/);
 const anterior=ejecutar('JSON.stringify(datos.partida)');
 const botonTexto=t=>todos(ids.contenido).find(n=>n.tagName==='BUTTON'&&n.children.some(h=>h.textContent===t));
 const fichaCerro=()=>clase('ficha').find(n=>n.children.some(h=>h.textContent==='El Cerro'));
 const entrarLibre=()=>{pulsar(ids.rutas);pulsar(botonTexto('Vida libre'));pulsar(fichaCerro())};
 entrarLibre();assert(ejecutar('libre&&enCerro()'));assert.equal(ejecutar('ambienteActual().id'),'puesto');
 assert.equal(ejecutar('ambientesCerro.length'),7);
 pulsar(ids.pausa);pulsar(botonTexto('Ver el mapa'));
 assert.equal(clase('destinos')[0].children.length,7);
 pulsar(botonTexto('Paseo guiado'));assert(ejecutar('viaje.guiado'));assert.equal(ids.detener.hidden,false);
 pulsar(ids.detener);assert.equal(ejecutar('viaje'),null);assert.equal(ids.detener.hidden,true);
 pulsar(ids.pausa);pulsar(botonTexto('Ver el mapa'));pulsar(clase('destinos')[0].children[6]);
 assert.equal(ejecutar('viaje.etapas[0].id'),'poblado');
 // Llegar caminando usando el motor en pasos de 1/60 s. La partida activa debe quedar intacta.
 ejecutar('for(let n=0;n<60*240&&viaje;n++)avanzar(1/60)');
 assert.equal(ejecutar('viaje'),null);
 assert.equal(ejecutar('ambienteActual().id'),'poblado');assert(ejecutar('estado.x>220'));
 const posicion=ejecutar('[estado.x,estado.y,estado.dir,tiempoLibre%CICLO_LIBRE].join(",")');
 pulsar(ids.pausa);pulsar(botonTexto('Volver al inicio'));
 assert.equal(ejecutar('datos.paseo.v'),2);assert(ejecutar('datos.paseo.x>220'));
 pulsar(ids.rutas);pulsar(botonTexto('Vida libre'));
 assert.equal(fichaCerro().children.find(h=>h.tagName==='SMALL').textContent,'Seguir en el poblado');ejecutar('cerrar()');
 entrarLibre();assert.equal(ejecutar('[estado.x,estado.y,estado.dir,tiempoLibre%CICLO_LIBRE].join(",")'),posicion);
 assert.equal(ejecutar('ambienteActual().id'),'poblado');ejecutar('casa()');
 assert.equal(ejecutar('JSON.stringify(datos.partida)'),anterior);
 pulsar(ids.jugar);assert.equal(ejecutar('fase().id'),'despertar');assert(!ejecutar('libre'));
 ejecutar('casa()');pulsar(ids.ajustes);assert(ids.panel.open);ejecutar('cerrar()');pulsar(ids.rutas);assert(ids.panel.open);
}
for(const [w,h] of [[320,568],[568,320],[390,844],[844,390],[1024,768]]){
 test(`Recorrido completo en ${w} × ${h}, en Peques y en Grandes`,()=>{comprobar(w,h,true,'');comprobar(w,h,false,'#guardaparques')})
}
