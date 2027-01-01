/* Comprueba que el arte registrado en explora/escenas.js cumple docs/contrato-arte.md.
   Se ejecuta con npm test o con node --test tools/arte.test.mjs, sin paquetes adicionales. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync,readdirSync,mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {gzipSync} from 'node:zlib';
import vm from 'node:vm';
const dir=process.env.EXPLORA_DIR||fileURLToPath(new URL('../explora/',import.meta.url));
const KB=1024,MB=1024*KB;
// Sección 9 del contrato: 500 KB de arte propio por escena de capítulo y 800 KB para la del parque.
// diferidos: los guiones de los microjuegos, que se piden después de la portada (data-diferido en index.html).
export const LIMITES={inicial:900*KB,diferidos:64*KB,capitulo:500*KB,parque:800*KB,total:4.5*MB,memoriaComun:24*MB,memoriaCapitulo:32*MB,lado:2048,dinamicas:3,fps:16};
const TIPOS=new Set(['cielo','banda','textura','dispersos','zona','pantalla']);
const PROTEGIDAS=['danta','gp_1_visera','gp_2_rubia','gp_3_rizada','gp_4_gorro'];

// Carga los guiones de la página en un contexto mínimo, sin dibujar.
export function cargar(carpeta=dir){
 const el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},getContext:()=>({setTransform(){}}),setAttribute(){},addEventListener(){},appendChild(){},focus(){},
  getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),clientWidth:390,clientHeight:844,open:false});
 const nodos={};
 const ctx=vm.createContext({document:{getElementById:id=>nodos[id]??=el(),createElement:el,addEventListener(){}},
  window:{addEventListener(){},matchMedia:()=>({matches:false})},localStorage:{getItem:()=>null,setItem(){}},
  performance:{now:()=>0},Image:class{},devicePixelRatio:1,console});
 const guiones=[...readFileSync(join(carpeta,'index.html'),'utf8').matchAll(/<script (?:defer|type="text\/plain" data-diferido) src="([^"?]+)\.js/g)].map(m=>m[1]);
 for(const n of guiones){
  let codigo=readFileSync(join(carpeta,n+'.js'),'utf8');
  if(n.endsWith('paneles'))codigo=codigo.split('for(const b of document.querySelectorAll')[0];
  vm.runInContext(codigo,ctx,{filename:n+'.js'})
 }
 vm.runInContext('microjuegosListos=true',ctx);
 return {ctx,run:s=>vm.runInContext(s,ctx)}
}
// Tamaño de un WebP o PNG leyendo solo su cabecera.
export function dimensiones(ruta){
 const b=readFileSync(ruta);
 if(b.toString('ascii',1,4)==='PNG')return {formato:'png',ancho:b.readUInt32BE(16),alto:b.readUInt32BE(20)};
 if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;
 const tipo=b.toString('ascii',12,16);
 if(tipo==='VP8X')return {formato:'webp',ancho:1+b.readUIntLE(24,3),alto:1+b.readUIntLE(27,3)};
 if(tipo==='VP8L'){const v=b.readUInt32LE(21);return {formato:'webp',ancho:1+(v&0x3fff),alto:1+((v>>14)&0x3fff)}}
 if(tipo==='VP8 ')return {formato:'webp',ancho:b.readUInt16LE(26)&0x3fff,alto:b.readUInt16LE(28)&0x3fff};
 return null
}
const transferido=ruta=>['.js','.css','.html','.svg','.json','.txt'].includes(extname(ruta))?gzipSync(readFileSync(ruta),{level:9}).length:statSync(ruta).size;
function recorrer(carpeta,omitir){
 const lista=[];
 for(const n of readdirSync(carpeta,{withFileTypes:true})){
  const r=join(carpeta,n.name);
  if(n.isDirectory()){if(!omitir.includes(n.name))lista.push(...recorrer(r,omitir))}else lista.push(r)
 }
 return lista
}
// Devuelve la lista de incumplimientos. Vacía significa que el arte respeta el contrato.
export function validar({recursosArte,escenas,rutas,provisionales,atlas},carpeta=dir){
 const errores=[],ids=new Set(rutas.map(r=>r.id)),memoria={},peso={},datos={},porEscena={};
 const comun=['bosque.webp','equipo-campo.webp'];
 memoria.comun=0;peso.comun=0;
 // En la primera partida solo se pide la hoja de campo. Al abrir el álbum ambas pueden coexistir.
 for(const f of [...comun,'equipo.webp']){const d=dimensiones(join(carpeta,f));memoria.comun+=d.ancho*d.alto*4}
 // Hasta cuatro poses reutilizadas del terreno y cuatro recortes de la lámina original.
 memoria.comun+=8*320*452*4;
 for(const k of PROTEGIDAS)if(Object.hasOwn(recursosArte,k))errores.push(k+': la danta y las guardaparques no se reemplazan');
 for(const [k,e] of Object.entries(recursosArte)){
  const pre=k+': ';
  if(typeof e.src!=='string'||!/^arte\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(e.src)){errores.push(pre+'src debe ser arte/<carpeta>/<nombre>.webp en minúsculas');continue}
  const ruta=join(carpeta,e.src);
  if(!existsSync(ruta)){errores.push(pre+'falta el archivo '+e.src);continue}
  const d=dimensiones(ruta);
  if(!d||d.formato!=='webp'){errores.push(pre+'no es un WebP válido');continue}
  if(d.ancho!==e.ancho||d.alto!==e.alto)errores.push(pre+`mide ${d.ancho} × ${d.alto} y declara ${e.ancho} × ${e.alto}`);
  if(d.ancho>LIMITES.lado||d.alto>LIMITES.lado)errores.push(pre+'pasa de 2048 píxeles por lado');
  if(e.ancla!==undefined&&!(Array.isArray(e.ancla)&&e.ancla.length===2&&e.ancla.every(v=>typeof v==='number'&&v>=0&&v<=1)))errores.push(pre+'ancla debe ser dos fracciones entre 0 y 1');
  if(e.version!==undefined&&!(Number.isInteger(e.version)&&e.version>0))errores.push(pre+'version debe ser un entero positivo');
  if(e.capitulos!==undefined&&!(Array.isArray(e.capitulos)&&e.capitulos.every(id=>ids.has(id)||id==='portada')))errores.push(pre+'capitulos nombra un capítulo inexistente');
  const f=e.fotogramas;
  if(f){
   const filas=Math.ceil(f.n/f.columnas);
   if(!(Number.isInteger(f.n)&&f.n>0&&Number.isInteger(f.columnas)&&f.columnas>0))errores.push(pre+'fotogramas necesita n y columnas enteros');
   else if(d.ancho%f.columnas||d.alto%filas)errores.push(pre+'la hoja no se divide en celdas iguales');
   else if(d.ancho/f.columnas>512||d.alto/filas>512)errores.push(pre+'la celda pasa de 512 × 512');
   if(!(f.fps>0&&f.fps<=LIMITES.fps))errores.push(pre+'fps debe estar entre 1 y 16');
   if(f.reposo!==undefined&&!(Number.isInteger(f.reposo)&&f.reposo>=0&&f.reposo<f.n))errores.push(pre+'reposo debe ser un fotograma existente');
  }
  datos[k]={bytes:transferido(ruta),memoria:d.ancho*d.alto*4};
  if(!e.capitulos){memoria.comun+=d.ancho*d.alto*4;peso.comun+=transferido(ruta)}
 }
 // Arte propio de cada escena: las entradas que nombran alguno de sus capítulos, las piezas de la escena, las que pide
 // bajo demanda (un microjuego) y las claves de sus capas. Cada recurso cuenta una sola vez aunque lo pidan dos capítulos de la misma escena.
 for(const [id,esc] of Object.entries(escenas)){
  const caps=new Set([id,...rutas.filter(r=>(r.escena||r.id)===id).map(r=>r.id)]),claves=new Set();
  for(const [k,e] of Object.entries(recursosArte))if(datos[k]&&e.capitulos?.some(c=>caps.has(c)))claves.add(k);
  for(const k of [...(esc.piezas||[]),...(esc.bajoDemanda||[])])if(datos[k]&&recursosArte[k].capitulos)claves.add(k);
  for(const c of esc.capas||[])for(const k of [c.src,...(c.claves||[])])if(k&&datos[k]&&recursosArte[k].capitulos)claves.add(k);
  porEscena[id]=claves;
  peso[id]=[...claves].reduce((a,k)=>a+datos[k].bytes,0);memoria[id]=[...claves].reduce((a,k)=>a+datos[k].memoria,0)
 }
 for(const [id,esc] of Object.entries(escenas)){
  if(id!=='portada'&&!ids.has(id))errores.push('escena '+id+': no hay capítulo con ese id');
  if(!Array.isArray(esc.capas)){errores.push('escena '+id+': faltan capas');continue}
  if(!(esc.horizonte>0&&esc.horizonte<1))errores.push('escena '+id+': horizonte fuera de 0 a 1');
  const vistos=new Set();let dinamicas=0;
  for(const c of esc.capas){
   const pre='escena '+id+' capa '+c.id+': ';
   if(vistos.has(c.id))errores.push(pre+'id repetido');vistos.add(c.id);
   if(!TIPOS.has(c.tipo))errores.push(pre+'tipo desconocido '+c.tipo);
   if(!Number.isFinite(c.z)||(c.z>=100&&c.z<200))errores.push(pre+'z debe ser menor que 100 o desde 200');
   if(c.provisional&&!provisionales.includes(c.provisional))errores.push(pre+'no existe la capa provisional '+c.provisional);
   if(c.src&&(!Object.hasOwn(recursosArte,c.src)||PROTEGIDAS.includes(c.src)))errores.push(pre+'src no está registrado: '+c.src);
   for(const k of c.claves||[])if(!Object.hasOwn(recursosArte,k)&&!atlas.includes(k))errores.push(pre+'clave sin registrar: '+k);
   if(!c.provisional&&!c.src&&!c.claves?.length)errores.push(pre+'no tiene ni arte ni versión provisional');
   if(c.dinamica)dinamicas++
  }
  if(dinamicas>LIMITES.dinamicas)errores.push('escena '+id+': más de tres capas dinámicas');
 }
 for(const r of rutas)if(!escenas[r.escena||r.id])errores.push('capítulo '+r.id+': no tiene escena');
 // Peso y memoria según la sección 9 del contrato.
 const guiones=[...readFileSync(join(carpeta,'index.html'),'utf8').matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
 // La hoja de estilo es la que pide la página: la copia publicada sin comentarios.
 const estilo=readFileSync(join(carpeta,'index.html'),'utf8').match(/<link rel="stylesheet" href="([^"?]+)/)[1];
 let inicial=['index.html',estilo,'fredoka-500.woff2','fredoka-600.woff2',...comun,...guiones].reduce((a,f)=>a+transferido(join(carpeta,f)),0);
 inicial+=(peso.comun||0)+(peso[rutas[0].escena||rutas[0].id]||0);
 if(inicial>LIMITES.inicial)errores.push(`la carga inicial pesa ${(inicial/KB).toFixed(0)} KB y el límite es 900 KB`);
 // Los microjuegos no frenan la portada, pero siguen medidos: llegan apenas termina y tienen su propio límite.
 const diferidos=[...readFileSync(join(carpeta,'index.html'),'utf8').matchAll(/<script type="text\/plain" data-diferido src="([^"?]+)/g)].map(m=>m[1]).reduce((a,f)=>a+transferido(join(carpeta,f)),0);
 if(diferidos>LIMITES.diferidos)errores.push(`los microjuegos que llegan después de la portada pesan ${(diferidos/KB).toFixed(0)} KB y el límite es 64 KB`);
 for(const id of Object.keys(escenas)){
  if(id==='portada')continue;
  const limite=id==='parque'?LIMITES.parque:LIMITES.capitulo;
  if((peso[id]||0)>limite)errores.push(`el arte de la escena ${id} pesa ${((peso[id]||0)/KB).toFixed(0)} KB y el límite es ${limite/KB} KB`);
  if((memoria[id]||0)>LIMITES.memoriaCapitulo)errores.push(`el arte de la escena ${id} ocupa ${((memoria[id]||0)/MB).toFixed(1)} MB en memoria y el límite es 32 MB`)
 }
 if(memoria.comun>LIMITES.memoriaComun)errores.push(`el arte común ocupa ${(memoria.comun/MB).toFixed(1)} MB en memoria y el límite es 24 MB`);
 const total=recorrer(carpeta,['fotos']).reduce((a,f)=>a+transferido(f),0);
 if(total>LIMITES.total)errores.push(`el juego pesa ${(total/MB).toFixed(2)} MB sin las fotos y el límite es 4,5 MB`);
 return {errores,inicial,diferidos,total,memoria,peso,porEscena}
}
function datosDe(env){
 return {
  recursosArte:env.run('recursosArte'),escenas:env.run('escenas'),rutas:env.run('rutas'),
  provisionales:env.run('Object.keys(capasProvisionales)'),atlas:env.run('Object.keys(atlas)')
 }
}

test('El arte registrado cumple el contrato y respeta los límites de peso y memoria',()=>{
 const r=validar(datosDe(cargar()));
 assert.deepEqual(r.errores,[]);
 assert.ok(r.inicial>0&&r.total>r.inicial)
});
test('Los ocho microjuegos llegan después de la portada, en el orden de siempre, y siguen medidos aparte',()=>{
 const html=readFileSync(join(dir,'index.html'),'utf8');
 const defer=[...html.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]),diferidos=[...html.matchAll(/<script type="text\/plain" data-diferido src="([^"?]+)/g)].map(m=>m[1]);
 assert.deepEqual(diferidos,['bosque','barro','libreta','vigilantes','conducir','comunidad','concierto','fotografo'].map(n=>'publicado/'+n+'.js'));
 assert.ok(diferidos.every(f=>!defer.includes(f)));
 assert.ok(html.lastIndexOf('<script defer')<html.indexOf('data-diferido'),'los microjuegos van después del resto');
 const r=validar(datosDe(cargar()));
 assert.equal(r.diferidos,diferidos.reduce((a,f)=>a+transferido(join(dir,f)),0));
 assert.ok(r.diferidos>0&&r.diferidos<=LIMITES.diferidos)
});
test('La patrulla usa una hoja transparente en el terreno y conserva la lámina del álbum',()=>{
 const ruta=join(dir,'equipo-campo.webp'),b=readFileSync(ruta);
 assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho:330*4,alto:444});
 assert.ok(b.length<90*KB);
 assert.ok(b.toString('ascii',12,16)==='VP8X'&&b[20]&0x10);
 assert.deepEqual(dimensiones(join(dir,'equipo.webp')),{formato:'webp',ancho:1536,alto:845})
});
test('El puesto comparte una sola imagen en el recorrido, el mapa y la ficha de la guardaparque',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),e=rec.entrada('cabin'),pedidos=[];
 assert.deepEqual([e.ancho,e.alto,...e.ancla],[640,480,.5,.95]);
 assert.equal(e.capitulos,undefined,'El puesto cuenta como arte común');
 assert.ok(!e.fotogramas);
 const b=readFileSync(join(dir,e.src)),tipo=b.toString('ascii',12,16);
 assert.ok(b.length<=45*KB);
 assert.ok((tipo==='VP8X' && b[20]&0x10) || (tipo==='VP8L' && b[24]&0x10),'Fondo transparente');
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 const [img]=await Promise.all([rec.cargar('cabin'),rec.preparar('portada','despertar')]);
 assert.ok(img);
 await rec.preparar('parque');
 assert.equal(rec.imagen('cabin'),img);
 assert.equal(pedidos.filter(u=>u===e.src+'?v='+e.version).length,1);
 const trazos=[],g={drawImage(...args){trazos.push(args)}};
 for(const h of [112,16,288])for(const reducir of [true,false]){
  assert.ok(rec.dibujar(g,'cabin',h,3,reducir));
  const w=h*640/480;
  assert.deepEqual(trazos.pop(),[img,0,0,640,480,-w/2,-h*.95,w,h]);
 }
});
test('Se ve la cabaña del atlas mientras carga el puesto y si la imagen falla',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),arte=run('arte'),trazos=[];
 const g={save(){},translate(){},restore(){},drawImage(...args){trazos.push(args)}};
 const comprobar=()=>{
  arte(g,'cabin',0,0,112);
  const [img,...region]=trazos.pop();
  assert.equal(img,run('bitmap'));
  assert.deepEqual(region.slice(0,4),[...run('atlas.cabin')])
 };
 ctx.console={warn(){}};
 ctx.Image=class{set src(url){this.onerror()}};
 const carga=rec.cargar('cabin');
 comprobar();
 assert.equal(await carga,null);
 comprobar()
});
test('La insignia Explorador del bosque conserva la transparencia y queda fuera de la precarga',()=>{
 const {run}=cargar(),k='insigniaExploradorBosque';
 const e=run(`recursos.entrada('${k}')`);
 assert.ok(e);
 assert.deepEqual([e.ancho,e.alto,...e.ancla],[256,256,.5,.5]);
 assert.equal(run(`Object.keys(escenas).some(id=>recursos.clavesDe(id).has('${k}'))`),false);
 const bytes=readFileSync(join(dir,e.src));
 const tipo=bytes.toString('ascii',12,16);
 assert.ok((tipo==='VP8X' && bytes[20]&0x10) || (tipo==='VP8L' && bytes[24]&0x10),'El parche conserva el canal alfa');
});
test('La cámara y el jilguero conservan el fondo transparente y se piden solo al abrir la libreta',async()=>{
 const {ctx,run}=cargar(),r=run('recursos'),pedidos=[];
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const [k,w,h,limite] of [['insigniaFotografoNaturaleza',256,256,35],['jilgueroAmanecer',288,262,16]]){
  const e=r.entrada(k);assert.ok(e,k);
  assert.equal(e.anticipar,false);assert.deepEqual([...e.capitulos],[]);
  assert.deepEqual([e.ancho,e.alto],[w,h]);
  assert.deepEqual([...e.ancla],k==='insigniaFotografoNaturaleza'?[.5,.5]:[.5,.72]);
  const ruta=join(dir,e.src),bytes=readFileSync(ruta);
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho:w,alto:h});
  assert.ok(bytes.length<=limite*KB,k);
  assert.ok((bytes.toString('ascii',12,16)==='VP8X'&&bytes[20]&16)||(bytes.toString('ascii',12,16)==='VP8L'&&bytes[24]&16),k);
  for(const id of run('Object.keys(escenas)')){
   assert.ok(!r.clavesDe(id,true).has(k)&&!r.clavesDe(id).has(k),id+' '+k)
  }
  const [a,b]=await Promise.all([r.cargar(k),r.cargar(k)]);assert.ok(a&&a===b,k);
  assert.equal(pedidos.filter(url=>url===e.src+'?v='+e.version).length,1,k);
  if(r.pedir){await r.pedir([k]);r.soltar([k]);assert.equal(r.imagen(k),null,k)}
 }
 assert.equal(pedidos.length,2)
});
test('El visor de referencia admite las tres postales, distingue la espera y conserva el encuadre',()=>{
 const src=readFileSync(new URL('../docs/identidad-visual/visor-de-campo.js',import.meta.url),'utf8');
 const campo=vm.runInNewContext(src+'\ncuadernoDeCampo({}, {})');
 assert.deepEqual(Array.from(campo.objetivos,o=>o.id),['colibri','quetzal','danta']);
 for(const [i,o] of campo.objetivos.entries()){
  const v=campo.encuadre({i,x:o.x,y:o.y,z:o.z,t:3.4});
  assert.equal(campo.evaluar(v,false).lista,true);
  assert.equal(campo.evaluar({...v,t:1},false).espera,true);
  assert.ok(!campo.evaluar({...v,z:1},true).lista);
  assert.ok(!campo.evaluar({...v,x:o.x+300},true).lista);
  assert.equal(campo.evaluar({...v,z:1.25},true).lista,true);
  assert.equal(JSON.stringify(campo.encuadre(JSON.parse(JSON.stringify(v)))),JSON.stringify(v));
  assert.equal(campo.encuadre({...v,z:9}).z,2.5);
  assert.ok(campo.momento(v.t+6)&&!campo.momento(v.t+3));
 }
});
test('Los dos cantos del amanecer tienen archivos locales y créditos de origen y adaptación',()=>{
 const voces=JSON.parse(readFileSync(join(dir,'sonidos/amanecer/creditos.json'),'utf8'));
 const licencias={quetzal:['Leander Khil','by/4.0'],jilguero:['Claude Humbert','by-sa/3.0']};
 assert.deepEqual(voces.aves.map(a=>a.id).sort(),['jilguero','quetzal']);
 let total=0;
 for(const a of voces.aves){
  assert.equal(a.src,'sonidos/amanecer/'+a.id+'.mp3');
  const b=readFileSync(join(dir,a.src));total+=b.length;
  assert.equal(b.toString('ascii',0,3),'ID3');
  assert.ok(b.length>5000);assert.equal(a.autor,licencias[a.id][0]);
  assert.equal(a.urlLicencia,'https://creativecommons.org/licenses/'+licencias[a.id][1]+'/');
  assert.ok(a.fuente.startsWith('https://commons.wikimedia.org/wiki/File:')&&a.cambios&&a.lugar&&a.titulo);
  assert.ok(b.includes(Buffer.from(a.autor))&&b.includes(Buffer.from(a.urlLicencia)),a.id)
 }
 assert.ok(total<=32*KB,total+' bytes')
});
test('Las piezas de Vida libre tienen base, transparencia y carga independiente',()=>{
 const {run}=cargar();
 for(const clave of ['torreTelecomunicaciones','accesoRestringido','casaPoblado']){
  const e=run(`recursos.entrada('${clave}')`);
  assert.ok(e,clave);
  assert.deepEqual([...e.ancla],[.5,1]);
  assert.ok(e.alto>=96&&e.alto<=600);
  const bytes=readFileSync(join(dir,e.src)),tipo=bytes.toString('ascii',12,16);
  assert.ok((tipo==='VP8X' && bytes[20]&0x10) || (tipo==='VP8L' && bytes[24]&0x10),clave);
  const escena=clave==='casaPoblado'?'poblado':'paramo';
  const compartida=run("escenas."+escena+"?.piezas?.includes('"+clave+"')");
  for(const id of run('Object.keys(escenas)')){
   assert.equal(run("recursos.clavesDe('"+id+"').has('"+clave+"')"),id===escena&&!!compartida,id+' '+clave);
   assert.equal(run("recursos.clavesDe('"+id+"',true).has('"+clave+"')"),false,id+' '+clave)
  }
 }
});
const artePoblado={
 cieloPoblado:[1024,576],arboledaPoblado:[1152,187],sodaPoblado:[365,250],huertaPoblado:[236,126],
 cercaPoblado:[236,125],vecinaPoblado:[160,266],mascotasPoblado:[240,159],daliaPoblado:[207,248],
 corazonBellota:[112,112],insigniaAmigoDantas:[256,256]
};
const paisajesCompartidos=['lejaniaCarretera','cerrosCarretera','pastoParque','senderoTierra','casaPoblado','visitanteCamara','robleAdulto','frutosCarretera'];
const libretaPoblado=['corazonBellota','insigniaAmigoDantas','iconoFoto','comidaVisitante','mochilaCarretera'];
test('El poblado incluye la libreta, el álbum y las once piezas compartidas dentro de los 500 KB y 32 MiB',()=>{
 const {run}=cargar(),r=run('recursos'),archivos=new Set();
 const claves=new Set([...Object.keys(artePoblado),...paisajesCompartidos,...libretaPoblado]);
 let peso=0,memoria=0;
 for(const k of claves){
  const e=r.entrada(k);assert.ok(e,k);
  const ruta=join(dir,e.src),b=readFileSync(ruta);
  archivos.add(e.src);peso+=b.length;memoria+=e.ancho*e.alto*4;
  if(!artePoblado[k])continue;
  assert.ok(e.src.startsWith('arte/cap7-poblado/'));assert.equal(e.anticipar,false,k);
  assert.deepEqual([...e.capitulos],[],k);
  const [ancho,alto]=artePoblado[k];
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto},k);
  const tipo=b.toString('ascii',12,16);
  assert.equal(!!((tipo==='VP8X'&&b[20]&16)||(tipo==='VP8L'&&b[24]&16)),k!=='cieloPoblado',k);
  if(k==='arboledaPoblado')assert.equal(e.lineaHorizonte,184);
  else if(k==='cieloPoblado')assert.deepEqual([...e.foco],[.6,.79]);
  else if(libretaPoblado.includes(k))assert.deepEqual([...e.ancla],[.5,.5]);
  else assert.ok(e.ancla[1]>.9&&e.ancla[1]<=1,k)
 }
 assert.equal(archivos.size,21);assert.ok(peso<=500*KB,peso+' bytes');assert.ok(memoria<=32*MB,memoria+' bytes RGBA')
});
test('El poblado reserva la despedida y el premio para la libreta, sin anticipar las piezas del capítulo',async()=>{
 const {ctx,run}=cargar(),r=run('recursos'),pedidos=[],claves=Object.keys(artePoblado);
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const id of run('Object.keys(escenas)')){
  const pre=r.clavesDe(id,true),actual=r.clavesDe(id);
  for(const k of claves){
   assert.ok(!pre.has(k),id+' '+k);
   if(id!=='poblado'||libretaPoblado.includes(k))assert.ok(!actual.has(k),id+' '+k)
  }
 }
 // La rama de arte se prueba también sin instalar la composición.
 if(run('escenas.poblado?.capas.some(c=>c.src==="cieloPoblado")')){
  const actuales=r.clavesDe('poblado');
  for(const k of [...paisajesCompartidos,...claves.filter(k=>!libretaPoblado.includes(k))])assert.ok(actuales.has(k),k);
  for(const k of libretaPoblado)assert.ok(!actuales.has(k),k);
  assert.deepEqual(new Set(run('escenas.poblado.bajoDemanda')),new Set(libretaPoblado))
 }
 for(const k of claves){
  const [a,b]=await Promise.all([r.cargar(k),r.cargar(k)]);assert.ok(a,k);assert.equal(a,b);
  assert.equal(pedidos.filter(s=>s===r.entrada(k).src+'?v='+r.entrada(k).version).length,1,k)
 }
 if(r.pedir){
  await r.pedir(libretaPoblado);await r.preparar('poblado');
  for(const k of libretaPoblado)assert.ok(r.imagen(k),k);
  r.soltar(libretaPoblado);
  for(const k of libretaPoblado)assert.equal(r.imagen(k),null,k)
 }
});
const arteCarretera={
 cieloCarretera:[1024,512],lejaniaCarretera:[1376,118,106],cerrosCarretera:[1408,231,187],
 arboledaCarretera:[1344,188,157],sueloCarretera:[512,512],frutosCarretera:[222,210],
 orillaCarretera:[262,171],avisoDanta:[192,192],mochilaCarretera:[220,226],insigniaProtectorCaminos:[256,256]
};
test('La carretera cuenta las diez piezas nuevas y las cuatro compartidas dentro de 500 KB y 32 MiB',()=>{
 const {run}=cargar(),r=run('recursos'),archivos=new Set();
 const claves=[...Object.keys(arteCarretera),'interamericanaTramo','robleAdulto','chusqueaTurbera','puyaParamo'];
 let peso=0,memoria=0;
 for(const k of claves){
  const e=r.entrada(k);assert.ok(e,k);
  const ruta=join(dir,e.src),b=readFileSync(ruta);
  archivos.add(e.src);peso+=b.length;memoria+=e.ancho*e.alto*4;
  if(!arteCarretera[k])continue;
  assert.ok(e.src.startsWith('arte/cap6-carretera/'));assert.equal(e.anticipar,false,k);
  assert.deepEqual([...e.capitulos],[],k);
  const [ancho,alto,fila]=arteCarretera[k];
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto},k);
  const tipo=b.toString('ascii',12,16);
  const alfa=!!((tipo==='VP8X'&&b[20]&16)||(tipo==='VP8L'&&b[24]&16));
  assert.equal(alfa,!['cieloCarretera','sueloCarretera'].includes(k),k);
  if(fila)assert.equal(e.lineaHorizonte,fila,k);
  else if(k==='cieloCarretera')assert.deepEqual([...e.foco],[.54,.59]);
  else if(k==='insigniaProtectorCaminos')assert.deepEqual([...e.ancla],[.5,.5]);
  else if(k!=='sueloCarretera')assert.ok(e.ancla[1]>.9&&e.ancla[1]<=1,k)
 }
 assert.equal(archivos.size,14);assert.ok(peso<=500*KB,peso+' bytes');assert.ok(memoria<=32*MB,memoria+' bytes RGBA')
});
test('La carretera carga cada pieza una vez y reserva la mochila y la insignia para la actividad',async()=>{
 const {ctx,run}=cargar(),r=run('recursos'),pedidos=[],claves=Object.keys(arteCarretera);
 const actividad=['mochilaCarretera','insigniaProtectorCaminos'];
 for(const id of run('Object.keys(escenas)')){
  const pre=r.clavesDe(id,true),actual=r.clavesDe(id);
  for(const k of claves){
   assert.ok(!pre.has(k),id+' '+k);
   if(id==='poblado'&&paisajesCompartidos.includes(k)){
    if(actual.has(k))assert.ok(run('escenas.poblado.capas').some(c=>c.src===k)||run('escenas.poblado.piezas').includes(k),k)
   }else if(id!=='carretera'||actividad.includes(k))assert.ok(!actual.has(k),id+' '+k)
  }
 }
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const k of claves){
  const [a,b]=await Promise.all([r.cargar(k),r.cargar(k)]);assert.ok(a,k);assert.equal(a,b);
  assert.equal(pedidos.filter(s=>s===r.entrada(k).src+'?v='+r.entrada(k).version).length,1,k)
 }
 assert.equal(pedidos.length,claves.length);
 // La liberación explícita la incorpora la rama de integración.
 if(r.pedir){
  await r.pedir(actividad);assert.equal(pedidos.length,claves.length);r.soltar(actividad);
  for(const k of actividad)assert.equal(r.imagen(k),null,k)
 }
});
const arteParamo={
 cieloParamo:[1024,512],lejaniaParamo:[1408,148,120],cerrosParamo:[1440,248,191],
 matorralParamo:[1248,156,122],sueloParamo:[512,512],chusqueaParamo:[286,254],
 puyaParamo:[255,282],hojasParamo:[235,244],arbustoParamo:[234,183],
 pajonalParamo:[170,161],rocaParamo:[186,135],humoParamo:[166,247],insigniaVigilanteParamo:[256,256]
};
test('El páramo cabe en 500 KB con sus trece piezas, la torre y la señal de las bahías',()=>{
 const {run}=cargar(),r=run('recursos'),archivos=new Set();
 let peso=0,memoria=0;
 for(const k of [...Object.keys(arteParamo),'torreTelecomunicaciones','accesoRestringido']){
  const e=r.entrada(k);assert.ok(e,k);assert.ok(!archivos.has(e.src),e.src);archivos.add(e.src);
  assert.equal(e.anticipar,false,k);assert.deepEqual([...e.capitulos],[],k);
  const ruta=join(dir,e.src),b=readFileSync(ruta);peso+=b.length;memoria+=e.ancho*e.alto*4;
  if(!arteParamo[k])continue;
  const [ancho,alto,fila]=arteParamo[k];
  assert.ok(e.src.startsWith('arte/cap5-paramo/'),k);
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto},k);
  assert.deepEqual([e.ancho,e.alto],[ancho,alto]);assert.ok(!e.fotogramas);
  const tipo=b.toString('ascii',12,16);
  const alfa=(tipo==='VP8X'&&!!(b[20]&16))||(tipo==='VP8L'&&!!(b[24]&16));
  assert.equal(alfa,k!=='cieloParamo'&&k!=='sueloParamo',k);
  if(fila)assert.equal(e.lineaHorizonte,fila,k);
  else if(k==='cieloParamo')assert.deepEqual([...e.foco],[.4,.08]);
  else if(k==='insigniaVigilanteParamo')assert.deepEqual([...e.ancla],[.5,.5]);
  else if(k!=='sueloParamo')assert.ok(e.ancla[1]>.9&&e.ancla[1]<=1,k)
 }
 assert.equal(archivos.size,15);assert.ok(peso<=500*KB,peso+' bytes');assert.ok(memoria<=32*MB,memoria+' bytes RGBA')
});
test('El páramo conserva los sprites del resto del paisaje y reserva el humo y la insignia para la libreta',async()=>{
 const {ctx,run}=cargar(),r=run('recursos'),pedidos=[],claves=Object.keys(arteParamo);
 for(const id of run('Object.keys(escenas)')){
  const pre=r.clavesDe(id,true),actual=r.clavesDe(id);
  for(const k of claves){
   assert.ok(!pre.has(k),id+' '+k);
   const compartida=id==='carretera'&&k==='puyaParamo'&&run("escenas.carretera.piezas?.includes('puyaParamo')");
   if(id!=='paramo'||k==='humoParamo'||k==='insigniaVigilanteParamo')assert.equal(actual.has(k),!!compartida,id+' '+k)
  }
 }
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const k of claves){
  const [a,b]=await Promise.all([r.cargar(k),r.cargar(k)]);
  assert.ok(a);assert.equal(a,b);assert.equal(r.imagen(k),a);
  assert.notEqual(r.imagen(k.replace('Paramo','Turbera')),a)
 }
 assert.equal(pedidos.length,claves.length);assert.equal(new Set(pedidos).size,claves.length)
});
test('El terreno conserva la escala, respeta los topes por pieza y reutiliza cada descarga',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),pedidos=[];
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 const materiales=[
  ['pastoParque',512,512,50],['senderoTierra',256,256,20],
  ['lastreProvidencia',256,256,25],['interamericanaTramo',1024,128,35]
 ];
 for(const [k,ancho,alto,tope] of materiales){
  const e=rec.entrada(k);
  assert.ok(e,k);
  assert.equal(rec.clavesDe('portada').has(k),false,k);
  const ruta=join(dir,e.src);
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto},k);
  assert.ok(statSync(ruta).size<=tope*KB,k);
  const [a,b]=await Promise.all([rec.cargar(k),rec.cargar(k)]);
  assert.ok(a,k);
  assert.equal(a,b,k);
  assert.equal(pedidos.filter(u=>u===e.src+'?v='+e.version).length,1,k);
 }
});
test('El premio del robledal es transparente y se puede pedir desde el álbum sin precarga',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),k='insigniaGuardianRobles',e=rec.entrada(k);
 assert.deepEqual([e.ancho,e.alto,...e.ancla],[256,256,.5,.5]);
 assert.ok(run('Object.keys(escenas)').every(id=>!rec.clavesDe(id).has(k)));
 const b=readFileSync(join(dir,e.src));
 assert.ok(b.length<=35*KB);
 assert.equal(b.toString('ascii',12,16),'VP8X');
 assert.ok(b[20]&0x10,'canal alfa');
 const urls=[];
 ctx.Image=class{set src(url){urls.push(url);this.onload()}};
 const [a,c]=await Promise.all([rec.cargar(k),rec.cargar(k)]);
 assert.ok(a);assert.equal(a,c);
 assert.deepEqual(urls,[e.src+'?v='+e.version]);
});
test('Las tres visitas comparten las poses de marcha, reposo, foto y mano extendida',()=>{
 const {run}=cargar(),rec=run('recursos');
 const estados={camina:[0,3],reposo:[4],foto:[5],ofrece:[6],retrocede:[0,3]};
 for(const k of ['visitanteCamara','visitanteComida','visitanteSaluda']){
  const e=rec.entrada(k),f=e.fotogramas;
  assert.deepEqual([e.ancho,e.alto,...e.ancla],[768,576,.5,1],k);
  assert.deepEqual([f.n,f.columnas,f.fps,f.reposo,f.bucle],[8,4,8,4,true]);
  assert.deepEqual(structuredClone(f.estados),estados);
  assert.equal(rec.clavesDe('portada').has(k),false,k);
  assert.ok(statSync(join(dir,e.src)).size<=45*KB,k);
  const celda=i=>[i%4*192,Math.floor(i/4)*288,192,288];
  assert.deepEqual([...rec.celda(e,0,true)],celda(4));
  // El motor de Vida libre selecciona subrangos. En la rama de arte
  // la misma hoja se puede revisar por el índice de cada celda.
  for(let i=0;i<8;i++)assert.deepEqual([...rec.celda(e,i/8,false)],celda(i));
  if(run('!!escenas.parque')){
   for(const [nombre,[inicio,fin=inicio]] of Object.entries(estados)){
    for(let i=0;i<9;i++){
     assert.deepEqual([...rec.celda(e,i/8,false,nombre)],celda(inicio+i%(fin-inicio+1)));
     assert.deepEqual([...rec.celda(e,i/8,true,nombre)],celda(inicio));
    }
   }
  }
 }
 for(const [k,w,h] of [['comidaVisitante',96,64],['iconoFoto',64,64]]){
  const e=rec.entrada(k);
  assert.deepEqual([e.ancho,e.alto,...e.ancla],[w,h,.5,.5]);
  assert.equal(rec.clavesDe('portada').has(k),false,k);
  assert.ok(statSync(join(dir,e.src)).size<=3*KB,k);
 }
});
const piezasProvidencia=['estacionamientoParque','vehiculoFrente1','vehiculoEspalda1',
 'vehiculoFrente2','vehiculoEspalda2','vehiculoFrente3','vehiculoEspalda3'];
test('El estacionamiento y las dos vistas de cada carro conservan su ancla y se cargan una sola vez',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),pedidos=[];
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const k of piezasProvidencia){
  const e=rec.entrada(k),parqueo=k==='estacionamientoParque';
  assert.ok(e,k);
  assert.deepEqual([e.ancho,e.alto,...e.ancla],parqueo?[768,384,.5,.5]:[256,224,.5,1],k);
  assert.equal(rec.clavesDe('portada').has(k),false,k);
  assert.ok(!e.fotogramas,k);
  const b=readFileSync(join(dir,e.src));
  assert.ok(b.length<=(parqueo?30:9)*KB,k);
  const tipo=b.toString('ascii',12,16);
  assert.ok((tipo==='VP8X' && b[20]&0x10) || (tipo==='VP8L' && b[24]&0x10),k);
  const [a,c]=await Promise.all([rec.cargar(k),rec.cargar(k)]);
  assert.ok(a,k);assert.equal(a,c,k);
  const trazos=[],g={drawImage(...args){trazos.push(args)}},h=parqueo?84:35;
  for(const reducir of [true,false])assert.ok(rec.dibujar(g,k,h,2,reducir),k);
  const w=h*e.ancho/e.alto;
  const esperado=[a,0,0,e.ancho,e.alto,-w/2,parqueo?-h/2:-h,w,h];
  assert.deepEqual(trazos,[esperado,esperado],k)
 }
 assert.equal(pedidos.length,piezasProvidencia.length);
 assert.equal(new Set(pedidos).size,piezasProvidencia.length);
});
const planosParque={
 cieloParque:{ancho:1024,alto:768},
 lejaniaParque:{ancho:2048,alto:512,fila:226},
 cerrosParque:{ancho:2048,alto:384,fila:164},
 arboledaParque:{ancho:2048,alto:256,fila:240}
};
const fondosParque=Object.keys(planosParque);
test('El cielo y las tres bandas del parque conservan su encuadre y se piden una sola vez',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),pedidos=[];
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const k of fondosParque){
  const e=rec.entrada(k),{ancho,alto,fila}=planosParque[k],cielo=k==='cieloParque';
  assert.ok(e,k);
  assert.deepEqual([...e.capitulos],[]);
  assert.ok(!e.fotogramas);
  for(const id of run('Object.keys(escenas)'))if(id!=='parque')assert.ok(!rec.clavesDe(id).has(k),id);
  const ruta=join(dir,e.src),b=readFileSync(ruta),tipo=b.toString('ascii',12,16);
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto});
  const alfa=(tipo==='VP8X' && !!(b[20]&0x10)) || (tipo==='VP8L' && !!(b[24]&0x10));
  assert.equal(alfa,!cielo,k);
  if(cielo)assert.deepEqual([...e.foco],[.5,1]);
  else assert.equal(e.lineaHorizonte,fila,k);
  const [a,bis]=await Promise.all([rec.cargar(k),rec.cargar(k)]);
  assert.ok(a,k);assert.equal(a,bis,k);
  assert.equal(await rec.cargar(k),a,k);
  assert.equal(pedidos.filter(url=>url===e.src+'?v='+e.version).length,1,k);
 }
 assert.equal(new Set(pedidos).size,4)
});
test('Los cuatro panoramas comparten 185 KB y ocupan 12 MiB en RGBA',()=>{
 const {run}=cargar(),rec=run('recursos'),capas=run('escenas.parque?.capas');
 let peso=0,memoria=0;
 for(const k of fondosParque){
  const e=rec.entrada(k);
  peso+=statSync(join(dir,e.src)).size;
  memoria+=e.ancho*e.alto*4;
  // La escena compartida por Senderos y Vida libre llega con la rama de integración.
  if(capas){
   const usos=capas.filter(c=>c.src===k);
   assert.equal(usos.length,1,k);
   assert.ok(rec.clavesDe('parque').has(k),k);
   assert.ok(!rec.clavesDe('parque',true).has(k),k);
   assert.equal(usos[0].lineaHorizonte,e.lineaHorizonte,k)
  }
 }
 assert.ok(peso<=185*KB,`Los panoramas ocupan ${peso} bytes de ${185*KB}`);
 assert.equal(memoria,12*MB)
});
async function comprobarAdornoParque(k,ancho,alto){
 const {ctx,run}=cargar(),rec=run('recursos'),e=rec.entrada(k),pedidos=[];
 assert.ok(e);
 assert.deepEqual([...e.capitulos],[]);
 assert.equal(e.anticipar,false);
 assert.ok(!e.fotogramas);
 const ruta=join(dir,e.src),b=readFileSync(ruta),tipo=b.toString('ascii',12,16);
 assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto});
 assert.ok((tipo==='VP8X' && b[20]&0x10) || (tipo==='VP8L' && b[24]&0x10));
 for(const id of run('Object.keys(escenas)'))if(id!=='parque')assert.ok(!rec.clavesDe(id).has(k),id);
 assert.ok(!rec.clavesDe('parque',true).has(k));
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 const [a,c]=await Promise.all([rec.cargar(k),rec.cargar(k)]);
 assert.ok(a);assert.equal(a,c);assert.equal(await rec.cargar(k),a);
 assert.deepEqual(pedidos,[e.src+'?v='+e.version]);
 return {e,peso:b.length}
}
test('El sotobosque se apoya en el pasto por la fila 60 y reutiliza un solo WebP transparente',async()=>{
 const {e}=await comprobarAdornoParque('sotobosqueParque',1536,108);
 assert.deepEqual([e.ancla[0],e.ancla[1]*e.alto],[0,60])
});
test('Los doce motivos de las orillas comparten una hoja estática transparente de hasta 20 KB, sin carga anticipada',async()=>{
 const {e,peso}=await comprobarAdornoParque('orillasSenderos',256,120);
 assert.deepEqual([e.columnas,e.filas,e.ancho/e.columnas,e.alto/e.filas],[4,3,64,40]);
 assert.deepEqual([...e.ancla],[.5,.5]);
 assert.ok(peso<=20*KB,'Las orillas ocupan '+peso+' bytes')
});
test('El bosque añade 24 motivos de orilla con una sola descarga, fuera del anticipo',async()=>{
 const {e,peso}=await comprobarAdornoParque('orillasBosque',256,240);
 assert.deepEqual([e.columnas,e.filas,e.ancho/e.columnas,e.alto/e.filas],[4,6,64,40]);
 assert.deepEqual([...e.ancla],[.5,.5]);
 assert.equal(e.anchosS.length,e.columnas*e.filas);
 assert.ok(e.anchosS.every(w=>w>0&&w<=56));
 assert.ok(peso<=32052,'La hoja supera el espacio disponible en el parque');
});
test('El parque con las orillas, el sotobosque, los fondos, las visitas, el estacionamiento, los carros y el jardín cabe en 800 KB',()=>{
 const rec=cargar().run('recursos');
 // Esta rama de arte también se prueba sin el recorrido. Al combinarla con
 // la rama de código, incluimos las piezas adicionales de la escena una sola vez.
 const piezas=new Set(['robleJoven','robleAdulto','robleVeterano','aguacatillo',
  'pastoParque','sotobosqueParque','senderoTierra','orillasSenderos','orillasBosque','lastreProvidencia','interamericanaTramo',
  'visitanteCamara','visitanteComida','visitanteSaluda','iconoFoto','comidaVisitante',
  ...piezasProvidencia,...fondosParque,
  ...Object.keys(rec.entrada('robleVeterano').epifitas),'detalleOrquideaMosca']);
 for(const k of rec.clavesDe('parque'))if(rec.entrada(k).capitulos)piezas.add(k);
 const archivos=new Set([...piezas].map(k=>rec.entrada(k).src));
 const peso=[...archivos].reduce((n,src)=>n+statSync(join(dir,src)).size,0);
 assert.ok(peso<=800*KB,`El parque ocupa ${peso} bytes de ${800*KB}`);
 const memoria=[...piezas].reduce((n,k)=>{const e=rec.entrada(k);return n+e.ancho*e.alto*4},0);
 assert.ok(memoria<=32*MB,`El parque ocupa ${memoria} bytes de ${32*MB} en RGBA`);
});
// El campo final es la fila del horizonte de cada banda, el foco del cielo o el ancla de una pieza.
const arteTurbera={
 cieloTurbera:[896,448,[0.64,0]],
 lejaniaTurbera:[1408,192,156],
 cerrosTurbera:[1408,288,225],
 arboledaTurbera:[1100,200,161],
 sueloTurbera:[512,512,null],
 lagunaTurbera:[716,208,[0.5,0.56]],
 charcaTurbera:[404,178,[0.55,0.616]],
 barroTurbera:[480,190,[0.5,0.5]],
 cojinTurbera:[280,148,[0.5,0.935]],
 puyaTurbera:[178,384,[0.54,0.935]],
 helechoTurbera:[176,126,[0.49,0.905]],
 chusqueaTurbera:[180,156,[0.5,0.955]],
 arbustoTurbera:[176,120,[0.5,0.942]]
};
test('La turbera tiene tres bandas, cinco plantas y dos aguas independientes. El barro queda aparte',()=>{
 const {run}=cargar(),rec=run('recursos'),archivos=new Set();
 let peso=0,memoria=0;
 for(const [k,[ancho,alto,apoyo]] of Object.entries(arteTurbera)){
  const e=rec.entrada(k);
  assert.ok(e,k);assert.ok(!e.fotogramas,k);assert.equal(e.anticipar,false,k);
  assert.deepEqual([...e.capitulos],[],k);
  assert.ok(e.src.startsWith('arte/cap4-turbera/'),k);
  assert.ok(!archivos.has(e.src),k);archivos.add(e.src);
  const ruta=join(dir,e.src),b=readFileSync(ruta),tipo=b.toString('ascii',12,16);
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto},k);
  const alfa=(tipo==='VP8X'&&!!(b[20]&0x10))||(tipo==='VP8L'&&!!(b[24]&0x10));
  assert.equal(alfa,k!=='cieloTurbera'&&k!=='sueloTurbera',k);
  if(typeof apoyo==='number')assert.equal(e.lineaHorizonte,apoyo,k);
  else if(apoyo)assert.deepEqual([...(k==='cieloTurbera'?e.foco:e.ancla)],apoyo,k);
  peso+=b.length;memoria+=ancho*alto*4
 }
 assert.equal(archivos.size,13);
 assert.ok(peso<=500*KB,'La turbera ocupa '+peso+' bytes');
 assert.ok(memoria<=32*MB,'La turbera ocupa '+memoria+' bytes en RGBA')
});
test('Las piezas de La turbera se cargan una vez, sin anticiparlas ni sustituir plantas de otros capítulos',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),pedidos=[],claves=Object.keys(arteTurbera);
 for(const id of run('Object.keys(escenas)')){
  const carga=rec.clavesDe(id,id==='turbera');
  for(const k of claves){
   const compartida=id==='carretera'&&k==='chusqueaTurbera'&&run("escenas.carretera.piezas?.includes('chusqueaTurbera')");
   assert.equal(carga.has(k),!!compartida,id+' '+k)
  }
 }
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const k of claves){
  const [a,b]=await Promise.all([rec.cargar(k),rec.cargar(k)]),e=rec.entrada(k);
  assert.ok(a,k);assert.equal(a,b,k);assert.equal(await rec.cargar(k),a,k);
  assert.equal(pedidos.filter(p=>p===e.src+'?v='+e.version).length,1,k)
 }
 assert.equal(pedidos.length,claves.length)
});
const piezasBarro={
 huellaDanta:[272,272,3],animalDanta:[238,168],
 huellaCoyote:[226,272,4],animalCoyote:[260,228],
 huellaConejo:[136,272,2],animalConejo:[258,228],
 huellaCabro:[224,272,2],animalCabro:[215,228],
 insigniaDetectiveFauna:[256,256]
};
test('Detectives del barro conserva los apoyos, las pistas y los 500 KB de La turbera completa',()=>{
 const {run}=cargar(),r=run('recursos'),archivos=new Set(),agua=r.entrada('charcaTurbera');
 let peso=0,memoria=0;
 for(const k of Object.keys({...arteTurbera,...piezasBarro})){
  const e=r.entrada(k);assert.ok(e,k);assert.ok(!archivos.has(e.src),e.src);
  archivos.add(e.src);
  const ruta=join(dir,e.src);peso+=statSync(ruta).size;memoria+=e.ancho*e.alto*4;
  if(!piezasBarro[k])continue;
  assert.ok(e.src.startsWith('arte/cap4-turbera/'),k);
  const [ancho,alto,n]=piezasBarro[k],b=readFileSync(ruta);
  assert.deepEqual(dimensiones(ruta),{formato:'webp',ancho,alto},k);
  assert.deepEqual([e.ancho,e.alto],[ancho,alto]);
  assert.ok((b.toString('ascii',12,16)==='VP8X'&&(b[20]&16))||(b.toString('ascii',12,16)==='VP8L'&&(b[24]&16)),k);
  assert.deepEqual([...e.ancla],[.5,k.startsWith('animal')?1:.5]);assert.ok(!e.fotogramas);
  assert.equal(e.anticipar,false);assert.deepEqual([...e.capitulos],[]);
  if(n){
   assert.equal(e.pistas.length,n,k);
   for(const [x,y,radio] of e.pistas){
    assert.ok(radio>0&&Math.abs(x)+radio<=ancho/alto/2&&Math.abs(y)+radio<=.5,k)
   }
  }
 }
 assert.equal(archivos.size,22);
 assert.ok(peso<=500*KB,'La turbera y su microjuego ocupan '+peso+' bytes');
 assert.ok(memoria<=32*MB,'La turbera y su microjuego ocupan '+memoria+' bytes RGBA');
 const [cx,cy,a,b]=agua.agua;
 assert.ok(cx-a>0&&cy-b>0&&cx+a<agua.ancho&&cy+b<agua.alto);
 assert.ok(Math.hypot((agua.ancho*agua.ancla[0]-cx)/a,(agua.alto*agua.ancla[1]-cy)/b)<.45);
});
test('El álbum y la ronda pueden compartir la insignia sin anticipar las ilustraciones de Detectives del barro',async()=>{
 const {ctx,run}=cargar(),r=run('recursos'),claves=Object.keys(piezasBarro),pedidos=[];
 for(const id of run('Object.keys(escenas)'))for(const k of claves){
  assert.ok(!r.clavesDe(id).has(k)&&!r.clavesDe(id,true).has(k),id+' '+k)
 }
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 if(r.pedir){
  const insignia='insigniaDetectiveFauna';
  const [todos,[copia]]=await Promise.all([r.pedir(claves),r.pedir([insignia])]);
  assert.ok(todos.every(Boolean));assert.equal(copia,r.imagen(insignia));r.soltar(claves);
  assert.equal(r.imagen(insignia),copia);r.soltar([insignia]);
  for(const k of claves)assert.equal(r.imagen(k),null,k)
 }else for(const k of claves){
  const [a,b]=await Promise.all([r.cargar(k),r.cargar(k)]);assert.ok(a);assert.equal(a,b)
 }
 assert.equal(pedidos.length,claves.length);assert.equal(new Set(pedidos).size,claves.length)
});
test('Los tres robles conservan su apoyo, escala y transparencia sin precarga general',()=>{
 const {run}=cargar();
 const robles=[['robleJoven',198,112,.48],['robleAdulto',325,153,.47],['robleVeterano',670,180,.42]];
 for(const [clave,ancho,altoS,pie] of robles){
  const e=run(`recursos.entrada('${clave}')`);
  assert.ok(e,clave);
  assert.deepEqual([...e.ancla],[pie,1],clave);
  assert.deepEqual([e.ancho,e.alto],[ancho,3*altoS],clave);
  const bytes=readFileSync(join(dir,e.src)),tipo=bytes.toString('ascii',12,16);
  assert.ok((tipo==='VP8X' && bytes[20]&0x10) || (tipo==='VP8L' && bytes[24]&0x10),clave);
  assert.equal(run(`recursos.clavesDe('portada').has('${clave}')`),false,clave);
 }
});
test('Los robles renovados evitan la versión anterior y comparten la carga con el jardín',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),pedidos=[];
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 for(const clave of ['robleJoven','robleAdulto','robleVeterano']){
  const e=rec.entrada(clave);
  assert.ok(e.version>=2,clave);
  const [parque,lamina]=await Promise.all([rec.cargar(clave),rec.cargar(clave)]);
  assert.ok(parque,clave);
  assert.equal(parque,lamina,clave);
  assert.equal(await rec.cargar(clave),parque,clave);
  assert.deepEqual(pedidos.splice(0),[e.src+'?v='+e.version],clave);
 }
});
test('Las epífitas del roble se cargan a pedido y mantienen su apoyo en la corteza',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),roble=rec.entrada('robleVeterano');
 const claves=['helechoEpifito','bromeliaTanque','orquideaEpifita','musgoRama'];
 let cargas=0;
 ctx.Image=class{set src(url){cargas++;this.onload()}};
 assert.deepEqual(Object.keys(roble.epifitas).sort(),[...claves].sort());
 for(const k of claves){
  const e=rec.entrada(k),[x,y,h]=roble.epifitas[k],[ax,ay]=e.ancla;
  assert.ok(h>0&&h<=e.alto,k);
  assert.equal(rec.clavesDe('portada').has(k),false,k);
  assert.ok(!e.fotogramas,k);
  const b=readFileSync(join(dir,e.src)),tipo=b.toString('ascii',12,16);
  assert.ok((tipo==='VP8X' && b[20]&0x10) || (tipo==='VP8L' && b[24]&0x10),k);
  const img=await rec.cargar(k);
  assert.ok(img,k);
  assert.equal(await rec.cargar(k),img,k);
  const w=e.ancho*h/e.alto;
  assert.ok(x-w*ax>=0 && x+w*(1-ax)<=roble.ancho,k);
  assert.ok(y-h*ay>=0 && y+h*(1-ay)<=roble.alto,k);
  const trazos=[],g={drawImage(...args){trazos.push(args)}};
  assert.equal(rec.dibujar(g,k,h,0,true),true);
  assert.equal(rec.dibujar(g,k,h,9,false),true);
  const esperado=[img,0,0,e.ancho,e.alto,-w*ax,-h*ay,w,h];
  assert.deepEqual(trazos,[esperado,esperado],k);
 }
 assert.equal(cargas,claves.length);
});
test('Las cuatro epífitas renovadas evitan las imágenes antiguas de la caché',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),pedidos=[];
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 const nuevas=['bromeliaTanque','orquideaEpifita','musgoRama','helechoEpifito'];
 for(const k of nuevas){
  const e=rec.entrada(k);
  assert.ok(e.version>=2,k);
  await rec.cargar(k);
  assert.equal(pedidos.at(-1),e.src+'?v='+e.version,k);
 }
 // El musgo forma una alfombra baja y la bromelia una roseta más alta.
 const {musgoRama,bromeliaTanque,orquideaEpifita}=rec.entrada('robleVeterano').epifitas;
 assert.ok(musgoRama[2]<bromeliaTanque[2]);
 const cepa=rec.entrada('orquideaEpifita');
 assert.ok(cepa.ancho>cepa.alto && orquideaEpifita[2]<bromeliaTanque[2]);
});
test('Abrir el roble no descarga el detalle de la orquídea hasta pedir la lupa',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),k='detalleOrquideaMosca';
 const e=rec.entrada(k),pedidos=[];
 assert.deepEqual([e.ancho,e.alto,...e.ancla],[168,168,.5,.5]);
 assert.equal(run(`Object.keys(escenas).some(id=>recursos.clavesDe(id).has('${k}'))`),false);
 ctx.Image=class{set src(url){pedidos.push(url);this.onload()}};
 await Promise.all(Object.keys(rec.entrada('robleVeterano').epifitas).map(rec.cargar));
 assert.equal(rec.imagen(k),null);
 const detalle=await rec.cargar(k);
 assert.ok(detalle);
 assert.equal(await rec.cargar(k),detalle);
 assert.equal(pedidos.filter(u=>u.startsWith(e.src+'?')).length,1);
});
test('El aguacatillo conserva la raíz y el apoyo del quetzal al cambiar de escala',async()=>{
 const {ctx,run}=cargar(),rec=run('recursos'),k='aguacatillo',e=rec.entrada(k);
 assert.ok(e);
 assert.equal(rec.clavesDe('portada').has(k),false);
 assert.deepEqual([...e.ancla],[.29,1]);
 assert.deepEqual([...e.apoyoQuetzal],[338,298]);
 const b=readFileSync(join(dir,e.src)),tipo=b.toString('ascii',12,16);
 assert.ok((tipo==='VP8X' && b[20]&0x10) || (tipo==='VP8L' && b[24]&0x10),'Fondo transparente');
 ctx.Image=class{set src(url){this.onload()}};
 await rec.cargar(k);
 const [ax,ay]=e.apoyoQuetzal;
 for(const alto of [80,160,320]){
  let dibujos=0;
  const g={drawImage(img,sx,sy,w,h,x,y,dw,dh){
   dibujos++;
   assert.deepEqual([sx,sy,w,h],[0,0,480,480]);
   assert.deepEqual([dw,dh],[alto,alto]);
   // A 160 S, el agarre queda a 66,27 S a la derecha y 60,67 S sobre las raíces.
   assert.ok(Math.abs(x+ax*dw/w-198.8*alto/480)<1e-6);
   assert.ok(Math.abs(y+ay*dh/h+182*alto/480)<1e-6);
  }};
  assert.equal(rec.dibujar(g,k,alto,0,true),true);
  assert.equal(dibujos,1);
 }
});
test('La danta y las guardaparques no se pueden reemplazar ni desde el registro',()=>{
 const env=cargar();
 env.run(`recursosArte.danta={src:'arte/comun/x.webp',ancho:4,alto:4};recursosArte.gp_2_rubia={src:'arte/comun/x.webp',ancho:4,alto:4}`);
 assert.equal(env.run(`recursos.entrada('danta')`),null);
 assert.equal(env.run(`recursos.entrada('gp_2_rubia')`),null);
 assert.equal(env.run(`recursos.clavesDe('despertar').has('danta')`),false);
 const r=validar(datosDe(env));
 assert.ok(r.errores.some(e=>e.startsWith('danta:')));
 assert.ok(r.errores.some(e=>e.startsWith('gp_2_rubia:')))
});
test('El validador detecta tamaños, hojas, anclas, capas y capítulos incorrectos',()=>{
 // WebP mínimos: solo la cabecera VP8X, suficiente para leer el tamaño.
 const webp=(w,h)=>{const b=Buffer.alloc(30);b.write('RIFF',0);b.writeUInt32LE(22,4);b.write('WEBPVP8X',8);b.writeUInt32LE(10,16);b.writeUIntLE(w-1,24,3);b.writeUIntLE(h-1,27,3);return b};
 const tmp=mkdtempSync(join(tmpdir(),'arte-'));
 for(const f of ['index.html','estilo.css','fredoka-500.woff2','fredoka-600.woff2','bosque.webp','equipo.webp','equipo-campo.webp'])writeFileSync(join(tmp,f),readFileSync(join(dir,f)));
 mkdirSync(join(tmp,'publicado'),{recursive:true});for(const m of readFileSync(join(dir,'index.html'),'utf8').matchAll(/<(?:script (?:defer|type="text\/plain" data-diferido) src|link rel="stylesheet" href)="([^"?]+)/g))writeFileSync(join(tmp,m[1]),readFileSync(join(dir,m[1])));
 mkdirSync(join(tmp,'arte','comun'),{recursive:true});
 writeFileSync(join(tmp,'arte','comun','bien.webp'),webp(300,540));
 writeFileSync(join(tmp,'arte','comun','hoja.webp'),webp(256,255));
 writeFileSync(join(tmp,'arte','comun','enorme.webp'),webp(4096,100));
 const env=cargar();const d=datosDe(env);
 d.recursosArte={
  oak1:{src:'arte/comun/bien.webp',ancho:300,alto:540,ancla:[.5,.98],version:2},
  mal:{src:'arte/comun/bien.webp',ancho:310,alto:540},
  hoja:{src:'arte/comun/hoja.webp',ancho:256,alto:255,fotogramas:{n:4,columnas:2,fps:30,reposo:5}},
  enorme:{src:'arte/comun/enorme.webp',ancho:4096,alto:100},
  ausente:{src:'arte/comun/no.webp',ancho:1,alto:1},
  ancla:{src:'arte/comun/bien.webp',ancho:300,alto:540,ancla:[.5,1.2],capitulos:['otro']},
  Mayus:{src:'arte/Comun/Bien.webp',ancho:1,alto:1}
 };
 d.escenas={...d.escenas,despertar:{...d.escenas.despertar,capas:[...d.escenas.despertar.capas,
  {id:'x',z:150,tipo:'banda',src:'nadie'},{id:'y',z:20,tipo:'mancha',provisional:'inventada'},
  {id:'a',z:201,tipo:'banda',src:'oak1',dinamica:true},{id:'b',z:202,tipo:'banda',src:'oak1',dinamica:true},{id:'c',z:203,tipo:'banda',src:'oak1',dinamica:true}]},fantasma:{horizonte:.3,capas:[]}};
 const {errores}=validar(d,tmp),hay=t=>errores.some(e=>e.includes(t));
 for(const t of ['mal: mide 300 × 540 y declara 310 × 540','hoja: la hoja no se divide','hoja: fps','hoja: reposo','enorme: pasa de 2048',
  'ausente: falta el archivo','ancla: ancla debe','ancla: capitulos','Mayus: src debe','capa x: z debe','capa x: src no está registrado: nadie',
  'capa y: tipo desconocido','capa y: no existe la capa provisional inventada','escena despertar: más de tres capas dinámicas','escena fantasma: no hay capítulo'])
  assert.ok(hay(t),'Falta el aviso «'+t+'» en '+JSON.stringify(errores));
 assert.ok(!errores.some(e=>e.startsWith('oak1:')),'oak1 es válido')
});
test('El presupuesto sigue la sección 9: 800 KB para el parque, 500 KB por capítulo y cada recurso una vez por escena',()=>{
 // WebP de prueba con relleno: el validador cuenta los bytes del archivo y lee el tamaño de la cabecera.
 const webp=(w,h,kb)=>{const b=Buffer.alloc(kb*1024);b.write('RIFF',0);b.writeUInt32LE(kb*1024-8,4);b.write('WEBPVP8X',8);b.writeUInt32LE(10,16);b.writeUIntLE(w-1,24,3);b.writeUIntLE(h-1,27,3);return b};
 const tmp=mkdtempSync(join(tmpdir(),'arte-'));
 for(const f of ['index.html','estilo.css','fredoka-500.woff2','fredoka-600.woff2','bosque.webp','equipo.webp','equipo-campo.webp'])writeFileSync(join(tmp,f),readFileSync(join(dir,f)));
 mkdirSync(join(tmp,'publicado'),{recursive:true});for(const m of readFileSync(join(dir,'index.html'),'utf8').matchAll(/<(?:script (?:defer|type="text\/plain" data-diferido) src|link rel="stylesheet" href)="([^"?]+)/g))writeFileSync(join(tmp,m[1]),readFileSync(join(dir,m[1])));
 mkdirSync(join(tmp,'arte','parque'),{recursive:true});mkdirSync(join(tmp,'arte','cap4-turbera'),{recursive:true});
 for(const [n,kb] of [['a',300],['b',300],['c',150],['d',260],['e',260]])writeFileSync(join(tmp,'arte','parque',n+'.webp'),webp(64,64,kb));
 writeFileSync(join(tmp,'arte','cap4-turbera','t.webp'),webp(64,64,260));
 const env=cargar(),base=datosDe(env),con=registro=>{const d={...base,recursosArte:registro};return validar(d,tmp)};
 const e=(n,capitulos,carpeta='parque')=>({src:`arte/${carpeta}/${n}.webp`,ancho:64,alto:64,capitulos});
 // 750 KB en el parque: «a» la piden dos capítulos que comparten la escena y la escena la pide como pieza.
 // Solo en esta prueba, el registro ficticio sustituye a todos los recursos reales.
 env.run(`for(const esc of Object.values(escenas))esc.capas=esc.capas.map(({src,...c})=>c)`);
 env.run(`escenas.parque.piezas=['a','c']`);
 let r=con({a:e('a',['senderos','parque']),b:e('b',['parque']),c:e('c',[])});
 assert.deepEqual(r.errores,[]);
 assert.equal(r.peso.parque,750*1024);assert.deepEqual([...r.porEscena.parque].sort(),['a','b','c']);
 assert.equal(r.peso.robledal,0,'una pieza del parque no cuenta para otro capítulo');
 // 1010 KB en el parque pasan de 800 KB.
 r=con({a:e('a',['senderos']),b:e('b',['parque']),c:e('c',[]),d:e('d',['senderos'])});
 assert.ok(r.errores.some(t=>t.includes('escena parque pesa 1010 KB y el límite es 800 KB')),r.errores.join('; '));
 // 520 KB en la turbera pasan de 500 KB; los mismos 520 KB entran en el parque.
 r=con({t:e('t',['turbera'],'cap4-turbera'),d:e('d',['turbera'])});
 assert.ok(r.errores.some(t=>t.includes('escena turbera pesa 520 KB y el límite es 500 KB')));
 r=con({d:e('d',['parque']),e:e('e',['senderos'])});
 assert.deepEqual(r.errores,[]);
 // Lo que un microjuego pide bajo demanda cuenta en su escena: 520 KB en el robledal pasan de 500 KB.
 const bajo=env.run('JSON.stringify(escenas.robledal.bajoDemanda)');
 env.run(`escenas.robledal.bajoDemanda=['d','e']`);
 r=con({d:e('d',[]),e:e('e',[])});
 assert.ok(r.errores.some(t=>t.includes('escena robledal pesa 520 KB y el límite es 500 KB')),r.errores.join('; '));
 env.run(`escenas.robledal.bajoDemanda=['d']`);
 r=con({d:e('d',[]),e:e('e',[])});assert.equal(r.peso.robledal,260*1024);assert.deepEqual(r.errores,[]);
 env.run(`escenas.robledal.bajoDemanda=${bajo}`);
 // Una entrada con capitulos:[] que ninguna escena pide no se descarga con ningún capítulo.
 env.run(`escenas.parque.piezas=[]`);
 r=con({b:e('b',[])});assert.equal(r.peso.parque,0)
});
test('Las hojas de fotogramas avanzan, cierran el bucle y se quedan quietas con Reducir el movimiento',()=>{
 const env=cargar(),celda=x=>JSON.parse(env.run('JSON.stringify(recursos.celda('+x+'))'));
 env.run(`globalThis.e={ancho:256,alto:256,fotogramas:{n:4,columnas:2,fps:4,bucle:true,reposo:1}}`);
 assert.deepEqual(celda('e,0,false'),[0,0,128,128]);
 assert.deepEqual(celda('e,.26,false'),[128,0,128,128]);
 assert.deepEqual(celda('e,.76,false'),[128,128,128,128]);
 assert.deepEqual(celda('e,1.01,false'),[0,0,128,128]);
 assert.deepEqual(celda('e,3.3,true'),[128,0,128,128]);
 env.run('e.fotogramas.bucle=false');
 assert.deepEqual(celda('e,9,false'),[128,128,128,128]);
 assert.deepEqual(celda('{ancho:90,alto:40},5,false'),[0,0,90,40])
});

function recorridoDeReferencia(){
 const src=readFileSync(new URL('../docs/identidad-visual/recorrido/enlace.js',import.meta.url),'utf8');
 return vm.runInNewContext(src+'\ncorredorLibre()')
}
test('Vida libre · El recorrido conserva el parque y los guardados en los siete ambientes',()=>{
 const r=recorridoDeReferencia(),antiguo={x:79,y:36,dir:-1},p=r.restaurar(antiguo);
 assert.deepEqual([p.x,p.y,p.dir,p.version],[79,36,-1,2]);
 assert.equal(r.restaurar({x:205}).x,98);
 assert.equal(r.restaurar({version:2,x:251.2}).x,251.2);
 assert.deepEqual(Array.from(r.hitos,o=>o.id),['robledal','senderos','puesto','turbera','paramo','carretera','poblado']);
 for(const o of r.hitos){
  const a=r.restaurar({version:2,x:o.x,y:o.y,dir:-1,t:195.4,reloj:18.75});
  assert.equal(r.ubicar(a.x).id,o.id);
  assert.equal(JSON.stringify(r.restaurar(JSON.parse(JSON.stringify(a)))),JSON.stringify(a));
  assert.ok(Math.abs(a.x-r.dePorcentaje(r.aPorcentaje(a.x)))<1e-8)
 }
 const q=r.restaurar({version:2,x:Infinity,y:NaN,dir:0,t:-1});
 assert.deepEqual([q.x,q.y,q.dir,q.t],[79,36,1,0])
});
test('Vida libre · Las doce transiciones de ida y vuelta conservan reloj, dirección y altura',()=>{
 const r=recorridoDeReferencia(),p=r.restaurar({version:2,x:0,y:48,t:123,reloj:9.75}),vistos=[r.indice(p.x)];
 for(const dx of [.25,-.25])for(let j=0;j<1040;j++){
  const u=p.x,e=r.mover(p,dx,0);
  if(e.cambio)vistos.push(r.indice(p.x));
  assert.equal(p.x,u+dx);assert.equal(p.y,48);assert.equal(p.t,123);assert.equal(p.reloj,9.75);
  assert.equal(p.dir,Math.sign(dx));
  assert.ok(r.plano.limiteNorte>r.plano.asfalto[1]+r.transversal(p.x))
 }
 assert.deepEqual(vistos,[0,1,2,3,4,5,6,5,4,3,2,1,0]);
 for(const x of [100,140,180,220]){
  const m=r.mezclar(x);assert.equal(m.q,.5);
  assert.equal(r.mezclar(x-6).q,0);assert.equal(r.mezclar(x+6).q,1)
 }
});
test('Vida libre · La danta espera a ambos lados del lastre y distingue la charca de baño',()=>{
 const r=recorridoDeReferencia(),p=r.restaurar({x:87,y:36,dir:1});
 for(const d of [1,-1]){
  p.x=d===1?87:93;
  assert.ok(r.mover(p,d*10,0,true).esperar);
  assert.equal(p.x,d===1?87.9:92.5);
  assert.equal(r.mover(p,d*10,0,false).paso[0],d*10)
 }
 assert.equal(r.vehiculo(10),null);assert.ok(r.vehiculo(15));assert.equal(r.vehiculo(27),null);
 for(const [x,y] of r.plano.agua.slice(0,4))assert.equal(r.enAgua(x,y),false);
 p.x=122;p.y=76;assert.ok(r.mover(p,9.6,0).entra);assert.equal(r.mover(p,.5,0).entra,false);
 assert.equal(r.mover(p,6,0).sacudir,true);assert.equal(r.mover(p,1,0).sacudir,false);
 r.mover(p,0,-1000);assert.equal(p.y,10.5);
 assert.equal(r.enBahia(...r.plano.torre),false);
 for(const [x,y] of [[148.3,13.2],[150.6,14],[173.8,13.7]])assert.ok(r.enBahia(x,y))
});
