/* Escenas de Explora el Cerro: registro de arte y capas de cada capítulo.
   Este archivo es el punto de entrada del arte. Las reglas completas están en docs/contrato-arte.md.

   recursosArte: cada clave es un recurso gráfico. Una clave igual a la de un dibujo provisional
   (por ejemplo 'oak1' o 'puya') lo reemplaza en todo el juego. Campos:
     src        ruta del archivo relativa a explora/, en WebP
     ancho,alto tamaño real del archivo en píxeles (la prueba tools/arte.test.mjs lo comprueba)
     ancla      [fracción del ancho, fracción del alto] del punto que se apoya en el suelo; por defecto [.5,1]
   recorteLados [izquierda, derecha] columnas de los lados de una banda que se recortan al repetirla (vacías o donde
              el borde se adelgaza más que una hondonada normal), para que las copias se unan sin claro
     version    número que se sube cada vez que cambia el archivo
     capitulos  ids de los capítulos que lo usan (sin este campo se considera común; [] solo si una escena lo pide)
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
  ancho:2048,alto:256,lineaHorizonte:240,recorteLados:[31,37],version:1,capitulos:[]},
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
// Caminos en curva: cada trazado se redondea una sola vez (dos pasadas de esquinas recortadas, extremos fijos) y esa misma
// línea la usan el dibujo, las visitas, las orillas, el bosque y el mapa: los pies no salen del sendero.
// La línea curva guarda en control sus puntos de origen: las orillas se reparten por esos tramos (sector.js).
function curvar(l,n=2){
 const control=l;
 for(let k=0;k<n;k++){const r=[l[0]];for(let i=0;i<l.length-1;i++){const [a,b]=l[i],[c,d]=l[i+1];r.push([a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75])}r.push(l.at(-1));l=r}
 l.control=control;return l
}
// Un ramal nace en el punto del sendero curvo más cercano a su inicio.
const ramal=(s,l)=>curvar([s.reduce((m,q)=>Math.hypot(q[0]-l[0][0],q[1]-l[0][1])<Math.hypot(m[0]-l[0][0],m[1]-l[0][1])?q:m),...l.slice(1)]);
const sendaAlta=curvar([[71,30],[63,26],[54,32],[45,27],[36,33],[27,38],[16,44]]),sendaBaja=curvar([[71,64],[63,70],[54,64],[45,74],[36,66],[27,58],[16,44]]);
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
 parque:{horizonte:.245,semilla:103,mundo:{ancho:5,alto:3,sx:30,sy:14},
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
   'orillasSenderos','orillasBosque',
   'visitanteCamara','visitanteComida','visitanteSaluda','iconoFoto','comidaVisitante',
   'estacionamientoParque','vehiculoFrente1','vehiculoEspalda1','vehiculoFrente2','vehiculoEspalda2',
   'vehiculoFrente3','vehiculoEspalda3'],
  // Al volver al roble veterano en Vida libre se abre El jardín del roble con sus cuatro epífitas.
  bajoDemanda:[...bosqueEscondido.plantas.map(p=>p[0]),bosqueEscondido.detalle],
  interamericana:[2,8],limiteDanta:10.5,
  providencia:[88.4,92],
  // Los ambientes cambian de nombre en la pantalla sin pausa: hasta qué abscisa llega cada uno.
  ambientes:[{id:'robledal',nombre:'El robledal',hasta:30},{id:'senderos',nombre:'Los senderos',hasta:71},{id:'puesto',nombre:'El puesto',hasta:101}],
  // parqueo: rectángulo del lastre en el terreno; el dibujo se centra en él y mide altoParqueo × 2·altoParqueo en S.
  // techo: ordenada del techo de la Casa (base 26, 224 S): cerca de la Casa la cámara lo deja bajo la cabecera.
  claro:{cesped:[79,37,9,21],parqueo:[73,85.8,47,61],altoParqueo:180,techo:10.5},
  // Trazados donde pueden estar las personas: la red de senderos y el paseo del claro. Las visitas nunca salen de ellos.
  trazados:{
   senderos:[sendaAlta,sendaBaja,ramal(sendaBaja,[[45,74],[46.5,84],[49,95]])],
   // El paseo del claro sale de los senderos, pasa frente a las gradas de la Casa y llega al estacionamiento.
   claro:[curvar([[71,30],[75,31],[80.5,28.5],[84.5,35],[83,45]])]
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

