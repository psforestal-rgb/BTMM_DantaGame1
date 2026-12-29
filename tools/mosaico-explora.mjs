// Diagnóstico del mosaico de Vida libre: retiene una imagen, estabiliza el cuadro y mide qué cambia al liberarla.
// Uso: node tools/mosaico-explora.mjs <carpeta> [--salida=archivo.json]
import {writeFileSync} from 'node:fs';
import {servir,navegador} from './navegador-explora.mjs';

export const CASOS=[['robleAdulto',78],['robleAdulto',80.5],['robleAdulto',91.9],['pastoParque',78]];

export function prepararMosaico(src){
 let s=424242;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 window.__semilla=n=>{s=n};
 window.requestIdleCallback=()=>0;
 const pedir=window.fetch;
 window.__retenida=new Promise(ok=>{window.__liberar=ok});
 window.fetch=function(u,...a){return String(u).includes(src)?__retenida.then(()=>pedir.call(this,u,...a)):pedir.call(this,u,...a)};
}

export async function diagnosticar({clave,x,omitir=false}){
 cuadro=()=>{};anticiparPronto=()=>{};
 const cuadroRaf=()=>new Promise(r=>requestAnimationFrame(r));
 const resto=async()=>{for(let i=0;i<2;i++){await Promise.all([...recursos.enUso()].filter(k=>k!==clave).map(k=>recursos.cargar(k)));await cuadroRaf();await cuadroRaf()}};
 Object.assign(datos,{sonido:false,voz:false,reducir:false,ciclo:false,lluvia:false,viento:false,paseo:null});
 await new Promise(r=>guiasCerro.preparar(r));
 __semilla(7);tiempo=3;dantaFace.seed=31;dantaFace.clock=0;dantaFace.ultimoGuino=-99;
 iniciar(indiceRuta('parque'),true);
 estado.x=x;estado.y=32;estado.dir=1;tiempoLibre=.5;centrarCamara();prepararCerro(true);cambioDeLugar();aviso();
 await resto();
 if(!recursos.enUso().has(clave)||recursos.imagen(clave))throw Error(clave+' no quedó retenida');
 // Cuadro estable: solo las teselas visibles.
 escenario();pintar();
 const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 const teselas=()=>{const m=new Map();for(const gr of mosaico.grupos)for(const [k,t] of gr.teselas)m.set(gr.f+':'+k,px(t.lienzo));return m};
 const iguales=(a,b)=>{if(!a||!b||a.length!==b.length)return false;const A=new Uint32Array(a.buffer,a.byteOffset,a.length>>2),B=new Uint32Array(b.buffer,b.byteOffset,b.length>>2);for(let i=0;i<A.length;i++)if(A[i]!==B[i])return false;return true};
 const huella=d=>{const A=new Uint32Array(d.buffer,d.byteOffset,d.length>>2);let h=2166136261,g=0;for(let i=0;i<A.length;i++){h=Math.imul(h^A[i],16777619)>>>0;g=(g+A[i]*(i%97+1))>>>0}return h+':'+g};
 const comparar=(a,b)=>{let distintas=0,faltan=0;for(const [k,v] of a){if(!b.has(k))faltan++;else if(!iguales(v,b.get(k)))distintas++}return {total:a.size,distintas,faltan}};
 const antes=px(canvas),visibles=teselas(),fondo0=px(fondo),borde0=px(borde);
 // Vecinas anticipadas antes de liberar, en un mosaico aparte para no alterar el cuadro estable.
 anticipar(1e9);const conVecinas=teselas();
 for(const gr of mosaico.grupos)for(const [k,t] of gr.teselas)if(!visibles.has(gr.f+':'+k)){gr.teselas.delete(k);soltarTesela(t)}
 let reinicios=0;const reiniciar=reiniciarMosaico;reiniciarMosaico=(...a)=>{reinicios++;return reiniciar(...a)};
 const escena=escenario;if(omitir)escenario=()=>{};
 const c0=mosaico.compuestas;
 __liberar();await recursos.cargar(clave);await cuadroRaf();await cuadroRaf();
 escenario=escena;
 const inmediato=mosaico.compuestas-c0,despues=px(canvas),visibles1=teselas();
 anticipar(1e9);
 const vecinas=mosaico.compuestas-c0-inmediato,conVecinas1=teselas();
 return {clave,x,omitir,reinicios,inmediato,vecinas,cuadroIgual:iguales(antes,despues),huella:huella(despues),
  fondoIgual:iguales(fondo0,px(fondo))&&iguales(borde0,px(borde)),visibles:comparar(visibles,visibles1),todas:comparar(conVecinas,conVecinas1),
  huellaTeselas:[...conVecinas1].sort().map(([k,v])=>k+'='+huella(v)).join(' ')}
}

export async function caso(b,url,clave,x,omitir=false){
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 try{
  const p=await c.newPage(),errores=[];p.on('pageerror',e=>errores.push(e.message));
  await p.addInitScript(prepararMosaico,{'robleAdulto':'roble-adulto.webp','pastoParque':'pasto-parque.webp'}[clave]||clave);
  await p.goto(url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
  const r=await p.evaluate(diagnosticar,{clave,x,omitir});
  if(errores.length)throw Error(errores.join(' '));
  return r
 }finally{await c.close()}
}

if(process.argv[1]?.endsWith('mosaico-explora.mjs')){
 const dir=process.argv.slice(2).find(a=>!a.startsWith('--'))||'.';
 const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
 const s=await servir(dir),b=await navegador(),out=[];
 for(const [k,x] of CASOS){
  const r=await caso(b,s.url,k,x);out.push(r);
  const {huellaTeselas,...v}=r;console.log(JSON.stringify(v));
  if(x===91.9||k==='pastoParque'){const o=await caso(b,s.url,k,x,true);out.push(o);console.log('  omitida:',o.huella===r.huella?'mismo cuadro final':'cuadro final distinto')}
 }
 if(op.salida)writeFileSync(op.salida,JSON.stringify(out,null,1));
 await b.close();await s.cerrar()
}
