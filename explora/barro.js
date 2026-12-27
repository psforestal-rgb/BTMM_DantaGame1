/* Detectives del barro: microjuego del capítulo 4, La turbera.
   Después de los tres hallazgos, la guardaparque de la libreta invita a descubrir quién caminó por el barro. Se ve una
   huella grande en barro limpio y se toca el dibujo del animal que la dejó: no hace falta leer. Peques elige entre dos
   animales y cada uno lleva su huella en miniatura, una pista visual para comparar formas. En el modo general hay hasta
   tres animales sin miniatura. Un error marca el animal tocado, da un rasgo para comparar y deja probar otra vez, sin
   cronómetro, sin perder puntos y sin castigos. Al acertar aparece el animal junto a su huella con un dato breve.
   Son tres huellas por vuelta, sin repetir ninguna. El orden de las opciones cambia y la respuesta nunca queda en el
   mismo lugar que en la huella anterior. Con las tres se otorga una sola vez la insignia Detective de fauna.
   El avance vive en la partida de Aventura (estado.micro). En Vida libre el barro limpio de la turbera abre el
   microjuego con su propia ronda (datos.barroLibre), sin tocar la partida ni dar premios, y al cerrar se vuelve a la
   misma posición, orientación y cámara.
   Los datos de cada especie y sus fuentes están en detectivesBarro (senderos.js), aparte de los dibujos. Las huellas se
   pintan en su propia capa, sobre el barro limpio: nunca forman parte de la textura y no se confunden con el rastro
   que deja la danta al caminar. Las imágenes se piden al abrir cada vista y se sueltan al cerrarla; mientras cargan, o
   si una falla, se dibuja el esquema provisional y el microjuego siempre se puede terminar. */
const barro=(()=>{
 const B=detectivesBarro,IDS=B.animales.map(a=>a.id),N=B.rondas;
 const TINTA='#322e3f',SOMBRA='#143e32',ACENTO='#eaa449';
 let modo='',regreso=null,pedidas=[],vista=null,errores=new Set(),resultado='';
 // El azar se puede reemplazar en las pruebas.
 let azar=Math.random;
 const enLibre=()=>modo==='libre';
 const animal=k=>B.animales.find(a=>a.id===k);
 const nuevo=(evitar=null)=>({fase:'huellas',resueltas:[],huella:null,opciones:[],intentos:0,ultima:-1,evitar});
 // En Aventura el avance es parte de la partida; en Vida libre es una ronda aparte.
 function micro(){return enLibre()?datos.barroLibre:estado.micro||null}
 const completo=()=>{const m=micro();return !!m&&m.resueltas.length>=N};
 const abierta=m=>!!m?.huella&&!m.resueltas.includes(m.huella);

 /* Una ronda nueva: una huella que todavía no salió en esta vuelta (ni la última de la vuelta anterior), dos o tres
    opciones según el modo y la respuesta en un lugar distinto del de la ronda anterior. */
 function nuevaRonda(m){
  const anterior=m.resueltas[m.resueltas.length-1]??m.evitar;
  let libres=IDS.filter(k=>!m.resueltas.includes(k)&&k!==anterior);
  if(!libres.length)libres=IDS.filter(k=>k!==anterior);
  const huella=libres[Math.floor(azar()*libres.length)%libres.length];
  const n=datos.peques?2:3,otros=IDS.filter(k=>k!==huella);
  for(let i=otros.length-1;i>0;i--){const j=Math.floor(azar()*(i+1))%(i+1);[otros[i],otros[j]]=[otros[j],otros[i]]}
  const opciones=otros.slice(0,n-1),lugares=[...Array(n).keys()].filter(i=>i!==m.ultima);
  const lugar=lugares[Math.floor(azar()*lugares.length)%lugares.length];
  opciones.splice(lugar,0,huella);
  Object.assign(m,{huella,opciones,intentos:0,ultima:lugar});errores=new Set()
 }

 /* Esquemas provisionales de las huellas, en unidades del largo de la huella (1 = largo total), con el centro en (0, 0)
    y los dedos hacia arriba. Son esquemas por código para jugar mientras llega el WebP, no ilustraciones científicas.
    Cada uno devuelve los puntos que la pista visual rodea después de un error: [x, y, radio]. */
 const HONDO='#4a3624',BORDE='#b08f69';
 function marcaBarro(g,x,y,rx,ry,giro=0){
  oval(g,x,y,rx*1.18,ry*1.16,BORDE,'',0,giro);oval(g,x,y,rx,ry,HONDO,'',0,giro);
  oval(g,x-rx*.25,y-ry*.3,rx*.42,ry*.3,'#6a4f38','',0,giro)
 }
 const esquemas={
  // Danta, pata trasera: tres dedos anchos de punta redondeada y la planta detrás.
  danta(g){
   marcaBarro(g,0,.24,.27,.2);
   marcaBarro(g,0,-.22,.16,.21);
   for(const s of [-1,1])marcaBarro(g,s*.3,-.02,.12,.17,s*.55);
   return [[0,-.22,.23],[-.3,-.02,.19],[.3,-.02,.19]]
  },
  // Coyote, pata delantera: almohadilla de tres lóbulos, cuatro dedos y la marca de las uñas por delante.
  coyote(g){
   g.save();g.translate(0,.2);
   trazo(g,'M-.19 .02 Q-.2 -.13 0 -.14 Q.2 -.13 .19 .02 Q.17 .13 .07 .12 Q0 .16 -.07 .12 Q-.17 .13 -.19 .02Z',HONDO,BORDE,.035);
   g.restore();
   const dedos=[[-.09,-.19,.075,.11],[.09,-.19,.075,.11],[-.23,-.03,.07,.1],[.23,-.03,.07,.1]];
   for(const [x,y,a,b] of dedos)marcaBarro(g,x,y,a,b,x*.9);
   for(const [x,y] of dedos)oval(g,x*1.12,y-.17,.022,.03,HONDO);
   return [[-.1,-.36,.06],[.1,-.36,.06],[-.26,-.2,.06],[.26,-.2,.06]]
  },
  // Conejo de monte, pata trasera: larga y angosta, sin almohadillas, con el borde suave del pelo.
  conejo(g){
   trazo(g,'M0 -.46 C.16 -.46 .17 -.2 .15 .05 C.14 .3 .1 .46 0 .46 C-.1 .46 -.14 .3 -.15 .05 C-.17 -.2 -.16 -.46 0 -.46Z',HONDO,BORDE,.05);
   g.save();g.strokeStyle='#7d6046';g.lineWidth=.012;
   for(let i=0;i<14;i++){const y=-.4+i*.06,s=i%2?1:-1;g.beginPath();g.moveTo(s*.12,y);g.lineTo(s*.17,y-.015);g.stroke()}
   g.restore();
   for(let i=0;i<4;i++)oval(g,-.075+i*.05,-.39,.026,.04,'#5c4430');
   return [[0,-.34,.16],[0,.3,.16]]
  },
  // Cabro de monte, pata trasera: dos pezuñas delgadas en punta. El esquema sirve de respaldo al WebP.
  cabro(g){
   for(const s of [-1,1]){
    g.save();g.translate(s*.085,0);g.scale(s,1);
    trazo(g,'M.0 -.36 C.1 -.26 .15 .08 .12 .27 C.1 .36 -.02 .37 -.05 .28 C-.07 .1 -.05 -.22 .0 -.36Z',HONDO,BORDE,.035);
    g.restore()
   }
   return [[-.085,-.31,.08],[.085,-.31,.08]]
  }
 };
 // Dibuja la huella k con su largo L y su centro en (x, y). Con el WebP cargado se usa el archivo, apoyado por su ancla.
 function dibujarHuella(g,k,x,y,L){
  const clave=claveHuella(k);
  g.save();g.translate(x,y);
  if(recursos.imagen(clave)){
   recursos.dibujar(g,clave,L,0,true);g.restore();
   // Los anillos siguen las marcas de esta ilustración aunque cambie el tamaño de pantalla.
   const pistas=recursos.entrada(clave)?.pistas||[];
   return {real:true,puntos:pistas.map(([u,v,r])=>[x+u*L,y+v*L,r*L])}
  }
  g.scale(L,L);g.lineJoin=g.lineCap='round';
  const puntos=esquemas[k](g);g.restore();
  return {real:false,puntos:puntos.map(([u,v,r])=>[x+u*L,y+v*L,r*L])}
 }
 // Barro limpio: el claro barroTurbera de la escena o, sin él, un barro provisional con su propio azar.
 function fondoBarro(g,w,h){
  const img=recursos.imagen('barroTurbera'),e=img&&recursos.entrada('barroTurbera');
  if(e){
   // barroTurbera es el claro de barro de la escena, con orillas de pasto y el centro limpio. Se agranda sin
   // deformarlo hasta que el 62 % central cubra la lámina, sobre un fondo del mismo barro.
   g.fillStyle='#7a5134';g.fillRect(0,0,w,h);
   const k=Math.max(w/(e.ancho*.62),h/(e.alto*.62)),[ax,ay]=e.ancla||[.5,.5];
   g.drawImage(img,w/2-e.ancho*k*ax,h/2-e.alto*k*ay,e.ancho*k,e.alto*k);
   return
  }
  g.fillStyle=degradado(g,0,h,'#8c6c4b','#6f5339');g.fillRect(0,0,w,h);
  const rng=semillaAzar(509);
  for(let i=0;i<90;i++)oval(g,rng()*w,rng()*h,1+rng()*4,1+rng()*2.4,i%3?'#7a5d40':'#a1825f');
  for(let i=0;i<8;i++){const x=rng()*w,y=rng()*h;oval(g,x,y,8+rng()*14,3+rng()*4,'#9d7c58aa')}
 }
 // Anillo de pista: el mismo trazo ámbar discontinuo de El bosque escondido, sin animación.
 function anilloPista(g,x,y,r){
  g.save();g.lineWidth=4;g.strokeStyle='#143e32b0';g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();
  g.setLineDash([7,6]);g.lineWidth=2.4;g.strokeStyle=ACENTO;g.stroke();g.restore()
 }

 /* Dibujos provisionales de los animales, de perfil y mirando a la derecha, con los pies en (x, y) y alto h. La danta
    usa su dibujo del atlas. Con el WebP (animalDanta, animalCoyote…) se usa el archivo con su ancla. */
 function dibujarAnimal(g,k,x,y,h,maximo=Infinity){
  const clave=claveAnimal(k);
  if(Number.isFinite(maximo)){
   const razon=recursos.proporcion(clave)??({danta:atlas.danto[2]/atlas.danto[3],coyote:1.63,conejo:.88,cabro:1.21}[k]);
   h=Math.min(h,maximo/razon)
  }
  if(recursos.imagen(clave)){g.save();g.translate(x,y);recursos.dibujar(g,clave,h,0,true);g.restore();return true}
  if(k==='danta'){arte(g,'danto',x,y,h);return false}
  g.save();g.translate(x,y);g.scale(h,h);g.lineJoin=g.lineCap='round';
  const linea2=(a,b,c,d,col,w)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.strokeStyle=col;g.lineWidth=w;g.stroke()};
  const t=.035;
  if(k==='coyote'){
   for(const [px,dx] of [[-.3,-.02],[-.2,.02],[.17,-.02],[.28,.02]]){linea2(px,-.52,px+dx,0,TINTA,.085);linea2(px,-.52,px+dx,-.02,'#a3845d',.055)}
   trazo(g,'M-.4 -.58 C-.62 -.62 -.74 -.5 -.78 -.36 C-.66 -.42 -.56 -.44 -.42 -.47Z','#8b6c49',TINTA,t);
   trazo(g,'M.22 -.68 L.4 -.76 L.48 -.6 L.3 -.5Z','#b29068',TINTA,t);
   oval(g,0,-.58,.42,.17,'#b29068',TINTA,t);oval(g,-.02,-.5,.3,.07,'#d8c3a0');
   trazo(g,'M.3 -.66 L.42 -.86 L.47 -.7Z','#9b7a53',TINTA,t);trazo(g,'M.4 -.68 L.5 -.9 L.55 -.71Z','#9b7a53',TINTA,t);
   oval(g,.46,-.66,.13,.1,'#b29068',TINTA,t);trazo(g,'M.52 -.7 L.72 -.62 L.53 -.58Z','#c9ab83',TINTA,t);
   oval(g,.71,-.62,.022,.02,TINTA);oval(g,.49,-.68,.018,.018,TINTA)
  }else if(k==='conejo'){
   oval(g,-.02,-.24,.27,.22,'#8e7558',TINTA,t);oval(g,-.08,-.1,.17,.09,'#7a6249',TINTA,t);
   oval(g,-.3,-.28,.07,.06,'#f4efe2',TINTA,t);
   oval(g,.27,-.42,.15,.13,'#9a8062',TINTA,t);
   trazo(g,'M.2 -.5 C.12 -.72 .14 -.9 .2 -.92 C.26 -.9 .28 -.7 .27 -.52Z','#9a8062',TINTA,t);
   trazo(g,'M.27 -.52 C.27 -.72 .33 -.88 .38 -.88 C.43 -.85 .39 -.68 .33 -.5Z','#8a7055',TINTA,t);
   oval(g,.33,-.44,.022,.022,TINTA);oval(g,.41,-.38,.018,.014,'#5a4537');
   linea2(.14,-.06,.2,0,TINTA,.06)
  }else{
   // Cabro de monte: venado pequeño y rojizo, de patas delgadas y cuernos cortos sin ramas.
   for(const [px,dx] of [[-.26,-.02],[-.17,.02],[.14,-.02],[.23,.02]]){linea2(px,-.5,px+dx,0,TINTA,.06);linea2(px,-.5,px+dx,-.02,'#8f4a2d',.035)}
   oval(g,-.02,-.56,.34,.15,'#9c5634',TINTA,t);oval(g,-.36,-.6,.05,.04,'#f2e7d6');
   trazo(g,'M.2 -.62 L.36 -.82 L.42 -.78 L.3 -.56Z','#9c5634',TINTA,t);
   oval(g,.43,-.84,.11,.07,'#9c5634',TINTA,t,.3);
   linea2(.4,-.9,.38,-1,TINTA,.03);linea2(.45,-.91,.46,-1.01,TINTA,.03);
   oval(g,.37,-.92,.04,.025,'#8a4a2c',TINTA,.02,-.6);
   oval(g,.44,-.85,.02,.02,TINTA);oval(g,.53,-.82,.018,.015,TINTA)
  }
  g.restore();return false
 }

 // Imágenes bajo demanda: se piden las de la vista y se sueltan las que ya no hacen falta.
 function pedir(lista){
  lista=[...new Set(lista)];
  const quitar=pedidas.filter(k=>!lista.includes(k)),nuevas=lista.filter(k=>!pedidas.includes(k));
  pedidas=[...lista];
  if(quitar.length)recursos.soltar(quitar);
  return recursos.pedir(nuevas).then(()=>{vista?.dibujar?.()})
 }
 function soltarTodo(){if(pedidas.length)recursos.soltar(pedidas);pedidas=[]}
 function clavesVista(){
  const m=micro();
  if(!m)return [];
  if(abierta(m))return ['barroTurbera',claveHuella(m.huella),...m.opciones.map(claveAnimal),...(datos.peques?m.opciones.map(claveHuella):[])];
  if(m.huella)return ['barroTurbera',claveHuella(m.huella),claveAnimal(m.huella)];
  return ['barroTurbera',...m.resueltas.flatMap(k=>[claveHuella(k),claveAnimal(k)])]
 }

 /* Estado. Estas funciones no dibujan: las vistas las llaman y las pruebas también. */
 function empezar(m='aventura'){
  if(m==='libre'){
   modo='libre';
   regreso={x:estado.x,y:estado.y,dir:estado.dir,cx:cam.x,cy:cam.y,W,H};
   if(!datos.barroLibre||datos.barroLibre.fase==='hecho')datos.barroLibre=nuevo(datos.barroLibre?.evitar??null);
  }else{
   modo='aventura';
   estado.micro??=nuevo();
   if(estado.micro.fase==='hecho'){modo='';pregunta();return}
  }
  const actual=micro();
  if(!actual.huella&&!completo())nuevaRonda(actual);
  errores=new Set();resultado='';guardar();
  pedir(clavesVista());
  api.mostrar();
  if(datos.voz)voz(abierta(actual)?(actual.resueltas.length?B.otra:B.invitacion):B.cierre)
 }
 // Elegir un animal. Devuelve 'bien', 'pista' o '' si no corresponde. Un error solo suma un intento y da la pista.
 function elegir(k){
  const m=micro();
  if(!m||m.fase!=='huellas'||!abierta(m)||!m.opciones.includes(k))return '';
  if(k===m.huella){
   m.resueltas.push(k);resultado='bien';
   // La insignia es del capítulo: una sola vez, aunque se juegue otra vez el capítulo. En Vida libre no hay premios.
   if(!enLibre()&&completo()&&!datos.insignias.includes(B.insignia))datos.insignias.push(B.insignia);
   guardar();efecto(completo()?'ave':'acierto');
   const a=animal(k);if(datos.voz)voz('¡Fue '+a.quien+'! '+a.dato);
   pedir(clavesVista());return 'bien'
  }
  m.intentos=Math.min(99,(m.intentos|0)+1);errores.add(k);resultado='pista';guardar();efecto('pista');
  if(datos.voz)voz(animal(m.huella).rasgo+' '+B.reintento);
  return 'pista'
 }
 // Después del acierto: otra huella, o el cierre con la insignia cuando ya son tres.
 function siguiente(){
  const m=micro();
  if(!m||!m.huella||abierta(m))return false;
  if(completo()){m.huella=null;m.opciones=[]}else nuevaRonda(m);
  guardar();pedir(clavesVista());api.mostrar();
  if(datos.voz)voz(completo()?B.cierre:B.otra);
  return true
 }
 // Terminar. En Aventura sigue la decisión final de la libreta; en Vida libre se vuelve a caminar.
 function seguir(){
  const m=micro();
  if(enLibre()){
   if(m&&completo())datos.barroLibre=nuevo(m.resueltas[m.resueltas.length-1]);
   cerrarLibre();return true
  }
  if(!m||!completo()||abierta(m))return false;
  m.fase='hecho';m.huella=null;m.opciones=[];guardar();soltarTodo();modo='';vista=null;
  pregunta();return true
 }
 function cerrarLibre(){
  const r=regreso;soltarTodo();modo='';vista=null;regreso=null;
  if(r){
   estado.x=r.x;estado.y=r.y;estado.dir=r.dir;
   // Misma pantalla: la cámara vuelve exacta. Si giró, se centra en la danta como al cambiar de tamaño.
   if(r.W===W&&r.H===H){cam.x=r.cx;cam.y=r.cy}else centrarCamara()
  }
  cerrar();guardar();pintar()
 }
 function salir(){soltarTodo();modo='';vista=null;casa()}

 /* Vistas. Cada una se arma una vez y vista.dibujar() rehace los lienzos al cargar una imagen o girar. */
 const anchoDe=el=>el.clientWidth||Math.min(innerWidth*.9,480)||320;
 const vertical=()=>!(innerWidth>innerHeight&&innerHeight<560);
 function lienzo(cv,w,h){
  const r=Math.min(devicePixelRatio||1,2);
  cv.width=Math.max(1,Math.round(w*r));cv.height=Math.max(1,Math.round(h*r));
  cv.style.width=w+'px';cv.style.height=h+'px';
  const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return g
 }
 function conversacion(padre,texto){
  const habla=nodo('div','habla','',padre);
  personaje(B.guarda,habla);
  const globo=nodo('p','globo',texto,habla);globo.setAttribute('aria-live','polite');
  return {habla,globo}
 }
 const titulo=()=>'Detectives del barro';
 function salida(raiz){
  const libreAhora=enLibre();
  return boton(libreAhora?'Volver a caminar':'Guardar y salir',libreAhora?cerrarLibre:salir,'texto',raiz,libreAhora?'play':'home')
 }
 // La huella grande en su barro. Medidas en píxeles CSS: el largo de la huella ocupa el 78 % del lado menor.
 function pintarLamina(cv,w,h,k,pista){
  const g=lienzo(cv,w,h);fondoBarro(g,w,h);
  const L=Math.min(w,h)*.78,{puntos}=dibujarHuella(g,k,w/2,h/2,L);
  if(pista)for(const p of puntos)anilloPista(g,...p);
  return g
 }
 function vistaHuella(){
  const m=micro();
  abrir2(titulo(),enLibre()?cerrarLibre:null);
  const raiz=nodo('div','bosque barro');
  const {globo}=conversacion(raiz,m.resueltas.length?B.otra:B.invitacion);
  const lam=nodo('div','lamina huella','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('role','img');cv.setAttribute('aria-label','Huella grande en el barro');
  const lado=nodo('div','lado','',raiz);
  const cuenta=nodo('p','meta',(m.resueltas.length+1)+' de '+N+' huellas',lado);cuenta.setAttribute('role','status');
  const opciones=nodo('div','opciones n'+m.opciones.length,'',lado),dibujos={};
  const aviso=nodo('p','pista','',lado);aviso.setAttribute('role','status');
  const mostrarPista=()=>{aviso.textContent=animal(m.huella).rasgo+' '+B.reintento;aviso.hidden=false};
  if(m.intentos>0)mostrarPista();else aviso.hidden=true;
  for(const k of m.opciones){
   const a=animal(k);
   const b=boton('',()=>{
    const r=elegir(k);
    if(r==='bien'){api.mostrar();return}
    if(r==='pista'){b.classList.add('mira');mostrarPista();globo.textContent=B.reintento;vista.dibujar()}
   },'animal'+(errores.has(k)?' mira':''),opciones);
   b.setAttribute('aria-label',a.nombre);b.dataset.animal=k;
   const c=nodo('canvas','','',b);c.setAttribute('aria-hidden','true');dibujos[k]=c;
   nodo('span','',a.nombre,b)
  }
  salida(raiz);
  vista={dibujar(){
   const w=anchoDe(lam),h=vertical()?Math.min(260,Math.max(170,innerHeight*.3)):Math.min(320,Math.max(170,innerHeight*.62));
   pintarLamina(cv,Math.min(w,h*1.35),h,m.huella,m.intentos>0);
   for(const k of m.opciones){
    const [cw,ch]=vertical()?[104,78]:[92,66],g=lienzo(dibujos[k],cw,ch);
    g.fillStyle='#e8f1d9';g.fillRect(0,0,cw,ch);
    // Reservar el ancho de la pista para que se vean las orejas y el hocico de cada animal.
    const r=ch*.205,ancho=datos.peques?cw-2*r-5:cw;
    dibujarAnimal(g,k,ancho/2,ch*.94,ch*.82,ancho-5);
    // Peques: la huella de cada animal en miniatura, para comparar formas sin leer.
    if(datos.peques){
     g.fillStyle='#b88152';g.beginPath();g.arc(cw-r-3,r+3,r,0,TAU);g.fill();
     dibujarHuella(g,k,cw-r-3,r+3,r*1.6)
    }
   }
  }};
  vista.dibujar()
 }
 function vistaAcierto(){
  const m=micro(),a=animal(m.huella),ultimo=completo();
  abrir2(titulo(),enLibre()?cerrarLibre:null);
  const raiz=nodo('div','bosque barro acierto');
  conversacion(raiz,'¡Fue '+a.quien+'!');
  const lam=nodo('div','lamina huella','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('role','img');cv.setAttribute('aria-label',a.nombre+' junto a su huella');
  const lado=nodo('div','lado','',raiz);
  const t=nodo('p','meta','',lado);nodo('b','',a.nombre+' ',t);nodo('i','',a.cientifico,t);
  nodo('p','leccion',a.dato,lado);
  nodo('p','meta',(a.etiqueta||'Huella de la pata '+a.pie)+' · '+a.medida+'.'+(a.forma==='pendiente'?' Dibujo provisional de la huella.':''),lado);
  const sigue=boton(ultimo?'Ver mi insignia':'Otra huella',siguiente,'principal',lado,'play');
  setTimeout(()=>sigue.focus?.(),0);
  salida(raiz);
  vista={dibujar(){
   const w=anchoDe(lam),h=vertical()?Math.min(230,Math.max(160,innerHeight*.28)):Math.min(300,Math.max(160,innerHeight*.58)),ancho=Math.min(w,h*1.8);
   const g=lienzo(cv,ancho,h);fondoBarro(g,ancho,h);
   // La huella a la izquierda y el animal a su lado, apoyado en el mismo barro.
   dibujarHuella(g,a.id,ancho*.27,h*.5,Math.min(ancho*.4,h*.78));
   g.fillStyle='#e8f1d9cc';g.beginPath();g.ellipse(ancho*.72,h*.9,ancho*.24,h*.06,0,0,TAU);g.fill();
   dibujarAnimal(g,a.id,ancho*.72,h*.9,h*.8,ancho*.49)
  }};
  vista.dibujar()
 }
 function vistaFin(){
  const m=micro(),libreAhora=enLibre();
  abrir2(titulo(),libreAhora?cerrarLibre:null);
  const raiz=nodo('div','bosque barro fin');
  conversacion(raiz,B.cierre);
  const fin=nodo('div','lado final','',raiz);
  if(datos.insignias.includes(B.insignia)){
   const ins=nodo('div','insignia','',fin);
   const c=nodo('canvas','','',ins);c.setAttribute('aria-hidden','true');pintarInsignia(c,B.insignia,64);
   nodo('p','',(libreAhora?'Tu insignia: ':'¡Insignia! ')+insignias[B.insignia],ins)
  }
  const lista=nodo('div','opciones vistas','',fin),dibujos={};
  for(const k of m.resueltas){
   const d=nodo('div','animal visto','',lista),c=nodo('canvas','','',d);c.setAttribute('aria-hidden','true');dibujos[k]=c;nodo('span','',animal(k).nombre,d)
  }
  const sigue=boton(libreAhora?'Volver a caminar':'Seguir',seguir,'principal',fin,'play');
  setTimeout(()=>sigue.focus?.(),0);
  vista={dibujar(){
   for(const k of m.resueltas){
    const [cw,ch]=[92,66],g=lienzo(dibujos[k],cw,ch);fondoBarro(g,cw,ch);
    dibujarHuella(g,k,cw*.25,ch*.5,ch*.62);dibujarAnimal(g,k,cw*.735,ch*.94,ch*.72,cw*.49)
   }
  }};
  vista.dibujar()
 }
 // Insignia: el WebP insigniaDetectiveFauna cuando exista; mientras tanto, una huella de danta en un círculo de la paleta C.
 async function pintarInsignia(cv,id,D){
  const g=lienzo(cv,D,D),k='insigniaDetectiveFauna';
  if(id===B.insignia&&recursos.imagen(k)){g.translate(D/2,D/2);recursos.dibujar(g,k,D,0,true);return}
  g.fillStyle=ACENTO;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.fill();
  g.fillStyle='#8c6c4b';g.beginPath();g.arc(D/2,D/2,D/2-6,0,TAU);g.fill();
  g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.stroke();
  dibujarHuella(g,'danta',D/2,D/2,D*.6);
  // El premio y el álbum usan el mismo lienzo estático: al terminar la copia se libera el WebP.
  if(id!==B.insignia||!recursos.entrada(k))return;
  try{
   const [img]=await recursos.pedir([k]);
   if(!img||cv.isConnected===false)return;
   const destino=lienzo(cv,D,D);
   destino.translate(D/2,D/2);recursos.dibujar(destino,k,D,0,true)
  }finally{recursos.soltar([k])}
 }
 function abrir2(t,volver){abrir(t,volver,'barro')}
 const api={
  abrir:empezar,elegir,siguiente,seguir,salir,cerrarLibre,micro,completo,dibujarHuella,dibujarAnimal,fondoBarro,pintarInsignia,
  get modo(){return modo},get pedidas(){return [...pedidas]},get resultado(){return resultado},get errores(){return [...errores]},
  set azar(fn){azar=fn},
  // Arma la vista que corresponde al estado. Las pruebas la reemplazan para no tocar el documento.
  mostrar(){
   const m=micro();
   if(!m){vista=null;return}
   if(abierta(m))vistaHuella();else if(m.huella)vistaAcierto();else vistaFin()
  },
  reajustar(){if(modo&&panel.open)vista?.dibujar?.()}
 };
 return api
})();
