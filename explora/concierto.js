/* El concierto del amanecer: microjuego del capítulo 1, El despertar.
   Al volver a la cabaña, Visera levanta los binoculares y propone mirar y escuchar el bosque desde lejos. En la lámina
   están el jilguero sobre su ramita y el quetzal agarrado a una sola rama con las dos patas, con las plumas largas libres.
   1. Práctica: se toca cada ave, en la lámina o en su tarjeta, para ver su nombre, el trazo de su canto y su descripción,
      y escuchar la grabación si los cantos están encendidos. Se puede repetir sin límite.
   2. Dos rondas de reconocimiento, una por especie en orden sorteado: se escucha o se mira el trazo y se elige el ave.
   3. Una secuencia con las dos especies: dos llamadas en Peques y tres en el modo general. Se tocan las aves en el
      mismo orden; con un error la respuesta se borra y se prueba otra vez.
   El orden de las rondas, la secuencia y el lugar de cada tarjeta se sortean una sola vez y se guardan con la ronda:
   escuchar otra vez, girar la pantalla o reanudar no cambian la solución. Un error invita a escuchar o mirar otra vez,
   sin restar puntos ni borrar lo conseguido. Ninguna ave se mueve ni se marca mientras suena un canto.
   Pistas: en Peques el trazo y su descripción siempre se ven. En el modo general, con los cantos encendidos, el trazo
   se esconde hasta que se pide con Ver la pista; con los cantos apagados, o si el audio falla, se ve siempre, así que
   todo se resuelve en silencio con el dibujo y su descripción, que también leen los lectores de pantalla.
   Sonido: los cantos empiezan apagados cada vez que se abre la actividad y solo suenan al tocar Escuchar, un ave o una
   tarjeta. Una sola voz a la vez, sin bucles ni música: cada pedido detiene el anterior, incluidos los silencios entre
   las llamadas de la secuencia. Al pausar, salir, perder la visibilidad o cambiar de vista se cancelan el audio y los
   temporizadores, y una respuesta tardía del navegador se descarta (turno). Si el navegador bloquea el audio, falla la
   decodificación o falta un MP3 (sin red), se avisa una vez y se sigue con las pistas visuales. No se usa el micrófono.
   Los dos MP3 son archivos locales del PR 4 (explora/sonidos/amanecer) que se piden al escuchar por primera vez y se
   sueltan al cerrar. Los créditos completos (conciertoAmanecer.cantos) se muestran desde la actividad y desde Fotos y
   fuentes. Las grabaciones no son del Parque Nacional Los Quetzales.
   En Aventura el avance vive en la partida (estado.micro), la insignia Explorador del bosque se otorga una sola vez al
   acertar la secuencia y la actividad cierra el capítulo (la lámina A distancia y su mensaje siguen en final). En Vida
   libre se abre desde la pausa del parque con su propio avance (datos.cantoLibre), sin premios, y al cerrar se vuelve
   al mismo lugar con los controles sueltos.
   El fondo es un amanecer con bruma dibujado por código, sin las capas del parque; el jilguero (jilgueroAmanecer) se
   pide al abrir y se suelta al cerrar. Sin el WebP se dibuja un jilguero por código. */
const concierto=(()=>{
 const C=conciertoAmanecer,AVES=C.aves.map(a=>a.id);
 const TINTA='#322e3f',ACENTO='#eaa449',PAPEL='#fffbed';
 const ave=id=>C.aves.find(a=>a.id===id);
 let modo='',regreso=null,pedidas=[],vista=null,azar=Math.random;
 // Solo de la sesión: cantos encendidos, pista pedida en la ronda, audio que no funciona y el último aviso.
 let cantos=false,pistaVista=false,sinAudio=false,avisoAudio='',elegida=null;
 const enLibre=()=>modo==='libre';
 const micro=()=>enLibre()?datos.cantoLibre:estado.micro||null;
 const nuevo=()=>({fase:'practica',ronda:0,orden:[],secuencia:[],lados:[],resuelto:false,intentos:0,respuesta:[]});
 const completo=()=>{const m=micro();return !!m&&m.fase!=='practica'&&m.ronda>=3};
 const abierta=m=>!!m&&m.fase==='rondas'&&m.ronda<3&&!m.resuelto;
 // Lo que suena en la ronda: el ave sorteada o la secuencia.
 const objetivo=m=>!m||m.fase!=='rondas'||m.ronda>2?[]:m.ronda<2?[m.orden[m.ronda]]:m.secuencia;
 // En Peques las pistas siempre se ven; en el modo general, con cantos que funcionan, solo al pedirlas.
 const pistasVisibles=()=>datos.peques||!cantos||sinAudio||pistaVista;

 function sortear(m){
  const orden=azar()<.5?[...AVES]:[...AVES].reverse();
  const n=datos.peques?2:3,sec=Array.from({length:n},()=>AVES[Math.floor(azar()*2)%2]);
  // La secuencia siempre tiene a las dos especies.
  if(new Set(sec).size<2){const i=Math.floor(azar()*n)%n;sec[i]=AVES.find(k=>k!==sec[0])}
  const lados=[0,1,2].map(()=>azar()<.5?[...AVES]:[...AVES].reverse());
  Object.assign(m,{fase:'rondas',ronda:0,orden,secuencia:sec,lados,resuelto:false,intentos:0,respuesta:[]})
 }

 /* Audio: una sola voz. turno invalida lo pendiente; espera es el silencio entre llamadas y vigia corta una llamada que
    nunca avisa que terminó. sonando es el lugar de la llamada en curso (o -1), para marcar su casilla en la pauta. */
 const voces=new Map();
 let turno=0,espera=0,vigia=0,suena=null,sonando=-1,marcha=0;
 function detener(){
  turno++;clearTimeout(espera);clearTimeout(vigia);clearTimeout(marcha);espera=vigia=marcha=0;
  if(suena){suena.onended=suena.onerror=null;try{suena.pause();suena.currentTime=0}catch{}}
  suena=null;
  if(sonando!==-1){sonando=-1;vista?.pauta?.()}
 }
 function soltarVoces(){
  detener();
  for(const a of voces.values()){a.onended=a.onerror=null;try{a.removeAttribute?.('src');a.load?.()}catch{}}
  voces.clear()
 }
 function vozDe(id){
  if(typeof Audio!=='function')return null;
  let a=voces.get(id);
  if(!a){a=new Audio();a.preload='auto';a.src=C.cantos[id].src+'?v=1';voces.set(id,a)}
  return a
 }
 function fallar(){
  detener();
  if(sinAudio)return;
  sinAudio=true;avisoAudio='No se pudo reproducir el canto. Seguí con las pistas: el trazo y su descripción.';
  // La vista se arma otra vez para mostrar los trazos que estaban escondidos.
  if(modo&&panel.open)api.mostrar()
 }
 // Reproduce la lista de cantos uno tras otro, con un silencio corto entre llamadas. Devuelve si empezó a sonar.
 function sonar(lista){
  detener();
  if(!cantos||sinAudio||!lista.length)return false;
  const mio=turno;let i=0;
  const paso=()=>{
   if(mio!==turno)return;
   if(i>=lista.length){suena=null;sonando=-1;vista?.pauta?.();return}
   const a=vozDe(lista[i]);
   if(!a){fallar();return}
   sonando=i++;suena=a;vista?.pauta?.();
   const listo=()=>{
    if(mio!==turno)return;
    clearTimeout(vigia);a.onended=a.onerror=null;suena=null;sonando=-1;vista?.pauta?.();
    espera=setTimeout(paso,650)
   };
   a.onended=listo;a.onerror=()=>{if(mio===turno)fallar()};
   // Sin el evento de fin, el audio podría seguir activo o empezar tarde.
   // Detenerlo y mostrar las pistas, sin arrancar otra voz sobre la anterior.
   vigia=setTimeout(()=>{if(mio===turno&&suena===a)fallar()},9000);
   try{a.currentTime=0}catch{}
   let p;
   try{p=a.play()}catch{fallar();return}
   if(p&&typeof p.catch==='function')p.catch(()=>{if(mio===turno)fallar()})
  };
  paso();return true
 }
 // Sin sonido: la misma marcha por las casillas de la pauta, solo con la vista.
 function marchar(n){
  detener();
  const mio=turno;let i=0;
  const paso=()=>{
   if(mio!==turno)return;
   if(i>=n){sonando=-1;vista?.pauta?.();return}
   sonando=i++;vista?.pauta?.();marcha=setTimeout(paso,datos.reducir?900:1300)
  };
  paso()
 }
 function escuchar(){
  const m=micro(),lista=objetivo(m);
  if(!lista.length)return false;
  if(sonar(lista))return true;
  marchar(lista.length);return false
 }
 function alternarCantos(){
  cantos=!cantos;detener();
  if(cantos&&sinAudio){avisoAudio='El audio no está disponible. Seguí con las pistas visuales.'}
  if(modo&&panel.open)api.mostrar();
  return cantos
 }

 function pedir(lista){
  lista=[...new Set(lista)];
  const quitar=pedidas.filter(k=>!lista.includes(k)),nuevas=lista.filter(k=>!pedidas.includes(k));
  pedidas=[...lista];
  if(quitar.length)recursos.soltar(quitar);
  return recursos.pedir(nuevas).then(()=>{vista?.dibujar?.()})
 }
 function soltarTodo(){if(pedidas.length)recursos.soltar(pedidas);pedidas=[]}
 function terminarVista(){parar();detener();vista=null}

 function empezar(m='aventura'){
  cantos=false;pistaVista=false;avisoAudio=sinAudio?'El audio no está disponible. Seguí con las pistas visuales.':'';elegida=null;
  if(m==='libre'){
   modo='libre';regreso=regresoLibre();
   if(!datos.cantoLibre||datos.cantoLibre.fase==='hecho')datos.cantoLibre=nuevo();
  }else{
   modo='aventura';
   estado.micro??=nuevo();
   if(estado.micro.fase==='hecho'){modo='';completar();return}
  }
  dejarControl();guardar();
  pedir(['jilgueroAmanecer']);
  api.mostrar();
  if(datos.voz)voz(texto(micro()))
 }
 function texto(m){
  if(!m||m.fase==='practica')return C.invitacion;
  if(m.ronda>2)return C.cierre;
  return m.ronda<2?C.reconocer:C.secuencia
 }
 // Desde la práctica: se sortean las rondas, una sola vez.
 function comenzar(){
  const m=micro();
  if(!m||m.fase!=='practica')return false;
  detener();sortear(m);pistaVista=false;guardar();api.mostrar();
  if(datos.voz)voz(C.reconocer);
  return true
 }
 // Práctica: muestra el ave y su canto. Con los cantos encendidos suena una vez; si no, se marca su trazo.
 function practicar(id){
  const m=micro();
  if(!m||m.fase!=='practica'||!AVES.includes(id))return false;
  elegida=id;vista?.ficha?.(id);
  if(!sonar([id]))marchar(1);
  if(datos.voz)voz(ave(id).nombre+'. '+ave(id).pista);
  return true
 }
 function elegir(id){
  const m=micro();
  if(!abierta(m)||!AVES.includes(id))return '';
  if(m.ronda<2){
   detener();
   if(id===m.orden[m.ronda]){m.resuelto=true;guardar();efecto('acierto');if(datos.voz)voz(ave(id).dato);return 'bien'}
   m.intentos=Math.min(99,(m.intentos|0)+1);guardar();efecto('pista');if(datos.voz)voz(C.reintento);return 'pista'
  }
  const n=m.secuencia.length;
  m.respuesta=[...m.respuesta,id].slice(0,n);
  if(m.respuesta.length<n){guardar();return 'sigue'}
  detener();
  if(m.respuesta.every((k,i)=>k===m.secuencia[i])){
   m.resuelto=true;
   // La insignia es del capítulo: una sola vez. En Vida libre no hay premios.
   if(!enLibre()&&!datos.insignias.includes(C.insignia))datos.insignias.push(C.insignia);
   guardar();efecto('ave');if(datos.voz)voz('¡Ese es el orden!');return 'bien'
  }
  m.intentos=Math.min(99,(m.intentos|0)+1);m.respuesta=[];guardar();efecto('pista');
  if(datos.voz)voz(C.reintento);return 'pista'
 }
 function borrar(){const m=micro();if(!abierta(m)||m.ronda!==2)return false;m.respuesta=[];guardar();return true}
 function verPista(){pistaVista=true;if(modo&&panel.open)api.mostrar();return pistasVisibles()}
 function siguiente(){
  const m=micro();
  if(!m||m.fase!=='rondas'||m.ronda>2||!m.resuelto)return false;
  detener();
  m.ronda++;m.resuelto=false;m.intentos=0;m.respuesta=[];pistaVista=false;
  guardar();api.mostrar();
  if(datos.voz)voz(texto(m));
  return true
 }
 function seguir(){
  const m=micro();
  if(enLibre()){if(m&&completo())datos.cantoLibre=nuevo();cerrarLibre();return true}
  if(!m||!completo())return false;
  m.fase='hecho';guardar();terminarVista();soltarVoces();soltarTodo();modo='';
  completar();return true
 }
 function cerrarLibre(){
  const r=regreso;terminarVista();soltarVoces();soltarTodo();modo='';regreso=null;
  volverLibre(r)
 }
 function salir(){terminarVista();soltarVoces();soltarTodo();modo='';casa()}

 /* Dibujos. La lámina usa un lienzo lógico de 960 × 600, como el visor de referencia del PR 4. */
 const LW=960,LH=600;
 const QUETZAL={x:684,y:290,h:264},JILGUERO={x:254,y:283,h:215};
 // Zonas de cada ave en la lámina, para tocarla en la práctica y para el anillo después de acertar.
 const zonas={jilguero:[150,120,372,350],quetzal:[580,140,820,420]};
 function trazo(g,d,color,grosor,relleno){
  const p=new Path2D(d);
  if(relleno){g.fillStyle=relleno;g.fill(p)}
  if(color){g.lineWidth=grosor;g.strokeStyle=color;g.stroke(p)}
 }
 function elipse(g,x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill()}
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
 // Amanecer con bruma, sin las capas del parque: el cielo, el sol, la cordillera del atlas, la neblina y el bosque.
 function fondo(g){
  g.save();g.lineJoin=g.lineCap='round';
  g.fillStyle=vertical(g,0,420,['#7f9fc0','#d8a9a0','#f8c08a','#ffe7ad']);g.fillRect(0,0,LW,LH);
  const luz=g.createRadialGradient(473,150,36,473,150,250);
  luz.addColorStop(0,'#fffadaed');luz.addColorStop(.42,'#ffeab16b');luz.addColorStop(1,'#ffdd7300');
  elipse(g,473,150,250,250,luz);elipse(g,473,150,46,46,'#fffce8');
  g.globalAlpha=.72;arte(g,'cloud1',250,150,70);arte(g,'cloud2',760,118,60);g.globalAlpha=1;
  arte(g,'mountains',480,330,150);
  g.fillStyle=vertical(g,190,360,['#fff7d700','#ffe5b7b0','#a9cdb9']);g.fillRect(0,190,LW,180);
  elipse(g,200,420,420,90,'#7aa88a');elipse(g,760,430,460,96,'#6a9c80');
  g.globalAlpha=.85;arte(g,'fog1',300,372,46);arte(g,'fog2',700,384,46);g.globalAlpha=1;
  for(let i=0;i<9;i++)arte(g,'oak1',60+i*112+(i%2)*30,452-(i%3)*6,92+(i*37)%30);
  g.fillStyle=vertical(g,380,470,['#ffe8bd00','#ddebcc88','#b6d8bf']);g.fillRect(0,380,LW,90);
  g.fillStyle=vertical(g,450,LH,['#a9c66b','#7fae58','#2f6f4d']);g.fillRect(0,450,LW,LH-450);
  // El roble de la izquierda, recortado por el borde, sostiene la rama del jilguero.
  arte(g,'oak2',-30,640,700);
  g.fillStyle=vertical(g,470,LH,['#1a532d00','#163f2b4a','#113633b0']);g.fillRect(0,470,LW,LH-470);
  for(const [x,s] of [[-10,1],[104,1],[912,-1],[1010,-1]]){
   g.save();g.translate(x,615);g.scale(s,1);helecho(g,0,0,1.25,.4);helecho(g,15,-10,1.46,-.57);helecho(g,20,0,1.07,.94);g.restore()
  }
  // Rama del jilguero: una sola, desde el tronco hasta la ramita del dibujo.
  trazo(g,'M-30 308 Q99 287 181 285 Q220 286 243 285','#493827',19);
  trazo(g,'M-30 305 Q99 284 181 282 Q220 283 243 282','#a57746',10);
  hoja(g,99,285,-1.38,1.25);hoja(g,111,284,.03,.86);
  g.restore()
 }
 // Jilguero por código: gris pizarra, máscara oscura, pico y patas anaranjados, en su ramita. Apoyo en (x, y).
 function jilgueroDibujado(g,x,y,h){
  const s=h/215;
  g.save();g.translate(x,y);g.scale(s,s);g.lineJoin=g.lineCap='round';
  trazo(g,'M-96 6 Q-30 -2 40 4 Q70 6 96 0',TINTA,13);trazo(g,'M-96 4 Q-30 -4 40 2 Q70 4 96 -2','#9b6b42',7);
  trazo(g,'M-6 -6 L-10 4 M10 -6 L12 4',TINTA,6);trazo(g,'M-6 -6 L-10 4 M10 -6 L12 4','#f08a3c',3);
  trazo(g,'M-70 -60 Q-104 -50 -112 -30 Q-86 -38 -64 -42Z',TINTA,3.4,'#5d6577');
  trazo(g,'M-62 -88 Q-60 -18 4 -10 Q44 -14 48 -58 Q46 -108 -6 -112 Q-50 -112 -62 -88Z',TINTA,3.6,'#8f98a8');
  trazo(g,'M-40 -70 Q-34 -26 10 -22 Q36 -26 40 -50 Q12 -40 -40 -70Z',null,0,'#b7bfca');
  trazo(g,'M-58 -80 Q-34 -96 -6 -70 Q-30 -48 -60 -56Z',TINTA,3,'#6e7787');
  trazo(g,'M6 -112 Q50 -122 64 -92 Q70 -70 46 -62 Q18 -64 6 -84Z',TINTA,3.4,'#8f98a8');
  trazo(g,'M26 -100 Q48 -108 60 -92 Q56 -78 40 -78 Q28 -84 26 -100Z',null,0,'#2b2a33');
  trazo(g,'M62 -90 L84 -86 L62 -80Z',TINTA,2.6,'#f08a3c');
  elipse(g,44,-92,4.5,5,PAPEL);elipse(g,45,-91,2.2,2.4,TINTA);
  g.restore()
 }
 function jilguero(g,x,y,h){
  g.save();g.translate(x,y);
  const listo=recursos.dibujar(g,'jilgueroAmanecer',h,0,true);
  g.restore();
  if(!listo)jilgueroDibujado(g,x,y,h)
 }
 // Las dos aves en la lámina. t es el gesto del quetzal; con Reducir el movimiento siempre la misma pose apoyada.
 function aves(g,t){
  jilguero(g,JILGUERO.x,JILGUERO.y,JILGUERO.h);
  quetzal.posar(g,QUETZAL.x,QUETZAL.y,QUETZAL.h,datos.reducir||t==null?4.8:t,1000)
 }
 function anilloAve(g,id){
  const [x0,y0,x1,y1]=zonas[id];anilloLibreta(g,(x0+x1)/2,(y0+y1)/2,(x1-x0)/2+8,(y1-y0)/2+6)
 }
 /* Trazo del canto en la caja (x, y, w, h). Son pistas de estas dos grabaciones, no de todas sus voces:
    jilguero, tres silbidos cortos a distinta altura y uno largo al final; quetzal, dos silbidos que bajan, con una pausa. */
 const formas={
  jilguero:[[[0,.5],[.06,.42],[.13,.46]],[[.2,.18],[.26,.12],[.33,.16]],[[.4,.66],[.46,.6],[.53,.64]],[[.6,.44],[.8,.36],[1,.5]]],
  quetzal:[[[0,.18],[.12,.3],[.36,.82]],[[.62,.18],[.74,.3],[.98,.82]]]
 };
 function canto(g,id,x,y,w,h,color=TINTA,grosor=4){
  g.save();g.lineCap='round';g.strokeStyle=color;g.lineWidth=grosor;
  for(const [a,b,c] of formas[id]){
   g.beginPath();g.moveTo(x+a[0]*w,y+a[1]*h);g.quadraticCurveTo(x+b[0]*w,y+b[1]*h,x+c[0]*w,y+c[1]*h);g.stroke()
  }
  g.restore()
 }
 // Retrato del ave para las tarjetas, sin el trazo del canto.
 function retrato(g,w,h,id){
  g.fillStyle=vertical(g,0,h,['#f8d9a8','#fde7c3','#cfe0b0']);g.fillRect(0,0,w,h);
  if(id==='jilguero')jilguero(g,w*.5,h*.86,h*.9);
  else quetzal.posar(g,w*.5,h*.62,h*.64,4.8,0,{sinRama:true});
  if(id==='quetzal'){g.strokeStyle='#574039';g.lineWidth=Math.max(3,h*.06);g.beginPath();g.moveTo(w*.2,h*.63);g.lineTo(w*.8,h*.63);g.stroke()}
 }
 // Pauta: una casilla por llamada, con su trazo o un signo de pregunta, la llamada en curso marcada en ámbar y, en la
 // secuencia, el retrato pequeño del ave que ya se eligió para cada casilla.
 function pintarPauta(g,w,h,m){
  const lista=objetivo(m),n=lista.length,visible=pistasVisibles(),hueco=10,cw=(w-hueco*(n+1))/n;
  g.fillStyle='#fde7c3';g.fillRect(0,0,w,h);
  lista.forEach((id,i)=>{
   const x=hueco+i*(cw+hueco),y=6,ch=h-12;
   g.fillStyle=i===sonando?'#ffe1a0':PAPEL;g.strokeStyle=i===sonando?ACENTO:TINTA;g.lineWidth=i===sonando?4:2;
   g.beginPath();g.roundRect?.(x,y,cw,ch,12);g.fill();g.stroke();
   if(n>1){g.fillStyle=TINTA;g.font='600 13px Fredoka, sans-serif';g.textAlign='left';g.fillText(String(i+1),x+8,y+18)}
   const caja=m.ronda===2?[x+cw*.2,y+ch*.24,cw*.66,ch*.32]:[x+cw*.18,y+ch*.2,cw*.64,ch*.6];
   if(visible)canto(g,id,...caja,'#1f5e4f',Math.max(3,Math.min(6,ch*.06)));
   else{g.setLineDash([6,8]);g.strokeStyle='#9a8f84';g.lineWidth=3;g.beginPath();g.moveTo(caja[0],caja[1]+caja[3]/2);g.lineTo(caja[0]+caja[2],caja[1]+caja[3]/2);g.stroke();g.setLineDash([]);
    g.fillStyle='#7a6f66';g.font='600 22px Fredoka, sans-serif';g.textAlign='center';g.fillText('?',caja[0]+caja[2]/2,caja[1]+caja[3]/2+8)}
   if(m.ronda===2&&m.respuesta[i]){
    g.save();g.translate(x+cw*.3,y+ch*.62);retrato(g,cw*.4,ch*.34,m.respuesta[i]);g.restore()
   }
  })
 }
 function descripcionPauta(m){
  const lista=objetivo(m);
  if(!pistasVisibles())return 'Pista escondida. Escuchá el canto o tocá Ver la pista.';
  return lista.map((id,i)=>(lista.length>1?'Llamada '+(i+1)+': ':'')+ave(id).pista).join(' ')
 }

 /* Vistas en el panel de la libreta. */
 const anchoDe=el=>el.clientWidth||Math.min(innerWidth*.9,480)||320;
 const vertical_=()=>!(innerWidth>innerHeight&&innerHeight<560);
 const altoLamina=()=>vertical_()?Math.min(230,Math.max(140,innerHeight*.25)):Math.min(280,Math.max(140,innerHeight*.5));
 let base=null,cuadro=0,ultimo=0;
 function parar(){if(cuadro&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(cuadro);cuadro=0;if(base){base.width=base.height=0;base=null}}
 function conversacion(padre,textoGlobo){
  const habla=nodo('div','habla','',padre);personaje(C.guarda,habla);
  const globo=nodo('p','globo',textoGlobo,habla);globo.setAttribute('aria-live','polite');return globo
 }
 function salida(raiz){const l=enLibre();return boton(l?'Volver a caminar':'Guardar y salir',l?cerrarLibre:salir,'texto',raiz,l?'play':'home')}
 function botonSeguir(t,fn,padre){const b=boton(t,fn,'principal',padre,'play');b.disabled=true;setTimeout(()=>{b.disabled=false;b.focus?.()},450);return b}
 function botonCantos(padre){
  const b=boton(cantos?'Cantos encendidos':'Cantos apagados',()=>alternarCantos(),'opcion cantos',padre,cantos?'sound':'silent');
  b.setAttribute('aria-pressed',String(cantos));return b
 }
 // La lámina: fondo compuesto una vez a su tamaño y, encima, las aves. El quetzal gira la cabeza y parpadea (salvo con
 // Reducir el movimiento) y queda quieto mientras suena un canto, para no señalar ninguna respuesta.
 function lamina(padre,etiqueta,marcar){
  const lam=nodo('div','lamina','',padre),cv=nodo('canvas','','',lam);
  cv.setAttribute('role','img');cv.setAttribute('aria-label',etiqueta);
  let w=0,h=0,g=null;
  const dibujarAves=t=>{
   if(!g)return;
   g.save();g.clearRect(0,0,w,h);if(base)g.drawImage(base,0,0,w,h);
   g.scale(w/LW,h/LH);aves(g,t);if(marcar)anilloAve(g,marcar);g.restore()
  };
  const dibujar=()=>{
   h=altoLamina();w=Math.min(anchoDe(lam),h*1.6);h=w/1.6;
   g=lienzoLibreta(cv,w,h);
   if(base){base.width=base.height=0}
   base=document.createElement('canvas');const r=Math.min(devicePixelRatio||1,2);
   base.width=Math.max(1,Math.round(w*r));base.height=Math.max(1,Math.round(h*r));
   const bg=base.getContext('2d');
   if(bg?.setTransform){bg.setTransform(base.width/LW,0,0,base.height/LH,0,0);fondo(bg)}else base=null;
   dibujarAves(performance.now()/1000)
  };
  const animar=()=>{
   if(datos.reducir||typeof requestAnimationFrame!=='function')return;
   const paso=ahora=>{
    if(!cuadro)return;
    // Unas 20 imágenes por segundo bastan para el giro de la cabeza; mientras suena un canto, quieto.
    if(sonando===-1&&ahora-ultimo>48){ultimo=ahora;dibujarAves(ahora/1000)}
    cuadro=requestAnimationFrame(paso)
   };
   cuadro=requestAnimationFrame(paso)
  };
  return {cv,dibujar,animar}
 }
 function tarjetas(padre,orden,alTocar,clase=''){
  const fila=nodo('div','opciones n2'+(clase?' '+clase:''),'',padre),dibujos={};
  for(const id of orden){
   const b=boton('',()=>alTocar(id,b),'animal',fila);b.dataset.ave=id;b.setAttribute('aria-label',ave(id).nombre);
   const c=nodo('canvas','','',b);c.setAttribute('aria-hidden','true');dibujos[id]=c;nodo('span','',ave(id).nombre,b)
  }
  return ()=>{for(const id of orden){const [cw,ch]=vertical_()?[104,78]:[92,66];retrato(lienzoLibreta(dibujos[id],cw,ch),cw,ch,id)}}
 }
 function campo(padre){nodo('p','leccion adulto',C.campo,padre)}
 function vistaPractica(){
  const m=micro();
  abrir('El concierto del amanecer',enLibre()?cerrarLibre:null,'concierto');
  const raiz=nodo('div','bosque barro vigia concierto');
  conversacion(raiz,C.invitacion);
  const lam=lamina(raiz,'El jilguero sobre su ramita y el quetzal en su rama, al amanecer.');
  const lado=nodo('div','lado','',raiz);
  botonCantos(lado);
  if(avisoAudio){const a=nodo('p','pista',avisoAudio,lado);a.setAttribute('role','status')}
  const dibujarTarjetas=tarjetas(lado,AVES,id=>practicar(id));
  const ficha=nodo('div','ficha-canto','',lado);ficha.setAttribute('aria-live','polite');
  const mostrarFicha=id=>{
   ficha.replaceChildren();
   if(!id){nodo('p','meta','Tocá un ave para conocer su canto.',ficha);return}
   const a=ave(id);nodo('p','nombre',a.nombre+' · '+a.especie,ficha);
   const c=nodo('canvas','','',ficha);c.setAttribute('role','img');c.setAttribute('aria-label','Trazo del canto: '+a.pista);
   canto(lienzoLibreta(c,150,46),id,8,6,134,34,'#1f5e4f',4);
   nodo('p','',a.pista,ficha)
  };
  mostrarFicha(elegida);
  lam.cv.addEventListener?.('click',e=>{
   const r=lam.cv.getBoundingClientRect?.();if(!r||!r.width)return;
   const x=(e.clientX-r.left)/r.width*LW,y=(e.clientY-r.top)/r.height*LH;
   for(const id of AVES){const [x0,y0,x1,y1]=zonas[id];if(x>=x0&&x<=x1&&y>=y0&&y<=y1){practicar(id);return}}
  });
  nodo('p','meta',C.empezar,lado);
  boton('Empezar',comenzar,'principal',lado,'play');
  campo(lado);
  boton('Créditos de los cantos',()=>vistaCreditos(),'texto',lado,'info');
  salida(raiz);
  vista={dibujar(){lam.dibujar();dibujarTarjetas()},ficha:mostrarFicha,pauta(){}};
  vista.dibujar();lam.animar()
 }
 function vistaRonda(){
  const m=micro(),final=m.ronda===2;
  abrir('El concierto del amanecer',enLibre()?cerrarLibre:null,'concierto');
  const raiz=nodo('div','bosque barro vigia concierto');
  const globo=conversacion(raiz,final?C.secuencia:C.reconocer);
  const lam=lamina(raiz,'El jilguero y el quetzal escuchan desde sus ramas.');
  const lado=nodo('div','lado','',raiz);
  nodo('p','meta','Ronda '+(m.ronda+1)+' de 3',lado).setAttribute('role','status');
  const pautaEl=nodo('div','pauta','',lado),pc=nodo('canvas','','',pautaEl);pc.setAttribute('role','img');
  const desc=nodo('p','descripcion','',lado);
  const fila=nodo('div','fila controles','',lado);
  boton(cantos&&!sinAudio?'Escuchar':'Mirar el canto',()=>escuchar(),'',fila,cantos&&!sinAudio?'sound':'bino');
  if(!pistasVisibles())boton('Ver la pista',verPista,'',fila,'info');
  botonCantos(lado);
  if(avisoAudio){const a=nodo('p','pista',avisoAudio,lado);a.setAttribute('role','status')}
  const aviso=nodo('p','pista','',lado);aviso.setAttribute('role','status');aviso.hidden=!(m.intentos>0);
  if(m.intentos>0)aviso.textContent=C.reintento;
  const dibujarTarjetas=tarjetas(lado,m.lados[m.ronda],(id,b)=>{
   const r=elegir(id);
   if(r==='bien'){api.mostrar();return}
   if(r==='pista'){b.classList.add('mira');aviso.textContent=C.reintento;aviso.hidden=false;globo.textContent=C.reintento}
   else if(r==='sigue')aviso.hidden=true;
   vista.pauta()
  });
  if(final)boton('Borrar',()=>{borrar();vista.pauta()},'texto',lado);
  salida(raiz);
  const pauta=()=>{
   const w=Math.max(160,Math.min(anchoDe(pautaEl),final?420:240)),h=final?96:74;
   pintarPauta(lienzoLibreta(pc,w,h),w,h,micro());
   pc.setAttribute('aria-label',descripcionPauta(micro()));
   desc.textContent=pistasVisibles()?descripcionPauta(micro()):'';desc.hidden=!pistasVisibles()
  };
  vista={dibujar(){lam.dibujar();dibujarTarjetas();pauta()},pauta,ficha(){}};
  vista.dibujar();lam.animar()
 }
 function vistaAcierto(){
  const m=micro(),final=m.ronda===2,id=m.orden[m.ronda];
  abrir('El concierto del amanecer',enLibre()?cerrarLibre:null,'concierto');
  const raiz=nodo('div','bosque barro vigia concierto acierto');
  conversacion(raiz,final?'¡Ese es el orden! Reconociste los dos cantos.':ave(id).dato);
  const lam=lamina(raiz,final?'Las dos aves cantaron en ese orden.':ave(id).dato,final?null:id);
  const lado=nodo('div','lado','',raiz);
  const pautaEl=nodo('div','pauta','',lado),pc=nodo('canvas','','',pautaEl);pc.setAttribute('role','img');
  botonSeguir(final?'Ver el final':'Seguir',siguiente,lado);
  salida(raiz);
  vista={dibujar(){
   lam.dibujar();const w=Math.max(160,Math.min(anchoDe(pautaEl),final?420:240)),h=final?96:74;
   const antes=pistaVista;pistaVista=true;pintarPauta(lienzoLibreta(pc,w,h),w,h,m);pc.setAttribute('aria-label',descripcionPauta(m));pistaVista=antes
  },pauta(){},ficha(){}};
  vista.dibujar();lam.animar()
 }
 function vistaFin(){
  const l=enLibre();
  abrir('El concierto del amanecer',l?cerrarLibre:null,'concierto');
  const raiz=nodo('div','bosque barro vigia concierto fin');
  conversacion(raiz,C.cierre);
  const fin=nodo('div','lado final','',raiz);
  if(datos.insignias.includes(C.insignia)){
   const ins=nodo('div','insignia','',fin),c=nodo('canvas','','',ins);c.setAttribute('aria-hidden','true');pintarInsignia(c,C.insignia,64);
   nodo('p','',(l?'Tu insignia: ':'¡Insignia! ')+insignias[C.insignia],ins)
  }
  const lista=nodo('div','opciones vistas','',fin),dibujos=[];
  for(const a of C.aves){
   const d=nodo('div','animal visto','',lista),c=nodo('canvas','','',d);c.setAttribute('role','img');c.setAttribute('aria-label','Trazo del canto: '+a.pista);
   dibujos.push([a.id,c]);nodo('span','',a.nombre,d)
  }
  campo(fin);
  botonSeguir(l?'Volver a caminar':'Seguir',seguir,fin);
  boton('Créditos de los cantos',()=>vistaCreditos(),'texto',fin,'info');
  vista={dibujar(){for(const [id,c] of dibujos){const g=lienzoLibreta(c,92,66);retrato(g,92,40,id);canto(g,id,10,44,72,18,'#1f5e4f',3)}},pauta(){},ficha(){}};
  vista.dibujar()
 }
 // Créditos completos de las dos grabaciones, en la actividad y en Fotos y fuentes.
 function creditos(padre=$('contenido')){
  for(const a of C.aves){
   const c=C.cantos[a.id],b=nodo('div','credito canto','',padre);
   nodo('h4','',a.nombre+' · '+a.especie,b);
   nodo('p','','«'+c.titulo+'». '+c.autor+'. '+c.lugar+', '+fechaLarga(c.fecha)+'.',b);
   const fuentes=nodo('p','','',b);
   enlace(fuentes,'Fuente en Wikimedia Commons',c.fuente);
   if(c.registro){fuentes.append(' · ');enlace(fuentes,'Registro en xeno-canto',c.registro)}
   fuentes.append(' · ');enlace(fuentes,'Licencia '+c.licencia,c.urlLicencia);
   nodo('p','meta','Cambios: '+c.cambios,b)
  }
  nodo('p','meta','Las grabaciones no son del Parque Nacional Los Quetzales: el jilguero se grabó en Chirripó, Costa Rica, y el quetzal en Santiago Atitlán, Guatemala. Cada archivo conserva su licencia.',padre)
 }
 const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'];
 function fechaLarga(f){
  const [a,m,d]=String(f).split('-').map(Number);
  if(!a||!m)return String(f);
  return (d?d+' de ':'')+MESES[m-1]+' de '+a
 }
 function vistaCreditos(){
  detener();parar();
  abrir('Créditos de los cantos',()=>api.mostrar(),'concierto');
  creditos();
  boton('Volver al concierto',()=>api.mostrar(),'principal')
 }
 // Insignia Explorador del bosque: el WebP del PR 4 o un colibrí del atlas en un círculo.
 function pintarInsignia(cv,id,D){
  return insigniaLibreta(cv,D,'insigniaExploradorBosque',(g,D)=>{
   g.fillStyle=ACENTO;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.fill();
   g.save();g.beginPath();g.arc(D/2,D/2,D/2-6,0,TAU);g.clip();
   g.fillStyle=vertical(g,0,D,['#f3b98f','#fde7c3','#8ba35a']);g.fillRect(0,0,D,D);
   arte(g,'hum1',D*.5,D*.78,D*.5);g.restore();
   g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.stroke()
  })
 }
 const api={
  abrir:empezar,comenzar,practicar,elegir,borrar,verPista,siguiente,seguir,salir,cerrarLibre,escuchar,alternarCantos,detener,
  micro,completo,creditos,pintarInsignia,canto,fondo,aves,retrato,pintarPauta,descripcionPauta,
  get modo(){return modo},get pedidas(){return [...pedidas]},get cantos(){return cantos},get sonando(){return sonando},
  get sinAudio(){return sinAudio},get pistasVisibles(){return pistasVisibles()},get voces(){return voces.size},
  get correcta(){const m=micro();return !m||m.fase!=='rondas'||m.ronda>2?null:m.ronda<2?m.orden[m.ronda]:[...m.secuencia]},
  set azar(fn){azar=fn},
  // Para las pruebas: el audio que no funciona vuelve a intentarse en una sesión nueva.
  reiniciarAudio(){sinAudio=false;avisoAudio=''},
  mostrar(){
   const m=micro();
   if(!m){vista=null;return}
   parar();
   if(m.fase==='practica')vistaPractica();
   else if(abierta(m))vistaRonda();
   else if(m.ronda<3&&m.resuelto)vistaAcierto();
   else vistaFin()
  },
  reajustar(){if(modo&&panel.open)vista?.dibujar?.()}
 };
 return api
})();
