/* Registro y caché del arte intercambiable. Sin entradas en recursosArte el juego usa solo el arte provisional.
   Cada archivo se descarga una vez, se decodifica fuera del dibujo y se guarda en la caché del navegador con su
   versión. En memoria quedan el arte común, el del capítulo actual y, a lo sumo, el del siguiente. */
const recursos=(()=>{
 const PROTEGIDAS=new Set(['danta','gp_1_visera','gp_2_rubia','gp_3_rizada','gp_4_gorro']);
 const CACHE='explora-arte-1';
 const cargas=new Map(),avisos=new Set();
 // Claves pedidas por una vista abierta (un microjuego). preparar no las libera hasta que la vista las suelta.
 const retenidas=new Map();
 const cambios=new Set();
 let alCambiar=null,enUso=new Set(),actuales=enUso,vistas=null;
 function entrada(k){
  if(PROTEGIDAS.has(k)||!Object.hasOwn(recursosArte,k))return null;
  return recursosArte[k]
 }
 const direccion=e=>e.src+(e.version?'?v='+e.version:'');
 // Imagen lista para dibujar o null mientras carga, si falló o si la clave no está registrada.
 function imagen(k){
  if(vistas)vistas.add(k);
  const c=cargas.get(k);
  return c&&c.estado==='lista'&&entrada(k)?c.img:null
 }
 // Las vistas pintan sus propias imágenes. Un anticipo tampoco cambia el capítulo visible.
 function avisar(k){
  if(!alCambiar||!actuales.has(k))return;
  const pendiente=cambios.size;
  cambios.add(k);
  if(pendiente)return;
  const fn=()=>{
   const vigente=[...cambios].filter(k=>actuales.has(k)&&imagen(k));
   cambios.clear();if(vigente.length)alCambiar?.(vigente)
  };
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(fn);else Promise.resolve().then(fn)
 }
 // Si se vuelve a pedir un archivo cuya descarga anterior sigue en curso, se comparte esa descarga.
 const descargas=new Map();
 function descargar(url){
  let d=descargas.get(url);
  if(!d){
   d=(async()=>{
    const cache=await caches.open(CACHE);
    let r=await cache.match(url);
    if(!r){
     r=await fetch(url);
     if(!r.ok)throw Error(url+' '+r.status);
     // La versión forma parte de la dirección: una versión nueva nunca reutiliza la copia vieja.
     try{await cache.put(url,r.clone())}catch{}
    }
    return r.blob()
   })().finally(()=>descargas.delete(url));
   descargas.set(url,d)
  }
  return d
 }
 async function desdeCache(url,vigente){
  if(typeof caches==='undefined'||typeof fetch!=='function')return null;
  try{
   const blob=await descargar(url);
   // Una solicitud que ya se soltó o cambió de versión no se decodifica.
   if(!vigente())return null;
   if(typeof createImageBitmap==='function')return await createImageBitmap(blob);
   return await new Promise((ok,mal)=>{
    const im=new Image(),u=URL.createObjectURL(blob);
    im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);mal(Error(url))};im.src=u
   })
  }catch{return null}
 }
 function directa(url,vigente){
  return new Promise((ok,mal)=>{
   const im=new Image();im.decoding='async';
   im.onload=()=>{(im.decode&&vigente()?im.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(im))};
   im.onerror=()=>mal(Error(url));im.src=url
  })
 }
 function cargar(k){
  const e=entrada(k);
  if(!e)return Promise.resolve(null);
  const url=direccion(e),previa=cargas.get(k);
  if(previa&&previa.url===url)return previa.promesa;
  const c={url,estado:'cargando',img:null},vigente=()=>cargas.get(k)===c;
  const conCache=typeof caches!=='undefined'&&typeof fetch==='function';
  c.promesa=desdeCache(url,vigente).then(img=>img||(conCache&&!vigente()?null:directa(url,vigente))).then(img=>{
   if(!vigente()){img?.close?.();return null}
   c.img=img;c.estado='lista';avisar(k);return img
  },()=>{
   c.estado='error';
   if(!avisos.has(k)){avisos.add(k);console.warn('Arte no disponible, se usa el provisional: '+k)}
   return null
  });
  cargas.set(k,c);return c.promesa
 }
 const usaCapitulo=(e,id)=>!e.capitulos||e.capitulos.includes(id);
 // Claves que necesita un capítulo: las suyas, las comunes, las piezas de su escena y las que nombran sus capas.
 // En el anticipo de la siguiente escena se omiten las piezas y capas con anticipar:false.
 function clavesDe(id,anticipo){
  const set=new Set();
  for(const k of Object.keys(recursosArte))if(entrada(k)&&usaCapitulo(recursosArte[k],id))set.add(k);
  // Una escena puede compartir el roble y la textura con el parque sin anticipar sus piezas.
  if(anticipo&&escenas[id]?.anticipar===false)return set;
  for(const k of escenas[id]?.piezas||[]){
   const e=entrada(k);
   if(e&&(!anticipo||e.anticipar!==false))set.add(k)
  }
  for(const c of escenas[id]?.capas||[]){
   if(anticipo&&c.anticipar===false)continue;
   if(c.src&&entrada(c.src))set.add(c.src);
   for(const k of c.claves||[])if(entrada(k))set.add(k)
  }
  return set
 }
 function liberar(){
  for(const k of [...cargas.keys()])if(!enUso.has(k)&&!retenidas.has(k)){
   const img=cargas.get(k).img;img?.close?.();cargas.delete(k)
  }
 }
 function preparar(id,siguiente){
  actuales=clavesDe(id);
  const usar=new Set([...actuales,...(siguiente?clavesDe(siguiente,true):[])]);
  enUso=usar;liberar();
  return Promise.all([...usar].map(cargar))
 }
 // Vida libre: el conjunto exacto de claves del tramo a la vista y del siguiente en el sentido de la marcha. Se
 // conserva lo que una vista retiene; lo demás se libera.
 function usar(claves){
  actuales=enUso=new Set([...claves].filter(k=>entrada(k)));liberar();
  return Promise.all([...enUso].map(cargar))
 }
 // Solo al volver la conexión. No iniciar otro pedido si el primero sigue en curso.
 function reintentar(){
  for(const k of actuales)if(cargas.get(k)?.estado==='error'){cargas.delete(k);cargar(k)}
 }
 // Bajo demanda: una vista pide sus claves al abrirse y las suelta al cerrarse. Mientras tanto quedan en memoria
 // aunque se recomponga la escena. Una clave sin registrar o que no carga se resuelve con null.
 function pedir(claves){
  for(const k of claves)if(entrada(k))retenidas.set(k,(retenidas.get(k)||0)+1);
  return Promise.all(claves.map(cargar))
 }
 function soltar(claves){
  for(const k of claves){
   const n=(retenidas.get(k)||0)-1;
   if(n>0)retenidas.set(k,n);else retenidas.delete(k)
  }
  liberar()
 }
 // Celda de una hoja de fotogramas según el tiempo. Con Reducir el movimiento siempre el fotograma de reposo.
 // Con fotogramas.estados ({camina:[0,5],foto:[7],...}) un personaje usa solo las celdas de su estado: el
 // primer número es la primera celda y el segundo la última; con Reducir el movimiento, la primera del estado.
 function celda(e,t,quieto,estado){
  const f=e.fotogramas;
  if(!f)return [0,0,e.ancho,e.alto];
  const n=Math.max(1,f.n|0),col=Math.max(1,f.columnas|0),w=e.ancho/col,h=e.alto/Math.ceil(n/col);
  const rango=estado&&f.estados?.[estado];
  let i;
  if(rango){const [a,b=a]=rango,largo=b-a+1;i=a+(quieto?0:((Math.floor(t*(f.fps||8))%largo)+largo)%largo)}
  else{i=quieto?(f.reposo|0):Math.floor(t*(f.fps||8));i=f.bucle===false?Math.min(i,n-1):((i%n)+n)%n}
  i=clampCelda(i,n);
  return [(i%col)*w,Math.floor(i/col)*h,w,h]
 }
 function clampCelda(i,n){return Math.min(n-1,Math.max(0,i|0))}
 function proporcion(k){
  const e=imagen(k)&&entrada(k);
  if(!e)return null;
  const [, ,w,h]=celda(e,0,true);return w/h
 }
 // Dibuja un recurso con su ancla en (0,0) y alto h. Devuelve false si no está listo.
 function dibujar(g,k,h,t,quieto,estado){
  const img=imagen(k);
  if(!img)return false;
  const e=entrada(k),[sx,sy,sw,sh]=celda(e,t,quieto,estado),w=h*sw/sh,[ax,ay]=e.ancla||[.5,1];
  g.drawImage(img,sx,sy,sw,sh,-w*ax,-h*ay,w,h);return true
 }
 return {
  entrada,imagen,cargar,preparar,usar,reintentar,enUso:()=>new Set(enUso),pedir,soltar,retenida:k=>retenidas.has(k),clavesDe,celda,proporcion,dibujar,protegida:k=>PROTEGIDAS.has(k),
  alCambiar(fn){alCambiar=fn},
  observar(set){vistas=set}
 }
})();
