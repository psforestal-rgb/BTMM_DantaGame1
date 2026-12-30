/* El fotógrafo de la naturaleza: microjuego del capítulo 2, Los senderos del parque.
   Al terminar el recorrido, Lentes, la guardaparque de la libreta, propone conseguir tres postales desde el sendero con
   una cámara del juego: se busca al animal, se mueve el encuadre, se ajusta el zoom, se espera la conducta y se pulsa
   Foto. Nadie se mueve hacia el animal: el zoom acerca la imagen y la persona sigue en el sendero. No se piden permisos
   de cámara, micrófono, ubicación ni fotos del dispositivo.
   Las tres tomas, con composiciones distintas, son las del visor de referencia del PR 4
   (docs/identidad-visual/visor-de-campo.js, 6d7f8eb), adaptado aquí al motor sin importarlo desde docs:
   A. el colibrí tomando néctar: alterna hum1 y hum2 del atlas con la punta del pico anclada en la flor mientras la
      visita; las dalias del recorrido no se tocan, la fucsia colgante es de esta vista;
   B. el quetzal de perfil, con el dibujo de explora/quetzal.js: gira la cabeza y mueve las cobertoras, con las dos patas
      en su rama; la toma pide que entren la cabeza, el pico y las puntas de las plumas;
   C. la danta original del atlas bañándose: el agua delante de las patas, ondas y gotas en el chapuzón, sin deformar el
      cuerpo ni moverla para simular que camina. La poza es una lámina de observación, no una ruta.
   Lienzo lógico de 960 × 600, zoom de 1 a 2,5 en pasos de 0,25 y márgenes de seguridad del visor. Las poses vuelven cada
   seis segundos y la ventana favorable va de 2,25 a 5,75 s: siempre habrá otra ocasión. Una sola indicación a la vez
   (usá el zoom, dejá espacio, centrá, esperá). Peques tiene más tolerancia y un toque cerca del animal lo centra. Con
   Reducir el movimiento la pose queda quieta en un momento válido y no hay espera.
   Controles: arrastre (que se deshace si el navegador lo cancela), toque para reencuadrar, más y menos, Centrar (vuelve
   a ver toda la escena), Foto, y en el teclado flechas, +, − y Enter. Mientras la cámara está abierta la palanca del
   mundo queda suelta y quieta.
   Cada postal guarda lo necesario para volver a dibujar el mismo cuadro sin retícula ni controles: versión, especie,
   centro, zoom, instante y si estaba quieta (ver validarPostal en juego.js). No se guarda ninguna imagen. El fondo de
   la vista se compone una vez por especie y se reutiliza para el visor y para la postal. En Aventura las postales van al
   álbum (datos.postales), la insignia Fotógrafo de la naturaleza se otorga una sola vez con las tres y la actividad
   cierra el capítulo; repetir una toma reemplaza la postal de esa especie y no cuenta como otra. En Vida libre la cámara
   se abre desde la pausa del parque, con sus tomas aparte (datos.fotoLibre), sin premios ni cambios en el álbum de
   Aventura, y al cerrar se vuelve al mismo lugar. Desde el álbum se ve cada postal, se repite o se guarda como PNG.
   El fondo usa las capas del parque que ya están cargadas al jugar Los senderos (cieloParque, lejaniaParque,
   cerrosParque, arboledaParque, pastoParque, sotobosqueParque, robleAdulto y robleVeterano); desde el álbum se piden y se
   sueltan al salir. Sin ellas se dibujan respaldos por código. La insignia se pide solo para pintarla. */
const fotografo=(()=>{
 const F=fotografoNaturaleza,OBJ=F.objetivos,IDS=OBJ.map(o=>o.id);
 const LW=960,LH=600,ZMIN=1,ZMAX=2.5,PASO=.25,CICLO=6,VENTANA=[2.25,5.75],VERSION=1;
 const TINTA='#322e3f',ACENTO='#eaa449';
 const FONDO=['cieloParque','lejaniaParque','cerrosParque','arboledaParque','pastoParque','sotobosqueParque','robleAdulto','robleVeterano'];
 const limite=(n,a,b)=>Math.max(a,Math.min(n,b));
 const fase=t=>(t%CICLO+CICLO)%CICLO;
 const momento=t=>fase(t)>=VENTANA[0]&&fase(t)<=VENTANA[1];
 const curva=t=>(1-Math.cos(Math.PI*limite(t,0,1)))/2;
 const objetivo=id=>OBJ.find(o=>o.id===id);

 /* Encuadre: i (0 colibrí, 1 quetzal, 2 danta), centro x, y en el lienzo, zoom z y instante t. El centro no deja ver más
    allá de 18 unidades fuera del lienzo, que el fondo ya cubre. */
 function encuadre(v){
  const i=limite(Number.isInteger(v.i)?v.i:0,0,OBJ.length-1);
  const z=limite(Math.round((Number.isFinite(v.z)?v.z:1)/PASO)*PASO,ZMIN,ZMAX);
  const x=limite(Number.isFinite(v.x)?v.x:LW/2,480/z-18,978-480/z),y=limite(Number.isFinite(v.y)?v.y:LH/2,300/z-18,618-300/z);
  return {i,x,y,z,t:Number.isFinite(v.t)?v.t:0}
 }
 // Una sola indicación a la vez, en este orden: zoom, espacio, centrar y esperar.
 function evaluar(v,peques,quieto){
  const o=OBJ[v.i],dx=Math.abs(o.x-v.x)*v.z,dy=Math.abs(o.y-v.y)*v.z;
  if(v.z<(peques?1.25:o.z))return {guia:F.zoom,clave:'zoom'};
  if(dx+o.w*v.z/2>455||dy+o.h*v.z/2>284)return {guia:o.espacio,clave:'espacio'};
  if(dx>(peques?188:116)||dy>(peques?123:78))return {guia:F.centrar,clave:'centrar'};
  if(!quieto&&!momento(v.t))return {guia:o.espera,clave:'espera',espera:true};
  return {guia:o.listo,clave:'lista',lista:true}
 }

 /* Dibujos de la vista, en el lienzo lógico. */
 function elipse(g,x,y,rx,ry,c,rot=0){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fillStyle=c;g.fill()}
 function trazo(g,d,color,grosor,relleno){
  const p=new Path2D(d);
  if(relleno){g.fillStyle=relleno;g.fill(p)}
  if(color){g.lineWidth=grosor;g.strokeStyle=color;g.stroke(p)}
 }
 function vertical(g,a,b,colores){const f=g.createLinearGradient(0,a,0,b);colores.forEach((c,i)=>f.addColorStop(i/(colores.length-1),c));return f}
 function hoja(g,x,y,r,s,c='#70a843'){
  g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);
  trazo(g,'M0 0 Q-9 -22 22 -36 Q28 -2 0 0Z','#204e35',2.6,c);trazo(g,'M0 0 Q8 -12 17 -27','#e1ed83',1.7);g.restore()
 }
 function helecho(g,x,y,s,r){
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(r);
  trazo(g,'M0 0 Q-7 -95 33 -147','#275739',6);trazo(g,'M0 0 Q-7 -95 33 -147','#bacc56',2.5);
  for(let i=1;i<11;i++){
   const q=i/11,c=i>7?'#a4c650':(i>4?'#6aab50':'#438859');
   for(const signo of [-1,1]){g.save();g.translate(47*q*q-14*q,43*q*q-190*q);g.rotate(.52*q);g.scale(signo,1);hoja(g,0,0,.65-.36*q,1-.62*q,c);g.restore()}
  }
  g.restore()
 }
 // Una capa del parque en el rectángulo dado, o su respaldo dibujado si la imagen no está cargada.
 function capa(g,k,x,y,w,h,respaldo){const im=recursos.imagen(k);if(im){g.drawImage(im,x,y,w,h);return true}respaldo();return false}
 // Recorte del atlas con su esquina superior izquierda en (x, y), a escala s.
 function atlasEn(g,k,x,y,s){const [a,b,w,v]=atlas[k];g.drawImage(bitmap,a,b,w,v,x,y,w*s,v*s)}
 function fondo(g,i){
  const offset=[0,420,210][i],sol=i===0?632:i===1?318:580;
  g.save();g.lineJoin=g.lineCap='round';
  g.fillStyle='#cadaad';g.fillRect(-30,-30,1020,660);
  capa(g,'cieloParque',-80,-240,1120,670,()=>{g.fillStyle=vertical(g,-30,450,['#8dbdcf','#cfe2dc','#f7d8ab']);g.fillRect(-30,-30,1020,480)});
  g.fillStyle=vertical(g,-10,375,['#6fcbe130','#ffecbb33','#fff4c9ac']);g.fillRect(-30,-30,1020,480);
  const luz=g.createRadialGradient(sol,120,36,sol,120,242);
  luz.addColorStop(0,'#fffadaed');luz.addColorStop(.42,'#ffeab16b');luz.addColorStop(1,'#ffdd7300');
  elipse(g,sol,120,242,242,luz);elipse(g,sol,120,36,36,'#fffce8');
  capa(g,'lejaniaParque',-80-offset,117,1540,372,()=>{arte(g,'mountains',480-offset*.3,330,170)});
  g.fillStyle=vertical(g,140,435,['#fff7d700','#ffffe67d','#9dcbb8']);g.fillRect(-30,130,1020,365);
  capa(g,'cerrosParque',-490+offset,234,1536,288,()=>{elipse(g,180-offset*.2,420,420,110,'#7aa88a');elipse(g,760-offset*.2,430,470,120,'#6a9c80')});
  g.fillStyle=vertical(g,225,473,['#ffe8bd00','#ddebcc77','#b6d8bf']);g.fillRect(-30,225,1020,282);
  capa(g,'arboledaParque',-55-offset,284,1520,190,()=>{for(let k=0;k<10;k++)arte(g,'oak1',((k*118-offset)%1100+1100)%1100-60,468-(k%3)*5,96+(k*31)%28)});
  g.fillStyle=vertical(g,344,471,['#fffcd400','#d8edb333','#96ad50']);g.fillRect(-30,344,1020,142);
  capa(g,'pastoParque',-30,441,522,360,()=>{g.fillStyle=vertical(g,441,660,['#a9c66b','#7fae58','#3d7a52']);g.fillRect(-30,441,1020,220)});
  if(recursos.imagen('pastoParque'))g.drawImage(recursos.imagen('pastoParque'),492,441,522,360);
  capa(g,'sotobosqueParque',-40-offset,387,1475,114,()=>{for(let k=0;k<9;k++)helecho(g,((k*130-offset*.6)%1080+1080)%1080-60,500,.7,(k%3-1)*.4)});
  capa(g,'robleAdulto',i===0?650:10,98,294,415,()=>{arte(g,'oak1',(i===0?650:10)+147,513,415)});
  capa(g,'robleVeterano',-599,-185,884,713,()=>{arte(g,'oak2',-599+442,528,713)});
  g.save();g.translate(960,0);g.scale(-1,1);
  capa(g,'robleVeterano',-586,-128,828,668,()=>{arte(g,'oak2',-586+414,540,668)});g.restore();
  g.fillStyle=vertical(g,400,640,['#1a532d00','#163f2b4a','#113633ca']);g.fillRect(-30,400,1020,250);
  for(const [x,s] of [[-10,1],[104,1],[912,-1],[1010,-1]]){
   g.save();g.translate(x,615);g.scale(s,1);helecho(g,0,0,1.25,.4);helecho(g,15,-10,1.46,-.57);helecho(g,20,0,1.07,.94);g.restore()
  }
  if(i===2){
   elipse(g,462,525,348,145,'#5d7136');elipse(g,462,532,337,145,'#c2b976');
   elipse(g,462,541,333,146,vertical(g,390,640,['#5c9d82','#7ac4bb','#377a7f']));
   for(let a=0;a<31;a++){const x=231+(a*211)%447,y=431+(a*77)%198;elipse(g,x,y,8+(a*13)%26,1.5,a%3?'#e5ffe690':'#175d6740')}
   for(const [x,y,w] of [[685,437,38],[731,461,29],[182,474,41],[212,490,18],[827,499,51]]){
    elipse(g,x,y+5,w+4,w*.38,'#315c53');elipse(g,x,y,w,w*.54,'#6c7968');elipse(g,x-3,y-w*.24,w*.79,w*.27,'#a4aa75')
   }
  }
  g.restore()
 }
 function flor(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(.28);
  trazo(g,'M2 -41 Q-13 -35 -9 -17 Q-16 5 -3 9 Q14 8 14 -10 Q10 -31 2 -41Z','#713054',3,'#9b2f72');
  for(let j=-1;j<=1;j++){trazo(g,'M0 -16 Q'+(j*13)+' 12 '+(j*10-5)+' '+(20-4*j*j),'#c42c58',2.8);elipse(g,j*10-5,20-4*j*j,3.2,4,'#ffcb42')}
  trazo(g,'M-2 -62 Q-11 -30 -37 -25 Q-17 -19 -4 -31 Q-12 -9 1 0 Q10 -13 7 -33 Q18 -16 38 -19 Q18 -32 4 -62Z','#9f2943',3,'#ed464e');
  trazo(g,'M-3 -52 Q-8 -35 -25 -29 M1 -40 Q-1 -21 1 -13','#ff9f72',3.8);
  elipse(g,2,-67,7,9,'#487841');g.restore()
 }
 function fucsia(g){
  trazo(g,'M446 122 Q578 43 776 145 Q810 146 996 40','#254e35',13);trazo(g,'M446 119 Q578 40 776 142 Q810 143 996 37','#6c923d',6);
  for(const [x,y,a,s] of [[467,109,-1.6,1.58],[482,98,-.4,1.6],[526,93,.87,1.36],[586,88,-.8,1.74],[630,94,.2,2.02],[693,111,1.52,1.89],[741,134,-1,1.75],[804,134,.47,2],[837,123,-.72,1.8]])hoja(g,x,y,a,s);
  for(const [x,y,s,px,py] of [[405,230,1.02,458,116],[508,207,.76,508,95],[775,264,1.25,804,134],[847,198,.64,854,120]]){
   trazo(g,'M'+px+' '+py+' Q'+(x+26*s)+' '+(py+3)+' '+(x+20*s)+' '+(y-64*s),'#416e35',4);flor(g,x,y,s)
  }
 }
 // Cuánto está el animal en su momento: 0 lejos de él, 1 en pleno (néctar, perfil o chapuzón).
 function toma(t){
  const p=fase(t),cerca=curva((p-.7)/1.55)*(1-curva((p-5.75)/.95));
  return p<.7?1-curva((p+.25)/.95):cerca
 }
 function fauna(g,i,t,quieto){
  const k=quieto?1:toma(t);
  if(i===0){
   fucsia(g);
   const baja=!quieto&&Math.sin(33*t)<-.18,im=baja?'hum2':'hum1';
   // Con el pico en la flor la punta queda anclada: el vaivén solo existe mientras busca.
   const x=397-(1-k)*(85+17*Math.sin(t*2.4)),y=244+(1-k)*(45+15*Math.sin(4*t)+(quieto?0:1.6*Math.sin(7*t)));
   atlasEn(g,im,x-230*.84,y-(baja?60:44)*.84,.84)
  }else if(i===1){
   const q=quieto?5:3.52+k*1.36+.19*Math.sin(t*2.5);
   quetzal.posar(g,640,265,196,q,1000)
  }else{
   const u=quieto?3.1:t;
   elipse(g,375,445,147,16,'#2c66658a');
   // El agua tapa las patas: la danta del atlas, entera y sin deformar, recortada en la línea del agua.
   g.save();g.beginPath();g.rect(164,172,445,266);g.clip();
   atlasEn(g,'danta',224,227+8*k+(quieto?0:2*Math.sin(3*u)),302/416);g.restore();
   for(let j=0;j<3;j++){
    g.beginPath();g.ellipse(380,436+j*3,130+15*j+(quieto?0:6*Math.sin(5*u-j)),6+5*j,0,-.13,Math.PI+.14);
    g.strokeStyle=j%2?'#51a699':'#e2ffea';g.lineWidth=3;g.stroke()
   }
   if(k>.02)for(let j=0;j<19;j++){
    const q=(u*1.25+j*.373)%1,dir=j%4?1:-1;
    const x=(dir>0?476:265)+dir*(15+q*(37+(j*19)%49)),y=438-4*q*(1-q)*(45+(j*47)%67)*k;
    elipse(g,x,y,3+j%3,7+j%4,'#e2fffa',dir*(1-q*2));elipse(g,x+1,y,2.3,4.3,'#8bcfcd')
   }
  }
 }
 // El cuadro del encuadre v en un lienzo de w × h. base es el fondo precompuesto de esa especie, si lo hay.
 function pintar(g,w,h,v,base,quieto=false){
  g.save();g.scale(w/LW,h/LH);g.beginPath();g.rect(0,0,LW,LH);g.clip();
  g.translate(480,300);g.scale(v.z,v.z);g.translate(-v.x,-v.y);
  g.lineJoin='round';g.lineCap='round';
  if(base)g.drawImage(base,-30,-30,1020,660);else fondo(g,v.i);
  fauna(g,v.i,v.t,quieto);
  g.restore()
 }
 function visor(g,w,h,ok){
  g.save();g.scale(w/LW,h/LH);g.lineCap='round';
  g.strokeStyle=ok?'#daf853':'#fffdf0';g.lineWidth=6;g.shadowColor='#002916';g.shadowBlur=5;
  for(const x of [-1,1])for(const y of [-1,1]){
   g.save();g.translate(480,300);g.scale(x,y);
   g.beginPath();g.moveTo(302,243);g.lineTo(386,243);g.lineTo(386,165);g.stroke();
   g.lineWidth=4;g.beginPath();g.moveTo(39,72);g.lineTo(72,72);g.lineTo(72,39);g.stroke();g.restore()
  }
  g.restore()
 }
 // Fondo precompuesto de una especie: 1020 × 660 unidades a la densidad f (de 1 a 1,5), una sola imagen a la vez.
 let base=null,baseDe=-1;
 function prepararBase(i,f){
  if(base&&baseDe===i&&base.width===Math.round(1020*f))return base;
  soltarBase();
  const c=document.createElement('canvas');c.width=Math.round(1020*f);c.height=Math.round(660*f);
  const g=c.getContext('2d');
  if(!g?.setTransform){c.width=c.height=0;return null}
  g.setTransform(f,0,0,f,30*f,30*f);fondo(g,i);
  base=c;baseDe=i;return c
 }
 function soltarBase(){if(base){base.width=base.height=0}base=null;baseDe=-1}

 /* Estado. */
 let modo='',regreso=null,vista=null,actual=-1,v=null,pedidas=[],volverAlbum=null,azar=Math.random;
 let t0=0,instante=null,cuadro=0,teclado=null;
 const enLibre=()=>modo==='libre';
 const nuevo=()=>({fase:'fotos',hechas:[]});
 function micro(){return enLibre()?datos.fotoLibre:modo==='aventura'?estado.micro||null:null}
 // Las postales de cada modo: Vida libre guarda las suyas aparte; Aventura y el álbum, en datos.postales.
 const postales=()=>enLibre()?(datos.fotoLibre.postales??={}):datos.postales;
 const completo=()=>{const m=micro();return !!m&&IDS.every(id=>m.hechas.includes(id))};
 const quieto=()=>!!datos.reducir;
 // El instante de la pose: el reloj de la vista, o el que fija una prueba. Con Reducir el movimiento, una pose fija.
 const ahora=()=>instante??(performance.now()-t0)/1000;
 function pedir(lista){
  lista=[...new Set(lista)];
  const quitar=pedidas.filter(k=>!lista.includes(k)),nuevas=lista.filter(k=>!pedidas.includes(k));
  pedidas=[...lista];
  if(quitar.length)recursos.soltar(quitar);
  return recursos.pedir(nuevas).then(()=>{if(vista){soltarBase();vista.dibujar?.()}})
 }
 function soltarTodo(){if(pedidas.length)recursos.soltar(pedidas);pedidas=[]}
 function parar(){
  if(cuadro&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(cuadro);cuadro=0;
  if(teclado){panel.removeEventListener?.('keydown',teclado);teclado=null}
 }
 function terminar(){parar();soltarBase();soltarTodo();vista=null;actual=-1;v=null}

 function empezar(m='aventura',especie=null,volver=null){
  instante=null;
  if(m==='libre'){
   modo='libre';regreso=regresoLibre();
   if(!datos.fotoLibre||datos.fotoLibre.fase==='hecho')datos.fotoLibre={...nuevo(),postales:datos.fotoLibre?.postales||{}};
  }else if(m==='album'){
   modo='album';volverAlbum=volver
  }else{
   modo='aventura';
   estado.micro??=nuevo();
   if(estado.micro.fase==='hecho'){modo='';completar();return}
  }
  dejarControl();guardar();
  pedir(FONDO);
  if(especie&&IDS.includes(especie))elegir(especie);else api.mostrar();
  if(datos.voz)voz(modo==='aventura'&&!micro().hechas.length?F.invitacion:F.elegir)
 }
 // Abre el visor para una especie, desde el encuadre de toda la escena (en Peques, ya con el zoom mínimo de Peques).
 function elegir(id){
  const i=IDS.indexOf(id);
  if(i<0||!modo)return false;
  actual=i;t0=performance.now();
  v=encuadre({i,x:LW/2,y:LH/2,z:datos.peques?1.25:1,t:0});
  api.mostrar();return true
 }
 const conT=()=>({...v,t:quieto()?0:ahora()});
 function guia(){return v?evaluar(conT(),datos.peques,quieto()):null}
 function mover(dx,dy){if(!v)return null;v=encuadre({...v,x:v.x+dx,y:v.y+dy});vista?.cuadro?.();return v}
 function zoom(d){if(!v)return null;v=encuadre({...v,z:v.z+d*PASO});vista?.cuadro?.();return v}
 function centrar(){if(!v)return null;v=encuadre({...v,x:LW/2,y:LH/2,z:datos.peques?1.25:1});vista?.cuadro?.();return v}
 // Un toque en el visor centra ese punto del cuadro. En Peques, un toque cerca del animal lo centra a él.
 function tocar(px,py,w,h){
  if(!v)return null;
  const x=v.x+(px/w*LW-480)/v.z,y=v.y+(py/h*LH-300)/v.z,o=OBJ[v.i];
  const cerca=datos.peques&&Math.abs(x-o.x)<o.w*.7&&Math.abs(y-o.y)<o.h*.7;
  v=encuadre({...v,x:cerca?o.x:x,y:cerca?o.y:y});vista?.cuadro?.();return v
 }
// Arrastre del encuadre en un visor de w × h píxeles: parte del cuadro que había al apoyar el dedo, así un arrastre que
 // el navegador cancela vuelve exactamente a ese cuadro. Un arrastre menor de 8 píxeles cuenta como toque.
 let arrastre=null;
 function apoyar(){if(!v)return false;arrastre={v0:{...v},mov:false};return true}
 function arrastrar(dx,dy,w,h){
  if(!arrastre)return null;
  if(!arrastre.mov&&Math.hypot(dx,dy)<8)return null;
  arrastre.mov=true;const a=arrastre.v0;
  v=encuadre({...a,x:a.x-dx*LW/w/a.z,y:a.y-dy*LH/h/a.z});vista?.cuadro?.();return v
 }
 function soltarDedo(px,py,w,h){const a=arrastre;arrastre=null;if(a&&!a.mov&&w)return tocar(px,py,w,h);return v}
 function cancelarArrastre(){if(!arrastre)return null;v=encuadre(arrastre.v0);arrastre=null;vista?.cuadro?.();return v}
 // Teclado del visor: flechas mueven el cuadro, + y − cambian el zoom y Enter toma la foto. Devuelve qué hizo.
 function tecla(k){
  if(!v)return '';
  const paso=40/v.z;
  const accion={ArrowLeft:()=>mover(-paso,0),ArrowRight:()=>mover(paso,0),ArrowUp:()=>mover(0,-paso),ArrowDown:()=>mover(0,paso),
   '+':()=>zoom(1),'=':()=>zoom(1),'-':()=>zoom(-1),'−':()=>zoom(-1)}[k];
  if(accion){accion();return 'mover'}
  if(k==='Enter')return 'foto';
  return ''
 }
 function postalDe(e,q){return {v:VERSION,i:e.i,x:Math.round(e.x*100)/100,y:Math.round(e.y*100)/100,z:e.z,t:Math.round((q?0:e.t)*1000)/1000,q:!!q}}
 // Foto: con la toma lista se guarda la postal; si no, devuelve la indicación que falta.
 function foto(){
  if(!v)return {resultado:'',guia:''};
  const e=conT(),r=evaluar(e,datos.peques,quieto());
  if(!r.lista){efecto('pista');if(datos.voz)voz(r.guia);return {resultado:'guia',guia:r.guia,clave:r.clave}}
  const id=IDS[v.i],p=postalDe(e,quieto());
  postales()[id]=p;
  const m=micro();
  if(m&&!m.hechas.includes(id))m.hechas.push(id);
  // La insignia es del capítulo: una sola vez, con las tres especies. En Vida libre y en el álbum no hay premios.
  if(modo==='aventura'&&completo()&&!datos.insignias.includes(F.insignia))datos.insignias.push(F.insignia);
  guardar();efecto('foto');if(datos.voz)voz(r.guia);
  parar();vista=null;api.mostrar('guardada');
  return {resultado:'bien',guia:r.guia,postal:p}
 }
 function lista(){parar();actual=-1;v=null;api.mostrar()}
 function seguir(){
  const m=micro();
  if(modo==='album'){const f=volverAlbum;modo='';volverAlbum=null;terminar();f?.();return true}
  if(enLibre()){if(m&&completo())datos.fotoLibre={...nuevo(),postales:datos.fotoLibre.postales};cerrarLibre();return true}
  if(!m||!completo())return false;
  m.fase='hecho';guardar();terminar();modo='';
  completar();return true
 }
 function cerrarLibre(){const r=regreso;terminar();modo='';regreso=null;volverLibre(r)}
 function salir(){
  if(modo==='album'){seguir();return}
  terminar();modo='';casa()
 }

 /* PNG de una postal, si el navegador lo permite: se dibuja a 960 × 600 con las capas del parque pedidas para la
    ocasión y se sueltan al terminar. Devuelve una promesa con el nombre del archivo o null. */
 async function exportar(id,p){
  const c=document.createElement('canvas');
  if(typeof c.toBlob!=='function'||typeof URL==='undefined'||!URL.createObjectURL)return null;
  await recursos.pedir(FONDO);
  try{
   c.width=LW;c.height=LH;const g=c.getContext('2d');
   pintar(g,LW,LH,encuadre(p),null,p.q);
   const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));
   if(!blob)return null;
   const url=URL.createObjectURL(blob),a=document.createElement('a'),nombre='postal-'+id+'.png';
   a.href=url;a.download=nombre;document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),5000);
   return nombre
  }finally{c.width=c.height=0;recursos.soltar(FONDO)}
 }
 const puedeExportar=()=>{try{return typeof document.createElement('canvas').toBlob==='function'}catch{return false}};

 /* Vistas. */
 const anchoDe=el=>el.clientWidth||Math.min(innerWidth*.9,480)||320;
 const vertical_=()=>!(innerWidth>innerHeight&&innerHeight<560);
 const altoVisor=()=>vertical_()?Math.min(260,Math.max(150,innerHeight*.3)):Math.min(300,Math.max(150,innerHeight*.58));
 const titulo='El fotógrafo de la naturaleza';
 function cerrarVista(){return modo==='album'?seguir:enLibre()?cerrarLibre:null}
 function conversacion(padre,texto){
  const habla=nodo('div','habla','',padre);personaje(F.guarda,habla);
  const globo=nodo('p','globo',texto,habla);globo.setAttribute('aria-live','polite');return globo
 }
 function salida(raiz){
  if(modo==='album')return boton('Volver al álbum',seguir,'texto',raiz,'book');
  const l=enLibre();return boton(l?'Volver a caminar':'Guardar y salir',l?cerrarLibre:salir,'texto',raiz,l?'play':'home')
 }
 function botonSeguir(t,fn,padre){const b=boton(t,fn,'principal',padre,'play');b.disabled=true;setTimeout(()=>{b.disabled=false;b.focus?.()},450);return b}
 function miniatura(c,w,h,id,p){
  const g=lienzoLibreta(c,w,h);
  if(p)pintar(g,w,h,encuadre(p),null,p.q);
  else{pintar(g,w,h,{i:IDS.indexOf(id),x:LW/2,y:LH/2,z:1,t:4},null,true);g.fillStyle='#fffbedb0';g.fillRect(0,0,w,h);
   g.fillStyle=TINTA;g.font='600 15px Fredoka, sans-serif';g.textAlign='center';g.fillText('Falta',w/2,h/2+5)}
 }
 function vistaLista(){
  const m=micro(),ps=postales();
  abrir(titulo,cerrarVista(),'fotografo');
  const raiz=nodo('div','bosque barro vigia fotografo');
  conversacion(raiz,m&&!m.hechas.length&&modo==='aventura'?F.invitacion+' '+F.elegir:F.elegir);
  const lado=nodo('div','lado','',raiz);
  if(m)nodo('p','meta',m.hechas.length+' de '+OBJ.length+' postales',lado).setAttribute('role','status');
  const fila=nodo('div','opciones n3 postales','',lado),dibujos=[];
  for(const o of OBJ){
   const hecha=m?m.hechas.includes(o.id):!!ps[o.id];
   const b=boton('',()=>elegir(o.id),'animal'+(hecha?' hecha':''),fila);
   b.setAttribute('aria-label',o.nombre+'. '+o.postal+(hecha?'. Repetir la toma':'. Tomar la foto'));
   const c=nodo('canvas','','',b);c.setAttribute('aria-hidden','true');dibujos.push([o.id,c,hecha?ps[o.id]:null]);
   nodo('span','',o.nombre+(hecha?' · repetir':''),b)
  }
  if(m&&completo()&&modo==='aventura')botonSeguir('Ver el final',()=>api.mostrar('fin'),lado);
  if(enLibre()&&completo())nodo('p','meta','Ya tenés las tres. Podés repetir cualquiera.',lado);
  salida(raiz);
  vista={dibujar(){const [w,h]=vertical_()?[104,65]:[92,58];for(const [id,c,p] of dibujos)miniatura(c,w,h,id,p)}};
  vista.dibujar()
 }
 function vistaVisor(){
  const o=OBJ[actual];
  abrir(titulo+' · '+o.nombre,cerrarVista(),'fotografo');
  const raiz=nodo('div','bosque barro vigia fotografo visor');
  const globo=conversacion(raiz,o.postal+'. '+F.elegir);
  const lam=nodo('div','lamina camara','',raiz),cv=nodo('canvas','','',lam);
  cv.setAttribute('role','img');cv.setAttribute('tabindex','0');
  cv.setAttribute('aria-label','Visor de la cámara. Flechas para mover el encuadre, más y menos para el zoom, Enter para tomar la foto.');
  const lado=nodo('div','lado','',raiz);
  // Foto va justo bajo el visor: a 320 px se ven juntos sin desplazar el panel.
  const disparador=boton('Foto',()=>{
   const r=foto();
   if(r.resultado==='guia'){indicacion.textContent=r.guia;globo.textContent=r.guia+' Siempre habrá otra ocasión.'}
  },'principal disparo',lado,'bino');
  disparador.setAttribute('aria-label','Tomar la foto');
  const indicacion=nodo('p','pista guia','',lado);indicacion.setAttribute('role','status');
  const zoomTxt=nodo('p','meta','',lado);
  const fila=nodo('div','fila controles','',lado);
  const menos=boton('Alejar',()=>zoom(-1),'',fila);menos.setAttribute('aria-label','Alejar el zoom');
  const mas=boton('Acercar',()=>zoom(1),'',fila);mas.setAttribute('aria-label','Acercar el zoom');
  const cen=boton('Centrar',centrar,'',fila);cen.setAttribute('aria-label','Centrar: volver a ver toda la escena');
  boton('Elegir otro animal',lista,'texto',lado);
  salida(raiz);
  let w=0,h=0,g=null,ultimaClave='',ultimo=0;
  const dibujarCuadro=()=>{
   if(!g||!v)return;
   g.clearRect(0,0,w,h);
   const e=conT(),r=evaluar(e,datos.peques,quieto());
   pintar(g,w,h,e,base,quieto());visor(g,w,h,!!r.lista);
   if(r.clave!==ultimaClave){ultimaClave=r.clave;indicacion.textContent=r.guia}
   zoomTxt.textContent='Zoom '+v.z.toLocaleString('es-CR',{minimumFractionDigits:2})+' ×';
   menos.disabled=v.z<=ZMIN;mas.disabled=v.z>=ZMAX
  };
  const dibujar=()=>{
   h=altoVisor();w=Math.min(anchoDe(lam),h*1.6);h=w/1.6;
   g=lienzoLibreta(cv,w,h);
   prepararBase(actual,limite((devicePixelRatio||1)*w*ZMAX/LW,1,1.5));
   dibujarCuadro()
  };
  // Arrastre: mueve el cuadro con el dedo; si el navegador lo cancela, vuelve al encuadre de antes. Un toque centra.
  let dedo=null;
  cv.addEventListener?.('pointerdown',e=>{if(!e.isPrimary)return;e.preventDefault?.();cv.setPointerCapture?.(e.pointerId);dedo={id:e.pointerId,x:e.clientX,y:e.clientY};apoyar()});
  cv.addEventListener?.('pointermove',e=>{if(dedo&&e.pointerId===dedo.id)arrastrar(e.clientX-dedo.x,e.clientY-dedo.y,w,h)});
  cv.addEventListener?.('pointerup',e=>{
   if(!dedo||e.pointerId!==dedo.id)return;
   dedo=null;const r=cv.getBoundingClientRect?.();soltarDedo(r?e.clientX-r.left:0,r?e.clientY-r.top:0,r?.width||0,r?.height||0)
  });
  cv.addEventListener?.('pointercancel',e=>{if(dedo&&e.pointerId===dedo.id){dedo=null;cancelarArrastre()}});
  // Teclado: flechas, + y − mueven y acercan; Enter toma la foto si el foco no está en un botón.
  teclado=e=>{
   const r=tecla(e.key);
   if(r==='mover'){e.preventDefault?.();return}
   if(r==='foto'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault?.();disparador.click?.()}
  };
  panel.addEventListener?.('keydown',teclado);
  vista={dibujar,cuadro:dibujarCuadro};
  dibujar();
  if(!quieto()&&typeof requestAnimationFrame==='function'){
   const paso=t=>{if(!cuadro)return;if(t-ultimo>32){ultimo=t;dibujarCuadro()}cuadro=requestAnimationFrame(paso)};
   cuadro=requestAnimationFrame(paso)
  }
  cv.focus?.({preventScroll:true})
 }
 function vistaPostal(id,p,despues){
  const o=objetivo(id);
  abrir(o.postal,cerrarVista(),'fotografo');
  const raiz=nodo('div','bosque barro vigia fotografo guardada');
  conversacion(raiz,'¡Foto guardada! '+o.listo);
  const lam=nodo('div','lamina','',raiz),cv=nodo('canvas','','',lam);cv.setAttribute('role','img');cv.setAttribute('aria-label','Postal: '+o.postal);
  const lado=nodo('div','lado','',raiz);
  nodo('p','meta',modo==='libre'?'Esta toma queda en tus fotos de Vida libre.':'La postal quedó en el álbum.',lado);
  if(puedeExportar()){const aviso=nodo('p','meta','',lado);boton('Guardar como PNG',async()=>{const n=await exportar(id,p);aviso.textContent=n?'Se descargó '+n+'.':'Este navegador no permite guardar la imagen.'},'',lado)}
  boton('Repetir la toma',()=>elegir(id),'',lado);
  botonSeguir('Seguir',despues,lado);
  salida(raiz);
  vista={dibujar(){const h=altoVisor(),w=Math.min(anchoDe(lam),h*1.6);const g=lienzoLibreta(cv,w,w/1.6);
   if(baseDe!==p.i)prepararBase(p.i,limite((devicePixelRatio||1)*w/LW,1,1.5));pintar(g,w,w/1.6,encuadre(p),base,p.q)}};
  vista.dibujar()
 }
 function vistaFin(){
  const l=enLibre(),ps=postales();
  abrir(titulo,l?cerrarLibre:null,'fotografo');
  const raiz=nodo('div','bosque barro vigia fotografo fin');
  conversacion(raiz,F.cierre);
  const fin=nodo('div','lado final','',raiz);
  if(datos.insignias.includes(F.insignia)){
   const ins=nodo('div','insignia','',fin),c=nodo('canvas','','',ins);c.setAttribute('aria-hidden','true');pintarInsignia(c,F.insignia,64);
   nodo('p','',(l?'Tu insignia: ':'¡Insignia! ')+insignias[F.insignia],ins)
  }
  const fila=nodo('div','opciones vistas','',fin),dibujos=[];
  for(const o of OBJ){const d=nodo('div','animal visto','',fila),c=nodo('canvas','','',d);c.setAttribute('role','img');c.setAttribute('aria-label','Postal: '+o.postal);dibujos.push([o.id,c]);nodo('span','',o.postal,d)}
  botonSeguir(l?'Volver a caminar':'Seguir',seguir,fin);
  vista={dibujar(){for(const [id,c] of dibujos)miniatura(c,92,58,id,ps[id])}};
  vista.dibujar()
 }
 // Insignia Fotógrafo de la naturaleza: el WebP del PR 4 o una cámara dibujada en un círculo.
 function pintarInsignia(cv,id,D){
  return insigniaLibreta(cv,D,'insigniaFotografoNaturaleza',(g,D)=>{
   g.fillStyle=ACENTO;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.fill();
   g.save();g.beginPath();g.arc(D/2,D/2,D/2-6,0,TAU);g.clip();
   g.fillStyle=vertical(g,0,D,['#8dbdcf','#fde7c3','#8ba35a']);g.fillRect(0,0,D,D);
   g.fillStyle='#f2c14e';g.strokeStyle=TINTA;g.lineWidth=2;
   g.beginPath();g.roundRect?.(D*.24,D*.38,D*.52,D*.34,D*.06);g.fill();g.stroke();
   g.fillStyle='#2b6f8a';g.beginPath();g.arc(D*.5,D*.55,D*.12,0,TAU);g.fill();g.stroke();
   g.fillStyle='#e9f6ff';g.beginPath();g.arc(D*.46,D*.51,D*.035,0,TAU);g.fill();g.restore();
   g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.stroke()
  })
 }
 // Las postales de Aventura en el álbum: cada una se ve, se guarda como PNG o se repite desde aquí.
 function album(padre,retornar){
  const lista=OBJ.filter(o=>datos.postales[o.id]);
  if(!lista.length)return null;
  nodo('h3','titulo-guardas','Mis postales',padre);
  const fila=nodo('div','lista postales','',padre),dibujos=[];
  for(const o of lista){
   const b=boton('',()=>postalAlbum(o.id,retornar),'ficha',fila);b.setAttribute('aria-label','Postal: '+o.postal);
   const c=nodo('canvas','','',b);c.setAttribute('aria-hidden','true');dibujos.push([o.id,c]);nodo('span','',o.postal,b)
  }
  const dibujar=()=>{for(const [id,c] of dibujos)miniatura(c,120,75,id,datos.postales[id])};
  dibujar();
  // Las capas del parque se piden mientras el álbum está abierto y se sueltan al dejarlo.
  recursos.pedir(FONDO).then(()=>{if(dibujos[0]?.[1].isConnected!==false)dibujar()});
  return ()=>recursos.soltar(FONDO)
 }
 function postalAlbum(id,volver){
  const o=objetivo(id),p=datos.postales[id];
  if(!p){volver();return}
  abrir(o.postal,volver,'album');
  const cv=nodo('canvas','postal');cv.setAttribute('role','img');cv.setAttribute('aria-label','Postal: '+o.postal+'. '+o.listo);
  const w=Math.min(560,(panel.clientWidth||W)-40)||300;
  const pintarla=()=>pintar(lienzoLibreta(cv,w,w/1.6),w,w/1.6,encuadre(p),null,p.q);
  pintarla();
  recursos.pedir(FONDO).then(()=>{if(cv.isConnected!==false)pintarla()});
  alDejar('album',()=>recursos.soltar(FONDO));
  if(puedeExportar()){const aviso=parrafo('','meta');boton('Guardar como PNG',async()=>{const n=await exportar(id,p);aviso.textContent=n?'Se descargó '+n+'.':'Este navegador no permite guardar la imagen.'},'principal')}
  boton('Repetir la toma',()=>empezar('album',id,()=>postalAlbum(id,volver)));
  boton('Volver al álbum',volver)
 }
 const api={
  abrir:empezar,elegir,mover,zoom,centrar,tocar,apoyar,arrastrar,soltarDedo,cancelarArrastre,tecla,foto,lista,seguir,salir,cerrarLibre,micro,completo,exportar,album,
  encuadre,evaluar,momento,pintar,fondo,visor,pintarInsignia,
  get modo(){return modo},get v(){return v?{...v}:null},get actual(){return actual},get pedidas(){return [...pedidas]},get guia(){return guia()},
  get base(){return base},
  set instante(t){instante=Number.isFinite(t)?t:null},
  set azar(fn){azar=fn},
  mostrar(cual){
   if(!modo){vista=null;return}
   parar();
   const m=micro();
   if(cual==='guardada'&&actual>=0){
    const id=IDS[actual],p=postales()[id];actual=-1;v=null;
    vistaPostal(id,p,()=>{if(modo==='album')seguir();else if(modo==='aventura'&&completo())api.mostrar('fin');else api.mostrar()});return
   }
   if(cual==='fin'||(m&&modo==='aventura'&&m.fase==='hecho')){vistaFin();return}
   if(actual>=0&&v)vistaVisor();else vistaLista()
  },
  reajustar(){if(modo&&panel.open){soltarBase();vista?.dibujar?.()}}
 };
 return api
})();
