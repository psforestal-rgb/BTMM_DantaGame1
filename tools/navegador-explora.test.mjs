// Pruebas funcionales de Explora en Chromium bajo el subdirectorio de GitHub Pages.
// Uso: node tools/navegador-explora.test.mjs [carpeta] [--base=carpeta-anterior] [--tamanos=390x844,...]
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {servir,navegador} from './navegador-explora.mjs';
import {observar,registrarFallas} from './observar-explora.mjs';

const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const raiz=process.argv.slice(2).find(a=>!a.startsWith('--'))||fileURLToPath(new URL('..',import.meta.url));
const tamanos=(op.tamanos||'320x568,568x320,390x844,844x390,1024x768').split(',').map(t=>t.split('x').map(Number));
const s=await servir(raiz),b=await navegador();
let pasan=0;const fallan=[];

async function abrirPagina(c,ruta='jugar/',url=s.url){
 const p=await c.newPage();p.errores=[];
 p.on('pageerror',e=>p.errores.push(e.message));
 p.on('response',r=>{if(r.status()>=400)p.errores.push(r.status()+' '+r.url())});
 await p.goto(url+ruta);
 await p.waitForFunction(()=>typeof listo!=='undefined'&&listo&&!document.getElementById('jugar').disabled);
 await p.evaluate(()=>{window.__sim=t=>{for(let i=0;i<Math.round(t*30);i++)avanzar(1/30)}});
 return p
}
const contexto=(w,h,extra={})=>b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,...extra});
async function prueba(nombre,fn){
 try{await fn();pasan++;console.log('ok',nombre)}catch(e){fallan.push(nombre);console.log('FALLA',nombre,e.message.split('\n').slice(0,4).join(' '))}
}
const tocar=async(p,sel)=>{await p.locator(sel).first().tap()};
const boton=async(p,txt)=>{const l=p.locator('#contenido button').filter({hasText:txt}).first();await l.scrollIntoViewIfNeeded();await l.tap();await p.waitForTimeout(50)};
const ev=(p,f,a)=>p.evaluate(f,a);

async function arrastrar(p,x0,y0,x1,y1,ms=400){
 const cdp=await p.context().newCDPSession(p);
 const t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await t('touchStart',x0,y0);await t('touchMove',(x0+x1)/2,(y0+y1)/2);await t('touchMove',x1,y1);
 await p.waitForTimeout(ms);await t('touchEnd');await cdp.detach()
}
async function visible(p,sel){
 const r=await p.locator(sel).boundingBox(),v=p.viewportSize();
 assert.ok(r&&r.width>0&&r.x>=-1&&r.y>=-1&&r.x+r.width<=v.width+1&&r.y+r.height<=v.height+1,sel+' dentro de la pantalla '+JSON.stringify(r))
}

// Entradas y acceso directo.
await prueba('Entradas raíz, /jugar/ y /explora/ bajo /BTMM_DantaGame1/',async()=>{
 const c=await contexto(390,844);
 for(const r of ['','jugar/','explora/']){
  const p=await abrirPagina(c,r);
  assert.equal(await ev(p,()=>document.baseURI),s.url+'explora/');
  await ev(p,()=>Promise.all([...recursos.enUso()].map(k=>recursos.cargar(k))));
  assert.deepEqual(p.errores,[],r);await p.close()
 }
 const p=await abrirPagina(c,'jugar/#guardaparques');
 assert.equal(await p.locator('#contenido .campo').count(),4);assert.deepEqual(p.errores,[]);
 await c.close()
});
await prueba('Recuperación si falla bosque.webp',async()=>{
 const c=await contexto(390,844);const p=await c.newPage();
 await p.route(/bosque\.webp/,r=>r.abort());await p.goto(s.url+'jugar/');
 await p.waitForFunction(()=>document.getElementById('jugar').textContent==='Volver a cargar');
 assert.equal(await p.locator('#jugar').isDisabled(),false);await c.close()
});
await prueba('Una capa fija se recompone con el arte que consulta',async()=>{
 const c=await contexto(390,844);const p=await abrirPagina(c);
 const r=await ev(p,async()=>{
  const malas=[];
  for(const id of ['portada',...aventura.map(r=>r.id),'jardinera']){
   if(id==='portada')casa();else iniciar(indiceRuta(id));
   await Promise.all([...recursos.enUso()].map(k=>recursos.cargar(k)));
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   if(mundoGrande())continue;
   const h=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x=0;for(let i=0;i<d.length;i++)x=(Math.imul(x,31)+d[i])>>>0;return x};
   const a=[h(fondo),h(borde)];escenario();const z=[h(fondo),h(borde)];
   if(a.join()!==z.join())malas.push(id)
  }
  return malas});
 assert.deepEqual(r,[]);await c.close()
});

// Escena visible y guardaparques. El observador solo mira lo que el juego pidió y dibujó.
async function escenaObservada(rutas=async()=>{}){
 const c=await contexto(390,844);await c.addInitScript(registrarFallas);
 const p=await c.newPage();p.errores=[];p.pedidos=[];
 p.on('pageerror',e=>p.errores.push(e.message));
 p.on('request',r=>p.pedidos.push(r.url()));
 await rutas(p);
 await p.goto(s.url+'jugar/');
 await p.waitForFunction(()=>typeof listo!=='undefined'&&listo&&!document.getElementById('jugar').disabled);
 await observar(p);await p.waitForTimeout(300);
 assert.equal(p.pedidos.filter(u=>u.includes('equipo-campo.webp')).length,0,'la hoja de campo no se adelanta');
 return {c,p}
}
const escena=(p,ms=20000)=>ev(p,ms=>__esperarEscena(ms),ms);
const guardasVistas=p=>ev(p,()=>__guardasPintadas());
async function camina(p){
 const r=await p.locator('#palanca').boundingBox(),x=await ev(p,()=>estado.x);
 await arrastrar(p,r.x+r.width/2,r.y+r.height/2,r.x+r.width*.2,r.y+r.height/2,300);
 assert.notEqual(await ev(p,()=>estado.x),x,'se puede caminar mientras carga el arte');
 await ev(p,()=>{estado.x=79;estado.y=36;centrarCamara();prepararCerro(true)})
}
const retener=async(p,re)=>{let soltar;const espera=new Promise(r=>soltar=r);await p.route(re,async r=>{await espera;await r.continue()});return ()=>soltar()};

await prueba('Escena · carga lenta de equipo-campo.webp',async()=>{
 let soltar;const {c,p}=await escenaObservada(async p=>{soltar=await retener(p,/equipo-campo\.webp/)});
 await tocar(p,'#libreInicio');
 await p.waitForFunction(()=>[...recursos.enUso()].every(k=>recursos.imagen(k)),null,{timeout:20000});
 const e=await escena(p,600);
 assert.equal(e.tipo,'pendiente');assert.deepEqual(e.faltan,[]);
 assert.ok(e.guardas.length&&e.guardas.every(g=>g.modo==='ausente'));
 await camina(p);soltar();
 const f=await escena(p);assert.equal(f.tipo,'arte');
 const g=await guardasVistas(p);assert.ok(g.length&&g.every(x=>x.modo==='campo'&&x.opacos>500),JSON.stringify(g));
 assert.equal(p.pedidos.filter(u=>u.includes('equipo-campo.webp')).length,1);
 assert.deepEqual(p.errores,[]);await c.close()
});
await prueba('Escena · un recurso lejano no retrasa la escena visible',async()=>{
 const {c,p}=await escenaObservada();
 const [lejana,src]=await ev(p,()=>{
  iniciar(indiceRuta('parque'),true);estado.x=79;estado.y=36;estado.dir=1;centrarCamara();prepararCerro(true);
  const u=uX(),a=(cam.x-rect.x)/u,b=(cam.x+W-rect.x)/u;
  const k=[...recursos.enUso()].find(k=>!intervalosDe(k).some(([p,q])=>q>=a&&p<=b));
  return [k,recursos.entrada(k).src]});
 await c.close();
 let soltar;const o=await escenaObservada(async p=>{soltar=await retener(p,u=>u.pathname.endsWith(src))});
 await tocar(o.p,'#libreInicio');
 await ev(o.p,()=>{estado.x=79;estado.y=36;estado.dir=1;centrarCamara();prepararCerro(true)});
 const e=await escena(o.p);assert.equal(e.tipo,'arte');assert.ok(e.lejanas>0);
 assert.equal(await ev(o.p,k=>recursos.enUso().has(k)&&!recursos.imagen(k),lejana),true);
 soltar();assert.deepEqual(o.p.errores,[]);await o.c.close()
});
await prueba('Escena · carga lenta de una pieza visible',async()=>{
 const {c,p}=await escenaObservada();
 const [k,src]=await ev(p,()=>{const k=[...clavesCerro(79,80)].find(k=>!recursos.enUso().has(k));return [k,recursos.entrada(k).src]});
 const soltar=await retener(p,u=>u.pathname.endsWith(src));
 await tocar(p,'#libreInicio');
 const e=await escena(p,2500);assert.equal(e.tipo,'pendiente');assert.ok(e.faltan.includes(k));
 await camina(p);soltar();assert.equal((await escena(p)).tipo,'arte');
 assert.deepEqual(p.errores,[]);await c.close()
});
await prueba('Escena · respaldo de las guardaparques si falla equipo-campo.webp',async()=>{
 const {c,p}=await escenaObservada(p=>p.route(/equipo-campo\.webp/,r=>r.abort()));
 await tocar(p,'#libreInicio');
 const e=await escena(p);assert.equal(e.tipo,'respaldo');
 const g=await guardasVistas(p);assert.ok(g.length&&g.every(x=>x.modo==='respaldo'&&x.opacos>500),JSON.stringify(g));
 await p.unroute(/equipo-campo\.webp/);await ev(p,()=>window.dispatchEvent(new Event('online')));
 assert.equal((await escena(p)).tipo,'arte');
 assert.deepEqual(p.errores,[]);await c.close()
});
await prueba('Escena · respaldo de una pieza visible que falla',async()=>{
 const {c,p}=await escenaObservada();
 const [k,src]=await ev(p,()=>{const k=[...clavesCerro(79,80)].find(k=>!recursos.enUso().has(k));return [k,recursos.entrada(k).src]});
 await p.route(u=>u.pathname.endsWith(src),r=>r.abort());
 await tocar(p,'#libreInicio');
 const e=await escena(p);assert.equal(e.tipo,'respaldo');assert.ok(e.respaldo.includes(k));
 assert.deepEqual(p.errores,[]);await c.close()
});
await prueba('Escena · desconexión y reconexión',async()=>{
 const {c,p}=await escenaObservada();
 await p.waitForFunction(()=>[...recursos.enUso()].every(k=>recursos.imagen(k)));
 await c.setOffline(true);
 await tocar(p,'#libreInicio');
 // Sin otra sesión de depuración, que anularía la desconexión emulada.
 const x=await ev(p,()=>estado.x);await p.keyboard.down('ArrowLeft');await p.waitForTimeout(300);await p.keyboard.up('ArrowLeft');
 assert.notEqual(await ev(p,()=>estado.x),x);await ev(p,()=>{estado.x=79;estado.y=36;centrarCamara();prepararCerro(true)});
 assert.equal(await ev(p,()=>navigator.onLine),false);
 const e=await escena(p,3000);
 assert.notEqual(e.tipo,'arte');
 assert.ok(e.guardas.length&&e.guardas.every(g=>g.modo!=='campo'));
 await c.setOffline(false);
 const f=await escena(p);assert.equal(f.tipo,'arte',JSON.stringify(f));
 const g=await guardasVistas(p);assert.ok(g.length&&g.every(x=>x.modo==='campo'&&x.opacos>500));
 assert.deepEqual(p.errores,[]);await c.close()
});

if(op.solo==='escena'){await b.close();await s.cerrar();console.log(`${pasan} pruebas de navegador correctas, ${fallan.length} fallidas`);process.exit(fallan.length?1:0)}

for(const [w,h] of tamanos){
 const T=w+'×'+h+' ';
 for(const peques of [true,false])await prueba(T+(peques?'Peques':'Grandes')+' · siete capítulos y sus actividades',async()=>{
  const c=await contexto(w,h);const p=await abrirPagina(c);
  for(const sel of ['#jugar','#libreInicio','#rutas','#album','#ropaInicio','#ajustes','#sonido','#peques','#grandes'])await visible(p,sel);
  await tocar(p,peques?'#peques':'#grandes');assert.equal(await ev(p,()=>datos.peques),peques);
  await tocar(p,'#jugar');assert.equal(await ev(p,()=>fase().id),'despertar');
  for(const sel of ['#pausa','#pista','#cuaderno','#observar','#palanca'])await visible(p,sel);
  const n=await ev(p,()=>aventura.length);assert.equal(n,7);
  for(let i=0;i<n;i++){
   const id=await ev(p,i=>{datos.partida=null;iniciar(rutas.indexOf(aventura[i]));return fase().id},i);
   for(let k=0;k<3;k++){
    const paso=await ev(p,()=>{
     const o=objetos().find(o=>o.id===actual()[0]);estado.x=o.base[2]+1;estado.y=o.base[3];centrarCamara();
     ir(X(estado.x),Y(estado.y),true,objetos().find(q=>q.id===o.id));
     for(let j=0;j<300&&destino;j++)avanzar(1/30);
     __sim(.6);return estado.paso});
    assert.equal(paso,k+1,id+' paso '+k)
   }
   await p.waitForFunction(()=>panel.open,null,{timeout:8000});
   const tipo=await ev(p,()=>vista);
   const esperado=await ev(p,()=>({vigilantes:'vigia'}[fase().microjuego]||fase().microjuego));
   assert.equal(tipo,esperado,id);
   assert.ok(await p.locator('#contenido canvas, #contenido button').count()>1,id+' muestra su actividad');
   // Tocar una opción segura de la actividad y comprobar que sigue operativa.
   await p.waitForTimeout(150);
   const resuelto=await ev(p,()=>{
    const m=fase().microjuego;
    if(m==='concierto'){concierto.comenzar();for(let i=0;i<6&&!concierto.completo();i++){const c=concierto.correcta;if(Array.isArray(c)){concierto.borrar();for(const k of c)concierto.elegir(k)}else concierto.elegir(c);concierto.siguiente()}concierto.seguir()}
    else if(m==='fotografo'){for(const {id,z,x,y} of fotografoNaturaleza.objetivos){fotografo.elegir(id);fotografo.zoom(Math.round((z-fotografo.v.z)/.25));fotografo.mover(x-fotografo.v.x,y-fotografo.v.y);fotografo.instante=3.4;fotografo.foto()}fotografo.seguir()}
    else if(m==='bosque'){bosque.elegir('robleVeterano');for(const [k] of bosqueEscondido.plantas)bosque.hallar(k);bosque.seguir()}
    else if(m==='barro'){for(let i=0;i<9&&!barro.completo();i++){barro.elegir(barro.micro().huella);barro.siguiente()}if(barro.micro()?.huella)barro.siguiente();barro.seguir()}
    else{const a={vigilantes,conducir,comunidad}[m];for(let i=0;i<9&&!a.completo();i++){a.elegir(a.correcta);a.siguiente()}a.seguir()}
    return vista});
   if(resuelto==='pregunta'){const bien=await ev(p,()=>fase().final[3]);await p.locator('#contenido .elegir',{hasText:bien}).first().tap()}
   assert.equal(await ev(p,()=>vista),'fin',id+' se completa');
  }
  assert.equal(await ev(p,()=>datos.hechas.length),7);
  assert.equal(await ev(p,()=>datos.insignias.length),7);
  assert.deepEqual(p.errores,[]);await c.close()
 });

 const c=await contexto(w,h);const p=await abrirPagina(c);
 await prueba(T+'Palanca a la derecha y a la izquierda y control táctil',async()=>{
  await tocar(p,'#libreInicio');
  for(const lado of ['derecha','izquierda']){
   await ev(p,()=>{estado.x=50;estado.y=50;centrarCamara()});
   if(lado==='izquierda'){await tocar(p,'#pausa');await boton(p,'Ajustes y ayuda');await boton(p,'Izquierda');await ev(p,()=>cerrar())}
   const r=await p.locator('#palanca').boundingBox();
   assert.equal(r.x+r.width/2>w/2,lado==='derecha');await visible(p,'#palanca');
   const x=await ev(p,()=>estado.x),cx=r.x+r.width/2,cy=r.y+r.height/2;
   await arrastrar(p,cx,cy,cx+r.width*.3,cy);
   assert.ok(await ev(p,()=>estado.x)>x);assert.equal(await ev(p,()=>mando.dedo),null)
  }
  await ev(p,()=>elegirMando('tocar'));assert.equal(await p.locator('#palanca').isHidden(),true);
  const [x,px,py]=await ev(p,()=>{estado.x=50;estado.y=50;centrarCamara();return [estado.x,X(estado.x),Y(estado.y)]});
  await arrastrar(p,Math.min(w-10,px+40),py,Math.min(w-5,px+90),py);
  assert.ok(await ev(p,()=>estado.x)>x);
  await ev(p,()=>elegirMando('derecha'))
 });
 await prueba(T+'Vida libre de ida y vuelta, mapa y paseo guiado',async()=>{
  await tocar(p,'#pausa');await boton(p,'Ver el mapa');
  assert.equal(await p.locator('#contenido .destinos button').count(),7);
  await tocar(p,'#contenido .destinos button:nth-child(4)');
  assert.equal(await ev(p,()=>viaje?.etapas[0].id),'turbera');
  await ev(p,()=>{for(let i=0;i<3000&&viaje;i++)avanzar(1/30)});
  assert.equal(await ev(p,()=>ambienteActual().id),'turbera');
  await tocar(p,'#pausa');await boton(p,'Ver el mapa');await boton(p,'Paseo guiado');
  await visible(p,'#detener');
  const vistos=await ev(p,()=>{const v=[];for(let i=0;i<20000&&viaje;i++){avanzar(1/30);const a=ambienteActual().id;if(v.at(-1)!==a)v.push(a);if(i%150===0)pintar()}return v});
  for(const a of ['robledal','senderos','puesto','turbera','paramo','carretera','poblado'])assert.ok(vistos.includes(a),a);
  assert.equal(vistos.at(-1),'puesto');
  await ev(p,()=>paseoGuiado());await tocar(p,'#detener');assert.equal(await ev(p,()=>viaje),null)
 });
 await prueba(T+'Siete ambientes, lluvia y viento',async()=>{
  const r=await ev(p,async()=>{
   const vistos=[];
   for(const a of ambientesCerro){
    estado.x=a.x;estado.y=a.y;centrarCamara();prepararCerro(true);cambioDeLugar();
    await Promise.all([...recursos.enUso()].map(k=>recursos.cargar(k)));pintar();vistos.push(ambienteActual().id)
   }
   estado.x=79;estado.y=36;centrarCamara();prepararCerro(true);cambioDeLugar();
   await Promise.all([...recursos.enUso()].map(k=>recursos.cargar(k)));
   diaInicial=0;datos.lluvia=true;tiempoLibre=23;
   const clima=climaDelCerro(tiempoLibre%CICLO_LIBRE,diaDelCerro(),estado.x);
   const caer=lluviaCerro.caer,soplo=brisaCerro.soplo;let gotas=0,vientos=0;
   lluviaCerro.caer=function(...a){gotas++;return caer.apply(this,a)};
   brisaCerro.soplo=function(...a){vientos++;return soplo.apply(this,a)};
   try{pintar()}finally{lluviaCerro.caer=caer;brisaCerro.soplo=soplo}
   const aire=brisaCerro.actualizar(tiempoLibre,clima),s1=soplo(aire,79);
   const s2=soplo(brisaCerro.actualizar(tiempoLibre+2,clima),79);
   return {vistos,lluvia:clima?.gotas||0,gotas,vientos,cambia:s1!==s2}
  });
  assert.deepEqual(r.vistos,['robledal','senderos','puesto','turbera','paramo','carretera','poblado']);
  assert.ok(r.lluvia>0&&r.gotas>0,'llueve '+JSON.stringify(r));assert.ok(r.vientos>0&&r.cambia,'hay viento '+JSON.stringify(r))
 });
 await prueba(T+'Pausa y cambio de orientación',async()=>{
  await tocar(p,'#pausa');const t=await ev(p,()=>tiempoLibre);await p.waitForTimeout(200);
  assert.equal(await ev(p,()=>tiempoLibre),t);
  await boton(p,'Seguir jugando');assert.equal(await ev(p,()=>$('contenido').children.length),0);
  const pos=await ev(p,()=>[estado.x,estado.y]);
  await p.setViewportSize({width:h,height:w});await p.waitForFunction(a=>W===a,h);
  assert.equal(await ev(p,()=>ancho),h/w>=1.2);await visible(p,'#palanca');
  await p.setViewportSize({width:w,height:h});await p.waitForFunction(a=>W===a,w);
  assert.deepEqual(await ev(p,()=>[estado.x,estado.y]),pos);
  await tocar(p,'#pausa');await boton(p,'Volver al inicio')
 });
 await prueba(T+'Álbum, retos, insignias y postales',async()=>{
  await tocar(p,'#album');
  for(let i=0;i<4;i++){await tocar(p,`#contenido .campo-album:nth-child(${i+1})`);assert.equal(await p.locator('#contenido .campo-album').nth(i).getAttribute('aria-pressed'),'true')}
  await tocar(p,'#contenido .campo-album:nth-child(2)');
  for(let i=0;i<4;i++){
   await p.locator('#contenido .campo').nth(i).tap();await tocar(p,'#contenido button.principal');
   assert.equal(await ev(p,()=>vista),'guardaparques');
   await ev(p,()=>{atras();atras()})
  }
  await tocar(p,'#contenido .campo-album:nth-child(1)');await tocar(p,'#contenido .practicar');
  assert.equal(await ev(p,()=>vista),'reto');await ev(p,()=>cerrar())
 });
 await prueba(T+'Sonido y accesibilidad',async()=>{
  await ev(p,()=>{datos.sonido=true;menuInicio()});
  await tocar(p,'#sonido');assert.equal(await ev(p,()=>datos.sonido),false);
  await tocar(p,'#sonido');await p.waitForFunction(()=>audio?.state==='running',null,{timeout:5000});
  await ev(p,()=>{window.__nodos=0;const o=audio.createOscillator.bind(audio);audio.createOscillator=()=>(__nodos++,o());efecto('pista')});
  assert.ok(await ev(p,()=>__nodos)>0);
  const sinNombre=await ev(p,()=>[...document.querySelectorAll('#inicio button')].filter(b=>!(b.getAttribute('aria-label')||b.textContent.trim())).map(b=>b.id));
  assert.deepEqual(sinNombre,[]);
  await tocar(p,'#ajustes');await boton(p,'Reducir el movimiento');assert.equal(await ev(p,()=>datos.reducir&&gestureMode==='off'),true);
  await boton(p,'Reducir el movimiento');
  const tieneVoz=await ev(p,()=>'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window);
  if(tieneVoz){await boton(p,'Leer las pistas en voz alta');assert.ok(await ev(p,()=>datos.voz));await boton(p,'Leer las pistas en voz alta')}
  await p.keyboard.press('Escape');assert.equal(await ev(p,()=>panel.open),false);
  await ev(p,()=>iniciar(0));const x=await ev(p,()=>estado.x);await p.keyboard.down('ArrowRight');await p.waitForTimeout(300);await p.keyboard.up('ArrowRight');
  assert.ok(await ev(p,()=>estado.x)>x);await p.keyboard.press('p');assert.equal(await ev(p,()=>vista),'pausa');
  assert.equal(await ev(p,()=>document.querySelector('#contenido .cab h2').id),'encabezado')
 });
 await prueba(T+'sin errores de página',async()=>assert.deepEqual(p.errores,[]));
 await c.close()
}

await prueba('Partida guardada por la versión anterior',async()=>{
 const prev=op.base?await servir(op.base):s;
 try{
  const c0=await contexto(390,844);const a=await abrirPagina(c0,'jugar/',prev.url);
  await a.locator('#grandes').tap();await a.locator('#jugar').tap();
  await ev(a,()=>{iniciar(indiceRuta('turbera'));acertar(objetos().find(o=>o.id===actual()[0]));casa();iniciar(indiceRuta('parque'),true);estado.x=160;estado.y=40;casa()});
  const guardado=await ev(a,()=>localStorage.getItem(KEY));await c0.close();
  const c=await contexto(390,844);await c.addInitScript(g=>{if(!sessionStorage.x){localStorage.setItem('huellas.explora.2',g);sessionStorage.x=1}},guardado);
  const p=await abrirPagina(c);
  assert.match(await p.locator('#jugar').textContent(),/Continuar/);assert.equal(await p.locator('#estadoPaseo').textContent(),'Retomar');
  assert.equal(await ev(p,()=>datos.peques),false);
  await p.locator('#jugar').tap();assert.deepEqual(await ev(p,()=>[fase().id,estado.paso]),['turbera',1]);
  await ev(p,()=>casa());await p.locator('#libreInicio').tap();assert.equal(await ev(p,()=>Math.round(estado.x)),160);
  assert.deepEqual(p.errores,[]);await c.close()
 }finally{if(prev!==s)await prev.cerrar()}
});

await b.close();await s.cerrar();
console.log(`${pasan} pruebas de navegador correctas, ${fallan.length} fallidas`);
process.exitCode=fallan.length?1:0;
