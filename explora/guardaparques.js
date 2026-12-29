// Las claves mantienen la correspondencia con la hoja de referencia de Huellas de Danta.
const guardas={
 turistas:{clave:'gp_1_visera',etiqueta:'A distancia',nombre:'Visera',gesto:'Levantar los binoculares',juego:'Desde el sendero',accion:'Probar los binoculares'},
 guarda:{clave:'gp_2_rubia',etiqueta:'La libreta',nombre:'Lentes',gesto:'Acomodarse los lentes',juego:'La libreta de fauna',accion:'Completar la libreta'},
 limpieza:{clave:'gp_3_rizada',etiqueta:'Orilla limpia',nombre:'Chaleco',gesto:'Saludar con la mano',juego:'La mochila de regreso',accion:'Preparar la mochila'},
 semilla:{clave:'gp_4_gorro',etiqueta:'Semillas',nombre:'Gorro',gesto:'Señalar el brote',juego:'La historia de una semilla',accion:'Ordenar la historia'}
};
const esGuarda=id=>Object.hasOwn(guardas,id);
function personaje(id,p,tarjeta=false,campo=!tarjeta){
 const {clave,nombre,gesto}=guardas[id],activa=!tarjeta&&!datos.reducir;
 const fig=nodo(activa?'button':'span','guia','',p);
 if(!activa)fig.setAttribute('role','img');
 fig.setAttribute('aria-label','Guardaparques · '+nombre+(activa?'. '+gesto:''));
 const cv=nodo('canvas','figura','',fig);cv.setAttribute('aria-hidden','true');
 const repetir=patrulla.animar(cv,clave,tarjeta?Object.keys(guardas).indexOf(id)*920:120,tarjeta,campo);
 if(activa){
  fig.title=gesto;
  accion(fig,repetir)
 }
 return fig
}

// Paisajes de las cuatro láminas. Se reutilizan los árboles y animales del juego.
function ilustrarGuarda(id,modo='',invertir=false){
 const escena=nodo('div','postal '+id+(modo?' '+modo:'')+(invertir?' reflejo':''));
 const cv=nodo('canvas','paraje','',escena);cv.width=860;cv.height=408;cv.setAttribute('aria-hidden','true');
 const g=cv.getContext('2d'),agua=id==='limpieza',claro=id==='turistas',sendero=modo==='mirar';
 const elipse=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()};
 g.fillStyle=degradado(g,0,268,...(agua?['#ffbe90','#fff1c4']:claro?['#89cddf','#f2f4ca']:['#8bd5d7','#ffedb4']));g.fillRect(0,0,860,408);
 elipse(491,99,56,56,'#fff6cf');
 arte(g,'cloud2',284,84,60);arte(g,'cloud1',593,112,41);
 arte(g,'mountains',447,222,159);
 elipse(740,312,672,157,agua?'#84af84':'#75ae89');
 elipse(181,368,556,172,agua?'#97c47e':'#92c477');
 elipse(430,432,725,193,agua?'#d7d986':'#c8dd89');
 if(!agua){
  arte(g,'oak2',-42,280,371);
  arte(g,'oak1',870,266,318);
  if(id!=='semilla')arte(g,'shrub1',318,253,74);
  arte(g,'fern1',786,283,114)
 }
 if(id==='guarda'){
  arte(g,'cabin',556,329,288);
  arte(g,'shrub2',731,346,90)
 }else if(id==='semilla'){
  arte(g,'bayas',715,335,192);
  arte(g,'danta',575,255,106,true);
  elipse(447,342,71,15,'#a7825b');
  arte(g,'brote',431,340,141)
 }else if(claro){
  if(sendero){
   g.beginPath();g.moveTo(0,341);g.bezierCurveTo(290,294,631,372,860,322);
   g.lineWidth=134;g.strokeStyle='#efd098';g.stroke()
  }
  elipse(640,sendero?246:333,123,13,'#416d4b50');
  arte(g,'danta',640,sendero?247:335,sendero?155:197,true)
 }else{
  arte(g,'bambu',46,278,222);
  elipse(623,276,323,68,'#6bbfc2');elipse(585,274,248,49,'#8ed5cf');
  elipse(494,275,89,5,'#e5f4d6');elipse(623,303,69,4,'#e5f4d6');
  arte(g,'musgo',737,274,92);arte(g,'musgo',380,260,64);
  arte(g,'puya',747,231,176);
  arte(g,'hum1',542,143,73)
 }
 if(!sendero){
  arte(g,'grass1',331,370,62);arte(g,'fern2',830,422,120);
  arte(g,'grass2',702,397,44);arte(g,'grass1',18,396,77)
 }
 elipse(188,sendero?240:374,sendero?84:106,14,'#38674c47');
 // La ficha de colección no lleva modo. El reto y las preguntas pertenecen al juego.
 personaje(id,escena,false,modo!=='');
 return escena
}
function laminaGuarda(id,volver,oculta){
 const f=fichas[id],guia=guardas[id];
 abrir(f[0],volver,'detalle');ilustrarGuarda(id);
 if(!datos.reducir)parrafo('Tocá a la guardaparques para verla en acción.','meta centro');
 if(oculta)parrafo('Para ganar esta lámina en la aventura, '+f[3][0].toLowerCase()+f[3].slice(1),'pista');
 else parrafo(f[2],'leccion');
 const volverFicha=()=>laminaGuarda(id,volver,oculta);
 boton(guia.accion,()=>retoGuardas(id,volverFicha,volver),'principal',undefined,'play');
 boton('Volver',volver)
}
function elegirAlAzar(lista){
 const copia=[...lista];
 for(let i=copia.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[copia[i],copia[j]]=[copia[j],copia[i]]
 }
 return copia
}
function sellarReto(id){
 if(esGuarda(id)&&!datos.sellos.includes(id)){datos.sellos.push(id);guardar()}
}
function retoGuardas(id,atrasFicha,volver){
 const iniciarReto=()=>retoGuardas(id,atrasFicha,volver);
 abrir(guardas[id].juego,atrasFicha,'guardaparques');
 let resuelto=false;
 function meta(mensaje){
  if(resuelto)return;
  resuelto=true;sellarReto(id);efecto('acierto');
  pruebas.replaceChildren();texto.textContent=mensaje;voz(mensaje);
  const sello=nodo('div','sello','',pruebas);
  sello.innerHTML=svg('good');nodo('span','','Reto logrado · '+datos.sellos.length+' de '+Object.keys(guardas).length,sello);
  const falta=Object.keys(guardas).find(k=>!datos.sellos.includes(k));
  if(falta)boton('Siguiente reto',()=>ficha(falta,volver,!datos.album.includes(falta)),'principal',pruebas);
  else boton('Volver',volver,'principal',pruebas);
  boton('Jugar otra vez',iniciarReto,'texto',pruebas);
  pruebas.querySelector('button').focus({preventScroll:true})
 }
 const girar=id==='turistas'&&Math.random()<.5;
 const escena=ilustrarGuarda(id,id==='turistas'?'mirar':'reto',girar);
 const texto=parrafo('','leccion');texto.setAttribute('role','status');texto.setAttribute('aria-atomic','true');
 const pruebas=nodo('div','pruebas');
 function decir(t){texto.textContent=t;voz(t)}
 if(id==='guarda')libreta(pruebas,decir,meta);
 if(id==='turistas')distancia(escena,girar,decir,meta);
 if(id==='limpieza')mochila(pruebas,decir,meta);
 if(id==='semilla')secuenciaSemilla(pruebas,decir,meta)
}

const notasFauna={
 pizote:['¿Quién tiene la cola con anillos?','El pizote tiene anillos en la cola.'],
 quetzal:['¿Quién luce largas plumas verdes que cubren la cola?','El quetzal macho luce plumas verdes que cubren la cola.'],
 danta:['¿Quién tiene una trompa corta y flexible?','La danta usa la trompa para explorar y comer.'],
 perezoso:['¿Quién cuelga de una rama en el dibujo?','El perezoso descansa en los árboles.'],
 colibri:['¿Qué ave puede quedarse en el aire frente a una flor?','El colibrí puede mantenerse en el aire mientras visita una flor.']
};
function libreta(p,decir,meta){
 const especies=Object.keys(notasFauna),turnos=elegirAlAzar(especies).slice(0,datos.peques?1:2);
 function turno(n){
  const acierto=turnos[n],pista=notasFauna[acierto][0];
  const opciones=elegirAlAzar(especies.filter(k=>k!==acierto)).slice(0,datos.peques?1:2);
  p.replaceChildren();
  decir((n===0?'Ayudame a completar mi libreta. ':notasFauna[turnos[0]][1]+ ' ')+pista);
  const l=nodo('div','lista'+(datos.peques?' dos':''),'',p);
  for(const k of elegirAlAzar([...opciones,acierto])){
   const b=boton('',()=>{
    if(k!==acierto){decir(notasFauna[k][1]+' '+pista);return}
    if(n+1===turnos.length){meta('¡Lo anotamos! '+notasFauna[k][1]);return}
    efecto('ave');turno(n+1)
   },'ficha',l);
   galeria(fichas[k][1],'',b);nodo('span','',fichas[k][0],b)
  }
  if(n>0)l.firstChild.focus({preventScroll:true})
 }
 turno(0)
}
function distancia(escena,invertir,decir,meta){
 const puntos=nodo('div','puntos','',escena);
 const lado=invertir?'izquierda':'derecha';
 decir('La danta está a la '+lado+'. Elegí el punto del sendero más alejado de ella para mirar con los binoculares.');
 for(let i=0;i<3;i++){
  const b=boton(String(i+1),()=>{
   if(i!==(invertir?2:0)){
    decir('Todavía podés darle más espacio. Probá el punto más alejado de la danta, que está a la '+lado+'.');return
   }
   puntos.remove();escena.querySelector?.('.guia')?.remove();
   const lente=nodo('div','lente'+(datos.reducir?'':' enfocar'),'',escena);
   galeria('danta','',lente);
   meta('¡Mirá esas orejas! Con los binoculares pudiste ver los detalles sin acercarte a la danta.')
  },'punto',puntos,'bino');
  b.setAttribute('aria-label','Punto '+(i+1)+', '+['izquierda','centro','derecha'][i])
 }
}
const residuos={
 botella:['Botella','<path d="M28 12h12v10q9 7 9 13v21q0 5-6 5H25q-6 0-6-5V35q0-6 9-13Z" fill="#a7e3ed"/><path d="M27 6h14v9H27z" fill="#2988b5"/><path d="M19 34h30v17H19z" fill="#ffe194"/><path d="M31 26l-5 5" stroke="white"/>'],
 envoltura:['Envoltura','<path d="m14 8 7 4 7-4 7 4 7-4 7 4 6-4-4 13v26l4 13-6-4-7 4-7-4-7 4-7-4-7 4 3-13V21Z" fill="#f18c6a"/><path d="M17 20h34M17 48h34"/><circle fill="#ffda76" cx="34" cy="34" r="9"/>']
};
function mochila(p,decir,meta){
 let faltan=2;
 const l=nodo('div','objetos-orilla','',p);
 decir('¿Qué te llevás después de merendar? Guardá tus dos residuos en la mochila.');
 for(const k of elegirAlAzar(['botella','envoltura','hoja','bellota'])){
  const desecho=residuos[k];
  const b=boton('',()=>{
   if(!desecho){
    decir((k==='hoja'?'La hoja caída es parte del bosque.':'La bellota puede germinar o alimentar a un animal.')+' Dejala en su lugar. Buscá tus residuos.');return
   }
   if(b.disabled)return;
   b.disabled=true;b.classList.add('guardado');b.innerHTML=svg('good');
   nodo('span','','Guardé la '+desecho[0].toLowerCase(),b);
   if(--faltan===0){meta('¡Todo en la mochila! Te llevaste la botella y la envoltura. La orilla quedó limpia.');return}
   efecto('hojas');decir('¡Ya guardaste un residuo! Buscá el otro y dejá en su sitio lo que pertenece al bosque.')
  },'ficha',l);
  if(desecho)b.innerHTML='<svg viewBox="0 0 68 68" aria-hidden="true" fill="none" stroke="#403244" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">'+desecho[1]+'</svg>';
  else galeria(k,'',b);
  nodo('span','',desecho?desecho[0]:k==='hoja'?'Hoja':'Bellota',b)
 }
}

function secuenciaSemilla(p,decir,meta){
 const etapas=[
  ['bayas','Fruto','Una danta encuentra un fruto maduro.'],
  ['danta','Danta','La danta come el fruto y sigue su camino.'],
  ['semilla','Semillas','Algunas semillas salen con las heces lejos de la planta.'],
  ['brote','Brote','Con humedad y otras condiciones favorables, una semilla puede germinar.']
 ];
 let paso=0;
 const lista=nodo('div','objetos-orilla','',p);
 function pista(){
  decir((paso===0?'Armá la historia. ':paso+' de 4. ')+(datos.peques?etapas[paso][2]:paso===0?'Empezá por el alimento de la danta.':etapas[paso-1][2]+' ¿Qué sigue?'))
 }
 pista();
 for(const etapa of elegirAlAzar(etapas)){
  const b=boton('',()=>{
   if(b.disabled)return;
   if(etapas[paso]!==etapa){decir('Probá con esta pista. '+etapas[paso][2]);return}
   b.disabled=true;b.classList.add('guardado');
   paso++;nodo('span','numero',String(paso),b);
   if(paso===etapas.length){meta('¡Brotó una plantita! La danta ayudó a llevar la semilla a otro lugar. Solo algunas semillas germinan.');return}
   efecto('hojas');pista()
  },'ficha',lista);
  galeria(etapa[0],'',b);nodo('span','',etapa[1],b)
 }
}
