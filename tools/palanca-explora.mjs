// Desglosa la respuesta de la palanca en Vida libre y la relaciona con el trabajo que ocurre al mismo tiempo.
// Uso: node tools/palanca-explora.mjs base=../base nueva=. [--corridas=3] [--salida=archivo.json]
import {writeFileSync} from 'node:fs';
import {servir,navegador,PERFIL} from './navegador-explora.mjs';
import {observar,registrarFallas} from './observar-explora.mjs';
import {CONDICIONES,mediana} from './rendimiento-explora.mjs';

function iniciar(){
 let s=20261228;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 const L=window.__L=[];
 const marcar=(n,a,b)=>L.push([n,a,b]);
 const cib=window.createImageBitmap;
 window.createImageBitmap=function(...a){const t=performance.now();return cib.apply(this,a).finally(()=>marcar('decodificar',t,performance.now()))};
 const ric=window.requestIdleCallback;
 window.requestIdleCallback=function(fn,o){return ric.call(this,d=>{const t=performance.now();fn(d);marcar('reposo',t,performance.now())},o)};
}

function instrumentar(){
 const L=__L,envolver=(n,nombre)=>{const f=window[n];window[n]=function(...a){const t=performance.now();try{return f.apply(this,a)}finally{L.push([nombre,t,performance.now()])}}};
 envolver('escenario','escenario');envolver('componerBloque','teselas');envolver('prepararSonido','sonido');
 const cam=caminar;
 caminar=function(dt){const x=estado.x,y=estado.y;cam(dt);const g=window.__g;if(g&&g.util&&!g.mueve&&(estado.x!==x||estado.y!==y))g.mueve=performance.now()};
 const pin=pintar;
 pintar=function(...a){const t=performance.now();pin.apply(this,a);const f=performance.now();L.push(['pintar',t,f]);
  const g=window.__g;if(g&&g.mueve&&!g.dibujo){g.dibujo=f;g.msDibujo=f-t;requestAnimationFrame(r=>{g.presenta=r;g.ok()})}};
 addEventListener('pointerdown',e=>{const g=window.__g;if(g&&!g.down){g.down=e.timeStamp;g.downLlega=performance.now()}},true);
 disco.addEventListener('pointermove',e=>{const g=window.__g;if(g&&g.down&&!g.util&&(mando.x||mando.y)){g.util=e.timeStamp;g.utilLlega=performance.now()}});
}

async function gesto(p,cdp){
 const r=await p.locator('#palanca').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
 await p.evaluate(()=>{const g=window.__g={};g.fin=new Promise(ok=>g.ok=ok);g.c0=mosaico.compuestas});
 const t=(type,px)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y}]});
 const a=performance.now();await t('touchStart',x);const b=performance.now();await t('touchMove',x+r.width*.25);const c=performance.now();
 const res=await p.evaluate(async()=>{
  const g=__g;await Promise.race([g.fin,new Promise(r=>setTimeout(r,8000))]);window.__g=null;
  if(!g.dibujo)return null;
  const solape={};for(const [n,i,f] of __L){const d=Math.min(f,g.dibujo)-Math.max(i,g.down);if(d>0)solape[n]=(solape[n]||0)+d}
  return {original:g.dibujo-g.down,hastaMovimiento:g.util-g.down,hastaDanta:g.mueve-g.util,hastaDibujo:g.dibujo-g.mueve,
   dibujo:g.msDibujo,presentacion:g.presenta-g.down,retrasoDown:g.downLlega-g.down,retrasoMove:g.utilLlega-g.util,
   teselas:mosaico.compuestas-g.c0,solape}
 });
 await t('touchEnd');
 if(!res)throw Error('La palanca no respondió');
 return {...res,envioDown:b-a,envioMove:c-b}
}

const args=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const n=+(op.corridas||3),k=CONDICIONES,vs=[];
for(const a of args){const [nombre,dir]=a.split('=');vs.push({nombre,s:await servir(dir)})}
const b=await navegador(),out=[];
const combos=[];for(const momento of ['entrada','completa'])for(const lado of ['derecha','izquierda'])for(const peques of [true,false])combos.push({momento,lado,peques});
for(let i=0;i<n;i++)for(const cb of combos)for(const v of i%2?[...vs].reverse():vs){
 const c=await b.newContext(PERFIL);await c.addInitScript(iniciar);await c.addInitScript(registrarFallas);
 const p=await c.newPage(),cdp=await c.newCDPSession(p);
 await cdp.send('Network.enable');
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:k.latencia,downloadThroughput:k.bajada,uploadThroughput:k.subida});
 await p.goto(v.s.url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
 await observar(p);await p.evaluate(instrumentar);
 await p.evaluate(({lado,peques})=>{elegirMando(lado);datos.peques=peques;menuInicio()},cb);
 await p.waitForTimeout(300);
 await p.locator('#libreInicio').tap();
 if(cb.momento==='completa')await p.evaluate(()=>__esperarEscena(30000));
 const r={version:v.nombre,corrida:i+1,...cb,...await gesto(p,cdp)};out.push(r);
 console.error(v.nombre,cb.momento,cb.lado,cb.peques?'P':'G',Math.round(r.original),Math.round(r.hastaMovimiento),Math.round(r.hastaDanta),Math.round(r.dibujo),'teselas',r.teselas);
 await c.close()
}
const resumen={};
for(const v of vs)for(const m of ['entrada','completa']){
 const f=out.filter(r=>r.version===v.nombre&&r.momento===m),o={};
 for(const x of ['original','hastaMovimiento','hastaDanta','hastaDibujo','dibujo','presentacion','retrasoDown','retrasoMove','envioDown','envioMove','teselas'])o[x]=+mediana(f.map(r=>r[x])).toFixed(1);
 for(const x of ['decodificar','reposo','escenario','teselas','sonido','pintar'])o['solape_'+x]=+mediana(f.map(r=>r.solape[x]||0)).toFixed(1);
 resumen[v.nombre+' '+m]=o;console.log(v.nombre,m,JSON.stringify(o))
}
if(op.salida)writeFileSync(op.salida,JSON.stringify({chromium:b.version(),perfil:PERFIL,resumen,corridas:out}));
await b.close();for(const v of vs)await v.s.cerrar()
