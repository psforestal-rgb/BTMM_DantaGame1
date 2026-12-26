// Cada ficha enlaza arte, observación, lugar y, cuando corresponde, una foto determinada.
const fichas={
 dalia:['Dalia imperial','dalia','Buscá el tallo alto, las hojas divididas y los grupos de flores arriba. También puede reconocerse sin flores.','En el claro de la cabaña.','Dahlia imperialis','dah4.jpg'],
 colibri:['Colibrí','hum1','Se sostiene en el aire frente a una flor. Para observarlo, quedate a distancia.','Volvé a la otra dalia.'],
 turistas:['A distancia','tour_bino','Si te encontrás fauna, quedate lejos. Dejá que el animal elija cuándo seguir su camino.','Ayudá a los visitantes del claro.'],
 guarda:['Guardaparques','cabin','Las guardaparques registramos qué animales vemos y dónde los encontramos. Cuando visités el parque, seguí nuestras indicaciones.','Buscá la cabaña al despertar.'],
 bellota:['Bellota','bellota','La bellota es el fruto del roble. Dentro tiene una semilla. Algunas germinan y otras sirven de alimento.','Buscá el fruto caído en el robledal.'],
 roble:['Roble','oak1','En este roble las hojas son alargadas y de textura firme. En el Cerro crecen varias especies de robles.','Mirá la rama de cerca en el robledal.','Quercus costaricensis','oak2.jpg'],
 quetzal:['Quetzal','quetzal','Mirá la larga cola del macho. En realidad las plumas largas cubren las de la cola. En el bosque también busca frutos de aguacatillos.','Mirá entre los árboles del robledal.'],
 comida:['Comida silvestre','visitor','El alimento de las personas puede enfermar a los animales. Dejalos buscar su comida en el bosque.','Ayudá a la persona que lleva la merienda.'],
 musgo:['Turbera','musgo','Los musgos del género Sphagnum retienen agua. Estos montículos y charcos forman parte de un humedal muy especial.','Buscá los cojines de musgo de la turbera.'],
 puya:['Puya','puya','Todas las hojas salen en roseta. Sus bordes tienen espinas y al florecer levanta una vara muy alta.','Observá desde la orilla.','Puya dasylirioides','puy1.jpg'],
 agua:['Baño de danta','agua','La danta puede refrescarse en el agua. Acá la charca de baño está separada del centro de la turbera.','Seguí los reflejos en el agua.'],
 limpieza:['Orilla limpia','tour_wave','Llevate los residuos de tu visita. Así evitás que lleguen al humedal y que la fauna los confunda con comida.','Cuidá la orilla de la turbera.'],
 paso:['Paso de fauna','paso','Este túnel imaginario conecta los dos lados del bosque bajo los vehículos. No representa un cruce real de la Interamericana.','Cruzá por debajo de la vía.'],
 bambu:['Chusquea','bambu','Es un bambú de montaña. Sus tallos son delgados, con nudos y manojos de hojas angostas. Las dantas comen partes de algunas chusqueas.','Buscá el bambú del páramo.','Chusquea subtessellata','Fig1A.png'],
 camino:['Conducción atenta','veh_suv','Una persona al volante puede reducir el riesgo de atropellos al bajar la velocidad y prestar atención a la fauna.','Ayudá a quien conduce en el Cerro.'],
 danta:['Danta','danto','La danta centroamericana come hojas, brotes y algunos frutos. Usa su trompa para explorar y acercarse comida a la boca.','Ayudá a cruzar a la danta.','Tapirus bairdii'],
 frutos:['Arbusto de altura','bayas','Las hojas pequeñas se alternan en las ramas. Los frutos cambian de tonalidad al madurar. Ver frutos no significa que debamos comerlos.','Revisá el arbustal.','Vaccinium consanguineum','blue2.jpg'],
 semilla:['Semillas viajeras','brote','Algunas semillas que traga una danta pueden viajar en su interior y salir con las heces. Solo algunas encuentran condiciones para germinar.','Seguí la historia de una semilla.'],
 perezoso:['Perezoso','sloth','Se mueve despacio y pasa mucho tiempo en los árboles. ¡Mirá bien entre las ramas!','Buscá en el árbol del arbustal.'],
 pizote:['Pizote','coati','Explora el suelo con su hocico alargado. No le des comida y observá sin acercarte.','Buscá una cola con anillos en el claro.'],
 mirador:['Cumbre','mirador','En lo alto de la cordillera de Talamanca hace frío y sopla el viento. Hay zonas de páramo donde predominan plantas bajas.','Llegá al mirador al amanecer.']
};
const creditos={
 'dah4.jpg':['Forest y Kim Starr · Maui, cultivo','Starr-090430-7137-Dahlia_imperialis-flower_and_leaves-Enchanting_Floral_Gardens_of_Kula-Maui_(24860610401).jpg','by/3.0/us'],
 'dah1.png':['Shu Suehiro','Dahlia_imperialis1SHSU.jpg','by/3.0'],
 'oak2.jpg':['Stan Shebs · Berkeley, cultivo','Quercus_costaricensis_2.jpg','by-sa/3.0'],
 'puy1.jpg':['Franz Xaver · Madre Selva','Puya_dasylirioides_1.jpg','by-sa/3.0'],
 'puy2.jpg':['Franz Xaver · Madre Selva','Puya_dasylirioides_Habitat.jpg','by-sa/3.0'],
 'blue.jpg':['Coliner','Fruto_Vaccinium_consanguineum.jpg','by-sa/3.0'],
 'blue2.jpg':['Coliner · Trinidad de Dota','Vaccinium_consanguineum_arbusto_peque%C3%B1o.JPG','by-sa/3.0'],
 'Fig1A.png':['A. J. Cruz-Laufer, M. Mardones y M. Piepenbring · cerro Asunción. Panel 1A extraído. Mirá el brote de la derecha.','https://doi.org/10.15560/15.5.735','by/4.0']
};
// Las coordenadas están en porcentajes de la zona de juego, conservadas al girar la pantalla.
// Cada capítulo tiene un id (el mismo de su escena en escenas.js) y rasgos que activan mecánicas propias:
// colibri (visita a la otra dalia), cazador (encuentro opcional en Grandes), charca (baño y sacudida),
// via (carretera y túnel imaginario; en la Ruta 2 real no hay pasos de fauna, decisión pendiente de Pablo),
// germinar (rastro y brote que aparece) y amanecer (luz al terminar). Se agregan capítulos al final para que
// las partidas guardadas, que usan el número de capítulo, sigan siendo válidas.
// Objeto = identidad, dibujo, abscisa, ordenada, altura, lámina.
// Paso = objeto, pista para Peques, pista para Grandes, pista al olfatear, consecuencia.
const rutas=[
 {id:'despertar',rasgos:['colibri'],nombre:'El despertar',arte:'dalia',luz:'mañana',inicio:[49,64],objetos:[
 ['casa','cabin',48,10,112,'guarda'],['flor','dalia',22,50,98,'dalia'],['otra','dalia2',81,24,87,'colibri'],
 ['pizote','coati',18,91,54,'pizote'],['roseta','arbusto',78,84,75],['mata','hojas',64,49,64],['roble','oak2',11,8,133]],
 pasos:[
 ['flor','Buscá tres flores lilas','Buscá la planta alta de tres flores','Fijate en las flores que están juntas al final de un tallo alto.','¡Dalia imperial! Mirá sus hojas divididas.'],
 ['otra','Buscá otra dalia','Encontrá una dalia con un botón cerrado','Cerca de la cabaña hay otra planta con las mismas hojas.','Un colibrí se detuvo a visitar la flor.'],
 ['casa','Volvé a la cabaña','Buscá la cabaña de las guardaparques','Buscá un techo entre los árboles.','Hay visitantes en el sendero.']],
 final:['turistas','Ahora sos visitante','Viste una danta en el claro. ¿Qué hacés para verla sin asustarla?','Observo con binoculares desde lejos.','Me acerco para tomar la foto.','Si te acercás, podés interrumpir su camino.','Le diste espacio. La danta siguió hacia los robles.']},
 {id:'robledal',rasgos:['cazador'],nombre:'El robledal',arte:'oak1',luz:'mañana',inicio:[48,82],objetos:[
 ['arbol','oak1',76,30,179,'roble'],['fruto','bellota',22,65,62,'bellota'],['hoja','hoja',62,75,55,'roble'],
 ['ave','quetzal',28,14,46,'quetzal'],['baya','bayas',87,89,68],['ramo','hojas',14,32,70],
 ['matorral','arbusto',45,39,52]],
 pasos:[
 ['fruto','Buscá una bellota','Buscá el fruto con una pequeña cúpula','Es un fruto café y parece llevar gorrito.','La bellota es un fruto. Tiene una semilla adentro.'],
 ['hoja','Encontrá la hoja caída','Buscá la hoja alargada del roble','Es una hoja grande y entera que cayó al suelo.','¡Esa hoja tiene nervios que salen del centro!'],
 ['arbol','Descansá bajo el roble','Elegí el refugio de copa ancha','Buscá el tronco grueso y sus ramas con plantas encima.','Qué fresca se siente la sombra.']],
 final:['comida','Ahora sos visitante','Una danta se acerca mientras merendás. ¿Qué hacés?','Guardo mi merienda y le doy espacio.','Le ofrezco un pedacito de pan.','La comida humana puede hacerle daño.','La danta encontró hojas tiernas en el bosque.']},
 {id:'turbera',rasgos:['charca'],nombre:'La turbera',arte:'puya',luz:'tarde',inicio:[47,81],objetos:[
 ['cojin','musgo',24,22,98,'musgo'],['puya','puya',77,16,113,'puya'],['poza','agua',79,84,105,'agua'],
 ['macolla','bambu',14,79,68],['borde','arbusto',80,48,65],['helecho','fern1',42,50,48]],
 pasos:[
 ['cojin','Buscá el musgo junto al agua','Identificá los cojines de la turbera','Parecen montañitas verdes que retienen agua. Mirá desde la orilla.','El musgo guarda agua como una esponja.'],
 ['puya','Buscá la puya con flores azules','Buscá una roseta con la floración en alto','Sus hojas salen juntas de un centro y en medio hay una vara alta.','¡Es una puya! Las hojas forman una roseta.'],
 ['poza','Llevá la danta a su charca','Encontrá el baño fuera de la turbera','Buscá un charco azul redondeado, separado del humedal.','La danta se refrescó en su charca.']],
 final:['limpieza','Ahora sos visitante','Terminó la caminata. ¿Dónde dejás la envoltura de tu merienda?','La guardo y me la llevo.','La escondo bajo el musgo.','Aunque quede escondida, la basura sigue en el humedal.','La turbera quedó limpia para quienes viven aquí.']},
 {id:'paramo',rasgos:['via'],nombre:'Rumbo al páramo',arte:'paso',luz:'tarde',inicio:[22,89],objetos:[
 ['espera','oak2',76,85,122],['tunel','paso',40,63,87,'paso'],['canas','bambu',78,20,108,'bambu'],
 ['roseta','roseta',16,21,82],['par','danto',48,7,60,'danta'],['flor','arbusto',10,73,49]],
 pasos:[
 ['espera','Esperá bajo el árbol','Buscá refugio lejos del asfalto','Quedate en este lado. Buscá la sombra del árbol grande.','Estás a salvo. Podés esperar sin perder nada.'],
 ['tunel','Entrá al túnel bajo la calle','Encontrá el paso de fauna','El arco de piedra conecta los dos lados por debajo de los carros.','¡Pasaste por debajo del tráfico!'],
 ['canas','Buscá las hojas de bambú','Encontrá hojas estrechas en cañas con nudos','Buscá hojas finas agrupadas al final de tallos delgados.','Un bocado de chusquea. Las hojas no llevan semillas.']],
 final:['camino','Ahora conducís','Hay una señal de paso de fauna. ¿Cómo cuidás a los animales?','Bajo la velocidad y presto atención.','Acelero para pasar pronto.','Al ir más rápido tenés menos tiempo para reaccionar.','Conectaste los dos lados del bosque. El paso de esta aventura es imaginario.']},
 {id:'jardinera',rasgos:['germinar'],nombre:'Jardinera del bosque',arte:'brote',luz:'ocaso',inicio:[47,87],objetos:[
 ['fruta','bayas',79,71,96,'frutos'],['viaje','semilla',21,57,70,'semilla'],['retoño','brote',59,19,74,'semilla'],
 ['ramas','oak2',16,12,154],['animal','sloth',21,14,62,'perezoso'],['hojas','bambu',39,29,74],['otra','arbusto',88,21,64]],
 pasos:[
 ['fruta','Buscá el arbusto con frutos','Distinguí los frutos de los brotes de bambú','Entre las hojas pequeñas hay frutos redondos rojizos y oscuros.','Un fruto puede contener semillas. Observá este arbusto.'],
 ['viaje','Seguí las huellas hasta las semillas','Buscá las semillas que viajaron con una danta','En esta historia una danta comió un fruto. Algunas semillas salieron con sus heces.','Tiempo después… algunas semillas encontraron humedad y luz.'],
 ['retoño','Buscá la plantita que nació','¿Dónde germinó una semilla?','Buscá dos hojas pequeñas en un tallo recién nacido.','¡Una germinó! Otras quedaron en el suelo.']],
 final:['semilla','Una semilla viajera','Una danta comió un fruto. ¿Qué puede pasar con sus semillas?','Algunas pueden viajar y germinar.','Cada bocado se convierte en una flor.','Comer hojas no deposita semillas. Y algunas semillas nunca brotan.','La dispersión es un viaje posible. En Talamanca las dantas también comen muchos brotes y hojas.']},
 {id:'cumbre',rasgos:['amanecer'],nombre:'La cumbre',arte:'mirador',luz:'alba',inicio:[46,87],objetos:[
 ['pasado','hojas',21,69,93],['arbusto','arbusto',76,84,85],['altura','bambu',81,44,93],
 ['otra','roseta',38,43,84],['mirador','mirador',51,7,124,'mirador'],['avecita','quetzal',15,17,41,'quetzal']],
 pasos:[
 ['pasado','Buscá la dalia sin flores','Reconocé la dalia por sus hojas divididas','Recordá las hojas con muchas partes, como las del claro.','¡La reconociste sin flores!'],
 ['altura','Buscá la chusquea en la neblina','¿Qué bambú crece en el páramo?','Los tallos delgados tienen nudos y un manojo de hojas al final.','Ya conocés la vegetación del páramo.'],
 ['mirador','Subí al mirador','Seguí el sendero hasta la cumbre','La plataforma de madera está en lo alto de la montaña.','Las nubes se abren sobre Talamanca.']],
 final:['mirador','Amaneció en el Cerro','¿Qué pista sirve para reconocer una dalia cuando ya perdió sus flores?','Sus hojas grandes y divididas.','Los nudos de las cañas de bambú.','Los nudos y las hojas angostas dan una pista de la chusquea.','¡Reconociste el bosque hasta con neblina! Ya podés explorar nuevos caminos.']},
 // Capítulo 7 provisional: el sector del puesto. Arriba la Interamericana, el camino de lastre a Providencia baja
 // perpendicular (abscisas 66 a 72, ordenadas 2 a 8 para la carretera), el claro del puesto queda a la derecha y la red de senderos a la izquierda.
 // Coordenadas en porcentaje del mundo, que mide tres pantallas de ancho y dos zonas de juego de alto. Cruzar el camino nunca es una meta.
 {id:'puesto',rasgos:['interamericana','providencia','visitantes'],provisional:true,nombre:'El puesto y los senderos',arte:'cabin',luz:'tarde',inicio:[30,46],objetos:[
 ['casa','cabin',86,14,112,'guarda'],['macolla','bambu',20,50,78,'bambu'],['hoja','hoja',48,82,55,'roble'],
 ['refugio','oak2',8,24,150],['roble','oak1',30,15,140],['mata','arbusto',57,46,60],['helecho','fern1',14,92,50],
 ['otra','bambu',36,52,70],['arbusto','arbusto',62,94,58]],
 // Senderos por donde camina la gente: dos que salen del camino y se unen al oeste, y un ramal hacia el sur.
 red:[[[64,22],[52,19],[40,25],[26,30],[11,37]],[[64,62],[54,70],[42,66],[30,74],[18,66],[11,37]],[[42,66],[47,90]]],
 // respeta: se queda en el sendero y toma fotos de lejos. alimenta: intenta darle comida.
 visitantes:[{tipo:'respeta',sendero:0,inicio:.3},{tipo:'alimenta',sendero:0,inicio:.78},{tipo:'respeta',sendero:1,inicio:.55},{tipo:'alimenta',sendero:1,inicio:.15}],
 pasos:[
 ['macolla','Buscá la chusquea','Encontrá el bambú de montaña entre los senderos','Buscá tallos delgados con nudos y manojos de hojas angostas.','¡Chusquea! Es un bambú de montaña.'],
 ['hoja','Buscá la hoja del roble','Reconocé la hoja entera del roble','Buscá una hoja alargada y firme caída cerca del sendero.','¡Es la hoja del roble! Su lámina es entera.'],
 ['refugio','Volvé al bosque','Alejate de los senderos y buscá el bosque','Buscá el roble grande del otro lado de los senderos, lejos de la gente.','En el bosque, lejos del sendero, la danta descansa tranquila.']],
 final:['turistas','Ahora sos visitante','Ves una danta cerca del sendero. ¿Qué hacés?','Me quedo lejos y le tomo una foto.','Le ofrezco algo de comer para que se acerque.','La comida humana puede hacerle daño y la acostumbra a acercarse a la gente.','Le diste espacio. La danta siguió tranquila por el bosque.']}
];
const ensayos=[
 ['dalia','dah1.png','puy2.jpg','¿Dónde están las dalias?','Buscá flores lilas agrupadas al final de tallos altos.'],
 ['puya','puy1.jpg','blue2.jpg','¿Cuál planta forma una roseta?','En la puya las hojas largas parten de la base.'],
 ['frutos','blue.jpg','dah4.jpg','¿Cuál es el arbusto con frutos?','Los frutos se ven entre hojas pequeñas.'],
 ['bambu','Fig1A.png','puy1.jpg','¿Dónde ves chusquea?','Buscá tallos delgados rematados en hojas angostas.'],
 ['roble','oak2.jpg','dah4.jpg','¿Cuál es la hoja del roble?','La hoja de este roble tiene una lámina entera. En la dalia está dividida.']
];
