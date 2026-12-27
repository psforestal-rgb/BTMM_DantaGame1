/* Vigilantes del páramo: microjuego del capítulo 5, El páramo.
   Después de los tres hallazgos, Visera, la guardaparque de los binoculares, presenta tres momentos cortos desde la
   libreta: observar sin entrar, descubrir la chusquea entre la neblina y dar aviso ante un humo imaginado. Cada opción
   es un dibujo que se toca y su texto se puede leer o no. Peques elige entre dos y el modo general entre tres. Un error
   marca el dibujo, muestra una pista visual en la lámina (un anillo ámbar) y deja probar otra vez, sin cronómetro, sin
   sustos y sin perder puntos. La respuesta nunca queda en el mismo lugar que en el momento anterior.
   La gente siempre está en la bahía o en la calzada de la Interamericana, nunca dentro del páramo, tampoco en las
   opciones equivocadas. El humo es un ejemplo que Visera presenta como tal: aparece solo en la lámina del aviso, no
   tiene llamas, no se mueve y la actividad termina con el aviso, sin afirmar que el fuego se apagó. Nadie se acerca al
   humo ni lo comprueba: la respuesta es avisar enseguida a una persona adulta y a la guardaparque. La nota para la
   persona adulta indica el 9-1-1, como Bomberos de Costa Rica. No hay llamadas reales, alarmas ni sonidos repetidos.
   Al terminar en Aventura se otorga una sola vez la insignia Vigilante del páramo. En Vida libre la actividad se abre
   desde la pausa o tocando una bahía, el punto seguro de observación: la danta no camina hacia la carretera ni hacia la
   torre. Su avance vive aparte (datos.vigiaLibre), no da premios ni toca la partida, y al cerrar se vuelve a la misma
   posición, orientación y cámara.
   Todo se dibuja quieto: no hay deriva de niebla, destellos ni humo en movimiento, con Reducir el movimiento o sin él.
   Las plantas usan las piezas de la escena (chusqueaParamo, puyaParamo, rocaParamo…), que ya están cargadas mientras
   se juega el páramo; el humo se pide al llegar al aviso y se suelta al dejarlo, y la insignia se pide solo al pintarla.
   Sin un WebP se usa el respaldo dibujado por código y la actividad siempre se puede terminar. */
const vigilantes=(()=>{
 const V=vigilantesParamo,N=V.momentos.length;
 const TINTA='#322e3f',ACENTO='#eaa449';
 let modo='',regreso=null,pedidas=[],vista=null,errores=new Set(),resultado='';
 let azar=Math.random;
 const enLibre=()=>modo==='libre';
 const nuevo=()=>({fase:'momentos',paso:0,resuelto:false,opciones:[],intentos:0,ultima:-1});
 function micro(){return enLibre()?datos.vigiaLibre:estado.micro||null}
 const momento=m=>V.momentos[m?.paso]||null;
 const completo=()=>{const m=micro();return !!m&&m.paso>=N};
 const abierto=m=>!!m&&m.paso<N&&!m.resuelto&&m.opciones.length>0;
 const correcta=m=>momento(m)?.opciones[0][0];

 /* Las opciones del momento: la correcta y una o dos de las otras, con la correcta en un lugar distinto del anterior. */
 function nuevaRonda(m){
  const mo=momento(m);if(!mo)return;
  const otras=mo.opciones.slice(1).map(o=>o[0]);
  for(let i=otras.length-1;i>0;i--){const j=Math.floor(azar()*(i+1))%(i+1);[otras[i],otras[j]]=[otras[j],otras[i]]}
  const n=datos.peques?2:3,opciones=otras.slice(0,n-1);
  const lugares=[...Array(n).keys()].filter(i=>i!==m.ultima),lugar=lugares[Math.floor(azar()*lugares.length)%lugares.length];
  opciones.splice(lugar,0,mo.opciones[0][0]);
  Object.assign(m,{opciones,intentos:0,ultima:lugar,resuelto:false});errores=new Set()
 }

 /* Dibujos. Todos reciben el contexto y el tamaño en píxeles CSS y se apoyan en las piezas de la escena con respaldo. */
 const planta=(g,k,x,y,h,espejo=false)=>mataParamo(g,k,x,y,h,espejo);
 function anillo(g,x,y,rx,ry=rx){
  g.save();g.lineWidth=4;g.strokeStyle='#143e32b0';g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.stroke();
  g.setLineDash([7,6]);g.lineWidth=2.4;g.strokeStyle=ACENTO;g.stroke();g.restore()
 }
 // Neblina normal del amanecer: dos velos claros, quietos.
 function neblina(g,w,h,alfa=.28){
  g.save();g.globalAlpha=alfa;g.fillStyle=degradado(g,h*.25,h*.75,'#f4f1ecaa','#f4f1ec00');g.fillRect(0,0,w,h);
  for(const [x,y,rx] of [[.25,.42,.4],[.72,.58,.36]]){oval(g,w*x,h*y,w*rx,h*.07,'#fbf8f3')}
  g.restore()
 }
 function cielo(g,w,h,hasta){
  g.fillStyle=degradado(g,0,h*hasta,'#f3b98f','#fde7c3');g.fillRect(0,0,w,h*hasta);
  g.fillStyle='#9fb0c4';g.beginPath();g.moveTo(0,h*hasta);
  for(let x=0;x<=w;x+=w/24)g.lineTo(x,h*hasta-h*(.05+.03*Math.sin(x/w*7)+.02*Math.cos(x/w*13)));
  g.lineTo(w,h*hasta);g.closePath();g.fill()
 }
 function suelo(g,w,h,desde){
  g.fillStyle=degradado(g,h*desde,h,'#c9b56e','#8ba35a','#4f7d55');g.fillRect(0,h*desde,w,h*(1-desde))
 }
 // Humo lejano de ejemplo: el WebP humoParamo o tres bocanadas grises, sin llamas.
 function humo(g,x,y,hh){
  if(recursos.imagen('humoParamo')){arte(g,'humoParamo',x,y,hh);return}
  g.save();g.globalAlpha=.8;
  for(const [dx,dy,r] of [[0,-.18,.16],[.08,-.45,.2],[.02,-.75,.24]])oval(g,x+dx*hh,y+dy*hh,r*hh*.8,r*hh*.62,'#a9a6a6');
  g.restore()
 }
 function rotulo(g,x,y,hh){
  sombra(g,x,y,hh*.2,.8);
  if(recursos.imagen('accesoRestringido')){arte(g,'accesoRestringido',x,y,hh);return}
  linea(g,x,y,x,y-hh*.7,'#614f3f',Math.max(1.5,hh*.09));oval(g,x,y-hh*.72,hh*.26,hh*.26,'#fff4dc','#b6452b',Math.max(1.2,hh*.07));
  linea(g,x-hh*.17,y-hh*.89,x+hh*.17,y-hh*.55,'#b6452b',Math.max(1.2,hh*.07))
 }
 /* La Interamericana con su bahía vista desde el páramo. lugar: 'bahia', 'calzada' o '' (sin gente). La danta come
    entre la vegetación, siempre lejos del asfalto. Con cerca la escena se acerca a la bahía, para las opciones. */
 function carretera(g,w,h,{lugar='',flash=false,cerca=false,dos=false,pista=false,humoLejos=false,adulto=false}={}){
  const y0=h*(cerca?.2:.27),y1=h*(cerca?.36:.35),fondoBahia=h*(cerca?.56:.47);
  const hp=h*(cerca?.32:.19);
  cielo(g,w,h,y0/h+.01);suelo(g,w,h,y0/h);
  // La torre queda en la loma lejana, como referencia; el humo de ejemplo, lejos en el horizonte.
  if(!cerca&&recursos.imagen('torreTelecomunicaciones'))arte(g,'torreTelecomunicaciones',w*.83,y0-h*.045,h*.12);
  if(humoLejos)humo(g,w*.14,y0-h*.03,h*.26);
  const bahias=dos?[[.08,.42],[.62,.92]]:[[cerca?.05:.1,cerca?.62:.46]];
  for(const [a,b] of bahias){
   const x0=w*a,x1=w*b;
   g.beginPath();g.moveTo(x0-h*.03,y1);g.lineTo(x0+h*.05,fondoBahia);g.lineTo(x1-h*.05,fondoBahia);g.lineTo(x1+h*.03,y1);g.closePath();
   g.fillStyle=degradado(g,y1,fondoBahia,'#b9aa8a','#d8c49b');g.fill();g.strokeStyle='#938060';g.lineWidth=1.5;g.stroke();
   rotulo(g,x1-h*.04,fondoBahia-1,h*(cerca?.2:.11))
  }
  g.fillStyle='#bfa881';g.fillRect(0,y0-2,w,y1-y0+4);g.fillStyle='#7d7d80';g.fillRect(0,y0,w,y1-y0);
  g.save();g.strokeStyle='#fff8d1';g.lineWidth=1.2;for(const v of [y0+2,y1-2]){g.beginPath();g.moveTo(0,v);g.lineTo(w,v);g.stroke()}
  g.strokeStyle='#ffdc83';g.lineWidth=1.6;g.setLineDash([w*.06,w*.05]);g.beginPath();g.moveTo(0,(y0+y1)/2);g.lineTo(w,(y0+y1)/2);g.stroke();g.restore();
  // Vegetación baja: pajonal y arbustos, con la chusquea a un lado. Semilla fija para que el dibujo no cambie.
  const rng=semillaAzar(cerca?71:53);
  for(let i=0;i<(cerca?10:22);i++){
   const x=rng()*w,y=fondoBahia+h*.06+rng()*(h-fondoBahia-h*.04),hh=h*(.06+.08*(y/h));
   planta(g,rng()<.62?'pajonal':'arbusto',x,y,hh,rng()<.5)
  }
  planta(g,'chusquea',w*(cerca?.18:.12),h*.98,h*(cerca?.32:.26));
  const dx=w*(cerca?.78:.7),dy=h*(cerca?.97:.9),dh=h*(cerca?.38:.27);
  sombra(g,dx,dy,dh*.6,.9);arte(g,'danto',dx,dy,dh,true);
  planta(g,'pajonal',dx+dh*.65,dy+2,dh*.4);
  // Cada persona dibujada queda anotada con sus pies: las pruebas comprueban que nadie entra al páramo.
  let familia=null;const personas=[],persona=(k,x,y,hh)=>{personas.push([k,x,y]);arte(g,k,x,y,hh)};
  if(lugar==='bahia'){
   const xb=w*(cerca?.24:.22);familia=[xb,fondoBahia];
   sombra(g,xb,fondoBahia-2,hp*.3);persona('tour_bino',xb,fondoBahia-2,hp);
   sombra(g,xb+hp*.55,fondoBahia-2,hp*.26);persona('tour_cam',xb+hp*.55,fondoBahia-2,hp*.84);
   if(flash)destello(g,xb+hp*.75,fondoBahia-hp*.62,hp*.55)
  }else if(lugar==='calzada'){
   const xc=w*.42,yc=(y0+y1)/2+hp*.35;familia=[xc,yc];
   persona('tour_bino',xc,yc,hp);persona('tour_cam',xc+hp*.55,yc,hp*.84);
   arte(g,'veh_suv',w*.9,y1-1,hp*.75,true)
  }
  if(adulto){const xa=w*.3;sombra(g,xa,fondoBahia-2,hp*.3);persona('tour_wave',xa,fondoBahia-2,hp);familia=[xa,fondoBahia]}
  if(pista){
   if(adulto&&familia)anillo(g,familia[0],familia[1]-hp*.5,hp*.55,hp*.62);
   else for(const [a,b] of bahias)anillo(g,w*(a+b)/2,(y1+fondoBahia)/2,w*(b-a)*.55,(fondoBahia-y1)*.85)
  }
  return {y0,y1,fondoBahia,personas,danta:[dx,dy]}
 }
 // Destello de un flash: una estrella blanca y amarilla, dibujada quieta.
 function destello(g,x,y,r){
  g.save();g.fillStyle='#fffbe0';g.strokeStyle='#f2b934';g.lineWidth=Math.max(1,r*.08);g.beginPath();
  for(let i=0;i<16;i++){const a=i*TAU/16,k=i%2?.38:1;g.lineTo(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k)}
  g.closePath();g.fill();g.stroke();g.restore()
 }
 // El páramo en la neblina con la roca, la chusquea y la puya. Devuelve dónde quedó la chusquea, para la pista.
 function neblinaPlantas(g,w,h){
  cielo(g,w,h,.3);suelo(g,w,h,.29);
  const rng=semillaAzar(37);
  for(let i=0;i<16;i++){const x=rng()*w,y=h*(.36+.6*rng());planta(g,'pajonal',x,y,h*(.05+.08*y/h),rng()<.5)}
  const lugares={roca:[.2,.86,.22],chusquea:[.55,.92,.44],puya:[.84,.88,.4]};
  for(const [k,[x,y,hh]] of Object.entries(lugares))planta(g,k,w*x,h*y,h*hh);
  neblina(g,w,h,.42);
  const [x,y,hh]=lugares.chusquea;return {x:w*x,y:h*(y-hh*.5),r:h*hh*.55}
 }
 function opcionPlanta(g,w,h,k){
  cielo(g,w,h,.28);suelo(g,w,h,.26);neblina(g,w,h,.3);
  planta(g,k,w*.5,h*.95,h*(k==='roca'?.55:.86))
 }
 // Las tres respuestas del aviso. La gente no se acerca al humo, que queda lejos en el horizonte.
 function opcionAviso(g,w,h,k){
  cielo(g,w,h,.32);suelo(g,w,h,.31);humo(g,w*.16,h*.31,h*.3);
  if(k==='avisar'){
   sombra(g,w*.42,h*.95,h*.2);arte(g,'tour_wave',w*.42,h*.95,h*.66);
   // Globo de aviso con un signo de exclamación.
   const x=w*.74,y=h*.42,r=h*.17;
   oval(g,x,y,r*1.2,r,'#fffbed',TINTA,1.6);trazo(g,`M${x-r*.3} ${y+r*.8} L${x-r*.55} ${y+r*1.35} L${x+r*.05} ${y+r*.9}Z`,'#fffbed',TINTA,1.4);
   linea(g,x,y-r*.55,x,y+r*.18,'#b6452b',Math.max(2,r*.22));oval(g,x,y+r*.52,r*.13,r*.13,'#b6452b')
  }else if(k==='jugar'){
   const x=w*.55,y=h*.78,r=h*.15;sombra(g,x,h*.95,r*1.2);
   oval(g,x,y,r,r,'#f6efe0',TINTA,1.6);g.save();g.beginPath();g.ellipse(x,y,r,r,0,0,TAU);g.clip();
   g.fillStyle='#d9534f';g.fillRect(x-r,y-r*.25,r*2,r*.5);g.restore();oval(g,x,y,r,r,'rgba(0,0,0,0)',TINTA,1.6)
  }else{
   // Un reloj de arena: esperar.
   const x=w*.58,y=h*.66,s=h*.24;
   trazo(g,`M${x-s*.5} ${y-s} L${x+s*.5} ${y-s} L${x+s*.08} ${y} L${x+s*.5} ${y+s} L${x-s*.5} ${y+s} L${x-s*.08} ${y}Z`,'#fff4dc',TINTA,1.6);
   trazo(g,`M${x-s*.3} ${y+s*.85} L${x+s*.3} ${y+s*.85} L${x} ${y+s*.35}Z`,'#e2b765');
   linea(g,x-s*.6,y-s,x+s*.6,y-s,'#8a5a36',3);linea(g,x-s*.6,y+s,x+s*.6,y+s,'#8a5a36',3)
  }
 }
 function pintarOpcion(g,w,h,id){
  if(id==='bahia')return carretera(g,w,h,{lugar:'bahia',cerca:true});
  if(id==='calzada')return carretera(g,w,h,{lugar:'calzada',cerca:true});
  if(id==='flash')return carretera(g,w,h,{lugar:'bahia',flash:true,cerca:true});
  if(['chusquea','puya','roca'].includes(id))opcionPlanta(g,w,h,id);else opcionAviso(g,w,h,id);
  return null
 }
 // La lámina de cada momento. Con pista, el anillo marca la bahía, la chusquea o a la persona adulta.
 function pintarLamina(g,w,h,m,pista){
  const id=momento(m)?.id,bien=m.resuelto;
  if(id==='observar')return carretera(g,w,h,{dos:true,lugar:bien?'bahia':'',pista:pista&&!bien});
  else if(id==='descubrir'){const c=neblinaPlantas(g,w,h);if(pista&&!bien)anillo(g,c.x,c.y,c.r*.7,c.r);if(bien)anillo(g,c.x,c.y,c.r*.7,c.r)}
  else if(id==='avisar'){
   const r=carretera(g,w,h,{humoLejos:true,adulto:true,pista:pista&&!bien});
   // Etiqueta de ejemplo: la situación es imaginada.
   g.save();g.font='600 '+Math.round(Math.max(11,h*.065))+'px system-ui,sans-serif';const t='Ejemplo',tw=g.measureText(t)?.width||t.length*h*.04;
   g.fillStyle='#fffbedee';g.strokeStyle=TINTA;g.lineWidth=1.5;g.beginPath();g.roundRect?.(w-tw-22,8,tw+14,h*.09+6,8);g.fill();g.stroke();
   g.fillStyle=TINTA;g.textBaseline='middle';g.fillText(t,w-tw-15,8+(h*.09+6)/2);g.restore();
   return r
  }
  return null
 }
 // Insignia: el WebP insigniaVigilanteParamo o, sin él, la chusquea al amanecer en un círculo de la paleta C.
 async function pintarInsignia(cv,id,D){
  const g=lienzo(cv,D,D),k='insigniaVigilanteParamo';
  if(recursos.imagen(k)){g.translate(D/2,D/2);recursos.dibujar(g,k,D,0,true);return}
  g.fillStyle=ACENTO;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(D/2,D/2,D/2-6,0,TAU);g.clip();
  g.fillStyle=degradado(g,0,D,'#f3b98f','#fde7c3','#8ba35a');g.fillRect(0,0,D,D);
  oval(g,D*.66,D*.4,D*.12,D*.12,'#fff2a8');planta(g,'chusquea',D*.42,D*.92,D*.62);g.restore();
  g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.stroke();
  if(!recursos.entrada(k))return;
  try{
   const [img]=await recursos.pedir([k]);
   if(!img||cv.isConnected===false)return;
   const destino=lienzo(cv,D,D);destino.translate(D/2,D/2);recursos.dibujar(destino,k,D,0,true)
  }finally{recursos.soltar([k])}
 }

 // El humo se pide solo en el momento del aviso y se suelta al dejarlo.
 function pedir(lista){
  lista=[...new Set(lista)];
  const quitar=pedidas.filter(k=>!lista.includes(k)),nuevas=lista.filter(k=>!pedidas.includes(k));
  pedidas=[...lista];
  if(quitar.length)recursos.soltar(quitar);
  return recursos.pedir(nuevas).then(()=>{vista?.dibujar?.()})
 }
 function soltarTodo(){if(pedidas.length)recursos.soltar(pedidas);pedidas=[]}
 const clavesVista=()=>momento(micro())?.id==='avisar'?['humoParamo']:[];

 /* Estado. Estas funciones no dibujan: las vistas las llaman y las pruebas también. */
 function empezar(m='aventura'){
  if(m==='libre'){
   modo='libre';
   regreso={x:estado.x,y:estado.y,dir:estado.dir,cx:cam.x,cy:cam.y,W,H};
   if(!datos.vigiaLibre||datos.vigiaLibre.fase==='hecho')datos.vigiaLibre=nuevo();
  }else{
   modo='aventura';
   estado.micro??=nuevo();
   if(estado.micro.fase==='hecho'){modo='';pregunta();return}
  }
  const actual=micro();
  if(actual.paso<N&&!actual.resuelto&&!actual.opciones.length)nuevaRonda(actual);
  errores=new Set();resultado='';guardar();
  pedir(clavesVista());
  api.mostrar();
  if(datos.voz){const mo=momento(actual);voz(mo?(actual.paso?'':V.invitacion+' ')+(mo.antes?mo.antes+' ':'')+mo.pregunta:V.cierre)}
 }
 // Elegir una opción. Devuelve 'bien', 'pista' o '' si no corresponde. Un error solo suma un intento y da la pista.
 function elegir(id){
  const m=micro();
  if(!m||m.fase!=='momentos'||!abierto(m)||!m.opciones.includes(id))return '';
  const mo=momento(m);
  if(id===correcta(m)){
   m.resuelto=true;resultado='bien';
   // La insignia es del capítulo: una sola vez, aunque se juegue otra vez. En Vida libre no hay premios.
   if(!enLibre()&&m.paso===N-1&&!datos.insignias.includes(V.insignia))datos.insignias.push(V.insignia);
   guardar();efecto(m.paso===N-1?'ave':'acierto');
   if(datos.voz)voz(mo.bien+(mo.adulto?' '+mo.adulto:''));
   return 'bien'
  }
  m.intentos=Math.min(99,(m.intentos|0)+1);errores.add(id);resultado='pista';guardar();efecto('pista');
  if(datos.voz)voz(mo.pista+' '+V.reintento);
  return 'pista'
 }
 // Después del acierto: el momento siguiente, o el cierre con la insignia al terminar el tercero.
 function siguiente(){
  const m=micro();
  if(!m||m.paso>=N||!m.resuelto)return false;
  m.paso++;m.resuelto=false;m.opciones=[];m.intentos=0;
  if(m.paso<N)nuevaRonda(m);
  guardar();pedir(clavesVista());api.mostrar();
  if(datos.voz){const mo=momento(m);voz(mo?(mo.antes?mo.antes+' ':'')+mo.pregunta:V.cierre)}
  return true
 }
 // Terminar. En Aventura sigue la decisión final de la libreta; en Vida libre se vuelve a caminar.
 function seguir(){
  const m=micro();
  if(enLibre()){
   if(m&&completo())datos.vigiaLibre=nuevo();
   cerrarLibre();return true
  }
  if(!m||!completo())return false;
  m.fase='hecho';guardar();soltarTodo();modo='';vista=null;
  pregunta();return true
 }
 function cerrarLibre(){
  const r=regreso;soltarTodo();modo='';vista=null;regreso=null;
  if(r){
   estado.x=r.x;estado.y=r.y;estado.dir=r.dir;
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
  const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';return g
 }
 function conversacion(padre,texto){
  const habla=nodo('div','habla','',padre);
  personaje(V.guarda,habla);
  const globo=nodo('p','globo',texto,habla);globo.setAttribute('aria-live','polite');
  return {habla,globo}
 }
 const titulo='Vigilantes del páramo';
 function salida(raiz){
  const l=enLibre();
  return boton(l?'Volver a caminar':'Guardar y salir',l?cerrarLibre:salir,'texto',raiz,l?'play':'home')
 }
 const altoLamina=()=>vertical()?Math.min(230,Math.max(150,innerHeight*.27)):Math.min(300,Math.max(150,innerHeight*.56));
 function vistaMomento(){
  const m=micro(),mo=momento(m),textos=Object.fromEntries(mo.opciones);
  abrir(titulo,enLibre()?cerrarLibre:null,'vigia');
  const raiz=nodo('div','bosque barro vigia');
  const {globo}=conversacion(raiz,(m.paso?'':V.invitacion+' ')+(mo.antes?mo.antes+' ':'')+mo.pregunta);
  const lam=nodo('div','lamina','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('role','img');cv.setAttribute('aria-label',mo.pregunta);
  const lado=nodo('div','lado','',raiz);
  const cuenta=nodo('p','meta','Momento '+(m.paso+1)+' de '+N,lado);cuenta.setAttribute('role','status');
  const opciones=nodo('div','opciones n'+m.opciones.length,'',lado),dibujos={};
  const aviso=nodo('p','pista','',lado);aviso.setAttribute('role','status');
  const mostrarPista=()=>{aviso.textContent=mo.pista+' '+V.reintento;aviso.hidden=false};
  if(m.intentos>0)mostrarPista();else aviso.hidden=true;
  for(const id of m.opciones){
   const b=boton('',()=>{
    const r=elegir(id);
    if(r==='bien'){api.mostrar();return}
    if(r==='pista'){b.classList.add('mira');mostrarPista();globo.textContent=V.reintento;vista.dibujar()}
   },'animal'+(errores.has(id)?' mira':''),opciones);
   b.setAttribute('aria-label',textos[id]);b.dataset.opcion=id;
   const c=nodo('canvas','','',b);c.setAttribute('aria-hidden','true');dibujos[id]=c;
   nodo('span','',textos[id],b)
  }
  salida(raiz);
  vista={dibujar(){
   const h=altoLamina(),w=Math.min(anchoDe(lam),h*1.6);
   pintarLamina(lienzo(cv,w,h),w,h,m,m.intentos>0);
   for(const id of m.opciones){const [cw,ch]=vertical()?[104,78]:[92,66];pintarOpcion(lienzo(dibujos[id],cw,ch),cw,ch,id)}
  }};
  vista.dibujar()
 }
 function vistaAcierto(){
  const m=micro(),mo=momento(m),ultimo=m.paso===N-1;
  abrir(titulo,enLibre()?cerrarLibre:null,'vigia');
  const raiz=nodo('div','bosque barro vigia acierto');
  conversacion(raiz,mo.bien);
  const lam=nodo('div','lamina','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('role','img');cv.setAttribute('aria-label',mo.bien);
  const lado=nodo('div','lado','',raiz);
  if(mo.adulto)nodo('p','leccion adulto',mo.adulto,lado);
  const sigue=boton(ultimo?'Ver el final':'Seguir',siguiente,'principal',lado,'play');
  setTimeout(()=>sigue.focus?.(),0);
  salida(raiz);
  vista={dibujar(){const h=altoLamina(),w=Math.min(anchoDe(lam),h*1.6);pintarLamina(lienzo(cv,w,h),w,h,m,false)}};
  vista.dibujar()
 }
 function vistaFin(){
  const l=enLibre();
  abrir(titulo,l?cerrarLibre:null,'vigia');
  const raiz=nodo('div','bosque barro vigia fin');
  conversacion(raiz,V.cierre);
  const fin=nodo('div','lado final','',raiz);
  if(datos.insignias.includes(V.insignia)){
   const ins=nodo('div','insignia','',fin);
   const c=nodo('canvas','','',ins);c.setAttribute('aria-hidden','true');pintarInsignia(c,V.insignia,64);
   nodo('p','',(l?'Tu insignia: ':'¡Insignia! ')+insignias[V.insignia],ins)
  }
  const lista=nodo('div','opciones vistas','',fin),dibujos=[];
  for(const mo of V.momentos){
   const d=nodo('div','animal visto','',lista),c=nodo('canvas','','',d);c.setAttribute('aria-hidden','true');dibujos.push([mo.opciones[0][0],c]);
   nodo('span','',{observar:'Mirar desde la bahía',descubrir:'La chusquea',avisar:'Avisar'}[mo.id],d)
  }
  const sigue=boton(l?'Volver a caminar':'Seguir',seguir,'principal',fin,'play');
  setTimeout(()=>sigue.focus?.(),0);
  vista={dibujar(){
   for(const [id,c] of dibujos){
    const [cw,ch]=[92,66],g=lienzo(c,cw,ch);
    // El resumen no repite el humo: el aviso se muestra con la persona adulta y el globo.
    if(id==='avisar'){cielo(g,cw,ch,.32);suelo(g,cw,ch,.31);sombra(g,cw*.42,ch*.95,ch*.2);arte(g,'tour_wave',cw*.42,ch*.95,ch*.66)}
    else pintarOpcion(g,cw,ch,id)
   }
  }};
  vista.dibujar()
 }
 const api={
  abrir:empezar,elegir,siguiente,seguir,salir,cerrarLibre,micro,completo,pintarInsignia,pintarOpcion,pintarLamina,
  get modo(){return modo},get pedidas(){return [...pedidas]},get resultado(){return resultado},get errores(){return [...errores]},
  get correcta(){return correcta(micro())},
  set azar(fn){azar=fn},
  // Arma la vista que corresponde al estado. Las pruebas la reemplazan para no tocar el documento.
  mostrar(){
   const m=micro();
   if(!m){vista=null;return}
   if(abierto(m))vistaMomento();else if(m.paso<N&&m.resuelto)vistaAcierto();else vistaFin()
  },
  reajustar(){if(modo&&panel.open)vista?.dibujar?.()}
 };
 return api
})();
