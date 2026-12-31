const vectores={
 hoja:'<path d="M20 3Q2 3 5 15c2 8 16 5 15-12ZM3 22 15 10M11 14v-4m0 4h5"/>',
 camaraAlbum:'<path d="M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/><path d="M18 10h.3"/>',

 play:'<path fill="currentColor" d="M7 4v16l13-8Z"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15M15 6v15"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15M5 9l3 1m8 0 3-1"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6m3-10q6 7 0 14"/>',
 silent:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6"/>',
 settings:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.6"/><path stroke-width="3" d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 19l-1.5-1.5M19 5l-1.5 1.5M5 19l1.5-1.5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 sniff:'<path d="M3 15c0-6 6-8 9-8 5 0 9 4 9 8 0 5-5 6-9 6-6 0-9-2-9-6Z"/><path stroke-width="3" d="M8 14v2m8-2v2"/><path d="m5 6-2-2m9 0V1m7 5 2-2"/>',
 bino:'<circle cx="6" cy="15" r="4.5"/><circle cx="18" cy="15" r="4.5"/><path d="m2 13 3-8q2-2 5 0l.5 10m3 0L14 5q3-2 5 0l3 8m-11-2h2m-3-3h4"/>',
 hat:'<path d="M7 13q-1-9 5-9c4 0 5 3 5 9m-10 0q-12 4 5 6 17-2 5-6c-3 1-7 1-10 0Zm1-4q4 2 8 0"/>',
 home:'<path d="m2 11 10-9 10 9m-17-2v12h5v-7h4v7h5V9"/>',
 good:'<path d="m4 12 5 5 11-11"/>',
 reset:'<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.7M4 3v5.7h5.7"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.2"/>'
};
function svg(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">'+vectores[k]+'</svg>'}
function accion(b,fn){b.onclick=e=>{e.stopPropagation();prepararSonido();fn()};return b}
function nodo(tag,clase='',txt='',p=$('contenido')){
 let b=document.createElement(tag);if(clase)b.className=clase;if(txt)b.textContent=txt;if(p)p.appendChild(b);return b
}
function boton(txt,fn,clase='texto',p=$('contenido'),icon){
 let b=nodo('button',clase,'',p);if(icon)b.innerHTML=svg(icon);b.append(document.createTextNode(txt));return accion(b,fn)
}
function galeria(k,cl='ilustra',p=$('contenido')){
 let cv=muestra(k);cv.className=cl;cv.setAttribute('aria-hidden','true');p.appendChild(cv);return cv
}
function parrafo(t,clase=''){return nodo('p',clase,t)}
function menuInicio(){
 for(let k of ['peques','grandes'])$(k).setAttribute('aria-pressed',String(datos.peques===(k==='peques')));
 $('sonido').innerHTML=svg(datos.sonido?'sound':'silent');
 $('sonido').setAttribute('aria-pressed',String(datos.sonido));
 if(listo){
  const actual=datos.partida?indiceRuta(datos.partida.ruta):primeraPendiente();
  const n=rutas[actual]?.aventura;
  const etiqueta=datos.partida?'Continuar':hechos()===aventura.length?'Repetir':'Jugar';
  $('jugar').innerHTML=svg('play')+'<strong>Aventura<small>'+etiqueta+(n?' · '+n+'/'+aventura.length:'')+'</small></strong>';
  const lugar=puntoPaseo();
  $('estadoPaseo').textContent=lugar?'Retomar':'Explorar';
  $('libreInicio').setAttribute('aria-label',lugar?'Vida libre. Retomar en '+lugar.nombre:'Vida libre. Explorar')
 }
}
let atras=null,vista='';
// Una vista puede pedir arte mientras está abierta (las postales del álbum): alDejar registra cómo soltarlo cuando se
// cierra el panel o se abre una vista de otro tipo.
let dejarVista=null;
function alDejar(tipo,fn){const anterior=dejarVista?.fn;dejarVista={tipo,fn};anterior?.()}
function soltarVista(tipo){if(dejarVista&&dejarVista.tipo!==tipo){const f=dejarVista.fn;dejarVista=null;f()}}
function volverMenu(){if(juega)pausar();else cerrar()}
function cerrar(){
 soltarVista(null);
 if(panel.open)panel.close();
 if(datos.voz)window.speechSynthesis?.cancel();
 if(juega)canvas.focus({preventScroll:true});
 atras=null;vista='';anterior=performance.now()
}
const vistasActividad=['bosque','barro','vigia','conducir','comunidad','concierto','fotografo'];
function abrir(titulo,volver=cerrar,tipo=''){
 // La pausa, el mapa y los ajustes detienen el paso sin cancelar el paseo guiado: al cerrar, la danta sigue. Una
 // actividad sí lo termina, porque al volver se devuelve el control.
 const sigue=viaje;
 soltarVista(tipo);dejarControl();if(datos.voz)window.speechSynthesis?.cancel();
 if(sigue&&!vistasActividad.includes(tipo)){viaje=sigue;botonDetener()}
 atras=volver;vista=tipo;
 // Los microjuegos de los siete capítulos usan un panel más ancho para sus láminas.
 panel.classList.toggle('amplio',vistasActividad.includes(tipo));
 const c=$('contenido');c.replaceChildren();
 const cab=nodo('div','cab');let t=nodo('h2','',titulo,cab);t.id='encabezado';
 if(volver){
  let b=boton('',volver,'circulo',cab,'close');b.setAttribute('aria-label','Cerrar')
 }
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;requestAnimationFrame(()=>{panel.scrollTop=0})
}
panel.addEventListener('cancel',e=>{e.preventDefault();if(atras)atras()});
panel.addEventListener('click',e=>{
 if(e.target!==panel||!atras)return;
 const r=panel.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)atras()
});
function pausar(){
 if(!juega||!listo)return;
 guardar();abrir(libre?'Vida libre':fase().nombre,cerrar,'pausa');
 parrafo(sinGuardar?'El navegador no permite guardar. Tu aventura dura mientras esta página siga abierta.':viaje?'Guardamos tu paseo. Podés seguir desde aquí.':libre?'El álbum y tus hallazgos se guardan sin cambiar la aventura.':'Tu avance quedó guardado en este dispositivo.','meta');
 if(viaje)parrafo((viaje.guiado?'Próxima parada · '+(viaje.i+1)+' de '+viaje.etapas.length:'Destino')+' · '+viaje.etapas[viaje.i].nombre,'pista centro');
 boton(viaje?'Seguir el paseo':'Seguir jugando',cerrar,'principal',undefined,'play');
 if(viaje)boton('Detener el paseo',()=>{cerrar();detenerViaje()},'',undefined,'pause');
 if(mundoGrande())boton('Ver el mapa',()=>plano(pausar),'',undefined,'map');
 const f=nodo('div','fila');boton('Rutas',()=>mapa(pausar),'',f,'map');boton('Álbum',()=>mostrarAlbum(pausar),'',f,'book');boton('Mi danta',()=>vestir(pausar),'',f,'hat');
 // Actividades de Vida libre según el lugar donde está la danta, sin premios de Aventura ni cambios en la partida.
 // En el Cerro también se abren en su punto de encuentro: el roble veterano, el barro, una bahía y los dos robles.
 for(const [k,nombre,act,ico] of actividadesLibres())boton(nombre,()=>act.abrir('libre'),'',undefined,ico);
 if(libre)boton('Cambiar la búsqueda',()=>{retoLibre();actualizarMeta();aviso('¡Una pista nueva!');cerrar()});
 boton('Ajustes y ayuda',()=>ajustes(pausar),'texto',undefined,'settings');
 boton('Empezar de nuevo',()=>empezarDeNuevo(pausar,'Volver a la pausa'),'texto',undefined,'reset');
 boton('Volver al inicio',casa,'texto',undefined,'home')
}
// Qué actividad ofrece la pausa en Vida libre. En el Cerro depende del ambiente; en los demás lugares, de la escena.
function actividadesLibres(){
 if(!libre)return [];
 const lugar=enCerro()?ambienteActual()?.id:idEscena(),lista=[];
 // Cada actividad se nombra por su guion: si todavía no llegó (ver cargarMicrojuegos), abrirla espera su llegada.
 const mod=n=>microjuegosListos?{concierto,fotografo,bosque,barro,vigilantes,conducir,comunidad}[n]:{abrir:m=>alListos(()=>mod(n).abrir(m))};
 const de={concierto:['El concierto del amanecer',mod('concierto'),'bino'],fotografo:['El fotógrafo de la naturaleza',mod('fotografo'),'bino'],
  bosque:['El bosque escondido',mod('bosque'),'bino'],barro:['Detectives del barro',mod('barro'),'bino'],vigilantes:['Vigilantes del páramo',mod('vigilantes'),'bino'],
  conducir:['¡Ahora conducís vos!',mod('conducir'),'book'],comunidad:['Una comunidad amiga',mod('comunidad'),'book']};
 const ids={parque:['concierto','fotografo'],robledal:['bosque','concierto','fotografo'],senderos:['concierto','fotografo'],puesto:['concierto','fotografo'],
  turbera:['barro'],paramo:['vigilantes'],carretera:['conducir'],poblado:['comunidad']}[enCerro()?lugar:lugar==='parque'?'parque':lugar]||[];
 // Fuera del Cerro solo se conservan las tres de siempre: el páramo, la carretera y el poblado.
 const fuera=!enCerro()&&!['parque','paramo','carretera','poblado'].includes(lugar);
 for(const k of fuera?[]:ids)lista.push([k,...de[k]]);
 return lista
}
const hechos=()=>aventura.filter(r=>datos.hechas.includes(r.id)).length;
function fichaRuta(r,lista,volver){
 const i=rutas.indexOf(r);
 let b=boton('',()=>elegirRuta(i,volver),'ficha',lista);galeria(r.arte,'',b);
 nodo('span','',r.nombre,b);
 nodo('small','',datos.hechas.includes(r.id)?'Completado':datos.partida?.ruta===r.id?'En marcha':(r.aventura?'Capítulo '+r.aventura:'Ruta extra')+(r.provisional?' · provisional':''),b)
}
function mapa(volver=cerrar){
 abrir('Rutas del Cerro',volver,'mapa');
 const retornar=()=>mapa(volver);
 parrafo(hechos()+' de '+aventura.length+' capítulos completados. Elegí el lugar que querés recorrer.','meta');
 const lista=nodo('div','lista dos');
 for(const r of aventura)fichaRuta(r,lista,retornar);
 const extras=rutas.filter(r=>!r.aventura&&!r.soloLibre);
 if(extras.length){nodo('h3','','Otras rutas');const otra=nodo('div','lista dos');for(const r of extras)fichaRuta(r,otra,retornar)}
 boton('Vida libre',()=>mapaLibre(retornar),'principal');
 parrafo('Explorá sin una secuencia fija. Vida libre conserva tu partida de Aventura.','meta');
}
// Vida libre es una sola caminata por los siete ambientes del Cerro, sin elegir pantallas. La danta vuelve al lugar
// donde la dejaste. Jardinera del bosque es una ruta extra fuera del Cerro y se sigue visitando aparte.
function puntoPaseo(){
 return datos.paseo?ambientesCerro.find(a=>datos.paseo.x<a.hasta)||ambientesCerro.at(-1):null
}
function mapaLibre(volver){
 abrir('Vida libre',volver);parrafo('Caminá a tu ritmo de punta a punta del Cerro: del robledal al poblado, sin pantallas que elegir.','meta');
 const cerro=rutas.find(r=>r.id==='parque');
 let b=boton('',()=>iniciar(rutas.indexOf(cerro),true),'ficha',nodo('div','lista'));galeria('cabin','',b);
 const donde=puntoPaseo();
 nodo('span','','El Cerro',b);nodo('small','',donde?'Seguir en '+donde.nombre.toLowerCase():'Siete ambientes en una sola caminata',b);
 const extras=rutas.filter(r=>!r.aventura&&!r.soloLibre);
 if(extras.length){
  nodo('h3','','Ruta extra');
  const fila=nodo('div','lista dos');
  for(const r of extras){let c=boton('',()=>iniciar(rutas.indexOf(r),true),'ficha',fila);galeria(r.arte,'',c);nodo('span','',r.nombre,c)}
 }
 parrafo('Búsquedas resueltas · '+datos.libres+' · Puntos de convivencia · '+datos.puntos,'meta')
}
// Plano del terreno: se dibuja con la misma composición del suelo del juego, sin mover a la danta ni cambiar la partida.
// Mapa del Cerro en Vida libre: el croquis de los siete ambientes con la danta en su lugar, destinos para ir caminando
// y el paseo guiado. No compone el suelo de las 13 pantallas: se dibuja con formas y el arte ya cargado.
function planoCerro2(volver){
 abrir('Mapa del Cerro',volver,'plano');
 const ver=document.createElement('canvas'),ancho=Math.min(680,Math.round((panel.clientWidth||W)-32)),alto=Math.round(Math.max(150,ancho*.36));
 const dens=Math.min(2,devicePixelRatio||1);
 ver.width=Math.round(ancho*dens);ver.height=Math.round(alto*dens);ver.className='plano';ver.style.width='100%';ver.setAttribute('role','img');
 croquisCerro(ver,ancho,alto,dens,{x:estado.x,y:estado.y});
 const lugar=ambienteActual();
 ver.setAttribute('aria-label','Mapa del Cerro, de oeste a este: '+ambientesCerro.map(a=>a.nombre).join(', ')+'. La danta está en '+lugar.nombre.toLowerCase()+'.');
 $('contenido')?.appendChild?.(ver);
 parrafo('Estás en '+lugar.nombre.toLowerCase()+'. Elegí un lugar y la danta camina hasta allí. Podés tomar el control cuando quieras.','meta centro');
 const lista=nodo('div','lista dos destinos');
 ambientesCerro.forEach((a,i)=>{
  // Sin números: en Aventura los capítulos van del puesto al poblado y el mapa, de oeste a este.
  const b=boton(a.nombre,()=>{cerrar();irA(a.id)},a.id===lugar.id?'suave actual':'suave',lista);
  b?.setAttribute('aria-label','Ir caminando a '+a.nombre.toLowerCase()+(a.id===lugar.id?', donde estás ahora':''))
 });
 boton('Paseo guiado',()=>{cerrar();paseoGuiado()},'principal',undefined,'map');
 parrafo('Del puesto hacia el este hasta el poblado, de vuelta por el parque hasta el robledal y otra vez al puesto.','meta');
 if(viaje)boton('Detener el paseo',()=>{cerrar();detenerViaje()},'',undefined,'pause');
 boton('Volver al juego',cerrar,'texto',undefined,'play')
}
function plano(volver=cerrar){
 if(libre&&enCerro())return planoCerro2(volver);
 abrir('Mapa',volver,'plano');
 const suelo=mundoGrande()?sueloCompleto():null;
 if(!suelo?.width){parrafo('Este lugar entra completo en la pantalla.','meta');boton('Volver',volver,'principal');return}
 const ver=document.createElement('canvas'),ancho=Math.min(680,Math.round((panel.clientWidth||W)-32)),arriba=Math.max(0,rect.y-14*S);
 // En pantallas angostas el plano no baja de 150 píxeles de alto: muestra la parte del parque donde está la danta.
 const alto=suelo.alto-arriba,k=Math.max(ancho/suelo.ancho,150/alto),dens=Math.min(2,devicePixelRatio||1);
 const visible=ancho/k,x0=clamp(rect.x+mundoW()*estado.x/100-visible/2,0,suelo.ancho-visible);
 ver.width=Math.round(ancho*dens);ver.height=Math.round(alto*k*dens);ver.className='plano';
 ver.style.width='100%';ver.setAttribute('role','img');
 const g=ver.getContext('2d');
 if(g?.drawImage){
  g.setTransform(dens,0,0,dens,0,0);g.fillStyle=escenas[idEscena()].paleta[3];g.fillRect(0,0,ancho,alto*k);
  const d=suelo.width/suelo.ancho;
  g.drawImage(suelo,x0*d,arriba*d,visible*d,suelo.height-arriba*d,0,0,ancho,alto*k);
  // Posiciones del mundo con la cámara en el origen, igual que en el suelo compuesto.
  const px=u=>(rect.x+mundoW()*u/100-x0)*k,py=v=>(rect.y+mundoH()*v/100-arriba)*k;
  // Referencias para orientarse: la cabaña del puesto y el roble veterano, en el mismo punto que en el terreno.
  const marcas=[];
  for(const o of fase().objetos)if(['cabin','robleVeterano'].includes(o[1])){
   const h=Math.max(16,o[4]*k*S*.9),r=recursos.proporcion(o[1])??(atlas[provisionalDe(o[1])]?atlas[provisionalDe(o[1])][2]/atlas[provisionalDe(o[1])][3]:1);
   arte(g,o[1],px(o[2]),py(o[3]),h);marcas.push([px(o[2])-h*r*.5,py(o[3])-h,px(o[2])+h*r*.5,py(o[3])])
  }
  g.font='600 13px Fredoka, sans-serif';g.textAlign='center';g.lineJoin='round';
  let desde=0;
  for(const a of terreno().ambientes||[]){
   let x=px((desde+Math.min(100,a.hasta))/2);const y=py(22),mitad=(g.measureText?.(a.nombre)?.width||a.nombre.length*7)/2+4;desde=a.hasta;
   // El nombre no tapa una referencia: se corre a su lado.
   for(const [x0,y0,x1,y1] of marcas)if(x+mitad>x0&&x-mitad<x1&&y+4>y0&&y-12<y1)x=x1+mitad<=ancho?x1+mitad:x0-mitad;
   g.lineWidth=4;g.strokeStyle='#fffbed';g.strokeText(a.nombre,x,y);g.fillStyle='#153e3b';g.fillText(a.nombre,x,y)
  }
  const x=px(estado.x),y=py(estado.y);
  oval(g,x,y,11,11,'#fffbed','#153e3b',3);oval(g,x,y,5,5,'#f87868');
  ver.setAttribute('aria-label','Plano del parque. La danta está en '+nombreLugar().toLowerCase()+'.')
 }
 // El suelo completo solo existe mientras se dibuja el plano.
 suelo.width=suelo.height=0;
 $('contenido')?.appendChild?.(ver);
 parrafo('Estás en '+nombreLugar().toLowerCase()+'. Al volver, la danta sigue en el mismo lugar.','meta centro');
 boton('Volver al juego',cerrar,'principal',undefined,'play')
}
function elegirRuta(i,volver){
 const id=rutas[i].id;
 if(datos.partida?.ruta===id&&datos.partida.paso<3){iniciar(i,false,true);return}
 if(datos.partida&&datos.partida.paso<3){
  abrir('Cambiar de capítulo',volver);
  parrafo('Empezar «'+rutas[i].nombre+'» reemplaza el tramo en curso. Conservás tu álbum y los capítulos completos.');
  boton('Empezar este capítulo',()=>iniciar(i),'principal');boton('Seguir donde estaba',()=>iniciar(0,false,true));return
 }
 iniciar(i)
}
function ajustes(volver=cerrar){
 abrir('Ajustes y ayuda',volver,'ajustes');
 const retornar=()=>ajustes(volver);
 function control(t,k,fn){
  let b=boton(t,()=>{datos[k]=!datos[k];b.setAttribute('aria-pressed',String(datos[k]));v.textContent=datos[k]?'Sí':'No';if(fn)fn();guardar();menuInicio()},'opcion');
  b.setAttribute('aria-pressed',String(datos[k]));const v=nodo('span','marca',datos[k]?'Sí':'No',b);return b
 }
 nodo('h3','submando','Control de movimiento');
 const fila=nodo('div','selector-mando');fila.setAttribute('role','group');fila.setAttribute('aria-label','Control de movimiento');
 const detalle=parrafo('','meta instruccion');detalle.setAttribute('aria-live','polite');
 const mandos=[['izquierda','Izquierda'],['derecha','Derecha'],['tocar','Tocar']];
 function mostrarMando(){
  for(const [i,[lado]] of mandos.entries())fila.children[i].setAttribute('aria-pressed',String(datos.mando===lado));
  detalle.textContent=datos.mando==='tocar'?'Tocá el paisaje o arrastrá el dedo para caminar.':'Palanca abajo a la '+datos.mando+'. Arrastrala para caminar y soltala para parar.'
 }
 for(const [lado,txt] of mandos)boton(txt,()=>{elegirMando(lado);mostrarMando()},'lado',fila);
 mostrarMando();
 control('Sonidos del bosque','sonido',()=>{if(datos.sonido){prepararSonido();efecto('ave')}});
 if('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window){
  control('Leer las pistas en voz alta','voz',()=>{if(datos.voz)voz('Vamos a explorar el Cerro.');else speechSynthesis.cancel()});
  parrafo('La voz depende de las voces en español del dispositivo.','meta')
 }
 control('Reducir el movimiento','reducir',()=>{gestureMode=datos.reducir?'off':'auto';resetDantaExpressions();pintar()});
 control('Día y noche en Vida libre','ciclo');
 control('Lluvia en Vida libre','lluvia',pintar);
 control('Viento en Vida libre','viento',pintar);
 if(!datos.peques)control('Cazador y perro en el robledal','encuentro',()=>{if(juega)actualizarMeta()});
 const f=nodo('div','fila');boton('Mi danta',()=>vestir(retornar),'',f,'hat');boton('Guía de juego',()=>ayuda(retornar),'',f,'info');
 const extras=nodo('div','fila');boton('Fotos y fuentes',()=>fuentes(retornar),'',extras);boton('Versiones anteriores',()=>versiones(retornar),'',extras);
 boton('Empezar de nuevo',()=>empezarDeNuevo(retornar),'texto',undefined,'reset');
 parrafo('Huellas de Danta · Explora el Cerro · 1.4 en desarrollo','meta centro')
}
function versiones(volver){
 abrir('Versiones anteriores',volver);
 parrafo('El progreso de Explora se conserva en este navegador.','meta');
 for(const [ruta,nombre] of [['v9-huellas-de-danta','Huellas de Danta · v9'],['v7-danta-crossing-kawaii7','Danta Crossing · Kawaii 7'],['v1-cruce-del-bosque','Danta · Cruce del Bosque']]){
  const a=enlace(parrafo(''),nombre,'../versions/'+ruta+'/index.html');a.className='archivo'
 }
 boton('Volver a Ajustes',volver,'principal')
}
/* Empezar de nuevo: borra solo los capítulos, solo Vida libre o todo el juego, siempre tras una confirmación. Los ajustes
   (nivel, mando, sonido, voz, movimiento, clima) se conservan. El álbum, las láminas reconocidas y los sellos de las
   guardaparques se llenan en los dos modos, así que solo se borran con «Todo el juego». */
const BORRAR={
 capitulos:['Solo los capítulos','los capítulos','Se borran los capítulos completados, la partida en curso, las insignias y las postales. Vida libre y el álbum quedan como están.',['hechas','partida','insignias','postales']],
 libre:['Solo Vida libre','Vida libre','Se borran el lugar del paseo, los puntos, las visitas a los lugares y las rondas de sus actividades. Los capítulos y el álbum quedan como están.',['paseo','libres','puntos','jardinLibre','cantoLibre','fotoLibre','barroLibre','vigiaLibre','conducirLibre','comunidadLibre']],
 todo:['Todo el juego','todo el juego','Se borran los capítulos, Vida libre, el álbum, las láminas reconocidas y los sellos de las guardaparques. Tus ajustes se conservan.',null]
};
function empezarDeNuevo(volver,regreso='Volver a Ajustes'){
 abrir('Empezar de nuevo',volver);
 parrafo('Elegí qué querés borrar. Antes de borrar te lo preguntamos otra vez.','meta');
 for(const k in BORRAR)boton(BORRAR[k][0],()=>confirmarBorrado(k,()=>empezarDeNuevo(volver,regreso)),'opcion');
 boton(regreso,volver,'principal')
}
function confirmarBorrado(k,volver){
 const [,cosa,texto]=BORRAR[k];
 abrir('¿Borrar '+cosa+'?',volver);
 parrafo(texto);parrafo('No se puede deshacer.','meta');
 boton('Sí, borrar '+cosa,()=>{borrarProgreso(k);abrir('Listo',casa);parrafo('Borramos '+cosa+'. Podés empezar desde cero.');boton('Volver al inicio',casa,'principal',undefined,'home')},'opcion');
 // Lo destacado es no borrar: un toque apurado de un niño no pierde la partida.
 boton('No, volver',volver,'principal')
}
function borrarProgreso(k){
 // Primero se sale de la partida: casa() guarda el lugar actual, y después se borra, para que nada lo vuelva a escribir.
 if(juega)casa();
 const nuevo=nuevosDatos(),claves=BORRAR[k][3]||Object.keys(nuevo).filter(c=>typeof nuevo[c]!=='boolean'&&!['mando','acc','migrada'].includes(c));
 for(const c of claves)datos[c]=nuevo[c];
 // El accesorio vuelve a Natural si ya no está ganado (los mismos umbrales que Mi danta).
 const i=['none','flower','bow','beanie','shades','chonete','crown','mariposa','bandera'].indexOf(datos.acc);
 if(i<0||(i<7?datos.hechas.length<i:datos.album.length<(i===7?8:16)))datos.acc='none';
 guardar();menuInicio()
}
function vestir(volver){
 abrir('Mi danta',volver);parrafo('Ganás un accesorio por cada uno de los primeros seis capítulos que completés. Con 8 y 16 láminas conseguís otros dos.','meta');
 const l=nodo('div','lista');
 const prendas=[['none','Natural'],['flower','Flor'],['bow','Lazo'],['beanie','Gorro'],['shades','Lentes'],['chonete','Chonete'],['crown','Corona'],['mariposa','Mariposa'],['bandera','Bandera']];
 prendas.forEach(([k,name],i)=>{
  let disponible=i<7?datos.hechas.length>=i:datos.album.length>=(i===7?8:16);
  let b=boton('',()=>{datos.acc=k;guardar();pintar();vestir(volver)},'ficha'+(k===datos.acc?' seleccion':'')+(disponible?'':' falta'),l);
  b.disabled=!disponible;b.setAttribute('aria-pressed',String(k===datos.acc));galeria(i?'acc_'+k:'danta','',b);
  nodo('span','',name,b);
  if(!disponible)nodo('small','',i<7?i+(i===1?' capítulo':' capítulos'):(i===7?'8':'16')+' láminas',b)
 });
 boton('Listo',volver,'principal')
}
function ayuda(volver){
 abrir('Cómo explorar',volver);
 parrafo(datos.mando==='tocar'?'Tocá el paisaje o arrastrá el dedo para caminar.':'Mové la palanca hacia donde querés ir. Cuanto más la alejás del centro, más rápido caminás. Soltala para parar. Cambiá de lado en Ajustes y ayuda.','pista');
 for(const [icon,t] of [['sniff','El hocico te da pistas y marca un rastro.'],['bino','Activá los binoculares y tocá una planta para verla de cerca. También podés tocar un animal directamente.'],['book','El álbum guarda hallazgos y fotos de plantas reales. Jugá con las guardaparques y practicá con las fotos.'],['map','En Rutas podés elegir cualquier capítulo o entrar a Vida libre. En el parque, la pausa tiene un mapa para ubicarte.']]){
  const p=parrafo(t);let i=document.createElement('span');i.innerHTML=svg(icon);i.style.cssText='display:inline-block;vertical-align:middle;width:25px;height:25px;margin-right:9px';p.prepend(i)
 }
 parrafo('Teclado · Flechas o WASD para caminar, espacio para observar cerca, H para olfatear, B para abrir el álbum y P para pausar.','meta');
 parrafo('El progreso pertenece a este navegador. La versión anterior tiene su propia partida.','meta');boton('Entendido',volver,'principal')
}
function enlace(p,label,url){
 let a=nodo('a','',label,p);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
}
function credito(name,p){
 const [autor,ficha,licencia]=creditos[name],bloque=nodo('div','credito','',p);
 enlace(bloque,autor,ficha.startsWith('https://')?ficha:'https://commons.wikimedia.org/wiki/File:'+ficha);bloque.append(' · ');
 enlace(bloque,'CC '+licencia.split('/')[0].toUpperCase()+' 3.0'+(licencia.endsWith('us')?' US':''),'https://creativecommons.org/licenses/'+licencia+'/');
 if(licencia==='by/4.0')bloque.lastChild.textContent='CC BY 4.0'
}
function foto(name,alt,p=$('contenido')){
 const im=nodo('img','foto','',p);im.alt=alt;
 im.onerror=()=>{im.hidden=true;nodo('small','', 'Esta foto necesita conexión la primera vez.',p)};
 im.src='fotos/'+name;return im
}
function fuentes(volver){
 // Los créditos de los cantos vienen del concierto, que llega después de la portada.
 if(!microjuegosListos)return alListos(()=>fuentes(volver));
 abrir('Sobre este bosque',volver);
 parrafo('Una aventura de Huellas de Danta ambientada en el Cerro de la Muerte, Costa Rica. Los paisajes y los tiempos son recreaciones educativas. En la Interamericana del Cerro no hay pasos de fauna. Las fotos de cultivo sirven para observar la forma de la planta.');
 parrafo('El bambú se ilustra con una chusquea del páramo. La historia de la semilla explica un proceso posible. No identifica la planta que comió esa danta.','pista');
 for(const [texto,en] of [
 ['Tobler · Dieta de la danta en Talamanca','https://doi.org/10.1111/j.1744-7429.2002.tb00563.x'],
 ['Capece y colaboradores · Semillas y dantas','https://doi.org/10.1111/j.1749-4877.2012.00313.x'],
 ['UNED · Turberas de Salsipuedes y cerro Asunción','https://doi.org/10.22458/urj.v10i1.2030'],
 ['Manual de Plantas de Costa Rica · Dalia','https://www.mobot.org/Manual.Plantas/003736/S004056.html'],
 ['Manual de Plantas de Costa Rica · Chusquea','https://www.mobot.org/Manual.Plantas/050531/S050610.html'],
 ['International Oak Society · Roble','https://mail.internationaloaksociety.org/content/species-spotlight-quercus-costaricensis-liebm'],
 ['SINAC · Diagnóstico del Parque Nacional Los Quetzales',fuentesAmanecer.diagnostico[1]],
 ['Costa Rica Silvestre · Turista responsable',fuentesAmanecer.turista[1]],
 ['SINAC · Visita responsable','https://www.sinac.go.cr/ES/turismo/Documents/Visita%20segura%20y%20responsable.pdf']])enlace(parrafo(''),texto,en);
 nodo('h3','','Fotografías');
 for(let f of Object.keys(creditos))credito(f);
 nodo('h3','','Cantos del amanecer');
 concierto.creditos();
 parrafo('Danta, personajes, elementos de paisaje y animaciones adaptados de Huellas de Danta v9. Guardaparques animadas a partir de la hoja de personajes de Huellas de Danta v9. Tipografía Fredoka. Edición alternativa del proyecto BTMM_DantaGame1.','meta');
 enlace(parrafo('','meta'),'Licencia de la tipografía Fredoka','fredoka-OFL.txt');boton('Volver',volver,'principal')
}

// Una sola sección abierta para cargar solo las ilustraciones que se consultan.
function mostrarAlbum(volver=cerrar,seccion='laminas',foco=false,retorno=null,pendientes=false){
 // Las insignias y las postales se dibujan con su actividad, que llega después de la portada.
 if(['premios','postales'].includes(seccion)&&!microjuegosListos)return alListos(()=>mostrarAlbum(volver,seccion,foco,retorno,pendientes));
 // La ficha ampliada también retiene el fondo del parque. Soltarlo al cambiar de sección.
 if(seccion!=='postales')soltarVista(null);
 abrir('Álbum del Cerro',volver,'album');
 const total=Object.keys(fichas).filter(id=>!laminasRetiradas.has(id)).length;
 const ganadas=datos.album.filter(id=>!laminasRetiradas.has(id)).length;
 const premios=Object.keys(insignias);
 // El índice es local a esta sección y su filtro. También funciona al volver de una foto.
 let origen;
 const retornar=()=>mostrarAlbum(volver,seccion,false,origen,pendientes);
 const barra=nodo('div','campos-album');barra.setAttribute('role','group');barra.setAttribute('aria-label','Secciones del álbum');
 for(const [id,nombre,n,m] of [
  ['laminas','Láminas',ganadas,total],['guardas','Retos',datos.sellos.length,Object.keys(guardas).length],
  ['premios','Insignias',datos.insignias.length,premios.length],
  ['postales','Postales',fotografoNaturaleza.objetivos.filter(o=>datos.postales[o.id]).length,fotografoNaturaleza.objetivos.length]
 ]){
  const b=boton(nombre,()=>mostrarAlbum(volver,id,true,null,pendientes),'campo-album',barra);
  b.setAttribute('aria-pressed',String(id===seccion));
  b.setAttribute('aria-label',nombre+'. '+n+' de '+m);
  nodo('small','',n+' / '+m,b);
  if(id===seccion&&foco)b.focus?.({preventScroll:true})
 }
 if(seccion==='guardas'){
  const t=nodo('h3','titulo-guardas','Retos de las guardaparques');
  const fila=nodo('div','lista equipo equipo-album');fila.setAttribute('aria-label',t.textContent);fila.setAttribute('role','group');
  for(const id of Object.keys(guardas)){
   const ganada=datos.album.includes(id),hecho=datos.sellos.includes(id);
   const b=boton('',()=>ficha(id,retornar,!ganada),'ficha campo '+id,fila);
   personaje(id,b,true);nodo('strong','',guardas[id].nombre,b);
   nodo('span','etiqueta',guardas[id].etiqueta,b);
   b.setAttribute('aria-label',[guardas[id].nombre,guardas[id].etiqueta,hecho?'Reto logrado':'Jugar',ganada?'Lámina ganada':'Lámina pendiente'].join('. '));
   const estado=nodo('small','estado-guia','',b);estado.innerHTML=svg(hecho?'good':'play');
   estado.append(hecho?'Listo':'Jugar');
   nodo('small','',ganada?'Lámina ganada':'Lámina pendiente',b)
  }
 }else if(seccion==='premios'){
  nodo('h3','titulo-guardas','Insignias de Aventura');
  parrafo('Completá las actividades de Aventura para ganar las insignias.','meta');
  const l=nodo('div','distintivos');
  const juegos={[conciertoAmanecer.insignia]:concierto,[fotografoNaturaleza.insignia]:fotografo,[detectivesBarro.insignia]:barro,[vigilantesParamo.insignia]:vigilantes,[conducirCarretera.insignia]:conducir,[comunidadPoblado.insignia]:comunidad};
  for(const id of premios){
   const lista=datos.insignias.includes(id),d=nodo('div','distintivo'+(lista?'':' por-ganar'),'',l);
   const c=nodo('canvas','','',d);c.setAttribute('aria-hidden','true');
   (juegos[id]||bosque).pintarInsignia(c,id,82);
   nodo('strong','',insignias[id],d);
   nodo('small','',lista?'Conseguida':'Pendiente',d)
  }
 }else if(seccion==='postales'){
  const soltarPostales=fotografo.album($('contenido'),retornar);
  if(soltarPostales){
   alDejar('album',soltarPostales);
   parrafo('Tocá una postal para verla, guardarla o repetir la toma.','meta')
  }else{
   soltarVista(null);
   const vacio=nodo('div','sin-postales');
   const camara=nodo('span','camara-album','',vacio);camara.innerHTML=svg('camaraAlbum');
   nodo('h3','','Tu primera postal',vacio);
   nodo('p','','En Los senderos, capítulo 2 de Aventura, abrí la cámara con Lentes para fotografiar al colibrí, al quetzal y a la danta.',vacio);
   parrafo('En Vida libre podés practicar sin cambiar las postales de Aventura.','meta')
  }
 }else{
  if(ganadas===total)parrafo('¡Encontraste todas las láminas!','pista');
  const cab=nodo('div','fototeca');
  nodo('strong','','Plantas en fotos reales',cab);
  nodo('small','',datos.recuerdo.length+' de '+ensayos.length+' reconocidas',cab);
  boton('Jugar',()=>retoFoto(0,retornar),'practicar',cab,'play');
  const guias=Object.keys(guardas),n=guias.filter(id=>datos.album.includes(id)).length;
  parrafo('Las '+guias.length+' láminas de las guardaparques están en Retos. Tenés '+n+'.','meta');
  const faltan=Object.keys(fichas).filter(id=>!esGuarda(id)&&!laminasRetiradas.has(id)&&!datos.album.includes(id)).length;
  if(!faltan||faltan===total-guias.length)pendientes=false;
  else{
   const b=boton('Solo pendientes · '+faltan,()=>mostrarAlbum(volver,seccion,false,{filtro:true},!pendientes),'filtro');
   b.setAttribute('aria-pressed',String(pendientes))
  }
  const l=nodo('div','lista coleccion');
  Object.entries(fichas).forEach(([id,f])=>{
   if(esGuarda(id))return;
   const ganada=datos.album.includes(id);
   if(ganada?pendientes:laminasRetiradas.has(id))return;
   const b=boton('',()=>ficha(id,retornar,!ganada),'ficha'+(ganada?'':' falta'),l);
   galeria(f[1],'',b);nodo('span','',ganada?f[0]:'Ver pista',b);
   if(!ganada)b.setAttribute('aria-label','Ver pista de la lámina '+l.children.length);
   if(ganada&&datos.recuerdo.includes(id))nodo('small','','Reconocida',b)
  });
  boton('Ver los retos',()=>mostrarAlbum(volver,'guardas',true,null,pendientes),'texto')
 }
 boton('Cerrar el álbum',volver);
 const tarjetas=$('contenido').querySelectorAll('.ficha,.practicar');
 tarjetas.forEach((b,i)=>b.addEventListener('click',()=>{origen={i,y:panel.scrollTop}},true));
 if(retorno)requestAnimationFrame(()=>{
  if(!barra.isConnected||vista!=='album')return;
  const b=retorno.filtro?$('contenido').querySelector('.filtro'):tarjetas[retorno.i];
  panel.scrollTop=retorno.y||0;
  b?.focus({preventScroll:true});b?.scrollIntoView?.({block:'nearest'})
 })
}
function ficha(id,volver,oculta=false){
 if(esGuarda(id))return laminaGuarda(id,volver,oculta);
 const f=fichas[id];
 abrir(oculta?'Una pista':f[0],volver,'detalle');
 galeria(f[1]);
 if(oculta){parrafo(f[3],'pista');boton('Volver al álbum',volver,'principal');return}
 if(f[4])parrafo(f[4],'ante centro');
 parrafo(f[2],'leccion');
 if(f[5]){
  foto(f[5],f[0]+' en una fotografía real');credito(f[5]);
  const i=ensayos.findIndex(e=>e[0]===id);
  if(i!==-1)boton('Practicar con fotos',()=>retoFoto(i,()=>ficha(id,volver),true),'principal')
 }
 boton('Volver',volver)
}
function cercaDe(o){
 if(o.base[5]&&datos.album.includes(o.base[5])){ficha(o.base[5],cerrar);return}
 const referencia=Object.keys(fichas).find(key=>fichas[key][1]===o.k);
 const general={dalia2:'Una planta alta con hojas divididas y flores lilas. También tiene un botón cerrado.',hojas:'Las hojas salen de los lados del tallo y se dividen en muchos folíolos.',roseta:'Las hojas puntiagudas nacen juntas desde la base.',hoja:'Una hoja alargada, con muchos nervios y un borde poco ondulado.',arbusto:'Un arbusto bajo con ramas y hojas pequeñas.',fern1:'Un helecho con frondas muy divididas.',oak2:'Un árbol de copa grande y ramas cubiertas de otras plantas.',semilla:'En este ejemplo varias semillas pequeñas viajaron con una danta.'};
 abrir('Mirá de cerca',cerrar);
 galeria(o.k);parrafo(general[o.k]||fichas[referencia||o.base[5]]?.[2]||'Mirá la forma de las hojas.','leccion centro');
 boton('Seguir explorando',cerrar,'principal')
}
function retoFoto(n,volver,uno=false){
 const [id,a,b,title,tip]=ensayos[n];abrir(title,volver,'reto');
 if(!uno)parrafo('Desafío de fotos · '+(n+1)+' de '+ensayos.length,'meta');
 let l=nodo('div','comparar'),done=false;const orden=Math.random()<.5?[a,b]:[b,a];
 let botones=orden.map((nombre,i)=>{
  const b=boton('',()=>{
   if(done)return;
   feedback.textContent=(nombre===a?'¡La encontraste! ':'Mirá otra vez. ')+tip;
   if(nombre!==a){feedback.hidden=false;return}
   done=true;efecto('acierto');
   if(!datos.recuerdo.includes(id)){datos.recuerdo.push(id);guardar()}
   botones.forEach((el,j)=>{el.disabled=true;if(i===j)el.style.background='#ade89e'});
   feedback.hidden=false;botonPista.remove();salto?.remove();
   for(const f of orden)credito(f);
   let last=n===ensayos.length-1;
   const siguiente=boton(uno?'Volver a la ficha':last?'Terminar':'Siguiente foto',uno||last?volver:()=>retoFoto(n+1,volver),'principal');
   siguiente.scrollIntoView?.({block:'nearest'})
  },'',l);
  const im=foto(nombre,'Ejemplar '+(i+1),b);
  im.onerror=()=>{b.disabled=true;im.hidden=true;nodo('small','','Foto sin conexión',b)};
  nodo('span','','Foto '+(i+1),b);return b
 });
 let feedback=parrafo('','pista');feedback.setAttribute('role','status');feedback.hidden=true;
 let salto=null;const botonPista=boton('Ver una pista',()=>{feedback.hidden=false;feedback.textContent=tip});
 if(!uno)salto=boton(n===ensayos.length-1?'Volver al álbum':'Saltar foto',n===ensayos.length-1?volver:()=>retoFoto(n+1,volver));
}
function pregunta(){
 let r=fase(),[lamina,rol,txt,bien,mal,tip]=r.final;
 abrir(rol,null,'pregunta');
 if(esGuarda(lamina))ilustrarGuarda(lamina,'pregunta');else galeria(fichas[lamina][1]);
 parrafo(txt,'leccion');
 let respuestas=[bien,mal];if(Math.random()<.5)respuestas.reverse();
 if(datos.voz)voz(txt+' Primera opción. '+respuestas[0]+' Segunda opción. '+respuestas[1]);
 for(const s of respuestas){
  let b=boton(s,()=>{
   if(s===bien){b.classList.add('bien');completar();return}
   avisoError.textContent=tip+' Probá otra vez.';avisoError.hidden=false;b.classList.add('mira');voz(tip);avisoError.scrollIntoView?.({block:'nearest'})
  },'elegir')
 }
 let avisoError=parrafo('','pista');avisoError.hidden=true;avisoError.setAttribute('role','status');
 boton('Guardar y salir',casa)
}
// Siguiente capítulo pendiente de Aventura después de la ruta n (o el primero si n no es de Aventura).
function siguientePendiente(n){
 const desde=Math.max(-1,aventura.indexOf(rutas[n]));
 for(let k=1;k<=aventura.length;k++){const r=aventura[(desde+k)%aventura.length];if(!datos.hechas.includes(r.id))return rutas.indexOf(r)}
 return -1
}
function completar(){
 const n=estado.ruta,r=fase(),nuevo=!datos.hechas.includes(r.id);
 const antes=datos.hechas.length;ganar(r.final[0]);
 if(nuevo)datos.hechas.push(r.id);
 const next=siguientePendiente(n),done=next<0;
 guardar();juega=false;datos.partida=done?null:{ruta:rutas[next].id,paso:0,x:rutas[next].inicio[0],y:rutas[next].inicio[1],dir:1};guardar();
 efecto('acierto');
 abrir(done?'¡Guardiana del Cerro!':'¡Tramo completo!',null,'fin');
 galeria(done?'danta':r.arte);parrafo(r.final[6],'leccion');
 // Seis accesorios se ganan con capítulos (ver vestir); los capítulos siguientes no dan otro.
 parrafo(hechos()+' de '+aventura.length+' capítulos · '+datos.album.filter(id=>!laminasRetiradas.has(id)).length+' láminas'+(antes!==datos.hechas.length&&datos.hechas.length<=6?' · Nuevo accesorio':'')+'.','meta');
 if(done)boton('Explorar en Vida libre',()=>mapaLibre(casa),'principal');else boton('Seguir · '+rutas[next].nombre,()=>iniciar(next),'principal');
 const f=nodo('div','fila');boton('Álbum',()=>mostrarAlbum(casa),'',f,'book');boton('Mi danta',()=>vestir(casa),'',f,'hat');boton('Inicio',casa,'',f,'home')
}
for(const b of document.querySelectorAll('[data-ico]'))b.insertAdjacentHTML('afterbegin',svg(b.dataset.ico));
// Sin partida en curso, Jugar empieza por el primer capítulo de Aventura que falta.
const primeraPendiente=()=>Math.max(0,rutas.indexOf(aventura.find(r=>!datos.hechas.includes(r.id))));
accion($('jugar'),()=>datos.partida?iniciar(0,false,true):iniciar(primeraPendiente()));
accion($('peques'),()=>nivel(true));accion($('grandes'),()=>nivel(false));
accion($('libreInicio'),()=>iniciar(indiceRuta('parque'),true));
accion($('ropaInicio'),()=>vestir(cerrar));
accion($('rutas'),()=>mapa());accion($('album'),()=>mostrarAlbum());
accion($('ajustes'),()=>ajustes());accion($('pausa'),pausar);
accion($('detener'),detenerViaje);accion($('pista'),olfato);accion($('cuaderno'),()=>mostrarAlbum());accion($('observar'),observar);
accion($('sonido'),()=>{datos.sonido=!datos.sonido;menuInicio();guardar();if(datos.sonido){prepararSonido();efecto('ave')}});
menuInicio();
const mandosInicio=[...document.querySelectorAll('#inicio button')];
for(const b of mandosInicio)b.disabled=true;
bitmap.onload=()=>{
 listoYa();for(const b of mandosInicio)b.disabled=false;
 if(location.hash==='#guardaparques')mostrarAlbum(cerrar,'guardas')
};
bitmap.onerror=()=>{$('jugar').textContent='Volver a cargar';$('jugar').disabled=false;$('jugar').onclick=()=>location.reload()};
bitmap.src='bosque.webp';

