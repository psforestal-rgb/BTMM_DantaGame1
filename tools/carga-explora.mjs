// Mide la fluidez de Vida libre mientras llega el arte tras entrar desde la portada.
// Uso: node tools/carga-explora.mjs base=../base nueva=. [--corridas=10] [--salida=archivo.json]
import {writeFileSync} from 'node:fs';
import {servir,navegador,PERFIL} from './navegador-explora.mjs';
import {CONDICIONES,mediana,percentil} from './rendimiento-explora.mjs';

const args=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
const n=+(op.corridas||10),k=CONDICIONES,vs=[];
for(const a of args){const [nombre,dir]=a.split('=');vs.push({nombre,s:await servir(dir)})}
const b=await navegador(),out=[];
for(let i=0;i<n;i++)for(const modo of ['fria','caliente'])for(const v of i%2?[...vs].reverse():vs){
 const c=await b.newContext(PERFIL);
 await c.addInitScript(()=>{let s=20261228;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296});
 if(modo==='caliente'){
  const w=await c.newPage();await w.goto(v.s.url+'jugar/');await w.waitForFunction(()=>typeof listo!=='undefined'&&listo);
  await w.evaluate(async()=>{iniciar(indiceRuta('parque'),true);await new Promise(r=>setTimeout(r,1500));addEventListener('pagehide',()=>localStorage.clear())});
  await w.close()
 }
 const p=await c.newPage(),cdp=await c.newCDPSession(p);
 await cdp.send('Network.enable');
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:k.latencia,downloadThroughput:k.bajada,uploadThroughput:k.subida});
 await p.goto(v.s.url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);await p.waitForTimeout(300);
 const r=await p.evaluate(async ms=>{
  let reinicios=0;const f=reiniciarMosaico;reiniciarMosaico=(...a)=>{reinicios++;return f(...a)};
  const c0=mosaico.compuestas,m0=mosaico.ms,t0=performance.now();$('libreInicio').click();
  const intervalos=[];let a=await new Promise(r=>requestAnimationFrame(r));
  while(performance.now()-t0<ms){const t=await new Promise(r=>requestAnimationFrame(r));intervalos.push(t-a);a=t}
  return {reinicios,teselas:mosaico.compuestas-c0,msTeselas:mosaico.ms-m0,intervalos}
 },modo==='fria'?4000:1500);
 Object.assign(r,{version:v.nombre,modo,corrida:i+1,cuadros:r.intervalos.length,p95:percentil(r.intervalos,.95),
  mas50:r.intervalos.filter(x=>x>50).length/r.intervalos.length,mas100:r.intervalos.filter(x=>x>100).length/r.intervalos.length});
 out.push(r);await c.close()
}
const resumen={};
for(const v of vs)for(const modo of ['fria','caliente']){
 const f=out.filter(r=>r.version===v.nombre&&r.modo===modo),o={};
 for(const x of ['reinicios','teselas','msTeselas','cuadros','p95','mas50','mas100'])o[x]=mediana(f.map(r=>r[x]));
 resumen[v.nombre+' '+modo]=o;console.log(v.nombre,modo,JSON.stringify(o))
}
if(op.salida)writeFileSync(op.salida,JSON.stringify({chromium:b.version(),perfil:PERFIL,resumen,corridas:out}));
await b.close();for(const v of vs)await v.s.cerrar()
