/* Actividades de la libreta por momentos: Vigilantes del páramo (capítulo 5) y ¡Ahora conducís vos! (capítulo 6).
   Una guardaparque presenta varios momentos cortos. Cada opción es un dibujo que se toca y su texto se puede leer o no.
   Peques elige entre dos y el modo general entre tres. Las opciones de un momento se sortean al abrirlo y no se mueven
   mientras se responde; la correcta nunca queda en el mismo lugar que en el momento anterior. Un error marca el dibujo,
   da una pista corta y una pista visual en la lámina, y deja probar otra vez, sin cronómetro, sin sustos y sin perder
   puntos, láminas ni avance. Con resaltarEnPeques, en Peques el error también resalta la opción útil. Un momento resuelto
   ya no acepta otra elección y el botón para seguir espera un instante, para que un doble toque no salte la explicación.
   En Aventura el avance vive en la partida (estado.micro) y al terminar se otorga una sola vez la insignia del capítulo;
   después sigue alTerminar (la decisión final, o el cierre del capítulo si la decisión ya va dentro de la actividad).
   En Vida libre el avance vive aparte (datos[claveLibre]), no da premios ni toca la partida, y al cerrar se devuelven
   la posición, la orientación y la cámara de la danta y se sueltan los controles.
   cfg: datos (guarda, invitacion, reintento, cierre, momentos, insignia), titulo, tipo (clase del panel), claveLibre,
   clavesVista(m), pintarOpcion(g, w, h, id), pintarLamina(g, w, h, m, pista), pintarResumen(g, w, h, id, momento, m), resumen
   (texto por id de momento), pintarInsignia(cv, id, D), alTerminar(), resaltarEnPeques, alElegir(m, momento, id, bien)
   y animarAcierto(m, segundos), opcionales; la animación solo se usa sin Reducir el movimiento y devuelve null al terminar. */
// Un lienzo nítido en píxeles CSS para las láminas de los paneles.
function lienzoLibreta(cv,w,h){
 const r=Math.min(devicePixelRatio||1,2);
 cv.width=Math.max(1,Math.round(w*r));cv.height=Math.max(1,Math.round(h*r));
 cv.style.width=w+'px';cv.style.height=h+'px';
 const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';return g
}
// Anillo de pista: el mismo trazo ámbar discontinuo de los demás microjuegos, sin animación.
function anilloLibreta(g,x,y,rx,ry=rx){
 g.save();g.lineWidth=4;g.strokeStyle='#143e32b0';g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.stroke();
 g.setLineDash([7,6]);g.lineWidth=2.4;g.strokeStyle='#eaa449';g.stroke();g.restore()
}
// Vida libre: lugar, orientación y cámara de la danta antes de abrir una actividad de la libreta, y regreso a ese
// mismo punto con los controles sueltos (sin palanca apretada, teclas retenidas, destino ni binoculares activos).
// El reloj de Vida libre no avanza mientras el panel está abierto, así que se conserva.
function regresoLibre(){return {x:estado.x,y:estado.y,dir:estado.dir,cx:cam.x,cy:cam.y,W,H}}
function volverLibre(r){
 if(r){
  estado.x=r.x;estado.y=r.y;estado.dir=r.dir;
  if(r.W===W&&r.H===H){cam.x=r.cx;cam.y=r.cy}else centrarCamara()
 }
 dejarControl();teclas.clear();destino=null;enfocar=false;
 cerrar();guardar();pintar()
}
// Insignia con su WebP si está registrada (se pide solo para pintarla y se suelta enseguida) o con el respaldo.
async function insigniaLibreta(cv,D,k,respaldo){
 const g=lienzoLibreta(cv,D,D);
 if(recursos.imagen(k)){g.translate(D/2,D/2);recursos.dibujar(g,k,D,0,true);return}
 respaldo(g,D);
 if(!recursos.entrada(k))return;
 try{
  const [img]=await recursos.pedir([k]);
  if(!img||cv.isConnected===false)return;
  const destino=lienzoLibreta(cv,D,D);destino.translate(D/2,D/2);recursos.dibujar(destino,k,D,0,true)
 }finally{recursos.soltar([k])}
}
function momentosLibreta(cfg){
 const V=cfg.datos,N=V.momentos.length;
 let modo='',regreso=null,pedidas=[],vista=null,errores=new Set(),resultado='',animacion=0;
 let azar=Math.random;
 const enLibre=()=>modo==='libre';
 const nuevo=()=>({fase:'momentos',paso:0,resuelto:false,opciones:[],intentos:0,ultima:-1});
 function micro(){return enLibre()?datos[cfg.claveLibre]:estado.micro||null}
 const momento=m=>V.momentos[m?.paso]||null;
 const completo=()=>{const m=micro();return !!m&&m.paso>=N};
 const abierto=m=>!!m&&m.paso<N&&!m.resuelto&&m.opciones.length>0;
 const correcta=m=>momento(m)?.opciones[0][0];
 function nuevaRonda(m){
  const mo=momento(m);if(!mo)return;
  const otras=mo.opciones.slice(1).map(o=>o[0]);
  for(let i=otras.length-1;i>0;i--){const j=Math.floor(azar()*(i+1))%(i+1);[otras[i],otras[j]]=[otras[j],otras[i]]}
  const n=datos.peques?2:3,opciones=otras.slice(0,n-1);
  const lugares=[...Array(n).keys()].filter(i=>i!==m.ultima),lugar=lugares[Math.floor(azar()*lugares.length)%lugares.length];
  opciones.splice(lugar,0,mo.opciones[0][0]);
  Object.assign(m,{opciones,intentos:0,ultima:lugar,resuelto:false,eleccion:null});errores=new Set()
 }
 function pedir(lista){
  lista=[...new Set(lista)];
  const quitar=pedidas.filter(k=>!lista.includes(k)),nuevas=lista.filter(k=>!pedidas.includes(k));
  pedidas=[...lista];
  if(quitar.length)recursos.soltar(quitar);
  return recursos.pedir(nuevas).then(()=>{vista?.dibujar?.()})
 }
 function soltarTodo(){if(pedidas.length)recursos.soltar(pedidas);pedidas=[]}
 const parar=()=>{if(animacion&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(animacion);animacion=0};
 const textoMomento=(m,mo)=>(m.paso?'':V.invitacion+' ')+(mo.antes?mo.antes+' ':'')+mo.pregunta;

 function empezar(m='aventura'){
  if(m==='libre'){
   modo='libre';
   regreso=regresoLibre();
   if(!datos[cfg.claveLibre]||datos[cfg.claveLibre].fase==='hecho')datos[cfg.claveLibre]=nuevo();
  }else{
   modo='aventura';
   estado.micro??=nuevo();
   if(estado.micro.fase==='hecho'){modo='';cfg.alTerminar();return}
  }
  dejarControl();
  const actual=micro();
  if(actual.paso<N&&!actual.resuelto&&!actual.opciones.length)nuevaRonda(actual);
  errores=new Set();resultado='';guardar();
  pedir(cfg.clavesVista(actual));
  api.mostrar();
  if(datos.voz){const mo=momento(actual);voz(mo?textoMomento(actual,mo):V.cierre)}
 }
 function elegir(id){
  const m=micro();
  if(!m||m.fase!=='momentos'||!abierto(m)||!m.opciones.includes(id))return '';
  const mo=momento(m),bien=id===correcta(m);
  // La última elección queda en el avance: la lámina muestra lo que cambia al elegir y cfg.alElegir puede anotar la
  // conducta que se observó (en El poblado, el trato de cada persona).
  m.eleccion=id;cfg.alElegir?.(m,mo,id,bien);
  if(bien){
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
 function siguiente(){
  const m=micro();
  if(!m||m.paso>=N||!m.resuelto)return false;
  parar();
  m.paso++;m.resuelto=false;m.opciones=[];m.intentos=0;m.eleccion=null;
  if(m.paso<N)nuevaRonda(m);
  guardar();pedir(cfg.clavesVista(m));api.mostrar();
  if(datos.voz){const mo=momento(m);voz(mo?textoMomento(m,mo):V.cierre)}
  return true
 }
 function seguir(){
  const m=micro();
  if(enLibre()){
   if(m&&completo())datos[cfg.claveLibre]=nuevo();
   cerrarLibre();return true
  }
  if(!m||!completo())return false;
  parar();m.fase='hecho';guardar();soltarTodo();modo='';vista=null;
  cfg.alTerminar();return true
 }
 function cerrarLibre(){
  const r=regreso;parar();soltarTodo();modo='';vista=null;regreso=null;
  volverLibre(r)
 }
 function salir(){parar();soltarTodo();modo='';vista=null;casa()}

 const anchoDe=el=>el.clientWidth||Math.min(innerWidth*.9,480)||320;
 const vertical=()=>!(innerWidth>innerHeight&&innerHeight<560);
 const altoLamina=()=>vertical()?Math.min(230,Math.max(150,innerHeight*.27)):Math.min(300,Math.max(150,innerHeight*.56));
 function conversacion(padre,texto){
  const habla=nodo('div','habla','',padre);
  personaje(V.guarda,habla);
  const globo=nodo('p','globo',texto,habla);globo.setAttribute('aria-live','polite');
  return {habla,globo}
 }
 function salida(raiz){
  const l=enLibre();
  return boton(l?'Volver a caminar':'Guardar y salir',l?cerrarLibre:salir,'texto',raiz,l?'play':'home')
 }
 // El botón para seguir espera un instante: un doble toque sobre la respuesta no salta la explicación.
 function botonSeguir(texto,fn,padre){
  const b=boton(texto,fn,'principal',padre,'play');
  b.disabled=true;setTimeout(()=>{b.disabled=false;b.focus?.()},450);
  return b
 }
 const raizDe=extra=>nodo('div','bosque barro '+cfg.tipo+(extra?' '+extra:''));
 function vistaMomento(){
  const m=micro(),mo=momento(m),textos=Object.fromEntries(mo.opciones),util=correcta(m);
  abrir(cfg.titulo,enLibre()?cerrarLibre:null,cfg.tipo);
  const raiz=raizDe();
  const {globo}=conversacion(raiz,textoMomento(m,mo));
  const lam=nodo('div','lamina','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('role','img');cv.setAttribute('aria-label',mo.pregunta);
  const lado=nodo('div','lado','',raiz);
  const cuenta=nodo('p','meta',(cfg.contador||'Momento')+' '+(m.paso+1)+' de '+N,lado);cuenta.setAttribute('role','status');
  const opciones=nodo('div','opciones n'+m.opciones.length,'',lado),dibujos={},botones={};
  const aviso=nodo('p','pista','',lado);aviso.setAttribute('role','status');
  const resaltar=()=>{if(cfg.resaltarEnPeques&&datos.peques&&m.intentos>0)botones[util]?.classList.add('util')};
  const mostrarPista=()=>{aviso.textContent=mo.pista+' '+V.reintento;aviso.hidden=false};
  for(const id of m.opciones){
   const b=boton('',()=>{
    const r=elegir(id);
    if(r==='bien'){api.mostrar();return}
    if(r==='pista'){b.classList.add('mira');mostrarPista();resaltar();globo.textContent=V.reintento;vista.dibujar()}
   },'animal'+(errores.has(id)?' mira':''),opciones);
   b.setAttribute('aria-label',textos[id]);b.dataset.opcion=id;botones[id]=b;
   const c=nodo('canvas','','',b);c.setAttribute('aria-hidden','true');dibujos[id]=c;
   nodo('span','',textos[id],b)
  }
  if(m.intentos>0){mostrarPista();resaltar()}else aviso.hidden=true;
  salida(raiz);
  vista={dibujar(){
   const h=altoLamina(),w=Math.min(anchoDe(lam),h*1.6);
   cfg.pintarLamina(lienzoLibreta(cv,w,h),w,h,m,m.intentos>0);
   for(const id of m.opciones){const [cw,ch]=vertical()?[104,78]:[92,66];cfg.pintarOpcion(lienzoLibreta(dibujos[id],cw,ch),cw,ch,id)}
  }};
  vista.dibujar()
 }
 function vistaAcierto(){
  const m=micro(),mo=momento(m),ultimo=m.paso===N-1;
  abrir(cfg.titulo,enLibre()?cerrarLibre:null,cfg.tipo);
  const raiz=raizDe('acierto');
  conversacion(raiz,mo.bien);
  const lam=nodo('div','lamina','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('role','img');cv.setAttribute('aria-label',mo.bien);
  const lado=nodo('div','lado','',raiz);
  if(mo.adulto)nodo('p','leccion adulto',mo.adulto,lado);
  botonSeguir(ultimo?'Ver el final':'Seguir',siguiente,lado);
  salida(raiz);
  const dibujar=(extra)=>{const h=altoLamina(),w=Math.min(anchoDe(lam),h*1.6);cfg.pintarLamina(lienzoLibreta(cv,w,h),w,h,m,false,extra)};
  vista={dibujar};
  dibujar();
  if(cfg.animarAcierto&&!datos.reducir&&typeof requestAnimationFrame==='function'){
   const inicio=performance.now(),paso=ahora=>{
    if(vista?.dibujar!==dibujar)return;
    const avance=cfg.animarAcierto(m,(ahora-inicio)/1000);
    if(avance==null){animacion=0;return}
    dibujar(avance);animacion=requestAnimationFrame(paso)
   };
   animacion=requestAnimationFrame(paso)
  }
 }
 function vistaFin(){
  const l=enLibre();
  abrir(cfg.titulo,l?cerrarLibre:null,cfg.tipo);
  const raiz=raizDe('fin');
  conversacion(raiz,V.cierre);
  const fin=nodo('div','lado final','',raiz);
  if(datos.insignias.includes(V.insignia)){
   const ins=nodo('div','insignia','',fin);
   const c=nodo('canvas','','',ins);c.setAttribute('aria-hidden','true');cfg.pintarInsignia(c,V.insignia,64);
   nodo('p','',(l?'Tu insignia: ':'¡Insignia! ')+insignias[V.insignia],ins)
  }
  const lista=nodo('div','opciones vistas','',fin),dibujos=[];
  for(const mo of V.momentos){
   const d=nodo('div','animal visto','',lista),c=nodo('canvas','','',d);c.setAttribute('aria-hidden','true');dibujos.push([mo.opciones[0][0],c]);
   nodo('span','',cfg.resumen[mo.id],d)
  }
  botonSeguir(l?'Volver a caminar':'Seguir',seguir,fin);
  vista={dibujar(){V.momentos.forEach((mo,i)=>{const [id,c]=dibujos[i];cfg.pintarResumen(lienzoLibreta(c,92,66),92,66,id,mo,micro())})}};
  vista.dibujar()
 }
 const api={
  abrir:empezar,elegir,siguiente,seguir,salir,cerrarLibre,micro,completo,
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
}
