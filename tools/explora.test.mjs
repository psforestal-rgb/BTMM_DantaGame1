/* Pruebas de reglas sin dependencias externas. Se ejecutan con node --test tools/explora.test.mjs. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import vm from 'node:vm';
import {portada} from './publicar-explora.mjs';
const dir=process.env.EXPLORA_DIR||fileURLToPath(new URL('../explora/',import.meta.url));
const guiones=[...readFileSync(join(dir,'index.html'),'utf8').matchAll(/<script (?:defer|type="text\/plain" data-diferido) src="([^"?]+)\.js/g)].map(m=>m[1]);
// registro: entradas que se agregan a recursosArte antes de construir las escenas (arte simulado, solo en pruebas).
function mundo(W,H,datos={},{registro,hasta}={}){
 const listeners={},nodemap={};
 function el(id){
  const events={};let pointer=null;
  return {id,events,clientWidth:W,clientHeight:H,style:{},
   setPointerCapture(k){pointer=k},hasPointerCapture:k=>pointer===k,releasePointerCapture(){pointer=null},
   getBoundingClientRect:()=>({left:W-110,top:H-110,width:100,height:100}),classList:{add(){},remove(){},toggle(){}},getContext:()=>({setTransform(){}}),setAttribute(){},addEventListener(k,v){events[k]=v},appendChild(){},focus(){},open:false}
 }
 const ctx=vm.createContext({document:{getElementById:id=>nodemap[id]??=el(id),createElement:el,addEventListener(){}},
  window:{addEventListener(k,v){listeners[k]=v},matchMedia:()=>({matches:false})},localStorage:{getItem:key=>datos[key],setItem:(k,v)=>{datos[k]=v}},
  performance:{now:()=>0},Image:class{},devicePixelRatio:1,console,assert});
 // Temporizadores simulados: avanzan solo con reloj.avanzar(ms), así una prueba controla cada silencio entre cantos.
 const reloj={ahora:0,n:0,tareas:new Map(),avanzar(ms){
  const fin=this.ahora+ms;
  for(;;){
   let prox=null;for(const [id,t] of this.tareas)if(t.t<=fin&&(!prox||t.t<prox[1].t))prox=[id,t];
   if(!prox)break;this.tareas.delete(prox[0]);this.ahora=prox[1].t;prox[1].fn()
  }
  this.ahora=fin
 }};
 Object.assign(ctx,{reloj,oyentes:listeners,setTimeout:(fn,ms)=>{const id=++reloj.n;reloj.tareas.set(id,{fn,t:reloj.ahora+(ms||0)});return id},clearTimeout:id=>{reloj.tareas.delete(id)}});
 const run=s=>vm.runInContext(s,ctx);
 // Mismo orden de carga que la página.
 for(const n of guiones) {
  // hasta: la página a medio cargar, sin ese archivo ni los siguientes.
  if(hasta&&n.endsWith('/'+hasta))break;
  let codigo=readFileSync(join(dir,n+'.js'),'utf8');
  if(n==='escenas'&&registro)codigo=codigo.replace('const recursosArte={','const recursosArte={...'+JSON.stringify(registro)+',');
  if(n.endsWith('paneles'))codigo=codigo.split('for(const b of document.querySelectorAll')[0]+codigo.match(/const primeraPendiente=.*\n/)[0];
  vm.runInContext(codigo,ctx,{filename:n+'.js'})
 }
 if(hasta)return {run,listeners,datos};
 // En la página los microjuegos llegan después de la portada; aquí se cargaron en el mismo orden.
 vm.runInContext('microjuegosListos=true',ctx);
 run(`
  function silenciar(){}
  let preguntas=0,detalles=0;const abrirReal=abrir;
  const pintarConLuz=pintar;
  escenario=pintar=abrir=galeria=parrafo=boton=nodo=menuInicio=silenciar;
  cercaDe=()=>detalles++;
  pregunta=()=>{preguntas++;panel.open=true};cerrar=()=>panel.open=false;
  // El microjuego del capítulo 3 se prueba por su estado; sus vistas no tocan este documento simulado.
  let vistasBosque=0;bosque.mostrar=()=>{vistasBosque++;panel.open=true};
  // Lo mismo con Detectives del barro (capítulo 4).
  let vistasBarro=0;barro.mostrar=()=>{vistasBarro++;panel.open=true};
  // Y con Vigilantes del páramo (capítulo 5).
  let vistasVigia=0;vigilantes.mostrar=()=>{vistasVigia++;panel.open=true};
  // Y con ¡Ahora conducís vos! (capítulo 6).
  let vistasConducir=0;conducir.mostrar=()=>{vistasConducir++;panel.open=true};
  // Y con Una comunidad amiga de las dantas (capítulo 7).
  let vistasComunidad=0;comunidad.mostrar=()=>{vistasComunidad++;panel.open=true};
  // Y con El concierto del amanecer (capítulo 1).
  let vistasConcierto=0;concierto.mostrar=()=>{vistasConcierto++;panel.open=true};
  // Y con El fotógrafo de la naturaleza (capítulo 2): fotografo.foto() llama a mostrar('guardada').
  let vistasFoto=0;fotografo.mostrar=()=>{vistasFoto++;panel.open=true};
  // Toma una postal lista de la especie: encuadre de referencia, zoom del objetivo y un instante en la ventana.
  function fotoLista(id){const o=fotografoNaturaleza.objetivos.find(x=>x.id===id);fotografo.elegir(id);fotografo.zoom(Math.round((o.z-fotografo.v.z)/.25));fotografo.mover(o.x-fotografo.v.x,o.y-fotografo.v.y);fotografo.instante=3.4;return fotografo.foto()}
  // Resuelve el microjuego del capítulo actual sin errores (o con los que ya se hayan hecho).
  function resolverMicro(){
   if(fase().microjuego==='fotografo'){for(const {id} of fotografoNaturaleza.objetivos)if(!fotografo.micro().hechas.includes(id))fotoLista(id);return fotografo.seguir()}
   if(fase().microjuego==='concierto'){
    if(concierto.micro().fase==='practica')concierto.comenzar();
    for(let i=0;i<6&&!concierto.completo();i++){const m=concierto.micro();if(!m.resuelto){const c=concierto.correcta;if(Array.isArray(c)){concierto.borrar();for(const k of c)concierto.elegir(k)}else concierto.elegir(c)}concierto.siguiente()}
    return concierto.seguir()
   }
   if(fase().microjuego==='bosque'){bosque.elegir('robleVeterano');for(const [k] of bosqueEscondido.plantas)bosque.hallar(k);return bosque.seguir()}
   if(fase().microjuego==='barro'){for(let i=0;i<9&&!barro.completo();i++){barro.elegir(barro.micro().huella);barro.siguiente()}if(barro.micro()?.huella)barro.siguiente();return barro.seguir()}
   if(fase().microjuego==='vigilantes'){for(let i=0;i<9&&!vigilantes.completo();i++){if(!vigilantes.micro().resuelto)vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente()}return vigilantes.seguir()}
   if(fase().microjuego==='conducir'){for(let i=0;i<9&&!conducir.completo();i++){if(!conducir.micro().resuelto)conducir.elegir(conducir.correcta);conducir.siguiente()}return conducir.seguir()}
   if(fase().microjuego==='comunidad'){for(let i=0;i<9&&!comunidad.completo();i++){if(!comunidad.micro().resuelto)comunidad.elegir(comunidad.correcta);comunidad.siguiente()}return comunidad.seguir()}
   return false
  }
  function sim(seconds){for(let i=0;i<seconds*60;i++)avanzar(1/60)}
  // Índice de una ruta por su id: las pruebas no dependen del número de capítulo.
  const R=id=>{const i=indiceRuta(id);if(i<0)throw Error('Falta la ruta '+id);return i};
  function apuntar(tipo,dx=0,dy=0,id=1){
   const r=disco.getBoundingClientRect();
   disco.events[tipo]({button:0,pointerId:id,clientX:r.left+r.width/2+dx,clientY:r.top+r.height/2+dy,preventDefault(){}})
  }
  function visita(id){
   let obj=objetos().find(o=>o.id===id);
   if(!obj)throw Error('Falta '+id);
   const cx=obj.x,cy=obj.y-obj.h*.45;
   assert.equal(encontrar(cx,cy)?.id,id,'zona táctil '+id+' en '+fase().nombre);
   ir(cx,cy,true);sim(10)
  }
  reajustar();
 `);
 return {run,listeners,datos}
}
for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]])for(const peq of [true,false]){
 test((peq?'Peques':'Grandes')+' '+w+' × '+h+' · 7 capítulos y la ruta extra: 24 pasos, 4 decisiones finales, 20 láminas',()=>{
 const env=mundo(w,h);
 env.run(`datos.mando='tocar';datos.peques=${peq};datos.encuentro=true;
 assert.equal(aventura.length,7);
 const jugables=[...aventura,...rutas.filter(r=>!r.aventura&&!r.soloLibre)];assert.equal(jugables.length,8);
 const extra={despertar:['pizote'],senderos:['ave'],robledal:['ave'],jardinera:['animal']};
 // Preguntas finales esperadas: la de La carretera va dentro de ¡Ahora conducís vos! y no se abre aparte.
 let esperadas=0;
 jugables.forEach((r,n)=>{
  iniciar(rutas.indexOf(r));
  for(const id of extra[r.id]||[])visita(id);
  for(let j=0;j<3;j++){
   assert.equal(estado.paso,j);
   // En la carretera la danta se queda del lado del bosque, aunque se toque el asfalto.
   if(r.id==='carretera'&&j===0){ir(X(78),Y(12),false);sim(3);assert.ok(estado.y>=62);ir(X(40),Y(45),true);sim(2);assert.ok(estado.y>=62)}
   visita(fase().pasos[j][0]);
   assert.equal(estado.paso,j+1,fase().nombre+' paso '+j);
  }
  // En El despertar: El concierto del amanecer, con un error en la primera ronda; cierra el capítulo sin otra pregunta.
  if(r.microjuego==='concierto'){
   sim(3);assert.equal(preguntas,esperadas);assert.equal(concierto.modo,'aventura');assert.equal(estado.micro.fase,'practica');
   assert.ok(concierto.comenzar());const m=estado.micro;assert.equal(m.secuencia.length,${peq}?2:3);
   assert.equal(concierto.elegir(conciertoAmanecer.aves.map(a=>a.id).find(k=>k!==concierto.correcta)),'pista');
   assert.ok(resolverMicro());panel.open=false;assert.ok(datos.insignias.includes('exploradorBosque'));
   assert.equal(preguntas,esperadas,'la decisión final no se repite');
   assert.equal(datos.hechas.length,n+1);assert.ok(datos.album.includes('turistas'));return
  }
  // En Los senderos: El fotógrafo de la naturaleza, con una foto sin zoom; cierra el capítulo sin otra pregunta.
  if(r.microjuego==='fotografo'){
   sim(3);assert.equal(preguntas,esperadas);assert.equal(fotografo.modo,'aventura');assert.deepEqual(estado.micro.hechas,[]);
   fotografo.elegir('danta');fotografo.mover(300,-200);fotografo.instante=3.4;assert.equal(fotografo.foto().resultado,'guia');
   assert.ok(resolverMicro());panel.open=false;assert.ok(datos.insignias.includes('fotografoNaturaleza'));
   assert.equal(preguntas,esperadas,'la decisión final no se repite');assert.deepEqual(Object.keys(datos.postales).sort(),['colibri','danta','quetzal']);
   assert.equal(datos.hechas.length,n+1);assert.ok(datos.album.includes('turistas'));return
  }
  // En El robledal, antes de la decisión final: El bosque escondido y El jardín del roble.
  if(r.microjuego==='bosque'){
   sim(3);assert.equal(preguntas,esperadas,'el microjuego va antes de la decisión final');assert.equal(estado.micro.fase,'robles');
   assert.equal(bosque.elegir('robleJoven'),'pista');assert.equal(bosque.elegir('robleVeterano'),'bien');
   for(const [k] of bosqueEscondido.plantas)bosque.hallar(k);
   assert.ok(bosque.seguir());panel.open=false
  }
  // En La turbera, antes de la decisión final: Detectives del barro, con un error y su pista.
  if(r.microjuego==='barro'){
   sim(3);assert.equal(preguntas,esperadas,'el microjuego va antes de la decisión final');assert.equal(estado.micro.fase,'huellas');
   const m=estado.micro;assert.equal(m.opciones.length,${peq}?2:3);
   assert.equal(barro.elegir(m.opciones.find(k=>k!==m.huella)),'pista');
   assert.ok(resolverMicro());panel.open=false
  }
  // En El páramo, antes de la decisión final: Vigilantes del páramo, con un error en el aviso y su pista.
  if(r.microjuego==='vigilantes'){
   sim(3);assert.equal(preguntas,esperadas,'el microjuego va antes de la decisión final');assert.equal(estado.micro.fase,'momentos');
   const m=estado.micro;assert.equal(m.opciones.length,${peq}?2:3);
   vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente();vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente();
   assert.equal(vigilantes.elegir(m.opciones.find(k=>k!==vigilantes.correcta)),'pista');assert.equal(m.paso,2);
   assert.ok(resolverMicro());panel.open=false;assert.ok(datos.insignias.includes('vigilanteParamo'))
  }
  // En La carretera: ¡Ahora conducís vos!, con un error en la señal; al terminar se cierra el capítulo sin otra pregunta.
  if(r.microjuego==='conducir'){
   sim(3);assert.equal(preguntas,esperadas);assert.equal(estado.micro.fase,'momentos');
   const m=estado.micro;assert.equal(m.opciones.length,${peq}?2:3);
   assert.equal(conducir.elegir(m.opciones.find(k=>k!==conducir.correcta)),'pista');
   assert.ok(resolverMicro());panel.open=false;assert.ok(datos.insignias.includes('protectorCaminos'));
   assert.equal(preguntas,esperadas,'la decisión de la velocidad no se repite');
   assert.equal(datos.hechas.length,n+1);assert.ok(datos.hechas.includes(r.id));assert.ok(datos.album.includes('camino'));return
  }
  // En El poblado: Una comunidad amiga de las dantas, con un error en la soda; la foto es la decisión final.
  if(r.microjuego==='comunidad'){
   sim(3);assert.equal(preguntas,esperadas);assert.equal(estado.micro.fase,'momentos');
   const m=estado.micro;assert.equal(m.opciones.length,${peq}?2:3);
   comunidad.elegir(comunidad.correcta);comunidad.siguiente();
   assert.equal(comunidad.elegir(m.opciones.find(k=>k!==comunidad.correcta)),'pista');assert.equal(m.trato.visita,'comida');
   assert.ok(resolverMicro());panel.open=false;assert.ok(datos.insignias.includes('amigoDantas'));
   assert.equal(preguntas,esperadas,'la decisión de la foto no se repite');
   assert.equal(datos.hechas.length,n+1);assert.ok(datos.hechas.includes(r.id));assert.ok(datos.album.includes(r.final[0]));return
  }
  esperadas++;assert.equal(preguntas,esperadas);
  completar();assert.equal(datos.hechas.length,n+1);assert.ok(datos.hechas.includes(r.id))
 });
 const ganables=Object.keys(fichas).filter(id=>!laminasRetiradas.has(id));
 assert.equal(ganables.length,20);
 assert.deepEqual(ganables.filter(id=>!datos.album.includes(id)),[]);
 assert.ok(!datos.album.includes('paso'),'la lámina del paso de fauna ya no se gana');
 assert.equal(datos.partida,null);
 `)
 })
}
test('Continuar y explorar sin reemplazar la aventura',()=>{
 const datos={'danta.run.v1':'partida anterior'};let ses=mundo(390,844,datos);
 ses.run("iniciar(0);visita('flor');guardar()");
 const env=mundo(844,390,datos);
 env.run("iniciar(0,false,true);assert.equal(estado.paso,1);visita('otra');assert.equal(estado.paso,2);iniciar(R('turbera'),true);sim(12);guardar();assert.equal(datos.partida.ruta,'despertar');assert.equal(datos.partida.paso,2)");
 assert.equal(datos['danta.run.v1'],'partida anterior')
})
test('La carretera mantiene los carros en dos carriles, sin cambios de modelo a la vista',()=>{
 for(const [w,h] of [[320,568],[568,320],[390,844],[844,390],[1363,936]]){
  mundo(w,h).run(`(()=>{
   iniciar(R('carretera'));datos.reducir=false;
   if(ancho){assert.ok(rect.h>H*.6);assert.ok(rect.x>=.16*Math.min(W,H))}
   assert.equal(arteDeCapa(escenas.carretera.capas.find(c=>c.id==='carretera')),false);
   for(let i=0;i<2;i++){
    const modelos=new Set();let ultimo=null;
    for(let j=0;j<1200;j++){
     const c=carroVia(i,j/20),{centro,r}=trazadoVia(c.x);
     assert.ok(centro+r<Y(58));assert.ok(centro-r>Y(30));
     assert.equal(c.flip,i===0);assert.ok(i?c.y>centro:c.y<centro);
     for(const dx of [-.7*c.h,.7*c.h]){
      const y=c.y+dx*Math.tan(c.flip?-c.giro:c.giro)-trazadoVia(c.x+dx).centro;
      assert.ok(i?y>0&&y<r:y<0&&y>-r)
     }
     if(c.x<-c.h||c.x>W+c.h){ultimo=null;continue}
     if(ultimo){assert.equal(c.k,ultimo.k);assert.ok(i?c.x>ultimo.x:c.x<ultimo.x)}
     modelos.add(c.k);ultimo=c
    }
    if(i)assert.ok(modelos.has('veh_sinac_r')&&modelos.has('veh_car_yellow'))
   }
   datos.reducir=true;
   for(let i=0;i<2;i++){
    const c=carroVia(i,0);assert.deepEqual(c,carroVia(i,85));assert.ok(c.x>c.h&&c.x<W-c.h)
   }
  })()`)
 }
});
test('El refugio, las cañas y los frutos siguen al sur, con la otra danta observable desde el bosque',()=>{
 const claves=['cieloCarretera','lejaniaCarretera','cerrosCarretera','arboledaCarretera','sueloCarretera',
  'frutosCarretera','avisoDanta','orillaCarretera','robleAdulto','interamericanaTramo','chusqueaTurbera','puyaParamo'];
 const extra=['mochilaCarretera','insigniaProtectorCaminos'];
 const registro=Object.fromEntries([...claves,...extra].map(k=>[k,{src:'arte/cap6-carretera/'+k+'.webp',ancho:110,alto:130,ancla:[.48,.95],capitulos:[],anticipar:false}]));
 for(const [w,h] of [[320,568],[568,320],[390,844],[844,390]]){
  mundo(w,h,{},{registro}).run(`(()=>{
   const antes=recursos.clavesDe('carretera',true),alEntrar=recursos.clavesDe('carretera');
   for(const k of ${JSON.stringify(claves)})assert.ok(alEntrar.has(k)&&!antes.has(k),k);
   for(const k of ${JSON.stringify(extra)})assert.ok(!alEntrar.has(k)&&!antes.has(k)&&escenas.carretera.bajoDemanda.includes(k),k);
   assert.ok(!escenas.carretera.capas.some(c=>c.id==='camino'));
   datos.mando='tocar';iniciar(R('carretera'));
   const listas=new Set(),original=recursos.imagen;
   recursos.imagen=k=>listas.has(k)?{}:null;
   for(const id of ['espera','canas','fruta']){
    const porId=()=>objetos().find(o=>o.id===id),simple=porId(),k=vegetacionVia[id][0];
    assert.ok(!simple.imagen&&simple.y>=Y(62));
    listas.add(k);const o=porId();
    assert.equal(o.imagen,k);assert.equal(o.k,simple.k);assert.equal(o.y,simple.y);
    assert.equal(encontrar(o.cx,o.cy).id,id);
    ir(o.cx,o.cy,true);sim(4);assert.ok(estado.y>=62);assert.equal(estado.paso,['espera','canas','fruta'].indexOf(id)+1)
   }
   assert.equal(objetos().find(o=>o.id==='canas').k,'mordido');recursos.imagen=original;
   iniciar(R('carretera'),true);const par=objetos().find(o=>o.id==='par'),y=estado.y;
   ir(par.cx,par.y-par.h*.49,true);assert.equal(estado.y,y);assert.equal(destino,null);assert.ok(datos.album.includes('danta'));
   cerrar();ir(X(51),Y(46),true);sim(2);assert.ok(estado.y>=62)
  })()`)
 }
});
test('Movilidad reducida y visita libre a la carretera sin túnel ni objetivos sobre el asfalto',()=>{
 const env=mundo(320,568);
 env.run(`datos.reducir=true;iniciar(R('carretera'),true);
  assert.ok(!fase().objetos.some(o=>o[0]==='tunel'||o[1]==='paso'));
  for(let i=0;i<40;i++){retoLibre();const o=fase().objetos.find(o=>o[0]===libreId);assert.ok(o[3]>59,'meta del lado del bosque: '+libreId)}
  libreId='canas';visita('canas');assert.ok(datos.album.includes('bambu'));assert.ok(estado.y>=62)`)
})
test('Fotos con archivo y crédito y persistencia restringida',()=>{
 const env=mundo(412,892);
 env.run(`localStorage.setItem=()=>{throw Error('quota')};iniciar();visita('flor');assert.ok(sinGuardar);assert.ok(datos.album.includes('dalia'))`);
 for(let n of env.run('ensayos.flatMap(e=>e.slice(1,3))')){
  assert.ok(readFileSync(join(dir,'fotos',n)).length>2048);
  assert.ok(env.run('creditos['+JSON.stringify(n)+']'))
 }
})


test('Los sellos son opcionales y se conservan sin regalar láminas ni mover la partida',()=>{
 const datos={};
 const env=mundo(390,844,datos);
 env.run(`iniciar(0);visita('flor');guardar();
  const previo=JSON.stringify(datos.partida);
  assert.equal(datos.sellos.length,0);
  assert.equal(Object.keys(fichas).length,21);
  for(const id of Object.keys(guardas)){
   assert.ok(fichas[id]);sellarReto(id);sellarReto(id)
  }
  sellarReto('danta');sellarReto('__proto__');
  assert.equal(datos.sellos.length,4);
  assert.equal(datos.album.length,1);
  assert.equal(JSON.stringify(datos.partida),previo);
  assert.equal(datos.hechas.length,0)`);
 const ses=mundo(320,568,datos);
 ses.run(`assert.equal(datos.sellos.join(','),'turistas,guarda,limpieza,semilla');
  assert.equal(datos.partida.paso,1);assert.equal(datos.album.join(','),'dalia')`);
 assert.ok(readFileSync(join(dir,'equipo.webp')).length>1000)
});
test('Compatibilidad con partidas sin sellos y descarte de datos ajenos',()=>{
 const previo={album:['roble','guarda'],hechas:[1],recuerdo:['roble']};
 for(const sellos of [undefined,'no',null,['x','guarda','guarda','dalia','__proto__',4,['limpieza']]]){
  const env=mundo(390,844,{'huellas.explora.1':JSON.stringify({...previo,sellos})});
  env.run(`assert.equal(datos.sellos.length,${Array.isArray(sellos)?1:0});
   assert.equal(datos.album.join(','),'roble,guarda');
   assert.equal(datos.recuerdo[0],'roble');assert.equal(datos.hechas[0],'robledal')`)
 }
});
test('Fauna, binoculares y mochila dan otra oportunidad antes de resolver',()=>{
 const env=mundo(390,844);
 env.run(`const nada=()=>{},registro=[];
  let botones=[],resueltos=0;
  const p={replaceChildren(){botones=[]},firstChild:{focus:nada},remove:nada};
  boton=(txt,fn)=>{const b={txt,fn,setAttribute:nada,classList:{add:nada}};botones.push(b);return b};
  nodo=(tipo,clase,txt,padre)=>{if(tipo==='span')padre.txt=txt;return p};
  for(const peques of [true,false]){
   datos.peques=peques;resueltos=0;
   libreta(p,t=>registro.push(t),()=>resueltos++);
   for(let n=0;n<(peques?1:2);n++){
    const clave=Object.keys(notasFauna).find(k=>registro.at(-1).endsWith(notasFauna[k][0]));
    assert.ok(clave);
    assert.equal(botones.length,peques?2:3);
    botones.find(b=>b.txt!==fichas[clave][0]).fn();
    assert.equal(resueltos,0);
    botones.find(b=>b.txt===fichas[clave][0]).fn()
   }
   assert.equal(resueltos,1)
  }
  for(const invertir of [true,false]){
   botones=[];resueltos=0;distancia(p,invertir,nada,()=>resueltos++);
   botones[1].fn();botones[invertir?0:2].fn();assert.equal(resueltos,0);
   botones[invertir?2:0].fn();assert.equal(resueltos,1)
  }
  botones=[];resueltos=0;mochila(p,nada,()=>resueltos++);
  botones.find(b=>b.txt==='Hoja').fn();botones.find(b=>b.txt==='Bellota').fn();
  const botella=botones.find(b=>b.txt==='Botella');botella.fn();botella.fn();
  assert.equal(resueltos,0);
  botones.find(b=>b.txt==='Envoltura').fn();assert.equal(resueltos,1)`)
})

test('Los cuatro gestos parten de la ilustración, alcanzan la pose y vuelven al reposo',()=>{
 const env=mundo(390,844);
 env.run(`assert.equal(new Set(Object.values(guardas).map(v=>v.clave)).size,4);
  for(const {clave} of Object.values(guardas)){
   const inicio=patrulla.pose(clave,0),medio=patrulla.pose(clave,1.1);
   assert.equal(inicio.sube,0);assert.equal(inicio.giro,0);assert.equal(medio.sube,1);
   assert.notEqual(medio.giro,0);assert.deepEqual(patrulla.pose(clave,3.12),inicio);
   assert.ok(patrulla.pose(clave,.1).cerrar)
  }
  assert.notEqual(patrulla.pose('gp_3_rizada',1).ola,patrulla.pose('gp_3_rizada',1.5).ola)`)
})
test('La historia exige los cuatro pasos en orden, en Peques y en Grandes',()=>{
 for(const peques of [false,true]){
  mundo(320,568).run(`let botones=[],logro=0;datos.peques=${peques};
   nodo=(tag,cl,txt,p)=>{if(tag==='span'&&!cl)p.nombre=txt;return {}};
   boton=(txt,fn)=>{const b={fn,classList:{add(){}}};botones.push(b);return b};
   secuenciaSemilla({},()=>{},()=>logro++);
   const pulsar=nombre=>botones.find(b=>b.nombre===nombre).fn();
   for(const nombre of ['Brote','Fruto','Fruto','Semillas','Danta','Semillas'])pulsar(nombre);
   assert.equal(logro,0);pulsar('Brote');pulsar('Brote');assert.equal(logro,1)`)
 }
})

test('La portada principal sirve Explora y conserva las tres versiones anteriores',()=>{
 const leer=path=>readFileSync(join(dir,path),'utf8');
 assert.equal(leer('../index.html'),portada(leer('index.html')));
 for(const ruta of ['v9-huellas-de-danta','v7-danta-crossing-kawaii7','v1-cruce-del-bosque']){
  assert.ok(leer('paneles.js').includes(ruta));
  assert.ok(leer('../versions/'+ruta+'/index.html').length>10000)
 }
});
test('Palanca analógica con zona neutra, arrastre diagonal y velocidad limitada',()=>{
 const e=mundo(390,844);
 e.run(`iniciar(0);assert.equal(datos.mando,'derecha');
  const x=estado.x,y=estado.y;
  apuntar('pointerdown',2,2);sim(.12);
  assert.equal(estado.x,x);assert.equal(estado.y,y);
  apuntar('pointermove',14,0);sim(.1);
  const suave=estado.x-x;assert.ok(suave>0);
  const paso=estado.x;apuntar('pointermove',180,0);sim(.1);
  assert.ok(estado.x-paso>suave*1.7);assert.equal(estado.y,y);
  apuntar('pointermove',300,-400);
  assert.ok(Math.abs(mando.x-.6)<1e-8&&Math.abs(mando.y+.8)<1e-8);
  apuntar('pointerdown',0,32,2);apuntar('pointercancel',0,0,2);
  assert.equal(mando.dedo,1);sim(.1);
  assert.ok(estado.y<y);
  apuntar('pointerup');const quieta=estado.x;sim(.25);
  assert.equal(estado.x,quieta);assert.equal(perilla.style.transform,'');assert.equal(mando.dedo,null)`)
});
test('Cambio de mano, toque tradicional y recuperación de entradas interrumpidas',()=>{
 const datos={},e=mundo(390,844,datos);
 e.run(`iniciar(0);elegirMando('izquierda');
  for(const evento of ['pointercancel','lostpointercapture']){
   apuntar('pointerdown',-25,0);sim(.04);apuntar(evento);
   assert.equal(mando.dedo,null);assert.equal(player.vx,0);
   const x=estado.x;sim(.1);assert.equal(estado.x,x)
  }
  listo=true;abrir=abrirReal;panel.showModal=()=>panel.open=true;
  $('contenido').replaceChildren=silenciar;globalThis.requestAnimationFrame=fn=>fn();
  nodo=boton=()=>({setAttribute:silenciar});
  apuntar('pointerdown',24,0);pausar();assert.ok(panel.open);assert.equal(mando.dedo,null);`);
 const re=mundo(844,390,datos);
 re.run(`assert.equal(datos.mando,'izquierda');iniciar(0,false,true);apuntar('pointerdown',-25,0)`);
 re.listeners.blur();
 re.run(`assert.equal(mando.dedo,null);apuntar('pointerdown',23,0)`);
 re.listeners.resize();
 re.run(`assert.equal(mando.dedo,null);const x=estado.x,y=estado.y;
  const gesto={pointerId:3,isPrimary:true,clientX:X(54),clientY:Y(76),preventDefault(){}};
  canvas.events.pointerdown(gesto);canvas.events.pointerup(gesto);sim(.1);
  assert.equal(estado.x,x);assert.equal(estado.y,y);
  elegirMando('tocar');assert.equal(disco.hidden,true);apuntar('pointerdown',16,0);assert.equal(mando.dedo,null);
  // El paisaje recupera la altura de la palanca al elegir Tocar.
  gesto.clientY=Y(76);canvas.events.pointerdown(gesto);canvas.events.pointerup(gesto);
  sim(.2);assert.ok(estado.y>y);
  elegirMando('derecha');assert.equal(disco.hidden,false);assert.equal(destino,null)`);
 mundo(390,844,datos).run("assert.equal(datos.mando,'derecha')")
});
for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[1363,936]])for(const lado of ['izquierda','derecha']){
 test('21 objetivos con la palanca a la '+lado+' · '+w+' × '+h,()=>{
  mundo(w,h).run(`elegirMando('${lado}');
   for(const r of aventura){
    iniciar(rutas.indexOf(r));
    for(let j=0;j<3;j++){
     // La palanca se reorienta hacia la meta cada medio segundo: en el parque la cámara se mueve.
     for(let n=0;n<1400&&estado.paso===j;n++){
      if(n%30===0){const meta=objetos().find(o=>o.id===actual()[0]);apuntar('pointerup');apuntar('pointerdown',meta.x-X(estado.x),meta.y-Y(estado.y))}
      avanzar(1/60)
     }
     apuntar('pointerup');sim(2.4);
     assert.equal(estado.paso,j+1,'Objetivo '+fase().pasos[j][0]+' en '+fase().nombre);
     assert.equal(mando.dedo,null)
    }
    if(r.microjuego)resolverMicro();
    // El concierto del amanecer, El fotógrafo de la naturaleza, ¡Ahora conducís vos! y Una comunidad amiga de las dantas ya cierran su capítulo.
    if(!['concierto','fotografo','conducir','comunidad'].includes(r.microjuego))completar()
   }
   assert.equal(datos.hechas.length,7);assert.equal(preguntas,3)`)
 })
}

test('El quetzal mueve la cabeza y las plumas sin despegar las patas de la rama',()=>{
 const e=mundo(390,844);
 e.run(`
  const reposo=quetzal.gesto(0);
  assert.deepEqual(reposo,{giro:0,brisa:0,ojo:1});
  assert.ok(quetzal.gesto(2).giro>0&&quetzal.gesto(5).giro<0);
  assert.ok(quetzal.gesto(2.91).ojo<.1);
  assert.notEqual(quetzal.gesto(.8).brisa,quetzal.gesto(2.7).brisa);
  // Registrar el apoyo solicitado al dibujar, incluyendo un ciclo de reposo.
  let apoyo;
  quetzal.posar=(g,x,y,h,t,borde)=>{apoyo={x,y,h,t,borde}};
  arte=danta=silenciar;
  const fijo=fn=>{
   let anterior;
   for(const t of [0,.7,2,2.91,4.5,7.9,8.4]){
    tiempo=t;apoyo=null;fn();
    assert.equal(apoyo.t,t);
    const {x,y,h,borde}=apoyo;
    if(anterior)assert.deepEqual({x,y,h,borde},anterior);
    anterior={x,y,h,borde}
   }
  };
  datos.reducir=false;fijo(portada);
  assert.equal(apoyo.borde,W);
  datos.reducir=true;tiempo=2;portada();assert.equal(apoyo.t,0);
  datos.reducir=false;
  for(const i of [R('robledal'),R('paramo'),R('parque')]){
   iniciar(i,rutas[i].soloLibre);centrarCamara();const ave=objetos().find(o=>o.k==='quetzal');
   fijo(()=>pintarObjeto(ave,tiempo));
   assert.equal(apoyo.x,ave.x);assert.ok(apoyo.y>ave.y-ave.h&&apoyo.y<ave.y)
  }`)
});

test('La cabeza y las plumas del quetzal se pueden tocar en ambas rutas y en Vida libre',()=>{
 for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[1363,936]]){
  mundo(w,h).run(`
   for(const ruta of [R('robledal'),R('paramo'),R('senderos')]){
    iniciar(ruta);estado.x=24;estado.y=40;centrarCamara();
    const ave=objetos().find(o=>o.k==='quetzal'),{x,y,h,id}=ave;
    assert.equal(y,Y(ave.base[3]));
    for(const [dx,dy] of [[.05,.82],[0,.57],[-.31,.16],[-.39,.09]]){
     assert.equal(encontrar(x+h*dx,y-h*dy)?.id,id)
    }
    const previos=detalles;observar();ir(x+.05*h,y-.82*h,true);
    assert.equal(detalles,previos+1);assert.equal(estado.paso,0);
    assert.ok(datos.album.includes('quetzal'));
    iniciar(ruta,true);estado.x=24;estado.y=40;centrarCamara();libreId=id;
    const hallazgos=datos.libres;ir(x,y-h*.65,true);
    assert.equal(datos.libres,hallazgos+1)
   }`)
 }
})

test('Diez minutos de reposo sin repeticiones consecutivas, gestos simultáneos ni guiños seguidos',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  const f=dantaFace,vistos=new Set(),lados=new Set();
  f.seed=319871;resetDantaExpressions();
  let inicio=0,fin=0,anterior='',ultimoGuino=-99,total=0;
  for(let i=0;i<60*600;i++){
   avanzar(1/60);
   if(f.clock<f.gestureStart+f.gestureLength)assert.ok(f.clock>=f.blinkStart+f.blinkLength);
   if(f.gestureStart<=inicio)continue;
   assert.notEqual(f.kind,anterior);
   assert.ok(f.gestureStart-fin>=3&&f.gestureStart-inicio<=7+1/60);
   inicio=f.gestureStart;fin=inicio+f.gestureLength;anterior=f.kind;vistos.add(f.kind);total++;
   if(f.kind==='oreja')lados.add(f.ear);
   if(f.kind==='guino'){assert.ok(inicio-ultimoGuino>=28);ultimoGuino=inicio}
  }
  for(const k of ['ears','oreja','trunk','olfatear','tail','guino'])assert.ok(vistos.has(k),'falta '+k);
  assert.equal(lados.size,2);assert.ok(total>=85&&total<=170,'gestos en 10 minutos: '+total);
 })()`)
})
test('Los gestos salen suavemente del reposo y regresan sin mover el resto de la cara',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  const f=dantaFace,reposo=()=>{const p=expressionAmounts();assert.equal(p.move,0);assert.equal(p.sonrisa,0);assert.equal(p.blink,0);assert.equal(p.bite,0);assert.equal(p.chew,0)};
  f.clock=100;f.blinkStart=-50;f.blinkAt=1e9;f.gestureAt=1e9;f.chewStart=-50;f.shakeStart=-50;
  for(const [kind,ear,largo,pico] of [['ears',0,1,.3],['trunk',0,1.3,.5],['tail',0,.8,.22],
    ['oreja',0,.6,.125],['oreja',1,.6,.125],['olfatear',0,1.4,.45],['guino',0,1.2,.42]]){
   f.kind=kind;f.ear=ear;f.gestureLength=largo;f.gestureStart=f.clock-largo*pico;
   const p=expressionAmounts();
   const zona=kind==='oreja'?'oreja'+ear:kind==='olfatear'?'trompa':kind;
   assert.equal(p.kind,zona);assert.equal(p.bite,0);
   if(kind==='guino'){assert.equal(p.sonrisa,1);assert.equal(p.blink,1);assert.equal(p.move,0)}
   else{assert.ok(Math.abs(p.move)>.6,kind+' se mueve');assert.equal(p.blink,0);assert.equal(p.sonrisa,0)}
   for(const t of [.001,.999]){
    f.gestureStart=f.clock-largo*t;
    const borde=expressionAmounts();assert.ok(Math.abs(borde.move)<.001,kind+' sin salto');
    assert.equal(borde.sonrisa,0);assert.equal(borde.blink,0);
   }
   f.gestureStart=f.clock-largo-.01;reposo();
  }
 })()`)
})
test('Se distinguen dos sacudidas de una oreja y cinco tirones aun con las poses redondeadas',()=>{
 mundo(390,844).run(`(()=>{
  const f=dantaFace;
  for(const kind of ['oreja','olfatear'])for(const largo of duracionesDanta[kind]){
   f.kind=kind;f.gestureStart=0;f.gestureLength=largo;
   for(const fps of [15,30,60])for(const desfase of [0,.25,.5,.75]){
    const niveles=[0];
    for(let i=desfase;i<fps*largo;i++){
     f.clock=i/fps;
     const v=Math.abs(Math.round(expressionAmounts().move*12));
     if(niveles.at(-1)!==v)niveles.push(v);
    }
    niveles.push(0);
    const picos=niveles.filter((v,i)=>v>niveles[i-1]&&v>niveles[i+1]);
    assert.equal(picos.length,kind==='oreja'?2:5,kind+' a '+fps+' fps');
    if(kind==='oreja')assert.ok(picos[0]>picos[1]);
    else assert.ok(niveles.slice(niveles.indexOf(picos[0]),niveles.lastIndexOf(picos[4])).every(v=>v>=3));
   }
  }
 })()`)
})
test('El guiño no sale caminando ni comiendo',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  iniciar(0);panel.open=false;dantaFace.clock=100;dantaFace.ultimoGuino=-99;
  faceRandom=()=>0;player.vx=.1;player.vy=0;let n=0;
  for(let i=0;i<400;i++){dantaFace.gestureAt=dantaFace.clock;updateDantaExpressions(1/60);if(dantaFace.kind==='guino')n++}
  assert.equal(n,0);
  player.vx=player.vy=0;dantaFace.chewStart=dantaFace.clock;
  for(let i=0;i<120;i++){dantaFace.gestureAt=dantaFace.clock;updateDantaExpressions(1/60);if(dantaFace.kind==='guino')n++}
  assert.equal(n,0);
 })()`)
})
test('La sonrisa precede al guiño y ambos se interrumpen al caminar o morder',()=>{
 mundo(390,844).run(`(()=>{
  const f=dantaFace;
  faceRandom=()=>0;iniciar(0);
  sim(3.12);const antes=expressionAmounts();
  assert.equal(f.kind,'guino');assert.ok(antes.sonrisa>0&&antes.sonrisa<1);assert.equal(antes.blink,0);
  sim(.36);const pico=expressionAmounts();
  assert.equal(pico.sonrisa,1);assert.equal(pico.blink,1);assert.equal(pico.move,0);assert.equal(pico.bite,0);
  const inicio=f.gestureStart;olfato();assert.ok(pistaT>0);assert.equal(f.kind,'guino');
  apuntar('pointerdown',20,0);avanzar(1/60);
  const corte=expressionAmounts();
  assert.equal(corte.sonrisa,0);assert.equal(corte.bite,0);assert.equal(corte.blink,0);assert.equal(corte.move,0);
  apuntar('pointerup');sim(.5);assert.equal(expressionAmounts().bite,0);
  iniciar(R('carretera'));sim(3.3);assert.notEqual(f.kind,'guino');assert.equal(f.ultimoGuino,inicio);
  datos.peques=false;sim(inicio+26-f.clock);
  // A los 26 s el siguiente sorteo queda programado para después del límite de 28 s.
  resetDantaExpressions();sim(3.47);assert.equal(f.kind,'guino');assert.equal(expressionAmounts().blink,1);
  estado.paso=2;acertar(objetos().find(o=>o.id==='canas'));avanzar(1/60);
  assert.ok(expressionAmounts().intake>0);assert.equal(expressionAmounts().blink,0);assert.equal(expressionAmounts().sonrisa,0);
  sim(.6);const masticando=expressionAmounts();
  assert.ok(masticando.chew>0);assert.equal(masticando.move,0);assert.equal(masticando.bite,0);
 })()`)
})
test('El guiño cierra un solo ojo, la sonrisa dura un poco más y el parpadeo normal cierra ambos',()=>{
 mundo(390,844).run(`(()=>{
  const f=dantaFace,imagen={width:416,height:320},parche={},ojos=[];
  dantaSprite={canvas:imagen};
  // Identificar de qué ojo procede cada recorte que se dibuja del parpadeo guardado.
  faceFrames.set('blink:12',fotograma(imagen,{x:245,y:106,w:100,h:55},parche));
  const g={save(){},restore(){},clearRect(){},beginPath(){},ellipse(){},clip(){},translate(){},rotate(){},
   drawImage(origen,x,y,w){if(origen===parche)ojos.push(245+x+w/2<305?'cercano':'lejano')}};
  f.kind='guino';f.gestureStart=0;f.gestureLength=1;f.clock=.42;
  componerDanta(g,expressionAmounts(),imagen);
  assert.deepEqual(ojos,['cercano']);
  f.clock=.7;const despues=expressionAmounts();
  assert.equal(despues.blink,0);assert.equal(despues.sonrisa,1);
  f.clock=2;f.blinkStart=1.875;f.blinkLength=.25;ojos.length=0;
  const normal=expressionAmounts();assert.equal(normal.sonrisa,0);assert.equal(normal.blink,1);
  componerDanta(g,normal,imagen);
  assert.deepEqual(ojos,['cercano','lejano']);
 })()`)
})
test('La pista reutiliza el olfateo sin reiniciarlo ni adelantar el siguiente gesto',()=>{
 mundo(390,844).run(`(()=>{
  const sonidos=[];efecto=tipo=>sonidos.push(tipo);
  iniciar(0);olfato();const f=dantaFace;
  assert.equal(f.kind,'olfatear');assert.ok(pistaT>0);
  const inicio=f.gestureStart,siguiente=f.gestureAt;
  assert.ok(siguiente>=inicio+f.gestureLength+3);
  sim(.33);olfato();assert.equal(f.gestureStart,inicio);assert.equal(f.gestureAt,siguiente);
  assert.deepEqual(sonidos,['pista','pista']);
 })()`)
})
test('La altura en la orilla es gradual y queda fija al soltar el control',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(R('turbera'));estado.y=84;estado.x=79;
  let nivel=nivelCharca(),orillaX=null;assert.equal(nivel,1);
  // Hacia el oeste el agua baja de a poco hasta la orilla del agua dibujada.
  for(let x=78.5;x>=40;x-=.5){
   estado.x=x;const siguiente=nivelCharca();
   assert.ok(siguiente<=nivel&&nivel-siguiente<.08);nivel=siguiente;
   if(orillaX===null&&siguiente>0&&siguiente<.6)orillaX=x
  }
  assert.equal(nivel,0);
  estado.x=orillaX;const orilla=nivelCharca();assert.ok(orilla>0&&orilla<1);
  sim(4);assert.equal(nivelCharca(),orilla);
 })()`)
})
// Las dos pruebas siguientes vienen del parche arte-turbera.patch del PR 4 (3808144). La primera apaga arte() al componer
// las orillas, porque sin los WebP de las plantas se dibujan sus respaldos provisionales, que este documento simulado
// no puede crear.
test('La turbera pide las trece piezas solo al entrar y deja la zona de barro sin sendero',()=>{
 const nombres=['cielo','lejania','cerros','arboleda','suelo','laguna','charca','barro','puya','cojin','chusquea','helecho','arbusto'];
 const registro=Object.fromEntries(nombres.map(n=>[n+'Turbera',{src:'arte/cap4-turbera/'+n+'.webp',ancho:80,alto:60,capitulos:[],anticipar:false}]));
 mundo(390,844,{},{registro}).run(`
  const t=escenas.turbera,alEntrar=recursos.clavesDe('turbera'),antes=recursos.clavesDe('turbera',true);
  for(const k of ${JSON.stringify(Object.keys(registro))}){
   assert.ok(alEntrar.has(k)&&!antes.has(k),k);
   for(const id of ['portada','robledal','parque','paramo'])assert.ok(!recursos.clavesDe(id).has(k),id+' '+k)
  }
  assert.ok(!t.capas.some(c=>c.id==='camino'));
  assert.deepEqual(t.capas.filter(c=>c.dinamica).map(c=>c.id),['niebla','motas']);
  for(const c of t.capas.filter(c=>c.src))assert.ok(c.provisional&&capasProvisionales[c.provisional]);
  iniciar(R('turbera'));assert.deepEqual(fase().pasos.map(p=>p[0]),['cojin','puya','poza']);
  const g=${grabadora()},agua={},lodo={},hondo={},imagenes={charcaTurbera:agua,barroTurbera:lodo,lagunaTurbera:hondo};
  recursos.imagen=k=>imagenes[k]||null;
  const arteReal=arte;arte=()=>{};orillasTurbera(g);arte=arteReal;
  const zonas=g.llamadas.filter(l=>l[0]==='drawImage');
  assert.deepEqual(zonas.map(l=>l[1]),[hondo,lodo,agua]);
  const [,,x,y,w,h]=zonas[2],a=espacioCharca(X(79),Y(84)),ancla=recursos.entrada('charcaTurbera').ancla||[.5,.5];
  assert.ok(Math.abs(x+w*ancla[0]-a.cx)<1e-6&&Math.abs(y+h*ancla[1]-a.cy)<1e-6);
  assert.equal(visitantes.length,0)`)
});
test('Las dos aguas conservan sus sitios, los toques y el único baño con y sin arte',async()=>{
 const registro={puyaTurbera:{src:'arte/cap4-turbera/p.webp',ancho:178,alto:384,ancla:[.54,.935],capitulos:[],anticipar:false}};
 for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]]){
  const {run}=mundo(w,h,{},{registro});
  run(`iniciar(R('turbera'));globalThis.Image=class{set src(url){this.onload()}};
   const porId=id=>objetos().find(o=>o.id===id);
   const comprobar=()=>{
    for(const id of ['cojin','puya','poza']){
     const o=porId(id);assert.equal(encontrar(o.cx,o.cy??o.y-o.h*.45)?.id,id)
    }
    const a=porId('poza');assert.equal(encontrar(X(79),Y(84))?.id,'poza');
    assert.ok(a.cy-a.h*.34<Y(84)-23*S&&a.cy+a.h*.34>Y(84));
    estado.x=17;estado.y=10;assert.equal(nivelCharca(),0);
    estado.x=79;estado.y=84;assert.equal(nivelCharca(),1)
   };
   comprobar();assert.equal(porId('puya').imagen,undefined)`);
  await run("recursos.cargar('puyaTurbera')");
  run(`comprobar();assert.equal(porId('puya').imagen,'puyaTurbera');
   assert.equal(porId('puya').k,'puya');assert.equal(porId('puya').h,S*131);
   iniciar(R('paramo'));assert.ok(objetos().every(o=>o.imagen!=='puyaTurbera'))`)
 }
});
test('Solo la salida de la charca dispara la sacudida y el agua, sin duplicarlas en la orilla',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  let agua=0;efecto=t=>{if(t==='agua')agua++};
  iniciar(R('turbera'));panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);avanzar(1/60);
  assert.equal(sacudidaDanta(),null);assert.equal(agua,0);
  const f=dantaFace;
  f.kind='guino';f.gestureStart=f.clock-.5;f.gestureLength=1.2;
  assert.equal(expressionAmounts().sonrisa,1);
  estado.x=60;avanzar(1/60);
  assert.equal(agua,1);const s=sacudidaDanta();assert.ok(s&&Math.abs(s.giro)<.07);
  const inicio=f.shakeStart;
  estado.x=79;avanzar(1/60);estado.x=60;avanzar(1/60);olfato();
  assert.equal(f.shakeStart,inicio);assert.equal(agua,1);
  for(let i=0;i<60;i++){
   const p=expressionAmounts();
   if(sacudidaDanta())assert.equal(p.kind,'ears');
   assert.equal(p.bite,0);assert.equal(p.blink,0);assert.equal(p.sonrisa,0);avanzar(1/60);
  }
  assert.equal(sacudidaDanta(),null);assert.equal(agua,1);
  estado.x=79;sim(1);estado.x=60;avanzar(1/60);assert.equal(agua,2);
  agua=0;
  iniciar(0);panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);estado.x=60;avanzar(1/60);
  assert.equal(agua,0,'en otra ruta no hay charca');
  datos.reducir=true;gestureMode='off';iniciar(R('turbera'));panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);estado.x=60;avanzar(1/60);
  assert.equal(agua,0);assert.equal(sacudidaDanta(),null);assert.equal(expressionAmounts().move,0);
 })()`)
})
test('La sacudida gira arriba del apoyo, las orejas se retrasan y las gotitas se apagan',()=>{
 mundo(390,844).run(`(()=>{
  // Registrar las transformaciones que llegan a cada dibujo sobre el mismo lienzo.
  const f=dantaFace,pila=[],dibujos=[],gotas=[],imagen={};
  let giro=0,y=0,corte=null;
  Object.assign(ctx,{
   save(){pila.push([giro,y,corte])},restore(){[giro,y,corte]=pila.pop()},
   translate(dx,dy){y+=dy},rotate(r){giro+=r},scale(){},rect(x,y,w,h){corte=[y,y+h]},
   beginPath(){},clip(){},fill(){},stroke(){},globalAlpha:1,ellipse(x,y){gotas.push([x,y])},
   drawImage(im,...pos){assert.equal(im,imagen);dibujos.push({giro,y,corte,pos})}
  });
  dantaSprite={width:104,height:80};spriteExpresivo=()=>imagen;
  sombra=(g,x,y)=>assert.deepEqual([x,y],[120,199]);
  f.clock=100;sacudirDanta();
  let max=0,desfase=false;
  for(const q of [0,.12,.16,.2,.35,.75,.97,1.1]){
   f.clock=f.shakeStart+q*f.shakeLength;
   dibujos.length=gotas.length=0;danta(120,200,1,1);
   assert.equal(pila.length,0);
   const pies=dibujos.at(-1);
   assert.equal(pies.giro,0);assert.equal(pies.y,184);
   assert.deepEqual(pies.pos,[-52,-57,104,80]);
   if(q>=1){assert.equal(dibujos.length,1);assert.equal(gotas.length,0);continue}
   const s=sacudidaDanta();
   assert.equal(dibujos.length,2);assert.ok(dibujos[0].giro===s.giro);
   assert.ok(dibujos[0].corte[1]<10&&pies.corte[0]<=dibujos[0].corte[1]);
   assert.equal(expressionAmounts().move,s.orejas);
   if(s.orejas*s.giro<0)desfase=true;
   max=Math.max(max,Math.abs(s.giro));
   if(q===.35)assert.equal(gotas.length,7);
   if(q===0||q>.95){assert.ok(Math.abs(s.giro)<.001);assert.equal(gotas.length,0)}
  }
  assert.ok(desfase&&max>.025&&max<.05);
 })()`)
})
test('Reducir el movimiento apaga los gestos activos y la pista sigue funcionando',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(0);const f=dantaFace;
  datos.reducir=true;gestureMode='off';
  for(const kind of Object.keys(duracionesDanta)){
   f.kind=kind;f.gestureStart=f.clock-.25;f.blinkStart=f.clock-.1;f.gestureLength=1;
   const p=expressionAmounts();
   assert.deepEqual([p.move,p.blink,p.bite,p.chew,p.sonrisa],[0,0,0,0,0]);
  }
  f.shakeStart=f.clock-.12;assert.equal(sacudidaDanta(),null);
  resetDantaExpressions();olfato();assert.ok(pistaT>0);
  sim(60);assert.ok(f.gestureStart<0&&f.blinkStart<0&&f.shakeStart<0);
 })()`)
})
test('Todas las poses siguen en la caché precalentada y una pose estable se compone una sola vez',()=>{
 mundo(390,844).run(`(()=>{
  // Precalentar con recortes ficticios. Pedir una clave ausente intentaría leer píxeles y fallaría.
  const cara=getFaceFrame,paso=gaitFrameFor,imagen={width:416,height:320};
  dantaSprite={canvas:imagen};
  getFaceFrame=(k,v)=>guardarFotograma(faceFrames,k+':'+Math.round(v*12),imagen);
  gaitFrameFor=(i,s)=>guardarFotograma(gaitFrames,i+':'+s,imagen);
  globalThis.requestIdleCallback=fn=>fn({timeRemaining:()=>20});
  precalentarDanta();getFaceFrame=cara;gaitFrameFor=paso;
  assert.equal(faceFrames.size,168);assert.equal(gaitFrames.size,96);
  const f=dantaFace;f.gestureLength=f.shakeLength=1;f.gestureStart=0;
  for(const kind of [...Object.keys(duracionesDanta),'agua'])for(const sign of [-1,1])for(const ear of [0,1]){
   f.kind=kind;f.ear=ear;f.sign=sign;f.shakeStart=kind==='agua'?0:-10;
   for(let i=0;i<=120;i++){
    f.clock=i/120;
    const p=expressionAmounts();
    assert.equal(cara(p.kind,p.move),imagen);
    assert.equal(cara('blink',p.blink),imagen);
   }
  }
  let veces=0;componerDanta=()=>veces++;
  f.shakeStart=-10;f.kind='guino';f.clock=.4;
  const pose=spriteExpresivo();
  f.clock=.45;assert.equal(spriteExpresivo(),pose);assert.equal(veces,1);
  // Al abrir el ojo todavía cambia la sonrisa hasta volver al reposo.
  f.clock=.7;assert.equal(spriteExpresivo(),pose);assert.equal(veces,2);
  f.clock=.84;assert.equal(spriteExpresivo(),pose);assert.equal(veces,3);
  f.clock=1;assert.equal(spriteExpresivo(),pose);assert.equal(veces,4);
 })()`)
})

test('Aventura sigue el orden acordado con ids estables, escenas y rasgos; el túnel y el mirador ya no son metas',()=>{
 mundo(390,844).run(`const conocidos=['colibri','cazador','charca','carretera','germinar','amanecer','interamericana','providencia','visitantes'];
  assert.deepEqual(aventura.map(r=>r.id),['despertar','senderos','robledal','turbera','paramo','carretera','poblado']);
  assert.deepEqual(aventura.map(r=>r.aventura),[1,2,3,4,5,6,7]);
  assert.equal(new Set(rutas.map(r=>r.id)).size,rutas.length);
  for(const r of rutas){assert.ok(escenas[escenaDe(r)],r.id);assert.ok(r.rasgos.every(x=>conocidos.includes(x)),r.id)}
  for(const id of Object.keys(escenas))for(const c of escenas[id].capas)if(c.provisional)assert.ok(capasProvisionales[c.provisional],id+' '+c.id);
  assert.deepEqual(rutas.filter(r=>r.provisional).map(r=>r.id),[],'ningún capítulo queda provisional');
  assert.deepEqual(rutas.filter(r=>!r.aventura).map(r=>r.id),['jardinera','parque']);
  // El capítulo 2 y Vida libre comparten el mismo terreno y las mismas piezas: Vida libre agrega el este del Cerro
  // después de las piezas del parque, que son las mismas, en el mismo orden.
  const s=rutas[R('senderos')],p=rutas[R('parque')];
  assert.equal(escenaDe(s),'parque');assert.equal(escenaDe(p),'parque');
  assert.ok(s.objetos.every((o,i)=>p.objetos[i]===o),'mismas piezas del parque');
  assert.ok(p.objetos.slice(s.objetos.length).every(o=>o[2]>=100),'lo demás queda al este del parque');
  // Ningún objetivo ni pieza lleva a un túnel, a un paso de fauna o a un mirador.
  for(const r of rutas){
   assert.ok(!r.objetos.some(o=>['paso','mirador'].includes(o[1])||o[0]==='tunel'),r.id);
   assert.ok(!r.pasos.some(p=>/túnel|paso de fauna|mirador/i.test(p.slice(1).join(' '))),r.id)
  }
  const pr=rutas[R('paramo')];assert.ok(pr.objetos.some(o=>o[1]==='torreTelecomunicaciones'));
  assert.ok(!pr.pasos.some(p=>p[0]==='torre'),'la torre no es una meta');
  assert.ok(laminasRetiradas.has('paso')&&fichas.paso)`)
});
test('Una partida de seis capítulos pasa a la clave 2 por id y la clave 1 queda intacta',()=>{
 const previo={peques:false,mando:'izquierda',reducir:true,acc:'flower',hechas:[0,1,2,3,4,5],album:['roble','paso','dalia'],recuerdo:['roble'],
  sellos:['guarda'],libres:7,puntos:15,partida:{ruta:5,paso:2,x:50,y:40,dir:-1,cruzo:false}};
 const original=JSON.stringify(previo),datos={'huellas.explora.1':original};
 mundo(390,844,datos).run(`assert.ok(datos.migrada);
  assert.deepEqual(datos.hechas,['despertar','robledal','turbera','carretera','jardinera','paramo']);
  assert.deepEqual(datos.partida,{ruta:'paramo',paso:2,dir:-1,x:50,y:40});
  assert.equal(datos.peques,false);assert.equal(datos.mando,'izquierda');assert.equal(datos.reducir,true);assert.equal(datos.acc,'flower');
  assert.deepEqual(datos.album,['roble','paso','dalia']);assert.deepEqual(datos.recuerdo,['roble']);assert.deepEqual(datos.sellos,['guarda']);
  assert.equal(datos.libres,7);assert.equal(datos.puntos,15);
  // Faltan los senderos (nuevo capítulo 2) y el poblado.
  assert.equal(rutas[primeraPendiente()].id,'senderos');
  iniciar(0,false,true);assert.equal(fase().id,'paramo');assert.equal(estado.paso,2);
  completar();assert.equal(datos.partida.ruta,'poblado');guardar()`);
 assert.equal(datos['huellas.explora.1'],original,'la clave 1 no se modifica');
 const nueva=JSON.parse(datos['huellas.explora.2']);
 assert.deepEqual(nueva.hechas,['despertar','robledal','turbera','carretera','jardinera','paramo']);
 assert.equal(nueva.partida.ruta,'poblado');
 // Al volver a abrir se lee la clave 2: la migración no se repite.
 mundo(844,390,datos).run(`assert.equal(datos.migrada,true);assert.equal(datos.partida.ruta,'poblado');assert.equal(datos.hechas.length,6)`)
});
test('El puesto provisional como séptimo capítulo pasa a los senderos y las partidas con objetivos nuevos empiezan ese capítulo',()=>{
 const con7={hechas:[0,1,2,3,4,5,6],partida:{ruta:6,paso:2,x:30,y:46,dir:1}};
 mundo(390,844,{'huellas.explora.1':JSON.stringify(con7)}).run(`
  assert.ok(datos.hechas.includes('senderos'));assert.equal(datos.hechas.length,7);
  const s=rutas[R('senderos')];assert.deepEqual(datos.partida,{ruta:'senderos',paso:0,dir:1,x:s.inicio[0],y:s.inicio[1]})`);
 mundo(390,844,{'huellas.explora.1':JSON.stringify({hechas:[],partida:{ruta:3,paso:1,x:40,y:29,dir:1,cruzo:true}})}).run(`
  assert.equal(datos.partida.ruta,'carretera');assert.equal(datos.partida.paso,0);assert.ok(datos.partida.y>=62);
  iniciar(0,false,true);assert.equal(fase().id,'carretera');assert.ok(estado.y>=62)`);
 // Valores ajenos o desconocidos no pasan; la ruta de Vida libre nunca es una partida de Aventura.
 mundo(390,844,{'huellas.explora.1':JSON.stringify({hechas:[6,7,-1,'2',3]})}).run(`assert.equal(datos.hechas.join(','),'senderos,carretera')`);
 mundo(390,844,{'huellas.explora.2':JSON.stringify({hechas:['robledal','xx','parque',1],partida:{ruta:'parque',paso:0,x:50,y:50}}),'huellas.explora.1':JSON.stringify({hechas:[0]})}).run(`
  assert.deepEqual(datos.hechas,['robledal']);assert.equal(datos.partida,null);assert.equal(datos.migrada,false)`)
});
test('Vida libre recorre el puesto, los senderos y el robledal sin cambiar de escena y conserva lugar, hora, hallazgos y puntos',()=>{
 const datos={},env=mundo(844,390,datos);
 env.run(`datos.partida={ruta:'turbera',paso:1,x:30,y:70,dir:1};const aventuraAntes=JSON.stringify(datos.partida);
  iniciar(R('parque'),true);assert.equal(idEscena(),'parque');assert.equal(anchoMundo(),13);assert.equal(escalaX(),260);assert.equal(nombreLugar(),'El puesto');
  const iniciarReal=iniciar;let inicios=0;iniciar=(...a)=>{inicios++;return iniciarReal(...a)};
  const meta=libreId,recorrido=[nombreLugar()];let reloj=tiempoLibre,regreso=null;
  datos.puntos=12;estado.y=56;
  teclas.add('ArrowLeft');
  for(let n=0;n<60*80&&nombreLugar()!=='El robledal';n++){
   // Al llegar a la búsqueda la danta se detiene y suelta las teclas: se vuelven a pulsar.
   teclas.add('ArrowLeft');avanzar(1/60);assert.ok(tiempoLibre>=reloj);reloj=tiempoLibre;
   if(recorrido.at(-1)!==nombreLugar())recorrido.push(nombreLugar())
  }
  teclas.clear();
  assert.deepEqual(recorrido,['El puesto','Los senderos','El robledal']);
  assert.match($('lugar').textContent,/Vida libre · El robledal/);
  // Al rotar el teléfono cada punto conserva su lugar en el mundo, también las visitas sobre su trazado.
  const antes=visitantes.map(v=>[v.x,v.y]),xa=estado.x,ya=estado.y;
  canvas.clientWidth=390;canvas.clientHeight=844;reajustar();
  assert.equal(estado.x,xa);assert.equal(estado.y,ya);
  visitantes.forEach((v,i)=>{assert.ok(Math.abs(v.x-antes[i][0])<1e-9&&Math.abs(v.y-antes[i][1])<1e-9)});
  assert.ok(X(estado.x)>=0&&X(estado.x)<=W,'la cámara sigue a la danta al rotar');
  // Consultar el mapa no mueve a la danta.
  plano();assert.equal(estado.x,xa);assert.equal(estado.y,ya);
  // Regreso al puesto por el mismo terreno.
  teclas.add('ArrowRight');const vuelta=[nombreLugar()];
  for(let n=0;n<60*80&&nombreLugar()!=='El puesto';n++){teclas.add('ArrowRight');avanzar(1/60);if(vuelta.at(-1)!==nombreLugar())vuelta.push(nombreLugar())}
  teclas.clear();
  assert.deepEqual(vuelta,['El robledal','Los senderos','El puesto']);
  assert.equal(inicios,0,'ningún cambio de ambiente reinicia la escena');
  assert.equal(libreId===meta||datos.libres>0,true,'la búsqueda solo cambia al resolverla');
  assert.ok(tiempoLibre>8,'el reloj de Vida libre siguió corriendo');guardar();
  assert.equal(JSON.stringify(datos.partida),aventuraAntes,'Vida libre deja intacta la partida de Aventura');
  assert.ok(Math.abs(datos.paseo.x-estado.x)<1e-9);
  // Volver a Vida libre conserva la hora del Cerro: el reloj se guarda con el paseo.
  const hora=tiempoLibre;guardar();iniciar(R('parque'),true);assert.ok(Math.abs(tiempoLibre-hora%84)<1e-9);
  assert.equal(nombreLugar(),'El puesto');
  iniciar=iniciarReal`);
 const guardado=JSON.parse(datos['huellas.explora.2']);
 assert.equal(guardado.partida.ruta,'turbera');assert.ok(guardado.paseo.x>70);
 mundo(390,844,datos).run(`iniciar(R('parque'),true);assert.ok(Math.abs(estado.x-${guardado.paseo.x})<1e-9);assert.equal(nombreLugar(),'El puesto');assert.equal(datos.partida.ruta,'turbera')`)
});
test('En el parque las visitas no salen de su trazado: al acercarse con comida, esperar, retroceder ni girar',()=>{
 for(const [w,h] of [[844,390],[390,844]])mundo(w,h).run(`
  iniciar(R('parque'),true);esperaCamino=999;
  const distanciaAlTrazado=v=>{let m=Infinity;for(let i=0;i<v.linea.length-1;i++){const [a,b]=[v.linea[i],v.linea[i+1]];
   const ax=a[0]*uX(),ay=a[1]*mundoH(),bx=b[0]*uX(),by=b[1]*mundoH(),px=v.x*uX(),py=v.y*mundoH(),dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
   const q=l?clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;m=Math.min(m,Math.hypot(px-ax-q*dx,py-ay-q*dy)/100)}return m};
  const revisar=()=>{for(const v of visitantes){assert.ok(distanciaAlTrazado(v)<1e-6,v.tipo+' fuera de su trazado');
   if(v.x<30)assert.equal(v.trazado,'senderos','en el robledal solo sobre los senderos')}};
  // Recorrido de la danta por senderos, bosque y claro, con paradas, giros y retrocesos.
  const rng=semillaAzar(5);
  for(let k=0;k<160;k++){
   if(k%2){const v=visitantes[Math.floor(rng()*visitantes.length)],[x,y]=puntoSendero(v.linea,v.s+(rng()-.5)*260*S);estado.x=x;estado.y=Math.max(11,y)}
   else{estado.x=2+rng()*90;estado.y=11+rng()*85}
   for(let i=0;i<20;i++){avanzarSector(1/60);revisar()}
  }
  for(const v of visitantes)assert.ok(['camina','acerca','ofrece','foto','retrocede'].includes(v.estado));
  // Quien ofrece comida no sigue a la danta cuando ella se interna en el bosque.
  iniciar(R('parque'),true);esperaCamino=999;
  const quien=visitantes.find(v=>v.tipo==='alimenta');visitantes=[quien];quien.pausa=99;
  const [cx,cy]=[quien.x,quien.y];estado.x=cx;estado.y=cy+150*S/mundoH()*100;
  const lejos=proyectarEnSendero(quien.linea,X(estado.x),Y(estado.y)).d/S;
  if(lejos>SECTOR.alimentaJunto){const s0=quien.s;sim(2);assert.notEqual(quien.estado,'acerca');assert.equal(quien.s,s0);assert.equal(datos.puntos,0)}
  // Cuando la danta pasa por el sendero, se acerca por el trazado y ofrece comida desde ahí.
  datos.puntos=20;const [sx,sy]=puntoSendero(quien.linea,quien.s+120*S);estado.x=sx;estado.y=sy;
  let acerco=false;for(let i=0;i<180&&datos.puntos===20;i++){avanzarSector(1/60);acerco||=quien.estado==='acerca';revisar()}
  assert.ok(acerco,'se acerca por su sendero');assert.equal(datos.puntos,10);assert.equal(quien.estado,'ofrece');
  // Sin visitas en los ambientes libres de personas.
  for(const id of ['robledal','turbera','paramo','carretera']){iniciar(R(id));assert.equal(visitantes.length,0,id)}`)
});
function grabadora(){
 return `(()=>{const llamadas=[];const g=new Proxy({},{get(t,k){
   if(k==='llamadas')return llamadas;
   if(k in t)return t[k];
   return (...a)=>{llamadas.push([k,...a]);if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}}}
  },set(t,k,v){t[k]=v;llamadas.push(['='+k,v]);return true}});return g})()`
}
test('Una capa con arte reemplaza a la provisional sin mover las demás y respeta Reducir el movimiento',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`
  globalThis.Path2D=class{};iniciar(R('parque'),true);const lienzo=()=>${grabadora()},img={nombre:'banda'};
  const registro={bandaP:{src:'arte/cap7-regreso/b.webp',ancho:2048,alto:512},solP:{src:'arte/comun/sol.webp',ancho:200,alto:200,ancla:[.5,.5]},
   pasto:{src:'arte/comun/p.webp',ancho:100,alto:200},charcaP:{src:'arte/cap3-turbera/c.webp',ancho:400,alto:200,ancla:[.5,.5]}};
  recursos.imagen=k=>registro[k]?img:null;recursos.entrada=k=>registro[k]||null;
  const esc=escenas.parque,e0=()=>({home:false,i:R('parque'),tema:esc.paleta,rng:semillaAzar(esc.semilla),horizonte:.245,y:H*.245,inicio:H*.245+.049*H});
  function componer(capas){const g=lienzo(),e=e0(),marcas={};for(const c of capas){const n=g.llamadas.length;pintarCapa(g,c,e,0);marcas[c.id]=JSON.stringify(g.llamadas.slice(n))}return marcas}
  const base=componer(esc.capas.filter(c=>!c.dinamica));
  const cambiada=esc.capas.filter(c=>!c.dinamica).map(c=>c.id==='nubes'||c.id==='lejania'?{...c,src:'bandaP',alto:.2,lineaHorizonte:480,dy:.03}:c);
  const otra=componer(cambiada);
  for(const id of Object.keys(base))if(id!=='nubes'&&id!=='lejania')assert.equal(otra[id],base[id],'La capa '+id+' cambió');
  assert.notEqual(otra.nubes,base.nubes);
  // La banda cubre todo el ancho, con la fila del horizonte sobre la línea indicada.
  const g=lienzo();colocarCapa(g,{id:'b',z:30,tipo:'banda',src:'bandaP',alto:.2,lineaHorizonte:480,dy:.03},e0(),0);
  const tiras=g.llamadas.filter(l=>l[0]==='drawImage');
  assert.ok(tiras[0][6]<=0&&tiras.at(-1)[6]+tiras.at(-1)[8]>=W,'cubre el ancho');
  const alto=Math.max(H*.2,0),k=alto/512;assert.ok(Math.abs(tiras[0][7]+480*k-H*.275)<1e-6,'horizonte');
  // Deriva en movimiento; quieta con Reducir el movimiento.
  const capa={id:'n',z:200,tipo:'banda',src:'bandaP',alto:.1,deriva:30,dinamica:true};
  const xs=r=>{datos.reducir=r;const g=lienzo();colocarCapa(g,capa,e0(),2);return g.llamadas.find(l=>l[0]==='drawImage')[6]};
  assert.notEqual(xs(false),xs(true));assert.equal(xs(true),(()=>{const g=lienzo();colocarCapa(g,capa,e0(),0);return g.llamadas.find(l=>l[0]==='drawImage')[6]})());
  datos.reducir=false;
  // Pantalla con posición propia en vertical y zona en coordenadas del sendero.
  const p=lienzo();colocarCapa(p,{id:'s',z:10,tipo:'pantalla',src:'solP',x:.2,y:.15,alto:.12,vertical:{x:.8,y:.1}},e0(),0);
  const tr=p.llamadas.find(l=>l[0]==='translate');
  assert.deepEqual(tr.slice(1),ancho?[W*.2,H*.15]:[W*.8,H*.1]);
  const z=lienzo();colocarCapa(z,{id:'c',z:90,tipo:'zona',src:'charcaP',x:60,y:80,altoS:40},e0(),0);
  assert.deepEqual(z.llamadas.find(l=>l[0]==='translate').slice(1),[X(60),Y(80)]);
  // Los dispersos se repiten igual con la misma semilla y se ordenan por profundidad.
  const d=()=>{const g=lienzo();colocarCapa(g,{id:'d',z:80,tipo:'dispersos',claves:['pasto'],cantidad:9,franja:[.4,.9],altoS:[10,20],semilla:4},e0(),0);return g.llamadas.filter(l=>l[0]==='translate').map(l=>l[2])};
  const ys=d();assert.deepEqual(d(),ys);assert.ok(ys.length>=5);assert.deepEqual([...ys].sort((a,b)=>a-b),ys)`)
});
test('El arte se descarga una vez, se guarda con su versión y vuelve a lo provisional si falla',async()=>{
 const env=mundo(390,844);
 env.run(`globalThis.setTimeout=fn=>Promise.resolve().then(fn);globalThis.registroCache=[];globalThis.pedidos=[];globalThis.cerradas=0;
  const guardado=new Map();
  globalThis.caches={open:async()=>({match:async u=>guardado.get(u),put:async(u,r)=>{registroCache.push(u);guardado.set(u,r)}})};
  globalThis.fetch=async u=>{pedidos.push(u);if(u.includes('roto'))return {ok:false,status:404};return {ok:true,clone(){return this},blob:async()=>({u})}};
  globalThis.createImageBitmap=async b=>({desde:b.u,close(){cerradas++}});
  // Sin caché ni red, la imagen directa también falla.
  globalThis.Image=class{set src(v){setTimeout(()=>this.onerror?.(),0)}};
  globalThis.avisos=[];console.warn=m=>avisos.push(m);
  Object.assign(recursosArte,{
   pinoA:{src:'arte/comun/pino.webp',ancho:10,alto:10,version:2},
   solo7:{src:'arte/cap7-regreso/s.webp',ancho:10,alto:10,capitulos:['regreso']},
   roto:{src:'arte/comun/roto.webp',ancho:10,alto:10}});`);
 await env.run(`recursos.preparar('despertar')`);
 env.run(`assert.equal(recursos.imagen('pinoA').desde,'arte/comun/pino.webp?v=2');
  assert.equal(recursos.imagen('solo7'),null);assert.equal(recursos.imagen('roto'),null);
  assert.equal(avisos.length,1);assert.ok(registroCache.includes('arte/comun/pino.webp?v=2'))`);
 await env.run(`recursos.preparar('despertar','regreso')`);
 env.run(`assert.ok(recursos.imagen('solo7'));assert.equal(pedidos.filter(u=>u.includes('pino')).length,1)`);
 // Una versión nueva se vuelve a pedir; lo que ya no hace falta se libera.
 await env.run(`recursosArte.pinoA.version=3;recursos.preparar('despertar')`);
 env.run(`assert.equal(recursos.imagen('pinoA').desde,'arte/comun/pino.webp?v=3');assert.equal(recursos.imagen('solo7'),null);
  assert.ok(cerradas>=1);assert.equal(avisos.length,1)`)
});
test('El parque: la cámara sigue a la danta y los demás capítulos siguen midiendo una pantalla',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`
  for(const r of rutas)if(escenaDe(r)!=='parque'){iniciar(rutas.indexOf(r));assert.equal(anchoMundo(),1);assert.equal(cam.x,0);assert.equal(cam.y,0)}
  // El capítulo 2 y Vida libre tienen medida fija: 30 S por unidad de abscisa y 14 S por unidad de ordenada en cualquier
  // pantalla. El parque mide 3 000 × 1 400 S y el Cerro completo 7 800 × 1 400 S; una unidad mide lo mismo en los dos.
  iniciar(R('senderos'));assert.equal(anchoMundo(),5);assert.equal(escalaX(),100);assert.ok(Math.abs(mundoW()-3000*S)<1e-9);
  iniciar(R('parque'),true);assert.equal(anchoMundo(),13);assert.equal(altoMundo(),3);assert.equal(escalaX(),260);
  assert.ok(Math.abs(mundoW()-7800*S)<1e-9&&Math.abs(mundoH()-1400*S)<1e-9&&camMax()>0&&camMaxY()>0);
  assert.ok(Math.abs(uX()-30*S)<1e-9&&Math.abs(uY()-14*S)<1e-9);
  estado.x=95;estado.y=95;centrarCamara();
  assert.ok(cam.x>0&&cam.x<=camMax()+1e-9&&cam.y>0&&cam.y<=camMaxY()+1e-9);
  assert.ok(X(estado.x)>0&&X(estado.x)<W&&Y(estado.y)>0&&Y(estado.y)<H,'la danta queda en pantalla');
  estado.x=2;centrarCamara();assert.equal(cam.x,0);
  // Con Reducir el movimiento la cámara no se desliza: espera y salta por tramos.
  datos.reducir=true;estado.x=40;centrarCamara();const fija=cam.x;
  estado.x+=.5;centrarCamara(1/60);assert.equal(cam.x,fija);
  estado.x=258;centrarCamara(1/60);assert.equal(cam.x,camMax());datos.reducir=false;
  // Un toque en pantalla se convierte en coordenadas del mundo aunque la cámara se haya movido.
  datos.mando='tocar';estado.x=50;estado.y=50;centrarCamara();ir(X(40),Y(60),false);
  assert.ok(Math.abs(destino.x-40)<1e-6&&Math.abs(destino.y-60)<1e-6);
  // En el capítulo 2 la danta no se interna más allá del borde del robledal.
  iniciar(R('senderos'));teclas.add('ArrowLeft');sim(40);teclas.clear();assert.ok(estado.x>=20-1e-9)`)
});
test('La danta no entra a la Interamericana y espera en la orilla del camino a Providencia si viene un carro',()=>{
 mundo(844,390).run(`iniciar(R('parque'),true);visitantes=[];const t=terreno(),[a,b]=orillaCamino();
  estado.x=40;estado.y=14;teclas.add('ArrowUp');sim(2);teclas.clear();assert.ok(estado.y>=t.limiteDanta);
  estado.x=a-1.2;estado.y=60;esperaCamino=999;vehiculoCamino={dir:1,y:40,tipo:0};
  teclas.add('ArrowRight');sim(1.5);
  assert.ok(!enCamino(estado.x)&&estado.x<=a+1e-9,'espera en la orilla');
  assert.match($('aviso').textContent,/Viene un carro/);
  vehiculoCamino=null;sim(2.5);teclas.clear();assert.ok(estado.x>a,'cruza con el camino libre');
  // Con la danta en el camino no aparece ningún vehículo.
  estado.x=(a+b)/2;esperaCamino=0;sim(.5);assert.equal(vehiculoCamino,null);
  estado.x=a-5;sim(.2);assert.ok(vehiculoCamino)`)
});
test('Dar comida resta, una foto de lejos suma y los puntos nunca bajan de cero',()=>{
 const datos={},env=mundo(844,390,datos);
 env.run(`iniciar(R('parque'),true);esperaCamino=999;
  const [quien]=visitantes.filter(v=>v.tipo==='alimenta');visitantes=[quien];
  datos.puntos=4;estado.x=quien.x;estado.y=quien.y;sim(.2);
  assert.equal(datos.puntos,0);assert.equal(quien.estado,'ofrece');
  datos.puntos=30;quien.enfriar=0;quien.estado='camina';sim(.2);assert.equal(datos.puntos,20);assert.ok(Number.isFinite(quien.x)&&Number.isFinite(quien.y));
  sim(5);assert.equal(datos.puntos,20,'una vez cada diez segundos');
  // Visitante respetuoso: a 250 unidades S toma la foto; a menos de 150 retrocede sin sumar.
  iniciar(R('parque'),true);esperaCamino=999;const [camarografo]=visitantes.filter(v=>v.tipo==='respeta');visitantes=[camarografo];
  datos.puntos=0;camarografo.pausa=99;estado.y=camarografo.y;estado.x=camarografo.x+250*S/uX();
  sim(1);assert.equal(datos.puntos,0);sim(1);assert.equal(datos.puntos,5);assert.equal(camarografo.estado,'foto');
  sim(4);assert.equal(datos.puntos,5,'una foto cada veinte segundos');
  camarografo.enfriar=0;camarografo.estado='camina';estado.x=camarografo.x+100*S/uX();sim(.1);
  assert.equal(camarografo.estado,'retrocede');const d0=Math.hypot(X(camarografo.x)-X(estado.x),Y(camarografo.y)-Y(estado.y));
  sim(1);assert.equal(datos.puntos,5);assert.ok(Math.hypot(X(camarografo.x)-X(estado.x),Y(camarografo.y)-Y(estado.y))>d0,'se aleja');
  assert.match($('lugar').textContent,/5 puntos/);guardar()`);
 assert.equal(JSON.parse(datos['huellas.explora.2']).puntos,5);
 for(const [v,esperado] of [[5,5],[-3,0],['8',0],[2.5,0]])mundo(390,844,{'huellas.explora.1':JSON.stringify({puntos:v})}).run(`assert.equal(datos.puntos,${esperado})`)
});
test('En Vida libre el parque no pide buscar nada del otro lado del camino',()=>{
 mundo(390,844).run(`iniciar(R('parque'),true);for(let i=0;i<80;i++){retoLibre();assert.ok(fase().objetos.find(o=>o[0]===libreId)[2]<orillaCamino()[0])}
  assert.ok(opcionesLibres().every(o=>o.base[2]<orillaCamino()[0]))`)
});
test('Las claves nuevas del arte usan su dibujo provisional y las hojas por estados eligen sus celdas',()=>{
 mundo(844,390).run(`
  assert.equal(provisionalDe('robleVeterano'),'oak1');assert.equal(provisionalDe('robleAdulto'),'oak2');assert.equal(provisionalDe('robleJoven'),'oak1');
  assert.equal(provisionalDe('visitanteComida'),'visitor');assert.equal(provisionalDe('oak2'),'oak2');
  iniciar(R('parque'),true);const roble=objetos().find(o=>o.id==='arbol');
  assert.equal(roble.k,'robleVeterano');assert.ok(Math.abs(roble.w/roble.h-atlas.oak1[2]/atlas.oak1[3])<1e-9);assert.equal(roble.cx,roble.x);
  assert.ok(visitantes.every(v=>['visitanteCamara','visitanteComida','visitanteSaluda'].includes(v.figura)));
  const hoja={ancho:768,alto:576,fotogramas:{n:8,columnas:4,fps:8,estados:{camina:[0,3],reposo:[4],foto:[5],ofrece:[6],retrocede:[0,3]}}};
  assert.deepEqual(recursos.celda(hoja,0,false,'foto'),[192,288,192,288]);
  assert.deepEqual(recursos.celda(hoja,.25,false,'camina'),[384,0,192,288]);
  assert.deepEqual(recursos.celda(hoja,.5,false,'camina'),[0,0,192,288],'el ciclo se queda dentro de su estado');
  assert.deepEqual(recursos.celda(hoja,.25,true,'retrocede'),[0,0,192,288],'con Reducir el movimiento, la primera celda del estado');
  assert.deepEqual(recursos.celda(hoja,.75,false,'saltar'),[384,288,192,288],'un estado desconocido sigue el ciclo completo')`)
});
test('Senderos · la tierra nunca deja menos de 70 S libres y la vegetación no entra al centro',()=>{
 // Ningún punto del sendero deja menos de 70 S ni pasa de 98 S, en el capítulo 2 y en Vida libre, en los dos niveles.
 const registro={orillasSenderos:{src:'arte/parque/orillas-senderos.webp',ancho:256,alto:120,ancla:[.5,.5],columnas:4,filas:3,anticipar:false,capitulos:[]}};
 for(const [w,h] of [[390,844],[844,390]])for(const peques of [true,false])mundo(w,h,{},{registro}).run(`
  datos.peques=${peques};
  for(const id of ['parque','senderos']){
   iniciar(R(id),id==='parque');cam.x=cam.y=0;
   const red=terreno().trazados.senderos;let menor=Infinity,mayor=0;
   red.forEach((l,n)=>{for(const p of muestrasSendero(l,n)){menor=Math.min(menor,(p.izq+p.der)/S,2*Math.min(p.izq,p.der)/S);mayor=Math.max(mayor,(p.izq+p.der)/S)}});
   assert.ok(menor>=SENDERO.minimo,id+' ancho mínimo '+menor);assert.ok(mayor<=98.5,id+' ancho máximo '+mayor);
   // Árboles, arbustos y helechos del bosque: su base queda fuera de la tierra y de su borde.
   const fuera=((SENDERO.tierra+SENDERO.vaiven)/2+SENDERO.orilla+SENDERO.borde)*S;
   for(const b of planBosque()){
    const x=X(b.u),y=Y(b.v);
    for(const l of red)assert.ok(proyectarEnSendero(l,x,y).d>fuera,id+' planta en el sendero '+b.u.toFixed(1)+','+b.v.toFixed(1))
   }
   // Raíces, piedras y hojarasca: su lado de adentro no entra a los 70 S libres del centro.
   const e=recursos.entrada('orillasSenderos');
   for(const o of planOrillas(e)){
    const x=X(o.u)+o.ox,y=Y(o.v)+o.oy,d=Math.min(...red.map(l=>proyectarEnSendero(l,x,y).d));
    // El cálculo de la orilla usa la línea curva; la proyección, sus tramos: 1 S de tolerancia.
    assert.ok(d-o.alto/2>=SENDERO.minimo/2*S-1,id+' orilla dentro del paso '+((d-o.alto/2)/S).toFixed(1))
   }
   // Las visitas siguen caminando por el eje.
   for(const v of visitantes)assert.ok(Math.min(...red.map(l=>proyectarEnSendero(l,X(v.u??v.x),Y(v.v??v.y)).d))<1||v.u===undefined);
  }
 `);
});
test('Plantas parecidas · junto a la dalia con botón y a la chusquea, sin tocarse ni tapar el rasgo',()=>{
 for(const [w,h] of [[390,844],[844,390]])for(const peques of [true,false])mundo(w,h).run(`
  const lienzo=()=>${grabadora()};document.createElement=()=>{const g=lienzo();return {width:0,height:0,getContext:()=>g}};
  globalThis.Path2D=class{constructor(){return new Proxy({},{get:()=>()=>{}})}};
  for(const k of ['save','restore','beginPath','ellipse','fill','stroke','fillRect','strokeRect','moveTo','lineTo','arc','rect','clip','translate',
   'scale','rotate','drawImage','setLineDash','quadraticCurveTo','bezierCurveTo','closePath','transform','fillText'])ctx[k]??=()=>{};
  ctx.createRadialGradient??=()=>({addColorStop(){}});ctx.createLinearGradient??=()=>({addColorStop(){}});
  datos.peques=${peques};
  for(const [ruta,id] of [['despertar','otra'],['senderos','macolla'],['parque','macolla']]){
   iniciar(R(ruta),ruta==='parque');
   const antes=objetos().find(x=>x.id===id);estado.x=antes.base[2];estado.y=antes.base[3]+4;centrarCamara();
   const objs=objetos(),o=objs.find(x=>x.id===id),lista=plantasParecidas(objs),parecidas=lista.filter(p=>p.de===id),tapa=lista.filter(p=>p.tapa===id);
   assert.ok(parecidas.length>=1&&parecidas.length<=(datos.peques?2:4),ruta+' cuántas '+parecidas.length);
   assert.equal(tapa.length,1,ruta+' mata al pie');
   // La mata no pasa de la mitad de abajo: el botón de la dalia y los nudos altos de la chusquea quedan a la vista.
   assert.ok(tapa[0].h<=o.h*.45);
   assert.ok(parecidas.every(p=>p.parecida===(id==='otra'?'hojas':'macollaPasto')));
   // No son objetos: tocar una parecida no encuentra nada, y lo buscado se sigue tocando en su lugar.
   assert.equal(objetos().length,objs.length);
   for(const p of parecidas){
    assert.notEqual(encontrar(p.x,p.y-p.h*.5)?.id,id,ruta+' parecida tocable');
    for(const q of objs)if(q!==o)assert.ok(Math.hypot(q.x-p.x,q.y-p.y)>=Math.max(q.w,q.h)*.5,ruta+' encima de '+q.id);
    for(const l of terreno().trazados?.senderos||[])assert.ok(proyectarEnSendero(l,p.x,p.y).d>(SENDERO.tierra+SENDERO.vaiven)/2*S,ruta+' en el sendero')
   }
   assert.equal(encontrar(o.cx??o.x,o.y-o.h*.45)?.id,id,ruta+' lo buscado sigue a mano');
   // Se dibujan con los objetos y no rompen el cuadro.
   const dibujadas=[],arteReal=arte,sombraReal=sombra;arte=(g,k)=>dibujadas.push(k);sombra=()=>{};for(const p of lista)p.pintar();arte=arteReal;sombra=sombraReal;
   assert.deepEqual(dibujadas,lista.map(p=>p.parecida||'fern1'))
  }
  // Fuera de esos capítulos no aparecen.
  iniciar(R('robledal'));assert.equal(plantasParecidas().length,0);
 `);
});
test('Ayudas · Peques ve una flecha hacia lo buscado fuera de pantalla y Grandes solo con la pista',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`
  const lienzo=()=>${grabadora()};
  iniciar(R('senderos'));
  const o=objetos().find(x=>x.id===actual()[0]);
  // Lejos de la chusquea: fuera de pantalla.
  estado.x=o.base[2]>60?25:90;estado.y=60;centrarCamara();
  const lejos=objetos().find(x=>x.id===o.id);
  for(const k of ['save','restore','beginPath','ellipse','fill','stroke','fillRect','strokeRect','moveTo','lineTo','arc','rect','clip','translate',
   'scale','rotate','drawImage','setLineDash','quadraticCurveTo','bezierCurveTo','closePath','transform','fillText'])ctx[k]??=()=>{};
  ctx.createRadialGradient??=()=>({addColorStop(){}});ctx.createLinearGradient??=()=>({addColorStop(){}});
  const f=flechaBorde(lejos,0);
  assert.ok(f&&f.x>=20&&f.x<=W-20&&f.y>=Math.min(H*.19,128)-1&&f.y<=H-Math.min(H*.22,150)+1,'en el borde');
  assert.ok(Math.cos(f.a)*(lejos.x-W/2)>0,'apunta hacia lo buscado');
  // A la vista, sin flecha.
  estado.x=o.base[2];estado.y=o.base[3]+4;centrarCamara();
  assert.equal(flechaBorde(objetos().find(x=>x.id===o.id),0),null);
  // Quién la ve.
  const real=flechaBorde;let veces=0;flechaBorde=()=>{veces++;return null};
  estado.x=o.base[2]>60?25:90;estado.y=60;centrarCamara();
  document.createElement=()=>{const g=lienzo();return {width:0,height:0,getContext:()=>g}};
  globalThis.Path2D=class{constructor(){return new Proxy({},{get:()=>()=>{}})}};
  const dantaReal=danta;danta=()=>{};
  const contar=(peques,pista)=>{datos.peques=peques;pistaT=pista;veces=0;partida();return veces};
  assert.equal(contar(true,0),1);assert.equal(contar(false,0),0);assert.equal(contar(false,3),1);
  flechaBorde=real;danta=dantaReal;pistaT=0;
  // Peques nombra el rasgo que distingue a lo buscado; Grandes conserva su texto.
  const pasos=id=>rutas[R(id)].pasos;
  assert.match(pasos('senderos').find(p=>p[0]==='macolla')[1],/nudos/);
  assert.match(pasos('despertar').find(p=>p[0]==='otra')[1],/botón cerrado/);
  assert.equal(pasos('senderos').find(p=>p[0]==='macolla')[2],'Encontrá el bambú de montaña entre los senderos');
 `);
});
test('Grandes · los senderos de Vida libre tienen más vueltas y más orillas a lo largo',()=>{
 const registro={orillasSenderos:{src:'arte/parque/orillas-senderos.webp',ancho:256,alto:120,ancla:[.5,.5],columnas:4,filas:3,anticipar:false,capitulos:[]}};
 mundo(844,390,{},{registro}).run(`
  const e=recursos.entrada('orillasSenderos'),ver=peques=>{datos.peques=peques;iniciar(R('parque'),true);cam.x=cam.y=0;
   return {red:terreno().trazados.senderos,orillas:planOrillas(e).length}};
  const p=ver(true),g=ver(false);
  assert.ok(g.orillas>=2.5*p.orillas,'orillas '+p.orillas+' y '+g.orillas);
  g.red.forEach((l,n)=>{
   const o=p.red[n];assert.equal(l.original,o);
   // Los extremos quedan donde estaban (el ramal nace en el punto más cercano del sendero bajo nuevo); el sendero alto
   // y el bajo suman una vuelta por tramo, menos el que llega al cruce.
   if(n<2)assert.deepEqual(l.control[0],o.control[0]);assert.deepEqual(l.control.at(-1),o.control.at(-1));
   if(n<2)assert.equal(l.control.length,2*o.control.length-2)
  });
  // El ramal del sur nace sobre el sendero bajo nuevo.
  assert.ok(g.red[1].some(q=>q[0]===g.red[2].control[0][0]&&q[1]===g.red[2].control[0][1]));
  // En Peques nada cambia.
  assert.equal(p.red,escenas.parque.trazados.senderos);
 `);
});
test('Senderos · un cambio de foco o de tamaño antes de cargar la palanca no rompe la página',()=>{
 // juego.js se ejecuta antes que palanca.js; el aviso de foco y el de tamaño pueden llegar entre los dos.
 const m=mundo(390,844,{},{hasta:'palanca'});
 m.run(`assert.equal(typeof centrarPalanca,'undefined');oyentes.blur();oyentes.resize?.();oyentes.pagehide()`);
});
test('Las orillas siguen los tramos, dejan libre el paso y comparten el plan de las teselas',()=>{
 const registro={orillasSenderos:{src:'arte/parque/orillas-senderos.webp',ancho:256,alto:120,ancla:[.5,.5],columnas:4,filas:3,anticipar:false,capitulos:[]}};
 for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]])mundo(w,h,{},{registro}).run(`
  const k='orillasSenderos',e=recursos.entrada(k),img={},lienzo=()=>${grabadora()};
  assert.ok(recursos.clavesDe('parque').has(k)&&!recursos.clavesDe('parque',true).has(k));
  for(const id of ['portada','despertar','robledal'])assert.ok(!recursos.clavesDe(id).has(k),id);
  const trazar=()=>{const g=lienzo();redSenderos(g);return g.llamadas};
  for(const id of ['parque','senderos']){
   iniciar(R(id),id==='parque');cam.x=cam.y=0;
   recursos.imagen=()=>null;
   const antes=trazar();
   assert.ok(!antes.some(l=>l[0]==='drawImage'));
   recursos.imagen=clave=>clave===k?img:null;
   const plan=planOrillas(e),traza=trazar(),dibujos=traza.filter(l=>l[0]==='drawImage');
   assert.ok(dibujos.length>0&&dibujos.length===plan.length);
   assert.equal(new Set(dibujos.map(l=>l[2]+','+l[3])).size,12);
   for(const [,hoja,sx,sy,cw,ch] of dibujos){
    assert.equal(hoja,img);assert.equal(cw,64);assert.equal(ch,40);
    assert.ok(sx%cw===0&&sy%ch===0&&sx>=0&&sx+cw<=256&&sy>=0&&sy+ch<=120)
   }
   // La tierra y su borde se pintan al final con la geometría original, incluidos los cruces.
   assert.deepEqual(traza.slice(-antes.length),antes);
   for(const p of plan){
    const x=X(p.u)+p.ox,y=Y(p.v)+p.oy;
    assert.ok(y-p.radio>Y(terreno().interamericana[1])&&x+p.radio<X(terreno().claro.parqueo[0]));
    assert.ok(terreno().trazados.senderos.every(l=>proyectarEnSendero(l,x,y).d>9.5*S));
   }
   datos.reducir=true;assert.deepEqual(trazar(),traza);
   cam.x=123;cam.y=59;assert.equal(planOrillas(e),plan);
   const [,x,y]=traza.find(l=>l[0]==='translate'),[,u,v]=trazar().find(l=>l[0]==='translate');
   assert.ok(Math.abs(x-u-123)<1e-6&&Math.abs(y-v-59)<1e-6);
   zonaTesela=[0,0,16,16];assert.deepEqual(trazar().map(l=>l[0]),antes.map(l=>l[0]));zonaTesela=null;
   const claro=lienzo();claroPuesto(claro);assert.ok(!claro.llamadas.some(l=>l[0]==='drawImage'&&l[1]===img))
  }
 `)
});
test('Las piezas del recorrido entran en su lugar al registrarse y lo provisional sigue sin ellas',()=>{
 // El terreno del parque en el capítulo 2. En Vida libre la vía y el suelo siguen hacia el este (pruebas del Cerro).
 mundo(844,390).run(`
  globalThis.Path2D=class{};iniciar(R('senderos'));const lienzo=()=>${grabadora()};
  const usar=new Set(['senderoTierra','lastreProvidencia','interamericanaTramo','estacionamientoParque','vehiculoFrente2','iconoFoto','comidaVisitante']);
  const dibujados=[];
  recursos.imagen=k=>usar.has(k)?{k}:null;recursos.entrada=k=>usar.has(k)?{ancho:1024,alto:128,ancla:[.5,.5]}:null;
  const dibujarReal=recursos.dibujar;recursos.dibujar=(g,k)=>{if(!usar.has(k))return false;dibujados.push(k);return true};
  const g=lienzo();capasProvisionales.senderos(g);capasProvisionales.claro(g);capasProvisionales.providencia(g);
  const patrones=g.llamadas.filter(l=>l[0]==='createPattern').map(l=>l[1].k);
  assert.ok(patrones.includes('senderoTierra')&&patrones.includes('lastreProvidencia'),patrones.join());
  assert.ok(dibujados.includes('estacionamientoParque'));
  const v=lienzo();capasProvisionales.interamericana(v);
  const patronVia=v.llamadas.filter(l=>l[0]==='createPattern');
  assert.equal(patronVia.length,1);assert.equal(patronVia[0][1].k,'interamericanaTramo');
  assert.equal(patronVia[0][2],'repeat-x');
  const [a,b]=terreno().interamericana.map(Y),escala=(b-a)/128;
  assert.deepEqual(v.llamadas.find(l=>l[0]==='translate').slice(1),[0,a]);
  assert.deepEqual(v.llamadas.find(l=>l[0]==='scale').slice(1),[escala,escala]);
  assert.deepEqual(v.llamadas.filter(l=>l[0]==='fillRect'),[['fillRect',0,0,W/escala,128]],'una sola franja cubre la vía completa');
  for(const k of ['pastoParque','senderoTierra','interamericanaTramo','lastreProvidencia'])assert.ok(terreno().piezas.includes(k),k);
  usar.add('pastoParque');
  const suelo={inicio:.294*H,y:.245*H,tema:terreno().paleta,colores:terreno().colores};
  const pasto=lienzo(),crear=pasto.createPattern;
  pasto.createPattern=(img,modo)=>{crear(img,modo);return {}};
  capasProvisionales.suelo(pasto,suelo);
  const capas=pasto.llamadas.filter(l=>l[0]==='fillRect');
  assert.equal(capas.length,3,'degradado, pasto y penumbra');
  assert.deepEqual(capas[1],capas[0]);assert.deepEqual(capas[2],capas[0]);
  assert.ok(pasto.llamadas.some(l=>l[0]==='createPattern'&&l[1].k==='pastoParque'&&l[2]==='repeat'));
  usar.delete('pastoParque');
  const sinPasto=lienzo();capasProvisionales.suelo(sinPasto,suelo);
  assert.deepEqual(sinPasto.llamadas.filter(l=>l[0]==='fillRect'),capas.slice(0,2),'sin textura conserva la luz del suelo');
  for(const k of ['save','restore','translate','scale','rotate','beginPath','ellipse','fill','stroke','drawImage','fillRect','moveTo','lineTo','closePath'])ctx[k]=()=>{};
  vehiculoCamino={dir:1,y:60,tipo:1};estado.x=terreno().providencia[0];centrarCamara();pintarVehiculoCamino();assert.ok(dibujados.includes('vehiculoFrente2'));
  const quien=visitantes[0];estado.x=quien.x;estado.y=quien.y;centrarCamara();quien.estado='foto';pintarVisitante(quien);quien.estado='ofrece';pintarVisitante(quien);
  assert.ok(dibujados.includes('iconoFoto')&&dibujados.includes('comidaVisitante'));
  // Sin arte registrado vuelve todo lo provisional.
  recursos.imagen=()=>null;recursos.dibujar=dibujarReal;
  const p=lienzo();capasProvisionales.senderos(p);assert.equal(p.llamadas.filter(l=>l[0]==='createPattern').length,0)`)
});
test('El sotobosque se apoya en el pasto, se repite con el suelo y no se anticipa desde El despertar',()=>{
 const registro={sotobosqueParque:{src:'arte/parque/sotobosque-parque.webp',ancho:1536,alto:108,ancla:[0,60/108],anticipar:false,capitulos:[]}};
 for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]])mundo(w,h,{},{registro}).run(`
  const k='sotobosqueParque',img={},r=recursos.entrada(k);
  assert.ok(recursos.clavesDe('parque').has(k)&&!recursos.clavesDe('parque',true).has(k));
  for(const id of ['portada','despertar','robledal'])assert.ok(!recursos.clavesDe(id).has(k),id);
  const dibujar=()=>{
   const g=${grabadora()},crear=g.createPattern;g.createPattern=(i,m)=>{crear(i,m);return {}};
   // Solo el suelo del parque: en Vida libre el del este se pinta después (sueloCerro, con sus propias pruebas).
   const este=sueloCerro;sueloCerro=()=>{};
   try{capasProvisionales.suelo(g,{inicio:.294*H,y:.245*H,tema:terreno().paleta,colores:terreno().colores})}finally{sueloCerro=este}
   return g.llamadas.filter(l=>['createPattern','fillRect','translate','scale'].includes(l[0]))
  };
  for(const id of ['parque','senderos']){
   iniciar(R(id),id==='parque');cam.x=cam.y=0;
   assert.equal(idEscena(),'parque');
   recursos.imagen=()=>null;
   const sin=dibujar();
   assert.equal(sin.filter(l=>l[0]==='fillRect').length,2,'queda el suelo con penumbra');
   recursos.imagen=id=>id===k?img:null;
   const traza=dibujar(),llamadas=k=>traza.filter(l=>l[0]===k);
   assert.deepEqual(llamadas('createPattern'),[['createPattern',img,'repeat-x']]);
   const [,x,y]=llamadas('translate')[0],[,a,b]=llamadas('scale')[0];
   const [suelo,banda,sombra]=llamadas('fillRect');
   assert.equal(x,rect.x);assert.equal(a,b);assert.ok(Math.abs(a*r.ancho-rect.w)<1e-6);
   assert.ok(Math.abs(y+60*a-suelo[2])<1e-6,'fila 60 al inicio del pasto');
   assert.ok(y+a*r.alto<Y(terreno().interamericana[0]),'la franja deja libre la vía');
   assert.ok(Math.abs(x+banda[1]*a)<1e-6&&Math.abs(banda[3]*a-W)<1e-6);
   assert.deepEqual(sombra,suelo,'la penumbra conserva su extensión');
   datos.reducir=true;cam.x=130;cam.y=70;assert.deepEqual(dibujar(),traza);
   zonaTesela=[0,y+a*r.alto+1,256,H];assert.deepEqual(dibujar(),sin);zonaTesela=null;
  }
 `)
});
test('El bosque del parque es el mismo al girar el teléfono, al volver y con o sin los robles, y deja libres los senderos',()=>{
 mundo(844,390).run(`
  iniciar(R('parque'),true);
  const a=JSON.stringify(planBosque());planesBosque.clear();
  canvas.clientWidth=390;canvas.clientHeight=844;reajustar();
  assert.equal(JSON.stringify(planBosque()),a,'el plan no depende de la orientación');
  recursos.imagen=k=>/^roble/.test(k)?{}:null;planesBosque.clear();
  assert.equal(JSON.stringify(planBosque()),a,'ni de que el arte esté cargado');
  canvas.clientWidth=844;canvas.clientHeight=390;reajustar();estado.x=15;centrarCamara();estado.x=80;centrarCamara();
  assert.equal(JSON.stringify(planBosque()),a,'ni de ida y vuelta');
  const plan=planBosque(),t=terreno(),grandes=plan.filter(p=>p.grande);
  assert.ok(grandes.some(p=>p.roble==='robleJoven')&&grandes.some(p=>p.roble==='robleAdulto'));
  for(const p of grandes){
   if(p.roble==='robleJoven'){assert.ok(p.u>=29&&p.u<37);assert.ok(p.hS<=112+1e-9)}
   if(p.roble==='robleAdulto'){assert.ok(p.u<=29);assert.ok(p.hS<=153+1e-9)}
  }
  // Las copas no tocan los senderos en los dos teléfonos de referencia ni en los de la prueba.
  for(const [w,h,margen] of [[873,393,.3],[393,873,.3],[844,390,.25],[390,844,.25]]){
   const f=marcoReferencia(w,h,t.mundo);
   for(const p of grandes)for(const l of t.trazados.senderos)for(let i=1;i<l.length;i++)for(const q of [0,.35,.7])
    assert.ok(tramoEn(f,f.X(p.u),f.Y(p.v)-p.hS*f.S*q,l[i-1],l[i])>p.hS*f.S*margen,w+'×'+h+' árbol en '+p.u.toFixed(1)+','+p.v.toFixed(1))
  }
  // Ningún árbol grande del bosque crece encima del roble de referencia ni del quetzal.
  for(const p of grandes){
   const f=marcoReferencia(873,393,t.mundo);
   assert.ok(Math.hypot(f.X(p.u)-f.X(12),f.Y(p.v)-f.Y(30))>180*.62*f.S-1e-9);
   assert.ok(Math.hypot(f.X(p.u)-f.X(19),f.Y(p.v)-f.Y(15))>120*f.S-1e-9)
  }
  // Tampoco un arbusto o helecho sobre la raíz del aguacatillo.
  for(const p of plan.filter(p=>!p.grande))for(const [w,h] of [[873,393],[393,873]]){
   const f=marcoReferencia(w,h,t.mundo);
   assert.ok(Math.hypot(f.X(p.u)-f.X(19),f.Y(p.v)-f.Y(15))>90*f.S-1e-9);
   assert.ok(Math.hypot(f.X(p.u)-(f.X(19)-66*f.S),f.Y(p.v)-(f.Y(15)+18*f.S))>70*f.S-1e-9)
  }`)
});
test('Los robles se piden solo en el parque y usan oak1 y oak2 mientras faltan o si su carga falla',()=>{
 mundo(844,390).run(`
  recursosArte.robleJoven={src:'arte/comun/roble-joven.webp',ancho:198,alto:336,ancla:[.48,1],version:1,capitulos:[]};
  recursosArte.robleAdulto={src:'arte/comun/roble-adulto.webp',ancho:325,alto:459,ancla:[.47,1],version:1,capitulos:[]};
  recursosArte.robleVeterano={src:'arte/comun/roble-veterano.webp',ancho:670,alto:540,ancla:[.42,1],version:1,capitulos:[]};
  recursosArte.aguacatillo={src:'arte/comun/aguacatillo.webp',ancho:480,alto:480,ancla:[.29,1],apoyoQuetzal:[338,298],version:1,capitulos:[]};
  const robles=['robleJoven','robleAdulto','robleVeterano'];
  assert.deepEqual([...recursos.clavesDe('parque')].filter(k=>[...robles,'aguacatillo'].includes(k)).sort(),[...robles,'aguacatillo'].sort());
  assert.ok(!recursos.clavesDe('portada').has('aguacatillo'));
  for(const id of ['portada','despertar','robledal','turbera'])assert.ok(robles.every(k=>!recursos.clavesDe(id).has(k)),id);
  // En la portada se prepara El despertar: los robles no se piden.
  const pedidas=[];const cargarReal=recursos.cargar;
  assert.ok(robles.every(k=>![...recursos.clavesDe('portada'),...recursos.clavesDe('despertar')].includes(k)));
  // Sin imagen lista (todavía cargando o con error) el bosque usa oak1 y oak2 en el mismo lugar y sentido.
  assert.equal(claveArbol({roble:'robleAdulto',flip:true}),'oak1');assert.equal(claveArbol({roble:'robleJoven',flip:false}),'oak2');
  recursos.cargar('robleJoven');assert.equal(recursos.imagen('robleJoven'),null);assert.equal(claveArbol({roble:'robleJoven',flip:false}),'oak2');
  const imagenReal=recursos.imagen;recursos.imagen=k=>robles.includes(k)?{}:imagenReal(k);
  assert.equal(claveArbol({roble:'robleAdulto',flip:true}),'robleAdulto');assert.equal(claveArbol({flip:true}),'oak1');
  assert.equal(provisionalDe('robleVeterano'),'oak1')`)
});
test('El roble veterano conserva su punto en el terreno y en el mapa, apoya el tronco y deja ver a la danta detrás',()=>{
 for(const [w,h] of [[844,390],[390,844]])mundo(w,h).run(`
  iniciar(R('parque'),true);
  const base=fase().objetos.find(o=>o[0]==='arbol');assert.deepEqual(base.slice(1,5),['robleVeterano',12,30,180]);
  const e={ancho:670,alto:540,ancla:[.42,1]};
  recursos.imagen=k=>k==='robleVeterano'?{}:null;recursos.entrada=k=>k==='robleVeterano'?e:null;recursos.proporcion=k=>k==='robleVeterano'?670/540:null;
  estado.x=12;estado.y=40;centrarCamara();
  const o=objetos().find(o=>o.id==='arbol');
  assert.ok(Math.abs(o.x-X(12))<1e-9&&Math.abs(o.y-Y(30))<1e-9&&Math.abs(o.h-180*S)<1e-9,'el pie del tronco sigue en (12, 30)');
  assert.ok(Math.abs(o.w/o.h-670/540)<1e-9&&Math.abs(o.cx-(o.x+.08*o.w))<1e-9,'la copa se corre hacia la rama baja');
  assert.equal(encontrar(o.cx+o.w*.3,o.y-o.h*.5)?.id,'arbol','la rama baja también se puede tocar');
  // Al girar o volver, el árbol no se mueve en el mundo ni cambia de sentido.
  const u=(o.x+cam.x-rect.x)/uX();assert.ok(Math.abs(u-12)<1e-9);
  // La danta pasa por detrás (más al norte) y por delante (más al sur) del tronco.
  for(const k of ['save','restore','translate','scale','rotate','beginPath','ellipse','fill','stroke','drawImage','fillRect','moveTo','lineTo','closePath','setLineDash','arc'])ctx[k]=()=>{};
  ctx.createRadialGradient=ctx.createLinearGradient=()=>({addColorStop(){}});
  const orden=[];danta=()=>orden.push(['danta',ctx.globalAlpha]);
  const pintarReal=pintarObjeto;pintarObjeto=(x)=>orden.push([x.id,ctx.globalAlpha]);
  dibujablesSector=()=>[];visitantes.length=0;
  for(const [y,primero] of [[27,'danta'],[34,'arbol']]){
   orden.length=0;estado.x=12.6;estado.y=y;centrarCamara();ctx.globalAlpha=1;partida();
   const i=orden.findIndex(p=>p[0]==='danta'),j=orden.findIndex(p=>p[0]==='arbol');
   assert.equal(i<j?'danta':'arbol',primero,'y='+y);
   if(y===27)assert.equal(orden[j][1],.53,'detrás de la copa el árbol se aclara')
  }`)
});
test('El paisaje del parque se compone por teselas que cubren la pantalla, sin cortes y con memoria acotada',()=>{
 for(const [w,h] of [[844,390],[390,844],[1363,936]])mundo(w,h).run(`
  globalThis.Path2D=class{};iniciar(R('parque'),true);
  const lienzo=()=>${grabadora()};
  document.createElement=()=>{const g=lienzo();return {width:0,height:0,getContext:()=>g}};
  const esc=escenas.parque,base=()=>({home:false,i:estado.ruta,tema:esc.paleta,colores:esc.colores,horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H,semilla:esc.semilla});
  reiniciarMosaico('parque',base());
  assert.equal(mosaico.grupos.length,3);
  const d=mosaico.grupos.map(g=>g.d);
  assert.ok(d[2]<=Math.min(dpr,2)+1e-9&&d[2]>.3);
  const vistas=[];
  for(let x=1;x<=99;x+=3){
   estado.x=x;estado.y=x%2?20:80;centrarCamara();
   const g=lienzo();dibujarMosaico(g);anticipar(1e9);
   assert.ok(mosaico.bytes<=TOTAL_MAX,'memoria '+mosaico.bytes);
   for(const gr of mosaico.grupos){
    const [i0,i1,j0,j1]=rangoVisible(gr);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)assert.ok(gr.teselas.has(i+','+j),'falta la tesela '+i+','+j);
    // Lo que se ve queda cubierto de borde a borde.
    assert.ok(i0*gr.lado<=cam.x*gr.f+1e-9&&(i1+1)*gr.lado>=Math.min(gr.ancho,cam.x*gr.f+W)-1e-9);
   }
   // Dos teselas vecinas comparten el mismo borde en la pantalla.
   const di=g.llamadas.filter(l=>l[0]==='drawImage');
   for(const a of di)for(const b of di)if(a!==b&&a[6]===b[6]&&a[8]===b[8]&&Math.abs(a[5]+a[7]-b[5])<3)assert.equal(a[5]+a[7],b[5]);
   assert.ok(di.every(l=>Number.isInteger(l[5])&&Number.isInteger(l[6])&&Number.isInteger(l[7])&&Number.isInteger(l[8])));
   vistas.push(di.length)
  }
  // Cada tesela empieza en un píxel entero del grupo y lleva su margen.
  const gr=mosaico.grupos[2],[k,t0]=[...gr.teselas][0],[i,j]=k.split(',').map(Number);
  gr.teselas.delete(k);soltarTesela(t0);const t=componerTesela(gr,i,j);
  const tr=t.lienzo.getContext().llamadas.filter(l=>l[0]==='setTransform').at(-2);
  assert.deepEqual(tr.slice(5),[MARGEN-i*TESELA,MARGEN-j*TESELA]);assert.equal(t.lienzo.width,TESELA+2*MARGEN);
  // Un bloque se pinta una vez y se reparte: cada tesela copia su recorte con el margen.
  const bloque=[];gr.teselas.clear();mosaico.reserva.length=0;
  const crear=document.createElement;document.createElement=()=>{const c=crear();bloque.push(c);return c};
  componerBloque(gr,0,2,0,0);
  const grande=bloque[0],copias=bloque.slice(1).map(c=>c.getContext().llamadas.find(l=>l[0]==='drawImage'));
  assert.deepEqual(copias.map(l=>[l[1]===grande,l[2],l[3],l[4],l[5]]),[0,1,2].map(n=>[true,n*TESELA,0,TESELA+2*MARGEN,TESELA+2*MARGEN]));
  assert.equal(grande.width,0,'el lienzo pasajero se libera');document.createElement=crear;
  // La densidad no depende del ancho del mundo: un parque de 15 pantallas se ve igual de nítido.
  esc.mundo={ancho:15,alto:3};reajustar();reiniciarMosaico('parque',base());
  assert.deepEqual(mosaico.grupos.map(g=>g.d),d);
  esc.mundo={ancho:5,alto:3};reajustar();reiniciarMosaico('parque',base());
  // El mapa compone el suelo completo con poca memoria y con todos los árboles grandes.
  const arboles=[];const pintarArbolReal=pintarArbolBosque;pintarArbolBosque=(g,p)=>arboles.push(p);
  const s=sueloCompleto();
  assert.ok(s.width*s.height*4<=3.5*1048576+4*(s.width+s.height)+4);assert.equal(s.ancho,mosaico.grupos[2].ancho);
  assert.equal(arboles.length,planBosque().filter(p=>p.grande).length);
  // En un capítulo de una pantalla no hay teselas.
  iniciar(R('robledal'));reiniciarMosaico('robledal',base());assert.equal(mosaico.grupos.length,0);assert.equal(mosaico.bytes,0)`)
});
test('La paleta C del parque sale de los cinco colores de referencia, sin filtros y sin tocar a los personajes',()=>{
 const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),mezcla=(a,b,t)=>'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
 const env=mundo(390,844),esc=env.run('escenas.parque');
 const c=esc.colores;
 assert.deepEqual([c.sombra,c.bosque,c.bruma,c.follaje,c.acento],['#143e32','#347b7a','#8dbdcf','#b4c750','#eaa449']);
 assert.deepEqual([...esc.paleta],[c.bruma,mezcla(c.acento,'#fffbed',.6),mezcla(c.follaje,'#fffbed',.2),mezcla(c.follaje,c.bosque,.15),mezcla(c.follaje,c.bosque,.5),mezcla(c.bosque,c.sombra,.3)]);
 assert.equal(c.lejos,mezcla(c.bosque,c.bruma,.5));assert.equal(c.borde,mezcla(c.acento,c.sombra,.4));
 // El sendero se lee en todo el suelo: sobre el pasto claro lo marca su borde, sobre el oscuro su relleno.
 const lum=h=>{const f=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4,[r,g,b]=hex(h);return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const contraste=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
 for(const suelo of esc.paleta.slice(2))assert.ok(Math.max(contraste(c.borde,suelo),contraste('#efd8a2',suelo))>=1.9,suelo);
 assert.equal(esc.paleta.length,6,'el motor sigue recibiendo seis tonos');
 // La penumbra del robledal empieza en los senderos y crece hacia el robledal, sin oscurecer de más.
 const amb=Object.fromEntries(esc.ambientes.map(a=>[a.id,a.hasta]));
 assert.ok(c.penumbra.desde>amb.robledal&&c.penumbra.hasta<amb.robledal&&c.penumbra.alfa<=.2);
 // Ningún filtro sobre el lienzo, y las demás escenas conservan sus tonos (las fotos de píxeles lo comprueban).
 for(const n of guiones)assert.doesNotMatch(readFileSync(join(dir,n+'.js'),'utf8'),/\.filter\s*=/,n);
 assert.equal(env.run('escenas.robledal.colores'),undefined);
 env.run(`const pedidos=[];const sombraReal=sombra;sombra=(g,x,y,w,a,tinta)=>pedidos.push(tinta);
  iniciar(R('parque'),true);for(const k of ['save','restore','translate','scale','rotate','beginPath','ellipse','fill','stroke','drawImage'])ctx[k]=()=>{};
  const v=objetos().find(o=>o.id==='arbol');pintarObjeto(v,0);assert.equal(pedidos.at(-1),'#143e32','la sombra del roble usa el verde profundo');
  // La danta y las guardaparques no leen los colores de la escena.
  assert.doesNotMatch(String(danta),/colores|paleta/);assert.doesNotMatch(String(patrulla.cabana),/colores|paleta/)`)
});
test('El aguacatillo registrado sostiene al quetzal con una sola rama bajo las patas',()=>{
 mundo(844,390).run(`
  iniciar(R('parque'),true);
  const ave=()=>objetos().find(o=>o.id==='ave'),pasos=[];quetzal.posar=(...a)=>pasos.push(['quetzal',...a]);
  for(const k of ['save','restore','translate','scale','rotate','beginPath','ellipse','fill','stroke','drawImage'])ctx[k]=()=>{};
  estado.x=19;estado.y=30;centrarCamara();
  // Sin aguacatillo: el apoyo actual, con su propia rama, y el quetzal se pinta antes que todo.
  let o=ave();pintarObjeto(o,0);
  let [,,x,y,h,,,op]=pasos.at(-1);const hq=S*46*1.94;
  assert.ok(Math.abs(h-hq)<1e-9&&Math.abs(y-(o.y-hq*.475))<1e-9&&Math.abs(x-o.x)<1e-9&&!op?.sinRama&&!op?.parte);
  // Con el aguacatillo del PR 4: el quetzal no se mueve ni cambia de tamaño, y el árbol queda debajo del agarre.
  const e={ancho:480,alto:480,ancla:[.29,1],apoyoQuetzal:[338,298]};
  recursos.imagen=k=>k==='aguacatillo'?{}:null;recursos.entrada=k=>k==='aguacatillo'?e:null;
  const sombras=[];sombra=(g,sx,sy)=>sombras.push([sx,sy]);arte=(g,k,ax,ay,ah)=>pasos.push(['arbol',k,ax,ay,ah]);
  pasos.length=0;o=ave();
  assert.ok(Math.abs(o.h-hq)<1e-9&&Math.abs(o.w-S*46*1.72)<1e-9,'la zona de toque del quetzal sigue igual');
  pintarObjeto(o,0);
  assert.deepEqual(pasos.map(p=>p[0]==='quetzal'?p[7].parte:p[1]),['atras','aguacatillo','adelante'],'plumas, árbol y cuerpo');
  assert.ok(pasos.filter(p=>p[0]==='quetzal').every(p=>p[7].sinRama===true&&Math.abs(p[2]-o.x)<1e-9&&Math.abs(p[3]-(o.y-hq*.475))<1e-9&&Math.abs(p[4]-hq)<1e-9));
  const [,,rx,ry,ah]=pasos[1],alto=160*S;
  assert.ok(Math.abs(ah-alto)<1e-9);
  assert.ok(Math.abs(rx+(338/480-.29)*alto-o.x)<1e-9&&Math.abs(ry+(298/480-1)*alto-(o.y-hq*.475))<1e-9,'el apoyo del árbol cae en el agarre');
  assert.equal(sombras.length,1);assert.ok(Math.abs(sombras[0][0]-rx)<1e-9&&Math.abs(sombras[0][1]-ry)<1e-9,'una sola sombra al pie del tronco');
  assert.ok(Math.abs(o.yOrden-ry)<1e-9&&o.oclusion.w>o.w,'se ordena por la raíz y se aclara con el árbol');
  assert.equal(encontrar(o.x,o.y-o.h*.45)?.id,'ave')`)
});

/* El bosque escondido y El jardín del roble (capítulo 3). Las entradas del registro son las del PR 4; en la rama sola se
   agregan aquí como datos de prueba y en la copia combinada se usan las reales. */
const fixturaBosque=`
 const fx={robleJoven:{src:'arte/comun/roble-joven.webp',ancho:198,alto:336,ancla:[.48,1],version:1,capitulos:[]},
  robleAdulto:{src:'arte/comun/roble-adulto.webp',ancho:325,alto:459,ancla:[.47,1],version:1,capitulos:[]},
  robleVeterano:{src:'arte/comun/roble-veterano.webp',ancho:670,alto:540,ancla:[.42,1],version:1,capitulos:[],
   epifitas:{helechoEpifito:[276,308,119],bromeliaTanque:[283,167,107],orquideaEpifita:[431,340,63],musgoRama:[127,290,70]}},
  helechoEpifito:{src:'arte/comun/helecho-epifito.webp',ancho:137,alto:120,ancla:[.5,.57],version:1,capitulos:[]},
  bromeliaTanque:{src:'arte/comun/bromelia-tanque.webp',ancho:143,alto:120,ancla:[.5,.75],version:2,capitulos:[]},
  orquideaEpifita:{src:'arte/comun/orquidea-epifita.webp',ancho:178,alto:102,ancla:[.5,.885],version:2,capitulos:[]},
  detalleOrquideaMosca:{src:'arte/interfaz/detalle-orquidea-mosca.webp',ancho:168,alto:168,ancla:[.5,.5],version:1,capitulos:[]},
  musgoRama:{src:'arte/comun/musgo-rama.webp',ancho:178,alto:120,ancla:[.5,.62],version:2,capitulos:[]}};
 for(const [k,e] of Object.entries(fx))if(!recursosArte[k])recursosArte[k]=e;
 const PLANTAS=bosqueEscondido.plantas.map(p=>p[0]);
 // Lleva el capítulo 3 hasta después de los tres hallazgos.
 function alRoble(){iniciar(R('robledal'));for(const [id] of fase().pasos)visita(id);sim(3)}
`;
test('El bosque escondido: tres robles, la pista sin castigo y el acierto abren El jardín del roble',()=>{
 mundo(390,844).run(fixturaBosque+`
  alRoble();
  assert.equal(estado.paso,3);assert.equal(preguntas,0,'la decisión final espera al microjuego');
  assert.equal(bosque.modo,'aventura');assert.deepEqual(estado.micro,{fase:'robles',intentos:0,hallados:[]});
  const album=datos.album.join(),antes=vistasBosque;
  // Errores: solo la pista. Ni láminas que se pierden, ni pasos que retroceden, ni tiempo que corre.
  assert.equal(bosque.elegir('robleJoven'),'pista');assert.equal(bosque.elegir('robleAdulto'),'pista');assert.equal(bosque.elegir('robleJoven'),'pista');
  assert.equal(estado.micro.intentos,3);assert.equal(estado.paso,3);assert.equal(datos.album.join(),album);
  panel.open=true;sim(120);assert.equal(estado.micro.fase,'robles','sin cronómetro');assert.equal(preguntas,0);
  assert.equal(bosque.elegir('oak1'),'');assert.equal(bosque.elegir('__proto__'),'');
  // Se acepta el árbol completo: la elección es por roble, no por un punto del dibujo.
  assert.equal(bosque.elegir('robleVeterano'),'bien');assert.equal(estado.micro.fase,'jardin');
  assert.equal(bosque.elegir('robleVeterano'),'','un acierto no se cuenta dos veces');
  assert.equal(datos.partida.micro.fase,'jardin','el acierto queda guardado');
  assert.equal(bosqueEscondido.pista,'Buscá donde se juntan las ramas.');
  assert.equal(bosqueEscondido.pregunta,'¿En cuál de los tres robles se esconde este helecho?');
  assert.ok(vistasBosque>antes||vistasBosque>0)`)
});
test('El jardín del roble: cuatro hallazgos únicos en cualquier orden, la explicación y la decisión final',()=>{
 mundo(844,390).run(fixturaBosque+`
  alRoble();bosque.elegir('robleVeterano');
  assert.equal(bosque.seguir(),false,'no se sigue sin las cuatro');
  const orden=['musgoRama','orquideaEpifita','helechoEpifito','bromeliaTanque'];
  assert.equal(bosque.hallar(orden[0]),true);assert.equal(bosque.hallar(orden[0]),false,'la misma planta no cuenta dos veces');
  assert.equal(bosque.ficha,orden[0],'cada hallazgo abre su ficha');
  assert.equal(bosque.hallar('danta'),false);assert.equal(bosque.hallar('constructor'),false);
  for(const k of orden.slice(1)){assert.equal(bosque.completo(),false);assert.equal(bosque.hallar(k),true)}
  assert.deepEqual(estado.micro.hallados,orden);assert.ok(bosque.completo());
  assert.deepEqual(datos.insignias,['guardianRobles']);assert.equal(insignias.guardianRobles,'Guardián de los robles');
  assert.equal(bosqueEscondido.cierre,'¡Las cuatro son epífitas! Crecen sobre el roble.');
  assert.equal(bosque.seguir(),true);assert.equal(preguntas,1);assert.equal(estado.micro.fase,'hecho');assert.equal(datos.partida.micro.fase,'hecho');
  // Las pistas son las aprobadas en la guía de arte.
  assert.deepEqual(bosqueEscondido.plantas.map(p=>p[1]),['Helecho','Bromelia','Orquídea mosca','Musgo']);
  assert.equal(bosqueEscondido.plantas[2][3],'Telipogon costaricensis')`)
});
test('El microjuego se guarda y se reanuda donde quedó, y descarta datos ajenos',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaBosque+`alRoble();bosque.elegir('robleAdulto');bosque.elegir('robleVeterano');bosque.hallar('helechoEpifito');bosque.hallar('musgoRama');guardar()`);
 const env=mundo(844,390,datos);
 env.run(fixturaBosque+`
  assert.deepEqual(datos.partida.micro,{fase:'jardin',intentos:1,hallados:['helechoEpifito','musgoRama']});
  iniciar(0,false,true);
  assert.equal(fase().id,'robledal');assert.equal(estado.paso,3);assert.equal(bosque.modo,'aventura');assert.equal(vistasBosque,1);
  assert.deepEqual(estado.micro.hallados,['helechoEpifito','musgoRama']);
  bosque.hallar('bromeliaTanque');bosque.hallar('orquideaEpifita');bosque.seguir();assert.equal(preguntas,1)`);
 // Datos ajenos o rotos: se limpian sin perder la partida.
 for(const [micro,esperado] of [
  [{fase:'jardin',intentos:-4,hallados:['__proto__','helechoEpifito','helechoEpifito',3,'danta']},{fase:'jardin',intentos:0,hallados:['helechoEpifito']}],
  [{fase:'robles',intentos:2.5,hallados:['musgoRama']},{fase:'robles',intentos:0,hallados:[]}],
  [{fase:'otra'},undefined],['no',undefined]]){
  const e=mundo(390,844,{'huellas.explora.2':JSON.stringify({partida:{ruta:'robledal',paso:3,x:50,y:60,dir:1,micro}})});
  e.run(`assert.equal(datos.partida.ruta,'robledal');assert.deepEqual(datos.partida.micro,${JSON.stringify(esperado)})`)
 }
 // Antes de los tres hallazgos no hay microjuego que guardar.
 mundo(390,844,{'huellas.explora.2':JSON.stringify({partida:{ruta:'robledal',paso:2,x:50,y:60,dir:1,micro:{fase:'jardin',hallados:[]}}})}).run(`assert.equal(datos.partida.micro,undefined)`)
});
test('Al girar la pantalla el microjuego conserva el avance y las zonas siguen tocables',()=>{
 const env=mundo(390,844);
 env.run(fixturaBosque+`
  alRoble();bosque.elegir('robleVeterano');bosque.hallar('bromeliaTanque');bosque.volverAlJardin();
  const antes=JSON.stringify(estado.micro);reajustar();bosque.reajustar();
  assert.equal(JSON.stringify(estado.micro),antes);assert.equal(bosque.modo,'aventura');assert.ok(panel.open);
  const dentro=(a,[x,y])=>x>=a[0]-.01&&x<=a[0]+a[2]+.01&&y>=a[1]-.01&&y<=a[1]+a[3]+.01;
  const cruzan=(a,b)=>a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3];
  const imagenReal=recursos.imagen;
  for(const conArte of [false,true]){
   recursos.imagen=conArte?(k=>recursosArte[k]?{}:null):imagenReal;
   // Lámina: cada zona cubre el árbol completo, mide al menos 44 × 44 y no pisa la de al lado.
   for(const [w,h] of [[300,300],[340,180],[470,320],[700,240]]){
    const L=bosque.disposicionLamina(w,h);
    assert.equal(L.robles.length,3);
    for(const r of L.robles){
     assert.ok(r.zona[2]>=44&&r.zona[3]>=44,'zona '+r.k);
     assert.ok(dentro(r.zona,[r.caja[0],r.caja[1]])&&dentro(r.zona,[r.caja[0]+r.caja[2],r.caja[1]+r.caja[3]]),'árbol completo '+r.k)
    }
    for(let i=0;i<2;i++)assert.ok(!cruzan(L.robles[i].zona,L.robles[i+1].zona),'zonas separadas '+w);
    assert.ok(L.robles[0].h<L.robles[1].h&&L.robles[1].h<L.robles[2].h);
    // El helecho se ve en la horqueta del veterano.
    assert.ok(dentro(L.robles[2].caja,L.helecho),'helecho en el veterano '+w);
    assert.equal(bosque.veterano().real,conArte)
   }
   // Jardín: cuatro zonas de 44 × 44 o más, cada una sobre su planta, sin pisarse y dentro del dibujo.
   for(const [w,h] of [[320,300],[360,330],[470,240],[700,230]]){
    const J=bosque.disposicionJardin(w,h);
    assert.deepEqual(J.plantas.map(p=>p.k),PLANTAS);
    for(const p of J.plantas){
     assert.ok(p.zona[2]>=44&&p.zona[3]>=44,p.k);assert.ok(dentro(p.zona,p.punto),p.k);
     assert.ok(p.zona[0]>=-1&&p.zona[1]>=-1&&p.zona[0]+p.zona[2]<=J.ancho+1&&p.zona[1]+p.zona[3]<=J.alto+1,'dentro del lienzo '+p.k+' '+w)
    }
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert.ok(!cruzan(J.plantas[i].zona,J.plantas[j].zona),J.plantas[i].k+' y '+J.plantas[j].k+' '+w+'×'+h);
    assert.ok(J.alto<=h+.5)
   }
  }
  recursos.imagen=imagenReal`);
});
test('Si falta una pieza o falla su carga el microjuego usa el respaldo y el capítulo sigue',async()=>{
 const env=mundo(390,844);
 env.run(fixturaBosque+`globalThis.setTimeout=fn=>Promise.resolve().then(fn);
  globalThis.Image=class{set src(v){setTimeout(()=>this.onerror?.(),0)}};
  globalThis.avisos=[];const warnReal=console.warn;console.warn=m=>avisos.push(m);globalThis.restaurar=()=>{console.warn=warnReal};
  alRoble()`);
 await env.run(`Promise.all(bosque.pedidas.map(k=>recursos.cargar(k)))`);
 env.run(`restaurar();
  assert.ok(bosque.pedidas.length===4&&bosque.pedidas.every(k=>recursos.imagen(k)===null));
  assert.equal(bosque.veterano().real,false,'sin el roble se usa el dibujo provisional');
  assert.ok(avisos.length>=4);
  assert.equal(bosque.elegir('robleVeterano'),'bien');for(const k of PLANTAS)bosque.hallar(k);
  assert.ok(bosque.seguir());assert.equal(preguntas,1);
  // Sin ninguna entrada en el registro (la rama sin el arte del PR 4) también se juega completo.
  for(const k of [...PLANTAS,'robleJoven','robleAdulto','robleVeterano','detalleOrquideaMosca'])delete recursosArte[k];
  completar();iniciar(R('robledal'));for(const [id] of fase().pasos)visita(id);sim(3);
  assert.equal(bosque.modo,'aventura');assert.equal(bosque.elegir('robleVeterano'),'bien');
  const J=bosque.disposicionJardin(360,320);assert.equal(J.plantas.length,4);
  for(const k of PLANTAS)bosque.hallar(k);assert.ok(bosque.seguir());assert.equal(preguntas,2)`)
});
test('El premio y el álbum comparten la descarga y sueltan la insignia tras copiarla',async()=>{
 const env=mundo(390,844);
 await env.run(`(async()=>{
  const k='insigniaGuardianRobles',pedidos=[],copias=[];
  recursosArte[k]={src:'arte/insignias/guardian-de-los-robles.webp',ancho:256,alto:256,ancla:[.5,.5],version:1,capitulos:[]};
  globalThis.Image=class{set src(url){pedidos.push(url);this.onload()}};
  const crear=d=>({style:{},isConnected:true,getContext:()=>({setTransform(){},clearRect(){},beginPath(){},arc(){},fill(){},stroke(){},
   translate(){},drawImage(img,sx,sy,sw,sh,x,y,w,h){copias.push([d,w,h])}})});
  arte=()=>{};
  assert.ok(!recursos.clavesDe('portada').has(k)&&!recursos.clavesDe('parque').has(k));
  const abrir=d=>bosque.pintarInsignia(crear(d),'guardianRobles',d);
  const premio=abrir(64),album=abrir(44);
  assert.ok(recursos.retenida(k));
  await Promise.all([premio,album]);
  assert.equal(pedidos.length,1);assert.deepEqual(copias,[[64,64,64],[44,44,44]]);
  assert.ok(!recursos.retenida(k)&&!recursos.imagen(k));
  const cv=crear(64);const pendiente=bosque.pintarInsignia(cv,'guardianRobles',64);
  cv.isConnected=false;await pendiente;
  assert.equal(copias.length,2);assert.ok(!recursos.retenida(k));
  globalThis.Image=class{set src(url){this.onerror()}};globalThis.console={warn(){}};
  await abrir(44);assert.equal(copias.length,2);assert.ok(!recursos.retenida(k))
 })()`)
});
test('El parque reserva las acciones de foto y merienda aun en reposo y con movimiento reducido',()=>{
 mundo(390,844).run(`
  iniciar(R('parque'),true);
  for(const k of ['visitanteCamara','visitanteComida','visitanteSaluda','iconoFoto','comidaVisitante'])assert.ok(terreno().piezas.includes(k),k);
  const v=visitantes[0],vistas=[];estado.x=v.x;estado.y=v.y;centrarCamara();
  sombra=()=>{};recursos.imagen=()=>({});arte=(g,k,x,y,h,f,r,e)=>vistas.push([k,e,f]);
  v.pausa=1;v.mirada=-1;datos.reducir=true;
  for(const estadoVisita of ['camina','acerca','retrocede','foto','ofrece']){
   v.estado=estadoVisita;vistas.length=0;pintarVisitante(v);
   const pose=['foto','ofrece'].includes(estadoVisita)?estadoVisita:'reposo';
   assert.deepEqual(vistas[0],[v.figura,pose,true]);
   if(pose==='foto')assert.equal(vistas[1][0],'iconoFoto');
   if(pose==='ofrece')assert.equal(vistas[1][0],'comidaVisitante')
  }
  datos.reducir=false;v.pausa=v.cerca=0;v.mirada=1;v.estado='camina';vistas.length=0;
  pintarVisitante(v);assert.deepEqual(vistas[0],[v.figura,'camina',false])
 `)
});
test('La insignia Guardián de los robles se otorga una sola vez y Vida libre no la regala',()=>{
 mundo(390,844).run(fixturaBosque+`
  const libres=datos.album.length;
  for(let vez=0;vez<2;vez++){
   alRoble();bosque.elegir('robleVeterano');for(const k of PLANTAS)bosque.hallar(k);bosque.seguir();completar();panel.open=false
  }
  assert.deepEqual(datos.insignias,['guardianRobles']);
  datos.insignias=[];iniciar(indiceRuta('parque'),true);estado.x=14;estado.y=33;
  inspeccion(objetos().find(o=>o.k==='robleVeterano'));assert.equal(bosque.modo,'libre');
  for(const k of PLANTAS)bosque.hallar(k);assert.ok(bosque.completo());bosque.seguir();
  assert.deepEqual(datos.insignias,[],'Vida libre no otorga la insignia')`)
});
test('Vida libre vuelve al roble veterano sin tocar la partida de Aventura y restaura posición y cámara',()=>{
 const env=mundo(844,390);
 env.run(fixturaBosque+`
  alRoble();bosque.elegir('robleVeterano');bosque.hallar('helechoEpifito');guardar();panel.open=false;
  const partidaAntes=JSON.stringify(datos.partida),album=datos.album.join(),hechas=datos.hechas.join();
  iniciar(indiceRuta('parque'),true);estado.x=14;estado.y=33;estado.dir=-1;centrarCamara();
  const pos={x:estado.x,y:estado.y,dir:estado.dir,cx:cam.x,cy:cam.y};
  const v=objetos().find(o=>o.k==='robleVeterano');assert.deepEqual([v.base[2],v.base[3]],[12,30]);
  inspeccion(v);
  assert.equal(bosque.modo,'libre');assert.deepEqual(bosque.micro().hallados,[],'las marcas de Vida libre van aparte');
  assert.equal(bosque.elegir('robleVeterano'),'','en Vida libre no hay lámina de robles');
  bosque.hallar('musgoRama');bosque.hallar('musgoRama');bosque.hallar('bromeliaTanque');
  assert.deepEqual(datos.jardinLibre,['musgoRama','bromeliaTanque']);
  // Algo movió a la danta y la cámara mientras estaba abierta: al cerrar vuelve todo a su lugar.
  estado.x=50;estado.y=70;cam.x+=300;bosque.cerrarLibre();
  assert.deepEqual({x:estado.x,y:estado.y,dir:estado.dir,cx:cam.x,cy:cam.y},pos);assert.equal(bosque.modo,'');
  assert.equal(JSON.stringify(datos.partida),partidaAntes);assert.equal(datos.album.join(),album);assert.equal(datos.hechas.join(),hechas);
  assert.equal(datos.paseo.x,14);
  // Al tocarlo otra vez se abre de nuevo, con las mismas marcas.
  llegada(objetos().find(o=>o.k==='robleVeterano'));assert.equal(bosque.modo,'libre');assert.equal(bosque.micro().hallados.length,2);bosque.cerrarLibre();
  // El capítulo de Aventura sigue con su propio avance.
  iniciar(0,false,true);assert.deepEqual(estado.micro.hallados,['helechoEpifito']);
  // El capítulo 2 conserva sus límites: la danta no llega al robledal y el veterano no abre el jardín.
  iniciar(R('senderos'));const [x0]=limites();assert.ok(x0>12);
  panel.open=false;const vs=vistasBosque;inspeccion(objetos().find(o=>o.k==='robleVeterano'));assert.equal(vistasBosque,vs)`);
});
test('Las imágenes del microjuego se piden al abrirlo, la lupa de la orquídea solo con su ficha, y se sueltan al terminar',()=>{
 mundo(390,844).run(fixturaBosque+`
  const bajo=[...bosqueEscondido.robles.map(r=>r[0]),...PLANTAS,bosqueEscondido.detalle];
  for(const id of ['portada','despertar','robledal','senderos'])assert.ok(bajo.every(k=>!recursos.clavesDe(id).has(k)),'sin precarga en '+id);
  assert.ok([...PLANTAS,bosqueEscondido.detalle].every(k=>!recursos.clavesDe('parque').has(k)),'el parque no precarga las epífitas');
  assert.deepEqual(escenas.robledal.bajoDemanda,bajo);assert.deepEqual(escenas.parque.bajoDemanda,[...PLANTAS,bosqueEscondido.detalle]);
  alRoble();
  assert.deepEqual(bosque.pedidas,['robleJoven','robleAdulto','robleVeterano','helechoEpifito']);
  assert.ok(bosque.pedidas.every(k=>recursos.retenida(k)));
  recursos.preparar('robledal');assert.ok(bosque.pedidas.every(k=>recursos.retenida(k)),'recomponer la escena no suelta lo pedido');
  bosque.elegir('robleVeterano');assert.ok(recursos.retenida('robleJoven'),'la lámina sigue a la vista con su mensaje');bosque.irAlJardin();
  assert.deepEqual(bosque.pedidas,['robleVeterano',...PLANTAS]);assert.ok(!recursos.retenida('robleJoven'));
  bosque.hallar('helechoEpifito');assert.ok(!bosque.pedidas.includes(bosqueEscondido.detalle));
  bosque.hallar('orquideaEpifita');assert.ok(bosque.pedidas.includes(bosqueEscondido.detalle),'la lupa se pide al abrir su ficha');
  bosque.volverAlJardin();assert.ok(!bosque.pedidas.includes(bosqueEscondido.detalle));
  for(const k of PLANTAS)bosque.hallar(k);bosque.seguir();
  assert.deepEqual(bosque.pedidas,[]);assert.ok(bajo.every(k=>!recursos.retenida(k)))`)
});
test('El parqueo mantiene cada carro dentro de su espacio en las dos orientaciones y conserva el respaldo',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[873,393],[1363,936]])mundo(w,h).run(`
  iniciar(R('parque'),true);estado.x=84;estado.y=47;centrarCamara();
  const g=${grabadora()},vistas={};
  assert.ok(terreno().piezas.includes('estacionamientoParque'));
  recursos.imagen=k=>k==='estacionamientoParque'?{}:null;
  arte=(g,k,x,y,h)=>{vistas[k]=[x,y,h]};
  claroPuesto(g);
  const [x,y,alto]=vistas.estacionamientoParque;
  assert.equal(alto,terreno().claro.altoParqueo*S);
  const [a,b,c,d]=terreno().claro.parqueo;
  assert.equal(x,(X(a)+X(b))/2);assert.equal(y,(Y(c)+Y(d))/2);
  // El acceso en embudo sale de las plazas y llega al lastre, más ancho en la boca que junto a los carros.
  const i=g.llamadas.findIndex(l=>l[0]==='moveTo'&&l[1]<x+alto&&l[1]>x),boca=g.llamadas.slice(i).find(l=>l[0]==='lineTo');
  const m=g.llamadas[i];
  assert.ok(i>=0&&boca[1]>=X(terreno().providencia[0])-.01);
  assert.ok(boca[2]-g.llamadas[i+1][4]>2*(y-m[2]));
  for(const [k,izq,der,arriba,abajo] of [['veh_suv',.1,.5,.145,.45],['veh_car_red',.5,.9,.145,.45],['veh_sinac_r',.33,.67,.54,.85]]){
   const [cx,cy,h]=vistas[k],r=h*atlas[k][2]/atlas[k][3]/2;
   assert.ok(cx-r>=x+(izq-.5)*2*alto&&cx+r<=x+(der-.5)*2*alto,k);
   assert.ok(cy-h>=y+(arriba-.5)*alto&&cy<=y+(abajo-.5)*alto,k)
  }
  const P=[x-alto,y-alto/2,2*alto,alto];
  for(const o of objetos().filter(o=>esVegetal(o.k)||['flor','otra','mata'].includes(o.id))){
   const ox=o.cx??o.x;
   assert.ok(ox+o.w/2<=P[0]||ox-o.w/2>=P[0]+P[2]||o.y<=P[1]||o.y-o.h>=P[1]+P[3],o.id)
  }
  recursos.imagen=()=>null;
  for(const k of Object.keys(vistas))delete vistas[k];
  claroPuesto(g);assert.deepEqual(Object.keys(vistas),['veh_suv','veh_car_red','veh_sinac_r'])
 `)
});
test('La Casa de Guardaparques, el parqueo y los carros tienen la escala de las personas en las dos orientaciones',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[873,393],[1363,936]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);estado.x=80;estado.y=55;centrarCamara();
  // Una persona mide 90 S (visitas y guardaparques). La puerta del puesto ocupa 0,31 del alto del dibujo.
  const persona=90*S,casa=objetos().find(o=>o.id==='casa');
  assert.ok(casa.h*.31>=.75*persona,'puerta de '+(casa.h*.31/S).toFixed(0)+' S');
  const alto=altoParqueo(),estacionado=alto*.29;
  assert.ok(estacionado>=.55*persona&&estacionado<=persona,'carro estacionado de '+(estacionado/S).toFixed(0)+' S');
  // La Interamericana queda más lejos: sus carros nunca son más altos que los estacionados.
  const [a,b]=terreno().interamericana;
  assert.ok(Math.min(46*S,(Y(b)-Y(a))*1.6)<=estacionado+1e-9);
  // El carro del camino a Providencia cabe de frente en el lastre.
  const [p0,p1]=terreno().providencia;
  for(const y of [10,50,100]){const k=.85+y*.002,hv=altoVehiculoCamino({y});assert.ok(hv*256/224<=(X(p1)-X(p0))*.85*k+1e-6&&hv<=62*S*k+1e-6,'carro del camino')}
  // Nada del claro queda sobre el lastre ni el lastre sobre el camino a Providencia o la Interamericana.
  const [a0,b0,c0,d0]=terreno().claro.parqueo,x=(X(a0)+X(b0))/2,y=(Y(c0)+Y(d0))/2,P=[x-alto,y-alto/2,2*alto,alto];
  assert.ok(P[0]+P[2]<=X(p0)+1e-6,'el lastre no entra al camino');
  assert.ok(P[1]>casa.y,'el lastre queda frente a la casa');
  const cruzan=(p,q)=>p[0]<q[0]+q[2]&&q[0]<p[0]+p[2]&&p[1]<q[1]+q[3]&&q[1]<p[1]+p[3];
  for(const o of objetos().filter(o=>['flor','otra','mata','pizote','casa'].includes(o.id))){
   const caja=[(o.cx??o.x)-o.w/2,o.y-o.h,o.w,o.h];
   assert.ok(!cruzan(caja,P),o.id+' sobre el estacionamiento')
  }
  // Las guardaparques del claro quedan fuera del lastre: Chaleco a su lado y Lentes junto a la casa.
  for(const [k,u,v] of guardasDelCerro.filter(g=>g[1]<100)){
   const gx=X(u),gy=Y(v);assert.ok(!(gx>P[0]&&gx<P[0]+P[2]&&gy>P[1]&&gy<P[1]+P[3]),k)
  }
  const lx=casa.x-casa.w*.5-8*S,ly=casa.y+8*S;assert.ok(!(lx>P[0]&&lx<P[0]+P[2]&&ly>P[1]&&ly<P[1]+P[3]),'Lentes')
 })()`)
});
test('El camino a Providencia elige la vista correcta de cada vehículo y mantiene el dibujo provisional',()=>{
 mundo(390,844).run(`
  iniciar(R('parque'),true);estado.x=87;estado.y=49;centrarCamara();
  const vistas=[];sombra=()=>{};arte=(g,k)=>vistas.push(k);cocheFrontal=()=>vistas.push('provisional');
  for(const dir of [1,-1])for(const tipo of [0,1,2]){
   const k=(dir>0?'vehiculoFrente':'vehiculoEspalda')+(tipo+1);
   assert.ok(terreno().piezas.includes(k));
   vehiculoCamino={dir,tipo,y:49};recursos.imagen=id=>id===k?{}:null;
   pintarVehiculoCamino();assert.equal(vistas.pop(),k);
   recursos.imagen=()=>null;pintarVehiculoCamino();assert.equal(vistas.pop(),'provisional')
  }
 `)
});
test('Ninguna planta del claro tapa el estacionamiento, en vertical ni en horizontal',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[873,393],[1363,936]])mundo(w,h).run(`
  iniciar(indiceRuta('parque'),true);estado.x=80;estado.y=60;centrarCamara();
  const [a0,b0,c0,d0]=terreno().claro.parqueo,P=[X(a0),Y(c0),X(b0)-X(a0),Y(d0)-Y(c0)];
  const cruzan=(p,q)=>p[0]<q[0]+q[2]&&q[0]<p[0]+p[2]&&p[1]<q[1]+q[3]&&q[1]<p[1]+p[3];
  for(const o of objetos().filter(o=>esVegetal(o.k)||['flor','otra','mata'].includes(o.id))){
   const caja=[(o.cx??o.x)-o.w/2,o.y-o.h,o.w,o.h];
   assert.ok(!cruzan(caja,P),o.id+' sobre el estacionamiento en ${w} × ${h}')
  }`)
});

// Los cuatro fondos del parque con archivos simulados: solo existen en estas pruebas, nunca en la rama.
const FONDOS={cieloParque:{src:'arte/parque/prueba-cielo.webp',ancho:1024,alto:768,version:1,capitulos:[]},
 lejaniaParque:{src:'arte/parque/prueba-lejania.webp',ancho:2048,alto:512,version:1,capitulos:[]},
 cerrosParque:{src:'arte/parque/prueba-cerros.webp',ancho:2048,alto:384,version:1,capitulos:[]},
 arboledaParque:{src:'arte/parque/prueba-arboleda.webp',ancho:2048,alto:256,recorteLados:[31,37],version:1,capitulos:[]}};
const CAPA_FONDO={cieloParque:'cielo',lejaniaParque:'lejania',cerrosParque:'cerros',arboledaParque:'arboleda'};
// Lienzo que graba las llamadas y conoce su escala, como el de una tesela.
function grabadoraEscala(){
 return `(()=>{const llamadas=[];let a=1;const g=new Proxy({},{get(t,k){
   if(k==='llamadas')return llamadas;
   if(k==='getTransform')return ()=>({a});
   if(k==='setTransform')return (...v)=>{a=v[0];llamadas.push(['setTransform',...v])};
   if(k in t)return t[k];
   return (...v)=>{llamadas.push([k,...v]);if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}}}
  },set(t,k,v){t[k]=v;llamadas.push(['='+k,v]);return true}});return g})()`
}
test('Los fondos del parque usan su WebP solo si la clave está registrada y las demás escenas no cambian',()=>{
 const comunes=JSON.stringify([{id:'cielo',z:0,tipo:'cielo',provisional:'cielo'},{id:'astro',z:10,tipo:'pantalla',provisional:'astro'},
  {id:'nubes',z:20,tipo:'banda',provisional:'nubes'},{id:'lejania',z:30,tipo:'banda',provisional:'lejania'},{id:'cerros',z:40,tipo:'banda',provisional:'cerros'}]);
 // Se esperan los fondos registrados: los de la prueba y, en la copia unida al PR 4, los que ya entregó ChatGPT.
 const comprobar=registro=>mundo(390,844,{},{registro}).run(`
  const claves=${JSON.stringify(Object.keys(FONDOS))},capa=${JSON.stringify(CAPA_FONDO)},esperadas=new Set(claves.filter(k=>Object.hasOwn(recursosArte,k)));
  for(const k of ${JSON.stringify(Object.keys(registro||{}))})assert.ok(esperadas.has(k),k+' registrado en la prueba');
  assert.equal(JSON.stringify(capasComunes),${JSON.stringify(comunes)},'capasComunes queda igual');
  const p=escenas.parque.capas,por=id=>p.find(c=>c.id===id);
  for(const k of claves){
   const c=por(capa[k]);
   assert.equal(c.clave,k);assert.equal(c.anticipar,false);assert.ok(c.provisional,'conserva su dibujo provisional');
   if(esperadas.has(k)){
    assert.equal(c.src,k);
    // La fila del horizonte y el foco que declara la entrada pasan a la capa, donde los lee el motor.
    const e=recursosArte[k];
    assert.equal(c.lineaHorizonte,e.lineaHorizonte??fondosParque[capa[k]].lineaHorizonte);
    assert.deepEqual(c.foco,e.foco??fondosParque[capa[k]].foco)
   }else assert.ok(!('src' in c),k+' no debe tener src');
   assert.equal(recursos.clavesDe('parque').has(k),esperadas.has(k));
   assert.ok(!recursos.clavesDe('parque',true).has(k),'no se anticipa desde El despertar');
   for(const id of ['portada','despertar','robledal'])assert.ok(!recursos.clavesDe(id).has(k))
  }
  // La lejanía usa las medidas que ChatGPT probó con su WebP: banda de alto 0,25, mínimo 90 S, sin corrimiento y repetida.
  const l=por('lejania');assert.deepEqual([l.tipo,l.alto,l.altoMinS,l.dy,l.repetir,l.z],['banda',.25,90,0,true,30]);
  assert.equal(l.lineaHorizonte,esperadas.has('lejaniaParque')?recursosArte.lejaniaParque.lineaHorizonte??226:226);
  assert.deepEqual(por('cielo').foco,esperadas.has('cieloParque')?recursosArte.cieloParque.foco??[.5,1]:[.5,1]);
  // Filas de respaldo medidas en los WebP del PR 4 (la de la entrada registrada manda) y medidas de los cerros y el dosel.
  assert.deepEqual(['lejania','cerros','arboleda'].map(id=>fondosParque[id].lineaHorizonte),[226,164,240]);
  const cr=por('cerros'),ar=por('arboleda');
  assert.deepEqual([cr.alto,cr.altoMinS,cr.dy,cr.repetir,cr.extender,cr.z],[.12,66,0,true,true,40]);
  assert.deepEqual([ar.alto,ar.altoMinS,ar.dy,ar.repetir,ar.z],[.04,56,.056,true,50]);
  assert.deepEqual([grupoDe(cr),grupoDe(ar)],[.3,.6],'el dosel se mueve al doble que las laderas');
  // La arboleda pasa a banda y conserva sus robles provisionales; el sol, las nubes y la bruma siguen iguales.
  assert.equal(por('arboleda').tipo,'banda');assert.equal(por('arboleda').especie,'robles');
  for(const id of ['astro','nubes'])assert.equal(JSON.stringify(por(id)),JSON.stringify(capasComunes.find(c=>c.id===id)));
  assert.notEqual(por('astro'),capasComunes.find(c=>c.id==='astro'),'el parque usa copias');
  assert.deepEqual(p.filter(c=>c.z<60).map(c=>[c.id,c.z]),[['cielo',0],['astro',10],['nubes',20],['lejania',30],['cerros',40],['arboleda',50],['bruma',55]]);
  // Las demás escenas no reciben ningún fondo ni ninguna clave nueva.
  for(const [id,e] of Object.entries(escenas))if(id!=='parque')for(const c of e.capas){
   assert.ok(!claves.includes(c.src)&&!c.clave,id+' '+c.id);if(c.id==='arboleda')assert.equal(c.tipo,['turbera','paramo','carretera','poblado'].includes(id)?'banda':'dispersos')
  }
  const piezas=escenas.parque.piezas;assert.equal(new Set(piezas).size,piezas.length,'sin claves repetidas en piezas');
  for(const k of claves)assert.ok(!piezas.includes(k)&&!(escenas.parque.bajoDemanda||[]).includes(k))`);
 comprobar(undefined);
 comprobar({cerrosParque:FONDOS.cerrosParque});
 comprobar({cerrosParque:{...FONDOS.cerrosParque,lineaHorizonte:300,foco:[.5,.8]},arboledaParque:FONDOS.arboledaParque});
 comprobar(FONDOS)
});
test('Carga completa, parcial, tardía y fallida de los fondos: cada plano llega por su cuenta y lo demás no se mueve',async()=>{
 const env=mundo(844,390,{},{registro:FONDOS});
 env.run(`globalThis.Path2D=class{};globalThis.setTimeout=fn=>Promise.resolve().then(fn);
  globalThis.pedidos=[];globalThis.soltarCerros=null;globalThis.redibujos=0;
  globalThis.requestAnimationFrame=fn=>Promise.resolve().then(fn);
  globalThis.caches={open:async()=>({match:async()=>undefined,put:async()=>{}})};
  globalThis.fetch=u=>{pedidos.push(u);
   if(u.includes('lejania'))return Promise.resolve({ok:false,status:404});
   const r={ok:true,clone(){return this},blob:async()=>({u})};
   if(u.includes('cerros'))return new Promise(ok=>{soltarCerros=()=>ok(r)});
   return Promise.resolve(r)};
  globalThis.createImageBitmap=async b=>({desde:b.u,close(){}});
  globalThis.Image=class{set src(v){setTimeout(()=>this.onerror?.(),0)}};
  const warnReal=console.warn;globalThis.avisos=[];console.warn=m=>avisos.push(m);globalThis.restaurar=()=>{console.warn=warnReal};
  const fuente=k=>recursosArte[k].src;globalThis.fuente=fuente;
  globalThis.esFondo=u=>${JSON.stringify(Object.keys(FONDOS))}.some(k=>u.startsWith(fuente(k)));
  iniciar(R('despertar'));recursos.alCambiar(()=>redibujos++)`);
 // Mientras se juega El despertar se anticipa el parque, pero no sus fondos.
 await env.run(`recursos.preparar('despertar','parque')`);
 env.run(`assert.deepEqual(pedidos.filter(esFondo),[]);
  // Todo lo pedido está registrado: nunca se pide un archivo que no existe.
  for(const u of pedidos)assert.ok(Object.values(recursosArte).some(e=>u.startsWith(e.src)),u)`);
 // Los cerros quedan esperando: no se espera la promesa de preparar, solo unos turnos.
 const turnos=async(n=6)=>{for(let i=0;i<n;i++)await env.run(`new Promise(ok=>setTimeout(ok,0))`)};
 env.run(`iniciar(R('parque'),true);recursos.preparar('parque','robledal');null`);await turnos();
 env.run(`restaurar();
  for(const k of ['cieloParque','arboledaParque'])assert.ok(recursos.imagen(k),k);
  assert.equal(recursos.imagen('lejaniaParque'),null,'la lejanía que falla usa su dibujo');
  assert.equal(recursos.imagen('cerrosParque'),null,'los cerros todavía cargan');
  assert.ok(avisos.some(m=>m.includes('lejaniaParque')));
  const lienzo=()=>${grabadora()},esc=escenas.parque;
  globalThis.componer=()=>{const g=lienzo(),e={home:false,i:estado.ruta,tema:esc.paleta,colores:esc.colores,rng:semillaAzar(esc.semilla),horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H},marcas={};
   for(const c of capasOrdenadas('parque'))if(!c.dinamica){const n=g.llamadas.length;pintarCapa(g,c,e,0);marcas[c.id]=g.llamadas.slice(n)}return marcas};
  // Dibujo de referencia sin ningún fondo cargado.
  const imagenReal=recursos.imagen;recursos.imagen=k=>k in ${JSON.stringify(FONDOS)}?null:imagenReal(k);
  globalThis.sinFondos=componer();recursos.imagen=imagenReal;
  globalThis.usa=(m,k)=>m.some(l=>l[0]==='drawImage'&&l[1]?.desde?.startsWith(fuente(k)));
  globalThis.igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const parcial=componer();
  assert.ok(usa(parcial.cielo,'cieloParque')&&usa(parcial.arboleda,'arboledaParque'));
  assert.ok(igual(parcial.lejania,sinFondos.lejania)&&igual(parcial.cerros,sinFondos.cerros),'lejanía y cerros provisionales');
  // El azar de las capas provisionales sigue igual: nubes, pradera, bosque y marco no se mueven.
  for(const id of Object.keys(sinFondos))if(!['cielo','arboleda'].includes(id))assert.ok(igual(parcial[id],sinFondos[id]),'la capa '+id+' cambió');
  globalThis.antes=redibujos;soltarCerros()`);
 await turnos();
 env.run(`assert.ok(recursos.imagen('cerrosParque'),'los cerros tardíos entran');assert.ok(redibujos>antes,'su llegada recompone el paisaje');
  const completa=componer();assert.ok(usa(completa.cerros,'cerrosParque'));assert.ok(igual(completa.lejania,sinFondos.lejania));
  for(const id of Object.keys(sinFondos))if(!['cielo','cerros','arboleda'].includes(id))assert.ok(igual(completa[id],sinFondos[id]),'la capa '+id+' cambió');
  // Cada archivo se pidió una sola vez, también después de girar, volver a prepararlo y abrir el mapa.
  reajustar();recursos.preparar('parque','robledal');recursos.preparar('parque');
  for(const k of ${JSON.stringify(Object.keys(FONDOS))})assert.equal(pedidos.filter(u=>u.startsWith(fuente(k))).length,1,k);
  document.createElement=()=>({width:0,height:0,getContext:()=>${grabadora()}});reiniciarMosaico('parque',{...esc,home:false,i:estado.ruta,tema:esc.paleta,colores:esc.colores,horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H,semilla:esc.semilla});
  sueloCompleto();assert.equal(pedidos.filter(esFondo).length,4);
  // Al salir del parque se liberan.
  recursos.preparar('robledal','turbera');for(const k of ${JSON.stringify(Object.keys(FONDOS))})assert.equal(recursos.imagen(k),null)`)
});
test('Las bandas del parque se apoyan en el horizonte, empalman en píxeles enteros y coinciden entre teselas',()=>{
 for(const [w,h] of [[320,568],[568,320],[390,844],[844,390],[393,873],[873,393],[1363,936]])mundo(w,h,{},{registro:FONDOS}).run(`
  globalThis.Path2D=class{};iniciar(R('parque'),true);
  const imgs={};for(const k of Object.keys(recursosArte))imgs[k]={k};
  recursos.imagen=k=>k in ${JSON.stringify(FONDOS)}?imgs[k]:null;
  const lienzo=()=>${grabadoraEscala()},esc=escenas.parque,p=id=>esc.capas.find(c=>c.id===id);
  const base={home:false,i:estado.ruta,tema:esc.paleta,colores:esc.colores,horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H,semilla:esc.semilla};
  // Profundidad: el cielo fijo, la lejanía y los cerros al 30 % y la arboleda al 60 %.
  assert.deepEqual(['cielo','lejania','cerros','arboleda'].map(id=>grupoDe(p(id))),[0,.3,.3,.6]);
  const tiras=(g,k)=>g.llamadas.filter(l=>l[0]==='drawImage'&&l[1]===imgs[k]);
  for(const d of [1,1.37,2]){
   for(const id of ['lejania','cerros','arboleda']){
    const c=p(id),r=recursosArte[c.src],g=lienzo();g.setTransform(d,0,0,d,0,0);colocarCapa(g,c,{...base,rng:semillaAzar(1)},0);
    const t=tiras(g,c.src),banda=t.filter(l=>l[5]===r.alto),alto=banda[0][9],k=alto/r.alto,ancho=banda[0][8];
    assert.ok(Math.abs(alto-Math.max(H*c.alto,S*c.altoMinS))<1e-9);
    assert.ok(Math.abs(banda[0][7]+c.lineaHorizonte*k-H*(esc.horizonte+c.dy))<1e-9,id+' horizonte');
    assert.ok(banda[0][7]>=0,id+' cabe debajo del borde superior');
    assert.ok(banda[0][6]<=0&&banda.at(-1)[6]+ancho>=W,id+' cubre el ancho');
    // Con recorteLados se recortan los lados vacíos o que se adelgazan: la copia mide el ancho que queda.
    const [bi,bd]=r.recorteLados||[0,0];
    assert.equal(banda[0][2],bi,id+' recorta el borde vacío izquierdo');assert.equal(banda[0][4],r.ancho-bi-bd,id+' recorta los dos bordes vacíos');
    assert.ok(Math.abs(ancho/alto-(r.ancho-bi-bd)/r.alto)<2/(d*alto),id+' conserva la proporción');
    for(const [n,l] of banda.entries()){
     assert.ok(Math.abs(l[6]*d-Math.round(l[6]*d))<1e-6,id+' empieza en un píxel entero');
     if(n)assert.ok(Math.abs(l[6]-banda[n-1][6]-ancho)<1e-9,id+' sin hueco ni encimado entre copias')
    }
    // Los cerros estiran su última fila hasta el borde inferior: no asoma el cielo entre la banda y el suelo.
    const ext=t.filter(l=>l[5]===1);
    if(c.extender){assert.equal(ext.length,banda.length);for(const l of ext){assert.equal(l[3],r.alto-1);assert.ok(Math.abs(l[7]+l[9]-H)<1e-9)}}
    else assert.equal(ext.length,0)
   }
  }
  // Teselas: cada una calcula las mismas copias que el grupo entero, también al volver y al girar.
  document.createElement=()=>{const g=lienzo();return {width:0,height:0,getContext:()=>g}};
  reiniciarMosaico('parque',base);
  const copias=(gr,i,j)=>{mosaico.reserva.length=0;gr.teselas.delete(i+','+j);const t=componerTesela(gr,i,j),g=t.lienzo.getContext();
   return ['lejaniaParque','cerrosParque','arboledaParque','cieloParque'].map(k=>tiras(g,k).map(l=>l.slice(5).map(v=>+v.toFixed(9))))};
  const fotos=[];
  for(const gr of mosaico.grupos){
   const ref=copias(gr,0,0);
   assert.ok(ref[3].length===0,'el cielo nunca va en una tesela');
   for(let i=1;i<gr.columnas;i+=Math.max(1,Math.floor(gr.columnas/5)))assert.deepEqual(copias(gr,i,0),ref,'tesela '+i);
   if(gr.f===.3){assert.ok(ref[0].length&&ref[1].length);for(const l of [...ref[0],...ref[1]])assert.ok(Math.abs(l[1]*gr.d-Math.round(l[1]*gr.d))<1e-6)}
   if(gr.f===.6)assert.ok(ref[2].length);
   if(gr.f===1)assert.ok(ref.every(x=>x.length===0),'el suelo no lleva fondos');
   fotos.push(JSON.stringify(ref))
  }
  const otra=${JSON.stringify([w,h].reverse())};
  canvas.clientWidth=otra[0];canvas.clientHeight=otra[1];reajustar();reiniciarMosaico('parque',{...base,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H});
  canvas.clientWidth=${w};canvas.clientHeight=${h};reajustar();reiniciarMosaico('parque',base);
  assert.deepEqual(mosaico.grupos.map(gr=>JSON.stringify(copias(gr,0,0))),fotos,'igual al volver a la misma orientación');
  // Con Reducir el movimiento las bandas no cambian: no tienen deriva.
  datos.reducir=true;assert.deepEqual(mosaico.grupos.map(gr=>JSON.stringify(copias(gr,0,0))),fotos);datos.reducir=false;
  // El cielo cubre la pantalla apoyado abajo y se compone una sola vez en el fondo fijo.
  const g=lienzo();colocarCapa(g,p('cielo'),{...base,rng:semillaAzar(1)},0);
  const [cl]=tiras(g,'cieloParque'),r=recursosArte.cieloParque;
  // drawImage(img,x,y,ancho,alto): cubre de lado a lado y de arriba abajo, con el borde inferior del archivo abajo.
  assert.ok(cl[2]<=1e-9&&cl[2]+cl[4]>=W-1e-9&&Math.abs(cl[3]+cl[5]-H)<1e-9&&cl[3]<=1e-9,'cubre con foco abajo');
  assert.ok(Math.abs(cl[2]+cl[4]/2-W/2)<1e-9&&Math.abs(cl[4]/cl[5]-r.ancho/r.alto)<1e-9)`)
});

test('La cordillera se apoya por su fila 226 en el horizonte del 24,5 % y sus copias no dejan ver el cielo entre ellas',()=>{
 for(const [w,h] of [[390,844],[844,390],[873,393]])mundo(w,h,{},{registro:{lejaniaParque:{...FONDOS.lejaniaParque,lineaHorizonte:226}}}).run(`
  const c=escenas.parque.capas.find(k=>k.id==='lejania'),img={},r=recursosArte.lejaniaParque;
  recursos.imagen=k=>k==='lejaniaParque'?img:null;
  const g=${grabadoraEscala()};g.setTransform(dpr,0,0,dpr,0,0);
  colocarCapa(g,c,{horizonte:escenas.parque.horizonte},0);
  const t=g.llamadas.filter(l=>l[0]==='drawImage'),k=Math.max(H*.25,S*90)/r.alto;
  assert.ok(t.length>=1&&t.every(l=>l[1]===img&&l[2]===0&&l[3]===0&&l[4]===r.ancho&&l[5]===r.alto),'archivo entero, sin recortes');
  for(const l of t)assert.ok(Math.abs(l[7]+r.lineaHorizonte*k-H*.245)<1e-6,'fila del horizonte');
  assert.ok(Math.abs(t[0][8]/t[0][9]-4)<2/(dpr*t[0][9]),'proporción 4 a 1');
  // Cada copia empieza en un píxel entero del lienzo y donde termina la anterior: el alfa de la unión no baja.
  t.forEach((l,n)=>{assert.ok(Math.abs(l[6]*dpr-Math.round(l[6]*dpr))<1e-6);if(n)assert.ok(Math.abs(l[6]-t[n-1][6]-t[n-1][8])<1e-9)});
  assert.ok(t[0][6]<=0&&t.at(-1)[6]+t.at(-1)[8]>=W);
  // Una sola copia y las hojas de fotogramas siguen usando su recorte.
  const u=${grabadoraEscala()};colocarCapa(u,{...c,repetir:false},{horizonte:.245},0);assert.equal(u.llamadas.filter(l=>l[0]==='drawImage').length,1);
  r.fotogramas={n:2,columnas:2,fps:1};const f=${grabadoraEscala()};colocarCapa(f,c,{horizonte:.245},0);
  assert.ok(f.llamadas.filter(l=>l[0]==='drawImage').every(l=>l[4]===r.ancho/2));delete r.fotogramas`)
});

/* Capítulo 4: La turbera y Detectives del barro. */
const CLAVES_TURBERA=['cieloTurbera','lejaniaTurbera','cerrosTurbera','arboledaTurbera','sueloTurbera','lagunaTurbera','charcaTurbera',
 'barroTurbera','cojinTurbera','puyaTurbera','helechoTurbera','chusqueaTurbera','arbustoTurbera'];
test('La turbera conserva su inicio, sus tres objetivos en orden y sus fichas, sin camino ni visitas',()=>{
 mundo(390,844).run(`(()=>{
  const r=rutas[R('turbera')];
  assert.equal(r.aventura,4);assert.deepEqual(r.inicio,[47,81]);assert.equal(r.microjuego,'barro');
  assert.deepEqual(r.pasos.map(p=>p[0]),['cojin','puya','poza']);
  for(const [id,x,y,ficha] of [['cojin',24,22,'musgo'],['puya',77,16,'puya'],['poza',79,84,'agua']]){
   const o=r.objetos.find(o=>o[0]===id);assert.deepEqual([o[2],o[3],o[5]],[x,y,ficha]);assert.ok(fichas[ficha])
  }
  // Sin visitas, senderos, caminos ni construcciones.
  assert.ok(!r.rasgos.includes('visitantes'));assert.deepEqual(r.objetos.find(o=>o[0]==='barro').slice(2,4),[33,66]);
  assert.ok(r.objetos.every(o=>!/^(tour_|visit|veh_|cabin|casa)/.test(o[1])),'ningún objeto de visitas o construcciones');
  const ids=escenas.turbera.capas.map(c=>c.id);
  assert.ok(!ids.includes('camino'),'sin camino provisional');assert.ok(!ids.includes('charca'),'la laguna ya no usa la charca clara');
  assert.ok(ids.includes('orillas')&&ids.includes('primerPlano'));
  assert.ok(!escenas.turbera.trazados&&!escenas.turbera.visitantes);
  // El camino de los demás capítulos sigue igual.
  assert.ok(escenas.despertar.capas.some(c=>c.id==='camino')&&!escenas.paramo.capas.some(c=>c.id==='camino'));
  // La decisión final es una situación imaginada en la libreta, con los mismos ids.
  assert.equal(r.final[0],'limpieza');assert.ok(/^Imaginá/.test(r.final[2]));assert.ok(!/visitante/i.test(r.final[1]));
  // Los tres objetivos se encuentran en orden.
  datos.mando='tocar';iniciar(R('turbera'));assert.deepEqual([estado.x,estado.y],[47,81]);
  for(let j=0;j<3;j++){visita(r.pasos[j][0]);assert.equal(estado.paso,j+1)}
 })()`)
});
test('Solo la charca de baño moja a la danta: la laguna oscura no, y el agua coincide con el dibujo al girar',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]])mundo(w,h).run(`(()=>{
  globalThis.Path2D=class{};iniciar(R('turbera'));
  // La laguna del noroeste no tiene nivel.
  for(const [x,y] of [[17,10],[14,12],[20,8],[12,6]]){estado.x=x;estado.y=y;assert.equal(nivelCharca(),0,'seca en '+x+','+y)}
  // El punto de llegada no se movió y queda bien adentro del agua.
  estado.x=79;estado.y=84;assert.equal(nivelCharca(),1);
  const o=objetos().find(o=>o.id==='poza'),a=aguaCharca(o);
  assert.equal(o.base[2],79);assert.equal(o.base[3],84);assert.equal(a.real,false);
  // El fondo dibuja la charca con el mismo encuadre: el contorno provisional en el centro y con los radios del agua.
  const g=${grabadora()},llamadas=[];const charcaReal=charca;charca=(gg,x,y,rx,ry)=>{llamadas.push([x,y,rx,ry]);charcaReal(gg,x,y,rx,ry)};
  const arteReal=arte;arte=()=>{};orillasTurbera(g,{colores:escenas.turbera.colores});charca=charcaReal;arte=arteReal;
  assert.equal(llamadas.length,1,'una sola charca clara en el fondo');
  const [cx,cy,rx,ry]=llamadas[0];
  assert.ok(Math.abs(cx-a.cx)<1e-6&&Math.abs(cy-a.cy)<1e-6&&Math.abs(rx-a.a)<1e-6&&Math.abs(ry-a.b)<1e-6,'el agua del nivel es la dibujada');
  // Afuera del agua dibujada la danta está seca.
  for(const [px,py] of [[a.cx-a.a*1.12,a.cy],[a.cx+a.a*1.12,a.cy],[a.cx,a.cy-a.b*1.15],[a.cx,a.cy+a.b*1.15]]){
   const u=(px-rect.x+cam.x)/mundoW()*100,v=(py-rect.y+cam.y)/mundoH()*100;
   if(u<0||u>100||v<0||v>100)continue;
   estado.x=u;estado.y=v;assert.equal(nivelCharca(),0,'fuera del agua dibujada en '+[px|0,py|0]+' con '+W+' × '+H)
  }
  // Se toca sobre el agua visible, y el barro sobre el suyo.
  assert.equal(encontrar(a.cx,a.cy)?.id,'poza');
  const b=espacioBarro();assert.equal(encontrar(b.cx,b.cy)?.id,'barro');
  // El objeto barro (33, 66) cae dentro de su zona, a donde camina la danta al tocarlo.
  const bx=X(33),by=Y(66);assert.ok(Math.abs(bx-b.cx)<b.w*.44&&Math.abs(by-b.cy)<b.h*.4,'barro en su zona '+W+' × '+H);
 })()`)
});
test('La danta se sacude una sola vez al salir del agua, aunque camine por la orilla',()=>{
 mundo(390,844).run(`(()=>{
  let agua=0;efecto=t=>{if(t==='agua')agua++};
  iniciar(R('turbera'));panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);avanzar(1/60);
  // Una orilla con nivel entre 0 y 0,2 y un punto seco al oeste.
  let orilla=null,seco=null;for(let x=79;x>30;x-=.25){estado.x=x;const n=nivelCharca();if(orilla===null&&n>0&&n<.2)orilla=x;if(n===0){seco=x;break}}
  assert.ok(orilla&&seco);
  estado.x=seco;avanzar(1/60);assert.equal(agua,1,'una sacudida al salir');
  const f=dantaFace,inicio=f.shakeStart;
  for(let i=0;i<10;i++){estado.x=i%2?orilla:seco;avanzar(1/60)}
  assert.equal(agua,1,'la orilla no repite la sacudida');assert.equal(f.shakeStart,inicio);
  // En la laguna no hay sacudida.
  sim(3);estado.x=17;estado.y=10;avanzar(1/60);estado.x=30;estado.y=30;avanzar(1/60);assert.equal(agua,1)
 })()`)
});
const fixturaBarro=`
 function alBarro(peques=true,rng){
  datos.peques=peques;datos.mando='tocar';if(rng)barro.azar=rng;
  iniciar(R('turbera'));for(let j=0;j<3;j++)visita(fase().pasos[j][0]);sim(3)
 }
 const incorrecta=()=>{const m=barro.micro();return m.opciones.find(k=>k!==m.huella)};
`;
test('Detectives del barro: Peques elige entre dos, el modo general entre tres, sin repetir huellas y con la respuesta en otro lugar',()=>{
 for(const peques of [true,false])for(let semilla=1;semilla<=40;semilla++)mundo(390,844).run(fixturaBarro+`(()=>{
  alBarro(${peques},semillaAzar(${semilla}));
  assert.equal(barro.modo,'aventura');assert.equal(estado.micro.fase,'huellas');assert.equal(preguntas,0);
  const vistas=[],lugares=[];
  while(!barro.completo()){
   const m=barro.micro();
   assert.equal(m.opciones.length,${peques}?2:3);assert.ok(m.opciones.includes(m.huella));
   assert.equal(new Set(m.opciones).size,m.opciones.length);
   vistas.push(m.huella);lugares.push(m.opciones.indexOf(m.huella));
   assert.equal(barro.elegir(m.huella),'bien');barro.siguiente()
  }
  assert.equal(vistas.length,3);assert.equal(new Set(vistas).size,3,'tres huellas distintas');
  for(let i=1;i<3;i++)assert.notEqual(lugares[i],lugares[i-1],'la respuesta cambia de lugar')
 })()`)
});
test('Un error da un rasgo para comparar y deja probar otra vez, sin cronómetro ni castigo',()=>{
 mundo(390,844).run(fixturaBarro+`(()=>{
  alBarro(false,semillaAzar(7));
  const antes=JSON.stringify([datos.album,datos.puntos,datos.insignias]),m=barro.micro(),mala=incorrecta();
  assert.equal(barro.elegir(mala),'pista');assert.equal(m.intentos,1);assert.deepEqual(barro.errores,[mala]);
  assert.equal(barro.elegir(mala),'pista','se puede volver a tocar sin castigo');assert.equal(m.intentos,2);
  assert.equal(JSON.stringify([datos.album,datos.puntos,datos.insignias]),antes,'un error no quita nada');
  assert.equal(barro.elegir('__proto__'),'');assert.equal(barro.elegir('quetzal'),'');
  // Pasado el tiempo, la ronda sigue igual: no hay cronómetro.
  panel.open=false;sim(30);panel.open=true;assert.equal(barro.micro().huella,m.huella);assert.equal(m.intentos,2);
  assert.equal(barro.elegir(m.huella),'bien');assert.equal(barro.elegir(m.huella),'','un acierto no se cuenta dos veces');
  const a=detectivesBarro.animales.find(a=>a.id===m.huella);
  for(const animal of detectivesBarro.animales){
   assert.ok(animal.rasgo.length<90&&animal.dato.length<180,'frases breves '+animal.id);
   assert.ok(['trasera','delantera'].includes(animal.pie));assert.ok(animal.presencia.length>=1&&animal.fuentesForma.length>=1);
   for(const f of [...animal.presencia,...animal.fuentesForma]){assert.ok(fuentesFauna[f]&&/^https:\\/\\//.test(fuentesFauna[f][1]),'fuente '+f);assert.ok(/^(leída|parcial|sin abrir)/.test(fuentesFauna[f][2]),'estado de lectura de '+f)}
  }
  assert.ok(a.dato.length>0)
 })()`)
});
test('La insignia Detective de fauna se otorga una sola vez y la decisión final llega después',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaBarro+`(()=>{
  alBarro(true,semillaAzar(3));
  for(let i=0;i<2;i++){barro.elegir(barro.micro().huella);barro.siguiente()}
  assert.deepEqual(datos.insignias,[]);assert.equal(barro.seguir(),false,'no se sigue sin las tres');
  barro.elegir(barro.micro().huella);
  assert.deepEqual(datos.insignias,['detectiveFauna']);assert.equal(insignias.detectiveFauna,'Detective de fauna');
  guardar()
 })()`);
 // Al recargar en el mensaje del acierto no se repite el premio.
 mundo(844,390,datos).run(fixturaBarro+`(()=>{
  iniciar(0,false,true);assert.equal(fase().id,'turbera');assert.equal(vistasBarro,1);
  assert.equal(barro.elegir(barro.micro().huella),'');assert.ok(barro.completo());
  barro.siguiente();assert.equal(barro.siguiente(),false);
  assert.equal(barro.seguir(),true);assert.equal(preguntas,1);assert.equal(estado.micro.fase,'hecho');
  assert.deepEqual(datos.insignias,['detectiveFauna']);
  completar();const album=datos.album.length;
  // Otra vez el capítulo, de principio a fin: ni la insignia ni la lámina se duplican.
  iniciar(R('turbera'));for(let j=0;j<3;j++)visita(fase().pasos[j][0]);sim(3);
  assert.equal(barro.modo,'aventura');assert.ok(resolverMicro());completar();
  assert.deepEqual(datos.insignias,['detectiveFauna']);assert.equal(datos.album.length,album);
  assert.equal(datos.hechas.filter(id=>id==='turbera').length,1)
 })()`)
});
test('Detectives del barro se guarda y se reanuda en la misma huella, y descarta datos ajenos',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaBarro+`(()=>{alBarro(false,semillaAzar(11));barro.elegir(incorrecta());guardar()})()`);
 const guardado=JSON.parse(datos['huellas.explora.2']).partida.micro;
 assert.equal(guardado.fase,'huellas');assert.equal(guardado.intentos,1);assert.equal(guardado.opciones.length,3);
 mundo(844,390,datos).run(`(()=>{
  assert.deepEqual(datos.partida.micro,${JSON.stringify(guardado)});
  iniciar(0,false,true);assert.equal(estado.paso,3);assert.equal(barro.modo,'aventura');
  assert.equal(barro.micro().huella,${JSON.stringify(guardado.huella)});assert.deepEqual(barro.micro().opciones,${JSON.stringify(guardado.opciones)})
 })()`);
 for(const [micro,esperado] of [
  [{fase:'huellas',resueltas:['danta','danta','__proto__',3],huella:'coyote',opciones:['coyote','danta'],intentos:-2,ultima:9},
   {fase:'huellas',resueltas:['danta'],huella:'coyote',opciones:['coyote','danta'],intentos:0,ultima:2,evitar:null}],
  [{fase:'huellas',resueltas:[],huella:'quetzal',opciones:['quetzal','danta']},{fase:'huellas',resueltas:[],huella:null,opciones:[],intentos:0,ultima:-1,evitar:null}],
  [{fase:'robles',intentos:1,hallados:[]},undefined],['no',undefined]]){
  mundo(390,844,{'huellas.explora.2':JSON.stringify({partida:{ruta:'turbera',paso:3,x:50,y:60,dir:1,micro}})})
   .run(`assert.equal(datos.partida.ruta,'turbera');assert.deepEqual(datos.partida.micro,${JSON.stringify(esperado)})`)
 }
});
test('En Vida libre el barro limpio abre el microjuego aparte, sin premios, y al salir vuelve la danta, su sentido y la cámara',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaBarro+`(()=>{
  datos.mando='tocar';iniciar(R('despertar'));visita('flor');guardar();
  const partida=JSON.stringify(datos.partida);
  iniciar(R('turbera'),true);barro.azar=semillaAzar(5);
  estado.x=55;estado.y=70;estado.dir=-1;const camara=[cam.x,cam.y];
  // En Aventura el barro solo da una pista; en Vida libre abre el microjuego.
  const o=objetos().find(o=>o.id==='barro');inspeccion(o);
  assert.equal(barro.modo,'libre');assert.ok(datos.barroLibre);assert.equal(datos.barroLibre.opciones.length,2);
  while(!barro.completo()){barro.elegir(barro.micro().huella);barro.siguiente()}
  assert.deepEqual(datos.insignias,[],'Vida libre no da insignias');
  barro.seguir();
  assert.equal(barro.modo,'');assert.deepEqual([estado.x,estado.y,estado.dir],[55,70,-1]);assert.deepEqual([cam.x,cam.y],camara);
  assert.equal(JSON.stringify(datos.partida),partida,'la partida de Aventura no cambia');
  assert.equal(datos.barroLibre.resueltas.length,0,'la vuelta siguiente empieza de cero');
  const ultima=datos.barroLibre.evitar;assert.ok(ultima);
  inspeccion(o);assert.notEqual(barro.micro().huella,ultima,'no empieza con la última huella');
  barro.cerrarLibre();guardar()
 })()`);
 // Al recargar, la ronda de Vida libre sigue donde quedó y la partida sigue en El despertar.
 mundo(844,390,datos).run(`(()=>{assert.ok(datos.barroLibre.huella);assert.equal(datos.partida.ruta,'despertar');
  datos.mando='tocar';iniciar(R('turbera'));const o=objetos().find(o=>o.id==='barro');
  let avisoTexto='';aviso=t=>{if(t)avisoTexto=t};inspeccion(o);assert.equal(barro.modo,'');assert.ok(/después de los tres hallazgos/.test(avisoTexto))})()`)
});
test('Las trece claves de la turbera son opcionales: src solo registradas, plantas del PR 4 solo en la turbera y el microjuego bajo demanda',()=>{
 // Con el registro que tenga la rama (vacío en la de código, el del PR 4 en la copia combinada): una capa tiene src
 // solo si su clave está registrada, y una clave sin registrar nunca se pide.
 mundo(390,844).run(`(()=>{
  const reg=k=>Object.hasOwn(recursosArte,k);
  for(const c of escenas.turbera.capas)if(c.src)assert.ok(reg(c.src),c.id);else assert.ok(!reg(c.id+'Turbera'),c.id);
  const pre=recursos.clavesDe('turbera');for(const k of ${JSON.stringify(CLAVES_TURBERA)})assert.equal(pre.has(k),reg(k),k);
 })()`);
 const registro={};
 for(const k of CLAVES_TURBERA)registro[k]={src:'arte/cap4-turbera/'+k+'.webp',ancho:512,alto:256,capitulos:[],anticipar:false};
 Object.assign(registro.lejaniaTurbera,{lineaHorizonte:156});Object.assign(registro.cieloTurbera,{foco:[.64,0]});
 Object.assign(registro.charcaTurbera,{ancla:[.53,.52],agua:[256,128,180,70]});
 for(const k of ['huellaDanta','animalCoyote','insigniaDetectiveFauna'])registro[k]={src:'arte/cap4-turbera/'+k+'.webp',ancho:256,alto:256,capitulos:[]};
 mundo(390,844,{},{registro}).run(`(()=>{
  const c=id=>escenas.turbera.capas.find(c=>c.id===id);
  assert.equal(c('cielo').src,'cieloTurbera');assert.deepEqual(c('cielo').foco,[.64,0]);
  assert.equal(c('lejania').src,'lejaniaTurbera');assert.equal(c('lejania').lineaHorizonte,156);
  assert.equal(c('cerros').src,'cerrosTurbera');assert.equal(c('arboleda').tipo,'banda');assert.equal(c('suelo').src,'sueloTurbera');
  // El parque y los demás capítulos no cambian.
  assert.ok(escenas.paramo.capas.every(c=>!c.src||/Paramo$/.test(c.src)));assert.ok(escenas.parque.capas.every(c=>!c.src||/Parque$/.test(c.src)));
  // Lo que se precarga y lo que espera al microjuego.
  const pre=recursos.clavesDe('turbera'),anticipo=recursos.clavesDe('turbera',true);
  for(const k of ${JSON.stringify(CLAVES_TURBERA)})assert.ok(pre.has(k)&&!anticipo.has(k),k);
  for(const k of ['huellaDanta','animalCoyote','insigniaDetectiveFauna'])assert.ok(!pre.has(k),'bajo demanda '+k);
  assert.deepEqual(escenas.turbera.bajoDemanda,['huellaDanta','animalDanta','huellaCoyote','animalCoyote','huellaConejo','animalConejo','huellaCabro','animalCabro','insigniaDetectiveFauna']);
  // Plantas: solo con el WebP listo y solo dentro de la turbera, con su alto de la nueva ilustración.
  const listas=new Set(['puyaTurbera','cojinTurbera','charcaTurbera']),imagenReal=recursos.imagen;recursos.imagen=k=>listas.has(k)?{}:null;
  iniciar(R('turbera'));const ob=id=>objetos().find(o=>o.id===id);
  assert.equal(ob('puya').imagen,'puyaTurbera');assert.equal(ob('puya').h,S*131);assert.equal(ob('cojin').h,S*46);
  assert.equal(ob('macolla').imagen,undefined,'sin el WebP sigue el provisional');assert.equal(ob('puya').k,'puya');
  iniciar(R('paramo'));assert.ok(objetos().every(o=>!o.imagen),'la puya del páramo no cambia');
  // Con el campo agua de charcaTurbera el agua sale de su entrada y la llegada sigue mojando.
  // En la copia combinada el registro real reemplaza al de la prueba: se fija aquí una entrada con el campo agua.
  recursosArte.charcaTurbera={...recursosArte.charcaTurbera,ancho:512,alto:256,ancla:[.53,.52],agua:[256,128,180,70]};
  iniciar(R('turbera'));estado.x=79;estado.y=84;const o=ob('poza'),a=aguaCharca(o),z=espacioCharca(o.x,o.y);
  assert.equal(a.real,true);assert.ok(Math.abs(a.a-180*z.w/512)<1e-9&&Math.abs(a.cx-(z.cx-.53*z.w+256*z.w/512))<1e-9);
  assert.equal(nivelCharca(),1);
  recursos.imagen=imagenReal
 })()`)
});
test('Detectives del barro pide sus imágenes al abrir y las suelta al cerrar o al salir, y sin arte se dibujan los esquemas',()=>{
 const registro={barroTurbera:{src:'arte/cap4-turbera/barro.webp',ancho:512,alto:512,capitulos:[]}};
 for(const id of ['danta','coyote','conejo','cabro'])for(const k of ['huella','animal'])registro[k+id[0].toUpperCase()+id.slice(1)]={src:'arte/cap4-turbera/'+k+'-'+id+'.webp',ancho:256,alto:256,capitulos:[]};
 mundo(390,844,{},{registro}).run(fixturaBarro+`(()=>{
  globalThis.Path2D=class{};
  alBarro(true,semillaAzar(2));
  const m=barro.micro(),pedidas=barro.pedidas;
  assert.ok(pedidas.includes('barroTurbera')&&pedidas.includes(claveHuella(m.huella)));
  for(const k of m.opciones){assert.ok(pedidas.includes(claveAnimal(k)));assert.ok(pedidas.includes(claveHuella(k)),'miniaturas de Peques')}
  for(const k of pedidas)assert.ok(recursos.retenida(k),k);
  barro.elegir(m.huella);assert.deepEqual(barro.pedidas,['barroTurbera',claveHuella(m.huella),claveAnimal(m.huella)]);
  barro.salir();assert.deepEqual(barro.pedidas,[]);for(const k of pedidas)assert.ok(!recursos.retenida(k),'suelta '+k);
  // Sin WebP: cada huella es su esquema en una capa propia, sin la huella genérica de caminata, con puntos para la pista.
  const usados=[];const arteReal=arte;arte=(g,k,...r)=>{usados.push(k);return arteReal(g,k,...r)};
  for(const a of detectivesBarro.animales){
   const g=${grabadora()},r=barro.dibujarHuella(g,a.id,100,100,80);
   assert.equal(r.real,false);assert.ok(r.puntos.length>=2,a.id);assert.ok(g.llamadas.some(l=>l[0]==='ellipse'||l[0]==='fill'));
   barro.dibujarAnimal(${grabadora()},a.id,50,90,70)
  }
  assert.ok(!usados.includes('huella'),'no usa la huella genérica');assert.deepEqual(usados.filter(k=>k!=='danto'),[]);
  arte=arteReal;
  // El rastro de la danta no cambia con el microjuego.
  assert.ok(Array.isArray(huellas));
 })()`)
});
test('Con Reducir el movimiento la niebla de la turbera no se desplaza y la danta no hace gestos',()=>{
 mundo(844,390).run(`(()=>{
  globalThis.Path2D=class{};datos.reducir=true;iniciar(R('turbera'));assert.equal(gestureMode,'off');
  const capa=escenas.turbera.capas.find(c=>c.id==='niebla');assert.ok(capa.dinamica);
  const dinamicas=escenas.turbera.capas.filter(c=>c.dinamica);assert.ok(dinamicas.length<=3);
  const grabar=t=>{const g=${grabadora()};tiempo=t;const e={home:false,i:estado.ruta,tema:escenas.turbera.paleta,horizonte:.245,y:H*.245,inicio:H*.245+.049*H};pintarCapa(g,capa,e,datos.reducir?0:tiempo);return JSON.stringify(g.llamadas)};
  assert.equal(grabar(0),grabar(7.3))
 })()`)
});

test('Los anillos del WebP siguen las pistas al cambiar el tamaño de la huella',()=>{
 mundo(390,844).run(`(()=>{
  const g=${grabadora()},img={},e={pistas:[[-.1,-.3,.08],[.1,-.3,.08]]};
  recursos.imagen=k=>k==='huellaCabro'?img:null;
  recursos.entrada=k=>k==='huellaCabro'?e:null;
  for(const L of [50,100]){
   recursos.dibujar=(ctx,k,h)=>{assert.equal(k,'huellaCabro');assert.equal(h,L);return true};
   const r=barro.dibujarHuella(g,'cabro',120,90,L);
   assert.equal(r.real,true);
   assert.deepEqual(r.puntos,[[120-.1*L,90-.3*L,.08*L],[120+.1*L,90-.3*L,.08*L]])
  }
  delete e.pistas;
  assert.deepEqual(barro.dibujarHuella(g,'cabro',120,90,100).puntos,[]);
  const cabro=detectivesBarro.animales.find(a=>a.id==='cabro'),conejo=detectivesBarro.animales.find(a=>a.id==='conejo');
  assert.equal(cabro.forma,'especie');assert.ok(cabro.fuentesForma.includes('mncrCabro'));assert.equal(conejo.forma,'genero')
 })()`)
});
test('Los animales de Peques se dibujan dentro del ancho que deja la miniatura',()=>{
 mundo(390,844).run(`(()=>{
  const g=${grabadora()};recursos.imagen=()=>({});recursos.proporcion=()=>1.5;
  let dibujos=0;
  recursos.dibujar=(ctx,k,alto)=>{dibujos++;assert.ok(alto*1.5<=62+1e-6);return true};
  for(const a of detectivesBarro.animales)assert.ok(barro.dibujarAnimal(g,a.id,32,60,70,62));
  assert.equal(dibujos,4)
 })()`)
});

test('El páramo deja la torre, la carretera y ambas bahías fuera de la zona de juego',()=>{
 for(const [w,h] of [[320,568],[360,740],[390,844],[568,320],[740,360],[844,390],[936,1363],[1363,936]]){
  mundo(w,h).run(`(()=>{
   iniciar(R('paramo'));espera=0;
   const esc=escenas.paramo,{bahias,u,a,y,familia}=viaParamo();
   assert.ok(!esc.capas.some(c=>c.id==='camino'));assert.equal(bahias.length,2);
   assert.deepEqual(esc.capas.filter(c=>c.dinamica).map(c=>c.id),['niebla','motas']);
   assert.ok(!objetos().some(o=>o.id==='torre'));
   assert.equal(visitantes.length,0);assert.deepEqual(familia.map(v=>v[0]),['tour_bino','tour_cam']);
   for(let i=0;i<=100;i++)assert.ok(y(W*i/100)+a+3*u<Y(0));
   for(const b of bahias)assert.ok(b.fondo<Y(0)&&b.orilla<b.fondo);
   for(const [,x,v,alto] of familia){
    assert.ok(bahias.some(b=>Math.abs(x-b.x)<b.medio-12*u&&v>b.orilla&&v<b.fondo));
    assert.ok(v>y(x)+a+3*u);assert.ok(v-alto>0)
   }
   ir(W*.592,H*.15,true);assert.equal(destino,null,'la torre no es un destino');
   ir(bahias[0].x,bahias[0].fondo,true);assert.equal(destino,null,'la familia se observa a distancia');
   const objetivos=rutas[R('paramo')].pasos.map(p=>p[0]);
   assert.deepEqual(objetivos,['pasado','altura','otra']);
   for(const id of objetivos){
    const o=objetos().find(o=>o.id===id);
    assert.equal(encontrar(o.cx,o.y-.465*o.h)?.id,id);
    ir(o.cx,o.y-.465*o.h,true);assert.equal(destino?.id,id)
   }
   iniciar(R('paramo'),true);libreId='otra';assert.equal(actual()[1],'Buscá la puya')
  })()`)
 }
});
test('El páramo pide las plantas al entrar y deja la columna de humo y la insignia bajo demanda',()=>{
 const registro={};
 for(const k of ['cieloParamo','lejaniaParamo','cerrosParamo','matorralParamo','sueloParamo','chusqueaParamo',
  'puyaParamo','hojasParamo','arbustoParamo','rocaParamo','pajonalParamo','humoParamo','insigniaVigilanteParamo',
  'torreTelecomunicaciones','accesoRestringido'])registro[k]={src:'arte/cap5-paramo/p.webp',ancho:136,alto:135,capitulos:[],anticipar:false};
 mundo(390,844,{},{registro}).run(`(()=>{
  const actual=recursos.clavesDe('paramo'),anticipo=recursos.clavesDe('paramo',true),esc=escenas.paramo;
  for(const k of ${JSON.stringify(Object.keys(registro))}){
   assert.equal(actual.has(k),!esc.bajoDemanda.includes(k),k);assert.ok(!anticipo.has(k),k);
   assert.ok(!recursos.clavesDe('turbera').has(k),k)
  }
  assert.deepEqual(esc.bajoDemanda,['humoParamo','insigniaVigilanteParamo']);
  const capas=esc.capas.filter(c=>c.src);
  assert.deepEqual(capas.map(c=>c.src),['cieloParamo','lejaniaParamo','cerrosParamo','sueloParamo','matorralParamo']);
  for(const c of capas)assert.ok(capasProvisionales[c.provisional]);
  iniciar(R('paramo'));const listas=new Set(['puyaParamo','hojasParamo']);
  recursos.imagen=k=>listas.has(k)?{}:null;
  const ob=id=>objetos().find(o=>o.id===id);
  assert.equal(ob('otra').imagen,'puyaParamo');assert.equal(ob('otra').k,'puya');
  assert.equal(ob('altura').imagen,undefined);assert.equal(ob('altura').k,'bambu');
  listas.add('chusqueaParamo');assert.equal(ob('altura').imagen,'chusqueaParamo');
  iniciar(R('turbera'));assert.ok(objetos().every(o=>!o.imagen?.endsWith('Paramo')))
 })()`)
});

/* Capítulo 5: Vigilantes del páramo. */
const fixturaVigia=`globalThis.Path2D=class{};`;
test('Vigilantes del páramo: tres momentos tras los hallazgos, dos opciones en Peques y tres en general, errores sin castigo',()=>{
 for(const peques of [true,false])for(const [w,h] of [[320,568],[844,390]])mundo(w,h).run(fixturaVigia+`(()=>{
  datos.peques=${peques};datos.mando='tocar';datos.puntos=7;
  const r=rutas[R('paramo')];assert.equal(r.microjuego,'vigilantes');assert.equal(r.aventura,5);assert.deepEqual(r.inicio,[46,87]);
  assert.ok(!r.provisional);assert.deepEqual(r.pasos.map(p=>p[0]),['pasado','altura','otra']);
  // La decisión final sigue siendo sobre el lugar de observación, con otra pregunta que el primer momento.
  assert.equal(r.final[0],'mirador');assert.ok(/bahía/.test(r.final[3]));assert.notEqual(r.final[2],vigilantesParamo.momentos[0].pregunta);
  iniciar(R('paramo'));vigilantes.azar=semillaAzar(11);
  for(const id of ['pasado','altura','otra'])visita(id);
  sim(3);assert.equal(estado.paso,3);assert.equal(preguntas,0,'el microjuego va antes de la decisión final');
  assert.equal(vigilantes.modo,'aventura');const m=estado.micro;assert.equal(m.fase,'momentos');
  let anterior=-1;
  for(let paso=0;paso<3;paso++){
   assert.equal(m.paso,paso);assert.equal(m.opciones.length,${peques}?2:3);
   const mo=vigilantesParamo.momentos[paso],ids=mo.opciones.map(o=>o[0]);
   assert.ok(m.opciones.includes(ids[0])&&m.opciones.every(k=>ids.includes(k)));
   const lugar=m.opciones.indexOf(vigilantes.correcta);assert.notEqual(lugar,anterior,'la respuesta cambia de lugar');anterior=lugar;
   // Un error: suma un intento, deja la pista y no quita puntos, láminas ni avance.
   const album=datos.album.length;
   assert.equal(vigilantes.elegir(m.opciones.find(k=>k!==vigilantes.correcta)),'pista');
   assert.equal(m.intentos,1);assert.equal(m.paso,paso);assert.equal(datos.puntos,7);assert.equal(datos.album.length,album);
   assert.equal(vigilantes.elegir('otra-cosa'),'');
   assert.equal(vigilantes.elegir(vigilantes.correcta),'bien');assert.ok(m.resuelto);
   assert.equal(vigilantes.elegir(vigilantes.correcta),'','un momento resuelto no se vuelve a elegir');
   assert.equal(datos.insignias.includes('vigilanteParamo'),paso===2,'la insignia llega al terminar el tercero');
   assert.ok(vigilantes.siguiente())
  }
  assert.ok(vigilantes.completo());assert.ok(vigilantes.seguir());assert.equal(estado.micro.fase,'hecho');assert.equal(preguntas,1);
  completar();assert.ok(datos.hechas.includes('paramo'));
  // Jugar otra vez el capítulo no repite la insignia.
  iniciar(R('paramo'));for(const id of ['pasado','altura','otra'])visita(id);sim(3);resolverMicro();
  assert.equal(datos.insignias.filter(k=>k==='vigilanteParamo').length,1)
 })()`)
});
test('Vigilantes del páramo: el avance se guarda en la partida, se reanuda y descarta datos desconocidos',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaVigia+`(()=>{
  datos.peques=false;iniciar(R('paramo'));for(const id of ['pasado','altura','otra'])visita(id);sim(3);
  vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente();vigilantes.elegir(estado.micro.opciones.find(k=>k!==vigilantes.correcta));guardar()
 })()`);
 const guardado=JSON.parse(datos['huellas.explora.2']).partida;
 assert.equal(guardado.ruta,'paramo');assert.equal(guardado.micro.paso,1);assert.equal(guardado.micro.intentos,1);
 mundo(844,390,datos).run(fixturaVigia+`(()=>{
  assert.equal(datos.partida.micro.paso,1);assert.equal(datos.partida.micro.opciones.length,3);
  iniciar(0,false,true);assert.equal(fase().id,'paramo');assert.equal(vigilantes.modo,'aventura');
  assert.equal(estado.micro.paso,1);assert.equal(estado.micro.intentos,1,'la pista sigue visible');
  assert.equal(vigilantes.elegir(vigilantes.correcta),'bien')
 })()`);
 for(const [micro,esperado] of [
  [{fase:'momentos',paso:2,resuelto:true,opciones:['jugar','avisar'],intentos:3,ultima:1},{fase:'momentos',paso:2,resuelto:true,opciones:['jugar','avisar'],intentos:3,ultima:1}],
  [{fase:'momentos',paso:1,opciones:['avisar','jugar']},{fase:'momentos',paso:1,resuelto:false,opciones:[],intentos:0,ultima:-1}],
  [{fase:'momentos',paso:9,opciones:[]},{fase:'momentos',paso:3,resuelto:false,opciones:[],intentos:0,ultima:-1}],
  [{fase:'otro',paso:0},undefined],['no',undefined]]){
  mundo(390,844,{'huellas.explora.2':JSON.stringify({partida:{ruta:'paramo',paso:3,x:50,y:60,dir:1,micro}})})
   .run(`assert.equal(datos.partida.ruta,'paramo');assert.deepEqual(datos.partida.micro,${JSON.stringify(esperado)})`)
 }
});
test('En Vida libre una bahía o la pausa abren Vigilantes aparte, sin premios, sin mover a la danta, y al salir vuelve todo',()=>{
 const datos={};
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h,datos).run(fixturaVigia+`(()=>{
  datos.mando='tocar';iniciar(R('despertar'));visita('flor');guardar();
  const partida=JSON.stringify(datos.partida),insignias=JSON.stringify(datos.insignias);
  iniciar(R('paramo'),true);espera=0;estado.x=40;estado.y=60;estado.dir=-1;const camara=[cam.x,cam.y];
  // La calzada lejos de las bahías solo da un aviso; la bahía es el punto seguro de observación.
  const {bahias,y,a}=viaParamo();
  ir(W*.56,y(W*.56),true);assert.equal(vigilantes.modo,'');assert.equal(destino,null);
  ir(bahias[1].x,bahias[1].fondo-4,true);assert.equal(vigilantes.modo,'libre');assert.equal(destino,null,'la danta no camina hacia la vía');
  assert.ok(datos.vigiaLibre);assert.equal(datos.vigiaLibre.opciones.length,datos.peques?2:3);
  while(!vigilantes.completo()){if(!vigilantes.micro().resuelto)vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente()}
  assert.equal(JSON.stringify(datos.insignias),insignias,'Vida libre no da insignias');
  vigilantes.seguir();
  assert.equal(vigilantes.modo,'');assert.deepEqual([estado.x,estado.y,estado.dir],[40,60,-1]);assert.deepEqual([cam.x,cam.y],camara);
  assert.equal(JSON.stringify(datos.partida),partida,'la partida de Aventura no cambia');
  assert.equal(datos.vigiaLibre.paso,0,'la vuelta siguiente empieza de cero');
  // Abrir y cerrar a mitad de camino conserva el avance de Vida libre.
  vigilantes.abrir('libre');vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente();vigilantes.cerrarLibre();
  assert.equal(datos.vigiaLibre.paso,1);vigilantes.abrir('libre');assert.equal(vigilantes.micro().paso,1);vigilantes.cerrarLibre();
  // En Aventura la bahía solo avisa que Visera espera a los tres hallazgos.
  iniciar(R('paramo'));let texto='';aviso=t=>{if(t)texto=t};
  ir(viaParamo().bahias[0].x,viaParamo().bahias[0].fondo-4,true);assert.equal(vigilantes.modo,'');assert.ok(/tres hallazgos/.test(texto));
  datos.vigiaLibre=null
 })()`)
});
test('Vigilantes del páramo: nadie entra al páramo en ningún dibujo y todo se dibuja sin WebP, quieto y en ambas orientaciones',()=>{
 for(const [w,h] of [[320,568],[844,390]])mundo(w,h).run(fixturaVigia+`(()=>{
  const lienzo=()=>${grabadora()};
  // El documento simulado no crea los lienzos de los dibujos provisionales: arte solo anota qué se dibuja y dónde.
  iniciar(R('paramo'));recursos.imagen=()=>null;arte=(g,k,x,y,h)=>g.drawImage(k,x,y,h);
  for(const mo of vigilantesParamo.momentos){
   for(const [id] of mo.opciones){
    for(const [cw,ch] of [[104,78],[92,66]]){
     const g=lienzo(),r=vigilantes.pintarOpcion(g,cw,ch,id);
     assert.ok(g.llamadas.length>10,id);
     if(r){
      for(const [k,,py] of r.personas)assert.ok(py<=r.fondoBahia,id+' '+k+' fuera del páramo');
      assert.ok(r.danta[1]>r.fondoBahia+ch*.2,'la danta lejos de la vía')
     }
    }
   }
  }
  // Las láminas de cada momento, con pista y resueltas.
  for(let paso=0;paso<3;paso++)for(const pista of [false,true])for(const resuelto of [false,true]){
   const g=lienzo(),r=vigilantes.pintarLamina(g,300,190,{paso,resuelto,opciones:['x','y'],intentos:pista?1:0},pista);
   assert.ok(g.llamadas.length>10);if(r)for(const [,,py] of r.personas)assert.ok(py<=r.fondoBahia)
  }
  // Nada se anima: los dibujos no dependen del tiempo ni de Reducir el movimiento.
  const pintar=()=>{const g=lienzo();vigilantes.pintarLamina(g,300,190,{paso:2,resuelto:false,opciones:['x','y'],intentos:1},true);return JSON.stringify(g.llamadas)};
  const a=pintar();tiempo+=7.3;datos.reducir=!datos.reducir;assert.equal(pintar(),a);
  // La insignia sin WebP también se dibuja.
  let pintada=false;const cv={style:{},getContext:()=>{pintada=true;return lienzo()}};vigilantes.pintarInsignia(cv,'vigilanteParamo',64);assert.ok(pintada)
 })()`)
});
test('Vigilantes del páramo pide el humo solo en el aviso, a la persona adulta en el aviso y el resumen, lo suelta al salir y deja la insignia para el álbum',()=>{
 const registro={humoParamo:{src:'arte/cap5-paramo/h.webp',ancho:166,alto:247,ancla:[.337,.959],capitulos:[],anticipar:false},
  insigniaVigilanteParamo:{src:'arte/cap5-paramo/v.webp',ancho:256,alto:256,ancla:[.5,.5],capitulos:[],anticipar:false}};
 mundo(390,844,{},{registro}).run(fixturaVigia+`(()=>{
  recursos.cargar=k=>Promise.resolve(null);
  iniciar(R('paramo'));for(const id of ['pasado','altura','otra'])visita(id);sim(3);
  assert.deepEqual(vigilantes.pedidas,[]);assert.ok(!recursos.retenida('humoParamo'));
  vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente();assert.deepEqual(vigilantes.pedidas,[]);
  vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente();
  assert.deepEqual(vigilantes.pedidas,['humoParamo','vecinaPoblado']);assert.ok(recursos.retenida('humoParamo'));
  assert.ok(!recursos.retenida('insigniaVigilanteParamo'));
  vigilantes.elegir(vigilantes.correcta);vigilantes.siguiente();
  assert.deepEqual(vigilantes.pedidas,['vecinaPoblado'],'el final ya no muestra el humo, solo a la persona adulta');assert.ok(!recursos.retenida('humoParamo'));
  vigilantes.seguir();assert.equal(vigilantes.modo,'');
  // Salir a mitad del aviso también suelta el humo.
  datos.vigiaLibre={fase:'momentos',paso:2,resuelto:false,opciones:[],intentos:0,ultima:-1};
  iniciar(R('paramo'),true);vigilantes.abrir('libre');assert.ok(recursos.retenida('humoParamo'));
  vigilantes.cerrarLibre();assert.ok(!recursos.retenida('humoParamo'));
  // Las demás escenas no piden ninguna clave del páramo.
  for(const id of ['parque','turbera','robledal','portada'])for(const k of ['humoParamo','insigniaVigilanteParamo'])assert.ok(!recursos.clavesDe(id).has(k),id+' '+k)
 })()`)
});

test('Lectura a 320 px: la pista del fotógrafo no hereda el retrato, Foto va bajo el visor y Detener queda bajo la tarea',()=>{
 // La regla de los retratos (proporción 320/452 y altura de línea cero) solo toca las figuras, no el párrafo de la pista.
 const css=readFileSync(join(dir,'estilo.css'),'utf8'),foto=readFileSync(join(dir,'fotografo.js'),'utf8');
 assert.match(css,/\nbutton\.guia,span\.guia\{display:block;aspect-ratio:320\/452/);
 assert.doesNotMatch(css,/\n\.guia\{/,'ninguna regla general .guia con proporción');
 const visor=foto.slice(foto.indexOf('function vistaVisor'));
 assert.ok(visor.indexOf("boton('Foto'")<visor.indexOf("nodo('p','pista guia'"),'Foto se crea antes que la pista, justo bajo el visor');
 // Detener se coloca 6 px bajo el borde inferior real de la tarea, aunque ocupe dos líneas.
 for(const [w,h,borde] of [[320,568,103.4],[844,390,57.5]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);$('meta').getBoundingClientRect=()=>({top:10,bottom:${borde}});
  assert.ok(paseoGuiado());assert.equal($('detener').hidden,false);assert.equal($('detener').style.top,'${borde+6}px');
 })()`)
});
test('La persona adulta del aviso del páramo es la vecina del poblado en sus tres apariciones, con la visita como respaldo',()=>{
 const v=readFileSync(join(dir,'vigilantes.js'),'utf8'),p=readFileSync(join(dir,'paisaje.js'),'utf8');
 assert.doesNotMatch(v,/tour_wave/);assert.equal((v.match(/'vecinaPoblado'/g)||[]).length,5,'lámina, opción, resumen y dos pedidos');
 assert.match(p,/vecinaPoblado:'tour_wave'/,'sin el WebP se dibuja la visita del atlas');
});

test('Con la medida fija, la Casa de Guardaparques queda bajo la Interamericana y su rótulo bajo la cabecera en todas las pantallas',()=>{
 for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[1024,768]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);estado.x=78;estado.y=30;centrarCamara();
  const c=objetos().find(o=>o.id==='casa'),t=terreno();
  assert.ok(c.y-c.h>Y(t.interamericana[1]),'la Casa no toca la vía en ${w} × ${h}');
  // El rótulo empieza a una quinta parte del alto del dibujo, bajo la antena.
  assert.ok(c.y-c.h*.8>=H*.17,'el rótulo queda bajo la cabecera en ${w} × ${h}');
  assert.ok(Y(estado.y)<=rect.y+rect.h+1e-6&&Y(estado.y)>c.y,'la danta sigue a la vista, frente a la Casa');
 })()`)
});

/* Capítulo 6: La carretera y ¡Ahora conducís vos! */
test('¡Ahora conducís vos!: tres decisiones tras los hallazgos, la de la velocidad cierra el capítulo sin repetirse',()=>{
 for(const peques of [true,false])for(const [w,h] of [[320,568],[568,320],[844,390]])mundo(w,h).run(fixturaVigia+`(()=>{
  datos.peques=${peques};datos.mando='tocar';datos.puntos=4;
  const r=rutas[R('carretera')];assert.equal(r.microjuego,'conducir');assert.equal(r.aventura,6);assert.deepEqual(r.inicio,[52,90]);
  assert.ok(!r.provisional);assert.equal(r.luz,'tarde');assert.deepEqual(r.pasos.map(p=>p[0]),['espera','canas','fruta']);
  assert.equal(r.final[0],'camino');
  // La segunda decisión es la de la velocidad, con la misma respuesta correcta que la pregunta final.
  const mo=conducirCarretera.momentos;assert.deepEqual(mo.map(m=>m.id),['senal','velocidad','merienda']);
  assert.ok(/velocidad/.test(mo[1].opciones[0][1])&&/velocidad/i.test(r.final[3]));assert.notEqual(mo[1].pregunta,r.final[2]);
  assert.ok(!mo[0].opciones.some(([,t])=>/cruz/i.test(t)),'la señal no indica un lugar para cruzar');
  iniciar(R('carretera'));conducir.azar=semillaAzar(3);
  for(const id of ['espera','canas','fruta'])visita(id);
  sim(3);assert.equal(estado.paso,3);assert.equal(conducir.modo,'aventura');assert.equal(preguntas,0);
  const m=estado.micro;let anterior=-1;
  for(let paso=0;paso<3;paso++){
   assert.equal(m.paso,paso);assert.equal(m.opciones.length,${peques}?2:3);
   const orden=[...m.opciones],lugar=m.opciones.indexOf(conducir.correcta);assert.notEqual(lugar,anterior);anterior=lugar;
   assert.equal(conducir.elegir(m.opciones.find(k=>k!==conducir.correcta)),'pista');
   assert.deepEqual(m.opciones,orden,'las opciones no se mueven mientras se responde');
   assert.equal(datos.puntos,4);assert.equal(m.paso,paso);
   assert.equal(conducir.elegir(conducir.correcta),'bien');assert.equal(conducir.elegir(conducir.correcta),'','sin doble toque');
   assert.equal(datos.insignias.includes('protectorCaminos'),paso===2);
   assert.ok(conducir.siguiente());assert.equal(m.resuelto,false)
  }
  assert.ok(conducir.completo());const hechas=datos.hechas.length;
  assert.ok(conducir.seguir());assert.equal(preguntas,0,'no hay otra pregunta final');
  assert.ok(datos.hechas.includes('carretera'));assert.equal(datos.hechas.length,hechas+1);assert.ok(datos.album.includes('camino'));
  // Sigue el poblado.
  assert.equal(datos.partida.ruta,'poblado');
  // Repetir el capítulo no da otra insignia; una partida que se reanuda ya terminada cierra sin abrir la actividad.
  iniciar(R('carretera'));for(const id of ['espera','canas','fruta'])visita(id);sim(3);resolverMicro();
  assert.equal(datos.insignias.filter(k=>k==='protectorCaminos').length,1);assert.equal(preguntas,0)
 })()`)
});
test('¡Ahora conducís vos!: guardado, reanudación y limpieza de datos; la danta sigue al sur del asfalto al reanudar y al girar',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaVigia+`(()=>{
  datos.peques=false;iniciar(R('carretera'));for(const id of ['espera','canas','fruta'])visita(id);sim(3);
  conducir.elegir(conducir.correcta);conducir.siguiente();conducir.elegir(estado.micro.opciones.find(k=>k!==conducir.correcta));guardar()
 })()`);
 mundo(844,390,datos).run(fixturaVigia+`(()=>{
  assert.equal(datos.partida.micro.paso,1);iniciar(0,false,true);assert.equal(fase().id,'carretera');assert.equal(conducir.modo,'aventura');
  assert.equal(estado.micro.intentos,1);assert.equal(conducir.elegir(conducir.correcta),'bien')
 })()`);
 for(const [micro,esperado] of [
  [{fase:'momentos',paso:2,resuelto:true,opciones:['orilla','mochila'],intentos:2,ultima:1},{fase:'momentos',paso:2,resuelto:true,opciones:['orilla','mochila'],intentos:2,ultima:1}],
  [{fase:'momentos',paso:0,opciones:['curva','parqueo']},{fase:'momentos',paso:0,resuelto:false,opciones:[],intentos:0,ultima:-1}],
  [{fase:'huellas',paso:0},undefined]]){
  mundo(390,844,{'huellas.explora.2':JSON.stringify({partida:{ruta:'carretera',paso:3,x:50,y:70,dir:1,micro}})})
   .run(`assert.deepEqual(datos.partida.micro,${JSON.stringify(esperado)})`)
 }
 // Una partida antigua con la danta sobre el asfalto vuelve al sur, y ni la palanca ni el giro la llevan a la vía.
 for(const [w,h] of [[320,568],[844,390]])mundo(w,h,{'huellas.explora.2':JSON.stringify({partida:{ruta:'carretera',paso:1,x:40,y:30,dir:1}})}).run(`(()=>{
  assert.ok(datos.partida.y>=62);elegirMando('derecha');iniciar(0,false,true);assert.ok(estado.y>=62);
  apuntar('pointerdown',0,-200);for(let i=0;i<240;i++){avanzar(1/60);assert.ok(estado.y>=62)}apuntar('pointerup');
  reajustar();centrarCamara();assert.ok(estado.y>=62);for(let i=0;i<60;i++)avanzar(1/60);assert.ok(estado.y>=62)
 })()`)
});
test('En Vida libre el refugio o la pausa abren ¡Ahora conducís vos! aparte, sin premios, y al salir vuelven la danta, la cámara y los controles',()=>{
 const datos={};
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h,datos).run(fixturaVigia+`(()=>{
  datos.mando='tocar';iniciar(R('despertar'));visita('flor');guardar();
  const partida=JSON.stringify(datos.partida),insignias=JSON.stringify(datos.insignias);
  iniciar(R('carretera'),true);espera=0;estado.x=40;estado.y=80;estado.dir=-1;const camara=[cam.x,cam.y];
  // La otra danta se observa desde este lado: tocarla no mueve a la protagonista.
  const par=objetos().find(o=>o.id==='par');ir(par.cx,par.y-par.h*.49,true);assert.equal(destino,null);assert.equal(estado.y,80);cerrar();
  // El roble del refugio, al sur del asfalto, abre la actividad con los binoculares.
  const roble=objetos().find(o=>o.id==='espera');assert.ok(roble.base[3]>=62);
  teclas.add('ArrowUp');inspeccion(roble);assert.equal(conducir.modo,'libre');assert.ok(datos.conducirLibre);
  while(!conducir.completo()){if(!conducir.micro().resuelto)conducir.elegir(conducir.correcta);conducir.siguiente()}
  assert.equal(JSON.stringify(datos.insignias),insignias,'Vida libre no da insignias');
  conducir.seguir();
  assert.equal(conducir.modo,'');assert.deepEqual([estado.x,estado.y,estado.dir],[40,80,-1]);assert.deepEqual([cam.x,cam.y],camara);
  assert.equal(teclas.size,0);assert.equal(destino,null);assert.equal(mando.dedo,null);
  assert.equal(JSON.stringify(datos.partida),partida,'la partida de Aventura no cambia');assert.equal(datos.conducirLibre.paso,0);
  // A mitad de camino se conserva el avance de Vida libre.
  conducir.abrir('libre');conducir.elegir(conducir.correcta);conducir.siguiente();conducir.cerrarLibre();
  assert.equal(datos.conducirLibre.paso,1);conducir.abrir('libre');assert.equal(conducir.micro().paso,1);conducir.cerrarLibre();
  // Llegar caminando al roble también la abre, sin dejar la orilla del bosque.
  ir(roble.cx,roble.y-roble.h*.4,true);sim(6);assert.ok(estado.y>=62);assert.equal(conducir.modo,'libre');conducir.cerrarLibre();
  datos.conducirLibre=null
 })()`)
});
test('¡Ahora conducís vos!: dibujos sin WebP en ambas orientaciones, carro en su carril, danta fuera de la vía y quietos con Reducir el movimiento',()=>{
 for(const [w,h] of [[320,568],[844,390]])mundo(w,h).run(fixturaVigia+`(()=>{
  const lienzo=()=>${grabadora()};
  iniciar(R('carretera'));recursos.imagen=()=>null;arte=(g,k,x,y,h)=>g.drawImage(k,x,y,h);
  for(const mo of conducirCarretera.momentos)for(const [id] of mo.opciones)for(const [cw,ch] of [[104,78],[92,66]]){
   const g=lienzo();conducir.pintarOpcion(g,cw,ch,id);assert.ok(g.llamadas.length>8,id);
   // La danta nunca come residuos ni comida: ninguna opción la dibuja junto a la envoltura.
   if(['mochila','orilla','ventana'].includes(id))assert.ok(!g.llamadas.some(l=>l[0]==='drawImage'&&l[1]==='danto'),id)
  }
  for(let paso=0;paso<3;paso++)for(const pista of [false,true])for(const resuelto of [false,true]){
   const g=lienzo(),r=conducir.pintarLamina(g,300,190,{paso,resuelto,opciones:['x','y'],intentos:pista?1:0},pista);
   assert.ok(g.llamadas.length>10);
   if(r?.carro){const [,yc]=r.carro,[y0,y1]=r.via;assert.ok(yc>(y0+y1)/2&&yc<=y1,'carro en el carril de su sentido');assert.ok(r.danta[1]>y1+20,'danta en el bosque')}
  }
  // El carro avanza al acertar la velocidad, salvo con Reducir el movimiento, que deja la lámina quieta.
  const x=a=>{const g=lienzo();return conducir.pintarLamina(g,300,190,{paso:1,resuelto:true,opciones:['x','y'],intentos:0},false,a).carro[0]};
  assert.ok(x(0)<x(1));assert.equal(x(undefined),x(undefined));
  let pintada=false;const cv={style:{},getContext:()=>{pintada=true;return lienzo()}};conducir.pintarInsignia(cv,'protectorCaminos',64);assert.ok(pintada)
 })()`)
});
test('La carretera dibuja los carros antes que los objetos y pide la mochila solo en la merienda y el final',()=>{
 const registro={mochilaCarretera:{src:'arte/cap6-carretera/m.webp',ancho:220,alto:226,ancla:[.5,.958],capitulos:[],anticipar:false},
  insigniaProtectorCaminos:{src:'arte/cap6-carretera/p.webp',ancho:256,alto:256,ancla:[.5,.5],capitulos:[],anticipar:false}};
 mundo(390,844,{},{registro}).run(fixturaVigia+`(()=>{
  recursos.cargar=k=>Promise.resolve(null);
  iniciar(R('carretera'));
  // Orden de dibujo: los dos carros van debajo del roble, de las plantas y de las dos dantas.
  // El contexto simulado del documento no dibuja: se completa con métodos vacíos solo para recorrer partida().
  for(const k of ['save','restore','beginPath','ellipse','fill','stroke','fillRect','strokeRect','moveTo','lineTo','arc','rect','clip','translate',
   'scale','rotate','drawImage','setLineDash','quadraticCurveTo','bezierCurveTo','closePath','transform','fillText'])ctx[k]??=()=>{};
  ctx.createRadialGradient??=ctx.createLinearGradient??=()=>({addColorStop(){}});ctx.createLinearGradient??=()=>({addColorStop(){}});
  const orden=[];const arteReal=arte;arte=(g,k,...a)=>{if(g===ctx)orden.push(k)};
  const dantaReal=danta;danta=()=>orden.push('protagonista');
  for(const t of [0,3,7.5]){orden.length=0;tiempo=t;partida();
   const carros=orden.map((k,i)=>/^veh_/.test(k)?i:-1).filter(i=>i>=0),resto=orden.map((k,i)=>/^veh_/.test(k)?-1:i).filter(i=>i>=0);
   assert.ok(carros.length>=1&&Math.max(...carros)<Math.min(...resto),'carros antes que los objetos')}
  arte=arteReal;danta=dantaReal;
  for(const id of ['espera','canas','fruta'])visita(id);sim(3);
  assert.deepEqual(conducir.pedidas,[]);conducir.elegir(conducir.correcta);conducir.siguiente();
  assert.deepEqual(conducir.pedidas,[]);conducir.elegir(conducir.correcta);conducir.siguiente();
  assert.deepEqual(conducir.pedidas,['mochilaCarretera']);assert.ok(recursos.retenida('mochilaCarretera'));
  assert.ok(!recursos.retenida('insigniaProtectorCaminos'));
  conducir.elegir(conducir.correcta);conducir.siguiente();assert.deepEqual(conducir.pedidas,['mochilaCarretera'],'el final muestra la mochila');
  conducir.seguir();assert.ok(!recursos.retenida('mochilaCarretera'));
  datos.conducirLibre={fase:'momentos',paso:2,resuelto:false,opciones:[],intentos:0,ultima:-1};
  iniciar(R('carretera'),true);conducir.abrir('libre');assert.ok(recursos.retenida('mochilaCarretera'));conducir.cerrarLibre();
  assert.ok(!recursos.retenida('mochilaCarretera'));
  for(const id of ['parque','turbera','paramo','robledal','portada'])for(const k of Object.keys(${JSON.stringify(registro)}))assert.ok(!recursos.clavesDe(id).has(k),id+' '+k)
 })()`)
});

test('En El poblado se distinguen los tres hallazgos con ambas palancas y por toque en las dos orientaciones',()=>{
 for(const [w,h] of [[320,568],[568,320],[390,844],[844,390],[768,1024],[1024,768]]){
  const {run}=mundo(w,h);
  run(`
   iniciar(R('poblado'));
   assert.deepEqual(fase().pasos.map(p=>p[0]),['jardin','cerco','roble']);
   assert.deepEqual(fase().inicio,[48,88]);
   for(const lado of ['izquierda','derecha','tocar']){
    elegirMando(lado);
    for(const [id] of fase().pasos){
     const o=objetos().find(p=>p.id===id),x=o.cx??o.x,y=o.cy??o.y-o.h*.465;
     assert.ok(x>0&&x<W&&y>0&&y<H,id);
     assert.equal(encontrar(x,y)?.id,id);
     if(lado!=='tocar')assert.ok(y<H-110||(lado==='derecha'?x<W-110:x>110),id+' '+lado+' '+W+'×'+H)
    }
   }
   for(const id of ['jardin','cerco','roble']){assert.equal(actual()[0],id);visita(id)}
   assert.equal(estado.paso,3)
  `)
 }
});

/* Capítulo 7: El poblado y Una comunidad amiga de las dantas. */
test('Una comunidad amiga de las dantas: tres situaciones tras el roble, la foto cierra la aventura sin repetir la pregunta',()=>{
 for(const peques of [true,false])for(const [w,h] of [[320,568],[568,320],[844,390]])mundo(w,h).run(fixturaVigia+`(()=>{
  datos.peques=${peques};datos.mando='tocar';datos.puntos=3;
  const r=rutas[R('poblado')];assert.equal(r.microjuego,'comunidad');assert.equal(r.aventura,7);assert.equal(r.luz,'ocaso');
  assert.deepEqual(r.inicio,[48,88]);assert.ok(!r.provisional);assert.deepEqual(r.pasos.map(p=>p[0]),['jardin','cerco','roble']);
  assert.ok(/volvió al bosque/.test(r.final[6]));
  const mo=comunidadPoblado.momentos;assert.deepEqual(mo.map(m=>m.id),['casa','soda','foto']);assert.notEqual(mo[2].pregunta,r.final[2]);
  // Los seis capítulos anteriores ya terminados: El poblado cierra los siete.
  datos.hechas=aventura.filter(x=>x.id!=='poblado').map(x=>x.id);
  iniciar(R('poblado'));comunidad.azar=semillaAzar(9);
  for(const id of ['jardin','cerco','roble'])visita(id);
  sim(3);assert.equal(estado.paso,3);assert.equal(comunidad.modo,'aventura');assert.equal(preguntas,0);
  const m=estado.micro;let anterior=-1;
  for(let paso=0;paso<3;paso++){
   assert.equal(m.paso,paso);assert.equal(m.opciones.length,${peques}?2:3);
   const orden=[...m.opciones],lugar=m.opciones.indexOf(comunidad.correcta);assert.notEqual(lugar,anterior);anterior=lugar;
   const mal=m.opciones.find(k=>k!==comunidad.correcta);
   assert.equal(comunidad.elegir(mal),'pista');assert.equal(m.eleccion,mal);assert.deepEqual(m.opciones,orden);
   assert.equal(datos.puntos,3);assert.equal(m.paso,paso);
   assert.equal(comunidad.elegir(comunidad.correcta),'bien');assert.equal(comunidad.elegir(comunidad.correcta),'','un único acierto');
   assert.equal(datos.insignias.includes('amigoDantas'),paso===2);
   assert.ok(comunidad.siguiente());assert.equal(m.eleccion,null)
  }
  assert.deepEqual(m.trato,{vecina:'espacio',visita:'foto'},'la última conducta de cada persona');
  assert.ok(comunidad.seguir());assert.equal(preguntas,0,'no hay otra pregunta final');
  assert.equal(datos.hechas.length,7);assert.equal(datos.partida,null,'terminan los siete capítulos');
  // Volver a jugar no da otra insignia y la ruta extra sigue disponible.
  iniciar(R('poblado'));for(const id of ['jardin','cerco','roble'])visita(id);sim(3);resolverMicro();
  assert.equal(datos.insignias.filter(k=>k==='amigoDantas').length,1);assert.ok(rutas.some(x=>x.id==='jardinera'&&!x.aventura))
 })()`)
});
test('La despedida sigue la última conducta de la vecina y de la visita, cambia si cambian y el beso sale de la trompa',()=>{
 for(const [w,h] of [[320,568],[844,390]])mundo(w,h).run(fixturaVigia+`(()=>{
  const lienzo=()=>${grabadora()};
  iniciar(R('poblado'));recursos.imagen=()=>null;arte=(g,k,x,y,h)=>g.drawImage(k,x,y,h);
  for(const id of ['jardin','cerco','roble'])visita(id);sim(3);
  const m=estado.micro,lam=()=>comunidad.pintarLamina(lienzo(),300,190,m,false);
  // La vecina: con las mascotas afuera la danta sigue con indiferencia; cuando cambia, llega el beso.
  for(const id of ['huerto','bosque'])if(m.opciones.includes(id)){comunidad.elegir(id);assert.equal(m.trato.vecina,comunidadPoblado.momentos[0].conductas[id]);assert.equal(lam().beso??false,false)}
  comunidad.elegir('adentro');assert.equal(m.trato.vecina,'espacio');assert.ok(m.resuelto);
  comunidad.siguiente();
  // La visita: el ejemplo del pan se ve antes de elegir, con la danta indiferente y sin tomarlo.
  let r=lam();assert.equal(r.beso,false);
  for(const id of ['ofrecer','suelo'])if(m.opciones.includes(id)){comunidad.elegir(id);assert.equal(m.trato.visita,'comida');assert.equal(lam().beso,false)}
  comunidad.elegir('mochila');assert.equal(m.trato.visita,'espacio');comunidad.siguiente();
  // Si la visita la sigue o se pone delante, la despedida es indiferente aunque antes guardara la merienda.
  for(const id of ['seguir','delante'])if(m.opciones.includes(id)){comunidad.elegir(id);assert.notEqual(m.trato.visita,'espacio');assert.equal(lam().beso,false)}
  comunidad.elegir('lejos');assert.equal(m.trato.visita,'foto');r=lam();assert.equal(r.beso,true);
  // El corazón nace en la trompa, mirando a la persona, y se desvanece antes de alcanzarla, en los dos sentidos.
  for(const [x,px] of [[200,40],[100,260]]){
   const g=lienzo(),d0=comunidad.despedida(g,300,190,x,180,px,120,'foto',0),dir=px<x?-1:1;
   assert.equal(d0.dir,dir);assert.ok(dir<0?d0.trompa[0]<x:d0.trompa[0]>x);
   assert.ok(Math.hypot(d0.corazon[0]-d0.trompa[0],d0.corazon[1]-d0.trompa[1])<1e-9,'sale de la trompa');
   const lejos=a=>{const c=comunidad.despedida(lienzo(),300,190,x,180,px,120,'foto',a).corazon;return c&&Math.hypot(c[0]-px,c[1]-(120-190*.25))};
   assert.ok(lejos(.5)<lejos(0));const fin=comunidad.despedida(lienzo(),300,190,x,180,px,120,'foto',1);assert.equal(fin.corazon,null,'se desvaneció');
   // Con una conducta poco amable mira hacia el bosque, lejos de la persona, sin corazón.
   const no=comunidad.despedida(lienzo(),300,190,x,180,px,120,'comida');assert.equal(no.dir,-dir);assert.equal(no.corazon,null)
  }
  // Las dos composiciones fijas son distintas y llevan un texto breve.
  const fija=c=>{const g=lienzo();comunidad.despedida(g,300,190,200,180,40,120,c);return g.llamadas.filter(l=>l[0]==='fillText').map(l=>l[1])};
  assert.deepEqual(fija('foto'),['Un beso desde lejos']);assert.deepEqual(fija('sigue'),['Sigue su camino'])
 })()`)
});
test('El beso se anima una sola vez por persona y se guarda; reabrir, girar o reanudar muestran la composición fija',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaVigia+`(()=>{
  iniciar(R('poblado'));for(const id of ['jardin','cerco','roble'])visita(id);sim(3);
  const m=estado.micro;comunidad.elegir('adentro');
  assert.ok(comunidad.animarAcierto(m,.02)>0);assert.equal(m.despedidas.vecina,true);
  assert.ok(comunidad.animarAcierto(m,1.5)>0);assert.equal(comunidad.animarAcierto(m,3.4),null,'termina');
  assert.equal(comunidad.animarAcierto(m,.02),null,'no se repite al volver a abrir');guardar()
 })()`);
 mundo(844,390,datos).run(fixturaVigia+`(()=>{
  assert.deepEqual(datos.partida.micro.despedidas,{vecina:true});assert.equal(datos.partida.micro.trato.vecina,'espacio');
  iniciar(0,false,true);assert.equal(comunidad.modo,'aventura');assert.equal(comunidad.animarAcierto(estado.micro,.02),null);
  comunidad.siguiente();comunidad.elegir('mochila');assert.equal(comunidad.animarAcierto(estado.micro,.02),null,'la soda no anima');
  comunidad.siguiente();comunidad.elegir('lejos');assert.ok(comunidad.animarAcierto(estado.micro,.02)>0);assert.equal(estado.micro.despedidas.visita,true)
 })()`);
 for(const [micro,esperado] of [
  [{fase:'momentos',paso:1,opciones:['mochila','ofrecer'],trato:{vecina:'espacio',visita:'raro',otro:'foto'},despedidas:{vecina:true,visita:'si'}},
   {fase:'momentos',paso:1,resuelto:false,opciones:['mochila','ofrecer'],intentos:0,ultima:-1,trato:{vecina:'espacio'},despedidas:{vecina:true}}],
  [{fase:'momentos',paso:2,resuelto:false,opciones:['seguir','lejos'],eleccion:'seguir',trato:{visita:'sigue'}},
   {fase:'momentos',paso:2,resuelto:false,opciones:['seguir','lejos'],intentos:0,ultima:-1,eleccion:'seguir',trato:{visita:'sigue'},despedidas:{}}],
  [{fase:'x'},undefined]]){
  mundo(390,844,{'huellas.explora.2':JSON.stringify({partida:{ruta:'poblado',paso:3,x:50,y:70,dir:1,micro}})})
   .run(`assert.deepEqual(datos.partida.micro,${JSON.stringify(esperado)})`)
 }
 // Una partida antigua sin avance de la libreta abre la primera situación.
 mundo(390,844,{'huellas.explora.1':JSON.stringify({hechas:[0,1,2],partida:{ruta:5,paso:3,x:50,y:70,dir:1}})}).run(fixturaVigia+`(()=>{
  assert.equal(datos.partida.ruta,'paramo');iniciar(R('poblado'));for(const id of ['jardin','cerco','roble'])visita(id);sim(3);assert.equal(estado.micro.paso,0)})()`)
});
test('En El poblado nadie se acerca a las personas, la casa ni las mascotas, y en Vida libre la libreta se abre aparte',()=>{
 const datos={};
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h,datos).run(fixturaVigia+`(()=>{
  datos.mando='tocar';iniciar(R('poblado'));espera=0;
  let texto='';aviso=t=>{if(t)texto=t};
  for(const id of ['vecina','turista','casa','casa2']){
   const o=objetos().find(o=>o.id===id),x=o.cx??o.x,y=o.cy??o.y-o.h*.45;
   if(encontrar(x,y)?.id!==id)continue;
   const antes=[estado.x,estado.y];ir(x,y,true);assert.equal(destino,null,id);sim(2);assert.deepEqual([estado.x,estado.y],antes);assert.ok(texto.length>0)
  }
  assert.equal(estado.paso,0,'tocar personas no avanza ni premia');
  iniciar(R('despertar'));visita('flor');guardar();const partida=JSON.stringify(datos.partida),insignias=JSON.stringify(datos.insignias);
  iniciar(R('poblado'),true);espera=0;estado.x=40;estado.y=80;estado.dir=-1;tiempoLibre=33;const camara=[cam.x,cam.y];
  const roble=objetos().find(o=>o.id==='roble');teclas.add('ArrowLeft');inspeccion(roble);assert.equal(comunidad.modo,'libre');
  while(!comunidad.completo()){if(!comunidad.micro().resuelto)comunidad.elegir(comunidad.correcta);comunidad.siguiente()}
  assert.equal(JSON.stringify(datos.insignias),insignias,'Vida libre no da insignias');
  comunidad.seguir();
  assert.deepEqual([estado.x,estado.y,estado.dir],[40,80,-1]);assert.deepEqual([cam.x,cam.y],camara);assert.equal(tiempoLibre,33,'reloj conservado');
  assert.equal(teclas.size,0);assert.equal(mando.dedo,null);assert.equal(destino,null);
  assert.equal(JSON.stringify(datos.partida),partida);assert.equal(datos.comunidadLibre.paso,0);
  comunidad.abrir('libre');comunidad.elegir(comunidad.correcta);comunidad.siguiente();comunidad.cerrarLibre();
  assert.equal(datos.comunidadLibre.paso,1);assert.equal(datos.comunidadLibre.trato.vecina,'espacio');
  datos.comunidadLibre=null
 })()`)
});
test('Una comunidad amiga de las dantas pide sus imágenes por situación, las suelta al salir y se dibuja sin WebP',()=>{
 const claves=['corazonBellota','insigniaAmigoDantas','iconoFoto','comidaVisitante','mochilaCarretera'];
 const registro=Object.fromEntries(claves.map(k=>[k,{src:'arte/cap7-poblado/'+k+'.webp',ancho:112,alto:112,ancla:[.5,.5],capitulos:[],anticipar:false}]));
 mundo(390,844,{},{registro}).run(fixturaVigia+`(()=>{
  recursos.cargar=k=>Promise.resolve(null);
  iniciar(R('poblado'));for(const id of ['jardin','cerco','roble'])visita(id);sim(3);
  assert.deepEqual(comunidad.pedidas,['corazonBellota']);
  comunidad.elegir(comunidad.correcta);comunidad.siguiente();assert.deepEqual(comunidad.pedidas,['comidaVisitante','mochilaCarretera']);
  assert.ok(!recursos.retenida('corazonBellota'));
  comunidad.elegir(comunidad.correcta);comunidad.siguiente();assert.deepEqual(comunidad.pedidas,['corazonBellota','iconoFoto']);
  comunidad.elegir(comunidad.correcta);comunidad.siguiente();assert.deepEqual(comunidad.pedidas,['corazonBellota','mochilaCarretera']);
  assert.ok(!recursos.retenida('insigniaAmigoDantas'));
  comunidad.seguir();for(const k of ${JSON.stringify(claves)})assert.ok(!recursos.retenida(k),k);
  for(const id of ['parque','turbera','paramo','carretera','robledal','portada'])for(const k of ['corazonBellota','insigniaAmigoDantas'])assert.ok(!recursos.clavesDe(id).has(k),id+' '+k);
  // Sin ningún WebP, todo se dibuja en las dos orientaciones y la danta nunca aparece junto a las mascotas.
  const lienzo=()=>${grabadora()};recursos.imagen=()=>null;arte=(g,k,x,y,h)=>g.drawImage(k,x,y,h);
  for(const mo of comunidadPoblado.momentos)for(const [id] of mo.opciones)for(const [cw,ch] of [[104,78],[92,66]]){
   const g=lienzo();comunidad.pintarOpcion(g,cw,ch,id);assert.ok(g.llamadas.length>6,id);
   if(mo.id==='casa')assert.ok(!g.llamadas.some(l=>l[0]==='drawImage'&&/^dant/.test(l[1])),id)
  }
  for(let paso=0;paso<3;paso++)for(const e of [null,...comunidadPoblado.momentos[paso].opciones.map(o=>o[0])])for(const resuelto of [false,true]){
   const g=lienzo();comunidad.pintarLamina(g,300,190,{paso,resuelto,eleccion:e,opciones:['x','y'],intentos:e?1:0},!!e);assert.ok(g.llamadas.length>10)
  }
  let pintada=false;const cv={style:{},getContext:()=>{pintada=true;return lienzo()}};comunidad.pintarInsignia(cv,'amigoDantas',64);assert.ok(pintada)
 })()`)
});
test('En El poblado los tres hallazgos también se alcanzan con el teclado, en vertical y en horizontal',()=>{
 for(const [w,h] of [[320,568],[844,390]])mundo(w,h).run(`(()=>{
  elegirMando('derecha');iniciar(R('poblado'));
  for(let j=0;j<3;j++){
   for(let n=0;n<2400&&estado.paso===j;n++){
    const meta=objetos().find(o=>o.id===actual()[0]),dx=meta.x-X(estado.x),dy=meta.y-Y(estado.y);teclas.clear();
    if(Math.abs(dx)>4)teclas.add(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>4)teclas.add(dy>0?'ArrowDown':'ArrowUp');
    avanzar(1/60)
   }
   teclas.clear();sim(2.4);assert.equal(estado.paso,j+1,'Objetivo '+fase().pasos[j][0]+' '+W+'×'+H)
  }
 })()`)
});

/* Capítulo 1: El despertar y El concierto del amanecer. */
// Audio simulado: cuenta las voces que suenan a la vez y deja terminar, fallar o bloquear cada reproducción.
const audioSimulado=`globalThis.Path2D=class{};
 const sonidos={creadas:[],sonando:0,max:0,modo:'ok',plays:[]};
 Audio=class{constructor(){this.paused=true;this.currentTime=0;sonidos.creadas.push(this)}
  play(){
   sonidos.plays.push(this.src);
   if(sonidos.modo==='bloqueo')return Promise.reject(Error('NotAllowedError'));
   if(sonidos.modo==='falta'){const id=++reloj.n;reloj.tareas.set(id,{t:reloj.ahora+5,fn:()=>this.onerror?.()});return Promise.resolve()}
   this.paused=false;sonidos.sonando++;sonidos.max=Math.max(sonidos.max,sonidos.sonando);
   const id=++reloj.n;reloj.tareas.set(id,{t:reloj.ahora+1800,fn:()=>{if(!this.paused){this.paused=true;sonidos.sonando--;this.onended?.()}}});
   return Promise.resolve()}
  pause(){if(!this.paused){this.paused=true;sonidos.sonando--}}
  removeAttribute(){this.src=''}
  load(){}};
 const AVES=conciertoAmanecer.aves.map(a=>a.id),otra=k=>AVES.find(x=>x!==k);
 function alConcierto(){iniciar(R('despertar'));for(const id of ['flor','otra','casa'])visita(id);sim(3)}`;
const tic=()=>new Promise(r=>setImmediate(r));
test('El concierto del amanecer: práctica, una ronda por especie y la secuencia de dos o tres llamadas, sin otra pregunta',()=>{
 for(const peques of [true,false])for(const [w,h] of [[320,568],[844,390]])mundo(w,h).run(audioSimulado+`(()=>{
  datos.peques=${peques};datos.mando='tocar';datos.puntos=4;
  const r=rutas[R('despertar')];assert.equal(r.microjuego,'concierto');assert.equal(r.aventura,1);assert.deepEqual(r.inicio,[49,64]);
  assert.deepEqual(r.pasos.map(p=>p[0]),['flor','otra','casa']);assert.equal(r.final[0],'turistas');assert.equal(conciertoAmanecer.guarda,'turistas');
  assert.equal(guardas.turistas.clave,'gp_1_visera');assert.equal(guardas.turistas.gesto,'Levantar los binoculares');
  alConcierto();concierto.azar=semillaAzar(5);
  assert.equal(estado.paso,3);assert.equal(concierto.modo,'aventura');assert.equal(preguntas,0);
  const m=estado.micro;assert.equal(m.fase,'practica');assert.equal(concierto.cantos,false,'los cantos empiezan apagados');
  // Práctica sin límite: con los cantos apagados no se crea ningún audio; se marca el trazo.
  for(let i=0;i<4;i++)assert.ok(concierto.practicar(AVES[i%2]));
  assert.equal(sonidos.creadas.length,0);assert.equal(concierto.sonando,0);reloj.avanzar(3000);assert.equal(concierto.sonando,-1);
  assert.equal(concierto.elegir('jilguero'),'','en la práctica no se responde');
  assert.ok(concierto.comenzar());assert.equal(concierto.comenzar(),false,'el sorteo es único');
  assert.deepEqual([...m.orden].sort(),[...AVES].sort());assert.equal(m.secuencia.length,${peques}?2:3);
  assert.deepEqual([...new Set(m.secuencia)].sort(),[...AVES].sort(),'la secuencia tiene a las dos especies');
  assert.equal(m.lados.length,3);
  const antes=JSON.stringify([datos.album,datos.puntos,datos.insignias]);
  for(let ronda=0;ronda<2;ronda++){
   assert.equal(m.ronda,ronda);const c=concierto.correcta;assert.equal(c,m.orden[ronda]);
   assert.equal(concierto.elegir(otra(c)),'pista');assert.equal(m.intentos,1);
   assert.equal(concierto.elegir(otra(c)),'pista');assert.equal(m.intentos,2,'se puede probar sin límite');
   assert.equal(JSON.stringify([datos.album,datos.puntos,datos.insignias]),antes,'un error no quita nada');
   assert.equal(concierto.elegir(c),'bien');assert.equal(concierto.elegir(c),'','un único acierto');
   assert.equal(concierto.siguiente(),true);assert.equal(concierto.siguiente(),false,'una sola vez')
  }
  assert.notEqual(m.orden[0],m.orden[1],'una ronda por especie');
  // Secuencia: una respuesta a medias sigue, un orden equivocado se borra y se intenta otra vez.
  const sec=[...concierto.correcta],mal=[...sec].reverse().map((k,i,a)=>i===a.length-1&&a.join()===sec.join()?otra(k):k);
  if(mal.join()===sec.join())mal[0]=otra(mal[0]);
  assert.equal(concierto.elegir(mal[0]),'sigue');assert.equal(m.respuesta.length,1);
  for(const k of mal.slice(1,-1))assert.equal(concierto.elegir(k),'sigue');
  assert.equal(concierto.elegir(mal.at(-1)),'pista');assert.deepEqual(m.respuesta,[]);assert.ok(!datos.insignias.includes('exploradorBosque'));
  concierto.elegir(sec[0]);assert.ok(concierto.borrar());assert.deepEqual(m.respuesta,[]);
  for(const k of sec.slice(0,-1))assert.equal(concierto.elegir(k),'sigue');
  assert.equal(concierto.elegir(sec.at(-1)),'bien');assert.deepEqual(datos.insignias,['exploradorBosque']);
  assert.equal(insignias.exploradorBosque,'Explorador del bosque');
  assert.ok(concierto.siguiente());assert.ok(concierto.completo());
  assert.ok(concierto.seguir());assert.equal(preguntas,0,'la pregunta antigua no se repite');
  assert.ok(datos.hechas.includes('despertar'));assert.ok(datos.album.includes('turistas'));
  assert.equal(datos.partida.ruta,'senderos',"sigue la ruta de Los senderos");
  // Otra vuelta al capítulo: se juega de nuevo, sin otra insignia ni otro capítulo contado.
  alConcierto();assert.ok(resolverMicro());
  assert.deepEqual(datos.insignias,['exploradorBosque']);assert.equal(datos.hechas.filter(k=>k==='despertar').length,1)
 })()`)
});
test('El concierto guarda el sorteo y la ronda: escuchar otra vez, girar y reanudar no cambian la solución',()=>{
 const datos={};
 mundo(390,844,datos).run(audioSimulado+`(()=>{
  datos.peques=false;alConcierto();concierto.azar=semillaAzar(8);concierto.comenzar();
  concierto.elegir(concierto.correcta);concierto.siguiente();
  const m=estado.micro,foto=JSON.stringify([m.orden,m.secuencia,m.lados,m.ronda]);
  for(let i=0;i<3;i++){concierto.escuchar();reloj.avanzar(4000)}
  concierto.reajustar();
  assert.equal(JSON.stringify([m.orden,m.secuencia,m.lados,m.ronda]),foto);
  concierto.elegir(otra(concierto.correcta));guardar();globalThis.guardado=foto
 })()`);
 const guardado=JSON.parse(datos['huellas.explora.2']).partida;
 assert.equal(guardado.ruta,'despertar');assert.equal(guardado.paso,3);assert.equal(guardado.micro.ronda,1);assert.equal(guardado.micro.intentos,1);
 mundo(844,390,datos).run(audioSimulado+`(()=>{
  const m0=datos.partida.micro;
  iniciar(0,false,true);assert.equal(fase().id,'despertar');assert.equal(concierto.modo,'aventura');
  const m=estado.micro;assert.equal(m.ronda,1);assert.equal(m.intentos,1,'la pista sigue visible');
  assert.deepEqual([m.orden,m.secuencia,m.lados],[m0.orden,m0.secuencia,m0.lados]);
  assert.equal(concierto.cantos,false,'al reanudar los cantos vuelven apagados');
  assert.equal(concierto.elegir(concierto.correcta),'bien')
 })()`);
 // Datos guardados que no se reconocen vuelven a la práctica sin perder la partida.
 mundo(390,844).run(`(()=>{
  assert.equal(microConcierto(null),null);assert.equal(microConcierto({fase:'otra'}),null);
  assert.equal(microConcierto({fase:'rondas',ronda:1,orden:['jilguero','jilguero'],secuencia:['jilguero','quetzal'],lados:[]}).fase,'practica');
  const v=microConcierto({fase:'rondas',ronda:9,orden:['quetzal','jilguero'],secuencia:['jilguero','quetzal','jilguero','x'],lados:[['jilguero','quetzal'],['quetzal','jilguero'],['jilguero','quetzal']]});
  assert.equal(v.fase,'practica','una secuencia de cuatro no es válida');
  const b=microConcierto({fase:'rondas',ronda:2,orden:['quetzal','jilguero'],secuencia:['jilguero','quetzal','quetzal'],lados:[['jilguero','quetzal'],['quetzal','jilguero'],['jilguero','quetzal']],respuesta:['jilguero','quetzal','quetzal','x'],resuelto:true,intentos:200});
  assert.equal(b.ronda,2);assert.deepEqual(b.respuesta,[]);assert.equal(b.resuelto,true);assert.equal(b.intentos,99);
  const c=microConcierto({fase:'rondas',ronda:2,orden:['quetzal','jilguero'],secuencia:['jilguero','quetzal','quetzal'],lados:[['jilguero','quetzal'],['quetzal','jilguero'],['jilguero','quetzal']],respuesta:['jilguero','quetzal','quetzal','x']});
  assert.deepEqual(c.respuesta,['jilguero','quetzal'],'una respuesta a medias, sin la última llamada');assert.equal(c.resuelto,false);
  assert.equal(microConcierto({fase:'hecho'}).ronda,3)
 })()`);
 // Una partida vieja en El despertar con los tres hallazgos abre la práctica; una que ya pasó el capítulo no se reinicia.
 const viejo={'huellas.explora.2':JSON.stringify({hechas:['despertar','senderos'],partida:{ruta:'despertar',paso:3,x:50,y:60,dir:1}})};
 mundo(390,844,viejo).run(audioSimulado+`(()=>{
  assert.deepEqual(datos.hechas,['despertar','senderos']);iniciar(0,false,true);
  assert.equal(concierto.modo,'aventura');assert.equal(estado.micro.fase,'practica');assert.ok(resolverMicro());
  assert.deepEqual(datos.hechas,['despertar','senderos']);assert.equal(datos.partida.ruta,'robledal')
 })()`);
});
test('Los cantos empiezan apagados, suenan solo al pedirlos, de a uno, y se cancelan al pausar, salir o perder el foco',async()=>{
 const env=mundo(390,844);
 env.run(audioSimulado+`(()=>{globalThis.sonidos=sonidos;
  datos.peques=true;alConcierto();concierto.azar=semillaAzar(3);
  assert.equal(concierto.cantos,false);concierto.practicar('quetzal');assert.equal(sonidos.plays.length,0,'sin sonido automático');
  assert.equal(concierto.alternarCantos(),true);assert.equal(sonidos.plays.length,0,'encender no reproduce');
  concierto.practicar('quetzal');assert.deepEqual(sonidos.plays,['sonidos/amanecer/quetzal.mp3?v=1']);assert.equal(concierto.sonando,0);
  concierto.practicar('jilguero');assert.equal(sonidos.sonando,1,'una sola voz');assert.equal(sonidos.max,1);
  assert.equal(sonidos.plays.at(-1),'sonidos/amanecer/jilguero.mp3?v=1');
  reloj.avanzar(2000);assert.equal(sonidos.sonando,0);assert.equal(concierto.sonando,-1);
  assert.equal(sonidos.creadas.length,2,'cada MP3 se pide una vez, al escucharlo');
  concierto.comenzar();concierto.elegir(concierto.correcta);concierto.siguiente();concierto.elegir(concierto.correcta);concierto.siguiente();
  // Secuencia: suenan las llamadas en orden, con un silencio entre ellas, nunca dos a la vez.
  const n=sonidos.plays.length,sec=estado.micro.secuencia;
  concierto.escuchar();assert.equal(sonidos.plays.length,n+1);assert.ok(sonidos.plays.at(-1).includes(sec[0]));
  reloj.avanzar(1900);assert.equal(sonidos.sonando,0,'silencio entre llamadas');assert.equal(sonidos.plays.length,n+1);
  reloj.avanzar(700);assert.equal(sonidos.plays.length,n+2);assert.ok(sonidos.plays.at(-1).includes(sec[1]));
  reloj.avanzar(5000);assert.equal(sonidos.max,1);assert.equal(concierto.sonando,-1);
  // Perder el foco a mitad de la secuencia cancela el canto y el silencio pendiente.
  const m=sonidos.plays.length;concierto.escuchar();reloj.avanzar(1900);
  oyentes.blur();reloj.avanzar(8000);assert.equal(sonidos.plays.length,m+1,'nada sigue sonando por detrás');assert.equal(sonidos.sonando,0);
  concierto.escuchar();oyentes.pagehide();assert.equal(sonidos.sonando,0);
  // Una respuesta tardía no cambia de ronda: se responde mientras suena y el final del audio llega después.
  concierto.escuchar();for(const k of sec)concierto.elegir(k);
  assert.ok(estado.micro.resuelto);assert.equal(sonidos.sonando,0,'responder detiene el canto');
  reloj.avanzar(8000);assert.equal(estado.micro.ronda,2);assert.ok(estado.micro.resuelto);
  // Salir a mitad de un canto lo detiene y suelta los audios.
  concierto.siguiente();concierto.escuchar?.();concierto.practicar('jilguero');concierto.salir();
  assert.equal(concierto.voces,0);assert.equal(sonidos.sonando,0);assert.equal(concierto.modo,'')
 })()`);
 await tic();
 env.run(`assert.equal(sonidos.max,1);assert.equal(concierto.sinAudio,false)`)
});
test('Sin audio, con el audio bloqueado o sin el MP3, el concierto se resuelve con los trazos y su descripción',async()=>{
 for(const modo of ['bloqueo','falta','sin']){
  const env=mundo(390,844);
  env.run(audioSimulado+`(()=>{globalThis.sonidos=sonidos;
   ${modo==='sin'?'Audio=undefined;':''}sonidos.modo='${modo}';datos.peques=false;alConcierto();concierto.azar=semillaAzar(2);concierto.reiniciarAudio();
   concierto.comenzar();assert.equal(concierto.pistasVisibles,true,'en silencio el trazo se ve');
   concierto.alternarCantos();assert.equal(concierto.pistasVisibles,false,'con cantos, en el modo general, la pista se pide');
   concierto.escuchar();reloj.avanzar(50)
  })()`);
  await tic();
  env.run(`(()=>{
   assert.equal(concierto.sinAudio,true,'${modo}');assert.equal(concierto.pistasVisibles,true,'vuelve a la pista visual');
   assert.equal(concierto.escuchar(),false,'ya no intenta sonar');assert.equal(sonidos.sonando,0);
   assert.ok(concierto.descripcionPauta(estado.micro).includes(conciertoAmanecer.aves.find(a=>a.id===concierto.correcta).pista));
   assert.ok(resolverMicro());assert.ok(datos.hechas.includes('despertar'))
  })()`)
 }
});
test('Pistas del concierto: visibles en Peques y en silencio; en el modo general con cantos se piden y no delatan al ave',()=>{
 mundo(390,844).run(audioSimulado+`(()=>{
  datos.peques=true;alConcierto();concierto.azar=semillaAzar(4);concierto.comenzar();concierto.alternarCantos();
  assert.equal(concierto.pistasVisibles,true,'Peques siempre ve el trazo');
  const c=concierto.correcta,a=conciertoAmanecer.aves.find(x=>x.id===c);
  assert.equal(concierto.descripcionPauta(estado.micro),a.pista);
  concierto.salir();datos.peques=false;alConcierto();concierto.comenzar();concierto.alternarCantos();
  assert.equal(concierto.pistasVisibles,false);assert.ok(/escondida/.test(concierto.descripcionPauta(estado.micro)));
  assert.equal(concierto.verPista(),true);concierto.elegir(concierto.correcta);concierto.siguiente();
  assert.equal(concierto.pistasVisibles,false,'la pista se pide en cada ronda');
  concierto.alternarCantos();assert.equal(concierto.pistasVisibles,true,'al apagar los cantos el trazo se ve');
  // La pauta solo dibuja trazos y casillas: nunca un retrato del ave antes de elegir.
  const g=${grabadora()};concierto.pintarPauta(g,240,74,estado.micro);
  assert.ok(!g.llamadas.some(l=>l[0]==='drawImage'),'sin retratos en la pauta');
  // Las dos aves se dibujan igual sea cual sea la respuesta: el quetzal con una sola rama hasta el borde.
  const q=[];const posar=quetzal.posar;quetzal.posar=(...v)=>{q.push(v);return posar(...v)};
  for(const reducir of [false,true]){datos.reducir=reducir;const g2=${grabadora()};concierto.fondo(g2);concierto.aves(g2,2.1)}
  quetzal.posar=posar;assert.equal(q.length,2);assert.deepEqual(q.map(v=>v[5]),[1000,1000]);assert.equal(q[1][4],4.8,'con Reducir el movimiento, pose fija');
  // Los trazos de los dos cantos son distintos: cuatro silbidos el jilguero, dos el quetzal.
  const tj=${grabadora()},tq=${grabadora()};concierto.canto(tj,'jilguero',0,0,100,40);concierto.canto(tq,'quetzal',0,0,100,40);
  assert.equal(tj.llamadas.filter(l=>l[0]==='quadraticCurveTo').length,4);assert.equal(tq.llamadas.filter(l=>l[0]==='quadraticCurveTo').length,2)
 })()`)
});
test('El concierto en Vida libre: desde la pausa del parque, con su propio avance, sin premios, y de vuelta al mismo lugar',()=>{
 mundo(844,390).run(audioSimulado+`(()=>{
  datos.peques=false;iniciar(R('parque'),true);estado.x=60;estado.y=40;estado.dir=-1;centrarCamara();
  const lugar=JSON.stringify([estado.x,estado.y,estado.dir,cam.x,cam.y]),partida=JSON.stringify(datos.partida),ins=JSON.stringify(datos.insignias);
  concierto.abrir('libre');assert.equal(concierto.modo,'libre');assert.equal(datos.cantoLibre.fase,'practica');assert.equal(estado.micro,undefined);
  concierto.comenzar();
  for(let i=0;i<6&&!concierto.completo();i++){const c=concierto.correcta;if(!estado.micro&&!datos.cantoLibre.resuelto){if(Array.isArray(c))for(const k of c)concierto.elegir(k);else concierto.elegir(c)}concierto.siguiente()}
  assert.ok(concierto.completo());assert.equal(JSON.stringify(datos.insignias),ins,'Vida libre no da insignias');
  assert.equal(JSON.stringify(datos.partida),partida);
  estado.x=10;teclas.add('ArrowLeft');
  assert.ok(concierto.seguir());assert.equal(panel.open,false);assert.equal(concierto.modo,'');
  assert.equal(JSON.stringify([estado.x,estado.y,estado.dir,cam.x,cam.y]),lugar);assert.equal(teclas.size,0);assert.equal(mando.dedo,null);
  assert.equal(datos.cantoLibre.fase,'practica','la vuelta siguiente empieza otra vez')
 })()`);
 // La pausa de Vida libre lo ofrece en el parque (robledal, senderos y puesto) y no en los ambientes del este.
 mundo(390,844).run(`iniciar(R('parque'),true);
  for(const x of [15,50,79]){estado.x=x;assert.ok(actividadesLibres().some(a=>a[0]==='concierto'&&a[2]===concierto),'en '+nombreLugar())}
  for(const x of [120,160,200,240]){estado.x=x;assert.ok(!actividadesLibres().some(a=>a[0]==='concierto'),'no en '+nombreLugar())}`)
});
test('Créditos completos de los dos cantos, el mensaje de campo y los recursos del concierto bajo demanda',()=>{
 mundo(390,844,{},{registro:{jilgueroAmanecer:{src:'arte/cap1-despertar/jilguero.webp',ancho:288,alto:262,ancla:[.5,.72],anticipar:false,version:1,capitulos:[]}}}).run(audioSimulado+`(()=>{
  const C=conciertoAmanecer;
  assert.equal(C.campo,'En el bosque usá las pistas visuales. No reproduzcás cantos para atraer aves.');
  assert.equal(C.cantos.jilguero.autor,'Claude Humbert');assert.equal(C.cantos.jilguero.urlLicencia,'https://creativecommons.org/licenses/by-sa/3.0/');
  assert.ok(C.cantos.jilguero.lugar.includes('Chirripó'));
  assert.equal(C.cantos.quetzal.autor,'Leander Khil');assert.equal(C.cantos.quetzal.urlLicencia,'https://creativecommons.org/licenses/by/4.0/');
  assert.equal(C.cantos.quetzal.registro,'https://xeno-canto.org/872148');assert.ok(C.cantos.quetzal.lugar.includes('Guatemala'));
  const textos=[];nodo=(t,c,x)=>{if(x)textos.push(x);return {append(s){textos.push(s)},appendChild(){}}};enlace=(p,l,u)=>{textos.push(l+' '+u);return {}};
  concierto.creditos({});const todo=textos.join(' ');
  for(const c of Object.values(C.cantos))for(const k of ['titulo','autor','lugar','fuente','urlLicencia','cambios','licencia'])assert.ok(todo.includes(c[k]),k+' '+c[k]);
  assert.ok(todo.includes('xeno-canto.org/872148'));assert.ok(/no son del Parque Nacional Los Quetzales/.test(todo));
  assert.ok(todo.includes('abril de 2007')&&todo.includes('9 de febrero de 2024'));
  assert.equal(escenas.despertar.bajoDemanda,undefined,'la carga inicial no los cuenta: se miden aparte');
  assert.ok(!recursos.clavesDe('despertar').has('jilgueroAmanecer'),'no se precarga');
  alConcierto();assert.deepEqual(concierto.pedidas,['jilgueroAmanecer']);assert.ok(recursos.retenida('jilgueroAmanecer'));
  assert.ok(resolverMicro());assert.equal(recursos.retenida('jilgueroAmanecer'),false,'se suelta al cerrar')
 })()`);
 // En la copia unida al PR 4, los créditos del juego coinciden con el archivo de créditos y los MP3 están junto a él.
 let archivo=null;try{archivo=JSON.parse(readFileSync(join(dir,'sonidos/amanecer/creditos.json'),'utf8'))}catch{}
 if(archivo){
  const env=mundo(390,844),cantos=JSON.parse(env.run('JSON.stringify(conciertoAmanecer.cantos)'));
  assert.equal(env.run('conciertoAmanecer.campo'),archivo.aviso.replace('Para jugar en el bosque, usá','En el bosque usá'));
  for(const a of archivo.aves){
   const {id,nombre,especie,pista,...resto}=a;assert.deepEqual(cantos[id],resto,id);
   assert.equal(env.run(`conciertoAmanecer.aves.find(x=>x.id==='${id}').pista`),pista);
   assert.ok(readFileSync(join(dir,a.src)).length>5000)
  }
 }
});

/* Capítulo 2: Los senderos y El fotógrafo de la naturaleza. */
const fixturaFoto=`globalThis.Path2D=class{};
 const OBJ=fotografoNaturaleza.objetivos,obj=id=>OBJ.find(o=>o.id===id);
 function alFotografo(){iniciar(R('senderos'));for(const id of ['macolla','baya','hoja'])visita(id);sim(3)}
 // Un cuadro dibujado como lista de llamadas, para comparar una postal con el encuadre que la produjo.
 function cuadroDe(v,q){const g=${grabadora()};fotografo.pintar(g,480,300,v,null,q);return JSON.stringify(g.llamadas.map(l=>l.map(x=>typeof x==='number'?Math.round(x*1000)/1000:typeof x==='string'?x:typeof x)))}`;
test('El fotógrafo de la naturaleza: tres tomas desde el sendero, una indicación a la vez, insignia única y cierre sin otra pregunta',()=>{
 for(const peques of [true,false])for(const [w,h] of [[320,568],[844,390]])mundo(w,h).run(fixturaFoto+`(()=>{
  datos.peques=${peques};datos.mando='tocar';
  const r=rutas[R('senderos')];assert.equal(r.microjuego,'fotografo');assert.equal(r.aventura,2);assert.equal(r.escena,'parque');
  assert.deepEqual(r.inicio,[52,35]);assert.deepEqual(r.limites,[20,97]);assert.deepEqual(r.pasos.map(p=>p[0]),['macolla','baya','hoja']);
  assert.ok(!r.provisional);assert.equal(fotografoNaturaleza.guarda,'guarda');assert.equal(guardas.guarda.clave,'gp_2_rubia');
  assert.equal(guardas.guarda.gesto,'Acomodarse los lentes');
  assert.deepEqual(OBJ.map(o=>o.id),['colibri','quetzal','danta']);
  alFotografo();const lugar=JSON.stringify([estado.x,estado.y,estado.dir]);
  assert.equal(estado.paso,3);assert.equal(fotografo.modo,'aventura');assert.equal(preguntas,0);assert.deepEqual(estado.micro,{fase:'fotos',hechas:[]});
  // Colibrí: sin zoom, recortado, descentrado, esperando y, por fin, listo. Una sola indicación a la vez.
  assert.ok(fotografo.elegir('colibri'));const o=obj('colibri');
  fotografo.instante=3.4;
  if(!${peques}){assert.equal(fotografo.guia.clave,'zoom');assert.equal(fotografo.foto().guia,fotografoNaturaleza.zoom)}
  fotografo.zoom(9);assert.equal(fotografo.v.z,2.5);assert.equal(fotografo.guia.clave,'espacio');assert.equal(fotografo.guia.guia,o.espacio);
  fotografo.zoom(-3);assert.equal(fotografo.v.z,1.75);fotografo.mover(o.x+150-fotografo.v.x,o.y-fotografo.v.y);
  assert.equal(fotografo.guia.clave,'centrar');
  fotografo.mover(-150,0);fotografo.instante=1;assert.equal(fotografo.guia.clave,'espera');assert.equal(fotografo.foto().guia,o.espera);
  assert.equal(fotografo.foto().resultado,'guia','siempre habrá otra ocasión');assert.deepEqual(estado.micro.hechas,[]);
  fotografo.instante=1+6;assert.equal(fotografo.guia.clave,'espera','la pose vuelve en ciclos de seis segundos');
  fotografo.instante=3.4+6*4;const r1=fotografo.foto();assert.equal(r1.resultado,'bien');
  assert.deepEqual(estado.micro.hechas,['colibri']);assert.ok(!datos.insignias.includes('fotografoNaturaleza'));
  const p=datos.postales.colibri;assert.deepEqual(Object.keys(p).sort(),['i','q','t','v','x','y','z']);assert.equal(p.v,1);assert.equal(p.i,0);assert.equal(p.z,1.75);
  // Repetir la toma reemplaza la postal de esa especie y no cuenta como otra.
  fotografo.elegir('colibri');fotografo.zoom(3);fotografo.mover(o.x-fotografo.v.x,o.y-fotografo.v.y);fotografo.instante=4.1;
  assert.equal(fotografo.foto().resultado,'bien');assert.equal(datos.postales.colibri.t,4.1);assert.deepEqual(estado.micro.hechas,['colibri']);
  // Quetzal: con mucho zoom y el encuadre alto, la cola queda afuera y la indicación pide espacio para las plumas.
  fotografo.elegir('quetzal');fotografo.zoom(9);fotografo.mover(obj('quetzal').x-fotografo.v.x,200-fotografo.v.y);fotografo.instante=3.4;
  assert.equal(fotografo.guia.clave,'espacio');assert.ok(/plumas/.test(fotografo.guia.guia));
  assert.equal(fotoLista('quetzal').resultado,'bien');assert.equal(fotoLista('danta').resultado,'bien');
  assert.deepEqual(datos.insignias,['fotografoNaturaleza']);assert.equal(insignias.fotografoNaturaleza,'Fotógrafo de la naturaleza');
  assert.ok(fotografo.completo());assert.equal(JSON.stringify([estado.x,estado.y,estado.dir]),lugar,'la persona no se movió del sendero');
  assert.ok(fotografo.seguir());assert.equal(preguntas,0);assert.ok(datos.hechas.includes('senderos'));assert.ok(datos.album.includes('turistas'));
  assert.equal(datos.partida.ruta,'robledal','sigue hacia El robledal');
  // Otra vuelta: tres fotos de nuevo, sin otra insignia ni otro capítulo contado.
  alFotografo();assert.ok(resolverMicro());assert.deepEqual(datos.insignias,['fotografoNaturaleza']);assert.equal(datos.hechas.filter(k=>k==='senderos').length,1)
 })()`)
});
test('Cámara: zoom de 1 a 2,5 en pasos de 0,25, toque, arrastre cancelado, teclado, Peques y movimiento reducido',()=>{
 mundo(390,844).run(fixturaFoto+`(()=>{
  datos.peques=false;alFotografo();fotografo.elegir('danta');
  assert.deepEqual([fotografo.v.x,fotografo.v.y,fotografo.v.z],[480,300,1]);
  fotografo.zoom(-1);assert.equal(fotografo.v.z,1,'zoom mínimo');for(let i=0;i<9;i++)fotografo.zoom(1);assert.equal(fotografo.v.z,2.5,'zoom máximo');
  for(let i=0;i<3;i++)fotografo.zoom(-1);assert.equal(fotografo.v.z,1.75);
  // El encuadre no sale del lienzo más que el margen del fondo.
  fotografo.mover(-5000,-5000);assert.equal(fotografo.v.x,480/1.75-18);assert.equal(fotografo.v.y,300/1.75-18);
  fotografo.centrar();assert.deepEqual([fotografo.v.x,fotografo.v.y,fotografo.v.z],[480,300,1]);
  // Toque: centra el punto tocado del visor (aquí, el centro de la danta en un visor de 320 × 200).
  fotografo.zoom(2);const o=obj('danta');fotografo.tocar((o.x-480*0+(0))/1,0,960,600);
  fotografo.centrar();fotografo.zoom(2);fotografo.tocar(160+(o.x-480)*1.5/3,100+(o.y-300)*1.5/3,320,200);
  assert.ok(Math.abs(fotografo.v.x-o.x)<.01&&Math.abs(fotografo.v.y-o.y)<.01);
  // Arrastre: menos de 8 píxeles es un toque; un arrastre cancelado vuelve al cuadro de antes.
  const antes=fotografo.v;assert.ok(fotografo.apoyar());assert.equal(fotografo.arrastrar(4,3,320,200),null);
  fotografo.arrastrar(-60,0,320,200);assert.ok(fotografo.v.x>antes.x);
  fotografo.cancelarArrastre();assert.deepEqual(fotografo.v,antes);
  fotografo.apoyar();fotografo.arrastrar(-60,0,320,200);fotografo.soltarDedo(0,0,320,200);assert.ok(fotografo.v.x>antes.x,'el arrastre completo se queda');
  // Teclado: flechas, + y −, Enter.
  const x0=fotografo.v.x;assert.equal(fotografo.tecla('ArrowLeft'),'mover');assert.ok(fotografo.v.x<x0);
  const z0=fotografo.v.z;fotografo.tecla('-');assert.equal(fotografo.v.z,z0-.25);fotografo.tecla('+');assert.equal(fotografo.v.z,z0);
  assert.equal(fotografo.tecla('Enter'),'foto');assert.equal(fotografo.tecla('x'),'');
  // Peques: más tolerancia y un toque cerca del animal lo centra.
  datos.peques=true;fotografo.elegir('colibri');assert.equal(fotografo.v.z,1.25);
  const c=obj('colibri');fotografo.tocar(160+(c.x+60-480)*1.25/3,100+(c.y+30-300)*1.25/3,320,200);
  assert.deepEqual([fotografo.v.x,fotografo.v.y],[fotografo.encuadre({i:0,x:c.x,y:c.y,z:1.25}).x,c.y],'en Peques el toque cerca centra al colibrí (hasta el borde del lienzo)');
  fotografo.instante=3.4;assert.equal(fotografo.guia.clave,'lista');
  datos.peques=false;assert.equal(fotografo.guia.clave,'zoom','el modo general pide más zoom');
  // Movimiento reducido: pose válida inmóvil, sin espera, y la postal queda quieta.
  datos.reducir=true;fotografo.zoom(2);fotografo.instante=1;assert.equal(fotografo.guia.clave,'lista');
  const r=fotografo.foto();assert.equal(r.resultado,'bien');assert.equal(r.postal.q,true);assert.equal(r.postal.t,0)
 })()`)
});
test('Cada postal reproduce el encuadre sin retícula ni controles, también después de recargar',()=>{
 const datos={};
 mundo(390,844,datos).run(fixturaFoto+`(()=>{
  datos.peques=false;alFotografo();globalThis.cuadros={};
  for(const o of OBJ){
   fotografo.elegir(o.id);fotografo.zoom(Math.round((o.z-1)/.25));fotografo.mover(o.x-fotografo.v.x+11.3,o.y-fotografo.v.y-7.7);fotografo.instante=3.456;
   const vivo={...fotografo.v,t:3.456};fotografo.foto();const p=datos.postales[o.id];
   assert.equal(cuadroDe(fotografo.encuadre(p),p.q),cuadroDe(vivo,false),o.id+': la postal es el cuadro elegido');
   cuadros[o.id]=cuadroDe(fotografo.encuadre(p),p.q);
   // El visor dibuja su retícula aparte: la postal no la lleva.
   const g=${grabadora()};fotografo.pintar(g,480,300,fotografo.encuadre(p),null,p.q);assert.ok(!g.llamadas.some(l=>l[0]==='=shadowBlur'),'sin retícula')
  }
  guardar();globalThis.guardadas=JSON.stringify(cuadros)
 })()`);
 const guardado=JSON.parse(datos['huellas.explora.2']);
 assert.deepEqual(Object.keys(guardado.postales).sort(),['colibri','danta','quetzal']);
 assert.ok(JSON.stringify(guardado.postales).length<400,'sin imágenes en la partida');
 const cuadros=mundo(390,844).run(fixturaFoto+`(()=>{${''}})()`);
 const env=mundo(844,390,datos);
 env.run(fixturaFoto+`(()=>{
  for(const o of OBJ){const p=datos.postales[o.id];assert.ok(p,o.id)}
 })()`);
 // El mismo cuadro en otra sesión y otra orientación de pantalla.
 const a=mundo(390,844,datos).run(fixturaFoto+`(()=>JSON.stringify(Object.fromEntries(OBJ.map(o=>[o.id,cuadroDe(fotografo.encuadre(datos.postales[o.id]),datos.postales[o.id].q)]))))()`);
 const b=env.run(`JSON.stringify(Object.fromEntries(OBJ.map(o=>[o.id,cuadroDe(fotografo.encuadre(datos.postales[o.id]),datos.postales[o.id].q)])))`);
 assert.equal(a,b);
 // Postales dañadas o de otra especie no se cargan.
 mundo(390,844).run(`(()=>{
  assert.equal(validarPostal({v:1,i:1,x:300,y:300,z:1.5,t:1},'colibri'),null);
  assert.equal(validarPostal({v:2,i:0,x:300,y:300,z:1.5,t:1},'colibri'),null);
  assert.equal(validarPostal({v:1,i:0,x:'300',y:300,z:1.5,t:1},'colibri'),null);
  assert.equal(validarPostal({v:1,i:0,x:300,y:300,z:1.5,t:Infinity},'colibri'),null);
  const p=validarPostal({v:1,i:0,x:-900,y:9000,z:7.3,t:5,q:'sí'},'colibri');
  assert.deepEqual([p.z,p.x,p.y,p.q],[2.5,480/2.5-18,618-300/2.5,false]);
  assert.deepEqual(Object.keys(postalesValidas({colibri:{v:1,i:0,x:300,y:263,z:1.75,t:3},gato:{v:1},quetzal:'x'})),['colibri']);
  assert.deepEqual(microFoto({fase:'fotos',hechas:['danta','danta','gato']}),{fase:'fotos',hechas:['danta']});
  assert.equal(microFoto({fase:'otra'}),null);
  assert.deepEqual(postalesValidas(null),{})
 })()`)
});
test('Cámara en Vida libre y desde el álbum: tomas aparte, sin premios, sin tocar las postales de Aventura ni la palanca',()=>{
 mundo(844,390).run(fixturaFoto+`(()=>{
  datos.peques=false;
  datos.postales={quetzal:{v:1,i:1,x:650,y:266,z:1.5,t:3.4,q:false}};const album=JSON.stringify(datos.postales);
  iniciar(R('parque'),true);estado.x=55;estado.y=40;estado.dir=-1;centrarCamara();
  const lugar=JSON.stringify([estado.x,estado.y,estado.dir,cam.x,cam.y]),partida=JSON.stringify(datos.partida),ins=JSON.stringify(datos.insignias);
  fotografo.abrir('libre');assert.equal(fotografo.modo,'libre');assert.equal(estado.micro,undefined);assert.deepEqual(datos.fotoLibre.hechas,[]);
  for(const o of OBJ){const r=fotoLista(o.id);assert.equal(r.resultado,'bien',o.id+' '+r.guia+' '+JSON.stringify(fotografo.v))}
  assert.ok(fotografo.completo());assert.equal(JSON.stringify(datos.insignias),ins,'Vida libre no da insignias');
  assert.equal(JSON.stringify(datos.postales),album,'las postales de Aventura no cambian');
  assert.deepEqual(Object.keys(datos.fotoLibre.postales).sort(),['colibri','danta','quetzal']);
  estado.x=5;teclas.add('ArrowUp');
  assert.ok(fotografo.seguir());assert.equal(panel.open,false);assert.equal(fotografo.modo,'');
  assert.equal(JSON.stringify([estado.x,estado.y,estado.dir,cam.x,cam.y]),lugar);assert.equal(teclas.size,0);assert.equal(mando.dedo,null,'la palanca no queda capturada');
  assert.equal(JSON.stringify(datos.partida),partida);
  assert.deepEqual(datos.fotoLibre.hechas,[],'la vuelta siguiente empieza otra vez');assert.equal(Object.keys(datos.fotoLibre.postales).length,3,'las tomas de Vida libre se pueden ver');
  // Desde el álbum: repetir una postal la actualiza, sin avance ni insignia.
  casa();let volvio=0;fotografo.abrir('album','quetzal',()=>volvio++);assert.equal(fotografo.modo,'album');assert.equal(fotografo.actual,1);
  fotografo.zoom(2);fotografo.mover(obj('quetzal').x-fotografo.v.x,obj('quetzal').y-fotografo.v.y);fotografo.instante=4.2;
  assert.equal(fotografo.foto().resultado,'bien');assert.equal(datos.postales.quetzal.t,4.2);assert.deepEqual(datos.insignias,[]);
  assert.ok(fotografo.seguir());assert.equal(volvio,1);assert.equal(fotografo.modo,'')
 })()`);
 mundo(390,844).run(`iniciar(R('parque'),true);
  for(const x of [15,50,79]){estado.x=x;assert.ok(actividadesLibres().some(a=>a[0]==='fotografo'&&a[2]===fotografo),'en '+nombreLugar())}
  for(const x of [120,160,200,240]){estado.x=x;assert.ok(!actividadesLibres().some(a=>a[0]==='fotografo'),'no en '+nombreLugar())}`);
 const src=readFileSync(join(dir,'paneles.js'),'utf8');
 assert.ok(/fotografo\.album\(\$\('contenido'\),retornar\)/.test(src),'el álbum muestra las postales')
});
test('Postales como PNG, recursos del parque pedidos y soltados, guardado bloqueado y partidas viejas',async()=>{
 const reg={cieloParque:{src:'arte/parque/cielo-parque.webp',ancho:1024,alto:768,foco:[.5,1],version:1,capitulos:[]}};
 const env=mundo(390,844,{},{registro:reg});
 env.run(fixturaFoto+`(()=>{
  datos.peques=false;alFotografo();
  assert.ok(fotografo.pedidas.includes('cieloParque'));assert.ok(recursos.retenida('cieloParque'));
  assert.ok(resolverMicro());assert.equal(recursos.retenida('cieloParque'),false,'se sueltan al cerrar');assert.equal(fotografo.base,null);
  globalThis.postalDanta=datos.postales.danta
 })()`);
 // PNG: un lienzo de 960 × 600 sin visor, descargado con el nombre de la especie. Sin registro, las capas resuelven al instante.
 const envPng=mundo(390,844);
 envPng.run(fixturaFoto+`(()=>{
  datos.peques=false;alFotografo();assert.ok(resolverMicro());
  // En la copia unida las capas del parque están registradas y el documento simulado no las descarga: se resuelven vacías.
  const pedidas=[];recursos.pedir=k=>{pedidas.push(...k);return Promise.resolve(k.map(()=>null))};recursos.soltar=k=>{for(const x of k)pedidas.splice(pedidas.indexOf(x),1)};globalThis.pedidasPng=pedidas;
  const descargas=[],lienzos=[];const crear=document.createElement;
  document.createElement=t=>{if(t==='canvas'){const c={width:0,height:0,getContext:()=>${grabadora()},toBlob(fn){lienzos.push([this.width,this.height]);fn({tipo:'png'})}};return c}
   return {click(){descargas.push(this.download)},remove(){},set href(v){}}};
  document.body={appendChild(){}};URL={createObjectURL:()=>'blob:1',revokeObjectURL(){}};
  globalThis.exportando=fotografo.exportar('danta',datos.postales.danta).then(n=>{globalThis.nombre=n;globalThis.descargas=descargas;globalThis.lienzos=lienzos;document.createElement=crear});
 })()`);
 await envPng.run('exportando');
 envPng.run(`assert.equal(nombre,'postal-danta.png');assert.deepEqual(descargas,['postal-danta.png']);assert.deepEqual(lienzos,[[960,600]]);assert.deepEqual(pedidasPng,[],'las capas se sueltan')`);
 // Sin almacenamiento se juega igual y las fotos de la sesión se ven.
 const sinLugar={};const bloqueado=mundo(390,844,sinLugar);
 bloqueado.run(fixturaFoto+`(()=>{localStorage.setItem=()=>{throw Error('bloqueado')};datos.peques=false;alFotografo();
  for(const o of OBJ)assert.equal(fotoLista(o.id).resultado,'bien');assert.equal(sinGuardar,true);assert.equal(Object.keys(datos.postales).length,3);
  assert.ok(fotografo.seguir());assert.ok(datos.hechas.includes('senderos'))})()`);
 // Una partida vieja en Los senderos con los tres hallazgos abre la cámara; una que ya pasó el capítulo no se reinicia.
 const viejo={'huellas.explora.2':JSON.stringify({hechas:['despertar','senderos','robledal'],partida:{ruta:'senderos',paso:3,x:60,y:40,dir:1,micro:{fase:'fotos',hechas:['danta','gato']}}})};
 mundo(390,844,viejo).run(fixturaFoto+`(()=>{
  assert.deepEqual(datos.partida.micro,{fase:'fotos',hechas:['danta']});iniciar(0,false,true);assert.equal(fotografo.modo,'aventura');
  assert.deepEqual(estado.micro.hechas,['danta'],'conserva lo conseguido');assert.ok(resolverMicro());
  assert.deepEqual(datos.hechas,['despertar','senderos','robledal']);assert.equal(datos.partida.ruta,'turbera')
 })()`);
});
test('El visor dibuja las tres especies con su pose: el colibrí con el pico fijo en la flor y el quetzal con una sola rama',()=>{
 mundo(390,844).run(fixturaFoto+`(()=>{
  // El colibrí alterna hum1 y hum2 en la flor con la punta del pico en el mismo lugar del lienzo.
  const puntas=new Set();
  for(const t of [3,3.05,3.1,3.2,3.33,3.5,4,4.5,5]){
   const g=${grabadora()};fotografo.pintar(g,960,600,{i:0,x:480,y:300,z:1,t},null,false);
   const d=g.llamadas.find(l=>l[0]==='drawImage'&&['hum1','hum2'].some(k=>atlas[k][0]===l[2]&&atlas[k][1]===l[3]));
   const hum=['hum1','hum2'].find(k=>atlas[k][0]===d[2]&&atlas[k][1]===d[3]);
   puntas.add(Math.round((d[6]+230*.84)*10)+','+Math.round((d[7]+(hum==='hum2'?60:44)*.84)*10))
  }
  assert.equal(puntas.size,1,'la punta del pico queda anclada');
  const q=[];const posar=quetzal.posar;quetzal.posar=(...v)=>{q.push(v);return posar(...v)};
  fotografo.pintar(${grabadora()},960,600,{i:1,x:480,y:300,z:1,t:3.4},null,false);fotografo.pintar(${grabadora()},960,600,{i:1,x:480,y:300,z:1,t:3.4},null,true);
  quetzal.posar=posar;assert.equal(q.length,2);assert.deepEqual(q.map(v=>v[5]),[1000,1000]);assert.equal(q[1][4],5,'quieto en perfil');
  // La danta es el dibujo del atlas, entero y sin deformar, recortado por el agua.
  const g=${grabadora()};fotografo.pintar(g,960,600,{i:2,x:480,y:300,z:1,t:3.4},null,false);
  const d=g.llamadas.find(l=>l[0]==='drawImage'&&l[2]===atlas.danta[0]&&l[3]===atlas.danta[1]);
  assert.ok(Math.abs(d[8]/d[9]-416/320)<1e-9,'misma proporción');assert.ok(g.llamadas.some(l=>l[0]==='clip'));
  // Insignia con respaldo dibujado.
  const c={isConnected:true,style:{},getContext:()=>${grabadora()}};fotografo.pintarInsignia(c,'fotografoNaturaleza',44)
 })()`)
});

/* Vida libre de punta a punta del Cerro (explora/corredor.js): un mundo de 13 × 3, siete ambientes y una sola caminata. */
const recorridoCerro=`
  esperaCamino=1e9;datos.reducir=false;
  // Ningún cambio de ambiente reinicia la partida, la escena, las visitas ni el reloj.
  let reinicios=0;const reales={};
  for(const f of ['iniciar','restablecer','reiniciarSector'])reales[f]=globalThis[f];
  iniciar=(...a)=>{reinicios++;return reales.iniciar(...a)};restablecer=(...a)=>{reinicios++;return reales.restablecer(...a)};
  reiniciarSector=(...a)=>{reinicios++;return reales.reiniciarSector(...a)};
  const anuncios=[];const avisoReal=aviso;aviso=(t,...r)=>{if(ambientesCerro.some(a=>a.nombre===t))anuncios.push([t,tiempoLibre]);return avisoReal(t,...r)};
  const maxPaso=Math.min(540,Math.max(165,239*S))/60/uX()*1.0001+1e-9;
  function recorrer(control,este,hasta,limite=60*240){
   const visto=[nombreLugar()];let x0=estado.x,t0=tiempoLibre,cx=cam.x;
   for(let n=0;n<limite&&!hasta();n++){
    // Si una búsqueda lleva a una actividad (el roble veterano abre El jardín del roble), se cierra y se sigue.
    if(panel.open){cerrar();x0=estado.x;t0=tiempoLibre}
    control(este);avanzar(1/60);if(panel.open)continue;
    assert.ok(Math.abs(estado.x-x0)<=maxPaso,'la danta camina: nunca salta ('+x0+' → '+estado.x+')');x0=estado.x;
    assert.ok(tiempoLibre>t0,'un solo reloj que sigue corriendo');t0=tiempoLibre;
    assert.ok(Math.abs(cam.x-cx)<=W*.25,'una sola cámara, sin cortes');cx=cam.x;
    assert.ok(estado.y>=planoCerro.limiteNorte-1e-9,'la danta no sube a la Interamericana');
    if(visto.at(-1)!==nombreLugar())visto.push(nombreLugar())
   }
   assert.ok(hasta(),'llegó a tiempo');return visto
  }
  const teclado=este=>{teclas.clear();teclas.add(este?'ArrowRight':'ArrowLeft')};
  const palanca=este=>{if(mando.dedo===null)apuntar('pointerdown');apuntar('pointermove',este?80:-80,0)};
  const toque=este=>{if(!destino)ir(X(Math.min(257,Math.max(3,estado.x+(este?7:-7)))),Y(estado.y),false)};
  const soltar=()=>{teclas.clear();if(mando.dedo!==null)apuntar('pointerup');destino=null};
  const nombres=ambientesCerro.map(a=>a.nombre),haciaEste=nombres.slice(2),haciaOeste=[...nombres].reverse();
`;
for(const [w,h,controles] of [[390,844,['teclado','palanca','toque']],[844,390,['teclado','palanca','toque']],[320,568,['teclado']],[1363,936,['palanca']]])
 test('El Cerro '+w+' × '+h+': las doce transiciones con '+controles.join(', ')+', sin pantallas, saltos ni reinicios',()=>{
  mundo(w,h).run(`(()=>{
   datos.partida={ruta:'poblado',paso:2,x:40,y:80,dir:1};const partida=JSON.stringify(datos.partida);
   iniciar(R('parque'),true);assert.equal(anchoMundo(),13);assert.equal(altoMundo(),3);assert.equal(nombreLugar(),'El puesto');
   ${recorridoCerro}
   for(const c of ${JSON.stringify(controles)}){
    const control={teclado,palanca,toque}[c];datos.mando=c==='toque'?'tocar':'derecha';
    // Del puesto al extremo este, después al extremo oeste y de vuelta al puesto.
    const ida=recorrer(control,true,()=>estado.x>=255);soltar();
    assert.deepEqual(ida,haciaEste,c+' hacia el este');
    const vuelta=recorrer(control,false,()=>estado.x<=5);soltar();
    assert.deepEqual(vuelta,haciaOeste,c+' hacia el oeste');
    const regreso=recorrer(control,true,()=>estado.x>=78);soltar();
    assert.deepEqual(regreso,nombres.slice(0,3),c+' de vuelta al puesto')
   }
   assert.equal(reinicios,0,'ningún límite llama a iniciar, restablecer ni reiniciarSector');
   assert.equal(idEscena(),'parque');assert.equal(JSON.stringify(datos.partida),partida,'la partida de Aventura sigue igual');
   assert.ok(visitantes.length===10,'las mismas diez visitas de principio a fin');
   aviso=avisoReal;iniciar=reales.iniciar;restablecer=reales.restablecer;reiniciarSector=reales.reiniciarSector
  })()`)
 });
test('El Cerro: volver a cruzar un límite enseguida, mismos objetos al ir y al volver, y el nombre no se repite al oscilar',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(R('parque'),true);${recorridoCerro}
  const huella=()=>objetos().filter(o=>o.base[2]>=100).map(o=>o.id+':'+o.base[2]+','+o.base[3]).join('|');
  const antes=huella(),plantas=JSON.stringify(plantasCerro()),arboles=JSON.stringify(planBosque());
  for(const borde of [100,140,180,220]){
   estado.x=borde-3;estado.y=40;centrarCamara();cambioDeLugar();anuncios.length=0;
   // Entra, vuelve a salir y entra otra vez varias veces en pocos segundos.
   const nombresVistos=[];
   for(let k=0;k<4;k++){
    for(let n=0;n<40&&estado.x<borde+1.5;n++){teclado(true);avanzar(1/60)}nombresVistos.push(nombreLugar());
    for(let n=0;n<40&&estado.x>borde-1.5;n++){teclado(false);avanzar(1/60)}nombresVistos.push(nombreLugar())
   }
   soltar();
   const i=ambientesCerro.findIndex(a=>a.desde===borde);
   assert.deepEqual([...new Set(nombresVistos)],[ambientesCerro[i].nombre,ambientesCerro[i-1].nombre],'cruza en los dos sentidos en '+borde);
   const veces=n=>anuncios.filter(a=>a[0]===n).length;
   assert.ok(veces(ambientesCerro[i].nombre)<=1&&veces(ambientesCerro[i-1].nombre)<=1,'cada nombre se anuncia una vez al oscilar en '+borde)
  }
  assert.equal(huella(),antes,'los mismos objetos en el mismo lugar');
  assert.equal(JSON.stringify(plantasCerro()),plantas,'la misma vegetación');assert.equal(JSON.stringify(planBosque()),arboles,'el mismo bosque');
  // Al girar la pantalla, la vegetación del este sigue en las mismas abscisas: no depende del tamaño de la pantalla.
  canvas.clientWidth=844;canvas.clientHeight=390;reajustar();assert.equal(JSON.stringify(plantasCerro()),plantas);
  assert.equal(reinicios,0);aviso=avisoReal;iniciar=reales.iniciar;restablecer=reales.restablecer;reiniciarSector=reales.reiniciarSector
 })()`)
});
test('El paseo encuadra la torre y el quetzal sin mover los destinos del mapa ni entrar a una bahía',()=>{
 for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[1024,768]])for(const reducir of [false,true]){
  mundo(w,h).run(`(()=>{
   iniciar(R('parque'),true);datos.reducir=${reducir};esperaCamino=1e9;
   const antes=JSON.stringify(ambientesCerro),vistas=[];
   const [u,v,alto]=planoCerro.torre;
   assert.ok(v<planoCerro.asfalto[0],'la torre queda al otro lado de la carretera');
   assert.ok(paseoGuiado());
   const ave=fase().objetos.find(o=>o[1]==='quetzal');
   for(let n=0;n<60*180&&viaje;n++){
    const i=viaje.i;avanzar(1/60);
    assert.ok(estado.y>=planoCerro.limiteNorte);
    assert.ok(!planoCerro.bahias.some(([x0,x1,y0,y1])=>estado.x>=x0&&estado.x<=x1&&estado.y>=y0&&estado.y<=y1));
    if(!viaje||viaje.i===i)continue;
    const id=viaje.etapas[i].id;
    if(id!=='paramo'&&id!=='robledal')continue;
    vistas.push(id);sim(1);
    const torre=id==='paramo',x=torre?X(u):X(ave[2]),y=torre?Y(v+transversalCerro(u)):Y(ave[3]);
    const altoPx=(torre?alto:ave[4]*1.94)*S;
    assert.ok(y-altoPx>0&&y<H,id+' completo en vertical');
    assert.ok(x>altoPx*.4&&x<W-altoPx*.4,id+' dentro del ancho');
    assert.ok(y-altoPx>130||Math.abs(x-W/2)>80,id+' a un lado de Detener o bajo el botón')
   }
   assert.deepEqual(vistas,['paramo','paramo','robledal']);
   assert.equal(ambienteActual().id,'puesto');assert.equal(viaje,null);
   assert.equal(JSON.stringify(ambientesCerro),antes)
  })()`)
 }
});
test('Girar la pantalla durante el paseo guiado no mueve a la danta ni cambia el trayecto elegido al empezar',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(R('parque'),true);datos.reducir=false;esperaCamino=1e9;
  assert.ok(paseoGuiado());
  const plan=JSON.stringify(viaje.etapas),roble=viaje.etapas.find(e=>e.id==='robledal');
  assert.deepEqual([roble.x,roble.y],[21.3,20],'el claro del robledal se elige con la orientación del inicio');
  const giros=[[844,390],[390,844],[568,320]];let paradas=[];
  for(let n=0;n<60*240&&viaje;n++){
   const i=viaje.i;
   if(giros.length&&estado.x>[140,200,60][3-giros.length]&&(giros.length!==1||viaje.i>8)){
    const [w,h]=giros.shift(),antes=[estado.x,estado.y,estado.dir,viaje.i,viaje.parada];
    canvas.clientWidth=w;canvas.clientHeight=h;reajustar();centrarCamara();
    assert.deepEqual([estado.x,estado.y,estado.dir,viaje.i,viaje.parada],antes,'el giro no mueve a la danta ni salta una etapa');
    assert.equal(JSON.stringify(viaje.etapas),plan)
   }
   avanzar(1/60);
   if(viaje&&viaje.i!==i)paradas.push(viaje.etapas[i].id);
   if(!viaje)paradas.push('puesto')
  }
  assert.equal(giros.length,0,'se giró tres veces durante la marcha');
  assert.deepEqual(paradas,['turbera','paramo','carretera','poblado','carretera','paramo','turbera','puesto','senderos','robledal','puesto']);
  assert.equal(ambienteActual().id,'puesto');assert.equal(viaje,null)
 })()`)
});
test('El paseo guiado va al este hasta el poblado, vuelve por el parque hasta el robledal y regresa al puesto, con baño y espera en el lastre',()=>{
 mundo(844,390).run(`(()=>{
  iniciar(R('parque'),true);${recorridoCerro}
  // Cada llegada del paseo, tal como la registra el propio paseo al pasar a la etapa siguiente.
  const llegadas=[];const avanzarViajeReal=avanzarViaje;
  avanzarViaje=dt=>{const v=viaje,i=v?.i;avanzarViajeReal(dt);if(v&&v.i>i)llegadas.push(v.etapas[i].id)};
  let mojada=0,maxNivel=0,banos=0,sacudidas=0,espero=false;
  const sacudirReal=sacudirDanta;sacudirDanta=()=>{const r=sacudirReal();if(r)sacudidas++;return r};
  assert.ok(paseoGuiado());assert.equal($('detener').hidden,false,'Detener está a la vista');
  const [a,b]=orillaCamino();let n=0,x0=estado.x,vuelta=false;
  for(;n<60*600&&viaje;n++){
   avanzar(1/60);
   assert.ok(Math.abs(estado.x-x0)<=maxPaso,'sin teletransporte');x0=estado.x;
   const nivel=nivelCharca();if(nivel>.9&&mojada<=.9)banos++;mojada=nivel;maxNivel=Math.max(maxNivel,nivel);
   // De regreso hacia el oeste pasa un carro por el lastre: la danta espera en la orilla este.
   // orillaCamino ya incluye media unidad de margen a cada lado del lastre.
   if(llegadas.includes('poblado')&&llegadas.at(-1)==='turbera'&&!vuelta&&estado.x<b+3.5&&estado.x>b+.1){
    vuelta=true;vehiculoCamino={dir:1,y:40,tipo:0};
    for(let k=0;k<90;k++){avanzar(1/60);assert.ok(estado.x>=b-1e-9&&!enCamino(estado.x),'espera en la orilla');espero||=/Viene un carro/.test($('aviso').textContent)}
    vehiculoCamino=null;x0=estado.x
   }
  }
  assert.equal(viaje,null,'terminó');avanzarViaje=avanzarViajeReal;
  assert.deepEqual(llegadas,['turbera','paramo','carretera','poblado','carretera','paramo','turbera','puesto','senderos','robledal','puesto']);
  // La turbera es parada a la ida y a la vuelta: dos baños en la charca y una sacudida al salir de cada uno.
  assert.ok(maxNivel>.9,'se bañó en la charca');assert.equal(banos,2);assert.equal(sacudidas,banos,'una sacudida por baño');assert.ok(espero,'esperó el carro');
  assert.equal($('detener').hidden,true);assert.equal(nombreLugar(),'El puesto');
  // Desde otro lugar, primero va al puesto.
  estado.x=200;estado.y=40;assert.deepEqual(etapasPaseo(estado.x).map(e=>e.id).slice(0,2),['puesto','turbera']);
  assert.equal(reinicios,0);aviso=avisoReal;sacudirDanta=sacudirReal;iniciar=reales.iniciar;restablecer=reales.restablecer;reiniciarSector=reales.reiniciarSector
 })()`)
});
test('El paseo y la caminata desde el mapa devuelven el control al instante con teclado, palanca, toque o Detener',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(R('parque'),true);esperaCamino=1e9;const desde=()=>({x:estado.x,y:estado.y});
  const probar=(nombre,tomar,mueve=true)=>{
   assert.ok(paseoGuiado());sim(1.5);assert.ok(viaje,nombre+': el paseo sigue');
   const antes=desde();tomar();avanzar(1/60);
   assert.equal(viaje,null,nombre+' corta el paseo');assert.equal($('detener').hidden,true);
   if(mueve===false){const p=desde();sim(1);assert.ok(Math.abs(estado.x-p.x)<1e-9&&Math.abs(estado.y-p.y)<1e-9,'se queda quieta')}
   teclas.clear();if(mando.dedo!==null)apuntar('pointerup');destino=null
  };
  probar('el teclado',()=>teclas.add('ArrowUp'));
  datos.mando='derecha';probar('la palanca',()=>{apuntar('pointerdown');apuntar('pointermove',0,60)});
  datos.mando='tocar';probar('un toque',()=>ir(X(estado.x-3),Y(estado.y+5),false));
  probar('Detener',()=>detenerViaje(),false);
  // La pausa y el mapa no cancelan el paseo: al cerrar, la danta sigue caminando. Se abre el panel real con nodos simulados.
  const hoja={setAttribute(){},appendChild(){},append(){}},[nodoR,botonR]=[nodo,boton];nodo=()=>({...hoja});boton=()=>({...hoja});
  $('contenido').replaceChildren=()=>{};panel.showModal=()=>{panel.open=true};globalThis.requestAnimationFrame=()=>{};
  assert.ok(paseoGuiado());sim(1);const p0=desde();
  for(const tipo of ['pausa','plano','']){abrirReal('Pausa',cerrar,tipo);assert.ok(viaje,tipo+' lo conserva');assert.equal(panel.open,true);sim(1);assert.deepEqual(desde(),p0,'quieta con el panel abierto');cerrar()}
  sim(1);assert.ok(viaje);assert.notDeepEqual(desde(),p0,'sigue');
  // Una actividad sí lo termina.
  abrirReal('El concierto del amanecer',cerrar,'concierto');assert.equal(viaje,null);assert.equal($('detener').hidden,true);cerrar();
  nodo=nodoR;boton=botonR;
  // Ir a un lugar desde el mapa: camina hasta allí.
  datos.mando='derecha';cerrar();estado.x=79;estado.y=36;assert.ok(irA('paramo'));let x0=estado.x;
  for(let n=0;n<60*200&&viaje;n++){avanzar(1/60);assert.ok(estado.x>=x0-1e-9,'hacia el este sin volver atrás');x0=estado.x}
  assert.equal(viaje,null);assert.equal(nombreLugar(),'El páramo');
  assert.ok(Math.hypot(estado.x-162,estado.y-27)<1,'llegó a la referencia del páramo')
 })()`);
 const src=readFileSync(join(dir,'paneles.js'),'utf8'),html=readFileSync(join(dir,'index.html'),'utf8');
 assert.ok(/accion\(\$\('detener'\),detenerViaje\)/.test(src),'el botón Detener llama a detenerViaje');
 assert.match(html,/<button id="detener" class="suave" hidden[^>]*>Detener el paseo<\/button>/)
});
test('El paseo se guarda con versión: uno viejo sigue en el puesto, uno nuevo vuelve al poblado y lo inválido se descarta',()=>{
 const clave='huellas.explora.2';
 // Viejo, sin versión: x 79 queda en 79 del Cerro; lo que pasaba de 98 vuelve al tope de entonces.
 for(const [q,x,y,lugar] of [[{x:79,y:36,dir:-1},79,36,'El puesto'],[{x:120,y:5,dir:1},98,10.5,'El puesto'],[{x:14,y:50},14,50,'El robledal']])
  mundo(390,844,{[clave]:JSON.stringify({paseo:q,partida:{ruta:'turbera',paso:1,x:30,y:70,dir:1}})}).run(`(()=>{
   assert.equal(datos.paseo.v,2);iniciar(R('parque'),true);assert.equal(estado.x,${x});assert.equal(estado.y,${y});
   assert.equal(nombreLugar(),'${lugar}');assert.equal(estado.dir,${q.dir===-1?-1:1});assert.equal(tiempoLibre,0);
   assert.equal(datos.partida.ruta,'turbera','la partida de Aventura queda aparte')
  })()`);
 // Nuevo: se cierra en el poblado y vuelve allí, también después de girar la pantalla.
 const datos={};
 mundo(844,390,datos).run(`(()=>{
  iniciar(R('parque'),true);estado.x=242;estado.y=48;estado.dir=-1;tiempoLibre=50.5;centrarCamara();guardar();
  oyentes.pagehide();
 })()`);
 const g=JSON.parse(datos[clave]);
 assert.deepEqual(g.paseo,{v:2,x:242,y:48,dir:-1,reloj:50.5});
 mundo(390,844,datos).run(`(()=>{
  iniciar(R('parque'),true);assert.equal(estado.x,242);assert.equal(estado.y,48);assert.equal(estado.dir,-1);
  assert.equal(nombreLugar(),'El poblado');assert.equal(tiempoLibre,50.5);
  canvas.clientWidth=844;canvas.clientHeight=390;reajustar();assert.equal(estado.x,242);assert.equal(estado.y,48);
  assert.ok(X(estado.x)>0&&X(estado.x)<W,'la cámara la sigue');assert.equal(nombreLugar(),'El poblado');
  plano();cerrar();assert.equal(estado.x,242);
 })()`);
 // Corruptos o ajenos: se descartan sin romper la carga; los números se acotan al mundo.
 for(const q of [{v:2,x:'a',y:40},{v:2,x:NaN,y:40},{x:Infinity,y:1},null,7,'texto',[]])
  mundo(390,844,{[clave]:JSON.stringify({paseo:q})}).run(`assert.equal(datos.paseo,null);iniciar(R('parque'),true);assert.equal(nombreLugar(),'El puesto')`);
 for(const [q,x,y,r] of [[{v:2,x:1e6,y:-4,reloj:-5},258,10.5,79],[{v:2,x:-9,y:300,reloj:170},2,98,2],[{v:2,x:150,y:60,reloj:'x'},150,60,0]])
  mundo(390,844,{[clave]:JSON.stringify({paseo:q})}).run(`assert.deepEqual(datos.paseo,{v:2,x:${x},y:${y},dir:1,reloj:${r}})`);
 // Sin almacenamiento disponible la partida sigue en la pestaña.
 mundo(390,844).run(`(()=>{localStorage.setItem=()=>{throw Error('lleno')};iniciar(R('parque'),true);estado.x=200;guardar();
  assert.equal(sinGuardar,true);assert.equal(estado.x,200)})()`)
});
test('Reglas del campo en el Cerro: visitas en sus trazados y en las bahías, nadie en la turbera, la vía al norte y un solo baño',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);esperaCamino=1e9;
  assert.equal(visitantes.length,10,'seis del parque y cuatro del este');
  assert.equal(visitantes.filter(v=>v.x<100).length,6);
  const t=terreno();
  const enBahia=v=>planoCerro.bahias.some(([a,b,m,n])=>v.x>=a&&v.x<=b&&v.y>=m&&v.y<=n);
  const distancia=v=>{let m=Infinity;for(let i=0;i<v.linea.length-1;i++){const [a,b]=[v.linea[i],v.linea[i+1]];
   const ax=a[0]*uX(),ay=a[1]*uY(),bx=b[0]*uX(),by=b[1]*uY(),px=v.x*uX(),py=v.y*uY(),dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
   const q=l?clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;m=Math.min(m,Math.hypot(px-ax-q*dx,py-ay-q*dy))}return m};
  const revisar=()=>{for(const v of visitantes){
   assert.ok(distancia(v)<1e-6,'pies sobre el trazado');
   assert.ok(!(v.x>=100&&v.x<140),'nadie en la turbera');
   if(v.x>=140&&v.x<180)assert.ok(enBahia(v),'en el páramo solo en las bahías');
   const sur=planoCerro.asfalto[1]+transversalCerro(v.x);assert.ok(v.y>sur+1,'nunca sobre la calzada');
   if(v.x>=88&&v.x<=92.5)assert.fail('nadie en el lastre')
  }};
  const rng=semillaAzar(9);
  for(let k=0;k<200;k++){
   const v=visitantes[Math.floor(rng()*visitantes.length)],[x,y]=puntoSendero(v.linea,v.s+(rng()-.5)*200*S);
   estado.x=k%3?x:2+rng()*256;estado.y=Math.max(11,k%3?y+2:11+rng()*85);
   for(let i=0;i<15;i++){avanzarSector(1/60);revisar()}
  }
  // La danta sí puede pasar junto al aviso de ingreso restringido: el aviso es para las personas.
  estado.x=145;estado.y=30;teclas.add('ArrowUp');sim(2);teclas.clear();assert.ok(Math.abs(estado.y-planoCerro.limiteNorte)<1e-9,'llega hasta el margen');
  // Ningún objeto queda en la calzada, en el lastre ni en una bahía; la torre no es un objeto.
  for(const o of fase().objetos){
   assert.ok(o[3]>=planoCerro.limiteNorte,o[0]);assert.ok(!(o[2]>87.9&&o[2]<92.5),o[0]);
   assert.ok(!planoCerro.bahias.some(([a,b,m,n])=>o[2]>=a&&o[2]<=b&&o[3]<=n+2),o[0])
  }
  assert.ok(!fase().objetos.some(o=>/torre/i.test(o[1])),'la torre no se toca');
  centrarCamara();estado.x=163;estado.y=30;centrarCamara();
  const [tx,ty,th]=planoCerro.torre;
  assert.equal(encontrar(X(tx),Y(ty+transversalCerro(tx))-th*S*.5),null,'tocar la torre no hace nada');
  // La calzada se curva al norte y su borde sur nunca baja de 8.
  for(let u=0;u<=260;u+=.5)assert.ok(transversalCerro(u)<=0&&planoCerro.asfalto[1]+transversalCerro(u)<=8);
  // Los vehículos de la Interamericana siguen su carril, también en la curva.
  const puestos=[];const arteReal=arte;arte=(g,k,x,y)=>{if(/^veh_/.test(k)){const u=(x-X(0))/uX(),c=terreno().curva(u)*uY();puestos.push([u,y,Y(terreno().interamericana[0])+c,Y(terreno().interamericana[1])+c])}};
  for(const u of [60,120,165,200,245]){estado.x=u;centrarCamara();for(const tt of [0,3.3,7.1,12.6,19])traficoSector(tt)}
  arte=arteReal;assert.ok(puestos.length>10);
  for(const [u,y,arriba,abajo] of puestos)assert.ok(y>=arriba-1e-6&&y<=abajo+1e-6,'en su carril: '+[u,y,arriba,abajo]);
  // Solo la charca del este moja; los espejos del humedal y el barro no.
  for(const [x,y] of planoCerro.agua){estado.x=x;estado.y=y;centrarCamara();assert.equal(nivelCharca(),0,'espejo seco '+x)}
  estado.x=planoCerro.barro[0];estado.y=planoCerro.barro[1];assert.equal(nivelCharca(),0);
  estado.x=131.6;estado.y=76;centrarCamara();assert.equal(nivelCharca(),1);
  estado.x=60;estado.y=60;assert.equal(nivelCharca(),0)
 })()`)
});
test('Bañarse y salir de la charca: una sola sacudida; el lastre espera en ambas orillas y ningún carro aparece sobre la danta',()=>{
 mundo(844,390).run(`(()=>{
  iniciar(R('parque'),true);esperaCamino=1e9;let sacudidas=0;const real=sacudirDanta;sacudirDanta=()=>{const r=real();if(r)sacudidas++;return r};
  estado.x=124;estado.y=76;centrarCamara();sim(2);
  // La danta cruza la charca de oeste a este; si la búsqueda era la charca, la encuentra y sigue con la tecla.
  let entro=false;for(let n=0;n<60*6;n++){teclas.add('ArrowRight');avanzar(1/60);entro||=nivelCharca()>.9}
  teclas.clear();sim(2);assert.ok(entro);assert.equal(sacudidas,1);
  // Ir y volver por la orilla no repite la sacudida.
  for(let k=0;k<3;k++){for(let n=0;n<24;n++){teclas.add('ArrowLeft');avanzar(1/60)}for(let n=0;n<24;n++){teclas.add('ArrowRight');avanzar(1/60)}teclas.clear()}
  sim(3);assert.ok(sacudidas<=2,'a lo sumo otra al volver a entrar del todo');sacudirDanta=real;
  // El lastre: espera desde el oeste y desde el este.
  const [a,b]=orillaCamino();
  for(const [x,tecla,ok] of [[a-1.5,'ArrowRight',x=>x<=a+1e-9],[b+1.5,'ArrowLeft',x=>x>=b-1e-9]]){
   estado.x=x;estado.y=60;avisoCaminoT=0;aviso();vehiculoCamino={dir:1,y:40,tipo:0};
   for(let n=0;n<72;n++){teclas.add(tecla);avanzar(1/60)}
   assert.ok(ok(estado.x)&&!enCamino(estado.x),'espera en la orilla');assert.match($('aviso').textContent,/Viene un carro/);
   vehiculoCamino=null;for(let n=0;n<96;n++){teclas.add(tecla);avanzar(1/60)}teclas.clear();
   assert.ok(tecla==='ArrowRight'?estado.x>a:estado.x<b,'cruza con el camino libre')
  }
  estado.x=(a+b)/2;esperaCamino=0;vehiculoCamino=null;sim(.5);assert.equal(vehiculoCamino,null,'nunca sobre la danta');
  // Ningún objetivo pide cruzar el lastre: la búsqueda queda del lado de la danta.
  for(const x of [40,79,150,240]){estado.x=x;for(let i=0;i<40;i++){retoLibre();const o=fase().objetos.find(o=>o[0]===libreId);assert.ok(x<a?o[2]<a:o[2]>b,'mismo lado en '+x)}}
 })()`)
});
test('Las siete actividades se abren en su punto de encuentro o desde la pausa del lugar, sin premios y de vuelta al mismo punto',()=>{
 const datos={};
 mundo(390,844,datos).run(`(()=>{
  datos.partida={ruta:'turbera',paso:1,x:30,y:70,dir:1};const partida=JSON.stringify(datos.partida),insignias=JSON.stringify(datos.insignias);
  iniciar(R('parque'),true);esperaCamino=1e9;
  const por={robledal:['bosque','concierto','fotografo'],senderos:['concierto','fotografo'],puesto:['concierto','fotografo'],
   turbera:['barro'],paramo:['vigilantes'],carretera:['conducir'],poblado:['comunidad']};
  for(const a of ambientesCerro){estado.x=a.x;estado.y=a.y;assert.deepEqual(actividadesLibres().map(x=>x[0]),por[a.id],a.id)}
  const todas=new Set(Object.values(por).flat());assert.equal(todas.size,7);
  // Puntos de encuentro: el roble veterano, el barro, una bahía, el refugio de la carretera y el roble de la salida.
  const vistas=()=>[vistasBosque,vistasBarro,vistasVigia,vistasConducir,vistasComunidad].join();
  const tocarObjeto=(id,cuenta)=>{
   const o0=fase().objetos.find(o=>o[0]===id);estado.x=o0[2]+(o0[2]>130?-4:4);estado.y=o0[3]+4;centrarCamara();
   const o=objetos().find(o=>o.id===id),antes=vistas(),lugar=JSON.stringify([estado.x,estado.y]);
   // Si la búsqueda anterior se resolvió al final de la caminata, ir() ignora el toque durante esa pausa de 0,4 s.
   for(let k=0;k<40&&espera>0;k++)sim(.05);
   datos.mando='tocar';ir(o.cx??o.x,(o.cy??o.y-o.h*.45),true);sim(8);
   assert.notEqual(vistas(),antes,id+' abre su actividad');panel.open=false;return lugar
  };
  tocarObjeto('arbol');bosque.cerrarLibre?.();
  tocarObjeto('barro');assert.equal(barro.modo??'libre','libre');barro.cerrarLibre?.();
  tocarObjeto('refugioVia');conducir.cerrarLibre?.();
  tocarObjeto('robleSalida');comunidad.cerrarLibre?.();
  // Una bahía del páramo abre Vigilantes del páramo con un toque, sin llevar a la danta a la vía.
  estado.x=150;estado.y=30;centrarCamara();const y0=estado.y,v0=vistasVigia;
  ir(X(149.5),Y(12),true);assert.equal(vistasVigia,v0+1);assert.equal(estado.y,y0);panel.open=false;vigilantes.cerrarLibre?.();
  // Volver de una actividad deja la danta en el mismo punto y con la misma cámara.
  estado.x=240;estado.y=60;centrarCamara();const lugar=JSON.stringify([estado.x,estado.y,estado.dir,cam.x,cam.y]);
  comunidad.abrir('libre');comunidad.cerrarLibre();assert.equal(JSON.stringify([estado.x,estado.y,estado.dir,cam.x,cam.y]),lugar);
  assert.equal(JSON.stringify(datos.partida),partida,'Aventura intacta');assert.equal(JSON.stringify(datos.insignias),insignias,'sin insignias de Aventura');
  assert.deepEqual(datos.postales,{},'las postales de Aventura no cambian')
 })()`)
});
test('Arte por tramos: se pide lo que está a la vista y la pantalla siguiente, se conserva al dar media vuelta y nunca todo junto',()=>{
 // Registro simulado con piezas del parque y de los cuatro ambientes del este.
 const k=(src,ancho=512,alto=512,extra={})=>({src,ancho,alto,anticipar:false,version:1,capitulos:[],...extra});
 const registro={cieloParque:k('arte/parque/cielo.webp',2048,512,{capitulos:['parque']}),robleVeterano:k('arte/parque/rv.webp',480,480,{capitulos:['parque']}),
  cabin:k('arte/parque/cabin.webp',480,480,{capitulos:['parque']}),
  sueloTurbera:k('a/t.webp'),charcaTurbera:k('a/c.webp',404,178),sueloParamo:k('a/p.webp'),torreTelecomunicaciones:k('a/torre.webp',200,400),
  sueloCarretera:k('a/v.webp'),avisoDanta:k('a/av.webp',192,192),sodaPoblado:k('a/s.webp',365,250),arboledaPoblado:k('a/ap.webp',1152,187),
  huellaDanta:k('a/h.webp',272,272),insigniaDetectiveFauna:k('a/i.webp',256,256)};
 mundo(390,844,{},{registro}).run(`(()=>{
  const pedidas=[];const usarReal=recursos.usar;recursos.usar=s=>{pedidas.push([...s].sort().join());return usarReal(s)};
  iniciar(R('parque'),true);esperaCamino=1e9;prepararCerro(true);
  const uso=()=>recursos.enUso();
  let u=uso();
  assert.ok(u.has('cieloParque')&&u.has('cabin'),'el puesto y el cielo');
  assert.ok(!u.has('sodaPoblado')&&!u.has('avisoDanta')&&!u.has('torreTelecomunicaciones'),'nada del poblado, la carretera ni el páramo');
  assert.ok(!u.has('huellaDanta')&&!u.has('insigniaDetectiveFauna'),'ni las piezas de las libretas');
  assert.ok(u.has('sueloTurbera'),'la turbera, que es la pantalla siguiente hacia el este');
  // Hacia el este: al acercarse a cada ambiente se pide su arte antes de verlo y se suelta lo que quedó lejos.
  const antes=pedidas.length;teclas.add('ArrowRight');
  let vio={};for(let n=0;n<60*80&&estado.x<200;n++){teclas.add('ArrowRight');avanzar(1/60);for(const k of uso())vio[k]??=estado.x}
  teclas.clear();u=uso();
  assert.ok(vio.torreTelecomunicaciones<140&&vio.sueloCarretera<180,'se pide antes de llegar');
  assert.ok(!u.has('cabin')&&!u.has('sueloTurbera'),'lo lejano se libera');
  assert.ok(u.has('robleVeterano'),'el roble del refugio de la carretera sí se usa aquí');
  assert.ok(u.has('cieloParque'),'el cielo sigue');assert.ok(pedidas.length-antes<40,'solo cuando cambia el conjunto: '+(pedidas.length-antes));
  // Media vuelta en plena transición: lo que sigue a la vista se conserva.
  estado.x=181;estado.dir=1;centrarCamara();prepararCerro();const enLaUnion=uso();
  teclas.add('ArrowLeft');avanzar(1/60);teclas.clear();prepararCerro();
  for(const k of ['sueloParamo','sueloCarretera'])if(enLaUnion.has(k))assert.ok(uso().has(k),k+' se conserva al girar');
  // Nunca todo el arte del Cerro a la vez.
  const todas=Object.keys(${JSON.stringify(Object.keys(registro))}.reduce((a,k)=>(a[k]=1,a),{}));
  for(let x=2;x<=258;x+=4){estado.x=x;centrarCamara();prepararCerro();assert.ok(!todas.every(k=>uso().has(k)),'en '+x)}
  // Una pieza que falla deja su respaldo provisional y el juego sigue: la composición del este no la necesita.
  recursos.imagen=()=>null;const g=${grabadora()};globalThis.Path2D=class{};estado.x=230;centrarCamara();
  ambientesEste(g);sueloCerro(g,H*.3);assert.ok(g.llamadas.length>0)
 })()`)
});
test('El suelo del este entra con un fundido de doce unidades u²(3−2u) y la arboleda cambia de banda con el ambiente',()=>{
 const registro={sueloTurbera:{src:'a/t.webp',ancho:512,alto:512,capitulos:[]},arboledaTurbera:{src:'a/at.webp',ancho:1100,alto:200,lineaHorizonte:161,capitulos:[]}};
 mundo(844,390,{},{registro}).run(`(()=>{
  globalThis.Path2D=class{};iniciar(R('parque'),true);cam.x=cam.y=0;
  // Pesos de la mezcla: cero seis unidades antes, la mitad en el límite y uno seis unidades después.
  for(const d of [100,140,180,220]){
   assert.equal(pesoAmbiente(d-6,d),0);assert.ok(Math.abs(pesoAmbiente(d,d)-.5)<1e-12);assert.equal(pesoAmbiente(d+6,d),1);
   for(let u=d-6;u<d+6;u+=.5){const q=(u-d+6)/12;assert.ok(Math.abs(pesoAmbiente(u,d)-q*q*(3-2*q))<1e-12);assert.ok(pesoAmbiente(u+.5,d)>=pesoAmbiente(u,d))}
  }
  const img={};recursos.imagen=k=>recursos.entrada(k)?img:null;
  const g=${grabadora()},alfas=[];let actual=1;
  const proxy=new Proxy(g,{get:(t,k)=>t[k],set:(t,k,v)=>{if(k==='globalAlpha')alfas.push([v,t.llamadas.length]);t[k]=v;return true}});
  sueloCerro(proxy,H*.3);
  // La turbera entra con 24 franjas de media unidad y después una sola pasada hasta el borde del mundo.
  const rect0=g.llamadas.filter(l=>l[0]==='rect');assert.ok(Math.abs(rect0[0][1]-X(94))<1e-6,'empieza seis unidades antes');
  const pat=g.llamadas.filter(l=>l[0]==='createPattern'&&l[1]===img);assert.ok(pat.length>=25,'la textura con su opacidad');
  // La arboleda del parque se desvanece donde entra la de la turbera.
  const b=${grabadora()};const c=escenas.parque.capas.find(c=>c.id==='arboleda');
  const Wp=W;W=W+camMax()*.6;try{pintarCapa(b,c,{horizonte:.245,rng:semillaAzar(1),tema:escenas.parque.paleta,colores:escenas.parque.colores},0)}finally{W=Wp}
  assert.ok(b.llamadas.some(l=>l[0]==='=globalCompositeOperation'&&l[1]==='destination-out'),'fundido de salida de la banda del parque');
  assert.ok(b.llamadas.some(l=>l[0]==='drawImage'&&l[1]===img),'la banda de la turbera');
  // En el capítulo 2 la arboleda y el suelo siguen como siempre.
  iniciar(R('senderos'));const s=${grabadora()};pintarCapa(s,c,{horizonte:.245,rng:semillaAzar(1),tema:escenas.parque.paleta,colores:escenas.parque.colores},0);
  assert.ok(!s.llamadas.some(l=>l[0]==='=globalCompositeOperation'));
  const s2=${grabadora()};sueloCerro(s2,H*.3);assert.equal(s2.llamadas.length,0);
  const s3=${grabadora()};ambientesEste(s3);assert.equal(s3.llamadas.length,0,'la capa del este no dibuja nada en el capítulo 2')
 })()`)
});
test('El Cerro de día y de noche, en Peques y en Grandes, y con Reducir el movimiento; Aventura conserva sus encuadres',()=>{
 for(const peques of [true,false])mundo(844,390).run(`(()=>{
  datos.peques=${peques};iniciar(R('parque'),true);esperaCamino=1e9;
  // Cruzar un límite no cambia la hora: un solo reloj de 84 segundos para todo el Cerro.
  tiempoLibre=40;estado.x=98;estado.y=50;centrarCamara();const noche=esNoche();
  teclas.add('ArrowRight');sim(1);teclas.clear();assert.equal(nombreLugar(),'La turbera');
  assert.ok(Math.abs(tiempoLibre-41)<1e-6);assert.equal(esNoche(),noche);
  tiempoLibre=60;assert.equal(esNoche(),true);estado.x=139;teclas.add('ArrowRight');sim(1);teclas.clear();
  assert.equal(nombreLugar(),'El páramo');assert.equal(esNoche(),true,'sigue de noche al cambiar de ambiente');
  // Con Reducir el movimiento la cámara salta por tramos y el paseo guiado sigue funcionando.
  datos.reducir=true;estado.x=150;centrarCamara();const fija=cam.x;estado.x+=.4;centrarCamara(1/60);assert.equal(cam.x,fija);
  assert.ok(irA('carretera'));for(let n=0;n<60*80&&viaje;n++)avanzar(1/60);assert.equal(nombreLugar(),'La carretera');datos.reducir=false;
  // Los capítulos de Aventura siguen con su encuadre: el 2 mide cinco pantallas; los demás, una en Peques y tres en Grandes.
  for(const r of aventura){iniciar(rutas.indexOf(r));assert.equal(anchoMundo(),r.id==='senderos'?5:${peques}?1:3,r.id);assert.equal(escalaX(),100);
   assert.equal(nombreLugar(),r.id==='senderos'?'Los senderos':r.nombre)}
  iniciar(R('senderos'));teclas.add('ArrowRight');sim(20);teclas.clear();assert.ok(estado.x<=97+1e-9,'el capítulo 2 conserva su límite este')
 })()`)
});
test('El mapa del Cerro muestra los siete ambientes y la posición real, y abrirlo, cerrarlo o girar la pantalla no mueve a la danta',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(R('parque'),true);estado.x=205;estado.y=44;estado.dir=-1;centrarCamara();
  const textos=[];const parrafoReal=parrafo,botonReal=boton;parrafo=t=>{textos.push(t)};
  const botones=[];boton=(t,fn)=>{botones.push([t,fn])};
  const antes=JSON.stringify([estado.x,estado.y,estado.dir]);
  plano();
  assert.ok(textos.some(t=>/Estás en la carretera/.test(t)));
  assert.deepEqual(botones.slice(0,7).map(b=>b[0]),ambientesCerro.map(a=>a.nombre),'el mapa nombra los lugares sin los números de los capítulos');
  assert.ok(botones.some(b=>b[0]==='Paseo guiado'));
  assert.equal(JSON.stringify([estado.x,estado.y,estado.dir]),antes);
  // Elegir el robledal: se cierra el mapa y la danta camina hacia el oeste.
  botones[0][1]();assert.equal(panel.open,false);assert.ok(viaje);avanzar(1/60);assert.ok(estado.x<205);
  canvas.clientWidth=844;canvas.clientHeight=390;const x=estado.x;reajustar();assert.equal(estado.x,x);assert.ok(viaje,'girar no corta la caminata');
  parrafo=parrafoReal;boton=botonReal;
  // El croquis cabe en un lienzo pequeño: a lo sumo 680 × 245 píxeles CSS con densidad 2.
  assert.ok(Math.min(680,390-32)*Math.max(150,Math.min(680,390-32)*.36)*4*4<2.7*1048576)
 })()`)
});

test('La luz de Vida libre enlaza el alba, la mañana, la tarde y la noche sin un salto de color',()=>{
 mundo(390,844).run(`(()=>{
  const fases=[0,19,38,60].map(luzDelCerro);
  assert.equal(fases[0].alba,1);assert.equal(fases[0].sol,1);
  assert.equal(fases[1].alba+fases[1].tarde+fases[1].noche,0);
  assert.equal(fases[2].tarde,1);assert.equal(fases[3].noche,1);assert.equal(fases[3].sol,0);
  for(let n=0;n<=CICLO_LIBRE*10;n++){
   const t=n/10,a=luzDelCerro(t),b=luzDelCerro(t-.1),c=luzDelCerro(t+CICLO_LIBRE);
   for(const k of ['alba','tarde','noche','sol']){
    assert.ok(a[k]>=0&&a[k]<=1,k+' dentro del intervalo');
    assert.ok(Math.abs(a[k]-b[k])<.03,k+' fundido suave');
    assert.ok(Math.abs(a[k]-c[k])<1e-10,k+' un solo reloj')
   }
  }
  iniciar(R('parque'),true);tiempoLibre=83.75;panel.open=true;avanzar(.5);
  assert.equal(tiempoLibre,83.75);panel.open=false;avanzar(.5);guardar();
  assert.equal(datos.paseo.reloj,.25);
  const luz=luzDelCerro(tiempoLibre);iniciar(R('parque'),true);
  assert.deepEqual(luzDelCerro(tiempoLibre),luz)
 })()`)
});
test('El cielo queda detrás del terreno, la bruma detrás de la danta y el cambio de hora reutiliza la franja',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);listo=true;datos.ciclo=true;
  const g=${grabadora()},ll=g.llamadas;
  for(const k of ['save','restore','translate','setTransform','fillRect','beginPath','ellipse','fill','drawImage','createLinearGradient','createRadialGradient'])ctx[k]=g[k];
  const crear=document.createElement;let lienzos=0;
  document.createElement=k=>{const c=crear(k);if(k==='canvas'){lienzos++;c.getContext=()=>${grabadora()}}return c};
  mosaico.grupos=[{}];dibujarMosaico=()=>ll.push(['teselas']);capasDinamicas=()=>{};partida=()=>ll.push(['personajes']);
  const pintarHora=t=>{ll.length=0;tiempoLibre=t;pintarConLuz();return ll.slice()};
  const bruma=q=>q[0]==='drawImage'&&q[1]?.width===512&&q[1]?.height===80;
  let a=pintarHora(60);
  const suelo=a.findIndex(p=>p[0]==='teselas'),danta=a.findIndex(p=>p[0]==='personajes');
  assert.ok(suelo>0&&danta>suelo);
  assert.ok(a.some((q,i)=>q[0]==='ellipse'&&q[3]>10&&i<suelo),'luna antes del terreno');
  assert.ok(a.some(bruma)&&a.every((q,i)=>!bruma(q)||(i>suelo&&i<danta)));
  assert.equal(lienzos,2);assert.equal(pintarHora(38).filter(q=>q[0].startsWith('create')).length,0);
  const posicion=t=>pintarHora(t).findLast(q=>q[0]==='translate'&&q[1]>0).slice(1);
  assert.deepEqual(posicion(CICLO_LIBRE-.001),posicion(0),'el sol reaparece por el mismo lado');
  const brumas=t=>pintarHora(t).filter(bruma).map(q=>q.slice(2));
  assert.notDeepEqual(brumas(1),brumas(7));
  datos.reducir=true;assert.deepEqual(brumas(1),brumas(7));assert.deepEqual(posicion(1),posicion(19));
  a=pintarHora(60);assert.ok(!a.slice(a.findIndex(q=>q[0]==='personajes')).some(q=>q[0]==='ellipse'),'sin luciérnagas');
  datos.ciclo=false;assert.deepEqual(pintarHora(1),pintarHora(65));assert.ok(!pintarHora(0).some(bruma));
  datos.ciclo=true;iniciar(R('senderos'));assert.ok(!pintarHora(60).some(bruma),'sin cambios en Aventura');
  assert.equal(lienzos,2)
 })()`)
});
test('El recorte del fondo del Cerro usa píxeles enteros del lienzo y se omite con la cámara al fondo del mundo',()=>{
 for(const [w,h] of [[1363,936],[390,844]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);listo=true;datos.ciclo=true;
  // Una densidad no entera deja la última columna a medio cubrir: el recorte tiene que abarcarla entera.
  dpr=1.6798;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  const g=${grabadora()},ll=g.llamadas;
  for(const k of ['save','restore','translate','setTransform','fillRect','beginPath','rect','clip','moveTo','lineTo','stroke','ellipse','fill','drawImage','createLinearGradient','createRadialGradient'])ctx[k]=g[k];
  const crear=document.createElement;document.createElement=k=>{const c=crear(k);if(k==='canvas')c.getContext=()=>${grabadora()};return c};
  dibujarMosaico=()=>ll.push(['teselas']);capasDinamicas=()=>{};partida=()=>ll.push(['personajes']);
  mosaico.base={inicio:H*.4,y:H*.35};
  const pintarCon=(alto,y)=>{cam.y=y;mosaico.grupos=[{f:.3},{f:1,alto}];ll.length=0;tiempoLibre=19;pintarConLuz();return ll.slice(0,ll.findIndex(q=>q[0]==='teselas'))};
  const fondoEntero=q=>q[0]==='drawImage'&&q[1]===fondo&&q.length===6&&q[4]===W&&q[5]===H;
  let a=pintarCon(H*3,0);
  const visible=clamp(inicioSuelo(mosaico.base)+4,0,H),r=a.find(q=>q[0]==='rect');
  assert.deepEqual(r,['rect',0,0,canvas.width,Math.ceil(visible*dpr)],'recorte en píxeles enteros y a todo el ancho del lienzo');
  assert.ok(a.findIndex(q=>q[0]==='clip')<a.findIndex(fondoEntero),'el fondo se dibuja entero dentro del recorte');
  assert.ok(!a.some(q=>q[0]==='drawImage'&&q[1]===fondo&&q.length>6),'sin rectángulo de origen');
  // Con la cámara al fondo, la última fila del terreno queda a medio cubrir y el fondo va entero, sin recorte.
  a=pintarCon(H+600+2,600);
  assert.ok(a.some(fondoEntero)&&!a.some(q=>q[0]==='clip'));
  // Fuera de Vida libre no hay recorte.
  iniciar(R('senderos'));a=pintarCon(H*3,0);assert.ok(a.some(fondoEntero)&&!a.some(q=>q[0]==='clip'))
 })()`)
});

test('La lluvia llega por tramos suaves, con un claro entre chubascos y hojas húmedas al escampar',()=>{
 mundo(390,844).run(`(()=>{
  for(const dia of [0,1,2]){
   for(const x of [2,30,71,100,132,140,180,220,258]){
    let maxima=0,cortes=0,antes=null;
    for(let i=0;i<=840;i++){
     const t=i/10,c=climaDelCerro(t,dia,x);
     if(!i||i===840)assert.equal(c,null);
     for(const k of ['gotas','nube','hojas']){
      const v=c?.[k]||0;
      assert.ok(v>=0&&v<=1);
      assert.ok(Math.abs(v-(antes?.[k]||0))<.07,'entrada y salida graduadas');
      assert.ok(Math.abs(v-(climaDelCerro(t,dia,x+.01)?.[k]||0))<.001,'sin salto al cruzar de ambiente')
     }
     if(c?.gotas&&!antes?.gotas)cortes++;
     maxima=Math.max(maxima,c?.gotas||0);antes=c
    }
    assert.ok(maxima>.98&&cortes>=3)
   }
  }
  assert.equal(climaDelCerro(11,0,80).gotas,0);
  assert.ok(climaDelCerro(14,0,80).gotas<climaDelCerro(22,0,80).gotas);
  const fin=climaDelCerro(36,0,80);assert.equal(fin.gotas+fin.nube,0);assert.ok(fin.hojas>0);
  assert.equal(climaDelCerro(56,0,80),null);assert.ok(climaDelCerro(56,1,80).gotas>.9)
 })()`)
});
test('El clima comparte la pausa y el guardado de Vida libre, sin tocar Aventura ni exigir un día guardado',()=>{
 const key='huellas.explora.2',almacen={};
 mundo(390,844,almacen).run(`(()=>{
  iniciar(R('despertar'));guardar();const a=JSON.stringify(datos.partida);
  iniciar(R('parque'),true);estado.x=80;tiempoLibre=CICLO_LIBRE+56.25;
  assert.equal(diaDelCerro(),1);panel.open=true;avanzar(1);panel.open=false;
  assert.equal(tiempoLibre,CICLO_LIBRE+56.25);
  guardar();assert.equal(datos.paseo.reloj,56.25);assert.equal(datos.paseo.dia,1);
  assert.equal(JSON.stringify(datos.partida),a)
 })()`);
 mundo(844,390,almacen).run(`(()=>{
  iniciar(R('parque'),true);assert.equal(!!datos.lluvia,true);assert.equal(tiempoLibre,56.25);
  assert.equal(diaDelCerro(),1);assert.ok(climaDelCerro(tiempoLibre,diaDelCerro(),estado.x).gotas>.9);
  tiempoLibre=168.75;guardar();assert.equal(datos.paseo.reloj,.75);
  assert.equal(datos.paseo.dia,undefined);datos.lluvia=false;guardar()
 })()`);
 mundo(390,844,almacen).run(`assert.equal(datos.lluvia,false);iniciar(R('parque'),true);assert.equal(diaDelCerro(),0)`);
 for(const dia of [undefined,-2,10,2.5,'2',true])mundo(390,844,{[key]:JSON.stringify({paseo:{v:2,x:80,y:36,reloj:15,dia}})})
  .run(`iniciar(R('parque'),true);assert.equal(tiempoLibre,15);assert.equal(diaDelCerro(),0)`)
});
test('Llueve detrás de la danta, las ondas quedan dentro de la charca y no hay lluvia en Aventura ni con movimiento reducido',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);listo=true;datos.ciclo=true;datos.lluvia=true;datos.reducir=false;
  const g=${grabadora()},ll=g.llamadas;
  for(const k of ['save','restore','translate','setTransform','fillRect','beginPath','ellipse','fill','drawImage','moveTo','lineTo','stroke','createLinearGradient','createRadialGradient'])ctx[k]=g[k];
  const crear=document.createElement;let lienzos=0;
  document.createElement=k=>{const c=crear(k);if(k==='canvas'){lienzos++;c.getContext=()=>${grabadora()}}return c};
  mosaico.grupos=[{}];dibujarMosaico=()=>ll.push(['suelo']);capasDinamicas=()=>{};partida=()=>ll.push(['danta']);
  const mirar=t=>{ll.length=0;tiempoLibre=t;pintarConLuz();return ll.slice()};
  const trazos=a=>a.filter(q=>q[0]==='lineTo'),ondas=a=>a.filter(q=>q[0]==='ellipse'&&q[3]<20&&q[4]<q[3]);
  estado.x=131.6;estado.y=76;centrarCamara();
  const z=zonaCharcaCerro(),a=mirar(23.5);
  assert.ok(ondas(a).length>0&&trazos(a).length>trazos(mirar(15.5)).length);
  const piso=a.findIndex(q=>q[0]==='suelo'),danta=a.findIndex(q=>q[0]==='danta');
  assert.ok(piso>=0&&danta>piso);
  for(let i=0;i<12;i++){
   const b=mirar(23.4+i*.06);
   assert.ok(trazos(b).length<=192);
   assert.ok(!b.some(q=>q[0].startsWith('create')),'gradientes en caché');
   for(const q of [...ondas(b),...trazos(b)])assert.ok(b.indexOf(q)>b.findIndex(j=>j[0]==='suelo')&&b.indexOf(q)<b.findIndex(j=>j[0]==='danta'));
   for(const [,x,y,rx,ry] of ondas(b))assert.ok(Math.hypot((x-z.cx)/z.a,(y-z.cy)/z.b)+Math.max(rx/z.a,ry/z.b)<1,'dentro del agua')
  }
  assert.equal(lienzos,2,'solo se necesitan las superficies ya usadas por la luz');
  datos.ciclo=false;assert.ok(trazos(mirar(23.5)).length>0,'la lluvia se regula por separado');
  estado.x=79;estado.y=36;centrarCamara();assert.equal(ondas(mirar(22)).length,0);
  datos.lluvia=false;const seco=mirar(22);assert.equal(trazos(seco).length,0);
  datos.lluvia=true;datos.reducir=true;assert.deepEqual(mirar(22),seco);
  datos.reducir=false;iniciar(R('senderos'));assert.equal(trazos(mirar(22)).length,0);assert.equal(lienzos,2)
 })()`)
});
test('La lluvia no moja: bajo el aguacero el suelo seco no sacude a la danta y la charca sigue con una sola sacudida',()=>{
 mundo(844,390).run(`(()=>{
  iniciar(R('parque'),true);esperaCamino=1e9;datos.lluvia=true;datos.reducir=false;
  let sacudidas=0;const real=sacudirDanta;sacudirDanta=()=>{const r=real();if(r)sacudidas++;return r};
  // Primer día del paseo, en pleno aguacero sobre la turbera.
  tiempoLibre=23.5;estado.x=118;estado.y=40;centrarCamara();
  assert.ok(climaDelCerro(tiempoLibre%CICLO_LIBRE,diaDelCerro(),estado.x).gotas>.5,'llueve');
  for(let n=0;n<60*4;n++){teclas.add(n<120?'ArrowRight':'ArrowLeft');avanzar(1/60)}teclas.clear();sim(1);
  assert.ok(climaDelCerro(tiempoLibre%CICLO_LIBRE,diaDelCerro(),estado.x).gotas>.3,'sigue lloviendo');
  assert.equal(sacudidas,0,'la lluvia no cuenta como baño');
  // La charca: la misma regla con y sin lluvia.
  const niveles=()=>[[131.6,76],[128,76],[135,74],[118,40]].map(([x,y])=>{estado.x=x;estado.y=y;return nivelCharca()});
  const conLluvia=niveles();datos.lluvia=false;assert.deepEqual(niveles(),conLluvia);datos.lluvia=true;
  tiempoLibre=23.5;estado.x=124;estado.y=76;centrarCamara();sim(.5);
  let entro=false;for(let n=0;n<60*6;n++){teclas.add('ArrowRight');avanzar(1/60);entro||=nivelCharca()>.9}
  teclas.clear();sim(2);assert.ok(entro);assert.equal(sacudidas,1,'una sola sacudida al salir de la charca');
  sacudirDanta=real
 })()`)
});

test('El viento conserva la fase al completar la vuelta, se propaga y se amortigua con suavidad',()=>{
 mundo(390,844).run(`(()=>{
  const b=brisaCerro,valor=(t,x,g=0,r=0)=>b.soplo(b.actualizar(t,{gotas:g}),x,r);
  assert.equal(b.soplo(null,12),0);
  let suma=0,mojado=0,distancia=0,retardo=0;
  for(let i=0;i<840;i++){
   const t=i/10,s=valor(t,161),a=valor(t,161,1);
   assert.ok(a>=-1&&a<.5&&s>=-1&&s<.5);
   assert.ok(Math.abs(a-valor(t+84,161,1))<1e-11);
   assert.ok(Math.abs(a-valor(t+.01,161,1))<.025);
   suma+=s;mojado+=a;distancia+=Math.abs(s-valor(t,148));retardo+=Math.abs(s-valor(t,161,0,.35))
  }
  assert.ok(mojado<suma-100&&distancia>80&&retardo>30);
  assert.ok(Math.abs(valor(0,12,0,.3)-valor(83.7,12))<1e-11)
 })()`)
});
test('La brisa mueve solo piezas del veterano aprobado, reutiliza las máscaras y admite arte pendiente',()=>{
 mundo(390,844).run(`(()=>{
  let n=0;globalThis.Path2D=class{constructor(d){this.d=d;n++}};
  const g=${grabadora()},b=brisaCerro,v=b.actualizar(3,{gotas:1}),img={},e={ancho:670,alto:540,version:2,ancla:[.42,1]};
  const ver=()=>b.veterano(g,156,620,240,12,v);
  recursos.imagen=()=>null;assert.equal(ver(),false);
  recursos.imagen=k=>k==='robleVeterano'?img:null;
  recursos.entrada=()=>e;e.version=1;assert.equal(ver(),false);e.version=2;
  e.ancho=671;assert.equal(ver(),false);e.ancho=670;
  assert.equal(b.veterano(g,156,620,240,12,null),false);
  assert.equal(n,0);assert.equal(g.llamadas.length,0);
  assert.ok(ver());const paso=g.llamadas.slice();b.actualizar(5,null);assert.ok(ver());assert.equal(n,4);
  assert.deepEqual(paso.filter(l=>l[0]==='translate').slice(0,2),[['translate',156,620],['translate',-670*.42,-540]]);
  assert.equal(paso.filter(l=>l[0]==='rotate').length,3);
  assert.ok(paso.filter(l=>l[0]==='drawImage').every(l=>l[1]===img));
  assert.equal(paso.filter(l=>l[0]==='save').length,paso.filter(l=>l[0]==='restore').length);
  assert.notDeepEqual(paso.filter(l=>l[0]==='rotate'),g.llamadas.slice(paso.length).filter(l=>l[0]==='rotate'))
 })()`)
});
test('El viento respeta el pie, espejo, sombra y selección de matas del páramo y la turbera',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);const plantas=plantasCerro(),copia=JSON.stringify(plantas);
  assert.ok(matasMoviles.size>1&&matasMoviles.size<plantas.length/2);
  assert.ok([...matasMoviles].every(p=>plantas.includes(p)&&['pajonalParamo','helechoTurbera'].includes(p[0])));
  let llamadas=[];recursos.imagen=()=>true;arte=(g,...a)=>llamadas.push(a);
  for(const [x,y,k] of [[158,41,'pajonalParamo'],[131.6,76,'helechoTurbera']]){
   estado.x=x;estado.y=y;centrarCamara();
   llamadas=[];pintarMatas(null);const fijas=llamadas;
   assert.ok(fijas.some(l=>l[0]===k));assert.ok(fijas.every(l=>l[5]===0));
   llamadas=[];const v=brisaCerro.actualizar(22,{gotas:1});pintarMatas(v);
   assert.deepEqual(llamadas.map(l=>l.slice(0,5)),fijas.map(l=>l.slice(0,5)));
   for(const [clave,px,py,h,f,a] of llamadas){
    const p=plantas.find(p=>p[0]===clave&&X(p[1])===px&&Y(p[2])===py);
    assert.ok(p&&matasMoviles.has(p));
    assert.equal(f?-a:a,(clave==='pajonalParamo'?.157:.089)*brisaCerro.soplo(v,p[1],p[2]*.004))
   }
  }
  assert.equal(plantasCerro(),plantas);assert.equal(JSON.stringify(plantas),copia)
 })()`)
});
test('La gota se mueve con el helecho y se desprende de la hoja sin arrastrarse con ella',()=>{
 mundo(390,844).run(`(()=>{
  const b=brisaCerro,q={x:168,y:550},ll=[];
  assert.equal(b.separar(1,200,620,80),false);assert.equal(b.separar(6,200,620,80),true);
  arte=(g,...a)=>ll.push(a);
  const tomar=(t,u)=>{b.frente(b.actualizar(t,{gotas:1}));const p=b.punta(6,q,u);return [p.px,p.py]};
  const [x,y]=tomar(22,.89);assert.ok(Math.abs(x-q.x)>.1);
  assert.ok(Math.abs(Math.hypot(x-200,y-620)-Math.hypot(32,70))<1e-8);
  const [a,c]=tomar(22+.07/(.31+.027*6),.96);
  assert.ok(Math.abs(a-x)+Math.abs(c-y)<1e-8);
  b.frente(null);assert.equal(b.punta(6,q),q);assert.ok(ll.every(m=>m[0]==='fern2'&&m[1]===200&&m[2]===620));
  assert.equal(Math.abs(ll.at(-1)[5]),0)
 })()`)
});
test('El viento es independiente de la lluvia y se apaga en Aventura y con movimiento reducido',()=>{
 const almacen={};
 mundo(390,844,almacen).run(`(()=>{
  iniciar(R('parque'),true);listo=true;datos.ciclo=datos.lluvia=datos.reducir=false;
  const g=${grabadora()};for(const k of ['setTransform','drawImage','save','restore','fillRect','translate'])ctx[k]=g[k];
  mosaico.grupos=[{}];luzCerro.cielo=dibujarMosaico=capasDinamicas=()=>{};
  const vistas=[];partida=v=>vistas.push(!!v);
  assert.equal(datos.viento,true);pintarConLuz();
  datos.reducir=true;pintarConLuz();
  datos.reducir=false;libre=false;pintarConLuz();
  libre=true;datos.viento=false;pintarConLuz();
  assert.deepEqual(vistas,[true,false,false,false]);guardar()
 })()`);
 mundo(844,390,almacen).run('assert.equal(datos.viento,false)')
});

test('Vuelo · el quetzal se impulsa, gira dos veces, recoge las patas y apoya antes de que termine la cola',()=>{
 mundo(390,844).run(`(()=>{
  const plan=quetzal.viaje;
  assert.equal(plan(0),null);assert.equal(plan(6),null);
  let antes,giros=0,rumbo=1,der=0,izq=0;
  for(let i=0;i<=420;i++){
   const t=2+i/100,q=plan(t);
   if(!q)continue;
   if(!q.aire){assert.equal(q.x,0);assert.equal(q.y,0);assert.equal(q.angulo,0);assert.equal(q.recoge,0)}
   else assert.ok(q.y<0);
   if(q.lado*rumbo<0){giros++;rumbo=-rumbo}
   if(antes)assert.ok(Math.hypot(q.x-antes.x,q.y-antes.y)<7,'sin salto de trayectoria');
   der=Math.max(der,q.x);izq=Math.min(izq,q.x);antes=q
  }
  assert.equal(giros,2);assert.ok(der>190&&izq< -85);
  assert.ok(plan(2.4).flex>.95);assert.equal(plan(2.5).aire,false);
  assert.equal(plan(3.6).recoge,1);assert.equal(plan(4.99).aire,true);
  assert.equal(plan(5).aire,false);assert.ok(plan(5).cola>.5);
  assert.ok(plan(5.09).flex>.8);assert.ok(plan(5.48).cola>0);
  assert.ok(Math.abs(plan(5.93).cola)<.001)
 })()`)
});
test('Vuelo · el pico sigue el centro de la dalia en ambas tomas, incluso cuando cambian las alas',()=>{
 mundo(390,844).run(`(()=>{
  const pos=colibriCerro.visita(0);let n=0,picos=0,antes;
  assert.equal(pos.alas,0);assert.equal(pos.aire,0);
  for(let i=0;i<=840;i++){
   const q=colibriCerro.visita(i/100);
   if(q.aire===0){assert.equal(q.x,pos.x);assert.equal(q.y,pos.y);assert.equal(q.angulo,pos.angulo)}
   if(antes)assert.ok(Math.hypot(q.x-antes.x,q.y-antes.y)<1.7);
   if(q.toma===1){
    n++;if(antes.toma<1)picos++;
    const c=Math.cos(q.angulo),s=Math.sin(q.angulo);
    const x=q.x+.24*(121*c+72*s),y=q.y+.24*(121*s-72*c);
    assert.ok(Math.hypot(x+4,y+89)<1e-9,'punta de hum2 en (-4, -89)')
   }
   antes=q
  }
  assert.equal(picos,2);assert.ok(n>140);
  assert.ok(colibriCerro.visita(3.12).batir!==colibriCerro.visita(3.18).batir)
 })()`)
});
test('Vuelo · se tocan las aves en el aire sin mover el objetivo, la percha ni la flor',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);datos.reducir=false;
  // La segunda dalia del claro, donde la pone el terreno.
  const DALIA=lugaresParque.find(o=>o[0]==='otra');
  for(const id of ['ave','otra']){
   const q=id==='ave';
   estado.x=q?21.3:DALIA[2]+1;estado.y=q?20:DALIA[3]+3;centrarCamara();
   const o=objetos().find(o=>o.id===id),fijo=[o.x,o.y,o.cx,o.w,o.h];
   for(const t of [1.63,2.6,3.12,3.49,4.21,4.79,5,5.6]){
    tiempoLibre=t;const v=aveDelCerro(o);
    const p=objetos().find(p=>p.id===id);
    assert.deepEqual([p.x,p.y,p.cx,p.w,p.h],fijo);
    assert.equal(encontrar(o.x,o.y-.46*o.h)?.id,id);
    if(!v)continue;
    const x=q?o.x+v.x*o.h/172:o.x+o.h/108*v.x;
    const y=q?o.y-o.h*.475+(v.y-35)*o.h/172:o.y+o.h/108*(v.y-11);
    assert.equal(encontrar(x,y)?.id,id);
    if(q&&t===3.12){observar();ir(x,y,true);assert.ok(datos.album.includes('quetzal'))}
    if(!q&&t===1.63){ir(x,y,true);assert.deepEqual([destino.x,destino.y,destino.id],[DALIA[2],DALIA[3],'otra']);dejarControl()}
   }
  }
 })()`)
});
test('Vuelo · pausa, giro y guardado recuperan la misma fase, sin modificar la partida de Aventura',()=>{
 const db={};
 const uno=mundo(390,844,db);uno.run(`(()=>{
  iniciar(R('despertar'));guardar();const a=JSON.stringify(datos.partida);
  iniciar(R('parque'),true);tiempoLibre=87.125;
  const objeto=id=>objetos().find(o=>o.id===id);
  const q=aveDelCerro(objeto('ave'));assert.ok(q.aire);
  panel.open=true;avanzar(.35);panel.open=false;
  assert.deepEqual(aveDelCerro(objeto('ave')),q);
  guardar();assert.equal(datos.paseo.reloj,3.125);assert.equal(JSON.stringify(datos.partida),a)
 })()`);
 mundo(844,390,db).run(`(()=>{
  iniciar(R('parque'),true);assert.equal(tiempoLibre,3.125);
  const o=id=>objetos().find(o=>o.id===id);
  assert.deepEqual(aveDelCerro(o('ave')),quetzal.viaje(3.125));
  assert.deepEqual(aveDelCerro(o('otra')),colibriCerro.visita(3.125));
  for(const t of [0,42,84,168]){tiempoLibre=t;assert.equal(aveDelCerro(o('ave')),null);assert.equal(aveDelCerro(o('otra')).aire,0)}
 })()`)
});
test('Vuelo · el descanso nocturno y Reducir el movimiento respetan los otros modos',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(R('parque'),true);
  const o=id=>objetos().find(o=>o.id===id),q=o('ave'),h=o('otra');
  datos.ciclo=true;tiempoLibre=45.125;
  assert.equal(aveDelCerro(q),null);assert.equal(aveDelCerro(h).alas,0);
  datos.ciclo=false;assert.ok(aveDelCerro(q).aire);assert.equal(aveDelCerro(h).toma,1);
  datos.reducir=true;
  for(let t=0;t<85;t+=.25){
   tiempoLibre=t;assert.equal(aveDelCerro(q),null);assert.deepEqual(aveDelCerro(h),colibriCerro.visita(0))
  }
  datos.reducir=false;
  for(const ruta of ['despertar','senderos','robledal','paramo']){
   iniciar(R(ruta));tiempoLibre=3.125;assert.equal(aveDelCerro(q),null);assert.equal(aveDelCerro(h),null)
  }
 })()`)
});
test('Vuelo · un solo árbol o una sola horqueta, y las dos alas del colibrí con y sin máscaras',()=>{
 mundo(390,844).run(`(()=>{
  globalThis.Path2D=class{constructor(d){this.d=d}};iniciar(R('parque'),true);
  const g=${grabadora()},ll=g.llamadas;
  for(const k of ['save','restore','translate','rotate','scale','beginPath','ellipse','fill','stroke','clip','drawImage'])ctx[k]=g[k];
  const o=id=>objetos().find(o=>o.id===id);
  estado.x=19;estado.y=22;centrarCamara();
  const propio=quetzal.rama;let ramas=0,arboles=0;
  quetzal.rama=(...v)=>{ramas++;propio(...v)};
  arte=(g,k)=>{if(k==='aguacatillo')arboles++};
  tiempoLibre=3.3;recursos.imagen=()=>null;pintarObjeto(o('ave'),tiempoLibre);
  assert.equal(ramas,1);assert.equal(arboles,0);
  recursos.imagen=k=>k==='aguacatillo'?{}:null;
  recursos.entrada=k=>k==='aguacatillo'?{ancho:480,alto:480,ancla:[.29,1],apoyoQuetzal:[338,298]}:null;
  for(const t of [2.45,3.1,4.6,5,5.3]){tiempoLibre=t;pintarObjeto(o('ave'),t)}
  assert.equal(ramas,1);assert.equal(arboles,5);
  assert.equal(ll.filter(a=>a[0]==='save').length,ll.filter(a=>a[0]==='restore').length);
  const v=colibriCerro.visita(3);
  ll.length=0;colibriCerro.pintar(g,0,0,108,v);
  assert.equal(ll.filter(a=>a[0]==='clip').length,3);
  assert.ok(ll.filter(a=>a[0]==='drawImage').every(a=>a[2]===atlas.hum2[0]));
  assert.equal(ll.filter(a=>a[0]==='save').length,ll.filter(a=>a[0]==='restore').length);
  globalThis.Path2D=undefined;let simple=0;arte=(g,k)=>{if(k==='hum2')simple++};
  colibriCerro.pintar(g,0,0,108,v);assert.equal(simple,1)
 })()`)
});

test('Móvil · resize conserva la ruta guiada y la caminata del mapa, incluso en pausa',()=>{
 for(const guiado of [true,false])mundo(390,844).run(`(()=>{
  iniciar(R('parque'),true);datos.reducir=false;esperaCamino=1e9;
  assert.ok(${guiado}?paseoGuiado():irA('paramo'));sim(.4);
  const v=viaje,d=destino,estadoAntes=()=>JSON.stringify([viaje,destino,estado.x,estado.y,tiempoLibre]);
  assert.ok(v&&d);
  for(const [w,h,pausa] of [[844,390,false],[390,844,true],[390,777,true]]){
   const previo=estadoAntes();panel.open=pausa;
   canvas.clientWidth=w;canvas.clientHeight=h;oyentes.resize();
   assert.equal(estadoAntes(),previo);assert.equal(viaje,v);assert.equal(destino,d);
   assert.equal($('detener').hidden,false);assert.equal(panel.open,pausa)
  }
  panel.open=false;const x=estado.x;sim(.5);assert.notEqual(estado.x,x);
  detenerViaje();oyentes.resize();assert.equal(viaje,null);assert.equal(destino,null);assert.equal($('detener').hidden,true)
 })()`)
});
test('Móvil · el giro suelta el dedo y las teclas sin inventar otro destino',()=>{
 mundo(390,844).run(`(()=>{
  iniciar(R('parque'),true);datos.mando='derecha';apuntar('pointerdown',32,0);
  teclas.add('d');sim(.1);assert.notEqual(mando.dedo,null);assert.notEqual(player.vx,0);
  oyentes.resize();assert.equal(mando.dedo,null);assert.equal(teclas.size,0);assert.equal(player.vx,0);
  datos.mando='tocar';ir(X(59),Y(70),false);assert.ok(destino);
  oyentes.resize();assert.equal(destino,null);assert.equal(viaje,null)
 })()`)
});
test('Móvil · un toque breve al quetzal se confirma al levantar el dedo aunque ya haya salido de ese punto',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])mundo(w,h).run(`(()=>{
  iniciar(R('parque'),true);datos.reducir=false;estado.x=W<H?21.3:23.8;estado.y=W<H?20:25;centrarCamara();
  const o=objetos().find(a=>a.id==='ave');let resueltos=0;
  for(const modo of ['tocar','derecha','izquierda'])for(const conLupa of [true,false]){
   datos.mando=modo;enfocar=conLupa;libreId='otra';let oido;
   inspeccion=z=>{oido=z?.id};
   for(let i=260;i<=476;i+=2){
    tiempoLibre=i/100;const q=aveDelCerro(o),x=o.x+q.x*o.h/172,y=o.y-.475*o.h+(q.y-35)*o.h/172;
    const e={isPrimary:true,pointerId:6,clientX:x,clientY:y,preventDefault(){}};
    if(encontrar(x,y)?.id!=='ave')continue;
    oido=null;canvas.events.pointerdown(e);assert.equal(oido,null);
    tiempoLibre+=.18;if(encontrar(x,y)?.id!=='ave')resueltos++;
    canvas.events.pointerup({...e,clientX:x+2});
    assert.equal(oido,'ave');assert.equal(destino,null)
   }
  }
  assert.ok(resueltos>0)
 })()`)
});
test('Móvil · la dalia sigue en su lugar y un arrastre o la cancelación del toque no capturan al ave',()=>{
 mundo(390,844).run(`(()=>{
  const DALIA=lugaresParque.find(o=>o[0]==='otra');
  iniciar(R('parque'),true);datos.reducir=false;estado.x=DALIA[2]+1;estado.y=DALIA[3]+3;centrarCamara();
  datos.mando='tocar';tiempoLibre=1.6;
  const o=objetos().find(a=>a.id==='otra'),v=aveDelCerro(o);
  const e={isPrimary:true,pointerId:9,clientX:o.x+o.h/108*v.x,clientY:o.y+o.h/108*(v.y-11),preventDefault(){}};
  for(const evento of ['pointercancel','lostpointercapture','resize']){
   canvas.events.pointerdown(e);assert.equal(arrastre.ave,'otra');
   canvas.events.pointerup({...e,pointerId:10});assert.equal(arrastre.id,9);
   if(evento==='resize')oyentes.resize();else canvas.events[evento](e);
   canvas.events.pointerup(e);assert.equal(arrastre,null);assert.equal(destino,null)
  }
  const lejos={...e,clientX:e.clientX+54};
  canvas.events.pointerdown(e);canvas.events.pointermove(lejos);canvas.events.pointerup(lejos);
  assert.equal(destino?.id,null);dejarControl();
  canvas.events.pointerdown(e);tiempoLibre+=.2;canvas.events.pointerup(e);
  assert.deepEqual([destino.id,destino.x,destino.y],['otra',DALIA[2],DALIA[3]]);
  canvas.events.lostpointercapture(e);assert.equal(destino.id,'otra')
 })()`)
});
test('Móvil · si un canto no responde se pausa y aparecen las pistas sin encimar otra voz',async()=>{
 const env=mundo(390,844);
 env.run(audioSimulado+`(()=>{
  datos.peques=false;alConcierto();concierto.alternarCantos();concierto.comenzar();
  for(let i=0;i<2;i++){concierto.elegir(concierto.correcta);concierto.siguiente()}
  Audio.prototype.play=function(){this.paused=false;sonidos.sonando++;sonidos.plays.push(this.src);return new Promise(()=>{})};
  const sec=JSON.stringify(concierto.correcta);
  concierto.escuchar();assert.equal(sonidos.sonando,1);assert.equal(concierto.pistasVisibles,false);
  const tarde=sonidos.creadas[0].onended;reloj.avanzar(8999);assert.equal(concierto.sinAudio,false);
  reloj.avanzar(1);assert.equal(sonidos.sonando,0);assert.equal(concierto.sonando,-1);
  assert.equal(concierto.sinAudio,true);assert.equal(concierto.pistasVisibles,true);
  tarde();reloj.avanzar(20000);assert.equal(sonidos.plays.length,1);assert.equal(JSON.stringify(concierto.correcta),sec);
  for(const ave of concierto.correcta)concierto.elegir(ave);
  assert.equal(estado.micro.resuelto,true);concierto.salir();assert.equal(concierto.voces,0)
 })()`);
 await tic()
});

// Se controla el orden de las descargas, incluso cuando el usuario ya cambió de vista.
function bancoRecursos(){
 const cuadros=[],pedidos=[],cerradas=[],avisos=[];
 const registro=Object.fromEntries([['sol','a'],['lago','a'],['nube','b'],['premio','album']].map(([k,id])=>[k,{capitulos:[id],src:k}]));
 class Imagen{
  set src(k){this.k=k;pedidos.push(this)}
  close(){cerradas.push(this.k)}
 }
 const r=vm.runInNewContext(readFileSync(join(dir,'recursos.js'),'utf8')+';recursos',{
  Image:Imagen,recursosArte:registro,escenas:{},requestAnimationFrame:f=>cuadros.push(f),console:{warn:()=>{}}
 });
 r.alCambiar(()=>avisos.push(1));
 const turno=()=>new Promise(ok=>setImmediate(ok));
 const terminar=async(k,bien=true)=>{
  await turno();const a=pedidos.find(q=>q.k===k&&!q.lista);assert.ok(a,'pedido '+k);
  a.lista=true;if(bien)a.onload();else a.onerror();await turno()
 };
 const pintar=()=>{for(const fn of cuadros.splice(0))fn()};
 return {r,cuadros,pedidos,cerradas,avisos,terminar,pintar,turno}
}
test('Carga del paseo · insignias y anticipos quedan aparte y dos imágenes visibles comparten un redibujo',async()=>{
 const {r,cuadros,avisos,terminar,pintar}=bancoRecursos();
 const fondos=r.preparar('a','b'),premios=r.pedir(['premio']);
 await terminar('premio');await terminar('nube');assert.equal(cuadros.length,0);
 assert.equal((await premios)[0],r.imagen('premio'));assert.ok(r.imagen('nube'));
 await terminar('sol');await terminar('lago');await fondos;
 assert.equal(cuadros.length,1);pintar();assert.equal(avisos.length,1);
 r.soltar(['premio']);assert.equal(r.imagen('premio'),null);assert.ok(r.imagen('nube'))
});
test('Carga del paseo · un cambio de escena descarta el aviso viejo y cierra la imagen que llegó tarde',async()=>{
 const {r,cerradas,avisos,terminar,pintar}=bancoRecursos();
 const a=r.usar(['sol','lago']);await terminar('sol');
 const b=r.usar(['nube']);pintar();assert.equal(avisos.length,0);
 await terminar('lago');await a;assert.deepEqual(cerradas,['sol','lago']);
 await terminar('nube');await b;pintar();assert.equal(avisos.length,1);
 assert.equal(r.imagen('lago'),null);assert.ok(r.imagen('nube'))
});
test('Carga del paseo · una vista cerrada durante la descarga no se apropia de la imagen al volver a abrir',async()=>{
 const {r,avisos,cerradas,terminar,pintar}=bancoRecursos();
 const viejo=r.pedir(['premio']);r.soltar(['premio']);const nuevo=r.pedir(['premio']);
 await terminar('premio');assert.equal((await viejo)[0],null);assert.equal(r.imagen('premio'),null);
 await terminar('premio');assert.equal((await nuevo)[0],r.imagen('premio'));assert.ok(r.retenida('premio'));
 r.soltar(['premio']);pintar();assert.deepEqual(cerradas,['premio','premio']);assert.equal(avisos.length,0)
});
test('Carga del paseo · al recuperar la conexión se reintenta solo lo fallido de la escena activa',async()=>{
 const {r,avisos,pedidos,terminar,pintar,turno}=bancoRecursos();
 const p=r.preparar('a','b');await terminar('sol',false);await terminar('nube',false);
 r.reintentar();r.reintentar();await turno();
 assert.deepEqual(pedidos.map(im=>im.k),['sol','lago','nube','sol']);
 await terminar('sol');await terminar('lago');await p;pintar();assert.equal(avisos.length,1);
 assert.ok(r.imagen('sol'));assert.ok(r.imagen('lago'));assert.equal(r.imagen('nube'),null);
 r.reintentar();await turno();assert.equal(pedidos.length,4);
 mundo(390,844).run("assert.equal(oyentes.online,recursos.reintentar)")
});
test('Carga del paseo · si el terreno tapa el cielo se compone solo el suelo y el fondo reaparece al subir',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`
  globalThis.Path2D=class{};iniciar(R('parque'),true);const lienzo=()=>${grabadora()};
  document.createElement=()=>{const g=lienzo();return {width:0,height:0,getContext:()=>g}};
  const esc=escenas.parque;reiniciarMosaico('parque',{home:false,i:estado.ruta,tema:esc.paleta,colores:esc.colores,horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H,semilla:esc.semilla});
  cam.y=0;dibujarMosaico(lienzo(),0);anticipar(1e9);
  const grupos=mosaico.grupos;
  assert.ok(grupos.at(-1).teselas.size>0);assert.ok(grupos.slice(0,-1).every(g=>!g.teselas.size));
  dibujarMosaico(lienzo(),H);
  for(const g of grupos){
   const [a,b,c,d]=rangoVisible(g);
   for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)assert.ok(g.teselas.has(i+','+j))
  }
  assert.ok(mosaico.bytes<=TOTAL_MAX)
 `)
});

test('La patrulla de Vida libre usa las cuatro identidades sin agregar objetivos ni alterar las visitas',()=>{
 for(const [w,h] of [[320,568],[421,768],[844,390]]){
  mundo(w,h).run(`
   datos.sonido=false;iniciar(R('parque'),true);
   const encontrados=new Set(),dibujos=[];
   const registro=JSON.stringify([visitantes,objetos().map(o=>o.id),datos.sellos,datos.album]);
   const terrenoReal=guiasCerro.campo;
   guiasCerro.campo=(_,clave,x,y)=>{encontrados.add(clave);dibujos.push([clave,x,y])};
   patrulla.cabana(ctx,150,180,0);
   assert.equal(dibujos[0][0],'gp_2_rubia');
   ctx.save=ctx.restore=()=>{};
   for(const [clave,u,v] of guardasDelCerro){
    estado.x=u;estado.y=v;centrarCamara();
    const lista=dibujablesCerro().filter(o=>o.x===X(u)&&o.y===Y(v));
    assert.equal(lista.length,1);lista[0].pintar();
    assert.deepEqual(dibujos.at(-1),[clave,X(u),Y(v)]);
    assert.ok(u<88.4||u>220)
   }
   assert.deepEqual([...encontrados].sort(),Object.values(guardas).map(a=>a.clave).sort());
   assert.equal(JSON.stringify([visitantes,objetos().map(o=>o.id),datos.sellos,datos.album]),registro);
   guiasCerro.campo=terrenoReal;
   iniciar(R('senderos'));assert.equal(dibujablesCerro().length,0)`)
 }
});

test('Las tarjetas y las fichas del álbum conservan los retratos, los retos y el diálogo usan las guías nuevas',()=>{
 mundo(390,844).run(`
  const peticiones=[];patrulla.animar=(_,clave,demora,tarjeta,campo)=>peticiones.push([clave,tarjeta,campo]);
  const lienzo=new Proxy({},{get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}});
  nodo=()=>({setAttribute(){},getContext:()=>lienzo});accion=arte=()=>{};datos.reducir=true;
  for(const [id,{clave}] of Object.entries(guardas)){
   personaje(id,{},true);ilustrarGuarda(id);personaje(id,{});ilustrarGuarda(id,id==='turistas'?'mirar':'reto');
   assert.deepEqual(peticiones.splice(0),[[clave,true,false],[clave,false,false],[clave,false,true],[clave,false,true]])
  }`)
});

test('El terreno reutiliza la pose y respeta Reducir el movimiento y la escala de los visitantes',()=>{
 mundo(421,768).run(`
  const pedidos=[],frames=[],pantalla=[];
  Object.defineProperty(Image.prototype,'src',{set(url){pedidos.push(url);this.onload()}});
  const pincel=new Proxy({drawImage:(...a)=>frames.push(a[1])},{get:(g,k)=>g[k]||(()=>{})});
  document.createElement=()=>({getContext:()=>pincel});sombra=()=>{};
  const pantallaG={drawImage:(_,x,y,w,h)=>pantalla.push([x,y,w,h])};
  datos.reducir=true;
  for(const {clave} of Object.values(guardas)){
   guiasCerro.campo(pantallaG,clave,90,147,.4);guiasCerro.campo(pantallaG,clave,90,147,7)
  }
  assert.deepEqual(pedidos,['equipo-campo.webp?v=1']);
  assert.deepEqual(frames,[0,330,660,990]);assert.equal(pantalla.length,8);
  for(const [x,y,w,h] of pantalla){
   assert.ok(Math.abs(x+165*w/320-90)<.001);
   assert.ok(Math.abs(y+440*h/452-147)<.001);
   assert.ok(Math.abs(h*380/452-90*S)<.001)
  }`)
});
test('Senderos curvos y charca, barro y laguna con la proporción de su dibujo en todas las pantallas',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768],[1363,936]])mundo(w,h).run(`
  iniciar(R('parque'),true);
  for(const l of [...terreno().trazados.senderos,...terreno().trazados.claro]){
   // La línea curva sale de sus puntos de control y conserva los extremos.
   assert.ok(l.control&&l.length===4*l.control.length,'curva');
   assert.deepEqual(l[0],l.control[0]);assert.deepEqual(l.at(-1),l.control.at(-1));
   // Ningún quiebre pasa de 35 grados entre tramos vecinos (antes había codos de 60 a 100).
   for(let i=1;i<l.length-1;i++){
    const a=Math.atan2((l[i][1]-l[i-1][1])*mundoH(),(l[i][0]-l[i-1][0])*uX()*100),b=Math.atan2((l[i+1][1]-l[i][1])*mundoH(),(l[i+1][0]-l[i][0])*uX()*100);
    let d=Math.abs(b-a);if(d>Math.PI)d=2*Math.PI-d;assert.ok(d<35*Math.PI/180,'quiebre '+i)
   }
  }
  // Las visitas caminan sobre la misma línea que se dibuja.
  assert.equal(terreno().trazados.senderos,escenas.parque.trazados.senderos);
  iniciar(R('turbera'));
  for(const [k,z] of [['charcaTurbera',espacioCharca(X(79),Y(84))],['barroTurbera',espacioBarro()]]){
   const e=recursosArte[k];if(!e)continue;
   assert.ok(Math.abs(z.w/z.h-e.ancho/e.alto)<1e-9,k+' sin estirar');
  }
  // Con el dibujo cargado, el agua entera queda dentro del rectángulo de juego.
  const real=recursos.imagen;recursos.imagen=k=>k==='charcaTurbera'?{}:real(k);
  const a=aguaCharca({x:X(79),y:Y(84)});
  if(Array.isArray(recursosArte.charcaTurbera?.agua)){assert.ok(a.real);assert.ok(a.cx-a.a>=rect.x-1e-6&&a.cx+a.a<=rect.x+rect.w+1e-6,'el agua no sale de lado')}
  recursos.imagen=real
 `)
});
test('Empezar de nuevo borra solo lo elegido, conserva los ajustes y no deja que la partida abierta se vuelva a guardar',()=>{
 mundo(390,844).run(`
  globalThis.Path2D=class{};
  const lleno=()=>{Object.assign(datos,{peques:false,mando:'izquierda',sonido:false,voz:true,reducir:true,ciclo:false,lluvia:false,viento:false,
   hechas:['despertar','senderos','robledal'],partida:{ruta:'turbera',paso:1,x:30,y:60,dir:1},insignias:['x'],postales:{a:{}},
   paseo:{v:1,x:40,y:20},libres:4,puntos:9,jardinLibre:['p'],cantoLibre:{},fotoLibre:{},barroLibre:{},vigiaLibre:{},conducirLibre:{},comunidadLibre:{},
   album:['danta','quetzal'],recuerdo:['danta'],sellos:['s'],acc:'beanie'})};
  const vistos=()=>[datos.peques,datos.mando,datos.sonido,datos.voz,datos.reducir,datos.ciclo,datos.lluvia,datos.viento];
  const antes=(lleno(),vistos());
  // Cada clave de la partida pertenece a un alcance: capítulos, Vida libre o lo compartido (álbum, reconocidas, sellos).
  const nuevo=nuevosDatos(),propias=Object.keys(nuevo).filter(c=>typeof nuevo[c]!=='boolean'&&!['mando','acc','migrada'].includes(c));
  const repartidas=new Set([...BORRAR.capitulos[3],...BORRAR.libre[3],'album','recuerdo','sellos']);
  assert.deepEqual(propias.filter(c=>!repartidas.has(c)),[],'clave sin alcance');
  assert.ok(!BORRAR.capitulos[3].some(c=>BORRAR.libre[3].includes(c)),'los dos alcances no se pisan');
  // Solo los capítulos.
  borrarProgreso('capitulos');
  assert.deepEqual([datos.hechas,datos.partida,datos.insignias,datos.postales],[[],null,[],{}]);
  assert.deepEqual([datos.paseo.x,datos.libres,datos.puntos,datos.album.length,datos.sellos.length],[40,4,9,2,1]);
  assert.equal(datos.acc,'none','el gorro pide 3 capítulos');assert.deepEqual(vistos(),antes);
  // Solo Vida libre.
  lleno();borrarProgreso('libre');
  assert.deepEqual([datos.paseo,datos.libres,datos.puntos,datos.jardinLibre,datos.fotoLibre,datos.comunidadLibre],[null,0,0,[],null,null]);
  assert.deepEqual([datos.hechas.length,datos.partida.ruta,datos.album.length,datos.acc],[3,'turbera',2,'beanie']);assert.deepEqual(vistos(),antes);
  // Todo el juego.
  lleno();borrarProgreso('todo');
  for(const c of propias)assert.deepEqual(datos[c],nuevo[c],c);
  assert.equal(datos.acc,'none');assert.deepEqual(vistos(),antes);
  // Con la danta en Vida libre: se sale primero y el lugar borrado no vuelve a escribirse al guardar.
  lleno();iniciar(R('parque'),true);assert.ok(juega);estado.x=55;estado.y=30;
  borrarProgreso('libre');assert.ok(!juega);assert.equal(datos.paseo,null);guardar();assert.equal(datos.paseo,null);
  assert.equal(JSON.parse(localStorage.getItem(KEY)).paseo,null)
 `)
});
test('Los microjuegos se piden después de la portada: en orden, una vez, con espera y reintento sin conexión',()=>{
 mundo(390,844).run(`
  const puestos=[];document.head={appendChild:e=>puestos.push(e)};
  document.querySelectorAll=s=>s==='script[data-diferido]'?['a.js','b.js','c.js'].map(src=>({getAttribute:()=>src})):[];
  microjuegosListos=false;microCargando=false;microHechos=0;
  let abiertos=0;const abrirla=()=>abiertos++;
  // Pedir la actividad antes de tiempo la deja esperando, una sola vez, y empieza la carga.
  alListos(abrirla);alListos(abrirla);
  assert.equal(abiertos,0);assert.equal(puestos.length,1);assert.equal(puestos[0].src,'a.js');
  puestos[0].onload();assert.equal(puestos[1].src,'b.js');
  // Sin conexión falla b: al volver la red se sigue desde b, sin volver a pedir a.
  puestos[1].remove=()=>{};puestos[1].onerror();assert.equal(microCargando,false);assert.equal(abiertos,0);
  cargarMicrojuegos();assert.equal(puestos[2].src,'b.js');
  puestos[2].onload();assert.equal(puestos[3].src,'c.js');puestos[3].onload();
  assert.ok(microjuegosListos);assert.equal(abiertos,1,'la actividad pedida se abre una sola vez');
  alListos(abrirla);assert.equal(abiertos,2);cargarMicrojuegos();assert.equal(puestos.length,4,'no se piden otra vez')
 `);
 // Al volver la red se sigue la carga (el mundo simulado guarda un solo oyente por evento).
 assert.match(readFileSync(join(dir,'juego.js'),'utf8'),/addEventListener\('online',cargarMicrojuegos\)/)
});

test('Grandes · los capítulos de una pantalla miden tres en Grandes, con sus hallazgos, la cámara y la memoria en orden',()=>{
 const unicos=['despertar','robledal','turbera','paramo','carretera','poblado'];
 for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])mundo(w,h).run(`(()=>{
  globalThis.Path2D=class{constructor(){return new Proxy({},{get:()=>()=>{}})}};
  const lienzo=()=>${grabadora()};
  document.createElement=()=>{const g=lienzo();return {width:0,height:0,getContext:()=>g}};
  const caminar=(peques,id)=>{
   datos.peques=peques;datos.encuentro=false;elegirMando('derecha');iniciar(R(id));
   assert.equal(anchoMundo(),peques?1:3,id);assert.equal(escalaX(),100);
   assert.ok(Math.abs(mundoW()-rect.w*(peques?1:3))<1e-6);
   let cuadros=0;
   for(let j=0;j<3;j++){
    for(let n=0;n<60*90&&estado.paso===j;n++,cuadros++){
     const meta=objetos().find(o=>o.id===actual()[0]),dx=meta.x-X(estado.x),dy=meta.y-Y(estado.y);teclas.clear();
     if(Math.abs(dx)>4)teclas.add(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>4)teclas.add(dy>0?'ArrowDown':'ArrowUp');
     avanzar(1/60);
     // La danta nunca sale de la pantalla y la cámara no pasa de los bordes del mundo.
     assert.ok(X(estado.x)>=-1&&X(estado.x)<=W+1,'danta en pantalla');assert.ok(cam.x>=-1e-9&&cam.x<=camMax()+1e-9)
    }
    teclas.clear();sim(2.4);assert.equal(estado.paso,j+1,id+' · objetivo '+fase().pasos[j][0]+' · '+(peques?'Peques':'Grandes')+' '+W+'×'+H)
   }
   return cuadros
  };
  for(const id of ${JSON.stringify(unicos)}){
   const peques=caminar(true,id),grandes=caminar(false,id);
   // En Grandes se camina más: los mismos lugares, más separados.
   assert.ok(grandes>peques,id+' camina más en Grandes ('+peques+' → '+grandes+' cuadros)');
   // Con la cámara sobre cada hallazgo, se ve entero y se toca (mando por toque).
   datos.peques=false;iniciar(R(id));elegirMando('tocar');
   for(const [k] of fase().pasos){
    const base=fase().objetos.find(o=>o[0]===k);estado.x=base[2];centrarCamara();
    const o=objetos().find(p=>p.id===k),x=o.cx??o.x,y=o.cy??o.y-o.h*.465;
    assert.ok(x>0&&x<W&&y>0&&y<H,id+' '+k+' en pantalla');assert.equal(encontrar(x,y)?.id,k,id+' '+k+' se toca')
   }
   elegirMando('derecha');
   // La cámara recorre todo el ancho: de un borde al otro del mundo.
   datos.peques=false;iniciar(R(id));estado.x=2;centrarCamara();assert.equal(cam.x,0);
   estado.x=98;centrarCamara();assert.ok(Math.abs(cam.x-camMax())<1e-6&&camMax()>rect.w*1.99,id+' '+[cam.x,camMax(),rect.w,W]);
   // Las teselas cubren la vista con la memoria acotada.
   const esc=escenas[id],base=()=>({home:false,i:estado.ruta,tema:esc.paleta,colores:esc.colores,horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H,semilla:esc.semilla});
   reiniciarMosaico(id,base());assert.equal(mosaico.grupos.length,3,id);
   for(let x=2;x<=98;x+=4){estado.x=x;centrarCamara();anticipar(1e9);assert.ok(mosaico.bytes<=TOTAL_MAX,id+' memoria '+mosaico.bytes)}
  }
  // El capítulo 2 conserva sus cinco pantallas en los dos niveles; Vida libre mide trece en Peques y 39 en Grandes.
  for(const peques of [true,false]){datos.peques=peques;iniciar(R('senderos'));assert.equal(anchoMundo(),5);iniciar(R('parque'),true);assert.equal(anchoMundo(),peques?13:39)}
  // La charca y el barro de la turbera miden lo mismo en Peques y en Grandes: se separan, no se estiran.
  const medir=peques=>{datos.peques=peques;iniciar(R('turbera'));const c=espacioCharca(X(79),Y(84)),b=espacioBarro();return [c.w,c.h,b.w,b.h]};
  const [p,g]=[medir(true),medir(false)];
  for(let i=0;i<4;i++)assert.ok(Math.abs(p[i]-g[i])<1e-6,'zona '+i+' '+p[i]+' '+g[i]);
  const real=recursos.imagen;recursos.imagen=k=>k==='charcaTurbera'?{}:real(k);
  const a=aguaCharca({x:X(79),y:Y(84)});recursos.imagen=real;
  if(a.real)assert.ok(a.cx-a.a>=X(0)-1e-6&&a.cx+a.a<=X(100)+1e-6,'el agua queda dentro del terreno')
 })()`)
});

test('Grandes · Vida libre tres veces más larga: mismas posiciones, mismos tamaños en S y tres veces más bosque',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])mundo(w,h).run(`(()=>{
  const medir=peques=>{
   datos.peques=peques;iniciar(R('parque'),true);const t=terreno(),c=zonaCharcaCerro(),[p0,p1]=t.providencia;
   const b=planoCerro.bahias[0],cb=(b[0]+b[1])/2,rb=(b[1]-b[0])/2/estira();
   return {ancho:anchoMundo(),ux:uX()/S,estira:estira(),charca:[c.w,c.h],lastre:X(p1)-X(p0),claro:X(t.claro.cesped[0]+t.claro.cesped[2])-X(t.claro.cesped[0]),
    parqueo:X(t.claro.parqueo[1])-X(t.claro.parqueo[0]),bahia:X(cb+rb)-X(cb-rb),orilla:X(orillaCamino()[1])-X(orillaCamino()[0]),
    bosque:planBosque().length,plantas:plantasCerro().length,visitasBahia:t.trazados.bahias.map(l=>{const c=planoCerro.bahias.map(q=>(q[0]+q[1])/2).find(c=>Math.abs(c-l[0][0])<6);return l.map(([u])=>X(u)-X(c))})}
  };
  const p=medir(true),g=medir(false);
  assert.deepEqual([p.ancho,g.ancho,p.estira,g.estira],[13,39,1,3]);
  assert.ok(Math.abs(p.ux-30)<1e-9&&Math.abs(g.ux-90)<1e-9,'una unidad mide 30 S en Peques y 90 S en Grandes');
  // Lo que tiene tamaño propio mide lo mismo en S en los dos niveles.
  for(const k of ['lastre','claro','parqueo','bahia','orilla'])assert.ok(Math.abs(p[k]-g[k])<1e-6,k+' '+p[k]+' '+g[k]);
  assert.ok(Math.abs(p.charca[0]-g.charca[0])<1e-6&&Math.abs(p.charca[1]-g.charca[1])<1e-6,'charca');
  // Las visitas de las bahías caminan dentro de la bahía angosta.
  for(const l of g.visitasBahia)for(const x of l)assert.ok(Math.abs(x)<=g.bahia/2+1e-6,'visita dentro de la bahía');
  // El bosque y las plantas del este crecen en proporción: la misma densidad por pantalla.
  assert.ok(g.bosque>=p.bosque*2.7,'bosque '+p.bosque+' → '+g.bosque);assert.ok(g.plantas>=p.plantas*2.7,'plantas '+p.plantas+' → '+g.plantas);
  // Los robles, puyas y rocas del este suman vecinos en Grandes, fuera de la calzada, de las bahías y de los objetos.
  datos.peques=false;iniciar(R('parque'),true);const altos=altosDelCerro();assert.ok(altos.length>altosCerro.length+8,'altos '+altos.length);
  for(const [k,u,v] of altos.slice(altosCerro.length)){
   assert.ok(v>planoCerro.asfalto[1]+transversalCerro(u)+8,k+' lejos de la calzada');
   assert.ok(!lugaresCerro.some(o=>Math.abs(o[2]-u)*3<3.2&&Math.abs(o[3]-v)<5),k+' lejos de los objetos');
   assert.ok(!planoCerro.bahias.some(([a,b,m,n])=>u>a-1&&u<b+1&&v<n+4),k+' fuera de las bahías')
  }
  // Mismas posiciones: los ambientes, los objetos y el paseo guardado valen en los dos niveles.
  datos.peques=false;iniciar(R('parque'),true);
  for(const a of ambientesCerro){estado.x=a.x;estado.y=a.y;assert.equal(ambienteActual().id,a.id)}
  const q=restaurarPaseo({v:2,x:131.6,y:76,dir:-1,reloj:12});assert.deepEqual([q.x,q.y,q.dir],[131.6,76,-1]);
  // Cada búsqueda de Vida libre se encuentra caminando, suma su punto y queda en el álbum, también en el Cerro largo.
  elegirMando('derecha');
  for(const [x0,y0] of [[79,40],[125,60],[200,40]]){
   if(panel.open)cerrar();estado.x=x0;estado.y=y0;retoLibre();const antes=datos.libres,id=libreId;
   for(let n=0;n<60*240&&datos.libres===antes;n++){
    const m=objetos().find(o=>o.id===libreId),dx=m.x-X(estado.x),dy=m.y-Y(estado.y);teclas.clear();
    if(Math.abs(dx)>4)teclas.add(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>4)teclas.add(dy>0?'ArrowDown':'ArrowUp');avanzar(1/60)
   }
   teclas.clear();sim(3);assert.ok(datos.libres>antes,'se encontró '+id+' '+W+'×'+H+' '+[estado.x,estado.y,objetos().find(o=>o.id===id)?.x-X(estado.x),objetos().find(o=>o.id===id)?.y-Y(estado.y),libreId]);
   const lamina=fase().objetos.find(o=>o[0]===id)?.[5];if(lamina)assert.ok(datos.album.includes(lamina),'lámina '+lamina)
  }
  // La charca moja en el mismo punto y el toque sobre la bahía abre Vigilantes del páramo.
  estado.x=planoCerro.charca[0];estado.y=planoCerro.charca[1];centrarCamara();assert.ok(nivelCharca()>.9,'la danta se baña en el centro de la charca');
  estado.x=planoCerro.charca[0]+planoCerro.charca[2]*.9;assert.equal(nivelCharca(),0,'fuera de la charca angosta no moja');
  const b=planoCerro.bahias[0];estado.x=(b[0]+b[1])/2;estado.y=20;centrarCamara();
  assert.ok(bahiaCerro(X((b[0]+b[1])/2),Y((b[2]+b[3])/2)),'la bahía se toca');assert.ok(!bahiaCerro(X(b[0]),Y((b[2]+b[3])/2)),'fuera de la bahía angosta no');
  // La cámara recorre las 39 pantallas y la memoria de teselas no pasa del tope.
  globalThis.Path2D=class{constructor(){return new Proxy({},{get:()=>()=>{}})}};
  const lienzo=()=>${grabadora()};document.createElement=()=>{const g=lienzo();return {width:0,height:0,getContext:()=>g}};
  const esc=escenas.parque,base={home:false,i:estado.ruta,tema:esc.paleta,colores:esc.colores,horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H,semilla:esc.semilla};
  reiniciarMosaico('parque',base);
  for(let x=2;x<=258;x+=6){estado.x=x;estado.y=x%12?30:80;centrarCamara();anticipar(1e9);assert.ok(mosaico.bytes<=TOTAL_MAX,'memoria '+mosaico.bytes)}
  estado.x=258;centrarCamara();assert.ok(Math.abs(mundoW()-23400*S)<1e-6,"23 400 S de ancho");assert.ok(Math.abs(cam.x-camMax())<1e-6,"la cámara llega al borde este")
 })()`)
});
test('Grandes · el paseo guiado recorre el Cerro largo y encuadra la torre y el quetzal en cada parada',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])mundo(w,h).run(`(()=>{
  datos.peques=false;iniciar(R('parque'),true);datos.reducir=false;esperaCamino=1e9;
  const [u,v,alto]=planoCerro.torre,ave=fase().objetos.find(o=>o[1]==='quetzal');
  assert.ok(paseoGuiado());const paradas=[],vistas=[];let cuadros=0;
  for(let n=0;n<60*900&&viaje;n++,cuadros++){
   const i=viaje.i;avanzar(1/60);
   assert.ok(estado.y>=planoCerro.limiteNorte);
   if(viaje&&viaje.i===i)continue;
   const id=viaje?viaje.etapas[i].id:'puesto';paradas.push(id);
   if(id!=='paramo'&&id!=='robledal')continue;
   vistas.push(id);sim(1);
   const torre=id==='paramo',x=torre?X(u):X(ave[2]),y=torre?Y(v+transversalCerro(u)):Y(ave[3]),altoPx=(torre?alto:ave[4]*1.94)*S;
   assert.ok(y-altoPx>0&&y<H,id+' completo en vertical '+W+'×'+H);
   assert.ok(x>altoPx*.4&&x<W-altoPx*.4,id+' dentro del ancho '+W+'×'+H)
  }
  assert.deepEqual(vistas,['paramo','paramo','robledal']);
  assert.equal(viaje,null);assert.equal(ambienteActual().id,'puesto');
  // Guardar a mitad del paseo y recuperarlo da las mismas etapas en Grandes.
  assert.ok(paseoGuiado());for(let n=0;n<60*40;n++)avanzar(1/60);
  const g=restaurarPaseo(JSON.parse(JSON.stringify({v:2,x:estado.x,y:estado.y,dir:estado.dir,reloj:0,...tramoGuardado(viaje)})));
  const r=recuperarViaje(g.tramo);assert.equal(JSON.stringify(r.etapas),JSON.stringify(viaje.etapas));
  globalThis.__cuadrosGrandes=cuadros
 })()`)
});
test('Orillas del bosque · 24 celdas, anticipo, respaldo, teselas y paso libre en las tres sendas',()=>{
 for(const [w,h] of [[390,844],[844,390]])mundo(w,h).run(`
  const k='orillasBosque',e=recursos.entrada(k),img={},lienzo=()=>${grabadora()};
  assert.ok(recursos.clavesDe('parque').has(k)&&!recursos.clavesDe('parque',true).has(k));
  assert.ok(clavesCerro(30,53).has(k)&&!clavesCerro(105,142).has(k));
  const trazar=()=>{const g=lienzo();redSenderos(g);return g.llamadas};
  for(const [id,peques] of [['senderos',true],['parque',true],['parque',false]]){
   datos.peques=peques;iniciar(R(id),id==='parque');cam.x=cam.y=0;
   recursos.imagen=()=>null;const sin=trazar();
   recursos.imagen=c=>c===k?img:null;
   const lista=planBordeBosque(e),con=trazar(),red=terreno().trazados.senderos;
   assert.deepEqual(con.slice(0,sin.length),sin);
   assert.equal(con.filter(l=>l[0]==='drawImage'&&l[1]===img).length,lista.length);
   assert.equal(new Set(lista.map(p=>p.celda)).size,24);
   for(const p of lista){
    assert.deepEqual([p.sx,p.sy],[64*(p.celda%4),40*Math.floor(p.celda/4)]);
    assert.ok(p.x+p.radio<=X(71)&&p.y-p.radio>=Y(terreno().interamericana[1]));
    // Proyección independiente de las cuatro esquinas y el centro contra todos los ejes.
    for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){
     const dx=i*p.ancho/2,dy=j*p.alto/2,c=Math.cos(p.angulo),s=Math.sin(p.angulo);
     for(const l of red)assert.ok(proyectarEnSendero(l,p.x+c*dx-s*dy,p.y+s*dx+c*dy).d>=35*S);
    }
   }
   cam.x=87;cam.y=42;assert.equal(planBordeBosque(e),lista);
   zonaTesela=[0,0,10,10];assert.ok(!trazar().some(l=>l[0]==='drawImage'));zonaTesela=null;
   recursos.imagen=()=>null;cam.x=cam.y=0;assert.deepEqual(trazar(),sin)
  }
 `)
});
