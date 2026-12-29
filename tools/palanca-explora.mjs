// Desglosa la respuesta de la palanca en Vida libre con dos gestos: desde el centro con desplazamiento y con el
// toque inicial fuera de la zona muerta. Uso:
// node tools/palanca-explora.mjs base=../base nueva=. [--corridas=2] [--modo=fria|caliente] [--salida=archivo.json]
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {cpus,platform,release} from 'node:os';
import {servir,navegador,PERFIL} from './navegador-explora.mjs';
import {observar,registrarFallas} from './observar-explora.mjs';
import {CONDICIONES,mediana} from './rendimiento-explora.mjs';

function iniciar(){
 let s=20261228;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 const L=window.__L=[];
 const cib=window.createImageBitmap;
 window.createImageBitmap=function(...a){const t=performance.now();return cib.apply(this,a).finally(()=>L.push(['decodificar',t,performance.now()]))};
 const ric=window.requestIdleCallback;
 window.requestIdleCallback=function(fn,o){return ric.call(this,d=>{const t=performance.now();fn(d);L.push(['reposo',t,performance.now()])},o)};
}

function instrumentar(){
 const L=__L,envolver=n=>{const f=window[n];window[n]=function(...a){const t=performance.now();try{return f.apply(this,a)}finally{L.push([n,t,performance.now()])}}};
 envolver('escenario');envolver('componerBloque');envolver('prepararSonido');
 const cam=caminar;
 caminar=function(dt){const x=estado.x,y=estado.y;cam(dt);const g=window.__g;if(g&&g.util&&!g.mueve&&(estado.x!==x||estado.y!==y))g.mueve=performance.now()};
 const pin=pintar;
 pintar=function(...a){const t=performance.now();pin.apply(this,a);const f=performance.now();L.push(['pintar',t,f]);
  const g=window.__g;if(g&&g.mueve&&!g.dibujo){g.dibujo=f;g.msDibujo=f-t;requestAnimationFrame(r=>{g.presenta=r;g.ok()})}};
 const util=(e,tipo)=>{const g=window.__g;if(g&&g.down&&!g.util&&(mando.x||mando.y)){g.util=e.timeStamp;g.utilLlega=performance.now();g.origen=tipo}};
 addEventListener('pointerdown',e=>{const g=window.__g;if(g&&!g.down){g.down=e.timeStamp;g.downLlega=performance.now()}},true);
 disco.addEventListener('pointerdown',e=>util(e,'pointerdown'));
 disco.addEventListener('pointermove',e=>util(e,'pointermove'));
}

async function gesto(p,cdp,tipo){
 const r=await p.locator('#palanca').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2,dx=r.width*.25;
 await p.evaluate(()=>{const g=window.__g={};g.fin=new Promise(ok=>g.ok=ok);g.c0=mosaico.compuestas});
 const t=(type,px)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y}]});
 const a=performance.now();await t('touchStart',tipo==='fuera'?x+dx:x);const b=performance.now();
 if(tipo==='centro')await t('touchMove',x+dx);
 const c=performance.now();
 const res=await p.evaluate(async()=>{
  const g=__g;await Promise.race([g.fin,new Promise(r=>setTimeout(r,8000))]);window.__g=null;
  if(!g.dibujo)return null;
  const solape={};for(const [n,i,f] of __L){const d=Math.min(f,g.dibujo)-Math.max(i,g.down);if(d>0)solape[n]=(solape[n]||0)+d}
  return {origen:g.origen,original:g.dibujo-g.down,presentacion:g.presenta-g.down,hastaUtil:g.util-g.down,
   esperaDown:g.downLlega-g.down,esperaUtil:g.utilLlega-g.util,utilHastaDanta:g.mueve-g.util,recepcionHastaDanta:g.mueve-g.utilLlega,
   dantaHastaDibujo:g.dibujo-g.mueve,dibujo:g.msDibujo,teselas:mosaico.compuestas-g.c0,solape}
 });
 await t('touchEnd');
 if(!res)throw Error('La palanca no respondió al gesto '+tipo);
 if(tipo==='fuera'&&res.origen!=='pointerdown')throw Error('El toque fuera de la zona muerta no movió desde pointerdown');
 return {...res,envioDown:b-a,envioMove:tipo==='centro'?c-b:null}
}

const args=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const n=+(op.corridas||2),modo=op.modo||'fria',k=CONDICIONES,vs=[];
for(const a of args){const [nombre,dir]=a.split('=');vs.push({nombre,sha:execFileSync('git',['-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),s:await servir(dir)})}
const b=await navegador(),out=[];
const bc=await b.newBrowserCDPSession();
const gpu=(await bc.send('SystemInfo.getInfo')).gpu;
const combos=[];
for(const tipo of ['centro','fuera'])for(const momento of ['entrada','completa'])for(const lado of ['derecha','izquierda'])for(const peques of [true,false])combos.push({tipo,momento,lado,peques});
for(let i=0;i<n;i++)for(const cb of combos)for(const v of i%2?[...vs].reverse():vs){
 const c=await b.newContext(PERFIL);await c.addInitScript(iniciar);await c.addInitScript(registrarFallas);
 if(modo==='caliente'){
  const w=await c.newPage();await w.goto(v.s.url+'jugar/');await w.waitForFunction(()=>typeof listo!=='undefined'&&listo);
  await w.evaluate(async()=>{iniciar(indiceRuta('parque'),true);await new Promise(r=>setTimeout(r,1500));addEventListener('pagehide',()=>localStorage.clear())});await w.close()
 }
 const p=await c.newPage(),cdp=await c.newCDPSession(p);
 await cdp.send('Network.enable');
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:k.latencia,downloadThroughput:k.bajada,uploadThroughput:k.subida});
 await p.goto(v.s.url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
 await observar(p);await p.evaluate(instrumentar);
 await p.evaluate(({lado,peques})=>{elegirMando(lado);datos.peques=peques;menuInicio()},cb);
 await p.waitForTimeout(300);
 await p.locator('#libreInicio').tap();
 let escena=null;
 if(cb.momento==='completa'){
  escena=(await p.evaluate(()=>__esperarEscena(30000))).tipo;
  if(escena!=='arte')throw Error('La escena no quedó completa: '+escena)
 }
 const r={version:v.nombre,corrida:i+1,...cb,escena,...await gesto(p,cdp,cb.tipo)};out.push(r);
 console.error(v.nombre,cb.tipo,cb.momento,cb.lado,cb.peques?'P':'G',Math.round(r.original),Math.round(r.esperaDown),Math.round(r.esperaUtil));
 await c.close()
}
const resumen={};
for(const v of vs)for(const tipo of ['centro','fuera'])for(const m of ['entrada','completa']){
 const f=out.filter(r=>r.version===v.nombre&&r.momento===m&&r.tipo===tipo),o={};
 for(const x of ['original','presentacion','hastaUtil','esperaDown','esperaUtil','utilHastaDanta','recepcionHastaDanta','dantaHastaDibujo','dibujo','envioDown','envioMove','teselas']){
  const val=f.map(r=>r[x]).filter(y=>y!=null);o[x]=val.length?+mediana(val).toFixed(1):null}
 resumen[`${v.nombre} ${tipo} ${m}`]=o;console.log(v.nombre,tipo,m,JSON.stringify(o))
}
if(op.salida)writeFileSync(op.salida,JSON.stringify({chromium:b.version(),perfil:PERFIL,cache:modo,red:k,emulacion:true,androidFisico:false,
 equipo:{cpu:cpus()[0]?.model,nucleos:cpus().length,sistema:platform()+' '+release(),gpu},revisiones:Object.fromEntries(vs.map(v=>[v.nombre,v.sha])),resumen,corridas:out}));
await b.close();for(const v of vs)await v.s.cerrar()
