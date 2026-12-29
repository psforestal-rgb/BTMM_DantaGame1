// Observación pasiva de Explora para las pruebas de navegador. No pide recursos ni espera por ellos:
// solo mira lo que el juego ya cargó y lo que dibujó en el lienzo principal.

// Se instala con page.evaluate después de que el juego está listo.
export function instalarObservador(){
 if(window.__obs)return;
 const o=window.__obs={cuadros:0,guardas:{},fallidas:window.__fallidas||new Set()};
 const dibujo=ctx.drawImage;
 const campo=guiasCerro.campo,respaldo=patrulla.respaldo;
 let usoRespaldo=false;
 patrulla.respaldo=function(...a){usoRespaldo=true;return respaldo.apply(this,a)};
 guiasCerro.campo=function(g,clave,x,y,t){
  if(g!==ctx||!o.actual)return campo.call(this,g,clave,x,y,t);
  const ims=[];usoRespaldo=false;
  ctx.drawImage=function(img,...a){ims.push(img);return dibujo.call(this,img,...a)};
  try{return campo.call(this,g,clave,x,y,t)}finally{
   delete ctx.drawImage;
   const im=ims.find(i=>i.width===320&&i.height===452);
   o.actual[clave]={x,y,modo:!im?'ausente':usoRespaldo?'respaldo':'campo',lienzo:im}
  }
 };
 const pintarReal=window.pintar;
 window.pintar=function(...a){
  o.actual={};
  // Las imágenes listas antes de este cuadro. El aviso de recomposición corre en el siguiente cuadro.
  if(o.vigilar)o.antes=new Set([...recursos.enUso()].filter(k=>recursos.imagen(k)));
  const t=performance.now();
  try{return pintarReal.apply(this,a)}finally{
   o.trabajo=performance.now()-t;o.guardas=o.actual;o.actual=null;o.cuadros++;
   o.alPintar?.(o);o.previas=o.antes
  }
 };
}

// Estado del arte que se ve en la pantalla actual. Solo lee.
export function estadoEscena(){
 const o=window.__obs,u=uX();
 const a=(cam.x-rect.x)/u,b=(cam.x+W-rect.x)/u;
 const enUso=[...recursos.enUso()];
 const visibles=enCerro()?enUso.filter(k=>intervalosDe(k).some(([p,q])=>q>=a&&p<=b)):enUso.filter(k=>recursos.clavesDe(idEscena()).has(k));
 const listas=[],faltan=[],respaldo=[];
 for(const k of visibles){
  if(recursos.imagen(k)&&o.previas?.has(k))listas.push(k);
  else if(o.fallidas.has(k))respaldo.push(k);
  else faltan.push(k)
 }
 const guardas=Object.entries(o.guardas).filter(([,g])=>g.x>-40*S&&g.x<W+40*S&&g.y>0&&g.y-90*S<H)
  .map(([k,g])=>({clave:k,modo:g.modo}));
 const guardasListas=guardas.every(g=>g.modo!=='ausente');
 const completa=!faltan.length&&guardasListas;
 const conRespaldo=respaldo.length>0||guardas.some(g=>g.modo==='respaldo');
 return {completa,tipo:!completa?'pendiente':conRespaldo?'respaldo':'arte',visibles:visibles.length,listas:listas.length,
  faltan,respaldo,guardas,lejanas:enUso.length-visibles.length}
}

// Comprueba que el lienzo de cada guardaparque visible tiene píxeles opacos.
export function guardasPintadas(){
 return Object.entries(window.__obs.guardas).filter(([,g])=>g.x>-40*S&&g.x<W+40*S&&g.y>0&&g.y-90*S<H).map(([clave,g])=>{
  if(!g.lienzo)return {clave,modo:g.modo,opacos:0};
  const c=document.createElement('canvas');c.width=80;c.height=113;const x=c.getContext('2d',{willReadFrequently:true});
  x.drawImage(g.lienzo,0,0,80,113);const d=x.getImageData(0,0,80,113).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>200)n++;
  return {clave,modo:g.modo,opacos:n}
 })
}

// Espera de forma pasiva a que un cuadro dibujado contenga todo el arte visible.
export function esperarEscena(limite=30000){
 return new Promise(ok=>{
  const o=window.__obs,t0=performance.now(),previo=o.alPintar;o.vigilar=true;o.previas=null;
  const fin=r=>{o.alPintar=previo;o.vigilar=false;clearTimeout(reloj);ok(r)};
  const mirar=()=>{const e=window.__estadoEscena();if(e.completa)fin({...e,instante:performance.now()})};
  const reloj=setTimeout(()=>fin({...window.__estadoEscena(),instante:null,espera:performance.now()-t0}),limite);
  o.alPintar=x=>{previo?.(x);mirar()}
 })
}

// Se agrega con addInitScript para registrar también las fallas anteriores al observador.
export function registrarFallas(){
 window.__fallidas=new Set();const warn=console.warn;
 console.warn=function(m,...r){const f=typeof m==='string'&&m.match(/^Arte no disponible, se usa el provisional: (.+)$/);if(f)__fallidas.add(f[1]);return warn.call(this,m,...r)};
 window.addEventListener('online',()=>__fallidas.clear())
}

export async function observar(page){
 await page.evaluate(`window.__estadoEscena=${estadoEscena};window.__guardasPintadas=${guardasPintadas};window.__esperarEscena=${esperarEscena};(${instalarObservador})()`)
}
