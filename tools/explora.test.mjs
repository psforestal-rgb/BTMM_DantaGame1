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
  iniciar(3);sim(3.3);assert.notEqual(f.kind,'guino');assert.equal(f.ultimoGuino,inicio);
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
  iniciar(2);estado.y=84;estado.x=79;
  let nivel=nivelCharca();assert.equal(nivel,1);
  for(let x=78.5;x>=63;x-=.5){
   estado.x=x;const siguiente=nivelCharca();
   assert.ok(siguiente<=nivel&&nivel-siguiente<.08);nivel=siguiente;
  }
  assert.equal(nivel,0);
  estado.x=68;const orilla=nivelCharca();assert.ok(orilla>0&&orilla<1);
  sim(4);assert.equal(nivelCharca(),orilla);
 })()`)
})
test('Solo la salida de la charca dispara la sacudida y el agua, sin duplicarlas en la orilla',()=>{
 const env=mundo(844,390);
 env.run(`(()=>{
  let agua=0;efecto=t=>{if(t==='agua')agua++};
  iniciar(2);panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);avanzar(1/60);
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
  datos.reducir=true;gestureMode='off';iniciar(2);panel.open=false;estado.x=79;estado.y=84;avanzar(1/60);estado.x=60;avanzar(1/60);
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
