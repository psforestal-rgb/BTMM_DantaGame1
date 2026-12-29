// Transiciones desde Senderos (mundo grande) hacia capítulos de una pantalla con la red controlada.
// Uso: node tools/transicion-explora.mjs <carpeta-base> <carpeta-candidata> [--salida=archivo.json]
import {writeFileSync} from 'node:fs';
import {servir,navegador} from './navegador-explora.mjs';

const CASOS=[['paramo','puyaParamo'],['poblado','sodaPoblado'],['carretera','frutosCarretera']];

function preparar(){
 let s=5150;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 window.__semilla=n=>{s=n};window.requestIdleCallback=()=>0;
 const red=window.__red={cola:new Map(),libres:new Set()},match=Cache.prototype.match,pedir=window.fetch;
 Cache.prototype.match=function(u,...a){const d=String(u);
  return new Promise(ok=>red.cola.set(d,()=>{red.libres.add(d);match.call(this,u,...a).then(ok)}))};
 window.fetch=function(u,...a){return red.libres.has(String(u))?pedir.call(this,u,...a):Promise.reject(Error(u))};
 // Las imágenes de un lote se entregan juntas, en un solo aviso.
 const cib=window.createImageBitmap;
 window.createImageBitmap=function(...a){const l=red.lote,r=cib.apply(this,a);if(!l)return r;
  return r.then(i=>{l.listas++;if(l.listas===l.n)l.abrir();return l.fin.then(()=>i)})};
}

async function transicion({destino,primera,cielo}){
 cuadro=()=>{};anticiparPronto=()=>{};
 const red=__red,raf=()=>new Promise(r=>requestAnimationFrame(r)),turno=()=>new Promise(r=>setTimeout(r,0));
 const dir=k=>{const e=recursos.entrada(k);return e.src+(e.version?'?v='+e.version:'')};
 const pendientes=async()=>{for(let i=0;i<500;i++){const p=[...recursos.enUso()].filter(k=>!recursos.imagen(k));if(p.every(k=>red.cola.has(dir(k))))return p.sort();await turno()}throw Error('cola')};
 const soltar=async k=>{const d=dir(k),f=red.cola.get(d);if(!f)throw Error('no está retenida '+k);red.cola.delete(d);f();await recursos.cargar(k);await raf();await turno();await raf();await turno()};
 const todas=async()=>{for(let p=await pendientes();p.length;p=await pendientes()){
  const l=red.lote={n:p.length,listas:0};l.fin=new Promise(ok=>l.abrir=ok);
  for(const k of p){const d=dir(k),f=red.cola.get(d);red.cola.delete(d);f()}
  await Promise.all(p.map(k=>recursos.cargar(k)));red.lote=null;await raf();await turno();await raf();await turno()}};
 const huella=()=>{const d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data,A=new Uint32Array(d.buffer);let h=2166136261,g=0;for(let i=0;i<A.length;i++){h=Math.imul(h^A[i],16777619)>>>0;g=(g+A[i]*(i%97+1))>>>0}return h+':'+g};
 Object.assign(datos,{sonido:false,voz:false,reducir:false});
 await new Promise(r=>guiasCerro.preparar(r));await todas();
 __semilla(3);tiempo=1;dantaFace.seed=9;dantaFace.clock=0;
 iniciar(indiceRuta('senderos'));await todas();pintar();
 if(!mundoGrande())throw Error('Senderos no es un mundo grande');
 let n=0,cuadros=0;const e=escenario,pi=pintar;escenario=(...a)=>{n++;return e(...a)};pintar=(...a)=>{cuadros++;return pi(...a)};
 datos.partida=null;iniciar(indiceRuta(destino));
 const alEntrar=huella(),cEntrar=n;await pendientes();
 const clave=cielo?escenas[destino].capas.find(c=>c.id==='cielo').src:primera;
 const q0=cuadros;await soltar(clave);
 const alSoltar=huella(),cSoltar=n-cEntrar,pintadas=cuadros-q0;
 await todas();
 return {destino,clave,composiciones:n,alSoltar:cSoltar,pintadas,huellas:[alEntrar,alSoltar,huella()]}
}

async function correr(b,url,caso){
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 try{
  await c.addInitScript(preparar);const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
  await p.goto(url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
  const r=await p.evaluate(transicion,caso);if(err.length)throw Error(err.join(' '));return r
 }finally{await c.close()}
}

const [base,cand]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const sb=await servir(base),sc=await servir(cand),b=await navegador(),out=[];let fallas=0;
for(const [destino,primera] of CASOS)for(const cielo of [false,true]){
 const A=await correr(b,sb.url,{destino,primera,cielo}),B=await correr(b,sc.url,{destino,primera,cielo});
 const iguales=A.huellas.join()===B.huellas.join();
 const bien=iguales&&B.composiciones===A.composiciones&&B.pintadas>0&&B.alSoltar===(cielo?1:0);
 if(!bien)fallas++;
 out.push({base:A,candidata:B,iguales,bien});
 console.log(`${bien?'ok':'FALLA'} senderos → ${destino} (${B.clave}): composiciones ${A.composiciones} → ${B.composiciones}, al soltar ${B.alSoltar}, píxeles ${iguales?'iguales':'distintos'}`)
}
if(op.salida)writeFileSync(op.salida,JSON.stringify(out,null,1));
await b.close();await sb.cerrar();await sc.cerrar();process.exitCode=fallas?1:0
