/* Escenas de Explora el Cerro: registro de arte y capas de cada capítulo.
   Este archivo es el punto de entrada del arte. Las reglas completas están en docs/contrato-arte.md.

   recursosArte: cada clave es un recurso gráfico. Una clave igual a la de un dibujo provisional
   (por ejemplo 'oak1' o 'puya') lo reemplaza en todo el juego. Campos:
     src        ruta del archivo relativa a explora/, en WebP
     ancho,alto tamaño real del archivo en píxeles (la prueba tools/arte.test.mjs lo comprueba)
     ancla      [fracción del ancho, fracción del alto] del punto que se apoya en el suelo; por defecto [.5,1]
     version    número que se sube cada vez que cambia el archivo
     capitulos  ids de los capítulos que lo usan (sin este campo se considera común; [] solo si una escena lo pide)
     fotogramas {n,columnas,fps,bucle,reposo} si es una hoja de fotogramas de celdas iguales
     sonido     nota breve si el recurso necesita un sonido nuevo
   Ejemplo, sin activar:
     oak1:{src:'arte/comun/roble-1.webp',ancho:576,alto:540,ancla:[.5,.98],version:1}
     colibri:{src:'arte/cap1-despertar/colibri.webp',ancho:512,alto:256,ancla:[.5,.6],version:1,capitulos:['despertar'],
      fotogramas:{n:2,columnas:2,fps:15,bucle:true,reposo:0},sonido:'zumbido suave al acercarse'}
   Estas claves nunca se reemplazan: danta, gp_1_visera, gp_2_rubia, gp_3_rizada y gp_4_gorro. */
const recursosArte={};

/* escenas: la portada y cada capítulo, con el mismo id que su ruta en senderos.js (o el que nombra ruta.escena).
     horizonte  fracción del alto de pantalla donde está la línea del horizonte
     semilla    número fijo para que lo disperso quede siempre en el mismo lugar
     paleta     seis colores de la escena provisional: cielo alto, cielo bajo y cuatro verdes del suelo
     colores    (opcional) tonos por plano de las capas provisionales: sombra, bosque, bruma, follaje, acento, lejos
     piezas     (opcional) claves del registro que la escena necesita aunque su entrada tenga capitulos:[]
     bajoDemanda (opcional) claves que solo se piden al abrir una vista (un microjuego); no se precargan, pero cuentan
                en el presupuesto de la escena
     capas      de atrás hacia adelante según z. z<100 detrás de los objetos y la danta, z>=200 delante.
   Cada capa tiene id, z y tipo (cielo, banda, textura, dispersos, zona o pantalla), y además src (clave de
   recursosArte), provisional (nombre de una capa dibujada por código en paisaje.js) o ambos: el recurso se usa
   cuando está cargado y lo provisional mientras tanto. dinamica:true la dibuja en cada cuadro (máximo tres).
   Ejemplos por tipo, sin activar:
     {id:'cielo',z:0,tipo:'cielo',src:'cielo-turbera',foco:[.5,1]}
     {id:'lejania',z:30,tipo:'banda',src:'montanas-turbera',alto:.16,altoMinS:70,lineaHorizonte:500,dy:.06,repetir:true}
     {id:'suelo',z:60,tipo:'textura',src:'pasto-512',franja:[.245,1],opacidad:.35,degradado:['#b4d983','#7ab875','#438766']}
     {id:'flores',z:80,tipo:'dispersos',claves:['flor-a','flor-b'],cantidad:40,franja:[.3,1],altoS:[6,14],reflejar:true,semilla:11}
     {id:'charca',z:90,tipo:'zona',src:'charca',x:17,y:10,ancla:[.5,.5],altoS:90}
     {id:'sol',z:10,tipo:'pantalla',src:'sol',x:.74,y:.19,ancla:[.5,.5],alto:.15,vertical:{x:.7,y:.17}}
     {id:'niebla',z:200,tipo:'banda',src:'niebla',alto:.1,dy:.08,repetir:true,dinamica:true,deriva:6,opacidad:.3} */
const capasComunes=[
 {id:'cielo',z:0,tipo:'cielo',provisional:'cielo'},
 {id:'astro',z:10,tipo:'pantalla',provisional:'astro'},
 {id:'nubes',z:20,tipo:'banda',provisional:'nubes'},
 {id:'lejania',z:30,tipo:'banda',provisional:'lejania'},
 {id:'cerros',z:40,tipo:'banda',provisional:'cerros'}
];
/* Fondos panorámicos del parque (docs/contrato-arte.md, secciones 3, 13 y 14). Solo el parque los usa: capasComunes
   sigue igual para las demás escenas. clave es la entrada que ChatGPT registrará en recursosArte con capitulos:[].
   La capa recibe src únicamente si esa clave está registrada, porque el validador rechaza un src sin registro: con la
   rama de código sola se ven los dibujos provisionales y, en una entrega parcial, cada plano que llega reemplaza solo
   al suyo. anticipar:false evita descargarlos mientras se juega El despertar; se piden al entrar al parque.
   lineaHorizonte es la fila del archivo que se apoya en el horizonte, contada desde arriba. Si la entrada del registro
   declara lineaHorizonte o foco, la capa toma ese valor, porque lo fija quien dibuja el archivo; el motor siempre lo
   lee en la capa. Los valores de respaldo son las filas medidas en los WebP del PR 4: 226 en la lejanía (85802c9),
   164 en los cerros y 240 en la arboleda (ba8082e). alto, altoMinS y dy se ajustan aquí sin tocar el motor. extender
   alarga la última fila de los cerros, opaca y de un solo color, hasta el suelo. */
const fondosParque={
 cielo:{id:'cielo',z:0,tipo:'cielo',provisional:'cielo',clave:'cieloParque',foco:[.5,1]},
 lejania:{id:'lejania',z:30,tipo:'banda',provisional:'lejania',clave:'lejaniaParque',alto:.25,altoMinS:90,dy:0,lineaHorizonte:226,repetir:true},
 cerros:{id:'cerros',z:40,tipo:'banda',provisional:'cerros',clave:'cerrosParque',alto:.12,altoMinS:66,dy:0,lineaHorizonte:164,repetir:true,extender:true},
 arboleda:{id:'arboleda',z:50,tipo:'banda',provisional:'arboleda',especie:'robles',clave:'arboledaParque',alto:.04,altoMinS:56,dy:.056,lineaHorizonte:240,repetir:true}
};
const fondoParque=id=>{
 const c=fondosParque[id],e=Object.hasOwn(recursosArte,c.clave)?recursosArte[c.clave]:null;
 if(!e)return {...c,anticipar:false};
 return {...c,anticipar:false,src:c.clave,...(e.lineaHorizonte!=null?{lineaHorizonte:e.lineaHorizonte}:{}),...(e.foco?{foco:[...e.foco]}:{})}
};
/* La turbera (docs/contrato-arte.md, sección 20, y docs/identidad-visual/la-turbera.md del PR 4). Cada plano recibe
   src solo si su clave está registrada, con la fila de horizonte y el foco que trae la entrada; las medidas de pantalla
   (alto, altoMinS, dy, escalaAncha) son las de la composición del PR 4. Sin la clave se dibuja el provisional del plano.
   Las imágenes de la turbera solo se piden al entrar al humedal (anticipar:false). */
function planoTurbera(id,z,tipo,provisional,ajustes={}){
 const k=id+'Turbera',r=Object.hasOwn(recursosArte,k)?recursosArte[k]:null;
 return {id,z,tipo,provisional,anticipar:false,...ajustes,...(r?{src:k}:{}),
  ...(r?.lineaHorizonte!=null?{lineaHorizonte:r.lineaHorizonte}:{}),...(r?.foco?{foco:[...r.foco]}:{})}
}
// Plantas de los objetivos y del borde: id del objeto, clave del WebP y alto en unidades S con la nueva ilustración.
const plantasTurbera={cojin:['cojinTurbera',46],puya:['puyaTurbera',131],macolla:['chusqueaTurbera',86],
 borde:['arbustoTurbera',58],helecho:['helechoTurbera',42]};
// Las plantas del bosque conservan su clave lógica para la libreta y la partida.
const vegetacionVia={espera:['robleAdulto',143],canas:['chusqueaTurbera',85],fruta:['frutosCarretera',62],roseta:['puyaParamo',85]};
function planoCarretera(id,z,tipo,provisional,ajustes={}){
 const k=id+'Carretera',r=Object.hasOwn(recursosArte,k)?recursosArte[k]:null;
 return {id,z,tipo,provisional,anticipar:false,...ajustes,...(r?{src:k}:{}),
  ...(r?.lineaHorizonte!=null?{lineaHorizonte:r.lineaHorizonte}:{}),...(r?.foco?{foco:[...r.foco]}:{})}
}
// El poblado toma el perfil de la cordillera de La carretera. Cada plano conserva el foco y la fila del WebP.
function planoPoblado(id,clave,z,tipo,provisional,ajustes={}){
 const r=Object.hasOwn(recursosArte,clave)?recursosArte[clave]:null;
 return {id,z,tipo,provisional,anticipar:false,...ajustes,...(r?{src:clave}:{}),
  ...(r?.lineaHorizonte!=null?{lineaHorizonte:r.lineaHorizonte}:{}),...(r?.foco?{foco:[...r.foco]}:{})}
}
const dibujosPoblado={
 casa2:['sodaPoblado',103],vecina:['vecinaPoblado',77],turista:['visitanteCamara',70],
 jardin:['daliaPoblado',91],cerco:['frutosCarretera',66],roble:['robleAdulto',154]
};
// Capas provisionales de un capítulo. Las opciones reproducen la escena publicada sin cambiar un píxel.
// camino:false deja la escena sin sendero (la carretera no lleva ningún camino hacia el asfalto).
function escenaProvisional({arboleda='robles',marco='helechos',marcoAncho=true,camino={},extra=[],niebla=null}={}){
 const capas=[...capasComunes,
  {id:'arboleda',z:50,tipo:'dispersos',provisional:'arboleda',especie:arboleda},
  {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
  ...(camino?[{id:'camino',z:70,tipo:'pantalla',provisional:'camino',...camino}]:[]),
  {id:'pradera',z:80,tipo:'dispersos',provisional:'pradera'},
  ...extra,
  {id:'marco',z:95,tipo:'dispersos',provisional:'marco',especie:marco}];
 if(marcoAncho)capas.push({id:'marcoAncho',z:96,tipo:'pantalla',provisional:'marcoAncho'});
 if(niebla)capas.push({id:'niebla',z:200,tipo:'banda',provisional:'niebla',dinamica:true,...niebla});
 capas.push({id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true});
 capas.push({id:'primerPlano',z:220,tipo:'pantalla',provisional:'primerPlano'});
 return capas
}
// El páramo usa el matorral como franja baja. Las macollas tienen su propia imagen en este capítulo.
const plantasParamo={pasado:['hojasParamo',77],altura:['chusqueaParamo',87],otra:['puyaParamo',96],arbusto:['arbustoParamo',56]};
function planoParamo(id,z,tipo,provisional,ajustes={}){
 const k=(id==='arboleda'?'matorral':id)+'Paramo',r=Object.hasOwn(recursosArte,k)?recursosArte[k]:null;
 return {id,z,tipo,provisional,anticipar:false,...ajustes,...(r?{src:k}:{}),
  ...(r?.lineaHorizonte!=null?{lineaHorizonte:r.lineaHorizonte}:{}),...(r?.foco?{foco:[...r.foco]}:{})}
}
const escenas={
 portada:{horizonte:.5,semilla:97,paleta:['#8acfdc','#fff6c7','#b4d983','#7ab875','#438766','#42866b'],capas:[
  ...capasComunes,
  {id:'arboleda',z:50,tipo:'dispersos',provisional:'arboleda',especie:'robles'},
  {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
  {id:'camino',z:70,tipo:'pantalla',provisional:'camino',fase:0},
  {id:'pradera',z:80,tipo:'dispersos',provisional:'pradera'},
  {id:'bosque',z:90,tipo:'pantalla',provisional:'portadaBosque'},
  {id:'flora',z:91,tipo:'pantalla',provisional:'portadaFlora'},
  {id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true},
  {id:'primerPlano',z:220,tipo:'pantalla',provisional:'primerPlano'}]},
 despertar:{horizonte:.245,semilla:97,paleta:['#8acfdc','#fff6c7','#b4d983','#7ab875','#438766','#42866b'],
  // El concierto del amanecer pide el jilguero al abrir la libreta y la insignia solo al pintarla. No van en bajoDemanda
  // porque El despertar es la escena de la carga inicial: se miden aparte (docs/contrato-arte.md, sección 24). Los cantos
  // no son arte: son dos MP3 locales que se piden al escuchar (explora/concierto.js).
  capas:escenaProvisional({camino:{fase:0}})},
 robledal:{horizonte:.245,semilla:98,paleta:['#79bebb','#f9f1be','#a0c779','#5d9e75','#2a6c59','#306855'],
  capas:escenaProvisional({marco:'robles',camino:{fase:1}}),
  // El bosque escondido y El jardín del roble: los tres robles, las cuatro epífitas y la lupa de la orquídea.
  bajoDemanda:[...bosqueEscondido.robles.map(r=>r[0]),...bosqueEscondido.plantas.map(p=>p[0]),bosqueEscondido.detalle]},
 /* Capítulo 4: la turbera, humedal de montaña con espejos de agua y cojines de Sphagnum, y una transición de puyas,
    helechos, chusqueas y arbustos hacia el bosque (León Alfaro y Reyes Chaves, 2018, doi:10.22458/urj.v10i1.2030).
    Sin visitas, senderos públicos, caminos, pasarelas ni construcciones: la escena no tiene camino. La composición es
    la del PR 4 (capa orillas en paisaje.js): la laguna oscura del noroeste (17, 10) es parte del humedal y no moja a la
    danta; la charca de baño (79, 84) es la única que moja (nivelCharca), y el barro del centro izquierdo queda limpio
    para las huellas de Detectives del barro, que se pintan aparte. Paleta C con la luz de la tarde de la ruta. Solo la
    niebla y las motas se dibujan en cada cuadro. */
 turbera:{horizonte:.245,semilla:99,paleta:['#8dbdcf','#f7d8ab','#c3d16f','#a1bc56','#74a165','#2a6964'],
  colores:{sombra:'#143e32',bosque:'#347b7a',bruma:'#8dbdcf',follaje:'#b4c750',acento:'#eaa449',lejos:'#619ca5',agua:'#26494f'},
  piezas:['lagunaTurbera','charcaTurbera','barroTurbera',...Object.values(plantasTurbera).map(p=>p[0])],
  // Detectives del barro: las cuatro huellas, los animales y la insignia, solo al abrir el microjuego.
  bajoDemanda:[...detectivesBarro.animales.flatMap(({id})=>[claveHuella(id),claveAnimal(id)]),'insigniaDetectiveFauna'],
  capas:[
   planoTurbera('cielo',0,'cielo','cielo'),
   {id:'astro',z:10,tipo:'pantalla',provisional:'solTurbera'},
   planoTurbera('lejania',30,'banda','lejania',{alto:.162,altoMinS:68,dy:0,escalaAncha:1.16}),
   planoTurbera('cerros',40,'banda','cerros',{alto:.132,altoMinS:61,dy:.028,escalaAncha:1.21,extender:true}),
   planoTurbera('suelo',48,'textura','pisoTurbera',{franja:[.286,1],degradado:['#afb864','#8eaa65','#2a655a'],opacidad:.44}),
   planoTurbera('arboleda',50,'banda','arboleda',{alto:.102,altoMinS:50,dy:.054,escalaAncha:1.36,especie:'robles'}),
   {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
   {id:'orillas',z:90,tipo:'zona',provisional:'orillasTurbera'},
   {id:'niebla',z:200,tipo:'banda',provisional:'niebla',dinamica:true,opacidad:.115},
   {id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true},
   {id:'primerPlano',z:220,tipo:'pantalla',provisional:'frenteTurbera'}]},
 // Capítulo 6. Las dos dantas permanecen en orillas opuestas de la Interamericana.
 carretera:{horizonte:.22,semilla:100,paleta:['#8fc2dc','#fce5bb','#c6d975','#93b86b','#668e74','#45745d'],
  colores:{sombra:'#143e32',bosque:'#347b7a',bruma:'#ffe4b8',acento:'#eaa449',lejos:'#779ca8'},
  anticipar:false,piezas:['robleAdulto','interamericanaTramo','orillaCarretera','avisoDanta','frutosCarretera','puyaParamo','chusqueaTurbera'],
  bajoDemanda:['mochilaCarretera','insigniaProtectorCaminos'],
  capas:[
   planoCarretera('cielo',0,'cielo','cielo',{altoCielo:.265}),
   {id:'astro',z:10,tipo:'pantalla',provisional:'solVia'},
   planoCarretera('lejania',30,'banda','lejania',{alto:.124,continua:true,altoMinS:51,dy:0,escalaAncha:1.1}),
   planoCarretera('cerros',40,'banda','cerros',{alto:.124,continua:true,altoMinS:50,dy:.034,escalaAncha:1.04,extender:true}),
   planoCarretera('suelo',48,'textura','pisoTurbera',{franja:[.264,1],degradado:['#aeac51','#bfba72','#98b66e','#326857'],opacidad:.55}),
   planoCarretera('arboleda',50,'banda','arboleda',{alto:.089,continua:true,altoMinS:42,dy:.063,escalaAncha:1.22,especie:'robles'}),
   {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
   {id:'carretera',z:90,tipo:'zona',provisional:'carretera'},
   {id:'niebla',z:200,tipo:'banda',provisional:'niebla',dinamica:true,opacidad:.082},
   {id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true},
   {id:'primerPlano',z:220,tipo:'pantalla',provisional:'frenteVia'}]},
 jardinera:{horizonte:.245,semilla:101,paleta:['#a29ccc','#ffe2ba','#bac877','#759e73','#597967','#346555'],
  capas:escenaProvisional({marco:'robles',camino:{fase:4}})},
 // El páramo. La torre se dibuja en el horizonte, fuera de la superficie de juego.
 paramo:{horizonte:.22,semilla:102,paleta:['#aeabd8','#ffdfad','#d2d882','#8aba76','#65856e','#447763'],
  colores:{sombra:'#143e32',bosque:'#347b7a',bruma:'#d4e4ea',acento:'#eaa449',lejos:'#799ead'},
  piezas:['torreTelecomunicaciones','accesoRestringido','pajonalParamo','rocaParamo',...Object.values(plantasParamo).map(p=>p[0])],
  bajoDemanda:['humoParamo','insigniaVigilanteParamo'],
  capas:[
   planoParamo('cielo',0,'cielo','cielo',{altoCielo:.259}),
   {id:'astro',z:10,tipo:'pantalla',provisional:'solParamo'},
   planoParamo('lejania',30,'banda','lejania',{alto:.126,altoMinS:62,dy:0,escalaAncha:1.06}),
   planoParamo('cerros',40,'banda','cerros',{alto:.114,altoMinS:46,dy:.03,escalaAncha:1.01,extender:true}),
   {id:'cumbre',z:43,tipo:'pantalla',provisional:'cumbreParamo'},
   planoParamo('suelo',48,'textura','pisoTurbera',{franja:[.258,1],degradado:['#ceaf64','#c8b76f','#93a456','#346b58'],opacidad:.47}),
   planoParamo('arboleda',50,'banda','arboleda',{alto:.071,altoMinS:38,dy:.051,escalaAncha:1.07,especie:'bambu'}),
   {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
   {id:'bahias',z:70,tipo:'zona',provisional:'bahiasParamo'},
   {id:'pajonal',z:84,tipo:'dispersos',provisional:'pajonalParamo'},
   {id:'niebla',z:200,tipo:'banda',provisional:'niebla',dinamica:true,opacidad:.18,opacidadFinal:.065},
   {id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true},
   {id:'primerPlano',z:220,tipo:'pantalla',provisional:'frenteParamo'}]},
 // El poblado al ocaso. El camino termina en el robledal. La libreta pide sus propios objetos al abrirse.
 poblado:{horizonte:.245,semilla:104,paleta:['#8dbdcf','#fcd7ad','#c9d983','#86b878','#5f8a6c','#3f725c'],
  colores:{sombra:'#143e32',bosque:'#347b7a',bruma:'#ffdeb8',acento:'#eaa449',lejos:'#748da2'},
  anticipar:false,piezas:['casaPoblado','senderoTierra','huertaPoblado','cercaPoblado','mascotasPoblado',
   ...Object.values(dibujosPoblado).map(p=>p[0])],
  bajoDemanda:['corazonBellota','insigniaAmigoDantas','iconoFoto','comidaVisitante','mochilaCarretera'],
  capas:[
   planoPoblado('cielo','cieloPoblado',0,'cielo','cielo',{altoCielo:.285}),
   {id:'astro',z:10,tipo:'pantalla',provisional:'solPoblado'},
   planoPoblado('lejania','lejaniaCarretera',30,'banda','lejania',{alto:.107,continua:true,altoMinS:42,dy:0}),
   planoPoblado('cerros','cerrosCarretera',40,'banda','cerros',{alto:.105,continua:true,escalaAncha:1.21,altoMinS:49,dy:.022,extender:true}),
   planoPoblado('suelo','pastoParque',48,'textura','pisoTurbera',{franja:[.278,1],degradado:['#b5aa52','#d1c37b','#98b668','#206053'],opacidad:.41}),
   planoPoblado('arboleda','arboledaPoblado',50,'banda','arboleda',{alto:.096,continua:true,escalaAncha:1.4,altoMinS:44,dy:.063,especie:'robles'}),
   {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
   {id:'huertos',z:80,tipo:'zona',provisional:'huertosPoblado'},
   {id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true},
   {id:'primerPlano',z:220,tipo:'pantalla',provisional:'frentePoblado'}]},
 /* El parque: claro del puesto, senderos y robledal en un solo terreno (Vida libre y capítulo 2).
    Mide cinco pantallas de ancho y tres zonas de juego de alto. Las capas lejanas se desplazan menos que el suelo
    (profundidad 0,3 y 0,6; ver docs/contrato-arte.md, sección 13). Todas las coordenadas del terreno están en
    porcentajes del mundo: abscisas de oeste a este y ordenadas desde la Interamericana hacia el sur. */
 parque:{horizonte:.245,semilla:103,mundo:{ancho:5,alto:3},
  // Paleta C · Explorador naturalista (docs/identidad-visual): los seis tonos que usa el motor salen de los cinco
  // colores de referencia. Cielo: bruma arriba y ámbar con 60 % de papel #fffbed abajo. Suelo, de claro a oscuro:
  // follaje con 20 % de papel, follaje con 15 % y 50 % de bosque, y bosque con 30 % de sombra.
  paleta:['#8dbdcf','#f7d8ab','#c3d16f','#a1bc56','#74a165','#2a6964'],
  // Colores por plano. No hay filtro sobre el lienzo: cada capa provisional usa el tono de su plano y los personajes
  // conservan sus colores. lejos es bosque con 50 % de bruma y borde, el borde de los senderos, ámbar con 40 % de
  // sombra. penumbra oscurece el suelo de forma gradual hacia el robledal (de la abscisa desde a la abscisa hasta)
  // sin tocar los senderos, que se pintan encima.
  colores:{sombra:'#143e32',bosque:'#347b7a',bruma:'#8dbdcf',follaje:'#b4c750',acento:'#eaa449',lejos:'#619ca5',borde:'#947b40',
   penumbra:{desde:36,hasta:20,alfa:.16}},
  // Piezas del registro que pide la escena aunque su entrada no nombre el capítulo (ver recursos.clavesDe).
  // Mientras no estén registradas o si falla la carga, el bosque y el árbol de referencia usan oak1 y oak2, el
  // quetzal su propia rama y el suelo, los caminos y la Interamericana sus dibujos provisionales. Las cuatro
  // texturas del terreno se piden una sola vez para Vida libre y Los senderos.
  piezas:['robleJoven','robleAdulto','robleVeterano','aguacatillo',
   'pastoParque','sotobosqueParque','senderoTierra','lastreProvidencia','interamericanaTramo',
   'orillasSenderos',
   'visitanteCamara','visitanteComida','visitanteSaluda','iconoFoto','comidaVisitante',
   'estacionamientoParque','vehiculoFrente1','vehiculoEspalda1','vehiculoFrente2','vehiculoEspalda2',
   'vehiculoFrente3','vehiculoEspalda3'],
  // Al volver al roble veterano en Vida libre se abre El jardín del roble con sus cuatro epífitas.
  bajoDemanda:[...bosqueEscondido.plantas.map(p=>p[0]),bosqueEscondido.detalle],
  interamericana:[2,8],limiteDanta:10.5,
  providencia:[88.4,92],
  // Los ambientes cambian de nombre en la pantalla sin pausa: hasta qué abscisa llega cada uno.
  ambientes:[{id:'robledal',nombre:'El robledal',hasta:30},{id:'senderos',nombre:'Los senderos',hasta:71},{id:'puesto',nombre:'El puesto',hasta:101}],
  claro:{cesped:[79,34,9,22],parqueo:[76,87.5,40,52]},
  // Trazados donde pueden estar las personas: la red de senderos y el paseo del claro. Las visitas nunca salen de ellos.
  trazados:{
   senderos:[
    [[71,30],[63,26],[54,32],[45,27],[36,33],[27,38],[16,44]],
    [[71,64],[63,70],[54,64],[45,74],[36,66],[27,58],[16,44]],
    [[45,74],[49,95]]],
   claro:[[[86,36],[80,30],[74,31],[71,30]]]
  },
  // respeta: se queda en su trazado y toma fotos de lejos. alimenta: intenta darle comida desde el sendero.
  visitantes:[
   {tipo:'respeta',trazado:'senderos',n:0,inicio:.32},{tipo:'alimenta',trazado:'senderos',n:0,inicio:.72},
   {tipo:'respeta',trazado:'senderos',n:1,inicio:.55},{tipo:'alimenta',trazado:'senderos',n:1,inicio:.18},
   {tipo:'respeta',trazado:'senderos',n:2,inicio:.92},{tipo:'respeta',trazado:'claro',n:0,inicio:.3,figura:'visitanteSaluda'}],
  // Árboles del bosque por franjas: el robledal es denso y los senderos más abiertos.
  // roble: clave de los árboles grandes de la franja. joven: entre esas abscisas los grandes son robles jóvenes.
  bosque:[{x:[1,29],grandes:22,chicos:16,semilla:733,roble:'robleAdulto'},{x:[29,70],grandes:12,chicos:24,semilla:734,joven:[29,37]}],
  // El sol y su halo (z 10), las nubes (z 20) y la bruma (z 55) siguen como están; el suelo va a profundidad 1.
  capas:[
  fondoParque('cielo'),
  ...capasComunes.filter(c=>c.id==='astro'||c.id==='nubes').map(c=>({...c})),
  fondoParque('lejania'),fondoParque('cerros'),fondoParque('arboleda'),
  {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
  {id:'suelo',z:60,tipo:'textura',provisional:'suelo'},
  {id:'pradera',z:80,tipo:'dispersos',provisional:'pradera'},
  {id:'senderos',z:82,tipo:'zona',provisional:'senderos'},
  {id:'interamericana',z:84,tipo:'zona',provisional:'interamericana'},
  {id:'providencia',z:85,tipo:'zona',provisional:'providencia'},
  {id:'claro',z:86,tipo:'zona',provisional:'claro'},
  // Vida libre: la turbera, el páramo, la carretera y el poblado al este del parque (corredor.js). En el capítulo 2 no dibuja nada.
  {id:'este',z:87,tipo:'zona',provisional:'ambientesCerro'},
  {id:'bosque',z:88,tipo:'dispersos',provisional:'bosque'},
  {id:'marco',z:95,tipo:'dispersos',provisional:'marco',especie:'robles',omitir:[0,.1]},
  {id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true},
  {id:'primerPlano',z:220,tipo:'pantalla',provisional:'primerPlano'}]}
};

