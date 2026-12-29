// Compara píxel por píxel los cuadros de Explora entre una versión base y una candidata.
// El azar, el reloj de simulación y la carga del arte quedan controlados desde la prueba.
// Uso: node tools/visual-explora.mjs <carpeta-base> <carpeta-candidata> [--salida=carpeta] [--tamanos=390x844,844x390]
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {servir,navegador} from './navegador-explora.mjs';

function semilla(){
 let s=424242;Math.random=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 window.__semilla=n=>{s=n};
 window.requestIdleCallback=()=>0;
}

async function recorrer(guardar=[]){
 cuadro=()=>{};
 const out=[];
 const foto=(n,cv=canvas)=>{
  const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let h=2166136261>>>0,h2=0;
  for(let i=0;i<d.length;i++){h=Math.imul(h^d[i],16777619)>>>0;h2=(h2+d[i]*(i%97+1))>>>0}
  out.push([n,cv.width+'x'+cv.height+':'+h+':'+h2,guardar.includes(n)?cv.toDataURL('image/png'):null])
 };
 const espera=ms=>new Promise(r=>setTimeout(r,ms));
 const arte=async()=>{
  for(let i=0;i<2;i++){await Promise.all([...recursos.enUso()].map(k=>recursos.cargar(k)));await new Promise(r=>requestAnimationFrame(r))}
 };
 const fijar=(x,y,t=0)=>{estado.x=x;estado.y=y;estado.dir=1;tiempoLibre=t;centrarCamara();prepararCerro(true);cambioDeLugar();aviso()};
 const pasos=(n,dt=1/30)=>{for(let i=0;i<n;i++)avanzar(dt)};
 datos.sonido=false;datos.voz=false;datos.reducir=false;
 await new Promise(r=>guiasCerro.preparar(r));
 await arte();
 __semilla(1);dantaFace.seed=99;dantaFace.clock=0;tiempo=0;resetDantaExpressions();
 pasos(45);pintar();foto('portada');

 for(const r of [...aventura,rutas[indiceRuta('jardinera')]]){
  __semilla(2);tiempo=1;dantaFace.seed=11;dantaFace.clock=0;
  iniciar(rutas.indexOf(r));await arte();
  pasos(20);pintar();foto('capitulo-'+r.id);
  teclas.add('ArrowRight');pasos(12);teclas.clear();pintar();foto('capitulo-'+r.id+'-marcha');
  pistaT=5;pintar();foto('capitulo-'+r.id+'-pista');pistaT=0;
  casa()
 }

 // Gestos de la danta.
 tiempo=2;dantaFace.seed=21;dantaFace.clock=0;iniciar(indiceRuta('despertar'));await arte();aviso();
 for(const k of ['ears','oreja','trunk','tail','olfatear','guino']){
  resetDantaExpressions();dantaFace.blinkAt=dantaFace.gestureAt=1e9;iniciarGestoDanta(k);dantaFace.gestureAt=1e9;
  for(let i=0;i<3;i++){pasos(6);pintar();foto('gesto-'+k+'-'+i)}
 }
 dantaFace.clock+=5;resetDantaExpressions();sacudirDanta();pasos(9);pintar();foto('sacudida');
 casa();

 // Vida libre.
 __semilla(3);datos.paseo=null;tiempo=3;dantaFace.seed=31;dantaFace.clock=0;dantaFace.ultimoGuino=-99;
 iniciar(indiceRuta('parque'),true);await arte();
 const donde=async(n,x,y,t)=>{fijar(x,y,t);await arte();pintar();foto(n)};

 // Marcha y cámara en el puesto, con visitantes.
 await donde('puesto',76,40,0.5);
 teclas.add('ArrowLeft');
 for(let i=0;i<4;i++){pasos(5);pintar();foto('marcha-'+i)}
 teclas.clear();

 // Colibrí y aterrizaje del quetzal.
 fijar(70,62,0);await arte();
 for(const t of [0.3,1.2,1.5,1.53,2.4,3,4.5,6.8]){tiempoLibre=t;pintar();foto('colibri-'+t)}
 fijar(21,30,0);await arte();
 for(const t of [2.3,3,4.2,4.8,4.95,5.05,5.2,6.2]){tiempoLibre=t;pintar();foto('quetzal-'+t)}

 // Guardaparques en el terreno.
 for(const [n,x,y,i] of [['visera',45,66,0],['lentes',78,28,1],['chaleco',73,48,2],['gorro',242,60,3]]){
  fijar(x,y,0);await arte();
  for(const q of [.5,1.1,1.8,5]){tiempo=1000+(q-i*2.1+10)%10;pintar();foto('guarda-campo-'+n+'-'+q)}
 }

 // Visitantes.
 const v=visitantes.find(v=>v.trazado==='senderos')||visitantes[0];
 fijar(Math.min(250,v.x+3.5),v.y,0);await arte();
 for(let i=0;i<3;i++){pasos(10);pintar();foto('visitantes-'+i)}
 v.estado='foto';v.t=1;pintar();foto('visitante-foto');
 vehiculoCamino={dir:1,y:40,tipo:1};fijar(84,45,0);await arte();pintar();foto('vehiculo');vehiculoCamino=null;

 // Los siete ambientes, también al volver.
 for(const [ida,lista] of [['ida',ambientesCerro],['vuelta',[...ambientesCerro].reverse()]])
  for(const a of lista){fijar(a.x,a.y,0.5);estado.dir=ida==='ida'?1:-1;prepararCerro(true);await arte();pintar();foto(ida+'-'+a.id)}
 // Fronteras del suelo y alturas de la cámara.
 for(const x of [100,112,140,152,180,220,230])for(const y of [15,45,95]){fijar(x,y,0.5);await arte();pintar();foto('suelo-'+x+'-'+y)}

 // Clima y ciclo de día y noche.
 for(const x of [20,79,125,165]){
  fijar(x,45,0);await arte();
  for(const t of [0,6,14,18,22,26,34,40,46,60,70,78]){tiempoLibre=t;pintar();foto('cielo-'+x+'-'+t)}
 }
 diaInicial=1;fijar(130,70,55);await arte();pintar();foto('lluvia-noche');diaInicial=0;

 // Recorrido continuo de la cámara que reutiliza teselas.
 fijar(85,30,0.5);await arte();
 for(let i=0;i<30;i++){
  estado.x+=2;estado.y=30+20*Math.sin(i/5);centrarCamara(1/10);prepararCerro();
  if(i%5===0){await arte();anticipar(1e9);pintar();foto('continuo-'+i)}
  else pintar()
 }
 datos.reducir=true;gestureMode='off';resetDantaExpressions();fijar(60,50,25);await arte();pintar();foto('reducido');
 datos.reducir=false;gestureMode='auto';

 // Album, mapa y personajes.
 pausar();plano(cerrar);foto('mapa',document.querySelector('#contenido canvas.plano'));cerrar();
 const insignias=[];
 for(const a of [concierto,fotografo,bosque,barro,vigilantes,conducir,comunidad]){
  const f=a.pintarInsignia;a.pintarInsignia=function(...x){const r=f.apply(this,x);insignias.push(Promise.resolve(r));return r}
 }
 const tomar=async(n,fn)=>{
  datos.reducir=true;fn();
  await Promise.all(insignias.splice(0));
  await espera(150);await arte();await espera(100);
  [...document.querySelectorAll('#contenido canvas')].forEach((c,i)=>c.width&&foto(n+'-'+i,c));
  cerrar();datos.reducir=false
 };
 abrir('x',cerrar,'detalle');ilustrarGuarda(Object.keys(guardas)[0]);await espera(600);cerrar();
 await tomar('album-laminas',()=>mostrarAlbum(cerrar,'laminas'));
 await tomar('album-retos',()=>mostrarAlbum(cerrar,'guardas'));
 await tomar('album-insignias',()=>mostrarAlbum(cerrar,'premios'));
 // Las mismas insignias con su arte provisional, mientras el WebP no llega.
 {
  const pedir=recursos.pedir;let soltar;const espera2=new Promise(r=>soltar=r);
  recursos.pedir=ks=>pedir(ks).then(r=>espera2.then(()=>r));
  datos.reducir=true;mostrarAlbum(cerrar,'premios');
  [...document.querySelectorAll('#contenido canvas')].forEach((c,i)=>c.width&&foto('album-insignias-provisional-'+i,c));
  recursos.pedir=pedir;soltar();await Promise.all(insignias.splice(0));cerrar();datos.reducir=false;
  const h=new Map(out.map(f=>[f[0],f[1]]));
  for(const [n,v] of h)if(n.startsWith('album-insignias-provisional-')&&h.get(n.replace('provisional-',''))===v)throw Error(n+' igual al arte final')
 }
 for(const id of Object.keys(guardas)){
  await tomar('ficha-original-'+id,()=>laminaGuarda(id,cerrar,false));
  await tomar('reto-'+id,()=>retoGuardas(id,cerrar,cerrar));
 }
 for(const id of Object.values(guardas)){
  const cv=document.createElement('canvas');cv.width=320;cv.height=452;const g=cv.getContext('2d');
  for(const t of [.4,1.2,2.2]){g.clearRect(0,0,320,452);guiasCerro.panel(g,id.clave,t);foto('guarda-nueva-'+id.clave+'-'+t,cv)}
 }
 // Fotogramas de la marcha de la danta.
 for(let s=1;s<=4;s+=3)for(let f=0;f<24;f+=4)foto('patas-'+s+'-'+f,gaitFrameFor(f,s).parche);
 return out
}

async function capturar(b,url,w,h,d=2,guardar=[]){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,isMobile:true,hasTouch:true});
 await c.addInitScript(semilla);
 const p=await c.newPage(),errores=[];p.on('pageerror',e=>errores.push(e.message));
 await p.goto(url+'jugar/');await p.waitForFunction(()=>typeof listo!=='undefined'&&listo);
 const fotos=await p.evaluate(recorrer,guardar);
 await c.close();
 return {fotos,errores}
}

if(process.argv[1]?.endsWith('visual-explora.mjs')){
 const [base,cand]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
 const op=Object.fromEntries(process.argv.filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')));
 const tam=(op.tamanos||'390x844,844x390').split(',').map(t=>t.split('x').map(Number));
 const sb=await servir(base),sc=await servir(cand),b=await navegador();
 let total=0,distintas=0;
 if(op.salida)mkdirSync(op.salida,{recursive:true});
 for(const [w,h,d] of tam){
  const muestras=op.muestras?op.muestras.split(','):[];
  const A=await capturar(b,sb.url,w,h,d||2,muestras),B=await capturar(b,sc.url,w,h,d||2,muestras);
  if(A.errores.length||B.errores.length){console.log('errores',A.errores,B.errores);distintas++}
  if(A.fotos.length!==B.fotos.length){console.log('cantidad distinta',A.fotos.length,B.fotos.length);distintas++}
  const m=new Map(B.fotos.map(f=>[f[0],f])),malas=[];
  for(const [n,f] of A.fotos){
   total++;
   if(m.get(n)?.[1]!==f){distintas++;malas.push(n);console.log('distinta',w+'x'+h,n)}
  }
  if(op.salida){
   const dir=join(op.salida,w+'x'+h);mkdirSync(dir,{recursive:true});
   let a=A.fotos,c=B.fotos;
   if(malas.length){[a,c]=[(await capturar(b,sb.url,w,h,d||2,[...muestras,...malas])).fotos,(await capturar(b,sc.url,w,h,d||2,[...muestras,...malas])).fotos]}
   for(const [l,s] of [[a,'antes'],[c,'despues']])for(const [n,,png] of l)if(png)writeFileSync(join(dir,n+'-'+s+'.png'),Buffer.from(png.split(',')[1],'base64'))
  }
  console.log(w+'x'+h+':',A.fotos.length,'cuadros comparados')
 }
 await b.close();await sb.cerrar();await sc.cerrar();
 console.log(`Total ${total} cuadros, ${distintas} diferencias`);
 process.exitCode=distintas?1:0
}
