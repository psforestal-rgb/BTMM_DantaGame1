// Partidas de Explora viven en una clave independiente del juego v9. La clave 1 guardaba los capítulos por su
// número; la 2 los guarda por id. La clave 1 nunca se modifica: queda como registro de la versión anterior.
const KEY='huellas.explora.2',KEY_ANTERIOR='huellas.explora.1';
// Capítulos de la clave 1 por número: los seis publicados y el séptimo provisional de la rama de desarrollo.
const RUTAS_ANTERIORES=['despertar','robledal','turbera','carretera','jardinera','paramo','senderos'];
// Capítulos cuyos objetivos cambiaron: una partida que venía en curso empieza ese capítulo desde el inicio.
const OBJETIVOS_NUEVOS=new Set(['carretera','senderos']);
const nuevosDatos=()=>({peques:true,mando:'derecha',sonido:true,voz:false,reducir:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,encuentro:false,ciclo:true,lluvia:true,viento:true,acc:'none',album:[],hechas:[],recuerdo:[],sellos:[],insignias:[],jardinLibre:[],cantoLibre:null,fotoLibre:null,postales:{},barroLibre:null,vigiaLibre:null,conducirLibre:null,comunidadLibre:null,partida:null,paseo:null,libres:0,puntos:0,migrada:false});
let sinGuardar=false;
const datos=nuevosDatos();
// Una ruta jugable en Aventura o como extra (no la de Vida libre).
const rutaDePartida=id=>{const i=typeof id==='string'?indiceRuta(id):-1;return i>=0&&!rutas[i].soloLibre?i:-1};
function leer(){
 try{
  const nueva=localStorage.getItem(KEY),anterior=nueva==null,raw=JSON.parse(nueva??localStorage.getItem(KEY_ANTERIOR)??'{}')||{};
  for(const key in datos)if(typeof datos[key]==='boolean'&&typeof raw[key]==='boolean')datos[key]=raw[key];
  if(['izquierda','derecha','tocar'].includes(raw.mando))datos.mando=raw.mando;
  if(Number.isSafeInteger(raw.libres)&&raw.libres>0)datos.libres=raw.libres;
  // Puntos de convivencia del parque: enteros, nunca negativos.
  if(Number.isSafeInteger(raw.puntos)&&raw.puntos>0)datos.puntos=raw.puntos;
  if(typeof raw.acc==='string'&&Object.hasOwn(ACC_PLACE,raw.acc))datos.acc=raw.acc;
  for(let key of ['album','recuerdo'])if(Array.isArray(raw[key]))datos[key]=[...new Set(raw[key].filter(k=>typeof k==='string'&&Object.hasOwn(fichas,k)))];
  // Capítulos completos: por número en la clave 1 y por id en la 2.
  const id=k=>anterior?(Number.isInteger(k)?RUTAS_ANTERIORES[k]:null):k;
  if(Array.isArray(raw.hechas))datos.hechas=[...new Set(raw.hechas.map(id).filter(k=>rutaDePartida(k)>=0))];
  if(Array.isArray(raw.sellos))datos.sellos=[...new Set(raw.sellos.filter(id=>typeof id==='string'&&esGuarda(id)))];
  if(Array.isArray(raw.insignias))datos.insignias=[...new Set(raw.insignias.filter(id=>typeof id==='string'&&Object.hasOwn(insignias,id)))];
  // Plantas vistas al volver al roble veterano en Vida libre. No tocan la partida de Aventura.
  datos.jardinLibre=plantasValidas(raw.jardinLibre);
  // El concierto del amanecer en Vida libre: práctica y rondas aparte de la partida, sin premios.
  datos.cantoLibre=microConcierto(raw.cantoLibre);
  // Postales de El fotógrafo de la naturaleza: las de Aventura van al álbum; las de Vida libre, con su avance aparte.
  datos.postales=postalesValidas(raw.postales);
  datos.fotoLibre=microFoto(raw.fotoLibre,true);
  // Ronda de Detectives del barro en Vida libre: aparte de la partida y sin premios.
  datos.barroLibre=microBarro(raw.barroLibre);
  // Vigilantes del páramo en Vida libre: también aparte de la partida y sin premios.
  datos.vigiaLibre=microVigia(raw.vigiaLibre);
  // ¡Ahora conducís vos! en Vida libre, con su propio avance.
  datos.conducirLibre=microMomentos(conducirCarretera,raw.conducirLibre);
  // Una comunidad amiga de las dantas en Vida libre, con su trato y sus despedidas aparte.
  datos.comunidadLibre=microComunidad(raw.comunidadLibre);
  const p=raw.partida,ruta=p?id(p.ruta):null,i=rutaDePartida(ruta);
  if(i>=0&&Number.isInteger(p.paso)&&p.paso>=0&&p.paso<=3&&Number.isFinite(p.x)&&Number.isFinite(p.y)){
   if(anterior&&OBJETIVOS_NUEVOS.has(ruta))datos.partida={ruta,paso:0,dir:1,x:rutas[i].inicio[0],y:rutas[i].inicio[1]};
   else datos.partida={ruta,paso:p.paso,dir:p.dir===-1?-1:1,x:clamp(p.x,2,98),y:clamp(p.y,0,98)};
   // Avance del microjuego del capítulo: solo después de los tres hallazgos y con datos reconocibles.
   const m=p.micro,tipo=rutas[i].microjuego;
   if(!anterior&&tipo&&datos.partida.paso===3&&m){
    if(tipo==='concierto'){const c=microConcierto(m);if(c)datos.partida.micro=c}
    else if(tipo==='fotografo'){const f=microFoto(m);if(f)datos.partida.micro=f}
    else if(tipo==='bosque'&&['robles','jardin','hecho'].includes(m.fase))
     datos.partida.micro={fase:m.fase,intentos:Number.isSafeInteger(m.intentos)?clamp(m.intentos,0,99):0,hallados:m.fase==='robles'?[]:plantasValidas(m.hallados)};
    else if(tipo==='barro'){const b=microBarro(m);if(b)datos.partida.micro=b}
    else if(tipo==='vigilantes'){const v=microVigia(m);if(v)datos.partida.micro=v}
    else if(tipo==='conducir'){const v=microMomentos(conducirCarretera,m);if(v)datos.partida.micro=v}
    else if(tipo==='comunidad'){const v=microComunidad(m);if(v)datos.partida.micro=v}
   }
   if(rasgo('carretera',i))datos.partida.y=Math.max(62,datos.partida.y)
  }
  // Último lugar de la danta en Vida libre, con su versión (ver restaurarPaseo en corredor.js).
  datos.paseo=restaurarPaseo(raw.paseo);
  if(anterior&&Object.keys(raw).length)datos.migrada=true
 }catch{sinGuardar=true}
}
/* Avance de Detectives del barro con datos reconocibles, o null. resueltas son las huellas ya acertadas, sin repetir;
   huella y opciones, la ronda abierta (las opciones incluyen la huella); ultima, el lugar de la respuesta anterior;
   evitar, la última huella de la vuelta anterior en Vida libre, para no empezar con la misma. */
function microBarro(m){
 const ids=detectivesBarro.animales.map(a=>a.id),n=detectivesBarro.rondas;
 if(!m||typeof m!=='object'||!['huellas','hecho'].includes(m.fase))return null;
 const resueltas=Array.isArray(m.resueltas)?[...new Set(m.resueltas.filter(k=>ids.includes(k)))].slice(0,n):[];
 const opciones=Array.isArray(m.opciones)?[...new Set(m.opciones.filter(k=>ids.includes(k)))]:[];
 const abierta=ids.includes(m.huella)&&opciones.length>=2&&opciones.length<=3&&opciones.includes(m.huella);
 return {fase:m.fase,resueltas,huella:abierta?m.huella:null,opciones:abierta?opciones:[],
  intentos:Number.isSafeInteger(m.intentos)?clamp(m.intentos,0,99):0,ultima:Number.isSafeInteger(m.ultima)?clamp(m.ultima,-1,2):-1,
  evitar:ids.includes(m.evitar)?m.evitar:null}
}
/* Avance de una actividad de la libreta por momentos (Vigilantes del páramo, ¡Ahora conducís vos!) con datos
   reconocibles, o null. paso es el momento (0 a N; N es el final), resuelto dice si el momento ya se acertó, opciones son
   las de ese momento (con la correcta) y ultima, el lugar de la correcta en el momento anterior. */
function microMomentos(V,m,extra){
 const N=V.momentos.length;
 if(!m||typeof m!=='object'||!['momentos','hecho'].includes(m.fase)||!Number.isSafeInteger(m.paso))return null;
 const paso=clamp(m.paso,0,N),mo=V.momentos[paso],ids=mo?mo.opciones.map(o=>o[0]):[];
 const opciones=Array.isArray(m.opciones)?[...new Set(m.opciones.filter(k=>ids.includes(k)))]:[];
 const valida=!!mo&&opciones.length>=2&&opciones.length<=3&&opciones.includes(ids[0]);
 const r={fase:m.fase,paso,resuelto:valida&&m.resuelto===true,opciones:valida?opciones:[],
  intentos:Number.isSafeInteger(m.intentos)?clamp(m.intentos,0,99):0,ultima:Number.isSafeInteger(m.ultima)?clamp(m.ultima,-1,2):-1};
 // La última elección del momento abierto, si es una de sus opciones.
 if(valida&&opciones.includes(m.eleccion))r.eleccion=m.eleccion;
 return extra?{...r,...extra(m)}:r
}
const microVigia=m=>microMomentos(vigilantesParamo,m);
/* Avance de El concierto del amanecer con datos reconocibles, o null. fase: practica, rondas o hecho. ronda va de 0 a 3
   (3 es el final); orden son las dos especies de las rondas de reconocimiento; secuencia, las llamadas de la última
   ronda (dos o tres, con las dos especies); lados, el orden de las dos tarjetas en cada ronda; respuesta, las aves ya
   tocadas en la secuencia. Si el sorteo guardado no se reconoce, la actividad vuelve a la práctica sin perder nada más. */
function microConcierto(m){
 const ids=conciertoAmanecer.aves.map(a=>a.id),practica={fase:'practica',ronda:0,orden:[],secuencia:[],lados:[],resuelto:false,intentos:0,respuesta:[]};
 if(!m||typeof m!=='object'||!['practica','rondas','hecho'].includes(m.fase))return null;
 if(m.fase==='practica')return practica;
 const par=l=>Array.isArray(l)&&l.length===2&&new Set(l).size===2&&l.every(k=>ids.includes(k));
 const orden=par(m.orden)?[...m.orden]:null;
 const secuencia=Array.isArray(m.secuencia)&&m.secuencia.length>=2&&m.secuencia.length<=3&&m.secuencia.every(k=>ids.includes(k))&&new Set(m.secuencia).size===2?[...m.secuencia]:null;
 const lados=Array.isArray(m.lados)&&m.lados.length===3&&m.lados.every(par)?m.lados.map(l=>[...l]):null;
 if(!orden||!secuencia||!lados)return m.fase==='hecho'?{...practica,fase:'hecho',ronda:3}:practica;
 const ronda=m.fase==='hecho'?3:Number.isSafeInteger(m.ronda)?clamp(m.ronda,0,3):0;
 const respuesta=ronda===2&&Array.isArray(m.respuesta)?m.respuesta.filter(k=>ids.includes(k)).slice(0,secuencia.length-1):[];
 const resuelto=ronda<3&&m.resuelto===true;
 return {fase:m.fase,ronda,orden,secuencia,lados,resuelto,intentos:Number.isSafeInteger(m.intentos)?clamp(m.intentos,0,99):0,respuesta:resuelto?[]:respuesta}
}
/* Una postal de El fotógrafo de la naturaleza, o null: v (versión 1), i (la especie, que debe coincidir con id), centro
   x, y en el lienzo de 960 × 600, zoom z de 1 a 2,5 en pasos de 0,25, instante t en segundos y q si estaba quieta. Se
   ajusta a los mismos límites del visor (explora/fotografo.js), así el cuadro guardado se vuelve a dibujar igual. */
function validarPostal(p,id){
 const i=fotografoNaturaleza.objetivos.findIndex(o=>o.id===id);
 if(i<0||!p||typeof p!=='object'||p.v!==1||p.i!==i||![p.x,p.y,p.z,p.t].every(Number.isFinite))return null;
 const z=clamp(Math.round(p.z/.25)*.25,1,2.5);
 return {v:1,i,x:clamp(p.x,480/z-18,978-480/z),y:clamp(p.y,300/z-18,618-300/z),z,t:clamp(p.t,0,86400),q:p.q===true}
}
function postalesValidas(raw){
 const r={};
 if(raw&&typeof raw==='object')for(const {id} of fotografoNaturaleza.objetivos){const p=validarPostal(raw[id],id);if(p)r[id]=p}
 return r
}
// Avance de El fotógrafo de la naturaleza: fase (fotos o hecho) y las especies ya fotografiadas en esta vuelta. En Vida
// libre también sus postales, que no tocan el álbum de Aventura.
function microFoto(m,libre=false){
 const ids=fotografoNaturaleza.objetivos.map(o=>o.id);
 if(!m||typeof m!=='object'||!['fotos','hecho'].includes(m.fase))return null;
 const r={fase:m.fase,hechas:Array.isArray(m.hechas)?[...new Set(m.hechas.filter(k=>ids.includes(k)))]:[]};
 if(libre)r.postales=postalesValidas(m.postales);
 return r
}
// En El poblado también se guardan la última conducta de cada persona (trato) y qué despedidas ya se animaron.
function microComunidad(m){
 const conductas=new Set(comunidadPoblado.momentos.flatMap(mo=>Object.values(mo.conductas))),quienes=comunidadPoblado.personas;
 return microMomentos(comunidadPoblado,m,m=>{
  const trato={},despedidas={};
  for(const q of quienes){if(conductas.has(m.trato?.[q]))trato[q]=m.trato[q];if(m.despedidas?.[q]===true)despedidas[q]=true}
  return {trato,despedidas}
 })
}
// Claves conocidas de las epífitas, sin repetir y en el orden en que se vieron.
function plantasValidas(lista){
 const ids=bosqueEscondido.plantas.map(p=>p[0]);
 return Array.isArray(lista)?[...new Set(lista.filter(k=>typeof k==='string'&&ids.includes(k)))]:[]
}
leer();
let estado={},juega=false,libre=false,destino=null,pistaT=0,premioT=0,florecer=0,bocado=0,lugarActual='';
// El día inicial se conserva al retomar. El reloj del paseo sigue entre 0 y 84 al guardar.
let diaInicial=0;
const diaDelCerro=()=> (diaInicial+Math.floor(tiempoLibre/CICLO_LIBRE))%3;
let tiempoLibre=0,pendiente=0,espera=0,inactivo=0,avisado=false,libreId=null,finLibre=0,ultimoObjeto=null;
let huellas=[],distPie=0,pie=1,enfocar=false,arrastre=null,pausaAuto=false;
// Vida libre: caminata hacia un lugar del mapa o paseo guiado, pistas ya vistas y cuándo se anunció cada lugar.
let viaje=null;
const pistasVistas=new Set(),anunciados=new Map();
const teclas=new Set(),panel=$('panel');
const fase=()=>rutas[estado.ruta];
const enRiesgo=()=>juega&&!libre&&rasgo('cazador')&&estado.paso===2&&datos.encuentro&&!datos.peques;
function guardar(){
 // Vida libre conserva el lugar, sentido, reloj y tramo del paseo sin tocar Aventura.
 if(juega&&!libre)datos.partida={ruta:rutas[estado.ruta].id,paso:estado.paso,x:estado.x,y:estado.y,dir:estado.dir,...(estado.micro?{micro:estado.micro}:{})};
 if(juega&&libre&&rutas[estado.ruta].id==='parque'){
  const dia=diaDelCerro();
  datos.paseo={v:PASEO_VERSION,...(dia?{dia}:{}),...tramoGuardado(viaje),x:estado.x,y:estado.y,dir:estado.dir,reloj:tiempoLibre%CICLO_LIBRE}
 }
 try{localStorage.setItem(KEY,JSON.stringify(datos));sinGuardar=false}catch{sinGuardar=true}
}
function ganar(id){
 if(!id||!fichas[id]||datos.album.includes(id))return false;
 datos.album.push(id);guardar();premioT=1.2;return true
}
function opcionesLibres(excluir){
 // Nada que buscar del otro lado de una carretera: cruzarla nunca es una meta. En el Cerro la búsqueda queda del mismo
 // lado del camino a Providencia en que está la danta.
 const [a,b]=orillaCamino(),este=estado.x>=b;
 return objetos().filter(o=>o.id!==excluir&&o.base[5]&&o.id!=='par'&&(!rasgo('providencia')||(este?o.base[2]>b:o.base[2]<a)))
}
function retoLibre(){
 const lista=opcionesLibres(libreId);
 libreId=lista[Math.floor(Math.random()*lista.length)]?.id||fase().objetos[0][0]
}
function actual(){
 if(!juega)return null;
 if(!libre)return fase().pasos[estado.paso]||null;
 let o=fase().objetos.find(o=>o[0]===libreId);
 if(!o)return null;
 let ficha=fichas[o[5]],nombre=({puyaParamo:'la puya del páramo',chusqueaParamo:'la chusquea del páramo',casa:'la cabaña',flor:'la dalia',otra:o[1]==='puya'?'la puya':'la flor del colibrí',ave:'el quetzal',avecita:'el quetzal',pizote:'el pizote',hoja:'la hoja del roble',fruto:'la bellota',arbol:'el roble',cojin:'el musgo',poza:'la charca',puya:'la puya',canas:'la chusquea',par:'la otra danta',macolla:'la chusquea',baya:'el arbusto con frutos',jardin:'la dalia del jardín',cerco:'el arbusto del cerco',animal:'el perezoso',viaje:'las semillas',retoño:'el brote',fruta:'los frutos',mirador:'el mirador'})[o[0]]||ficha?.[0]||'el paisaje';
 return [o[0],'Buscá '+nombre.toLowerCase(),'Encontrá '+nombre.toLowerCase(),ficha?.[2]||'Observá el paisaje.',ficha?.[2]||'¡Bien!']
}
let audio=null,enAguaAntes=false;
function prepararSonido(){
 if(!datos.sonido)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!audio&&AC)audio=new AC();
  if(audio?.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
// Sonidos de ambiente y confirmación sintetizados localmente. Sin música ni muestras externas.
function efecto(tipo){
 if(!datos.sonido||!audio||audio.state!=='running')return;
 try{
  const t=audio.currentTime;
  if(tipo==='hojas'||tipo==='agua'){
   let dur=tipo==='agua'?.46:.22;
   let buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*dur),audio.sampleRate),a=buf.getChannelData(0);
   for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*Math.sin(Math.PI*j/a.length)*.048;
   const src=audio.createBufferSource(),f=audio.createBiquadFilter();src.buffer=buf;f.type='lowpass';f.frequency.value=tipo==='agua'?700:2600;src.connect(f);f.connect(audio.destination);src.start(t);return
  }
  let b=audio.createOscillator(),v=audio.createGain();b.connect(v);v.connect(audio.destination);
  // foto: dos notas cortas que suben; resta: una nota que baja. Suaves, porque pueden repetirse.
  let p=tipo==='ave'?[1650,3150,.135]:tipo==='pista'?[650,870,.145]:tipo==='foto'?[880,1320,.12]:tipo==='resta'?[420,250,.26]:[365,735,.193];
  b.frequency.setValueAtTime(p[0],t);b.frequency.exponentialRampToValueAtTime(p[1],t+p[2]*.56);
  b.frequency.exponentialRampToValueAtTime(p[1]*.82,t+p[2]);v.gain.value=0;v.gain.linearRampToValueAtTime(.044,t+.025);v.gain.exponentialRampToValueAtTime(.0001,t+p[2]);b.start(t);b.stop(t+p[2]+.01)
 }catch{}
}
function voz(msg){
 if(!datos.voz)return;
 try{speechSynthesis.cancel();const frase=new SpeechSynthesisUtterance(msg);frase.lang='es-CR';frase.rate=.92;speechSynthesis.speak(frase)}catch{}
}
function aviso(texto='',t=3.3,leer=false){
 $('aviso').textContent=texto;$('aviso').hidden=!texto;pendiente=texto?t:0;
 if(leer&&texto)voz(texto)
}
// Nombre del lugar donde está la danta: en el parque y en el Cerro cambia por ambiente sin pausa ni menú.
function ambienteActual(){
 const amb=terreno().ambientes;
 return amb?amb.find(a=>estado.x<a.hasta)||amb.at(-1):null
}
function nombreLugar(){return ambienteActual()?.nombre||fase().nombre}
function actualizarMeta(hablar=false){
 const r=fase(),prefijo=libre?'Vida libre':r.aventura?String(r.aventura):'Ruta extra';
 let p=actual(),titulo=prefijo+' · '+(libre?nombreLugar():r.nombre)+(rasgo('visitantes')?' · '+datos.puntos+' puntos':'');
 $('lugar').textContent=titulo;
 let texto=p?p[datos.peques?1:2]:'¡Tramo completo!';
 if(enRiesgo())texto='Hay un cazador. Refugiate bajo el roble.';
 $('tarea').textContent=texto;$('avance').innerHTML=libre?'':[0,1,2].map(i=>'<i class="'+(i<estado.paso?'ok':i===estado.paso?'hoy':'')+'"></i>').join('');
 $('avance').setAttribute('aria-label',libre?'Exploración libre':Math.min(estado.paso,3)+' de 3 hallazgos');
 if(hablar)voz(texto)
}
function soltarEntrada(){arrastre=null;teclas.clear();player.vx=player.vy=0}
function pararPaso(){soltarEntrada();destino=null;viaje=null;botonDetener()}
function dejarControl(){centrarPalanca();pararPaso()}
function restablecer(){
 dejarControl();huellas=[];enfocar=false;$('observar').classList.remove('activo');
 pistaT=premioT=bocado=espera=florecer=inactivo=finLibre=tiempoLibre=0;pistasVistas.clear();anunciados.clear();
 ultimoObjeto=null;avisado=false;libreId=null;enAguaAntes=false;aviso();resetDantaExpressions();gestureMode=datos.reducir?'off':'auto'
}
const esTutorial=()=>rutas[estado.ruta].id==='despertar'&&!estado.paso;
const limites=()=>rutas[estado.ruta].limites||[2,98];
// Un toque no lleva a la danta hasta el borde mismo del mundo.
const limitesToque=()=>rutas[estado.ruta].toque||[3,97];
function iniciar(n=0,modoLibre=false,continuar=false){
 prepararSonido();cerrar();if(juega&&!libre)guardar();
 // Vida libre conserva su reloj al cambiar de lugar y al volver a una partida guardada.
 let reloj=juega&&libre&&modoLibre?tiempoLibre:0;
 libre=modoLibre;juega=true;
 const p=rutas[n].inicio;
 if(continuar&&datos.partida)estado={...datos.partida,ruta:rutaDePartida(datos.partida.ruta)};
 else if(libre&&rutas[n].id==='parque'&&datos.paseo){const {x,y,dir}=datos.paseo;estado={ruta:n,paso:0,x,y,dir};reloj=datos.paseo.reloj}
 else estado={ruta:n,x:p[0],y:p[1],paso:0,dir:1};
 diaInicial=libre&&rutas[n].id==='parque'?(datos.paseo?.dia||0):0;
 restablecer();tiempoLibre=reloj;if(libre)retoLibre();lugarActual=nombreLugar();
 $('inicio').hidden=true;$('hud').hidden=false;
 reajustar();reiniciarSector();actualizarMeta(true);
 if(libre&&enCerro()&&(viaje=recuperarViaje(datos.paseo?.tramo))){
  for(const e of viaje.etapas.slice(0,viaje.i))pistasVistas.add(e.id);
  botonDetener();pintar();pausar();return
 }
 guardar();canvas.focus({preventScroll:true});
 if(estado.paso===3&&!libre){cierre();return}
 if(libre&&rutas[n].id==='paramo')aviso(datos.mando==='tocar'?'Tocá lo que querás explorar. Tocá una bahía para jugar con Visera.':'Mové la palanca para explorar. En la pausa está Vigilantes del páramo.',5.8);
 else if(libre&&rutas[n].id==='poblado')aviso('Recorré el poblado por el sendero. En el roble y en la pausa está la libreta de Gorro.',5.8);
 else if(libre&&rutas[n].id==='carretera')aviso('Explorá del lado del bosque. En el roble grande y en la pausa está ¡Ahora conducís vos!',5.8);
 else if(libre)aviso(datos.mando==='tocar'?'Tocá lo que querás explorar. Cambiá de lugar desde la pausa.':'Mové la palanca para explorar. Podés cambiar de lugar en la pausa.',5.8);
 else if(esTutorial())aviso(datos.mando==='tocar'?'Tocá el paisaje para caminar.':'Mové la palanca para caminar.',5.2);
 else if(sinGuardar)aviso('El avance queda solo en esta pestaña.',5.6);
 pintar()
}
// Después de los tres hallazgos: el microjuego del capítulo si lo tiene y falta, y luego la decisión final.
function cierre(){
 // En Los senderos, El fotógrafo de la naturaleza también reemplaza la pregunta final.
 // Los microjuegos llegan después de la portada: si todavía no están, el cierre espera su llegada.
 if(fase().microjuego&&!microjuegosListos){alListos(cierre);return}
 if(fase().microjuego==='fotografo'){if(estado.micro?.fase!=='hecho')fotografo.abrir();else completar();return}
 // En El despertar, El concierto del amanecer reemplaza la pregunta final: al terminarlo se cierra el capítulo.
 if(fase().microjuego==='concierto'){if(estado.micro?.fase!=='hecho')concierto.abrir();else completar();return}
 if(fase().microjuego==='bosque'&&estado.micro?.fase!=='hecho'){bosque.abrir();return}
 if(fase().microjuego==='barro'&&estado.micro?.fase!=='hecho'){barro.abrir();return}
 if(fase().microjuego==='vigilantes'&&estado.micro?.fase!=='hecho'){vigilantes.abrir();return}
 // En La carretera la decisión de la velocidad va dentro de la actividad: al terminarla se cierra el capítulo.
 if(fase().microjuego==='conducir'){if(estado.micro?.fase!=='hecho')conducir.abrir();else completar();return}
 // En El poblado la última situación es la pregunta final: al terminar la actividad se cierra la aventura.
 if(fase().microjuego==='comunidad'){if(estado.micro?.fase!=='hecho')comunidad.abrir();else completar();return}
 pregunta()
}
// El barro limpio de la turbera: en Vida libre abre Detectives del barro; en Aventura espera a los tres hallazgos.
const esBarro=o=>!!o&&o.k==='barro'&&(rutas[estado.ruta].id==='turbera'||libre&&enCerro());
// En Vida libre el roble veterano del parque abre El jardín del roble. El capítulo 2 conserva sus límites.
const esVeterano=o=>libre&&!!o&&o.k==='robleVeterano'&&rutas[estado.ruta].id==='parque';
// En Vida libre la libreta de un lugar se abre desde su árbol: el roble del refugio de La carretera, al sur del asfalto,
// abre ¡Ahora conducís vos!, y el roble de la salida de El poblado, Una comunidad amiga de las dantas.
// En el Cerro el refugio de La carretera es refugioVia y el roble de la salida del poblado, robleSalida.
const libretaDe=o=>{
 const n=libre&&!!o?{carretera:{espera:'conducir'},poblado:{roble:'comunidad'},parque:{refugioVia:'conducir',robleSalida:'comunidad'}}[rutas[estado.ruta].id]?.[o.id]:null;
 return n?{abrir:m=>alListos(()=>({conducir,comunidad})[n].abrir(m))}:null
};
function casa(){
 guardar();cerrar();juega=false;libre=false;restablecer();
 $('inicio').hidden=false;$('hud').hidden=true;menuInicio();escenario();pintar()
}
function nivel(peques){datos.peques=peques;guardar();menuInicio();if(juega)actualizarMeta()}
function olfato(){
 if(!actual()||espera>0)return;
 prepararSonido();efecto('pista');pistaT=datos.peques?8:5;inactivo=0;avisado=true;
 // La pista siempre se entrega. Solo se anima si no interrumpe otro gesto.
 iniciarGestoDanta('olfatear');
 aviso(actual()[3],pistaT,true)
}
function cerca(o){
 let dx=X(estado.x)-o.x,dy=Y(estado.y)-o.y;
 return Math.hypot(dx,dy*.93)<Math.max(S*32,Math.min(48*S,o.w*.34))
}
function encontrar(mx,my){
 let mejor=null,n=Infinity;
 for(const o of objetos()){
  if((o.id==='ave'||o.id==='otra')&&tocaAve(o,mx,my))return o;
  // La charca y el barro de la turbera se tocan sobre su centro visible (cy), con la elipse de su zona.
  const zona=o.cy!=null,charca=zona&&o.k==='agua';
  const ancho=Math.max(24,o.w*(charca?.36:zona?.44:.53)),alto=Math.max(24,o.h*(charca?.36:zona?.4:.575));
  const rx=(mx-(o.cx??o.x))/ancho,ry=(my-(o.cy??o.y-o.h*.465))/alto;
  if(Math.abs(rx)>1.04||Math.abs(ry)>1.08)continue;
  let valor=rx*rx+.73*ry*ry;
  if(o.id==='animal'||o.id==='ave')valor-=.25;
  if(valor<n){mejor=o;n=valor}
 }
 return mejor
}
function observar(){
 if(!juega||espera>0||panel.open)return;
 enfocar=!enfocar;$('observar').classList.toggle('activo',enfocar);
 if(enfocar){dejarControl();aviso('Tocá una planta o un animal para mirarlo de cerca.',7,true)}
 else aviso()
}
function inspeccion(o){
 enfocar=false;$('observar').classList.remove('activo');aviso();
 if(esVeterano(o)){dejarControl();alListos(()=>bosque.abrir('libre'));return}
 if(libretaDe(o)){dejarControl();libretaDe(o).abrir('libre');return}
 if(esBarro(o)){barroTocado();return}
 if(!o){aviso('Probá con las hojas, las flores o un animal.');return}
 if(o.base[5]&&['ave','avecita','pizote','animal','par'].includes(o.id))ganar(o.base[5]);
 cercaDe(o)
}
// En El poblado las personas, la casa y la soda se miran desde el sendero: tocarlas no lleva a la danta hasta ellas.
function sinAcercarse(o){
 const poblado=idEscena()==='poblado',cerro=libre&&enCerro();
 if(!poblado&&!cerro)return '';
 return {vecina:'La vecina trabaja en su huerta. La danta le da espacio y sigue por el sendero.',
  turista:'La visita mira desde la soda. La danta sigue por el sendero.',
  ...(poblado?{casa:'El perro y el gato están en casa. La danta pasa por fuera.',casa2:'La soda es de la gente. La danta sigue por el sendero.'}:
   {casaCerro:'El perro y el gato están en casa. La danta pasa por fuera.',soda:'La soda es de la gente. La danta sigue por el sendero.'})}[o.id]||''
}
// Un toque sobre una bahía del páramo, en el Cerro, abre Vigilantes del páramo. Las abscisas y ordenadas son del terreno.
function bahiaCerro(px,py){
 const u=(px-X(0))/uX(),v=(py-Y(0))/uY();
 const e=estira();
 return planoCerro.bahias.some(([a,b,m,n])=>{const c=(a+b)/2,r=((b-a)/2+.8)/e;return u>=c-r&&u<=c+r&&v>=m-3&&v<=n+.8})
}
function ir(px,py,tocar,objetivo=null){
 if(!juega||panel.open||espera>0)return;
 const o=tocar?(objetivo??encontrar(px,py)):null;
 if(!o&&idEscena()==='paramo'&&py<rect.y){dejarControl();if(tocar)bahiaTocada(px,py);return}
 if(!o&&tocar&&libre&&enCerro()&&bahiaCerro(px,py)){dejarControl();alListos(()=>vigilantes.abrir('libre'));return}
 if(viaje){viaje=null;botonDetener()}
 if(o&&sinAcercarse(o)){dejarControl();enfocar=false;$('observar').classList.remove('activo');aviso(sinAcercarse(o),3.8);return}
 if(enfocar){inspeccion(o);return}
 if(o&&['pizote','animal','ave','avecita','par'].includes(o.id)){
  dejarControl();
  if(libre&&actual()?.[0]===o.id){llegada(o);return}
  inspeccion(o);return
 }
 const [x0,x1]=limites(),[t0,t1]=limitesToque();
 let x=clamp((px-rect.x+cam.x)/uX(),Math.max(t0,x0),Math.min(t1,x1)),y=clamp((py-rect.y+cam.y)/uY(),1,98);
 if(o){x=o.base[2];y=o.base[3]}
 if(rasgo('carretera')&&y<61){
  if(tocar)aviso('La carretera es peligrosa. Quedate del lado del bosque.',4.2);
  dejarControl();return
 }
 ultimoObjeto=null;destino={x,y,id:o?.id||null};
 if(esTutorial()&&pendiente>0&&!pistaT)aviso()
}
// La danta nunca entra a la Interamericana: en el parque se queda al sur de su orilla y en la carretera del lado del bosque.
function evitarVía(y){
 if(rasgo('interamericana'))return clamp(y,terreno().limiteDanta,99);
 if(rasgo('carretera'))return clamp(y,62,99);
 return clamp(y,0,99)
}
function llegada(o){
 if(!o||espera>0||panel.open)return;
 const p=actual();
 if(!p)return;
 const id=o.id;
 ultimoObjeto=id;pararPaso();inactivo=0;
 if(!libre&&estado.paso===2)centrarPalanca();
 if(esVeterano(o)){
  if(p[0]===id)acertar(o);
  alListos(()=>bosque.abrir('libre'));return
 }
 if(libretaDe(o)){
  const act=libretaDe(o);
  if(p[0]===id)acertar(o);
  act.abrir('libre');return
 }
 if(esBarro(o)){barroTocado();return}
 if(p[0]!==id){
  if(libre&&o.base[5]){
   ganar(o.base[5]);aviso(fichas[o.base[5]][0]+' · '+fichas[o.base[5]][2],5.3);return
  }
  const alternativa={arbusto:'Este arbusto tiene ramas y hojas pequeñas.',hojas:'Mirá las hojas divididas. A esta dalia le faltan las flores.',bayas:'Son frutos, pero no tienen cúpula.',roseta:'Las hojas de la puya salen de un mismo centro.',bambu:'Son cañas con nudos. Buscá otra forma.',dalia2:'¡Esta tiene un botón cerrado! Buscá la de tres flores.'};
  if(rasgo('colibri')&&p[0]==='otra'&&id==='flor'){aviso('¡Esa ya la viste! Buscá su compañera.');return}
  aviso(alternativa[o.k]||'Mirá bien la pista. Podés tocar la nariz para olfatear.',3.5);return
 }
 acertar(o)
}
/* La franja de la Interamericana en el páramo queda sobre la zona de juego: la danta nunca camina hacia ella. Una bahía es
   el punto seguro de observación: en Vida libre abre Vigilantes del páramo; en Aventura, Visera espera a los tres hallazgos. */
function bahiaTocada(px,py){
 const {bahias,u}=viaParamo(),b=bahias.find(b=>Math.abs(px-b.x)<b.medio+10*u&&py>b.orilla-24*u&&py<b.fondo+12*u);
 if(!b){aviso('La danta se queda en el páramo, lejos de la carretera.',3.6);return}
 if(libre){alListos(()=>vigilantes.abrir('libre'));return}
 aviso(estado.paso<3?'Desde la bahía la familia mira con binoculares. Visera te espera después de los tres hallazgos.':'Desde la bahía la familia mira con binoculares.',4.6)
}
function barroTocado(){
 if(libre){dejarControl();alListos(()=>barro.abrir('libre'));return}
 aviso('Este barro guarda huellas. Lo vas a mirar con la guardaparque después de los tres hallazgos.',4.6)
}
function acertar(o){
 const paso=actual();
 if(!paso)return;
 let obtenido=ganar(o.base[5]);premioT=1.2;efecto(o.id==='poza'?'agua':o.id==='otra'?'ave':'acierto');
 if(rasgo('carretera')&&o.id==='canas'){bocado=1.2;dantaFace.chewStart=dantaFace.clock;ganar('danta')}
 if(rasgo('germinar')&&o.id==='viaje')florecer=datos.reducir?0:1.4;
 if(o.id==='poza')bocado=1.2;
 pistaT=0;avisado=false;inactivo=0;
 if(libre){
  datos.libres++;finLibre=1.5;
  retoLibre();
  espera=.4;aviso((obtenido?'¡Lámina nueva! ':'')+fichas[o.base[5]][0],2.6);actualizarMeta()
 }else{
  estado.paso++;
  aviso(paso[4],datos.peques?4.8:4.1,estado.paso===3);
  espera=estado.paso===3?1.9:.42;
  actualizarMeta();
  if(datos.voz&&estado.paso<3)voz(paso[4]+' '+$('tarea').textContent)

 }
 guardar()
}
// Al pasar de un ambiente a otro cambia el nombre del lugar; la danta sigue caminando. No se reinicia nada: la misma
// partida, el mismo reloj, la misma cámara y las mismas visitas. El nombre se anuncia al cambiar, nunca dos veces
// seguidas si la danta va y vuelve sobre el límite.
function cambioDeLugar(){
 const nombre=nombreLugar();
 if(nombre===lugarActual)return;
 lugarActual=nombre;
 // Al cruzar el camino a Providencia, una búsqueda que quedó del otro lado se cambia por una de este lado.
 if(libre&&enCerro()){
  const o=fase().objetos.find(o=>o[0]===libreId),[a,b]=orillaCamino();
  if(o&&(estado.x>=b?o[2]<a:o[2]>b))retoLibre()
 }
 actualizarMeta();
 const antes=anunciados.get(nombre);
 if(libre&&pendiente<=0&&!(antes>=tiempoLibre-20)){aviso(nombre,2.2);anunciados.set(nombre,tiempoLibre)}
}
/* Caminar hasta un lugar elegido en el mapa o recorrer el paseo guiado. La danta camina: nunca salta. Si viene un carro por
   el lastre, espera en la orilla y sigue. La palanca, un toque, el teclado o Detener devuelven el control al instante. */
function irA(id){
 const a=ambientesCerro.find(h=>h.id===id);
 if(!a||!libre||!enCerro())return false;
 dejarControl();viaje={etapas:[a],i:0,guiado:false,parada:0};botonDetener();
 aviso('Vamos hacia '+a.nombre.replace(/^El /,'el ').replace(/^La /,'la ').replace(/^Los /,'los ')+'.',2.6);
 return true
}
function paseoGuiado(){
 if(!libre||!enCerro())return false;
 dejarControl();viaje={etapas:etapasPaseo(estado.x),i:0,guiado:true,horizontal:ancho,parada:0};botonDetener();
 aviso('Paseo guiado. Podés tomar el control cuando quieras.',3.4);
 return true
}
function detenerViaje(){
 if(!viaje)return;
 viaje=null;destino=null;botonDetener();guardar();aviso('El paseo se detuvo. La danta espera tu señal.',2.8)
}
// Detener va 6 px bajo la tarea, aunque esta ocupe dos líneas a 320 px.
function botonDetener(){const b=$('detener'),m=$('meta').getBoundingClientRect?.();if(!b)return;b.hidden=!viaje;if(viaje&&m)b.style.top=m.bottom+6+'px'}
if(typeof ResizeObserver==='function')new ResizeObserver(()=>viaje&&botonDetener()).observe($('meta'));
function avanzarViaje(dt){
 if(!viaje)return;
 const e=viaje.etapas[viaje.i];
 if(!e){viaje=null;botonDetener();return}
 if(viaje.parada>0){viaje.parada-=dt;return}
 const lejos=Math.hypot((e.x-estado.x)*uX(),(e.y-estado.y)*uY());
 if(lejos<Math.max(6,6*S)){
  // Llegó: una sola pista por lugar en este paseo y una breve parada si el paseo sigue.
  destino=null;
  // Con Reducir el movimiento la cámara salta por tramos. En una parada del paseo da un solo salto al mismo encuadre
  // en el que se detiene la cámara que se desliza, para que la torre o el quetzal queden a la vista sin movimiento.
  if(datos.reducir&&viaje.guiado)centrarCamara(60,true);
  if(!pistasVistas.has(e.id)){pistasVistas.add(e.id);aviso(e.nombre+' · '+e.pista,4.2)}
  else aviso(e.nombre,2.2);
  viaje.i++;viaje.parada=viaje.i<viaje.etapas.length?2:0;
  if(viaje.i>=viaje.etapas.length){viaje=null;botonDetener();guardar()}
  return
 }
 if(!destino)destino={x:e.x,y:e.y,id:null}
}
function caminar(dt){
 let dx=0,dy=0,paso=Math.min(540,Math.max(165,239*S))*dt,objetivo=null;
 let x=X(estado.x),y=Y(estado.y),llego=false;
 let vx=Number(teclas.has('ArrowRight')||teclas.has('d'))-Number(teclas.has('ArrowLeft')||teclas.has('a'));
 let vy=Number(teclas.has('ArrowDown')||teclas.has('s'))-Number(teclas.has('ArrowUp')||teclas.has('w'));
 if((mando.dedo!==null||vx||vy)&&viaje){viaje=null;botonDetener()}
 if(mando.dedo!==null){
  destino=null;dx=mando.x*paso;dy=mando.y*paso;
 }else if(vx||vy){destino=null;const d=Math.hypot(vx,vy);dx=vx/d*paso;dy=vy/d*paso}
 else if(destino){
  const dest=destino,ox=X(dest.x)-x,oy=Y(dest.y)-y,d=Math.hypot(ox,oy);
  objetivo=dest.id?objetos().find(o=>o.id===dest.id):null;
  const freno=objetivo&&objetivo.k!=='agua'?Math.min(objetivo.w*.26+S*12,35*S):0;
  const moverse=clamp(d-freno,0,paso);
  dx=moverse*ox/(d||1);dy=moverse*oy/(d||1);
  if(d<=freno+paso+.1){destino=null;llego=true}
 }
 const ax=estado.x,ay=estado.y,[x0,x1]=limites();
 estado.x=clamp(ax+dx/uX(),x0,x1);estado.y=evitarVía(ay+dy/uY());
 frenarEnCamino(ax);cambioDeLugar();
 dx=X(estado.x)-x;dy=Y(estado.y)-y;
 if(Math.abs(dx)>.1)estado.dir=Math.sign(dx);
 player.vx=dx/dt;player.vy=dy/dt;updateDantaGait(dt,dx/S,dy/S);
 // Misma charca que dibuja paisaje.js: al salir del agua, la danta se sacude una vez y suena el agua. Cuenta como
 // mojada cuando entró de verdad (nivel sobre 0,2); así, caminar por la orilla no repite la sacudida.
 const nivelAgua=nivelCharca();
 if(enAguaAntes&&nivelAgua===0){enAguaAntes=false;if(sacudirDanta()){bocado=0;efecto('agua')}}
 else if(nivelAgua>.2)enAguaAntes=true;
 const mov=Math.hypot(dx,dy);
 if(mov>.1){
  inactivo=0;distPie+=mov;if(distPie>18*S){
   distPie=0;pie=-pie;if(!datos.reducir)huellas.push({x:ax,y:ay+.84*pie,a:Math.atan2(dy,dx),vida:1})
  }
 }
 if(llego&&objetivo){estado.dir=objetivo.x>=X(estado.x)?1:-1;llegada(objetivo)}
 else if(!destino&&mov>.001){
  const objs=objetos(),o=objs.find(x=>x.id===actual()?.[0]&&cerca(x))||objs.find(x=>cerca(x)&&['pizote','ave','animal','avecita'].includes(x.id));
  if(!o)ultimoObjeto=null;
  else if(o.id!==ultimoObjeto){
   if(o.id===actual()?.[0])llegada(o);
   else {ultimoObjeto=o.id;ganar(o.base[5]);aviso('¡Descubriste '+fichas[o.base[5]][0].toLowerCase()+'!',3)}
  }
 }
}
function avanzar(dt){
 if(panel.open)return;
 tiempo+=dt;
 if(juega)avanzarPartida(dt);
 // Usar la velocidad y el bocado de este mismo paso, incluso al arrancar con la palanca.
 updateDantaExpressions(dt);
}
function avanzarPartida(dt){
 if(libre)tiempoLibre+=dt;
 for(let h of huellas)h.vida-=dt*.7;
 huellas=huellas.filter(h=>h.vida>0);bocado=Math.max(0,bocado-dt);
 premioT=Math.max(0,premioT-dt);florecer=Math.max(0,florecer-dt);pistaT=Math.max(0,pistaT-dt);
 if(pendiente>0&&(pendiente-=dt)<=0){
  aviso();if(enfocar){enfocar=false;$('observar').classList.remove('activo')}
 }
 if(espera>0){
  if((espera-=dt)<=0&&estado.paso===3&&!libre){cierre();return}
  return
 }
 if(!libre&&estado.paso===3){cierre();return}
 if(!enfocar){avanzarViaje(dt);caminar(dt)}
 centrarCamara(dt);avanzarSector(dt);
 // El arte del tramo siguiente se pide antes de llegar (corredor.js).
 if(libre)prepararCerro();
 inactivo+=dt;
 if(datos.peques&&!avisado&&inactivo>9&&!pendiente&&!enfocar&&!libre){olfato()}
 if(finLibre>0)finLibre-=dt
}

canvas.addEventListener('pointerdown',e=>{
 if(!juega||panel.open||espera>0||!e.isPrimary||mando.dedo!==null)return;
 e.preventDefault();prepararSonido();canvas.setPointerCapture?.(e.pointerId);
 // Al levantar el dedo el ave ya puede estar lejos. Guardar solo su id,
 // sin dar premios ni iniciar la caminata antes de confirmar el toque.
 const ave=libre&&enCerro()?objetos().find(o=>(o.id==='ave'||o.id==='otra')&&tocaAve(o,e.clientX,e.clientY))?.id:null;
 arrastre={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false,ave}
});
canvas.addEventListener('pointermove',e=>{
 if(!arrastre||e.pointerId!==arrastre.id||enfocar)return;
 if(!arrastre.drag&&Math.hypot(e.clientX-arrastre.x,e.clientY-arrastre.y)<8)return;
 arrastre.drag=true;if(datos.mando==='tocar')ir(e.clientX,e.clientY,false)
});
canvas.addEventListener('pointerup',e=>{
 if(!arrastre||e.pointerId!==arrastre.id)return;
 const tap=!arrastre.drag;
 const ave=tap&&arrastre.ave&&Math.hypot(e.clientX-arrastre.x,e.clientY-arrastre.y)<8?
  objetos().find(o=>o.id===arrastre.ave):null;
 arrastre=null;
 if(datos.mando==='tocar'||enfocar){ir(e.clientX,e.clientY,tap,ave);return}
 // Con palanca, un toque en el campo nunca deja una caminata pendiente.
 if(!tap)return;
 const o=ave??encontrar(e.clientX,e.clientY);
 if(!o)return;
 if(['pizote','animal','ave','avecita','par'].includes(o.id)||sinAcercarse(o)){
  ir(e.clientX,e.clientY,true,o)
 }else if(cerca(o))llegada(o);
 else aviso('Acercate con la palanca o usá los binoculares.',2.8)

});
for(const evento of ['pointercancel','lostpointercapture'])canvas.addEventListener(evento,e=>{
 if(e.pointerId===arrastre?.id){arrastre=null;if(!viaje)dejarControl()}
});
const dirs=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','w','a','s','d'];
window.addEventListener('keydown',e=>{
 if(!juega||panel.open||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(dirs.includes(k)){e.preventDefault();teclas.add(k);prepararSonido();return}
 if(e.repeat)return;
 if(k==='Escape'||k==='p')pausar();
 if(k==='h')olfato();
 if(k==='b')mostrarAlbum();
 if(k===' '&&document.activeElement?.tagName!=='BUTTON'){
  e.preventDefault();const cercano=objetos().sort((a,b)=>Math.hypot(a.x-X(estado.x),a.y-Y(estado.y))-Math.hypot(b.x-X(estado.x),b.y-Y(estado.y)))[0];
  if(cercano&&cerca(cercano))inspeccion(cercano);else olfato()
 }
});
window.addEventListener('keyup',e=>teclas.delete(e.key.length===1?e.key.toLowerCase():e.key));
// La entrada manual pertenece a la pantalla anterior. La ruta está en coordenadas del mundo.
// La palanca se carga después de este archivo: un cambio de foco o de tamaño mientras carga la página no debe romperla.
function soltarPantalla(){if(typeof centrarPalanca==='function')centrarPalanca();soltarEntrada();if(!viaje)destino=null}
function interrumpir(oculta=false){
 soltarPantalla();if(microjuegosListos)concierto.detener();
 if(datos.voz)window.speechSynthesis?.cancel();
 // El foco y la visibilidad pueden cambiar en cualquier orden. Se conserva el panel que ya esté abierto.
 if(juega&&listo&&!panel.open&&(oculta||viaje))pausar();
 else if(juega||oculta)guardar()
}
window.addEventListener('blur',()=>interrumpir());
window.addEventListener('pagehide',()=>interrumpir(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrumpir(true)});
window.addEventListener('online',cargarMicrojuegos);
window.addEventListener('online',recursos.reintentar);
window.addEventListener('resize',()=>{
 soltarPantalla();
 reajustar();
 if(microjuegosListos){bosque.reajustar();barro.reajustar();vigilantes.reajustar();conducir.reajustar();comunidad.reajustar();concierto.reajustar();fotografo.reajustar()}
});
let anterior=0,autoT=0;
function cuadro(ms){
 const dt=Math.min(.35,(ms-anterior)/1000);
 if(dt>=(datos.reducir?.029:.013)){
  anterior=ms;
  if(!panel.open){
   // Paso corto de física incluso en un dispositivo que dibuja pocos cuadros.
   const n=Math.max(1,Math.ceil(dt*40));
   for(let j=0;j<n&&!panel.open;j++)avanzar(dt/n);
   pintar();autoT+=dt;if(juega&&autoT>5){guardar();autoT=0}}
 }
 requestAnimationFrame(cuadro)
}
function listoYa(){
 const sp=charSprite('danta');dantaSprite={canvas:sp.canvas,width:104,height:80};
 listo=true;resetDantaExpressions();menuInicio();reajustar();$('jugar').disabled=false;requestAnimationFrame(cuadro);precalentarDanta();
 cargarMicrojuegos()
}
/* Los ocho guiones de los microjuegos (libreta.js y las siete actividades) no frenan la portada: index.html los nombra
   con data-diferido y se piden aquí, uno tras otro en ese orden, apenas la portada está lista. Si alguien abre una
   actividad antes de que lleguen, la acción espera y se avisa. Si falla la red, se sigue desde el que faltó al volver
   la conexión, sin repetir los que ya se ejecutaron. */
let microjuegosListos=false,microCargando=false,microHechos=0;
const esperanMicro=[];
function cargarMicrojuegos(){
 if(microjuegosListos||microCargando)return;
 const lista=[...document.querySelectorAll?.('script[data-diferido]')||[]].map(s=>s.getAttribute('src'));
 const siguiente=()=>{
  if(microHechos>=lista.length){microCargando=false;microjuegosListos=true;for(const fn of esperanMicro.splice(0))fn();return}
  const e=document.createElement('script');e.src=lista[microHechos];
  e.onload=()=>{microHechos++;siguiente()};
  e.onerror=()=>{e.remove();microCargando=false;if(esperanMicro.length&&juega)aviso('Sin conexión. La actividad se abre al volver la red.',4)};
  document.head.appendChild(e)
 };
 microCargando=true;siguiente()
}
function alListos(fn){
 if(microjuegosListos)return fn();
 if(juega)aviso('Un momento: preparando la actividad.',2.5);
 // Desde un menú se muestra la espera; si la persona la cierra, no se abre nada después.
 else if(listo){abrir('Un momento',cerrar,'esperaMicro');parrafo('Preparando…','meta centro');const pedida=fn;fn=()=>{if(panel.open&&vista==='esperaMicro')pedida()}}
 if(!esperanMicro.includes(fn))esperanMicro.push(fn);
 cargarMicrojuegos()
}

