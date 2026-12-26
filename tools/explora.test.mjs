/* Pruebas de reglas sin dependencias externas. Se ejecutan con node --test tools/explora.test.mjs. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import vm from 'node:vm';
import {portada} from './publicar-explora.mjs';
const dir=process.env.EXPLORA_DIR||fileURLToPath(new URL('../explora/',import.meta.url));
function mundo(W,H,datos={}){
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
 const run=s=>vm.runInContext(s,ctx);
 for(const n of ['atlas','paso','plantas','senderos','quetzal','paisaje','equipo','guardaparques','juego','palanca','paneles']) {
  let codigo=readFileSync(join(dir,n+'.js'),'utf8');
  if(n==='paneles')codigo=codigo.split('for(const b of document.querySelectorAll')[0];
  vm.runInContext(codigo,ctx,{filename:n+'.js'})
 }
 run(`
  function silenciar(){}
  let preguntas=0,detalles=0;const abrirReal=abrir;
  escenario=pintar=abrir=galeria=parrafo=boton=nodo=menuInicio=silenciar;
  cercaDe=()=>detalles++;
  pregunta=()=>{preguntas++;panel.open=true};cerrar=()=>panel.open=false;
  function sim(seconds){for(let i=0;i<seconds*60;i++)avanzar(1/60)}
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
 test((peq?'Peques':'Grandes')+' '+w+' × '+h+' · 18 pasos, 6 decisiones, 21 láminas',()=>{
 const env=mundo(w,h);
 env.run(`datos.mando='tocar';datos.peques=${peq};datos.encuentro=true;
 for(let i=0;i<6;i++){
  iniciar(i);
  for(const id of [['pizote'],['ave'],[],[],['animal'],[]][i])visita(id);
  for(let j=0;j<3;j++){
   assert.equal(estado.paso,j);
   if(i===3&&j===0){ir(X(78),Y(12),false);sim(3);assert.ok(estado.y>=62);assert.equal(estado.cruzo,false)}
   visita(fase().pasos[j][0]);
   assert.equal(estado.paso,j+1,fase().nombre+' paso '+j);
   if(i===3&&j===1){assert.ok(estado.cruzo);assert.ok(estado.y<34)}
  }
  assert.equal(preguntas,i+1);
  completar();assert.equal(datos.hechas.length,i+1)
 }
 assert.equal(datos.album.length,21, Object.keys(fichas).filter(id=>!datos.album.includes(id)).join(','));
 assert.equal(datos.partida,null);
 `)
 })
}
test('Continuar y explorar sin reemplazar la aventura',()=>{
 const datos={'danta.run.v1':'partida anterior'};let ses=mundo(390,844,datos);
 ses.run("iniciar(0);visita('flor');guardar()");
 const env=mundo(844,390,datos);
 env.run("iniciar(0,false,true);assert.equal(estado.paso,1);visita('otra');assert.equal(estado.paso,2);iniciar(4,true);sim(12);guardar();assert.equal(datos.partida.ruta,0);assert.equal(datos.partida.paso,2)");
 assert.equal(datos['danta.run.v1'],'partida anterior')
})
test('Movilidad reducida, paso de fauna y visita libre',()=>{
 const env=mundo(320,568);
 env.run(`datos.reducir=true;iniciar(3,true);visita('tunel');assert.ok(estado.cruzo);visita('canas');assert.ok(datos.album.includes('bambu'));visita('tunel');assert.ok(!estado.cruzo)`)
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
   assert.equal(datos.recuerdo[0],'roble');assert.equal(datos.hechas[0],1)`)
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
 test('18 objetivos con la palanca a la '+lado+' · '+w+' × '+h,()=>{
  mundo(w,h).run(`elegirMando('${lado}');
   for(let i=0;i<6;i++){
    iniciar(i);
    for(let j=0;j<3;j++){
     const meta=objetos().find(o=>o.id===actual()[0]);
     const dx=meta.x-X(estado.x),dy=meta.y-Y(estado.y);
     apuntar('pointerdown',dx,dy);
     for(let n=0;n<300&&estado.paso===j&&!cruzando;n++)avanzar(1/60);
     apuntar('pointerup');sim(2.4);
     assert.equal(estado.paso,j+1,'Objetivo '+meta.id+' en '+fase().nombre);
     assert.equal(mando.dedo,null);
     if(i===3&&j===1)assert.ok(estado.cruzo&&estado.y<34)
    }
    completar()
   }
   assert.equal(datos.hechas.length,6);assert.equal(preguntas,6)`)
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
  for(const i of [1,5]){
   iniciar(i);const ave=objetos().find(o=>o.k==='quetzal');
   fijo(()=>pintarObjeto(ave,tiempo));
   assert.equal(apoyo.x,ave.x);assert.ok(apoyo.y>ave.y-ave.h&&apoyo.y<ave.y)
  }`)
});

test('La cabeza y las plumas del quetzal se pueden tocar en ambas rutas y en Vida libre',()=>{
 for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[1363,936]]){
  mundo(w,h).run(`
   for(const ruta of [1,5]){
    iniciar(ruta);
    const ave=objetos().find(o=>o.k==='quetzal'),{x,y,h,id}=ave;
    assert.equal(y,Y(ave.base[3]));
    for(const [dx,dy] of [[.05,.82],[0,.57],[-.31,.16],[-.39,.09]]){
     assert.equal(encontrar(x+h*dx,y-h*dy)?.id,id)
    }
    const previos=detalles;observar();ir(x+.05*h,y-.82*h,true);
    assert.equal(detalles,previos+1);assert.equal(estado.paso,0);
    assert.ok(datos.album.includes('quetzal'));
    iniciar(ruta,true);libreId=id;
    const hallazgos=datos.libres;ir(x,y-h*.65,true);
    assert.equal(datos.libres,hallazgos+1)
   }`)
 }
})

test('La danta quieta hace gestos de vez en cuando, incluidos una oreja, olfatear y bostezar',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  const vistos={},inicios=[];let anterior=-1,bostezos=[];
  for(let i=0;i<60*600;i++){
   avanzar(1/60);
   if(dantaFace.gestureStart!==anterior){anterior=dantaFace.gestureStart;vistos[dantaFace.kind]=(vistos[dantaFace.kind]||0)+1;inicios.push(dantaFace.gestureStart);if(dantaFace.kind==='bostezo')bostezos.push(dantaFace.gestureStart)}
  }
  for(const k of ['ears','oreja','trunk','olfatear','tail','bostezo'])assert.ok(vistos[k]>0,'falta el gesto '+k+' '+JSON.stringify(vistos));
  for(let i=1;i<inicios.length;i++)assert.ok(inicios[i]-inicios[i-1]>=3.4,'gestos demasiado seguidos');
  for(let i=1;i<bostezos.length;i++)assert.ok(bostezos[i]-bostezos[i-1]>28,'bostezos demasiado seguidos');
  const total=Object.values(vistos).reduce((a,b)=>a+b,0);
  assert.ok(total>=60&&total<=170,'gestos en 10 minutos: '+total);
 })()`)
})
test('Cada gesto nuevo alcanza su pose y vuelve al reposo',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  const f=dantaFace,reposo=()=>{const p=expressionAmounts();assert.equal(p.move,0);assert.equal(p.bite,0);assert.equal(p.chew,0)};
  f.clock=100;f.blinkStart=-50;f.blinkAt=1e9;f.gestureAt=1e9;f.chewStart=-50;f.shakeStart=-50;
  for(const [kind,ear,largo,pico] of [['oreja',0,.6,.125],['oreja',1,.6,.125],['olfatear',0,1.3,.45],['bostezo',0,2.4,.5]]){
   f.kind=kind;f.ear=ear;f.gestureLength=largo;f.gestureStart=f.clock-largo*pico;
   const p=expressionAmounts();
   assert.ok(Math.abs(p.move)>.6,kind+' se mueve');
   if(kind==='oreja')assert.equal(p.kind,'oreja'+ear);else assert.equal(p.kind,'trompa');
   if(kind==='bostezo'){assert.ok(p.bite>.9);assert.equal(p.blink,1)}else assert.equal(p.bite,0);
   f.gestureStart=f.clock-largo-.01;reposo();
  }
 })()`)
})
test('El bostezo no sale caminando ni comiendo',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  iniciar(0);panel.open=false;dantaFace.clock=100;dantaFace.yawnAt=-99;
  player.vx=60;player.vy=0;let n=0;
  for(let i=0;i<400;i++){dantaFace.gestureAt=dantaFace.clock;updateDantaExpressions(1/60);player.vx=60;if(dantaFace.kind==='bostezo')n++}
  assert.equal(n,0);
  player.vx=player.vy=0;dantaFace.chewStart=dantaFace.clock;
  for(let i=0;i<120;i++){dantaFace.gestureAt=dantaFace.clock;updateDantaExpressions(1/60);if(dantaFace.kind==='bostezo')n++}
  assert.equal(n,0);
 })()`)
})
test('Al salir de la charca la danta se sacude con sonido de agua, sin despegar las patas',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  let agua=0;efecto=t=>{if(t==='agua')agua++};
  iniciar(2);panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);avanzar(1/60);
  assert.equal(sacudidaDanta(),null);assert.equal(agua,0);
  estado.x=60;avanzar(1/60);
  assert.equal(agua,1);const s=sacudidaDanta();assert.ok(s&&Math.abs(s.giro)<.07);
  assert.equal(expressionAmounts().kind,'ears');
  for(let i=0;i<60;i++)avanzar(1/60);
  assert.equal(sacudidaDanta(),null);assert.equal(agua,1);
  iniciar(0);panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);estado.x=60;avanzar(1/60);
  assert.equal(agua,1,'en otra ruta no hay charca');
  datos.reducir=true;gestureMode='off';iniciar(2);panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);estado.x=60;avanzar(1/60);
  assert.equal(agua,1);assert.equal(sacudidaDanta(),null);assert.equal(expressionAmounts().move,0);
 })()`)
})
