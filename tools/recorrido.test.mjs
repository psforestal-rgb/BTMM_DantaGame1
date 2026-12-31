// Pruebas de navegación del juego real. Este documento mínimo simula eventos y almacenamiento,
// sin maquetación CSS. El dibujo, la carga de imágenes y el sonido se prueban por separado.
import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const leer=n=>readFileSync(new URL('../explora/'+n,import.meta.url),'utf8');
const html=leer('index.html');
const scripts=[...html.matchAll(/<script (?:defer|type="text\/plain" data-diferido) src="([^"?]+\.js)/g)].map(m=>m[1]);
const entrada=html.split('<section id="inicio"')[1].split('</section>')[0];
const controles=[...entrada.matchAll(/<button [^>]*?id="([^"]+)"/g)].map(m=>m[1]);
test('La portada tiene un solo control de cada tipo',()=>{
 for(const id of ['jugar','libreInicio','album','rutas','ropaInicio','peques','grandes','sonido','ajustes']){
  assert.equal(controles.filter(k=>k===id).length,1,id)
 }
});
const todos=n=>[n,...(n.children||[]).flatMap(todos)];
const texto=n=>todos(n).map(e=>e.textContent).join('');
const coincide=(e,s)=>s.startsWith('.')?(e.className||'').split(' ').includes(s.slice(1)):e.tagName===s.toUpperCase();
function juego(ancho=390,alto=844,almacen={},hash=''){
 const ids={},eventos=[],nada=()=>{},oyentes={};
 const escuchar=(k,fn)=>(oyentes[k]??=[]).push(fn),emitir=k=>{for(const fn of oyentes[k]||[])fn()};
 const marca=(e,v)=>{for(const h of todos(e))h.isConnected=v};
 function elemento(tag,id=''){
  const attrs={},hijos=[],oyentes={};
  const e={tagName:tag.toUpperCase(),id,children:hijos,style:{setProperty:nada},className:'',textContent:'',dataset:{},
   isConnected:true,clientWidth:ancho,clientHeight:alto,open:false,
   getContext:()=>new Proxy({},{get:(_,k)=>{
    if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop:nada});
    if(k==='setTransform')return ()=>{if(!e.isConnected)throw Error('Redibujo fuera del álbum');e.repintada=(e.repintada||0)+1};
    return nada
   }}),addEventListener:(k,f,captura)=>{if(captura)oyentes[k]=f},
   focus:()=>document.activeElement=e,setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],
   classList:{toggle:nada,add:nada,remove:nada},get firstChild(){return hijos[0]},get lastChild(){return hijos.at(-1)},
   appendChild(h){hijos.push(h);h.parentElement=e;return h},append(h){e.appendChild(typeof h==='string'?{textContent:h}:h)},
   replaceChildren(){for(const h of hijos)marca(h,false);hijos.length=0},
   remove(){const p=e.parentElement.children;p.splice(p.indexOf(e),1);marca(e,false)},
   showModal(){e.open=true},close(){e.open=false},
   querySelectorAll:s=>todos(e).slice(1).filter(n=>s.split(',').some(k=>coincide(n,k))),
   querySelector:s=>e.querySelectorAll(s)[0],
   tocar(){assert.ok(e.isConnected&&!e.disabled&&e.onclick,'Acción disponible '+texto(e));
    oyentes.click?.();e.onclick({stopPropagation:nada})}
  };
  return e
 }
 for(const [,tag,id] of html.matchAll(/<([a-z0-9]+)\b[^>]*?id="([^"]+)"/g))ids[id]=elemento(tag,id);
 const document={getElementById:k=>ids[k],createElement:elemento,createTextNode:t=>({textContent:t}),
  querySelectorAll:s=>s==='#inicio button'?controles.map(k=>ids[k]):[],addEventListener:escuchar};
 const contexto=vm.createContext({document,Path2D:class{},Image:class{},location:{hash},innerWidth:ancho,innerHeight:alto,
  window:{addEventListener:escuchar,matchMedia:()=>({matches:false})},localStorage:{getItem:k=>almacen[k],setItem:(k,v)=>almacen[k]=v},
  devicePixelRatio:1,performance:{now:()=>10},setTimeout:nada,clearTimeout:nada,
  requestAnimationFrame:fn=>eventos.push(fn),cancelAnimationFrame:nada,console});
 const run=c=>vm.runInContext(c,contexto);
 for(const n of scripts)vm.runInContext(leer(n),contexto,{filename:n});
 vm.runInContext('microjuegosListos=true',contexto);
 run(`
  listoYa=()=>{listo=true;menuInicio()};
  pintar=escenario=prepararSonido=croquisCerro=efecto=()=>{};
  personaje=galeria=()=>document.createElement('span');
  ilustrarGuarda=()=>nodo('div','postal');
  for(const act of [concierto,fotografo,bosque,barro,vigilantes,conducir,comunidad])act.pintarInsignia=()=>{};
  datos.voz=false;datos.sonido=false;
  bitmap.onload()
 `);
 const lista=k=>ids.contenido.querySelectorAll('.'+k),tick=()=>{for(const f of eventos.splice(0))f()};
 const ir=i=>{lista('campo-album')[i].tocar();assert.equal(lista('campo-album')[i].getAttribute('aria-pressed'),'true')};
 return {ids,document,run,lista,tick,ir,emitir,atras:()=>{run('atras()');tick()}}
}
// Entrada por Rutas. Se conserva la prueba de la caminata completa y del botón Detener.
function comprobar(ancho,alto,peques,acceso){
 const {ids,run:ejecutar,lista:clase}=juego(ancho,alto,{},acceso);
 const pulsar=b=>b.tocar();
 if(acceso){assert.equal(clase('campo').length,4);ejecutar('cerrar()')}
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
for(const [w,h] of [[320,568],[568,320],[390,844],[844,390],[1024,768]])for(const peques of [true,false]){
 test('Navegación · '+w+' × '+h+' · '+(peques?'Peques':'Grandes'),()=>{
  const almacen={};
  const {ids,run,lista,tick,ir,atras,document}=juego(w,h,almacen,peques?'':'#guardaparques');
  if(!peques){assert.equal(lista('campo').length,4);run('cerrar()')}
  (peques?ids.peques:ids.grandes).tocar();assert.equal(run('datos.peques'),peques);
  ids.album.tocar();
  assert.deepEqual(lista('campo-album').map(n=>n.getAttribute('aria-label')),['Láminas. 0 de 20','Retos. 0 de 4','Insignias. 0 de 7','Postales. 0 de 3']);
  assert.equal(lista('ficha').length,16);assert.equal(lista('filtro').length,0);
  tick();ids.panel.scrollTop=174;lista('ficha')[9].tocar();atras();
  assert.equal(ids.panel.scrollTop,174);assert.equal(document.activeElement,lista('ficha')[9]);
  ir(1);assert.equal(lista('campo').length,4);
  ir(2);assert.equal(lista('por-ganar').length,7);
  ir(3);assert.equal(lista('sin-postales').length,1);
  run("datos.sellos=['semilla'];datos.album=['dalia','turistas','paso']");
  ir(0);assert.equal(lista('ficha').length,17);
  assert.equal(lista('campo-album')[0].getAttribute('aria-label'),'Láminas. 2 de 20');
  assert.equal(lista('campo-album')[1].getAttribute('aria-label'),'Retos. 1 de 4');
  lista('filtro')[0].tocar();tick();assert.equal(document.activeElement,lista('filtro')[0]);
  assert.equal(lista('ficha').length,15);assert.equal(lista('falta').length,15);
  lista('ficha')[11].tocar();atras();assert.equal(document.activeElement,lista('ficha')[11]);
  assert.equal(lista('filtro')[0].getAttribute('aria-pressed'),'true');
  ir(1);assert.match(lista('campo')[0].getAttribute('aria-label'),/Jugar. Lámina ganada/);
  assert.match(lista('campo')[3].getAttribute('aria-label'),/Reto logrado. Lámina pendiente/);
  ir(0);assert.equal(lista('ficha').length,15);lista('filtro')[0].tocar();tick();assert.equal(lista('ficha').length,17);
  run('cerrar();datos.encuentro=true;reajustar()');
  assert.match(ids.jugar.innerHTML,/Jugar · 1\/7/);ids.jugar.tocar();assert.equal(run('fase().id'),'despertar');
  run('estado.paso=1;casa()');assert.match(ids.jugar.innerHTML,/Continuar · 1\/7/);
  const anterior=run('JSON.stringify(datos.partida)');
  assert.equal(ids.estadoPaseo.textContent,'Explorar');ids.libreInicio.tocar();assert(run('enCerro()'));
  run('estado.x=242;estado.y=48;estado.dir=-1;tiempoLibre=50.5;casa()');
  assert.equal(ids.estadoPaseo.textContent,'Retomar');assert.match(ids.libreInicio.getAttribute('aria-label'),/El poblado/);assert.equal(run('JSON.stringify(datos.partida)'),anterior);
  const otra=juego(h,w,almacen);
  otra.ids.jugar.tocar();assert.equal(otra.run('estado.paso'),1);assert.equal(otra.run('fase().id'),'despertar');assert(!otra.run('libre'));
  otra.run('casa()');otra.ids.libreInicio.tocar();
  assert.equal(otra.run('JSON.stringify([nombreLugar(),estado.x,estado.y,estado.dir,tiempoLibre])'),'["El poblado",242,48,-1,50.5]');
  otra.run('casa()');otra.ids.ropaInicio.tocar();assert(otra.ids.panel.open);otra.run('cerrar()');otra.ids.rutas.tocar();assert(otra.ids.panel.open)
 })
}
test('Colección completa · la lámina retirada se conserva y no eleva el máximo',()=>{
 const {run,ids,lista,ir,atras,tick,document}=juego();
 run('datos.album=Object.keys(fichas);datos.sellos=Object.keys(guardas);datos.insignias=Object.keys(insignias);datos.hechas=aventura.map(r=>r.id);menuInicio()');
 assert.match(ids.jugar.innerHTML,/Repetir · 1\/7/);
 ids.album.tocar();assert.equal(lista('filtro').length,0);assert.equal(lista('ficha').length,17);
 assert.equal(lista('campo-album')[0].getAttribute('aria-label'),'Láminas. 20 de 20');
 assert.equal(lista('campo-album')[1].getAttribute('aria-label'),'Retos. 4 de 4');
 ir(2);assert.equal(lista('distintivo').length,7);assert.equal(lista('por-ganar').length,0);
 ir(0);for(let i=0;i<17;i++){
  lista('ficha')[i].tocar();assert.equal(run('vista'),'detalle');atras();assert.equal(document.activeElement,lista('ficha')[i])
 }
 lista('ficha')[3].tocar();run('atras()');ir(1);tick();assert.equal(document.activeElement,lista('campo-album')[1])
});
test('Portada · paseo anterior, ruta extra, acceso por el cuaderno y por la pausa',()=>{
 const {ids,run,lista,atras}=juego(320,568,{'huellas.explora.2':JSON.stringify({paseo:{x:79,y:36,dir:-1},partida:{ruta:'jardinera',paso:1,x:34,y:56,dir:1}})});
 assert.match(ids.jugar.innerHTML,/Continuar<\/small>/);assert.doesNotMatch(ids.jugar.innerHTML,/\/7/);
 ids.libreInicio.tocar();assert.equal(run('nombreLugar()'),'El puesto');assert.equal(run('datos.paseo.v'),2);
 ids.cuaderno.tocar();assert.equal(run('vista'),'album');atras();assert(!ids.panel.open);
 ids.pausa.tocar();ids.contenido.querySelectorAll('button').find(n=>texto(n)==='Álbum').tocar();
 assert.equal(lista('campo-album').length,4);atras();assert.equal(run('vista'),'pausa');run('casa()');
 ids.jugar.tocar();assert.equal(run('fase().id'),'jardinera');assert.equal(run('estado.paso'),1)
});
test('Empezar de nuevo · se abre desde la pausa de un capítulo y de Vida libre, y desde Ajustes y ayuda',()=>{
 const {ids,run}=juego(320,568);
 const boton=t=>todos(ids.contenido).find(n=>n.tagName==='BUTTON'&&texto(n)===t);
 const comprobarPausa=()=>{
  ids.pausa.tocar();assert.equal(run('vista'),'pausa');
  // Está en la misma pausa, entre Ajustes y ayuda y Volver al inicio.
  const nombres=todos(ids.contenido).filter(n=>n.tagName==='BUTTON').map(texto);
  assert.deepEqual(nombres.slice(-3),['Ajustes y ayuda','Empezar de nuevo','Volver al inicio']);
  boton('Empezar de nuevo').tocar();assert.equal(ids.contenido.querySelector('h2').textContent,'Empezar de nuevo');
  for(const t of ['Solo los capítulos','Solo Vida libre','Todo el juego'])assert.ok(boton(t),t);
  boton('Solo Vida libre').tocar();assert.ok(boton('No, volver'));boton('No, volver').tocar();
  boton('Volver a la pausa').tocar();assert.equal(run('vista'),'pausa');
  // Desde Ajustes y ayuda vuelve a Ajustes.
  boton('Ajustes y ayuda').tocar();boton('Empezar de nuevo').tocar();assert.ok(boton('Volver a Ajustes'));
  run('cerrar()')
 };
 ids.jugar.tocar();assert.equal(run('fase().id'),'despertar');comprobarPausa();run('casa()');
 ids.libreInicio.tocar();assert(run('libre'));comprobarPausa();
 // Borrar desde la pausa sale de la partida y deja la portada.
 ids.pausa.tocar();boton('Empezar de nuevo').tocar();boton('Solo Vida libre').tocar();boton('Sí, borrar Vida libre').tocar();
 assert(!run('juega'));assert.equal(run('datos.paseo'),null);
 // Desde la portada, Ajustes y ayuda también lo ofrece.
 run('cerrar()');ids.ajustes.tocar();assert.ok(boton('Empezar de nuevo'))
});
test('Portada · sin almacenamiento se puede alternar durante la sesión',()=>{
 const {ids,run}=juego(390,844,null);
 assert(run('sinGuardar'));ids.jugar.tocar();run('estado.paso=2;casa()');ids.libreInicio.tocar();run('casa()');
 ids.jugar.tocar();assert.equal(run('estado.paso'),2);assert(!run('libre'))
});
for(const peques of [true,false])test('Retos · dos rondas completas sin duplicar sellos ni conceder láminas · '+(peques?'Peques':'Grandes'),()=>{
 const {run,ids,lista,ir,atras}=juego();
 run('datos.peques='+peques);
 ids.album.tocar();ir(1);
 const elegir=t=>lista('ficha').find(b=>texto(b)===t).tocar();
 for(let ronda=0;ronda<2;ronda++)for(let i=0;i<4;i++){
  lista('campo')[i].tocar();lista('principal')[0].tocar();assert.equal(run('vista'),'guardaparques');
  if(i===0)lista('punto')[texto(ids.contenido).includes('a la izquierda')?2:0].tocar();
  if(i===1)for(let n=0;n<(peques?1:2);n++){
   const t=lista('leccion')[0].textContent;
   elegir(run('fichas[Object.keys(notasFauna).find(k=>'+JSON.stringify(t)+'.endsWith(notasFauna[k][0]))][0]'))
  }
  if(i===2)for(const a of ['Botella','Envoltura'])elegir(a);
  if(i===3)for(const a of ['Fruto','Danta','Semillas','Brote'])elegir(a);
  assert.equal(lista('sello').length,1);atras();atras();assert.equal(run('datos.sellos.length'),ronda?4:i+1);
  assert.equal(run('datos.album.length'),0)
 }
});
test('Álbum · las cinco plantas muestran créditos y al terminar devuelven el foco a Jugar',()=>{
 const {run,ids,lista,tick,document}=juego();
 ids.album.tocar();lista('practicar')[0].tocar();
 for(let i=0;i<5;i++){
  const correcta='fotos/'+run('ensayos['+i+'][1]');
  lista('comparar')[0].children.find(e=>e.querySelector('img').src===correcta).tocar();
  assert.equal(lista('credito').length,2);lista('principal')[0].tocar()
 }
 tick();assert.equal(run('datos.recuerdo.length'),5);assert.equal(document.activeElement,lista('practicar')[0])
});
test('Postales · los fondos se sueltan, una carga tardía respeta el cierre y el foco vuelve a la foto',async()=>{
 const {run,ids,lista,tick,document,ir,atras}=juego();
 run(`
  datos.postales=Object.fromEntries(fotografoNaturaleza.objetivos.map(({id,x,y,z},i)=>[id,{v:1,i,x,y,z,t:3.5,q:false}]));
  globalThis.fondos=0;globalThis.esperaFoto=[];
  recursos.pedir=claves=>{fondos++;return new Promise(ok=>esperaFoto.push(ok))};
  recursos.soltar=claves=>{fondos--}
 `);
 const inicial=run('JSON.stringify(datos.postales)');
 ids.album.tocar();assert.equal(run('fondos'),0);
 for(let i=0;i<3;i++){
  ir(3);tick();assert.equal(lista('ficha').length,3);assert.equal(run('fondos'),1);
  assert.equal(lista('campo-album')[3].getAttribute('aria-label'),'Postales. 3 de 3');
  ids.panel.scrollTop=67;lista('ficha')[i].tocar();assert.equal(run('fondos'),1);
  assert.equal(lista('postal').length,1);atras();assert.equal(run('fondos'),1);
  assert.equal(document.activeElement,lista('ficha')[i]);assert.equal(ids.panel.scrollTop,67);
  ir(0);assert.equal(run('fondos'),0);
  run('esperaFoto.splice(0).forEach(ok=>ok())');await new Promise(ok=>setImmediate(ok));
  assert.equal(lista('ficha').length,16)
 }
 ir(3);lista('ficha')[0].tocar();const foto=lista('postal')[0],antes=foto.repintada;
 run('esperaFoto.splice(0).forEach(ok=>ok())');await new Promise(ok=>setImmediate(ok));
 assert.equal(foto.repintada,antes+1);atras();atras();assert.equal(run('fondos'),0);
 run('esperaFoto.splice(0).forEach(ok=>ok())');await new Promise(ok=>setImmediate(ok));
 assert.equal(run('JSON.stringify(datos.postales)'),inicial)
});
test('Mi danta · se conservan los accesorios equipados y los requisitos al volver a la portada',()=>{
 const almacen={},j=juego(390,844,almacen);
 j.ids.ropaInicio.tocar();assert.equal(j.lista('falta').length,8);assert.equal(j.lista('ficha')[1].disabled,true);j.atras();
 j.run("datos.hechas=['despertar'];datos.album=Object.keys(fichas).slice(0,8)");
 j.ids.ropaInicio.tocar();
 assert.equal(j.lista('ficha')[1].disabled,false);
 assert.equal(j.lista('ficha')[7].disabled,false);assert.equal(j.lista('ficha')[8].disabled,true);
 j.lista('ficha')[7].tocar();assert.equal(j.run('datos.acc'),'mariposa');j.atras();
 const otro=juego(844,390,almacen);otro.ids.ropaInicio.tocar();
 assert.equal(otro.lista('ficha')[7].getAttribute('aria-pressed'),'true');assert.equal(otro.lista('ficha')[8].disabled,true)
});

const destinoActivo=j=>j.run('viaje?.etapas[viaje.i]?.id');
const posicionActual=j=>j.run('[estado.x,estado.y,tiempoLibre,viaje?.i,viaje?.parada].join(",")');
function botonPaseo(j,nombre){
 const b=todos(j.ids.contenido).find(b=>b.tagName==='BUTTON'&&texto(b)===nombre);
 assert.ok(b,nombre);b.tocar()
}
function interrumpirJuego(j,orden){
 for(const k of orden){
  if(k==='ocultar'){j.document.hidden=true;j.emitir('visibilitychange')}
  else j.emitir(k)
 }
 j.run('for(let n=0;n<60;n++)avanzar(1/60)');
 j.document.hidden=false;j.emitir('visibilitychange')
}
for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]]){
 test('Continuidad · paseo y mapa con interrupciones en '+w+' × '+h,()=>{
  for(const guia of [true,false])for(const orden of [['blur'],['pagehide'],['ocultar','blur'],['blur','ocultar','pagehide'],['pagehide','ocultar','blur','resize']]){
   const j=juego(w,h),{ids,run}=j;
   ids.jugar.tocar();run('casa()');const partida=run('JSON.stringify(datos.partida)');
   ids.libreInicio.tocar();ids.pausa.tocar();botonPaseo(j,'Ver el mapa');
   if(guia)botonPaseo(j,'Paseo guiado');else j.lista('destinos')[0].children[6].tocar();
   run('for(let n=0;n<30;n++)avanzar(1/60)');
   const p=posicionActual(j),id=guia?'turbera':'poblado';
   assert.equal(destinoActivo(j),id);
   interrumpirJuego(j,orden);
   assert.equal(destinoActivo(j),id,orden.join(' '));assert.equal(posicionActual(j),p);
   assert.equal(run('vista'),'pausa');assert.equal(ids.panel.open,true);
   assert.ok(texto(ids.contenido).includes(guia?'1 de 11 · La turbera':'Destino · El poblado'));
   assert.equal(run('datos.paseo.tramo.id'),id);assert.equal(run('JSON.stringify(datos.partida)'),partida);
   botonPaseo(j,'Seguir el paseo');run('avanzar(1/60)');
   assert.notEqual(posicionActual(j),p);assert.equal(destinoActivo(j),id);
   ids.pausa.tocar();botonPaseo(j,'Detener el paseo');
   assert.equal(run('viaje'),null);assert.equal(ids.detener.hidden,true);
   assert.equal(run('datos.paseo.tramo'),undefined);
   const quieta=run('estado.x');run('avanzar(1/60)');assert.equal(run('estado.x'),quieta)
  }
 })
}
test('Continuidad · una vista abierta sigue abierta y al volver se conserva el tiempo de la parada',()=>{
 const j=juego(),{ids,run}=j;ids.libreInicio.tocar();
 run('paseoGuiado();for(let n=0;n<6000&&!viaje.parada;n++)avanzar(1/60);avanzar(.25)');
 assert.equal(run('viaje.i'),1);assert.equal(run('viaje.parada'),1.75);
 const p=posicionActual(j);
 ids.pausa.tocar();botonPaseo(j,'Ver el mapa');
 const panel=ids.contenido.firstChild;
 interrumpirJuego(j,['blur','ocultar','pagehide']);
 assert.equal(ids.contenido.firstChild,panel);assert.equal(run('vista'),'plano');
 assert.equal(posicionActual(j),p);botonPaseo(j,'Volver al juego');run('avanzar(.25)');
 assert.equal(run('viaje.parada'),1.5);assert.equal(destinoActivo(j),'paramo')
});
test('Continuidad · la entrada manual se suelta, sin arrancar otro viaje ni dejar la voz activa',()=>{
 const j=juego(),{ids,run}=j;ids.libreInicio.tocar();
 run("globalThis.cancelada=false;datos.voz=true;window.speechSynthesis={cancel(){cancelada=true}};mando.dedo=8;mando.x=1;teclas.add('a');destino={x:30,y:30};arrastre={id:9}");
 interrumpirJuego(j,['blur','ocultar','pagehide']);
 assert(run('cancelada&&!teclas.size&&mando.dedo===null&&mando.x===0&&!destino&&!viaje&&!arrastre'));
 botonPaseo(j,'Seguir jugando');const x=run('estado.x');run('avanzar(1/60)');assert.equal(run('estado.x'),x)
});
test('Continuidad · una recarga recupera el viaje en pausa, con la parada correcta a la ida y a la vuelta',()=>{
 for(const horizontal of [true,false])for(const prev of [false,true])for(const indice of [1,5,9,10]){
  const almacen={},w=horizontal?844:390,h=horizontal?390:844,j=juego(w,h,almacen);j.ids.libreInicio.tocar();
  j.run((prev?'estado.x=34;':'')+'paseoGuiado();viaje.i='+(indice+Number(prev))+';viaje.parada=1.25;tiempoLibre=43;guardar()');
  const id=destinoActivo(j),p=posicionActual(j);
  const otro=juego(h,w,almacen);otro.ids.libreInicio.tocar();
  assert.equal(otro.run('vista'),'pausa');assert.equal(destinoActivo(otro),id);assert.equal(posicionActual(otro),p);
  assert.equal(otro.run('viaje.etapas.length'),prev?12:11);
  assert.equal(otro.run('viaje.etapas.at(-2).x'),horizontal?23.8:21.3);
  assert.equal(otro.run('viaje.etapas[viaje.i].x'),[1,5].includes(indice)?(indice===1?159.7:166.7):indice===9?(horizontal?23.8:21.3):79);
  assert(otro.run('pistasVistas.has("turbera")'));
  otro.run('avanzar(1)');assert.equal(posicionActual(otro),p);
  botonPaseo(otro,'Seguir el paseo');otro.run('avanzar(.25)');assert.equal(otro.run('viaje.parada'),1)
 }
});
test('Continuidad · recarga de un destino del mapa, llegada y nueva partida sin destino residual',()=>{
 const almacen={},j=juego(844,390,almacen);
 j.ids.libreInicio.tocar();j.run("irA('poblado');avanzar(.2)");j.emitir('pagehide');
 const nuevo=juego(390,844,almacen);nuevo.ids.libreInicio.tocar();
 assert.equal(destinoActivo(nuevo),'poblado');assert.equal(nuevo.run('viaje.guiado'),false);
 botonPaseo(nuevo,'Seguir el paseo');nuevo.run('for(let n=0;n<14400&&viaje;n++)avanzar(1/60)');
 assert.equal(nuevo.run('viaje'),null);assert.equal(nuevo.run('ambienteActual().id'),'poblado');
 const fin=juego(390,844,almacen);fin.ids.libreInicio.tocar();assert.equal(fin.run('viaje'),null);assert(!fin.ids.panel.open);
 assert.equal(fin.run('ambienteActual().id'),'poblado')
});
test('Continuidad · tramos inválidos se descartan sin perder el lugar, la hora o la partida',()=>{
 const base={i:0,id:'turbera',previa:false,horizontal:true,espera:1};
 for(const tramo of [null,'turbera',{id:'falso'},{...base,i:-1},{...base,i:1.5},{...base,i:12},{...base,previa:'no'},{...base,horizontal:0},{...base,espera:3},{...base,espera:-1},{...base,id:'poblado'}]){
  const paseo={v:2,x:89,y:42,dir:-1,dia:2,reloj:35,tramo},partida={ruta:'despertar',paso:1,x:40,y:50,dir:1};
  const j=juego(320,568,{'huellas.explora.2':JSON.stringify({paseo,partida})});j.ids.libreInicio.tocar();
  assert(j.run('!viaje&&!panel.open&&estado.x===89&&estado.y===42&&tiempoLibre===35&&diaDelCerro()===2&&datos.partida.paso===1'));
  assert.equal(j.run('datos.paseo.tramo'),undefined)
 }
});
test('Continuidad · un paseo completo con una recarga en cada tramo termina en el puesto',()=>{
 const almacen={};
 let j=juego(390,844,almacen);
 j.ids.jugar.tocar();j.run('casa()');
 const partida=JSON.parse(j.run('JSON.stringify(datos.partida)'));
 j.ids.libreInicio.tocar();j.run('paseoGuiado()');
 const orden=['turbera','paramo','carretera','poblado','carretera','paramo','turbera','puesto','senderos','robledal','puesto'];
 for(const [i,id] of orden.entries()){
  j.run('for(let n=0;n<151;n++)avanzar(1/60)');
  assert.equal(destinoActivo(j),id);assert.equal(j.run('viaje.i'),i);
  const p=j.run('[estado.x,estado.y,estado.dir,viaje.i].join(",")');
  interrumpirJuego(j,['blur','ocultar','pagehide']);
  j=i%2?juego(390,844,almacen):juego(844,390,almacen);j.ids.libreInicio.tocar();
  assert.equal(j.run('[estado.x,estado.y,estado.dir,viaje.i].join(",")'),p);
  assert.equal(destinoActivo(j),id);assert.equal(j.run('vista'),'pausa');
  botonPaseo(j,'Seguir el paseo');
  j.run('for(let n=0;n<7200&&viaje&&viaje.i==='+i+';n++)avanzar(1/60)');
  assert.equal(j.run('ambienteActual().id'),id);assert.deepEqual(JSON.parse(j.run('JSON.stringify(datos.partida)')),partida)
 }
 assert.equal(j.run('viaje'),null);assert.equal(j.run('datos.paseo.tramo'),undefined);
 assert.equal(j.run('nombreLugar()'),'El puesto');assert.equal(j.ids.detener.hidden,true)
});

test('Publicación · las tres entradas sirven el mismo juego y resuelven todos los recursos en Explora',()=>{
 const base=new URL('https://example.org/BTMM_DantaGame1/');
 const ruta=new URL('explora/',base);
 const enlaces=src=>Array.from(src.matchAll(/\b(?:src|href)="([^"]+)"/g),m=>m[1]);
 const esperados=enlaces(html).map(path=>new URL(path,ruta).href);
 assert.ok(esperados.length>0);
 for(const path of ['index.html','jugar/index.html','explora/index.html']){
  const doc=leer('../'+path);
  const url=new URL(path,base);
  const directorio=new URL(doc.match(/<base href="([^"]+)">/)?.[1]||'./',url);
  assert.equal(directorio.href,ruta.href);
  assert.equal(doc.replace(/<base href="[^"]+">\n/,''),html);
  assert.deepEqual(enlaces(doc.replace(/<base href="[^"]+">/,'')).map(x=>new URL(x,directorio).href),esperados);
  assert.equal(new URL('../versions/',directorio).href,new URL('versions/',base).href);
 }
});
test('Publicación · la versión de cada guion y estilo corresponde al archivo publicado',async()=>{
 const {createHash}=await import('node:crypto');
 const urls=[...html.matchAll(/\b(?:src|href)="([^"]+\.(?:js|css))(?:\?([^"]*))?"/g)];
 assert.ok(urls.some(m=>m[1]==='publicado/estilo.css')&&urls.some(m=>m[1]==='publicado/juego.js'));
 for(const [,archivo,query] of urls){
  const bytes=readFileSync(new URL('../explora/'+archivo,import.meta.url));
  const version=createHash('sha256').update(bytes).digest('hex').slice(0,12);
  assert.equal(query,'v='+version,archivo+' cambió. Ejecutá npm run build.');
 }
});

test('Publicación sin comentarios · cada copia publicada es su fuente sin las líneas de comentario y la página solo pide copias',async()=>{
 const {sinComentarios,estiloPublicado,archivosPublicados}=await import('./publicar-explora.mjs');
 // Todo guion y la hoja de estilo salen de explora/publicado/.
 const pedidos=[...html.matchAll(/\b(?:src|href)="([^"?]+\.(?:js|css))/g)].map(m=>m[1]);
 assert.ok(pedidos.length>20&&pedidos.every(p=>p.startsWith('publicado/')),'la página pide un archivo fuera de publicado/');
 const lista=archivosPublicados(html);
 assert.deepEqual(lista,pedidos.map(p=>p.slice('publicado/'.length)));
 for(const archivo of lista){
  const fuente=leer(archivo),copia=leer('publicado/'+archivo);
  assert.equal(copia,archivo.endsWith('.css')?estiloPublicado(fuente):sinComentarios(fuente),archivo+' está desactualizado. Ejecutá npm run build.');
  // Cada línea de la copia sigue en la fuente, en el mismo orden: solo se quitaron líneas.
  const lineas=fuente.split('\n');let i=0;
  for(const l of copia.split('\n')){const j=lineas.indexOf(archivo.endsWith('.css')?l.replace(/url\(\.\.\//g,'url('):l,i);assert.ok(j>=i,archivo+': línea nueva');i=j+1}
 }
 // Lo que se quita y lo que se deja.
 const muestra=["// nota","const a='//no';  // al final","/* bloque","   de dos líneas */","let b=`/* plantilla */`;","/* una */","x=1/2;"].join('\n');
 assert.equal(sinComentarios(muestra),["const a='//no';  // al final","let b=`/* plantilla */`;","x=1/2;"].join('\n'));
 assert.equal(estiloPublicado('a{background:url(x.webp)}\n/* c */\nb{src:url(data:x)}'),'a{background:url(../x.webp)}\nb{src:url(data:x)}')
});
