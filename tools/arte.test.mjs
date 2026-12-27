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
export const LIMITES={inicial:900*KB,capitulo:500*KB,parque:800*KB,total:4.5*MB,memoriaComun:24*MB,memoriaCapitulo:32*MB,lado:2048,dinamicas:3,fps:16};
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
 const guiones=[...readFileSync(join(carpeta,'index.html'),'utf8').matchAll(/<script defer src="([^"?]+)\.js/g)].map(m=>m[1]);
 for(const n of guiones){
  let codigo=readFileSync(join(carpeta,n+'.js'),'utf8');
  if(n==='paneles')codigo=codigo.split('for(const b of document.querySelectorAll')[0];
  vm.runInContext(codigo,ctx,{filename:n+'.js'})
 }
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
 const comun=['bosque.webp','equipo.webp'];
 memoria.comun=0;peso.comun=0;
 for(const f of comun){const d=dimensiones(join(carpeta,f));memoria.comun+=d.ancho*d.alto*4}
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
 let inicial=['index.html','estilo.css','fredoka-500.woff2','fredoka-600.woff2',...comun,...guiones].reduce((a,f)=>a+transferido(join(carpeta,f)),0);
 inicial+=(peso.comun||0)+(peso[rutas[0].escena||rutas[0].id]||0);
 if(inicial>LIMITES.inicial)errores.push(`la carga inicial pesa ${(inicial/KB).toFixed(0)} KB y el límite es 900 KB`);
 for(const id of Object.keys(escenas)){
  if(id==='portada')continue;
  const limite=id==='parque'?LIMITES.parque:LIMITES.capitulo;
  if((peso[id]||0)>limite)errores.push(`el arte de la escena ${id} pesa ${((peso[id]||0)/KB).toFixed(0)} KB y el límite es ${limite/KB} KB`);
  if((memoria[id]||0)>LIMITES.memoriaCapitulo)errores.push(`el arte de la escena ${id} ocupa ${((memoria[id]||0)/MB).toFixed(1)} MB en memoria y el límite es 32 MB`)
 }
 if(memoria.comun>LIMITES.memoriaComun)errores.push(`el arte común ocupa ${(memoria.comun/MB).toFixed(1)} MB en memoria y el límite es 24 MB`);
 const total=recorrer(carpeta,['fotos']).reduce((a,f)=>a+transferido(f),0);
 if(total>LIMITES.total)errores.push(`el juego pesa ${(total/MB).toFixed(2)} MB sin las fotos y el límite es 4,5 MB`);
 return {errores,inicial,total,memoria,peso,porEscena}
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
 for(const f of ['index.html','estilo.css','fredoka-500.woff2','fredoka-600.woff2','bosque.webp','equipo.webp'])writeFileSync(join(tmp,f),readFileSync(join(dir,f)));
 for(const m of readFileSync(join(dir,'index.html'),'utf8').matchAll(/<script defer src="([^"?]+)/g))writeFileSync(join(tmp,m[1]),readFileSync(join(dir,m[1])));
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
 for(const f of ['index.html','estilo.css','fredoka-500.woff2','fredoka-600.woff2','bosque.webp','equipo.webp'])writeFileSync(join(tmp,f),readFileSync(join(dir,f)));
 for(const m of readFileSync(join(dir,'index.html'),'utf8').matchAll(/<script defer src="([^"?]+)/g))writeFileSync(join(tmp,m[1]),readFileSync(join(dir,m[1])));
 mkdirSync(join(tmp,'arte','parque'),{recursive:true});mkdirSync(join(tmp,'arte','cap4-turbera'),{recursive:true});
 for(const [n,kb] of [['a',300],['b',300],['c',150],['d',260],['e',260]])writeFileSync(join(tmp,'arte','parque',n+'.webp'),webp(64,64,kb));
 writeFileSync(join(tmp,'arte','cap4-turbera','t.webp'),webp(64,64,260));
 const env=cargar(),base=datosDe(env),con=registro=>{const d={...base,recursosArte:registro};return validar(d,tmp)};
 const e=(n,capitulos,carpeta='parque')=>({src:`arte/${carpeta}/${n}.webp`,ancho:64,alto:64,capitulos});
 // 750 KB en el parque: «a» la piden dos capítulos que comparten la escena y la escena la pide como pieza.
 // Solo en esta prueba, el registro ficticio sustituye a todos los recursos reales.
 env.run(`for(const id of ['parque','turbera','paramo'])escenas[id].capas=escenas[id].capas.map(({src,...c})=>c)`);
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
