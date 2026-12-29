// Control de la demora de entrega de los toques: mide la espera de pointerdown con el dibujo normal, sin dibujar
// y con el bucle detenido, y guarda un resumen de una traza del navegador.
// Uso: node tools/control-palanca-explora.mjs <carpeta> [--salida=archivo.json]
import {writeFileSync} from 'node:fs';
import {servir,navegador,PERFIL} from './navegador-explora.mjs';
import {mediana} from './rendimiento-explora.mjs';
const dir=process.argv[2],op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const s=await servir(dir),b=await navegador(),c=await b.newContext(PERFIL),p=await c.newPage(),cdp=await c.newCDPSession(p);
await p.goto(s.url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
await p.locator('#libreInicio').tap();
await p.evaluate(async()=>{await Promise.all([...recursos.enUso()].map(k=>recursos.cargar(k)));await new Promise(r=>setTimeout(r,1500));
 window.__e=[];addEventListener('pointerdown',e=>__e.push(performance.now()-e.timeStamp),true);window.__p=pintar;window.__c=cuadro});
const r=await p.locator('#palanca').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
const res={};
for(const modo of ['normal','sinDibujo','detenido']){
 await p.evaluate(m=>{pintar=m==='sinDibujo'?()=>{}:__p;if(m==='detenido')cuadro=()=>{}},modo);
 await p.waitForTimeout(500);await p.evaluate(()=>{__e.length=0});
 const envio=[];
 for(let i=0;i<15;i++){
  const t=performance.now();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});envio.push(performance.now()-t);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(150+i*7)
 }
 const e=await p.evaluate(()=>__e);res[modo]={espera:mediana(e),envio:mediana(envio),esperas:e};
 console.log(modo,res[modo].espera.toFixed(1),res[modo].envio.toFixed(1))
}
await p.evaluate(()=>{cuadro=__c;requestAnimationFrame(cuadro)});await p.waitForTimeout(300);
await b.startTracing(p,{categories:['devtools.timeline','disabled-by-default-devtools.timeline','blink','cc']});
await p.waitForTimeout(1000);
const ev=JSON.parse((await b.stopTracing()).toString()).traceEvents,traza={};
for(const e of ev)if(e.ph==='X'&&e.dur)traza[e.name]=(traza[e.name]||0)+e.dur/1000;
const top=Object.fromEntries(Object.entries(traza).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,v])=>[k,+v.toFixed(1)]));
console.log(top);
if(op.salida)writeFileSync(op.salida,JSON.stringify({chromium:b.version(),perfil:PERFIL,res,traza1s:top},null,1));
await b.close();await s.cerrar()
