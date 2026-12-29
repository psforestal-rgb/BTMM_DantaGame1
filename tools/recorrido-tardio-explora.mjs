// Compara píxel por píxel un recorrido de Vida libre en el que el arte llega tarde y en un orden fijo.
// Uso: node tools/recorrido-tardio-explora.mjs <carpeta-base> <carpeta-candidata> [--tamanos=390x844,...] [--control]
// --control desactiva la actualización del fondo en la candidata: debe aparecer al menos una diferencia de píxeles
// sin fallos de la prueba.
import {servir,navegador} from './navegador-explora.mjs';
import {compararCuadros} from './comparar-cuadros.mjs';
import {writeFileSync} from 'node:fs';

function preparar(){
 let s=9091;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 window.__semilla=n=>{s=n};
 window.requestIdleCallback=()=>0;
 // Cada descarga espera hasta que la prueba la libera.
 const red=window.__red={cola:new Map(),libres:new Set(),cortada:false};
 const pedir=window.fetch;
 window.fetch=function(u,...a){
  const d=String(u);
  if(red.cortada||!red.libres.has(d))return Promise.reject(Error('sin red'));
  return pedir.call(this,u,...a)
 };
 const match=Cache.prototype.match;
 Cache.prototype.match=function(u,...a){const d=String(u);
  if(red.cortada)return Promise.resolve(undefined);
    return new Promise(ok=>red.cola.set(d,bien=>{if(bien){red.libres.add(d);match.call(this,u,...a).then(ok)}else{red.libres.delete(d);ok(undefined)}}))};
 const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
 Object.defineProperty(HTMLImageElement.prototype,'src',{...src,set(v){if(red.cortada&&String(v).includes('arte/')){queueMicrotask(()=>this.onerror?.(new Event('error')));return}src.set.call(this,v)}});
}

async function montar(control){
 cuadro=()=>{};anticiparPronto=()=>{};
 if(control)recursos.alCambiar(()=>{if(listo)pintar()});
 const red=__red,raf=()=>new Promise(r=>requestAnimationFrame(r)),turno=()=>new Promise(r=>setTimeout(r,0));
 const dir=k=>{const e=recursos.entrada(k);return e.src+(e.version?'?v='+e.version:'')};
 const asentarse=async()=>{
  for(let i=0;i<400;i++){
   const falta=[...recursos.enUso()].filter(k=>!recursos.imagen(k)&&!red.cola.has(dir(k))&&!red.fallidas.has(k));
   if(!falta.length)return;await turno()
  }
  throw Error('descargas sin llegar a la cola')
 };red.fallidas=new Set();
 const R=window.__R={fotos:[],reinicios:0};
 const reiniciar=reiniciarMosaico;reiniciarMosaico=(...a)=>{R.reinicios++;return reiniciar(...a)};
 R.foto=(n,cv=canvas)=>{
  const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,A=new Uint32Array(d.buffer);let h=2166136261,g=0;
  for(let i=0;i<A.length;i++){h=Math.imul(h^A[i],16777619)>>>0;g=(g+A[i]*(i%97+1))>>>0}
  R.fotos.push([n,cv.width+'x'+cv.height+':'+h+':'+g])
 };
 R.teselas=n=>{for(const gr of mosaico.grupos)for(const [k,t] of [...gr.teselas].sort())R.foto(n+'/'+gr.f+'/'+k,t.lienzo)};
 // Libera en orden alfabético una fracción de las imágenes pendientes, de a una.
 R.llegar=async(frac=1,bien=true)=>{
  await asentarse();
  const ks=[...recursos.enUso()].filter(k=>!recursos.imagen(k)&&red.cola.has(dir(k))).sort();
  const lote=ks.slice(0,Math.ceil(ks.length*frac));
  for(let i=0;i<lote.length;i++){
   const g=lote.slice(i,i+1);
   for(const k of g){const d=dir(k),f=red.cola.get(d);red.cola.delete(d);f(bien)}
   await Promise.all(g.map(k=>recursos.cargar(k)));await raf();await turno()
  }
  await raf();await raf()
 };
 R.paso=n=>{for(let i=0;i<n;i++){avanzar(1/30);if(i%6===5)pintar()}pintar()};
 R.andar=async(n,tecla,tramos,pref)=>{
  for(let i=0;i<tramos;i++){
   teclas.add(tecla);R.paso(n);teclas.delete(tecla);
   R.foto(pref+i+'-antes');await R.llegar(i%2?.5:.34);pintar();anticipar(1e9);R.foto(pref+i+'-despues')
  }
 };
 Object.assign(datos,{sonido:false,voz:false,reducir:false,ciclo:true,lluvia:true,viento:true,paseo:null});
 await new Promise(r=>guiasCerro.preparar(r));
 await R.llegar();
 __semilla(11);tiempo=2;dantaFace.seed=5;dantaFace.clock=0;dantaFace.ultimoGuino=-99;
 $('libreInicio').click();
 R.foto('entrada');await R.llegar(.4);pintar();R.foto('entrada-parcial');
 await R.andar(20,'ArrowRight',3,'este-');
 await R.llegar();pintar();R.foto('este-completo');R.teselas('este');
 await R.andar(20,'ArrowLeft',3,'oeste-');
 await R.llegar();pintar();R.foto('vuelta');
 // Los siete ambientes con llegada tardía, lluvia, viento, día y noche.
 for(const a of ambientesCerro){
  estado.x=a.x-6;estado.y=a.y;estado.dir=1;centrarCamara();prepararCerro(true);cambioDeLugar();aviso();pintar();
  R.foto(a.id+'-llegada');
  await R.andar(12,'ArrowRight',2,a.id+'-');
  await R.llegar();
  for(const t of [3,22,40,62]){tiempoLibre=t;pintar();R.foto(a.id+'-'+t)}
 }
 // Pérdida y recuperación de red.
 estado.x=20;estado.y=40;estado.dir=-1;centrarCamara();prepararCerro(true);cambioDeLugar();pintar();await R.llegar();
 red.cortada=true;red.libres.clear();
 estado.x=150;estado.y=40;estado.dir=1;centrarCamara();prepararCerro(true);cambioDeLugar();
 await Promise.all([...recursos.enUso()].map(k=>recursos.cargar(k)));for(const k of recursos.enUso())if(!recursos.imagen(k))red.fallidas.add(k);await raf();await raf();pintar();R.foto('sin-red');
 R.sinRed=[...recursos.enUso()].filter(k=>!recursos.imagen(k)).length;
 red.cortada=false;red.fallidas.clear();window.dispatchEvent(new Event('online'));
 await R.llegar(.5);pintar();R.foto('red-parcial');await R.llegar();pintar();R.foto('red-vuelta');
 // Pausa y mapa.
 pausar();R.foto('pausa');plano(pausar);R.foto('mapa',document.querySelector('#contenido canvas.plano'));cerrar();pintar();R.foto('tras-pausa')
}

async function seguir(){
 const R=__R;
 pintar();R.foto('girada');
 await R.andar(12,'ArrowLeft',2,'girada-');await R.llegar();pintar();R.foto('girada-completa')
}

async function cerrarRecorrido(){
 const R=__R;
 pintar();R.foto('regreso');
 // Partida guardada y retomada desde la portada.
 casa();await R.llegar();pintar();R.foto('portada');
 leer();menuInicio();
 $('libreInicio').click();R.foto('retomar');await R.llegar(.5);pintar();R.foto('retomar-parcial');await R.llegar();pintar();R.foto('retomar-completa');
 // Capítulo 2, que usa el mismo mosaico.
 casa();datos.partida=null;iniciar(indiceRuta('senderos'));await R.llegar(.5);pintar();R.foto('capitulo2-parcial');await R.llegar();pintar();R.foto('capitulo2');
 pausar();plano(pausar);const m=document.querySelector('#contenido canvas.plano');if(m)R.foto('mapa-capitulo2',m);cerrar();
 return {fotos:R.fotos,reinicios:R.reinicios,compuestas:mosaico.compuestas,sinRed:R.sinRed}
}

async function correr(b,url,w,h,control){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 try{
  await c.addInitScript(preparar);
  const p=await c.newPage(),errores=[];p.on('pageerror',e=>errores.push(e.message));
  await p.goto(url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
  await p.evaluate(montar,control);
  await p.setViewportSize({width:h,height:w});await p.waitForFunction(a=>W===a,h);
  await p.evaluate(seguir);
  await p.setViewportSize({width:w,height:h});await p.waitForFunction(a=>W===a,w);
  const r=await p.evaluate(cerrarRecorrido);
  return {...r,errores}
 }finally{await c.close()}
}

const [base,cand]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const tam=(op.tamanos||'390x844').split(',').map(t=>t.split('x').map(Number));
const sb=await servir(base),sc=await servir(cand),b=await navegador();
const control='control' in op,informe=[];
const requeridas=['entrada','entrada-parcial','este-completo','vuelta','sin-red','red-parcial','red-vuelta','pausa','mapa','tras-pausa',
 'girada','girada-completa','regreso','portada','retomar','retomar-completa','capitulo2','mapa-capitulo2',
 ...['robledal','senderos','puesto','turbera','paramo','carretera','poblado'].flatMap(a=>[3,22,40,62].map(t=>a+'-'+t))];
let fallido=false;
for(const [w,h] of tam){
 const A=await correr(b,sb.url,w,h,false),B=await correr(b,sc.url,w,h,control);
 const r=compararCuadros(A,B,{control,requeridas,secundaria:n=>n.startsWith('este/')});
 if(!r.ok)fallido=true;
 for(const f of r.fallas.slice(0,8))console.log('falla',w+'x'+h,f);
 for(const n of r.diferencias.slice(0,8))console.log('distinta',w+'x'+h,n);
 console.log(`${w}x${h}: ${r.total} cuadros y teselas, ${r.diferencias.length} diferencias, ${r.fallas.length} fallas; reinicios ${A.reinicios} → ${B.reinicios}; teselas compuestas ${A.compuestas} → ${B.compuestas}`);
 informe.push({tamano:w+'x'+h,...r,reinicios:[A.reinicios,B.reinicios],compuestas:[A.compuestas,B.compuestas]})
}
if(op.salida)writeFileSync(op.salida,JSON.stringify({control,informe},null,1));
await b.close();await sb.cerrar();await sc.cerrar();
console.log(fallido?'FALLA':'ok');
process.exitCode=fallido?1:0
