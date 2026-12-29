// Compara el rendimiento de Explora entre una versión base y una candidata en Chromium emulado.
// Uso: node tools/rendimiento-explora.mjs <carpeta-base> <carpeta-candidata> [--corridas=5] [--salida=archivo.json]
import {writeFileSync} from 'node:fs';
import {servir,navegador,PERFIL} from './navegador-explora.mjs';

export const CONDICIONES={cpu:1,latencia:40,bajada:8*1024*1024/8,subida:2*1024*1024/8,camino:6000,repeticiones:2};

function percentil(v,p){const o=[...v].sort((a,b)=>a-b);return o[Math.min(o.length-1,Math.ceil(p*o.length)-1)]}
const mediana=v=>{const o=[...v].sort((a,b)=>a-b),m=o.length>>1;return o.length%2?o[m]:(o[m-1]+o[m])/2};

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
}

async function medir(b,url,caliente,k){
 const c=await b.newContext(PERFIL);
 const errores=[];
 let p=await c.newPage();
 await c.addInitScript(preparar);
 if(caliente){
  await p.goto(url+'jugar/');await p.waitForFunction(()=>window.__listo);
  await p.evaluate(async()=>{
   $('jugar').click();await Promise.all([...recursos.enUso()].map(x=>recursos.cargar(x)));
   casa();datos.partida=null;$('libreInicio').click();await Promise.all([...recursos.enUso()].map(x=>recursos.cargar(x)));
   guiasCerro.preparar();concierto.abrir('libre');await new Promise(r=>setTimeout(r,800))
  });
  await p.evaluate(()=>{window.addEventListener('pagehide',()=>localStorage.clear())});
  await p.close();p=await c.newPage()
 }
 p.on('pageerror',e=>errores.push(e.message));
 const cdp=await c.newCDPSession(p);
 let bytes=0,solicitudes=0;const urls=[];
 cdp.on('Network.requestWillBeSent',e=>{solicitudes++;urls.push(e.request.url)});
 cdp.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength});
 await cdp.send('Network.enable');
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:k.cpu});
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:k.latencia,downloadThroughput:k.bajada,uploadThroughput:k.subida});
 await p.goto(url+'jugar/',{waitUntil:'commit'});
 await p.waitForFunction(()=>window.__listo,null,{timeout:60000});
 const jugar=await p.evaluate(()=>window.__listo);
 await p.evaluate(()=>Promise.all([...recursos.enUso()].map(x=>recursos.cargar(x))));
 await p.waitForTimeout(300);
 const r={jugar,bytesInicial:bytes,solicitudesInicial:solicitudes};
 Object.assign(r,await p.evaluate(async k=>{
  const cuadro=()=>new Promise(r=>requestAnimationFrame(()=>r()));
  const pintado=async()=>{await cuadro();await new Promise(r=>setTimeout(r,0))};
  const tocar=async el=>{const t=performance.now();el.click();await pintado();return performance.now()-t};
  dantaFace.seed=12345;
  // Desde el toque de Jugar hasta que la danta responde al teclado.
  const t0=performance.now();$('jugar').click();
  const x0=estado.x;teclas.add('ArrowRight');
  while(estado.x===x0)await cuadro();
  teclas.clear();const control=performance.now()-t0;
  await new Promise(r=>setTimeout(r,500));
  casa();datos.partida=null;await pintado();
  const vida=await tocar($('libreInicio'));
  // Tiempo hasta que está el arte del tramo de entrada.
  const t1=performance.now();await Promise.all([...recursos.enUso()].map(x=>recursos.cargar(x)));await pintado();
  const arteVida=vida+performance.now()-t1;
  await new Promise(r=>setTimeout(r,1500));
  pausar();await pintado();
  const act=[...$('contenido').querySelectorAll('button')].find(b=>b.textContent.includes('El concierto del amanecer'));
  const actividad=await tocar(act);
  await new Promise(r=>setTimeout(r,300));concierto.cerrarLibre();cerrar();await pintado();
  // Recorrido: caminar hacia el este y volver, con el reloj en la lluvia.
  estado.x=92;estado.y=40;tiempoLibre=20;centrarCamara();prepararCerro(true);
  await Promise.all([...recursos.enUso()].map(x=>recursos.cargar(x)));await pintado();await new Promise(r=>setTimeout(r,1500));
  const intervalos=[],trabajo=[];
  const real=pintar;let antes=0;
  pintar=function(){const a=performance.now();real();trabajo.push(performance.now()-a)};
  const fin=performance.now()+k.camino,ini=performance.now();
  while(performance.now()<fin){
   const ms=await new Promise(r=>requestAnimationFrame(r));
   if(antes)intervalos.push(ms-antes);antes=ms;
   teclas.clear();if(panel.open)cerrar();
   teclas.add(performance.now()-ini<k.camino/2?'ArrowRight':'ArrowLeft')
  }
  pintar=real;teclas.clear();
  // Repetir el recorrido para medir la memoria.
  for(let i=0;i<k.repeticiones;i++){
   casa();datos.partida=null;datos.paseo=null;iniciar(0);await pintado();
   for(const f of fase().pasos.slice(0,3)){const o=objetos().find(o=>o.id===f[0]);acertar(o)}
   espera=0;cierre();await new Promise(r=>setTimeout(r,200));concierto.salir();datos.partida=null;
   iniciar(indiceRuta('parque'),true);
   for(const x of [15,50,120,160,200,240,160,79]){estado.x=x;centrarCamara();prepararCerro(true);pintar();await new Promise(r=>setTimeout(r,250))}
   mostrarAlbum(cerrar,'guardas');await new Promise(r=>setTimeout(r,300));mostrarAlbum(cerrar,'laminas');cerrar();
   pausar();plano(pausar);cerrar()
  }
  await Promise.all([...recursos.enUso()].map(x=>recursos.cargar(x)));await new Promise(r=>setTimeout(r,1500));
  return {control,vida,arteVida,actividad,intervalos,trabajo}
 },k));
 for(let i=0;i<3;i++){await cdp.send('HeapProfiler.collectGarbage');await p.waitForTimeout(100)}
 const heap=await cdp.send('Runtime.getHeapUsage');
 Object.assign(r,await p.evaluate(()=>{
  let img=0;for(const x of Object.keys(recursosArte)){const i=recursos.imagen(x);if(i)img+=i.width*i.height*4}
  return {lienzos:window.__memoriaLienzos(),imagenes:img,teselas:mosaico.bytes}
 }),{heap:heap.usedSize+(heap.backingStorageSize||0),bytesTotal:bytes,solicitudesTotal:solicitudes,
  duplicadas:[...new Set(urls.filter((u,i)=>urls.indexOf(u)!==i))],errores});
 await c.close();
 return r
}

export function resumir(corridas){
 const m={};
 for(const k of ['bytesInicial','solicitudesInicial','bytesTotal','solicitudesTotal','jugar','control','vida','arteVida','actividad','lienzos','imagenes','teselas','heap'])
  m[k]=mediana(corridas.map(c=>c[k]));
 for(const k of ['intervalos','trabajo']){
  const v=corridas.flatMap(c=>c[k]);m[k+'Mediana']=mediana(v);m[k+'P95']=percentil(v,.95)
 }
 return m
}

if(process.argv[1]?.endsWith('rendimiento-explora.mjs')){
 const [base,cand]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
 const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
 const n=+(op.corridas||5),k={...CONDICIONES};
 for(const x in k)if(op[x])k[x]=+op[x];
 const versiones=[];
 for(const [nombre,dir] of [['base',base],['candidata',cand]])if(dir)versiones.push({nombre,s:await servir(dir),fria:[],caliente:[]});
 const b=await navegador(['--js-flags=--expose-gc']);
 const modos=op.modo?[op.modo]:['fria','caliente'];
 for(let i=0;i<n;i++)for(const modo of modos){
  // Alternar el orden para no favorecer a ninguna versión.
  for(const v of i%2?[...versiones].reverse():versiones){
   const r=await medir(b,v.s.url,modo==='caliente',k);v[modo].push(r);
   console.error(`${modo} ${i+1}/${n} ${v.nombre}: jugar ${r.jugar|0} control ${r.control|0} vida ${r.vida|0} act ${r.actividad|0} cuadro ${mediana(r.intervalos).toFixed(1)} p95 ${percentil(r.intervalos,.95).toFixed(1)} lienzos ${(r.lienzos/1e6).toFixed(1)}MB ${r.errores.join(' ')}`)
  }
 }
 const salida={condiciones:{...k,corridas:n,perfil:PERFIL,chromium:b.version()}};
 for(const v of versiones){salida[v.nombre]={};for(const modo of modos)salida[v.nombre][modo]={resumen:resumir(v[modo]),corridas:v[modo]};await v.s.cerrar()}
 await b.close();
 if(op.salida)writeFileSync(op.salida,JSON.stringify(salida));
 for(const v of versiones)for(const modo of modos)console.log(v.nombre,modo,JSON.stringify(salida[v.nombre][modo].resumen));
}
