/* Escenas de Explora el Cerro: registro de arte y capas de cada capítulo.
   Este archivo es el punto de entrada del arte. Las reglas completas están en docs/contrato-arte.md.

   recursosArte: cada clave es un recurso gráfico. Una clave igual a la de un dibujo provisional
   (por ejemplo 'oak1' o 'puya') lo reemplaza en todo el juego. Campos:
     src        ruta del archivo relativa a explora/, en WebP
     ancho,alto tamaño real del archivo en píxeles (la prueba tools/arte.test.mjs lo comprueba)
     ancla      [fracción del ancho, fracción del alto] del punto que se apoya en el suelo; por defecto [.5,1]
     version    número que se sube cada vez que cambia el archivo
     capitulos  ids de los capítulos que lo usan (sin este campo se considera común)
     fotogramas {n,columnas,fps,bucle,reposo} si es una hoja de fotogramas de celdas iguales
     sonido     nota breve si el recurso necesita un sonido nuevo
   Ejemplo, sin activar:
     oak1:{src:'arte/comun/roble-1.webp',ancho:576,alto:540,ancla:[.5,.98],version:1}
     colibri:{src:'arte/cap1-despertar/colibri.webp',ancho:512,alto:256,ancla:[.5,.6],version:1,capitulos:['despertar'],
      fotogramas:{n:2,columnas:2,fps:15,bucle:true,reposo:0},sonido:'zumbido suave al acercarse'}
   Estas claves nunca se reemplazan: danta, gp_1_visera, gp_2_rubia, gp_3_rizada y gp_4_gorro. */
// Las tres visitas comparten la misma secuencia. La celda 7 queda como saludo de reserva.
function hojaVisitante(src){
 return {src,ancho:768,alto:576,ancla:[.5,1],version:1,capitulos:[],
  fotogramas:{n:8,columnas:4,fps:8,bucle:true,reposo:4,
   estados:{camina:[0,3],reposo:[4],foto:[5],ofrece:[6],retrocede:[0,3]}}}
}
// El punto entre las llantas apoya ambas vistas en la sombra que pone el motor.
function vistaVehiculo(src){
 return {src,ancho:256,alto:224,ancla:[.5,1],version:1,capitulos:[]}
}
const recursosArte={
 // El puesto comparte imagen entre el recorrido, el mapa y las fichas.
 // El atlas conserva la cabaña provisional por si falta el WebP.
 cabin:{src:'arte/comun/puesto-guardaparques.webp',
  ancho:640,alto:480,ancla:[.5,.95],version:1},
 // La libreta puede solicitarla con recursos.cargar al mostrar el premio.
 // Sin precarga por capítulo mientras la recompensa esté en revisión.
 insigniaExploradorBosque:{src:'arte/insignias/explorador-del-bosque.webp',
  ancho:256,alto:256,ancla:[.5,.5],version:1,capitulos:[]},
 // El concierto del amanecer y El fotógrafo de la naturaleza. La rama está incluida en el jilguero.
 jilgueroAmanecer:{src:'arte/cap1-despertar/jilguero.webp',
  ancho:288,alto:262,ancla:[.5,.72],anticipar:false,version:1,capitulos:[],
  sonido:'Dos cantos reales con créditos en sonidos/amanecer/creditos.json. Solo al pedirlos en la libreta.'},
 insigniaFotografoNaturaleza:{src:'arte/insignias/fotografo-de-la-naturaleza.webp',
  ancho:256,alto:256,ancla:[.5,.5],anticipar:false,version:1,capitulos:[]},
 insigniaGuardianRobles:{src:'arte/insignias/guardian-de-los-robles.webp',
  ancho:256,alto:256,ancla:[.5,.5],version:1,capitulos:[]},
 // Piezas de la matriz de Vida libre. Las posiciones del boceto están en
 // docs/identidad-visual/vida-libre.json. Se cargarán al integrar cada sector.
 torreTelecomunicaciones:{src:'arte/comun/torre-telecomunicaciones.webp',
  ancho:300,alto:600,ancla:[.5,1],anticipar:false,version:1,capitulos:[]},
 accesoRestringido:{src:'arte/comun/acceso-restringido.webp',
  ancho:126,alto:192,ancla:[.5,1],anticipar:false,version:1,capitulos:[]},
 casaPoblado:{src:'arte/comun/casa-poblado.webp',
  ancho:360,alto:246,ancla:[.5,1],version:1,capitulos:[]},
 // La escena parque pide estos planos por separado. El sol lo dibuja el motor.
 // El foco y las filas de horizonte están medidos en las imágenes exportadas.
 cieloParque:{src:'arte/parque/cielo-parque.webp',
  ancho:1024,alto:768,foco:[.5,1],version:1,capitulos:[]},
 lejaniaParque:{src:'arte/parque/lejania-parque.webp',
  ancho:2048,alto:512,lineaHorizonte:226,version:1,capitulos:[]},
 // El valle deja ver las cumbres del fondo. La última fila opaca llega hasta el suelo.
 cerrosParque:{src:'arte/parque/cerros-parque.webp',
  ancho:2048,alto:384,lineaHorizonte:164,version:1,capitulos:[]},
 // Las copas se desplazan con la arboleda y la base queda tras el borde del terreno.
 arboledaParque:{src:'arte/parque/arboleda-parque.webp',
  ancho:2048,alto:256,lineaHorizonte:240,version:1,capitulos:[]},
 // Terreno compartido por Vida libre y Los senderos. El tramo de asfalto
 // se repite solo a lo ancho.
 pastoParque:{src:'arte/parque/pasto-parque.webp',
  ancho:512,alto:512,version:1,capitulos:[]},
 // El sotobosque se apoya en el límite del pasto por la fila 60.
 // El parque lo pide al entrar. La sombra irregular forma parte del terreno.
 sotobosqueParque:{src:'arte/parque/sotobosque-parque.webp',
  ancho:1536,alto:108,ancla:[0,60/108],anticipar:false,version:1,capitulos:[]},
 senderoTierra:{src:'arte/parque/sendero-tierra.webp',
  ancho:256,alto:256,version:1,capitulos:[]},
 // Doce motivos fijos en cuatro columnas. Cada celda se centra junto a un tramo del sendero.
 orillasSenderos:{src:'arte/parque/orillas-senderos.webp',
  ancho:256,alto:120,ancla:[.5,.5],columnas:4,filas:3,anticipar:false,version:1,capitulos:[]},
 // Vegetación de orilla en orden de lectura (64 × 40 px). El alto en S es 5/8 del ancho.
 orillasBosque:{src:'arte/parque/orillas-bosque.webp',
  ancho:256,alto:240,ancla:[.5,.5],columnas:4,filas:6,anticipar:false,version:1,capitulos:[],
  anchosS:[32,40,56,56, 32,40,40,48, 56,56,56,48, 24,32,24,24, 40,40,32,40, 40,40,40,56]},
 lastreProvidencia:{src:'arte/parque/lastre-providencia.webp',
  ancho:256,alto:256,version:1,capitulos:[]},
 interamericanaTramo:{src:'arte/parque/interamericana-tramo.webp',
  ancho:1024,alto:128,version:1,capitulos:[]},
 // El estacionamiento queda vacío para que el motor coloque los tres vehículos del atlas.
 estacionamientoParque:{src:'arte/parque/estacionamiento-parque.webp',
  ancho:768,alto:384,ancla:[.5,.5],version:1,capitulos:[]},
 // Camino a Providencia. El orden de los colores coincide con el dibujo provisional.
 vehiculoFrente1:vistaVehiculo('arte/parque/vehiculo-frente-1.webp'),
 vehiculoEspalda1:vistaVehiculo('arte/parque/vehiculo-espalda-1.webp'),
 vehiculoFrente2:vistaVehiculo('arte/parque/vehiculo-frente-2.webp'),
 vehiculoEspalda2:vistaVehiculo('arte/parque/vehiculo-espalda-2.webp'),
 vehiculoFrente3:vistaVehiculo('arte/parque/vehiculo-frente-3.webp'),
 vehiculoEspalda3:vistaVehiculo('arte/parque/vehiculo-espalda-3.webp'),
 // El motor refleja las figuras, proyecta la sombra y agrega la comida sobre la mano vacía.
 visitanteCamara:hojaVisitante('arte/parque/visitante-camara.webp'),
 visitanteComida:hojaVisitante('arte/parque/visitante-comida.webp'),
 visitanteSaluda:hojaVisitante('arte/parque/visitante-saluda.webp'),
 iconoFoto:{src:'arte/parque/icono-foto.webp',
  ancho:64,alto:64,ancla:[.5,.5],version:1,capitulos:[]},
 comidaVisitante:{src:'arte/parque/comida-visitante.webp',
  ancho:96,alto:64,ancla:[.5,.5],version:1,capitulos:[]},
 // El ancla sigue el pie del tronco, incluso en el veterano de copa asimétrica.
 robleJoven:{src:'arte/comun/roble-joven.webp',
  ancho:198,alto:336,ancla:[.48,1],version:2,capitulos:[]},
 robleAdulto:{src:'arte/comun/roble-adulto.webp',
  ancho:325,alto:459,ancla:[.47,1],version:2,capitulos:[]},
 robleVeterano:{src:'arte/comun/roble-veterano.webp',
  ancho:670,alto:540,ancla:[.42,1],version:2,capitulos:[],
  // En la vista de detalle, [x del apoyo, y del apoyo, alto de la planta]
  // se mide en píxeles del roble sin escalar. Se refleja el conjunto.
  epifitas:{
   helechoEpifito:[276,308,119],bromeliaTanque:[283,167,107],
   orquideaEpifita:[431,340,63],musgoRama:[127,290,70]
  }},
 // El ancla se apoya en la corteza. Algunas hojas cuelgan por debajo.
 helechoEpifito:{src:'arte/comun/helecho-epifito.webp',
  ancho:137,alto:120,ancla:[.5,.57],version:2,capitulos:[]},
 bromeliaTanque:{src:'arte/comun/bromelia-tanque.webp',
  ancho:143,alto:120,ancla:[.5,.75],version:2,capitulos:[]},
 // Cepa de orquídeas mosca de altura, inspirada en Telipogon costaricensis.
 orquideaEpifita:{src:'arte/comun/orquidea-epifita.webp',
  ancho:178,alto:102,ancla:[.5,.885],version:2,capitulos:[]},
 // Recorte de la flor superior para la lupa. Solo al abrir la ficha.
 detalleOrquideaMosca:{src:'arte/interfaz/detalle-orquidea-mosca.webp',
  ancho:168,alto:168,ancla:[.5,.5],version:1,capitulos:[]},
 musgoRama:{src:'arte/comun/musgo-rama.webp',
  ancho:178,alto:120,ancla:[.5,.62],version:2,capitulos:[]},
 // La turbera. La escena pide cada pieza al entrar. Las claves propias evitan cambiar
 // la puya del páramo y el musgo del jardín del roble. El barro no incluye rastros.
 cieloTurbera:{src:'arte/cap4-turbera/cielo-turbera.webp',
  ancho:896,alto:448,foco:[0.64,0],anticipar:false,version:1,capitulos:[]},
 lejaniaTurbera:{src:'arte/cap4-turbera/lejania-turbera.webp',
  ancho:1408,alto:192,lineaHorizonte:156,anticipar:false,version:1,capitulos:[]},
 cerrosTurbera:{src:'arte/cap4-turbera/cerros-turbera.webp',
  ancho:1408,alto:288,lineaHorizonte:225,anticipar:false,version:1,capitulos:[]},
 arboledaTurbera:{src:'arte/cap4-turbera/arboleda-turbera.webp',
  ancho:1100,alto:200,lineaHorizonte:161,anticipar:false,version:1,capitulos:[]},
 sueloTurbera:{src:'arte/cap4-turbera/suelo-turbera.webp',
  ancho:512,alto:512,anticipar:false,version:1,capitulos:[]},
 lagunaTurbera:{src:'arte/cap4-turbera/laguna-turbera.webp',
  ancho:716,alto:208,ancla:[0.5,0.56],anticipar:false,version:1,capitulos:[]},
 charcaTurbera:{src:'arte/cap4-turbera/charca-turbera.webp',
  ancho:404,alto:178,ancla:[0.55,0.616],agua:[223,94,135,53],anticipar:false,version:1,capitulos:[]},
 barroTurbera:{src:'arte/cap4-turbera/barro-turbera.webp',
  ancho:480,alto:190,ancla:[0.5,0.5],anticipar:false,version:1,capitulos:[]},
 cojinTurbera:{src:'arte/cap4-turbera/cojin-turbera.webp',
  ancho:280,alto:148,ancla:[0.5,0.935],anticipar:false,version:1,capitulos:[]},
 puyaTurbera:{src:'arte/cap4-turbera/puya-turbera.webp',
  ancho:178,alto:384,ancla:[0.54,0.935],anticipar:false,version:1,capitulos:[]},
 helechoTurbera:{src:'arte/cap4-turbera/helecho-turbera.webp',
  ancho:176,alto:126,ancla:[0.49,0.905],anticipar:false,version:1,capitulos:[]},
 chusqueaTurbera:{src:'arte/cap4-turbera/chusquea-turbera.webp',
  ancho:180,alto:156,ancla:[0.5,0.955],anticipar:false,version:1,capitulos:[]},
 arbustoTurbera:{src:'arte/cap4-turbera/arbusto-turbera.webp',
  ancho:176,alto:120,ancla:[0.5,0.942],anticipar:false,version:1,capitulos:[]},
 // Detectives del barro. Solo se cargan las piezas de la vista abierta. Las pistas se miden
 // desde el centro, en unidades del alto de la huella [x, y, radio]. Ver docs/identidad-visual/detectives-del-barro.md.
 huellaDanta:{src:'arte/cap4-turbera/huella-danta.webp',
  ancho:272,alto:272,ancla:[0.5,0.5],pistas:[[-0.00625,-0.29063,0.16875],[-0.3125,-0.05625,0.15],[0.3,-0.0625,0.15]],
  anticipar:false,version:1,capitulos:[]},
 animalDanta:{src:'arte/cap4-turbera/animal-danta.webp',
  ancho:238,alto:168,ancla:[0.5,1],anticipar:false,version:1,capitulos:[]},
 huellaCoyote:{src:'arte/cap4-turbera/huella-coyote.webp',
  ancho:226,alto:272,ancla:[0.5,0.5],pistas:[[-0.11875,-0.38438,0.0625],[0.1125,-0.39375,0.0625],[-0.3,-0.1125,0.05937],[0.28437,-0.12812,0.05937]],
  anticipar:false,version:1,capitulos:[]},
 animalCoyote:{src:'arte/cap4-turbera/animal-coyote.webp',
  ancho:260,alto:228,ancla:[0.5,1],anticipar:false,version:1,capitulos:[]},
 huellaConejo:{src:'arte/cap4-turbera/huella-conejo.webp',
  ancho:136,alto:272,ancla:[0.5,0.5],pistas:[[0.00313,-0.30625,0.175],[0.00313,0.31562,0.13437]],
  anticipar:false,version:1,capitulos:[]},
 animalConejo:{src:'arte/cap4-turbera/animal-conejo.webp',
  ancho:258,alto:228,ancla:[0.5,1],anticipar:false,version:1,capitulos:[]},
 huellaCabro:{src:'arte/cap4-turbera/huella-cabro.webp',
  ancho:224,alto:272,ancla:[0.5,0.5],pistas:[[-0.10938,-0.31875,0.09375],[0.10312,-0.32188,0.09375]],
  anticipar:false,version:1,capitulos:[]},
 animalCabro:{src:'arte/cap4-turbera/animal-cabro.webp',
  ancho:215,alto:228,ancla:[0.5,1],anticipar:false,version:1,capitulos:[]},
 insigniaDetectiveFauna:{src:'arte/cap4-turbera/detective-de-fauna.webp',
  ancho:256,alto:256,ancla:[0.5,0.5],anticipar:false,version:1,capitulos:[]},
 // El páramo al amanecer. Los planos y las plantas se piden al entrar. La alerta y la insignia, al abrir su vista.
 cieloParamo:{src:'arte/cap5-paramo/cielo-paramo.webp',
  ancho:1024,alto:512,foco:[0.4,0.08],anticipar:false,version:1,capitulos:[]},
 lejaniaParamo:{src:'arte/cap5-paramo/lejania-paramo.webp',
  ancho:1408,alto:148,lineaHorizonte:120,anticipar:false,version:1,capitulos:[]},
 cerrosParamo:{src:'arte/cap5-paramo/cerros-paramo.webp',
  ancho:1440,alto:248,lineaHorizonte:191,anticipar:false,version:1,capitulos:[]},
 matorralParamo:{src:'arte/cap5-paramo/matorral-paramo.webp',
  ancho:1248,alto:156,lineaHorizonte:122,anticipar:false,version:1,capitulos:[]},
 sueloParamo:{src:'arte/cap5-paramo/suelo-paramo.webp',
  ancho:512,alto:512,anticipar:false,version:1,capitulos:[]},
 chusqueaParamo:{src:'arte/cap5-paramo/chusquea-paramo.webp',
  ancho:286,alto:254,ancla:[0.484,0.968],anticipar:false,version:1,capitulos:[]},
 puyaParamo:{src:'arte/cap5-paramo/puya-paramo.webp',
  ancho:255,alto:282,ancla:[0.495,0.956],anticipar:false,version:1,capitulos:[]},
 hojasParamo:{src:'arte/cap5-paramo/hojas-paramo.webp',
  ancho:235,alto:244,ancla:[0.482,0.981],anticipar:false,version:1,capitulos:[]},
 arbustoParamo:{src:'arte/cap5-paramo/arbusto-paramo.webp',
  ancho:234,alto:183,ancla:[0.524,0.966],anticipar:false,version:1,capitulos:[]},
 pajonalParamo:{src:'arte/cap5-paramo/pajonal-paramo.webp',
  ancho:170,alto:161,ancla:[0.405,0.955],anticipar:false,version:1,capitulos:[]},
 rocaParamo:{src:'arte/cap5-paramo/roca-paramo.webp',
  ancho:186,alto:135,ancla:[0.56,0.93],anticipar:false,version:1,capitulos:[]},
 humoParamo:{src:'arte/cap5-paramo/humo-paramo.webp',
  ancho:166,alto:247,ancla:[0.337,0.959],anticipar:false,version:1,capitulos:[]},
 insigniaVigilanteParamo:{src:'arte/cap5-paramo/vigilante-del-paramo.webp',
  ancho:256,alto:256,ancla:[0.5,0.5],anticipar:false,version:1,capitulos:[]},
 // El poblado. La libreta pide el corazón de bellota y la insignia solo al mostrarlos.
 cieloPoblado:{src:'arte/cap7-poblado/cielo-poblado.webp',
  ancho:1024,alto:576,foco:[0.6,0.79],anticipar:false,version:1,capitulos:[]},
 arboledaPoblado:{src:'arte/cap7-poblado/arboleda-poblado.webp',
  ancho:1152,alto:187,lineaHorizonte:184,anticipar:false,version:1,capitulos:[]},
 sodaPoblado:{src:'arte/cap7-poblado/soda-poblado.webp',
  ancho:365,alto:250,ancla:[0.5,0.98],anticipar:false,version:1,capitulos:[]},
 huertaPoblado:{src:'arte/cap7-poblado/huerta-poblado.webp',
  ancho:236,alto:126,ancla:[0.5,0.941],anticipar:false,version:1,capitulos:[]},
 cercaPoblado:{src:'arte/cap7-poblado/cerca-poblado.webp',
  ancho:236,alto:125,ancla:[0.5,0.932],anticipar:false,version:1,capitulos:[]},
 vecinaPoblado:{src:'arte/cap7-poblado/vecina-poblado.webp',
  ancho:160,alto:266,ancla:[0.5,0.979],anticipar:false,version:1,capitulos:[]},
 mascotasPoblado:{src:'arte/cap7-poblado/mascotas-poblado.webp',
  ancho:240,alto:159,ancla:[0.5,0.977],anticipar:false,version:1,capitulos:[]},
 daliaPoblado:{src:'arte/cap7-poblado/dalia-poblado.webp',
  ancho:207,alto:248,ancla:[0.49,0.975],anticipar:false,version:1,capitulos:[]},
 corazonBellota:{src:'arte/cap7-poblado/corazon-bellota.webp',
  ancho:112,alto:112,ancla:[0.5,0.5],anticipar:false,version:1,capitulos:[]},
 insigniaAmigoDantas:{src:'arte/cap7-poblado/amigo-de-las-dantas.webp',
  ancho:256,alto:256,ancla:[0.5,0.5],anticipar:false,version:1,capitulos:[]},
 // La carretera. Las capas y el margen se piden al entrar. La mochila y la insignia quedan en la libreta.
 cieloCarretera:{src:'arte/cap6-carretera/cielo-carretera.webp',
  ancho:1024,alto:512,foco:[0.54,0.59],anticipar:false,version:1,capitulos:[]},
 lejaniaCarretera:{src:'arte/cap6-carretera/lejania-carretera.webp',
  ancho:1376,alto:118,lineaHorizonte:106,anticipar:false,version:1,capitulos:[]},
 cerrosCarretera:{src:'arte/cap6-carretera/cerros-carretera.webp',
  ancho:1408,alto:231,lineaHorizonte:187,anticipar:false,version:1,capitulos:[]},
 arboledaCarretera:{src:'arte/cap6-carretera/arboleda-carretera.webp',
  ancho:1344,alto:188,lineaHorizonte:157,anticipar:false,version:1,capitulos:[]},
 sueloCarretera:{src:'arte/cap6-carretera/suelo-carretera.webp',
  ancho:512,alto:512,anticipar:false,version:1,capitulos:[]},
 frutosCarretera:{src:'arte/cap6-carretera/frutos-carretera.webp',
  ancho:222,alto:210,ancla:[0.46,0.973],anticipar:false,version:1,capitulos:[]},
 orillaCarretera:{src:'arte/cap6-carretera/orilla-carretera.webp',
  ancho:262,alto:171,ancla:[0.48,0.934],anticipar:false,version:1,capitulos:[]},
 avisoDanta:{src:'arte/cap6-carretera/aviso-danta.webp',
  ancho:192,alto:192,ancla:[0.5,0.99],anticipar:false,version:1,capitulos:[]},
 mochilaCarretera:{src:'arte/cap6-carretera/mochila-carretera.webp',
  ancho:220,alto:226,ancla:[0.5,0.958],anticipar:false,version:1,capitulos:[]},
 insigniaProtectorCaminos:{src:'arte/cap6-carretera/protector-de-los-caminos.webp',
  ancho:256,alto:256,ancla:[0.5,0.5],anticipar:false,version:1,capitulos:[]},
 // La raíz usa el ancla habitual. El agarre del quetzal se mide en píxeles
 // desde la esquina superior izquierda del WebP antes de escalar o reflejar.
 aguacatillo:{src:'arte/comun/aguacatillo.webp',
  ancho:480,alto:480,ancla:[.29,1],apoyoQuetzal:[338,298],version:1,capitulos:[]}
};

/* escenas: la portada y cada capítulo, con el mismo id que su ruta en senderos.js.
     horizonte  fracción del alto de pantalla donde está la línea del horizonte
     semilla    número fijo para que lo disperso quede siempre en el mismo lugar
     paleta     seis colores de la escena provisional: cielo alto, cielo bajo y cuatro verdes del suelo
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
// Capas provisionales de un capítulo. Las opciones reproducen la escena publicada sin cambiar un píxel.
function escenaProvisional({arboleda='robles',marco='helechos',marcoAncho=true,camino={},extra=[],niebla=null}={}){
 const capas=[...capasComunes,
  {id:'arboleda',z:50,tipo:'dispersos',provisional:'arboleda',especie:arboleda},
  {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
  {id:'camino',z:70,tipo:'pantalla',provisional:'camino',...camino},
  {id:'pradera',z:80,tipo:'dispersos',provisional:'pradera'},
  ...extra,
  {id:'marco',z:95,tipo:'dispersos',provisional:'marco',especie:marco,omitir:camino.via?[.31,.66]:null}];
 if(marcoAncho)capas.push({id:'marcoAncho',z:96,tipo:'pantalla',provisional:'marcoAncho'});
 if(niebla)capas.push({id:'niebla',z:200,tipo:'banda',provisional:'niebla',dinamica:true,...niebla});
 capas.push({id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true});
 capas.push({id:'primerPlano',z:220,tipo:'pantalla',provisional:'primerPlano'});
 return capas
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
  capas:escenaProvisional({camino:{fase:0}})},
 robledal:{horizonte:.245,semilla:98,paleta:['#79bebb','#f9f1be','#a0c779','#5d9e75','#2a6c59','#306855'],
  capas:escenaProvisional({marco:'robles',camino:{fase:1}})},
 turbera:{horizonte:.245,semilla:99,paleta:['#97c6d8','#ffedc5','#c0d185','#81ab80','#578271','#3e7963'],
  capas:escenaProvisional({camino:{fase:2},niebla:{opacidad:.22},
   extra:[{id:'charca',z:90,tipo:'zona',provisional:'charca',x:17,y:10,rx:.236,ry:.2}]})},
 paramo:{horizonte:.245,semilla:100,paleta:['#8fc2dc','#fce5bb','#c6d975','#93b86b','#668e74','#45745d'],
  capas:escenaProvisional({arboleda:'bambu',marco:'bambu',marcoAncho:false,camino:{fase:3,via:true},
   extra:[{id:'carretera',z:90,tipo:'zona',provisional:'carretera'}]})},
 jardinera:{horizonte:.245,semilla:101,paleta:['#a29ccc','#ffe2ba','#bac877','#759e73','#597967','#346555'],
  capas:escenaProvisional({marco:'robles',camino:{fase:4}})},
 cumbre:{horizonte:.245,semilla:102,paleta:['#aeabd8','#ffdfad','#d2d882','#8aba76','#65856e','#447763'],
  capas:escenaProvisional({arboleda:'bambu',marco:'bambu',marcoAncho:false,camino:{fase:5},niebla:{opacidad:.32,opacidadFinal:.09}})},
 // Capítulo 7 provisional: el sector del puesto, tres pantallas de ancho y dos zonas de juego de alto. Las capas lejanas se desplazan menos
 // que el suelo (profundidad 0,3 y 0,6; ver docs/contrato-arte.md, sección 13).
 puesto:{horizonte:.245,semilla:103,mundo:{ancho:3,alto:2},paleta:['#9fc4d9','#fff0c4','#bcd57f','#7fb373','#4d8a68','#3a7560'],capas:[
  ...capasComunes,
  {id:'arboleda',z:50,tipo:'dispersos',provisional:'arboleda',especie:'robles'},
  {id:'bruma',z:55,tipo:'pantalla',provisional:'bruma'},
  {id:'suelo',z:60,tipo:'textura',provisional:'suelo'},
  {id:'pradera',z:80,tipo:'dispersos',provisional:'pradera'},
  {id:'senderos',z:82,tipo:'zona',provisional:'senderos'},
  {id:'interamericana',z:84,tipo:'zona',provisional:'interamericana'},
  {id:'providencia',z:85,tipo:'zona',provisional:'providencia'},
  {id:'claro',z:86,tipo:'zona',provisional:'claro'},
  {id:'bosque',z:88,tipo:'dispersos',provisional:'bosque'},
  {id:'marco',z:95,tipo:'dispersos',provisional:'marco',especie:'robles',omitir:[0,.1]},
  {id:'motas',z:210,tipo:'pantalla',provisional:'motas',dinamica:true},
  {id:'primerPlano',z:220,tipo:'pantalla',provisional:'primerPlano'}]}
};
