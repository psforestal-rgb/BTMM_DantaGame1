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
 paso:['Paso de fauna','paso','Esta lámina viene de una versión anterior del juego. En la Interamericana del Cerro no hay pasos de fauna. Por eso conviene conducir despacio y con atención.','Ya no se consigue en el juego.'],
 bambu:['Chusquea','bambu','Es un bambú de montaña. Sus tallos son delgados, con nudos y manojos de hojas angostas. Las dantas comen partes de algunas chusqueas.','Buscá el bambú del páramo.','Chusquea subtessellata','Fig1A.png'],
 camino:['Conducción atenta','veh_suv','Una persona al volante puede reducir el riesgo de atropellos al bajar la velocidad y prestar atención a la fauna.','Ayudá a quien conduce en el Cerro.'],
 danta:['Danta','danto','La danta centroamericana come hojas, brotes y algunos frutos. Usa su trompa para explorar y acercarse comida a la boca.','Mirá a la otra danta desde tu lado de la carretera.','Tapirus bairdii'],
 frutos:['Arbusto de altura','bayas','Las hojas pequeñas se alternan en las ramas. Los frutos cambian de tonalidad al madurar. Ver frutos no significa que debamos comerlos.','Revisá el arbustal.','Vaccinium consanguineum','blue2.jpg'],
 semilla:['Semillas viajeras','brote','Algunas semillas que traga una danta pueden viajar en su interior y salir con las heces. Solo algunas encuentran condiciones para germinar.','Seguí la historia de una semilla.'],
 perezoso:['Perezoso','sloth','Se mueve despacio y pasa mucho tiempo en los árboles. ¡Mirá bien entre las ramas!','Buscá en el árbol del arbustal.'],
 pizote:['Pizote','coati','Explora el suelo con su hocico alargado. No le des comida y observá sin acercarte.','Buscá una cola con anillos en el claro.'],
 mirador:['Páramo','torreTelecomunicaciones','En lo alto de la cordillera de Talamanca hace frío y sopla el viento. Las personas observan el páramo desde las bahías de la carretera. El interior y la torre no tienen sendero público.','Mirá el páramo desde lejos al amanecer.']
};
const laminasRetiradas=new Set(['paso']);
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

const lugaresParque=[
 ['casa','cabin',79,26,224,'guarda'],['flor','dalia',71,44,98,'dalia'],['otra','dalia2',67,58,87,'colibri'],
 ['pizote','coati',73,80,54,'pizote'],['mata','hojas',86,78,64],
 ['macolla','bambu',49,46,78,'bambu'],['baya','bayas',59,88,68,'frutos'],['helecho','fern1',38,90,50],['arbusto','arbusto',64,48,58],
 ['hoja','hoja',23,48,55,'roble'],['arbol','robleVeterano',12,30,180,'roble'],['ave','quetzal',19,15,46,'quetzal'],
 ['fruto','bellota',8,64,62,'bellota'],['refugio','oak2',5,88,150],['matorral','arbusto',17,80,52]
];
const rutas=[
 {id:'despertar',aventura:1,rasgos:['colibri'],microjuego:'concierto',nombre:'El despertar',arte:'dalia',luz:'mañana',inicio:[49,64],objetos:[
 ['casa','cabin',48,10,224,'guarda'],['flor','dalia',22,50,98,'dalia'],['otra','dalia2',81,24,87,'colibri'],
 ['pizote','coati',18,91,54,'pizote'],['roseta','arbusto',78,84,75],['mata','hojas',64,49,64],['roble','oak2',11,8,133]],
 pasos:[
 ['flor','Buscá tres flores lilas','Buscá la planta alta de tres flores','Fijate en las flores que están juntas al final de un tallo alto.','¡Dalia imperial! Mirá sus hojas divididas.'],
 ['otra','Buscá la dalia con un botón cerrado','Encontrá una dalia con un botón cerrado','Cerca de la cabaña hay otra planta con las mismas hojas.','Un colibrí se detuvo a visitar la flor.'],
 ['casa','Volvé a la cabaña','Buscá la cabaña de las guardaparques','Buscá un techo entre los árboles.','Hay visitantes en el sendero.']],
 final:['turistas','Ahora sos visitante','Viste una danta en el claro. ¿Qué hacés para verla sin asustarla?','Observo con binoculares desde lejos.','Me acerco para tomar la foto.','Si te acercás, podés interrumpir su camino.','Escuchaste y miraste desde lejos. Las aves siguieron cantando y la danta siguió hacia los robles.']},
 {id:'senderos',aventura:2,escena:'parque',limites:[20,97],microjuego:'fotografo',rasgos:['colibri','interamericana','providencia','visitantes'],
 nombre:'Los senderos del parque',arte:'tour_cam',luz:'mañana',inicio:[52,35],objetos:lugaresParque,
 pasos:[
 ['macolla','Buscá la chusquea: mirá los nudos','Encontrá el bambú de montaña entre los senderos','Buscá tallos delgados con nudos y manojos de hojas angostas.','¡Chusquea! Es un bambú de montaña.'],
 ['baya','Buscá el arbusto con frutos','Encontrá el arbusto de altura junto al sendero del sur','Entre hojas pequeñas hay frutos redondos. Miralos sin comerlos.','Son frutos de un arbusto de altura.'],
 ['hoja','Buscá la hoja del roble','Reconocé la hoja entera del roble al borde del robledal','Seguí los senderos hacia el oeste, donde empiezan los robles.','¡Es la hoja del roble! El robledal empieza aquí.']],
 final:['turistas','Ahora sos visitante','Ves una danta cerca del sendero. ¿Qué hacés?','Me quedo en el sendero y le tomo una foto de lejos.','Le ofrezco algo de comer para que se acerque.','La comida humana puede hacerle daño y la acostumbra a acercarse a la gente.','Tus tres postales quedaron en el álbum. La danta siguió tranquila hacia el robledal.']},
 {id:'robledal',aventura:3,rasgos:['cazador'],microjuego:'bosque',nombre:'El robledal',arte:'oak1',luz:'mañana',inicio:[48,82],objetos:[
 ['arbol','oak1',76,30,179,'roble'],['fruto','bellota',22,65,62,'bellota'],['hoja','hoja',62,75,55,'roble'],
 ['ave','quetzal',28,14,46,'quetzal'],['baya','bayas',87,89,68],['ramo','hojas',14,32,70],
 ['matorral','arbusto',45,39,52]],
 pasos:[
 ['fruto','Buscá una bellota','Buscá el fruto con una pequeña cúpula','Es un fruto café y parece llevar gorrito.','La bellota es un fruto. Tiene una semilla adentro.'],
 ['hoja','Encontrá la hoja caída','Buscá la hoja alargada del roble','Es una hoja grande y entera que cayó al suelo.','¡Esa hoja tiene nervios que salen del centro!'],
 ['arbol','Descansá bajo el roble','Elegí el refugio de copa ancha','Buscá el tronco grueso y sus ramas con plantas encima.','Qué fresca se siente la sombra.']],
 final:['comida','Ahora sos visitante','Una danta se acerca mientras merendás. ¿Qué hacés?','Guardo mi merienda y le doy espacio.','Le ofrezco un pedacito de pan.','La comida humana puede hacerle daño.','La danta encontró hojas tiernas en el bosque.']},
 {id:'turbera',aventura:4,rasgos:['charca'],microjuego:'barro',nombre:'La turbera',arte:'puya',luz:'tarde',inicio:[47,81],objetos:[
 ['cojin','musgo',24,22,98,'musgo'],['puya','puya',77,16,113,'puya'],['poza','agua',79,84,105,'agua'],
 ['macolla','bambu',14,79,68],['borde','arbusto',80,48,65],['helecho','fern1',42,50,48],['barro','barro',33,66,62]],
 pasos:[
 ['cojin','Buscá el musgo junto al agua','Identificá los cojines de la turbera','Parecen montañitas verdes que retienen agua. Mirá desde la orilla.','El musgo guarda agua como una esponja.'],
 ['puya','Buscá la puya con flores azules','Buscá una roseta con la floración en alto','Sus hojas salen juntas de un centro y en medio hay una vara alta.','¡Es una puya! Las hojas forman una roseta.'],
 ['poza','Llevá la danta a su charca','Encontrá el baño fuera de la turbera','Buscá un charco azul redondeado, separado del humedal.','La danta se refrescó en su charca.']],
 final:['limpieza','Una página de la libreta','Imaginá que visitás un humedal y terminás tu merienda. ¿Dónde dejarías la envoltura?','La guardo y me la llevo.','La escondo bajo el musgo.','Aunque quede escondida, la basura seguiría en el humedal.','Así la turbera queda limpia para quienes viven aquí.']},
 {id:'paramo',aventura:5,rasgos:['amanecer'],microjuego:'vigilantes',nombre:'El páramo',arte:'torreTelecomunicaciones',luz:'alba',inicio:[46,87],objetos:[
 ['pasado','hojas',21,69,93],['arbusto','arbusto',76,84,85],['altura','bambu',81,44,93],
 ['otra','puya',38,43,84,'puya'],['torre','torreTelecomunicaciones',58,3,128],['avecita','quetzal',15,17,41,'quetzal']],
 pasos:[
 ['pasado','Buscá la dalia sin flores','Reconocé la dalia por sus hojas divididas','Recordá las hojas con muchas partes, como las del claro.','¡La reconociste sin flores!'],
 ['altura','Buscá la chusquea en la neblina','¿Qué bambú crece en el páramo?','Los tallos delgados tienen nudos y un manojo de hojas al final.','Ya conocés la vegetación del páramo.'],
 ['otra','Buscá la puya entre la neblina','Encontrá la roseta de hojas con espinas','Sus hojas salen juntas de un mismo centro.','Una puya del páramo. La danta sigue su camino entre la chusquea.']],
 final:['mirador','Una página de la libreta','Imaginá que tu familia quiere ver el amanecer desde la torre. ¿Qué les proponés?','Verlo juntos desde la bahía.','Caminar por el páramo hasta la torre.','La torre no tiene sendero público y en el páramo no se entra.','Vieron el amanecer desde la bahía. La danta siguió tranquila entre la chusquea.']},
 {id:'carretera',aventura:6,rasgos:['carretera'],microjuego:'conducir',nombre:'La carretera',arte:'veh_suv',luz:'tarde',inicio:[52,90],objetos:[
 ['espera','oak2',76,85,122],['canas','bambu',30,80,108,'bambu'],['roseta','roseta',16,21,82],
 ['par','danto',48,7,60,'danta'],['fruta','bayas',10,73,58,'frutos']],
 pasos:[
 ['espera','Esperá bajo el árbol','Buscá refugio lejos del asfalto','Quedate en este lado. Buscá la sombra del árbol grande.','Estás a salvo. Podés esperar sin perder nada.'],
 ['canas','Buscá las hojas de bambú','Encontrá hojas estrechas en cañas con nudos','Buscá hojas finas agrupadas al final de tallos delgados, en tu lado del bosque.','Un bocado de chusquea. Las hojas no llevan semillas.'],
 ['fruta','Buscá el arbusto con frutos','Distinguí el arbusto de altura lejos de la carretera','Entre hojas pequeñas hay frutos redondos.','Lejos del asfalto también hay mucho que explorar.']],
 final:['camino','Ahora conducís','Ves una danta cerca de la orilla. ¿Qué hacés al volante?','Bajo la velocidad y presto atención.','Acelero para pasar pronto.','Al ir más rápido tenés menos tiempo para reaccionar.','La danta se quedó en el bosque y pasaste despacio.']},
 {id:'poblado',aventura:7,rasgos:[],microjuego:'comunidad',nombre:'El poblado',arte:'casaPoblado',luz:'ocaso',inicio:[48,88],objetos:[
 ['casa','casaPoblado',78,18,91],['casa2','casaPoblado',20,15,80],['vecina','tour_wave',55,31,70],['turista','tour_cam',17,34,70],
 ['jardin','dalia',68,54,88,'dalia'],['cerco','bayas',23,72,64,'frutos'],['roble','oak1',86,93,150]],
 pasos:[
 ['jardin','Buscá la dalia del jardín','Encontrá la dalia que crece junto a la casa','Las dalias también crecen en los jardines. Buscá flores lilas en un tallo alto.','¡Una dalia imperial en el jardín!'],
 ['cerco','Buscá el arbusto del cerco','Encontrá el arbusto con frutos junto al cerco','Entre hojas pequeñas hay frutos redondos.','Los frutos se quedan en su planta.'],
 ['roble','Volvé al bosque por el roble','Despedite del poblado junto al roble grande','Buscá el tronco grueso en la orilla del poblado.','La danta se despidió y volvió al bosque.']],
 final:['turistas','Una comunidad amiga','Una danta pasa cerca de las casas. ¿Qué hacemos?','Le damos espacio y la dejamos seguir.','La seguimos para verla de cerca.','Si la seguís, la asustás.','¡La danta volvió al bosque! En el poblado le dejaron el camino libre.']},
 {id:'jardinera',rasgos:['germinar'],nombre:'Jardinera del bosque',arte:'brote',luz:'ocaso',inicio:[47,87],objetos:[
 ['fruta','bayas',79,71,96,'frutos'],['viaje','semilla',21,57,70,'semilla'],['retoño','brote',59,19,74,'semilla'],
 ['ramas','oak2',16,12,154],['animal','sloth',21,14,62,'perezoso'],['hojas','bambu',39,29,74],['otra','arbusto',88,21,64]],
 pasos:[
 ['fruta','Buscá el arbusto con frutos','Distinguí los frutos de los brotes de bambú','Entre las hojas pequeñas hay frutos redondos rojizos y oscuros.','Un fruto puede contener semillas. Observá este arbusto.'],
 ['viaje','Seguí las huellas hasta las semillas','Buscá las semillas que viajaron con una danta','En esta historia una danta comió un fruto. Algunas semillas salieron con sus heces.','Tiempo después… algunas semillas encontraron humedad y luz.'],
 ['retoño','Buscá la plantita que nació','¿Dónde germinó una semilla?','Buscá dos hojas pequeñas en un tallo recién nacido.','¡Una germinó! Otras quedaron en el suelo.']],
 final:['semilla','Una semilla viajera','Una danta comió un fruto. ¿Qué puede pasar con sus semillas?','Algunas pueden viajar y germinar.','Cada bocado se convierte en una flor.','Comer hojas no deposita semillas. Y algunas semillas nunca brotan.','La dispersión es un viaje posible. En Talamanca las dantas también comen muchos brotes y hojas.']},
 {id:'parque',soloLibre:true,rasgos:['colibri','interamericana','providencia','visitantes'],nombre:'El parque',arte:'cabin',luz:'mañana',inicio:[78,30],objetos:lugaresParque,pasos:[],final:null}
];
const aventura=rutas.filter(r=>r.aventura).sort((a,b)=>a.aventura-b.aventura);
const indiceRuta=id=>rutas.findIndex(r=>r.id===id);
const bosqueEscondido={
 guarda:'guarda',
 pregunta:'¿En cuál de los tres robles se esconde este helecho?',
 pista:'Buscá donde se juntan las ramas.',
 acierto:'¡Lo encontraste! Este helecho crece sobre la rama del roble.',
 invitacion:'Tocá una planta para verla de cerca.',
 cierre:'¡Las cuatro son epífitas! Crecen sobre el roble.',
 robles:[['robleJoven','Roble joven',112],['robleAdulto','Roble adulto',153],['robleVeterano','Roble veterano',180]],
 respuesta:'robleVeterano',
 recorte:[169,212,187,187],
 plantas:[
  ['helechoEpifito','Helecho','¿Ves la hoja enrollada? Es una hoja nueva. Al crecer, se desenrolla.'],
  ['bromeliaTanque','Bromelia','¿Ves el agua en el centro? Las hojas de esta bromelia guardan agua de lluvia.'],
  ['orquideaEpifita','Orquídea mosca','¡Cuatro flores en una cepa! El centro de cada una parece una mosquita.','Telipogon costaricensis'],
  ['musgoRama','Musgo','¿Ves las tres cápsulas? Guardan esporas. De ellas pueden nacer más musgos.']
 ],
 detalle:'detalleOrquideaMosca',lupa:[.356,.108,84],
 insignia:'guardianRobles'
};
const fuentesFauna={
 tenorio2021:['González Tenorio, R., Eppert, A. A. y Mooring, M. S. (2021). Diversidad y patrones de actividad de mamíferos silvestres medianos y grandes en la Cordillera de Talamanca, Costa Rica. Cuadernos de Investigación UNED 13(2): e3621.','https://doi.org/10.22458/urj.v13i2.3621','leída'],
 mncrParamos:['Museo Nacional de Costa Rica. Biodiversidad en Páramos de Talamanca: Mamíferos (página institucional, leída el 27 de diciembre de 2026).','https://www.museocostarica.go.cr/nuestro-trabajo/investigaciones/historia-natural/paramos-de-talamanca/mamiferos/','leída'],
 lira2005:['Lira Torres, I., Naranjo Piñera, E. J. y Reyes Chargoy, M. Á. (2005). Ampliación del área de distribución de Tapirus bairdii en Oaxaca, México. Acta Zoológica Mexicana 21(1): 107-110. Cita la guía de huellas de Aranda (2000).','https://www.scielo.org.mx/j/azm/a/K4FLfnJJjJZLHjs5bsmDkjj/','leída'],
 nps2021:['Chestnut, T., Moskowitz, D. y otros (2021). Carnivore Tracking in Washington\'s National Parks. National Park Service, Mount Rainier National Park.','https://www.nps.gov/mora/planyourvisit/upload/Carnivore-Tracks-12-20-21_508.pdf','leída'],
 aranda2012:['Aranda Sánchez, J. M. (2012). Manual para el rastreo de mamíferos silvestres de México. CONABIO. Sylvilagus, pp. 78–81, Canis latrans, pp. 104–105, Tapirus bairdii, pp. 164–165 y Mazama temama con M. pandora, pp. 174–175.','https://www.conanp.gob.mx/Guias/ManualRastreoMamiferosMexico.pdf','parcial: se leyeron las páginas 78 a 81 (Sylvilagus); las de Canis, Tapirus y Mazama, sin abrir'],
 mncrCabro:['Museo Nacional de Costa Rica. Huella de cabro de monte (Mazama temama), en Mamíferos de los páramos de Talamanca. La foto ilustra las dos pezuñas.','https://www.museocostarica.go.cr/wp-content/uploads/Investigaciones/historia-natural/Paramos/Datos-Biodiversidad/Mamiferos/Riqueza/Imagenes/mazama-temama.jpg','sin abrir: la dirección no respondió desde la sesión de código'],
 villarreal2014:['Villarreal-Espino-Barros, O. A. y otros (2014). Distribución regional del venado temazate rojo (Mazama temama) en el estado de Puebla, México. Revista Chapingo Serie Ciencias Forestales y del Ambiente 20(2): 251-260.','https://doi.org/10.5154/r.rchscfa.2013.12.046','leída']
};
const claveHuella=id=>'huella'+id[0].toUpperCase()+id.slice(1),claveAnimal=id=>'animal'+id[0].toUpperCase()+id.slice(1);
const detectivesBarro={
 guarda:'guarda',
 invitacion:'¿Quién caminó por el barro? Mirá la huella y tocá al animal que la dejó.',
 otra:'¡Hay otra huella! ¿Quién pasó por aquí?',
 reintento:'Mirala otra vez y probá con otro animal.',
 cierre:'¡Resolviste las tres huellas! Las huellas nos dan pistas de quién pasó por aquí.',
 rondas:3,
 animales:[
  {id:'danta',nombre:'Danta',quien:'la danta',cientifico:'Tapirus bairdii',pie:'trasera',
   rasgo:'Contá los tres dedos anchos. El del centro queda más adelante.',
   dato:'La danta tiene tres dedos atrás y cuatro adelante. A veces pisa con la pata de atrás sobre la huella que dejó con la de adelante.',
   medida:'De 14 a 20 centímetros',presencia:['tenorio2021','mncrParamos'],forma:'especie',fuentesForma:['lira2005','aranda2012']},
  {id:'coyote',nombre:'Coyote',quien:'el coyote',cientifico:'Canis latrans',pie:'delantera',
   rasgo:'Buscá las marquitas de las uñas delante de los cuatro dedos.',
   dato:'El coyote deja cuatro dedos. Si el barro está blandito, también se ven las uñas. En Talamanca a veces se oyen sus aullidos.',
   medida:'De 5 a 8 centímetros',presencia:['mncrParamos','tenorio2021'],forma:'especie',fuentesForma:['nps2021','aranda2012']},
  {id:'conejo',nombre:'Conejo de monte',quien:'el conejo de monte',cientifico:'Sylvilagus dicei',pie:'trasera',
   rasgo:'Mirá qué larga y angosta es. Los dedos se juntan en un extremo.',
   dato:'En los páramos de Talamanca se encuentran rastros del conejo de monte. Para dibujar esta huella nos guiamos por las de otros conejos.',
   medida:'Unos 7 centímetros en conejos parecidos',presencia:['mncrParamos','tenorio2021'],forma:'genero',fuentesForma:['aranda2012']},
  {id:'cabro',nombre:'Cabro de monte',quien:'el cabro de monte',cientifico:'Mazama temama',pie:'trasera',
   rasgo:'Buscá las dos pezuñas. Tienen las puntas muy juntas.',
   dato:'El cabro de monte es un venado pequeño. Sus dos pezuñas dejan marcas lado a lado. En Talamanca también se han encontrado sus huellas.',
   etiqueta:'Huella de pezuñas',medida:'Unos 3 centímetros en la guía de México',presencia:['mncrParamos','tenorio2021'],forma:'especie',fuentesForma:['mncrCabro','aranda2012','villarreal2014']}
 ],
 insignia:'detectiveFauna'
};
const fuentesParamo={
 bomberos:['Bomberos de Costa Rica. Incendio en vegetación. «Si ve una quema o incendio […] debe avisar de inmediato al número de emergencias 9-1-1».','https://www.bomberos.go.cr/incendio-en-vegetacion/','leída'],
 mncrPlantas:['Museo Nacional de Costa Rica. Biodiversidad en Páramos de Talamanca: Plantas. Cita los bambúes enanos del género Chusquea, en especial C. subtessellata, y las rosetas de Puya dasylirioides.','https://www.museocostarica.go.cr/nuestro-trabajo/investigaciones/historia-natural/paramos-de-talamanca/plantas/','leída']
};
const vigilantesParamo={
 guarda:'turistas',
 invitacion:'¡Hola! Soy Visera. Te invito a cuidar el páramo conmigo en tres momentos cortos.',
 reintento:'Mirá la pista y probá otra vez.',
 cierre:'¡Lo lograste! Miramos desde la bahía, reconocimos la chusquea y supimos avisar.',
 momentos:[
  {id:'observar',pregunta:'¿Desde dónde podemos mirar a la danta?',
   opciones:[['bahia','Desde la bahía, con binoculares'],['calzada','Desde la calzada'],['flash','Desde la bahía, con flash']],
   pista:'La bahía es el lugar seguro para detenerse. Los binoculares acercan a la danta sin molestarla.',
   bien:'¡Así es! Desde la bahía, con binoculares. La danta sigue comiendo tranquila.'},
  {id:'descubrir',pregunta:'Buscá la chusquea entre la neblina.',
   opciones:[['chusquea','Chusquea'],['puya','Puya'],['roca','Roca con líquenes']],
   pista:'La chusquea es un bambú: tiene tallos delgados con nudos y hojas angostas.',
   bien:'¡Es la chusquea! Un bambú del páramo, con tallos delgados y hojas angostas.'},
  {id:'avisar',antes:'Vamos a imaginar algo. Es solo un ejemplo.',pregunta:'Vemos humo a lo lejos. ¿Qué hacemos?',
   opciones:[['avisar','Aviso a una persona adulta y a la guardaparque'],['jugar','Sigo jugando sin decir nada'],['esperar','Espero a ver si crece']],
   pista:'Avisar enseguida ayuda. Buscá a una persona adulta.',
   bien:'¡Eso es! Avisaste enseguida y desde un lugar seguro.',
   adulto:'Para la persona adulta: si ven humo o fuego en la vegetación, avisen de inmediato al 9-1-1 desde un lugar seguro, como indica Bomberos de Costa Rica.'}
 ],
 fuentes:['bomberos','mncrPlantas'],
 insignia:'vigilanteParamo'
};
const fuentesCarretera={
 sinac2017:['SINAC (2017). Boletín de octubre, página 8. Señales de cruce de dantas en la Ruta 2, sector Cerro de la Muerte (km 62 a 98), para prevenir atropellos; la viceministra pidió reducir la velocidad al verlas.','https://www.sinac.go.cr/ES/Boletines%20Prensa/Boletines%202017/Bolet%C3%ADn%20OCTUBRE.pdf#page=8','leída'],
 crsAtropellos:['MINAE · Costa Rica Silvestre. Serie Vecinos Silvestres: Promoviendo caminos amigables con la fauna silvestre. Bajar la velocidad en zonas con bosque; ante una señal de cruce de fauna, menos de 60 km/h durante los siguientes 500 m; no lanzar basura orgánica al borde de la carretera.','https://costaricasilvestre.go.cr/wp-content/uploads/2022/06/17_Ficha_atropellos.pdf','leída'],
 crsAlimentacion:['MINAE · Costa Rica Silvestre. Serie Vecinos Silvestres: Alimentación de la fauna silvestre. «Ofrecer alimento a la fauna silvestre altera su comportamiento natural».','https://costaricasilvestre.go.cr/wp-content/uploads/2022/01/15_Ficha_alimentacion_silvestre.pdf','leída']
};
const conducirCarretera={
 guarda:'limpieza',
 invitacion:'¡Hola! Soy Chaleco. Imaginemos un viaje en carro: vos ayudás a la persona que maneja a decidir.',
 reintento:'Mirá la pista y probá otra vez.',
 cierre:'¡Gracias por ayudar! Con atención, despacio y sin dejar basura, el camino es más seguro para la danta y para nosotros.',
 momentos:[
  {id:'senal',antes:'Antes de la curva vemos una señal.',pregunta:'¿Qué nos avisa esta señal?',
   opciones:[['dantas','Puede haber dantas cerca'],['curva','Viene una curva'],['parqueo','Hay dónde estacionar']],
   pista:'Mirá el dibujo dentro del rombo amarillo.',
   bien:'¡Así es! La señal avisa que puede haber dantas cerca. Hay que ir con más cuidado.'},
  {id:'velocidad',pregunta:'Vemos una danta junto al bosque. ¿Qué hacemos?',
   opciones:[['despacio','Bajamos la velocidad y prestamos atención'],['rapido','Aceleramos para pasar pronto'],['foto','Paramos en la calle para tomarle una foto']],
   pista:'Más despacio hay tiempo para ver y reaccionar.',
   bien:'¡Muy bien! Vamos despacio por nuestro carril y la danta sigue tranquila en el bosque.',
   adulto:'Para la persona adulta: en zonas con bosque conviene bajar la velocidad, y ante una señal de cruce de fauna la ficha de Costa Rica Silvestre pide ir a menos de 60 km/h durante los siguientes 500 metros.'},
  {id:'merienda',antes:'Terminamos la merienda en el carro.',pregunta:'¿Dónde guardamos la envoltura?',
   opciones:[['mochila','En la mochila, para llevarla'],['orilla','La dejamos en la orilla'],['ventana','La tiramos por la ventana']],
   pista:'La basura viaja con nosotros hasta un basurero.',
   bien:'¡Eso es! La envoltura va en la mochila y la orilla queda limpia.',
   adulto:'Para la persona adulta: la basura orgánica en la orilla puede atraer animales a la calzada, y la comida de las personas no es alimento para la fauna silvestre.'}
 ],
 fuentes:['sinac2017','crsAtropellos','crsAlimentacion'],
 insignia:'protectorCaminos'
};
const fuentesPoblado={
 convivamos:['Universidad Nacional, MINAE y Humane World for Animals. Convivamos con los animales silvestres: libro de actividades Silvestres urbanos, nuestros vecinos. Actividad «Mis mascotas están dentro de casa»: mantener a las mascotas y su alimento dentro de la casa.','https://costaricasilvestre.go.cr/wp-content/uploads/2025/10/vecinos-silvestres-2025_compressed.pdf#page=23','leída'],
 crsAlimentacion:fuentesCarretera.crsAlimentacion,
 stopSelfies:['Gobierno de Costa Rica · Costa Rica Silvestre. Campaña nacional #StopAnimalSelfies, sobre los impactos negativos de los selfies con animales silvestres.','https://costaricasilvestre.go.cr/campanas/stopanimalselfies/','parcial: se leyó la página de la campaña; su guía de código ético, sin abrir']
};
const comunidadPoblado={
 guarda:'semilla',
 invitacion:'¡Hola! Soy Gorro. Veamos cómo este poblado le deja el camino libre a la danta.',
 reintento:'Mirá qué cambió en el dibujo y probá otra vez.',
 cierre:'¡La comunidad le dejó el camino libre! La danta volvió al bosque.',
 momentos:[
  {id:'casa',persona:'vecina',pregunta:'¿Dónde se quedan el perro y el gato?',
   opciones:[['adentro','Dentro de casa, con su comida'],['huerto','En el huerto'],['bosque','En la orilla del bosque']],
   conductas:{adentro:'espacio',huerto:'cierra',bosque:'sigue'},
   pista:'Buscá una ventana con techo.',
   bien:'¡Eso es! El perro y el gato miran desde la ventana. La danta pasa tranquila por fuera.',
   adulto:'Para la persona adulta: las mascotas y su alimento se quedan dentro de casa; así la fauna no come esa comida y se evitan peleas y enfermedades, como explica Convivamos con los animales silvestres.'},
  {id:'soda',persona:'visita',pregunta:'¿Qué hacemos con la merienda?',
   opciones:[['mochila','La guardamos en la mochila'],['ofrecer','Le ofrecemos pan'],['suelo','Dejamos el pan en el suelo']],
   conductas:{mochila:'espacio',ofrecer:'comida',suelo:'comida'},
   pista:'La danta encuentra su alimento en el bosque.',
   bien:'¡Así es! La merienda queda en la mochila y la danta sigue hacia el bosque.',
   adulto:'Para la persona adulta: dar comida a la fauna silvestre altera su comportamiento natural y la comida de las personas no tiene lo que necesita, según la ficha de alimentación de Costa Rica Silvestre.'},
  {id:'foto',persona:'visita',pregunta:'La danta va hacia el bosque. ¿Desde dónde la vemos?',
   opciones:[['lejos','Desde lejos, con el camino libre'],['seguir','La seguimos'],['delante','Nos ponemos delante']],
   conductas:{lejos:'foto',seguir:'sigue',delante:'cierra'},
   pista:'Fijate por dónde puede seguir.',
   bien:'¡Muy bien! Desde lejos, con el acercamiento de la cámara y sin flash. La danta se despide con un beso.'}
 ],
 amables:['espacio','espera','foto'],
 personas:['vecina','visita'],
 fuentes:['convivamos','crsAlimentacion','stopSelfies'],
 insignia:'amigoDantas'
};
const fuentesAmanecer={
 diagnostico:['SINAC (2018). Diagnóstico del Parque Nacional Los Quetzales. Plan general de manejo, Área de Conservación Central. El cuadro II-4, página 44, nombra al quetzal (Pharomachrus mocinno) como especie bandera del parque.','https://www.sinac.go.cr/ES/planmanejo/Plan%20Manejo%20ACC/PN%20Los%20Quetzales%20%282018%29/Diagn%C3%B3stico%20PN%20Los%20Quetzales%20%282018%29.pdf#page=142','parcial: se leyeron las páginas 1 a 51, donde está el quetzal; la página 142 y la mención del jilguero, sin abrir'],
 turista:['MINAE · Costa Rica Silvestre (2025). Turista responsable. Página 11: «Nunca le ofrezca comida o le ponga sonidos para atraerlo» y «Tampoco use el flash, ya que lastima sus ojos y puede asustarlo». Página 15: tomar la foto desde el sendero, sin acercarse.','https://costaricasilvestre.go.cr/wp-content/uploads/2025/10/turista-responsable-2025_compressed.pdf#page=12','leída: páginas 11, 12, 15 y 23']
};
const conciertoAmanecer={
 guarda:'turistas',
 invitacion:'¡Hola! Soy Visera. Mirá y escuchá el bosque conmigo, desde lejos. Tocá cada ave para conocer su canto.',
 empezar:'Cuando estés listo, empezamos: dos cantos sueltos y una secuencia.',
 reconocer:'¿Qué ave canta así?',
 secuencia:'¿En qué orden cantaron? Tocá las aves en el mismo orden.',
 reintento:'Escuchá o mirá otra vez y probá de nuevo.',
 cierre:'¡Lo lograste! Escuchamos y miramos desde lejos, sin molestar a las aves.',
 campo:'En el bosque usá las pistas visuales. No reproduzcás cantos para atraer aves.',
 aves:[
  {id:'jilguero',nombre:'Jilguero',especie:'Myadestes melanops',pista:'El silbido cambia de altura y al final se alarga.',
   dato:'¡Es el jilguero! Tiene la cara oscura y el pico y las patas anaranjados.'},
  {id:'quetzal',nombre:'Quetzal',especie:'Pharomachrus mocinno',pista:'Dos silbidos separados por una pausa.',
   dato:'¡Es el quetzal! Se agarra de la rama con las dos patas y deja colgar sus plumas largas.'}
 ],
 cantos:{
  quetzal:{src:'sonidos/amanecer/quetzal.mp3',autor:'Leander Khil',titulo:'Resplendent Quetzal song (Pharomachrus mocinno)',
   lugar:'Santiago Atitlán, Sololá, Guatemala',fecha:'2024-02-09',fuente:'https://commons.wikimedia.org/wiki/File:Resplendent_Quetzal_song_(Pharomachrus_mocinno).ogg',
   registro:'https://xeno-canto.org/872148',licencia:'CC BY 4.0',urlLicencia:'https://creativecommons.org/licenses/by/4.0/',
   cambios:'Fragmento de 0,18 a 2,10 s, fundidos breves en los extremos y conversión a MP3 mono a 22 050 Hz.'},
  jilguero:{src:'sonidos/amanecer/jilguero.mp3',autor:'Claude Humbert',titulo:'Costa Rica Chirripo Solitaire Myadestes melanops',
   lugar:'Chirripó, Costa Rica',fecha:'2007-04',fuente:'https://commons.wikimedia.org/wiki/File:Costa_Rica_Chirripo_Solitaire_Myadestes_melanops.ogg',
   licencia:'CC BY-SA 3.0',urlLicencia:'https://creativecommons.org/licenses/by-sa/3.0/',
   cambios:'Grabación completa, volumen reducido en 12 dB y conversión a MP3 mono a 22 050 Hz. Esta versión conserva CC BY-SA 3.0.'}
 },
 fuentes:['diagnostico','turista'],
 insignia:'exploradorBosque'
};
const fotografoNaturaleza={
 guarda:'guarda',
 invitacion:'¡Hola! Soy Lentes. Desde el sendero vamos a conseguir tres postales, sin acercarnos a los animales.',
 elegir:'Elegí un animal. Mové el encuadre, usá el zoom y esperá el momento.',
 cierre:'Usá el zoom desde el sendero. Observá a distancia, sin flash ni comida.',
 objetivos:[
  {id:'colibri',nombre:'Colibrí',postal:'Néctar en la flor',x:303,y:263,w:220,h:166,z:1.75,
   espera:'Esperá a que tome néctar.',listo:'¡Está tomando néctar!',espacio:'Dejá espacio alrededor del colibrí: alejá el zoom o mové el encuadre.'},
  {id:'quetzal',nombre:'Quetzal',postal:'Plumas al viento',x:650,y:266,w:190,h:214,z:1.5,
   espera:'Esperá a que gire la cabeza.',listo:'¡Se ve de perfil, con las plumas enteras!',espacio:'Dejá espacio para las plumas: alejá un poco el zoom o bajá el encuadre hasta ver la punta.'},
  {id:'danta',nombre:'Danta',postal:'Un baño en la poza',x:377,y:342,w:296,h:218,z:1.5,
   espera:'Esperá el chapuzón.',listo:'¡Está salpicando agua!',espacio:'Dejá espacio alrededor de la danta: alejá el zoom o mové el encuadre.'}
 ],
 zoom:'Usá el zoom para verlo mejor.',
 centrar:'Tocá al animal para centrarlo.',
 fuentes:['turista'],
 insignia:'fotografoNaturaleza'
};
const insignias={exploradorBosque:'Explorador del bosque',fotografoNaturaleza:'Fotógrafo de la naturaleza',guardianRobles:'Guardián de los robles',detectiveFauna:'Detective de fauna',vigilanteParamo:'Vigilante del páramo',protectorCaminos:'Protector de los caminos',amigoDantas:'Amigo de las dantas'};
const ensayos=[
 ['dalia','dah1.png','puy2.jpg','¿Dónde están las dalias?','Buscá flores lilas agrupadas al final de tallos altos.'],
 ['puya','puy1.jpg','blue2.jpg','¿Cuál planta forma una roseta?','En la puya las hojas largas parten de la base.'],
 ['frutos','blue.jpg','dah4.jpg','¿Cuál es el arbusto con frutos?','Los frutos se ven entre hojas pequeñas.'],
 ['bambu','Fig1A.png','puy1.jpg','¿Dónde ves chusquea?','Buscá tallos delgados rematados en hojas angostas.'],
 ['roble','oak2.jpg','dah4.jpg','¿Cuál es la hoja del roble?','La hoja de este roble tiene una lámina entera. En la dalia está dividida.']
];
