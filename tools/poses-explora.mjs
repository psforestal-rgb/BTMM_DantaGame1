// Compara las 264 poses de la danta que precalienta el juego.
// Uso: node tools/poses-explora.mjs <carpeta-base> <carpeta-candidata>
import {servir,navegador} from './navegador-explora.mjs';
async function poses(b,url){
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
 await c.addInitScript(()=>{window.requestIdleCallback=()=>0});
 const p=await c.newPage();await p.goto(url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
 const r=await p.evaluate(()=>{
  cuadro=()=>{};const out=[];
  const tomar=(n,f)=>{const cv=f.parche;if(!cv||!cv.width){out.push([n,'vacia']);return}
   const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,A=new Uint32Array(d.buffer);let h=2166136261,g=0;
   for(let i=0;i<A.length;i++){h=Math.imul(h^A[i],16777619)>>>0;g=(g+A[i]*(i%97+1))>>>0}
   out.push([n,[f.x,f.y,f.w,f.h,h,g].join(':')])};
  for(let s=1;s<=4;s++)for(let f=0;f<24;f++)tomar('marcha-'+s+'-'+f,gaitFrameFor(f,s));
  for(const k of ['ears','trunk','tail','oreja0','oreja1','trompa'])for(let n=-12;n<=12;n++)if(n)tomar(k+n,getFaceFrame(k,n/12));
  for(let n=1;n<=12;n++){tomar('blink'+n,getFaceFrame('blink',n/12));tomar('chew'+n,getFaceFrame('chew',n/12))}
  return out});
 await c.close();return r
}
const [base,cand]=process.argv.slice(2),sb=await servir(base),sc=await servir(cand),b=await navegador();
const A=await poses(b,sb.url),B=await poses(b,sc.url);
const d=A.filter((x,i)=>x.join()!==B[i]?.join()).length;
console.log(`${A.length} poses, ${d} diferencias`);
await b.close();await sb.cerrar();await sc.cerrar();process.exitCode=d||A.length!==264?1:0
