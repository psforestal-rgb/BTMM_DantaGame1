// Compara el rendimiento de varias versiones de Explora en Chromium emulado.
// Uso: node tools/rendimiento-explora.mjs main=../base pr=../pr nueva=. [--corridas=5] [--salida=archivo.json]
// Cada corrida abre dos sesiones nuevas: una entra directo a Vida libre y otra empieza por Aventura.
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {cpus,platform,release,totalmem} from 'node:os';
import {servir,navegador,PERFIL} from './navegador-explora.mjs';
import {observar,registrarFallas} from './observar-explora.mjs';
import {ordenRonda,revisarOrden} from './orden-explora.mjs';

export const CONDICIONES={cpu:1,latencia:40,bajada:8*1024*1024/8,subida:2*1024*1024/8,camino:6000,repeticiones:2,cuadroLargo:50};

export function percentil(v,p){const o=[...v].sort((a,b)=>a-b);return o[Math.min(o.length-1,Math.max(0,Math.ceil(p*o.length)-1))]}
export const mediana=v=>{const o=[...v].sort((a,b)=>a-b),m=o.length>>1;return o.length%2?o[m]:(o[m-1]+o[m])/2};

function preparar(){
 let s=20261228;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 const lienzos=[];
 const crear=Document.prototype.createElement;
 Document.prototype.createElement=function(t,o){const e=crear.call(this,t,o);if(t==='canvas')lienzos.push(new WeakRef(e));return e};
 window.__memoriaLienzos=()=>lienzos.reduce((a,r)=>{const c=r.deref();return a+(c?c.width*c.height*4:0)},canvas.width*canvas.height*4);
 const ob=new MutationObserver(()=>{
  const j=document.getElementById('jugar');
  if(j&&!j.disabled&&!window.__listo){window.__listo=performance.now();ob.disconnect()}
 });
 ob.observe(document,{subtree:true,attributes:true,attributeFilter:['disabled']});
 window.__toques=[];
 for(const t of ['pointerdown','click','keydown'])window.addEventListener(t,e=>__toques.push([t,e.timeStamp]),true);
}

async function sesion(b,url,caliente,k){
 const c=await b.newContext(PERFIL);
 await c.addInitScript(preparar);await c.addInitScript(registrarFallas);
 if(caliente){
  const w=await c.newPage();
  await w.goto(url+'jugar/');await w.waitForFunction(()=>window.__listo);
  await w.evaluate(async()=>{
   const espera=ms=>new Promise(r=>setTimeout(r,ms));
   iniciar(0);await espera(600);casa();datos.partida=null;
   iniciar(indiceRuta('parque'),true);await espera(1500);
   concierto.abrir('libre');await espera(600);concierto.cerrarLibre();cerrar();
   retoGuardas('guarda',cerrar,cerrar);await espera(500);retoFoto(0,cerrar);await espera(400);cerrar();
   window.addEventListener('pagehide',()=>localStorage.clear())
  });
  await w.close()
 }
 const p=await c.newPage(),errores=[];
 p.on('pageerror',e=>errores.push(e.message));
 const cdp=await c.newCDPSession(p);
 const red={bytes:0,solicitudes:0,urls:[]};
 cdp.on('Network.requestWillBeSent',e=>{red.solicitudes++;red.urls.push(e.request.url)});
 cdp.on('Network.loadingFinished',e=>{red.bytes+=e.encodedDataLength});
 await cdp.send('Network.enable');
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:k.cpu});
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:k.latencia,downloadThroughput:k.bajada,uploadThroughput:k.subida});
 await p.goto(url+'jugar/',{waitUntil:'commit'});
 await p.waitForFunction(()=>window.__listo,null,{timeout:60000});
 const jugar=await p.evaluate(()=>window.__listo);
 await observar(p);
 await p.evaluate(()=>{const f=reiniciarMosaico;window.__reinicios=0;reiniciarMosaico=function(...a){if(mundoGrande())__reinicios++;return f.apply(this,a)}});
 await p.waitForTimeout(300);
 return {c,p,cdp,red,errores,jugar,bytesInicial:red.bytes,solicitudesInicial:red.solicitudes}
}

const pintado=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))));

// Toque real de Playwright. Devuelve el instante del clic dentro de la página.
async function tocar(p,destino){
 const l=typeof destino==='string'?p.locator(destino).first():destino;
 await p.evaluate(()=>{__toques.length=0});
 await l.tap();
 return p.evaluate(()=>(__toques.find(t=>t[0]==='click')||__toques[0])[1])
}

// Entra con un toque y anota cuándo queda listo el primer cuadro de la partida. Se toma al terminar el
// manejador del botón, para que una versión que pinta dos veces al entrar cuente ambas pasadas.
async function entrar(p,sel){
 await p.evaluate(sel=>{
  window.__primero=0;let pinto=false;const b=document.querySelector(sel),f=b.onclick;
  __obs.alPintar=o=>{if(juega){pinto=true;o.alPintar=null}};
  b.onclick=function(e){b.onclick=f;f.call(this,e);if(pinto)__primero=performance.now();else __obs.alPintar=o=>{if(juega){o.alPintar=null;__primero=performance.now()}}}
 },sel);
 const t=await tocar(p,sel);
 await p.waitForFunction(()=>window.__primero);
 return {t,primero:(await p.evaluate(()=>__primero))-t}
}

async function escenaCompleta(p,t){
 const e=await p.evaluate(()=>__esperarEscena(30000));
 const guardas=await p.evaluate(()=>__guardasPintadas());
 return {ms:e.instante==null?null:e.instante-t,tipo:e.tipo,visibles:e.visibles,lejanas:e.lejanas,faltan:e.faltan,respaldo:e.respaldo,guardas}
}

async function esperarMovimiento(p){
 await p.evaluate(()=>{
  const x0=estado.x,y0=estado.y;
  window.__mov=new Promise(ok=>{
   const reloj=setTimeout(()=>{__obs.alPintar=null;ok(null)},10000);
   __obs.alPintar=o=>{if(estado.x!==x0||estado.y!==y0){clearTimeout(reloj);o.alPintar=null;ok({fin:performance.now(),dedo:mando.dedo!==null})}}
  })
 })
}

// Gesto táctil real sobre la palanca. Devuelve el instante del primer cuadro en que la danta se movió.
async function gestoPalanca(p,cdp){
 const r=await p.locator('#palanca').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
 await esperarMovimiento(p);
 await p.evaluate(()=>{__toques.length=0});
 const t=(type,px)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y}]});
 await t('touchStart',x);await t('touchMove',x+r.width*.25);
 const m=await p.evaluate(()=>__mov);
 const ini=await p.evaluate(()=>__toques.find(t=>t[0]==='pointerdown')?.[1]);
 await t('touchEnd');
 if(!m?.dedo)throw Error('La palanca no respondió al gesto táctil');
 return {fin:m.fin,respuesta:m.fin-ini}
}

// Espera a que una condición de la página se cumpla y se presente el cuadro siguiente.
const hasta=(p,fn)=>p.evaluate(f=>new Promise(ok=>{
 const prueba=new Function('return ('+f+')()'),lim=performance.now()+30000;
 const mirar=()=>{
  if(prueba())requestAnimationFrame(()=>setTimeout(()=>ok(performance.now()),0));
  else if(performance.now()>lim)ok(null);else requestAnimationFrame(mirar)
 };mirar()}),String(fn));

async function medir(b,url,caliente,k){
 const r={};
 // Sesión 1: Vida libre directa desde una portada nueva.
 {
  const s=await sesion(b,url,caliente,k),{p}=s;
  Object.assign(r,{jugar:s.jugar,bytesInicial:s.bytesInicial,solicitudesInicial:s.solicitudesInicial});
  const {t,primero}=await entrar(p,'#libreInicio');
  r.vidaPrimerCuadro=primero;
  const e=await escenaCompleta(p,t);
  r.vidaEscenaCompleta=e.ms;r.escena=e;r.reiniciosEntrada=await p.evaluate(()=>__reinicios);
  r.tactilVida=(await gestoPalanca(p,s.cdp)).respuesta;
  // Teclado como métrica aparte: entrada a Aventura en esta misma sesión.
  await p.evaluate(()=>{casa();datos.partida=null});await pintado(p);
  const a=await entrar(p,'#jugar');
  await esperarMovimiento(p);
  await p.keyboard.down('ArrowRight');
  const m=await p.evaluate(()=>__mov);
  await p.keyboard.up('ArrowRight');
  r.teclado=m?m.fin-a.t:null;
  r.errores=[...s.errores];
  await s.c.close()
 }
 // Sesión 2: Aventura con gesto táctil, reto, actividad, recorrido y memoria.
 const s=await sesion(b,url,caliente,k),{p,cdp}=s;
 r.jugar2=s.jugar;
 const a=await entrar(p,'#jugar');
 r.aventuraPrimerCuadro=a.primero;
 const g=await gestoPalanca(p,cdp);
 r.tactil=g.fin-a.t;r.respuestaPalanca=g.respuesta;
 // Primer reto utilizable desde la portada: Álbum, Retos, ficha y botón del reto.
 await p.evaluate(()=>{casa();datos.partida=null});await pintado(p);
 const t0=await tocar(p,'#album');
 await tocar(p,'#contenido .campo-album:nth-child(2)');
 await tocar(p,'#contenido .ficha.campo.guarda');
 const tr=await tocar(p,'#contenido button.principal');
 const listoReto=await hasta(p,()=>{
  const fig=document.querySelector('#contenido canvas.figura'),op=document.querySelector('#contenido .pruebas button:not(:disabled)');
  if(vista!=='guardaparques'||!fig||!op)return false;
  const cv=window.__muestra??=Object.assign(document.createElement('canvas'),{width:8,height:8}),x=cv.getContext('2d',{willReadFrequently:true});
  x.clearRect(0,0,8,8);x.drawImage(fig,0,0,8,8);
  return x.getImageData(0,0,8,8).data.some((v,i)=>i%4===3&&v>0)
 });
 r.reto=listoReto==null?null:listoReto-t0;r.retoDesdeBoton=listoReto==null?null:listoReto-tr;
 await p.evaluate(()=>{cerrar();window.__muestra=null;datos.paseo=null});
 // Desafío de fotos del álbum: utilizable cuando las dos fotos están cargadas.
 await tocar(p,'#album');
 const tf=await tocar(p,'#contenido .practicar');
 const listoFoto=await hasta(p,()=>{const f=[...document.querySelectorAll('#contenido .comparar img')];return vista==='reto'&&f.length===2&&f.every(i=>i.complete&&i.naturalWidth>0)});
 r.retoFotos=listoFoto==null?null:listoFoto-tf;
 await p.evaluate(()=>cerrar());
 // Primera actividad desde Vida libre.
 const v=await entrar(p,'#libreInicio');
 await escenaCompleta(p,v.t);
 await tocar(p,'#pausa');
 const tc=await tocar(p,p.locator('#contenido button',{hasText:'El concierto del amanecer'}).first());
 const listoAct=await hasta(p,()=>vista==='concierto'&&concierto.pedidas.every(x=>recursos.imagen(x)||__obs.fallidas.has(x))&&
  [...document.querySelectorAll('#contenido button')].some(b=>b.textContent.includes('Empezar')&&!b.disabled));
 r.actividad=listoAct==null?null:listoAct-tc;
 await p.waitForTimeout(300);await p.evaluate(()=>{concierto.cerrarLibre();cerrar()});await pintado(p);

 Object.assign(r,await p.evaluate(async k=>{
  const cuadro=()=>new Promise(r=>requestAnimationFrame(r));
  const pintado=async()=>{await cuadro();await new Promise(r=>setTimeout(r,0))};
  dantaFace.seed=12345;const r0=__reinicios;
  // Recorrido: caminar hacia el este y volver, con el reloj en la lluvia.
  estado.x=92;estado.y=40;tiempoLibre=20;centrarCamara();prepararCerro(true);
  await __esperarEscena(20000);await new Promise(r=>setTimeout(r,1000));
  const intervalos=[],trabajo=[];
  __obs.alPintar=o=>trabajo.push(o.trabajo);
  const ini=performance.now(),fin=ini+k.camino;let antes=0;
  while(performance.now()<fin){
   const ms=await cuadro();if(antes)intervalos.push(ms-antes);antes=ms;
   teclas.clear();if(panel.open)cerrar();
   teclas.add(performance.now()-ini<k.camino/2?'ArrowRight':'ArrowLeft')
  }
  __obs.alPintar=null;teclas.clear();const reiniciosRecorrido=__reinicios-r0;
  // Repetir el recorrido para medir la memoria.
  for(let i=0;i<k.repeticiones;i++){
   casa();datos.partida=null;datos.paseo=null;iniciar(0);await pintado();
   for(const f of fase().pasos.slice(0,3))acertar(objetos().find(o=>o.id===f[0]));
   espera=0;cierre();await new Promise(r=>setTimeout(r,200));concierto.salir();datos.partida=null;
   iniciar(indiceRuta('parque'),true);
   for(const x of [15,50,120,160,200,240,160,79]){estado.x=x;centrarCamara();prepararCerro(true);pintar();await new Promise(r=>setTimeout(r,250))}
   mostrarAlbum(cerrar,'guardas');await new Promise(r=>setTimeout(r,300));mostrarAlbum(cerrar,'laminas');cerrar();
   pausar();plano(pausar);cerrar()
  }
  await __esperarEscena(20000);await new Promise(r=>setTimeout(r,1500));
  return {intervalos,trabajo,reiniciosRecorrido,reiniciosTotal:__reinicios}
 },k));
 for(let i=0;i<3;i++){await cdp.send('HeapProfiler.collectGarbage');await p.waitForTimeout(100)}
 const heap=await cdp.send('Runtime.getHeapUsage');
 Object.assign(r,await p.evaluate(()=>{
  let img=0;for(const x of Object.keys(recursosArte)){const i=recursos.imagen(x);if(i)img+=i.width*i.height*4}
  return {lienzos:window.__memoriaLienzos(),imagenes:img,teselas:mosaico.bytes,poses:gaitFrames.size+faceFrames.size}
 }),{heap:heap.usedSize+(heap.backingStorageSize||0),bytesTotal:s.red.bytes,solicitudesTotal:s.red.solicitudes,
  duplicadas:[...new Set(s.red.urls.filter((u,i)=>s.red.urls.indexOf(u)!==i))]});
 r.errores.push(...s.errores);
 Object.assign(r,{cuadroMediana:mediana(r.intervalos),cuadroP95:percentil(r.intervalos,.95),cuadros:r.intervalos.length,
  cuadrosLargos:r.intervalos.filter(x=>x>k.cuadroLargo).length,pintarMediana:mediana(r.trabajo),pintarP95:percentil(r.trabajo,.95)});
 await s.c.close();
 return r
}

export const METRICAS=['bytesInicial','solicitudesInicial','bytesTotal','solicitudesTotal','jugar','jugar2','vidaPrimerCuadro',
 'vidaEscenaCompleta','tactilVida','teclado','aventuraPrimerCuadro','tactil','respuestaPalanca','reto','retoDesdeBoton','retoFotos','actividad',
 'cuadroMediana','cuadroP95','cuadrosLargos','cuadros','pintarMediana','pintarP95','lienzos','imagenes','teselas','heap','poses'];

export function resumir(corridas){
 const m={};
 for(const k of METRICAS){
  const v=corridas.map(c=>c[k]).filter(x=>x!=null);
  m[k]=v.length?{mediana:mediana(v),min:Math.min(...v),max:Math.max(...v),n:v.length,valores:v}:null
 }
 const todos=corridas.flatMap(c=>c.intervalos);
 m.cuadrosTodos={mediana:mediana(todos),p95:percentil(todos,.95),n:todos.length};
 m.escenas=corridas.map(c=>c.escena.tipo);
 return m
}

if(process.argv[1]?.endsWith('rendimiento-explora.mjs')){
 const args=process.argv.slice(2).filter(a=>!a.startsWith('--'));
 const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
 const n=+(op.corridas||5),k={...CONDICIONES};
 for(const x in k)if(op[x])k[x]=+op[x];
 const versiones=[];
 for(const [i,a] of args.entries()){
  const [nombre,dir]=a.includes('=')?a.split('='):[['base','candidata'][i]||'v'+i,a];
  let sha=null;try{sha=execFileSync('git',['-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim()}catch{}
  versiones.push({nombre,sha,s:await servir(dir),fria:[],caliente:[]})
 }
 const b=await navegador(['--js-flags=--expose-gc']);
 const modos=op.modo?[op.modo]:['fria','caliente'];
 const salida={condiciones:{...k,corridas:n,perfil:PERFIL,chromium:b.version(),emulacion:true,androidFisico:false,
  equipo:{cpu:cpus()[0]?.model,nucleos:cpus().length,sistema:platform()+' '+release(),memoria:totalmem(),node:process.version},
  revisiones:Object.fromEntries(versiones.map(v=>[v.nombre,v.sha])),inicio:new Date().toISOString()},orden:[]};
 for(let i=0;i<n;i++)for(const modo of modos){
  // Alternar el orden para no favorecer a ninguna versión.
  const fila=ordenRonda(versiones,i);
  salida.orden.push({corrida:i+1,modo,versiones:fila.map(v=>v.nombre)});
  for(const v of fila){
   const r=await medir(b,v.s.url,modo==='caliente',k);r.corrida=i+1;r.posicion=fila.indexOf(v)+1;v[modo].push(r);
   console.error(`${modo} ${i+1}/${n} ${v.nombre}: jugar ${r.jugar|0} vida ${r.vidaPrimerCuadro|0} escena ${r.vidaEscenaCompleta|0} ${r.escena.tipo} tactil ${r.tactil|0} teclado ${r.teclado|0} reto ${r.reto|0} act ${r.actividad|0} p95 ${r.cuadroP95.toFixed(0)} lienzos ${(r.lienzos/1e6).toFixed(1)}MB ${r.errores.join(' ')}`)
  }
  for(const v of versiones){salida[v.nombre]={};for(const m of modos)if(v[m].length)salida[v.nombre][m]={resumen:resumir(v[m]),corridas:v[m]}}
  if(op.salida)writeFileSync(op.salida,JSON.stringify(salida))
 }
 for(const v of versiones){
  await v.s.cerrar();
  for(const modo of modos)console.log(v.nombre,modo,JSON.stringify(Object.fromEntries(METRICAS.map(x=>[x,salida[v.nombre][modo].resumen[x]?.mediana]))))
 }
 await b.close();
 const r=revisarOrden(salida.orden,versiones.map(v=>v.nombre));
 if(r.errores.length){console.error(r.errores.join('\n'));process.exitCode=1}
}
