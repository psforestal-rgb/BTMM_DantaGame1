# Contrato de arte · Huellas de Danta · Explora el Cerro

Versión 2 · 27 de diciembre de 2026 · rama `integracion/vida-libre`, propuesta hacia `desarrollo/rediseno-explora`

Este documento fija las condiciones técnicas que debe cumplir cada recurso gráfico del rediseño de Explora el Cerro para que el código lo integre sin cambios manuales y sin perder rendimiento en teléfonos Android de gama media. La dirección artística, las ilustraciones, los escenarios, la flora, la fauna, los personajes, las animaciones, las insignias y el diseño visual de las interfaces corresponden a ChatGPT. La arquitectura, las mecánicas, los controles, los microjuegos, la progresión, el almacenamiento, la integración y la optimización corresponden a Claude. Ninguna de las dos partes cambia el trabajo de la otra sin pasar por este contrato: si una necesidad artística no cabe en estas reglas, se propone un cambio al contrato antes de producir el recurso.

El contrato describe dos cosas. La primera es el estado actual del juego, que se toma como punto de partida medido. La segunda es el sistema de capas y el registro de recursos que la rama de desarrollo agrega para que el arte nuevo sustituya al provisional pieza por pieza. Mientras una pieza nueva no exista, el juego sigue dibujando la provisional, de modo que siempre queda una versión jugable.

## 1. Lo que no se cambia

El dibujo de la danta está hecho a mano y no se rediseña, no se redibuja, no se recolorea y no se sustituye. Proviene de la región `danta` del atlas `explora/bosque.webp` (416 × 320 píxeles) y el código la anima deformando partes de ese mismo dibujo: orejas, trompa, cola, párpados, mejilla y patas. Cualquier sustitución rompería esas animaciones, que dependen de coordenadas exactas dentro del dibujo original. Tampoco se rediseñan las cuatro guardaparques, que salen de la hoja `explora/equipo.webp` (1536 × 845 píxeles) y se animan por articulaciones en `explora/equipo.js`. El registro de recursos rechaza cualquier entrada que intente reemplazar las claves `danta`, `gp_1_visera`, `gp_2_rubia`, `gp_3_rizada` o `gp_4_gorro`, y una prueba automática lo verifica.

Se conservan además la animación de marcha de las patas, los gestos espontáneos de la danta, el guiño, la sacudida al salir de la charca y todas las optimizaciones de caché de poses que ya existen. Los accesorios de la danta (flor, lazo, gorro, lentes, chonete, corona, mariposa y bandera) pueden recibir arte nuevo siempre que mantengan el mismo encuadre y el mismo punto de colocación, porque sus posiciones sobre la cabeza están fijadas en `ACC_PLACE` dentro de `explora/paso.js`.

El arte nuevo debe convivir con esos personajes. Ambos tienen contorno oscuro violeta grisáceo (`#322e3f` en la danta y `#392d3f` en las guardaparques) con un trazo de unos 2 a 3 píxeles a la escala en que se ven en pantalla. La paleta y el estilo los decide ChatGPT, pero un escenario cuyo contraste o grosor de línea haga desaparecer a la danta se considera un defecto técnico, no una elección estética.

Hay tres reglas de contenido del proyecto que también afectan al arte. No se usan marcas, logotipos, escudos ni colores institucionales reconocibles: las guardaparques, la policía y tránsito aparecen genéricos, y el vehículo existente lleva solo la palabra «GUARDAPARQUES». En la Ruta 2 (la Interamericana) no hay pasos de fauna: el túnel imaginario se eliminó del juego, no se dibuja ningún paso de fauna y ningún arte debe sugerir que la danta cruce o se acerque al asfalto. Cada elemento nuevo que tenga movimiento o interacción debe revisarse también en su sonido; si un recurso necesita un sonido nuevo, se anota en su entrada del registro para que Claude lo sintetice o lo integre.

## 2. Pantalla, unidades y coordenadas

El juego dibuja en un único lienzo que ocupa toda la pantalla, en orientación vertical u horizontal, y la interfaz (botones, palanca, avisos y paneles) va por encima en HTML. El lienzo limita su densidad de píxeles a un máximo de 2 y a un área total de 3,6 millones de píxeles, por lo que en ningún dispositivo se dibuja con más detalle que eso. Un recurso con más resolución de la indicada aquí no se verá mejor y solo consumirá memoria.

Toda medida del juego se expresa en tres sistemas.

El primero es la unidad de escena S. En horizontal (cuando el ancho es al menos 1,2 veces el alto) vale el menor entre el alto de pantalla dividido por 477 y el ancho dividido por 740. En vertical vale el menor entre el ancho dividido por 421 y el alto dividido por 730. En un teléfono de 390 × 844 píxeles CSS, S vale 0,93 en vertical; girado a 844 × 390 vale 0,82; en una tableta de 1363 × 936 vale 1,84. Los tamaños de objetos y personajes se dan en unidades S. La danta mide 104 × 80 unidades S en pantalla.

El segundo es la zona de juego, un rectángulo donde camina la danta y donde se colocan los objetos. Sus coordenadas van de 0 a 100 en ambos ejes, con el origen arriba a la izquierda y la ordenada creciendo hacia abajo. Al girar la pantalla, cada punto conserva su porcentaje, así que la composición no se rompe. En horizontal la zona empieza al 37,4 % del alto de pantalla, ocupa el 46,1 % del alto y tiene un ancho igual al menor entre el 95,4 % del ancho y 1,76 veces el alto, centrada. En vertical empieza al 33 % del alto, ocupa el 51,6 % y mide el 95,4 % del ancho; cuando la palanca está activa, el borde inferior de la zona se recorta para no quedar debajo de ella. Las posiciones de los objetos de cada capítulo están en `explora/senderos.js` y son responsabilidad de Claude; el arte no fija posiciones de objetos, salvo las capas de tipo zona descritas más abajo.

El tercero son fracciones de la pantalla completa, de 0 a 1, para las capas del escenario. La línea de horizonte del juego está al 24,5 % del alto de pantalla en ambas orientaciones; en la portada está al 50 %.

La pantalla tiene franjas reservadas para la interfaz. Arriba, desde el borde hasta aproximadamente el 18 % del alto en horizontal y el 11 % en vertical, están el botón de pausa, el cartel de la tarea y el botón de pista. Abajo, en la esquina que elija el jugador, está la palanca, que mide entre 88 y 138 píxeles de diámetro, junto con los botones del álbum y de los binoculares. En esas franjas el escenario puede tener decoración, pero nada que el jugador necesite ver o tocar.

Las proporciones de pantalla que el juego debe soportar van desde 0,46 (un teléfono alto en vertical) hasta 2,2 (el mismo teléfono en horizontal). Por eso ningún escenario puede ser una sola imagen fija: se compone por capas que se adaptan, como se describe en la sección siguiente.

## 3. Sistema de capas del escenario

Cada capítulo y la portada tienen una escena formada por capas independientes que se pintan de atrás hacia adelante según su número de orden z. Las capas estáticas se componen una sola vez en un lienzo intermedio cada vez que cambia el tamaño de la pantalla o el capítulo, y luego se copian en cada cuadro con una sola operación, por lo que su número casi no afecta al rendimiento. Las capas dinámicas se dibujan en cada cuadro y por eso tienen límites estrictos. Entre las capas de fondo y las de frente se dibujan los objetos del capítulo y la danta, ordenados por su ordenada para dar profundidad: lo que está más abajo en la zona tapa a lo que está más arriba.

La rama define los órdenes de esta manera. Las capas con z entre 0 y 99 van detrás de los objetos y la danta; las capas con z de 200 en adelante van delante. Los nombres siguientes son los que usa la escena provisional y sirven de referencia; ChatGPT puede agregar capas intermedias usando cualquier número dentro del rango correcto.

| z | Capa | Tipo habitual | Estática |
|---|---|---|---|
| 0 | cielo | cielo | sí |
| 10 | astro (sol, luna y halo) | pantalla | sí |
| 20 | nubes | banda | sí o dinámica |
| 30 | lejanía (montañas lejanas) | banda | sí |
| 40 | cerros | banda | sí |
| 50 | arboleda del horizonte | banda o dispersos | sí |
| 60 | suelo | textura | sí |
| 70 | camino | zona o pantalla | sí |
| 80 | detalles del suelo (pasto, flores) | dispersos | sí |
| 90 | elementos fijos de la zona (charca, carretera) | zona | sí |
| 95 | marco lateral (árboles fuera de la zona) | pantalla o dispersos | sí |
| 200 | niebla | banda | dinámica |
| 210 | motas de luz | código | dinámica |
| 220 | primer plano (helechos y orillas inferiores) | pantalla | sí |

Cada capa admite uno de seis tipos de colocación.

El tipo cielo cubre toda la pantalla y debe ser opaco. Conviene que sea un degradado suave o una imagen de poco detalle de 1024 × 1024 píxeles, porque se estira para cubrir proporciones muy distintas y se recorta desde el punto de enfoque que se indique.

El tipo banda es una franja horizontal que se repite de lado a lado sin costuras y se ancla a la línea de horizonte. Su alto se expresa como fracción del alto de pantalla (`alto`), con un mínimo en unidades S (`altoMinS`) para que no se achique demasiado en vertical. En la entrada se indica la fila de píxeles del archivo que coincide con el horizonte (`lineaHorizonte`, por ejemplo la base de las montañas) y, si hace falta, un corrimiento vertical como fracción del alto de pantalla (`dy`, positivo hacia abajo). Sin `lineaHorizonte`, el borde inferior del archivo se apoya en el horizonte. La banda no usa el `ancla` del recurso. Los bordes izquierdo y derecho del archivo deben empalmar exactamente, porque en una pantalla ancha la franja se repite dos o tres veces y en una vertical se ve solo un tramo central. El ancho recomendado es de 2048 píxeles y el alto de 384 a 768 según la capa. Con este tipo se resuelven las nubes, las montañas, los cerros, la arboleda del horizonte y la niebla.

El tipo textura es un mosaico cuadrado sin costuras de 512 × 512 píxeles que rellena una franja de pantalla (`franja`, del horizonte hacia abajo si no se indica). Se diseña para densidad 2: sus 512 píxeles ocupan 256 píxeles CSS de pantalla. Debe tener poco contraste, porque se repite muchas veces. El color de base se puede dar como degradado opaco en la propia entrada de la capa (`degradado`, de arriba abajo), y la textura se superpone con la opacidad indicada (`opacidad`), que solo afecta a la textura.

El tipo dispersos reparte copias de uno o varios recursos del registro en una franja de pantalla, con una semilla fija para que la composición sea siempre la misma en el mismo tamaño de pantalla. Se indican las claves, la cantidad, la franja vertical, el rango de altos en unidades S y si se reflejan al azar. La cantidad corresponde a una pantalla de 740 × 477 unidades S; el código la ajusta a la superficie real hasta un máximo de 1,6 veces, y dibuja las copias de arriba abajo para que las más cercanas tapen a las lejanas. Las claves pueden ser recursos registrados o claves del atlas provisional. Así se hacen el pasto, las flores, los árboles lejanos y los arbustos de los bordes sin una imagen gigante.

El tipo zona coloca un recurso en coordenadas de la zona de juego (`x`, `y`), con su alto en unidades S (`altoS`) o, si no se indica, como fracción del alto de la zona (`alto`). Se apoya en el `ancla` del recurso, salvo que la capa indique otra. Se usa para elementos que la mecánica necesita en un lugar preciso, como la charca de La turbera o la carretera del capítulo 4, cuya posición la decide Claude junto con la lógica.

El tipo pantalla coloca un recurso en fracciones de la pantalla (`x`, `y`), con su alto como fracción del alto de pantalla (`alto`) y el `ancla` del recurso o la que indique la capa. Sirve para el sol, para árboles grandes del marco y para el primer plano. Con el campo `vertical` se da otra posición para la pantalla en vertical, por ejemplo `vertical:{x:.7,y:.17}`.

Las capas dinámicas pueden desplazarse lentamente de lado (`deriva`, en píxeles CSS por segundo), cambiar de opacidad de forma periódica (`pulso`, fracción de la opacidad que oscila, y `periodo`, en segundos) o seguir una hoja de fotogramas. Cualquier capa puede tener `opacidad`, y `opacidadFinal` para cuando el capítulo llega a su decisión final, como la niebla que se abre en La cumbre. Dentro de una capa estática, una hoja de fotogramas se compone en su fotograma de reposo. Cada capítulo puede tener como máximo tres capas dinámicas, y la suma de su superficie dibujada no debe pasar de una pantalla completa por cuadro. Con Reducir el movimiento activado, las capas dinámicas se dibujan quietas en su posición inicial.

## 4. Objetos, flora, fauna y personajes secundarios

Los objetos de cada capítulo (plantas, animales, la cabaña, la torre, vehículos) se dibujan como imágenes recortadas con fondo transparente. Su punto de anclaje por defecto es el centro de la base, es decir, el punto donde la planta sale del suelo o donde apoyan las patas del animal, y se expresa como fracción del ancho y del alto del archivo (`[0.5, 1]`). Un ave posada o un animal colgado de una rama puede declarar otro punto, siempre que se indique con precisión.

El alto en pantalla de cada objeto lo da el capítulo en unidades S (columna «altura» de los objetos en `explora/senderos.js`); hoy va de 41 unidades para el quetzal posado en El páramo hasta 179 para el roble del robledal. Para que se vea nítido en la pantalla más exigente sin desperdiciar memoria, el archivo debe tener un alto en píxeles de unas tres veces su altura en unidades S, con un mínimo de 96 y un máximo de 600 píxeles. El ancho es el que pida la silueta. El margen transparente alrededor de la figura no debe pasar de 4 píxeles, porque el área táctil se calcula a partir del rectángulo del archivo: es una elipse de alrededor del 53 % del ancho y el 57,5 % del alto, centrada a un 46,5 % del alto por encima de la base. Un margen amplio hace que el niño toque «aire» y no el objeto.

Los objetos no deben traer sombra pintada en el suelo, porque el código dibuja bajo cada objeto (salvo el perezoso) una sombra elíptica proporcional a su ancho, y con dos sombras se verían flotando. Tampoco deben traer texto: los nombres, las pistas y las fichas se escriben en HTML para que se puedan leer en voz alta.

Los objetos pueden aparecer reflejados de izquierda a derecha según el capítulo, así que conviene que su luz venga de arriba y no tengan detalles que se lean mal al invertirlos. La danta mira hacia donde camina y se dibuja reflejada cuando va a la izquierda.

Para sustituir un objeto provisional basta con registrar un recurso con la misma clave que usa el juego hoy. Las claves actuales del atlas son `cabin`, `mirador`, `oak1`, `oak2`, `mountains`, `fog1`, `fog2`, `cloud1`, `cloud2`, `cloud3`, `quetzal` (solo el que aparece en vuelo en el álbum), `hum1`, `hum2`, `danto`, `coati`, `sloth`, `dog_alert`, `hunter_walk1`, `hunter_walk2`, `hunter_retreat`, `tour_cam`, `tour_wave`, `tour_bino`, `visitor`, `veh_sinac_r`, `veh_suv`, `veh_car_yellow`, `veh_car_red`, `veh_car_blue`, `shrub1`, `shrub2`, `fern1`, `fern2`, `rock1`, `rock2`, `rock3`, `grass1`, `grass2`, `food_mound` y los accesorios `acc_*`. Las claves de los dibujos vegetales hechos por código en `explora/plantas.js` son `dalia`, `dalia2`, `hojas`, `hoja`, `bellota`, `bayas`, `arbusto`, `bambu`, `roseta`, `puya`, `musgo`, `agua`, `semilla`, `brote`, `paso`, `mordido` y `fern1` cuando no está en el atlas. El quetzal posado de los senderos y la portada está dibujado por código articulado en `explora/quetzal.js`; si se quiere arte nuevo para él, se entrega como piezas articuladas (sección 5). Las claves `mirador` y `paso` siguen en el juego solo para la lámina retirada del paso de fauna; ningún capítulo las usa. Hay además claves nuevas que ya tienen un dibujo de respaldo y se reemplazan al registrarlas: `robleMusgoso`, `visitanteCamara`, `visitanteComida`, `visitanteSaluda`, `torreTelecomunicaciones` y `casaPoblado`. Las claves de la sección 14 tienen su lugar preparado en el código. Otras claves nuevas se pueden registrar libremente y Claude las conecta con la mecánica que corresponda.

El colibrí alterna entre `hum1` y `hum2` a unos 15 o 16 cuadros por segundo. Si se rediseña, sus dos poses deben compartir el mismo punto de anclaje y el mismo encuadre, o entregarse como hoja de fotogramas.

## 5. Animaciones

Hay tres formas de animar, y cada recurso debe declarar cuál usa.

La primera es la hoja de fotogramas. Todos los fotogramas tienen el mismo tamaño de celda y el mismo punto de anclaje, se ordenan de izquierda a derecha y de arriba abajo, y la hoja completa no pasa de 2048 × 2048 píxeles. La celda no debe superar 512 × 512 píxeles. En la entrada se indican el número de fotogramas, las columnas, los fotogramas por segundo (máximo 12, salvo aleteos rápidos de hasta 16), si se repite en bucle y cuál es el fotograma de reposo. Una animación de ciclo debe cerrar sin salto entre el último y el primer fotograma.

La segunda es la figura de piezas articuladas, como ya se hace con las guardaparques y el quetzal. Se entregan las partes recortadas en una sola hoja, y para cada parte se indican su rectángulo en la hoja, su punto de giro en píxeles de la parte, su pieza madre y su orden de dibujo. Claude programa los movimientos (giros, desplazamientos, parpadeos) con curvas suaves. Es la opción preferida para movimientos largos o continuos, como respirar, mirar alrededor o mover la cola, porque ocupa muy poca memoria comparada con una hoja de muchos fotogramas. Junto con las piezas conviene entregar una descripción breve del gesto deseado con sus tiempos aproximados.

La tercera son los efectos por código: gotas, brillos, huellas, niebla en movimiento y partículas. Para ellos el arte puede aportar texturas pequeñas (de 32 a 128 píxeles) y colores, y Claude los anima.

Todas las animaciones deben respetar Reducir el movimiento. Cada recurso animado necesita un fotograma o una pose de reposo que se entienda sola, porque con esa opción el juego muestra solo esa pose. Una capa nunca usa un z entre 100 y 199, porque ese tramo corresponde a los objetos y la danta. No se permiten destellos ni cambios bruscos de brillo de más de tres por segundo, ni movimientos grandes de toda la pantalla. Los gestos de la danta se apagan también con esa opción y el arte nuevo no debe depender de ellos.

## 6. Formatos y nombres de archivo

Las ilustraciones con transparencia se entregan en WebP con canal alfa. Para ilustraciones con degradados y textura conviene WebP con pérdida, calidad de 80 a 88; para arte de colores planos y línea limpia, WebP sin pérdida si resulta más liviano. Los archivos maestros pueden ser PNG, pero al repositorio se suben en WebP. Las fotos opacas de plantas reales siguen en JPEG o PNG dentro de `explora/fotos/`, cada una con su autor, su enlace de origen y su licencia en `explora/senderos.js`. No se usan AVIF ni GIF animados. Los íconos de la interfaz se entregan en SVG.

Todos los archivos van en sRGB de 8 bits por canal, sin perfil de color incrustado ni metadatos. Ningún archivo pasa de 2048 píxeles por lado, porque es el límite seguro de textura y de memoria en la gama media. Los nombres usan minúsculas, sin tildes, eñes ni espacios, con guiones como separador.

Las carpetas son estas: `explora/arte/comun/` para lo que se usa en varios capítulos, `explora/arte/parque/` para el terreno compartido del parque (Vida libre y capítulo 2), `explora/arte/cap1-despertar/`, `explora/arte/cap2-senderos/`, `explora/arte/cap3-robledal/`, `explora/arte/cap4-turbera/`, `explora/arte/cap5-paramo/`, `explora/arte/cap6-carretera/`, `explora/arte/cap7-poblado/` y `explora/arte/extra-jardinera/` para lo propio de cada capítulo, `explora/arte/portada/` para la portada, `explora/arte/interfaz/` para íconos y fondos de paneles, y `explora/arte/insignias/` para premios, sellos y logros.

## 7. Registro de recursos y escenas

El archivo `explora/escenas.js` es el punto de entrada del arte. Contiene dos estructuras de datos que ChatGPT puede editar directamente.

La primera es `recursosArte`, un objeto cuyas claves son los nombres de recurso. Cada entrada declara `src` (la ruta del archivo relativa a `explora/`), `ancho` y `alto` en píxeles reales del archivo, `ancla` como par de fracciones, y opcionalmente `fotogramas` (con `n`, `columnas`, `fps`, `bucle`, `reposo` y, para personajes, `estados`: un objeto que nombra la primera y la última celda de cada estado, como `{camina:[0,3],reposo:[4],foto:[5],ofrece:[6],retrocede:[0,3]}`), `version` (un número que se incrementa cada vez que el archivo cambia, para que los navegadores no usen una copia vieja), `capitulos` (la lista de escenas que lo usan, para cargarlo solo cuando hace falta; el parque de Vida libre y del capítulo 2 es la escena `parque`) y `sonido` (una nota breve si el recurso necesita un sonido nuevo). Una entrada con la misma clave que un recurso provisional lo reemplaza en todo el juego.

La segunda es `escenas`, que describe para la portada y para cada capítulo su lista de capas. Una ruta puede usar la escena de otra con el campo `escena` de `explora/senderos.js`; así el capítulo 2 y Vida libre comparten la escena `parque`. Cada capa tiene un `id`, un orden `z`, un `tipo` (cielo, banda, textura, dispersos, zona o pantalla), y o bien un `src` con la clave de un recurso registrado, o bien un `provisional` con el nombre de la capa que hoy se dibuja por código. Si una capa tiene ambos, se usa el recurso cuando está cargado y la versión provisional mientras tanto o si el archivo falta. Los demás campos dependen del tipo: `alto`, `altoMinS`, `lineaHorizonte`, `dy` y `repetir` para las bandas; `franja`, `opacidad` y `degradado` para las texturas; `claves`, `cantidad`, `franja`, `altoS`, `reflejar` y `semilla` para los dispersos; `x`, `y`, `ancla` y `altoS` para las zonas; `x`, `y`, `ancla`, `alto`, y opcionalmente `vertical` con otra posición, para las de pantalla; y `dinamica`, `deriva`, `pulso`, `periodo`, `opacidad` y `opacidadFinal` para las capas animadas. El archivo trae comentarios con un ejemplo de cada tipo.

Los datos de juego de cada capítulo (objetos, pistas, preguntas y textos educativos) están en `explora/senderos.js`, separados del arte a propósito. El arte no necesita tocar ese archivo; si un recurso nuevo requiere cambiar un objeto o su tamaño, se pide a Claude.

## 8. Escalado adaptable

El código calcula todas las posiciones a partir de las fracciones y unidades descritas, nunca a partir del tamaño del archivo. Para que un recurso se vea bien en todas las pantallas conviene diseñarlo pensando en tres casos de referencia: un teléfono en vertical de 390 × 844 píxeles CSS con densidad 2, el mismo teléfono en horizontal, y una tableta de 1363 × 936 en horizontal. En las bandas, el contenido importante debe quedar en el tercio central del archivo, porque en vertical solo se ve un tramo de unos 800 a 1000 píxeles del ancho total. En las capas de pantalla con posición distinta para cada orientación, cada posición se revisa por separado.

El código ya aplica una pequeña corrección de profundidad a la danta: se ve hasta un 6 % más grande cuanto más abajo camina en la zona. Los objetos se dibujan a su tamaño declarado sin esa corrección, salvo que la escena del capítulo pida un factor de profundidad, que la rama admite pero deja en cero para no alterar la composición actual.

## 9. Límites de rendimiento

Las cifras siguientes se midieron sobre la versión publicada el 26 de diciembre de 2026 y son el techo que el rediseño no debe superar sin acuerdo. Explora carga hoy 0,71 MB en total (0,62 MB transferidos) y pinta cada cuadro en 1,2 a 3,8 milisegundos en la máquina de medición, con un objetivo de 60 cuadros por segundo en teléfonos de gama media.

La carga inicial, hasta poder tocar Jugar, no debe pasar de 900 KB transferidos, incluidos el código, la tipografía, el arte común y el del primer capítulo. Cada capítulo adicional puede sumar como máximo 500 KB de arte propio, que se descarga al entrar a ese capítulo o mientras el jugador está en el anterior. El juego completo con sus siete capítulos no debe superar 4,5 MB, sin contar las fotos reales del álbum, que se descargan solo cuando alguien las abre. Hoy la carga inicial calculada así es de 712 KB y el juego completo pesa 0,70 MB sin las fotos.

La memoria de imágenes decodificadas (ancho × alto × 4 bytes por archivo) no debe pasar de 24 MB para el arte común y de 32 MB para el de un capítulo. El parque es la excepción en peso, porque reúne el terreno de tres ambientes: su arte propio puede sumar hasta 800 KB, con el mismo techo de 32 MB de memoria. Aparte del arte, el código compone el paisaje del parque en lienzos que ocupan hasta unos 20 MB. El atlas y la hoja de las guardaparques ya ocupan 15,5 MB del arte común. El código mantiene en memoria el capítulo actual, el común y, como máximo, el siguiente, y libera los demás.

En cada cuadro, el dibujo debe seguir por debajo de 4 milisegundos en la máquina de referencia. Eso se logra componiendo lo estático una sola vez, limitando las capas dinámicas a tres por capítulo y los objetos visibles a unos 12 por capítulo, y evitando efectos caros que el navegador recalcula en cada cuadro, como desenfoques, sombras proyectadas por código o filtros de color. Si un efecto de ese tipo es necesario, se pinta dentro del propio archivo.

## 10. Caché

Cada recurso se descarga una sola vez y se decodifica antes de usarse, fuera del momento en que la danta camina. La rama guarda los archivos de arte en el almacenamiento de caché del navegador con su número de versión, de modo que la segunda visita no los vuelve a descargar aunque la conexión sea mala; si el navegador no permite esa caché, el juego funciona igual descargando normalmente. Al cambiar un archivo hay que subir su `version` en el registro, porque de lo contrario algunos teléfonos seguirán mostrando el anterior.

Las poses de la danta se siguen guardando ya compuestas, como hasta ahora, y las capas estáticas de cada escena se componen una vez por tamaño de pantalla y capítulo.

## 11. Interfaz e insignias

Los colores de la interfaz están definidos como variables al principio de `explora/estilo.css` (tinta, verde profundo, hoja, crema, miel, albaricoque y verde claro), y la propuesta visual de ChatGPT puede cambiarlos ahí. Los íconos se entregan en SVG con un cuadro de 24 × 24, trazo de 2 unidades, extremos redondeados y color `currentColor`, para que hereden el color del botón, igual que los actuales de `explora/paneles.js`. Los botones táctiles miden al menos 44 × 44 píxeles CSS. La tipografía actual es Fredoka 500 y 600 bajo licencia OFL; una tipografía nueva debe tener licencia libre y entregarse en WOFF2 recortado a los caracteres del español, sin pasar de 25 KB por peso. Ningún texto de la interfaz se entrega dentro de una imagen.

Las insignias, sellos y premios se entregan en WebP transparente de 256 × 256 píxeles, con el dibujo dentro de un círculo central de 220 píxeles de diámetro, y deben leerse bien a 48 píxeles. La versión «todavía no ganada» la genera el código atenuando y pasando a gris la misma imagen, así que no hace falta entregarla aparte.

## 12. Los siete capítulos de Aventura

Pablo confirmó el 26 de diciembre el orden de la historia. Las guardaparques presentan cada microjuego. El capítulo 1 es El despertar, cerca del puesto, con El concierto del amanecer. El capítulo 2 son Los senderos del parque, con El fotógrafo de la naturaleza. El capítulo 3 es El robledal, con El bosque escondido. El capítulo 4 es La turbera, con Detectives del barro y huellas de animales. El capítulo 5 es El páramo, con Vigilantes del páramo. El capítulo 6 es La carretera, con ¡Ahora conducís vos!. El capítulo 7 es El poblado, con Una comunidad amiga de las dantas. El puesto es el inicio y el poblado cierra la aventura.

En la rama de integración los siete capítulos son jugables con arte provisional, cada uno con tres hallazgos y una decisión final; los microjuegos todavía no están implementados. Los capítulos 1, 3 y 4 conservan el contenido publicado. El capítulo 2 ocurre en el terreno del parque de la sección 13. El capítulo 5 usa la escena de la antigua cumbre, con la torre de telecomunicaciones a lo lejos en lugar del mirador y sin ningún objetivo que lleve a ella. El capítulo 6 usa la escena de Rumbo al páramo sin el túnel ni el camino hacia el asfalto: la danta se queda del lado del bosque. El capítulo 7 es nuevo y provisional. Jardinera del bosque, que era el capítulo 5 publicado, se conserva como ruta extra fuera de los siete. Los detalles y lo que falta por implementar están en `docs/arquitectura-capitulos.md`.

Cada capítulo necesita, como mínimo, su cielo, sus bandas de lejanía, cerros y arboleda, su suelo y su primer plano. La turbera y el páramo necesitan además una banda de niebla, la turbera la charca como capa de zona y la carretera la vía como capa de zona. El capítulo 2 comparte su arte con Vida libre (sección 14). Mientras una pieza no exista, la escena provisional actual la sigue dibujando.

## 13. Vida libre: un solo paisaje

En Vida libre los siete ambientes forman un solo paisaje que se recorre caminando, sin elegir pantallas. El orden de Aventura no obliga a seguir una secuencia, y un mismo árbol, una curva del camino o la cabaña deben servir para orientarse en los dos modos. El plano y las láminas del PR 4 (`docs/identidad-visual/` en la rama `arte/identidad-visual`) son la referencia de lugares y relaciones; sus coordenadas son de la v9 y el juego las adapta a su propio sistema, por lo que la posición exacta de casas, bahías y torre es una referencia artística. Las láminas de referencia quedan fuera de la descarga del juego.

El primer tramo ya está unido: el parque, con el claro del puesto, la red de senderos y el robledal. Es la escena `parque` de `explora/escenas.js` y la usan tanto Vida libre como el capítulo 2. Mide cinco veces el ancho de la zona de juego y tres veces su alto, con coordenadas de 0 a 100 sobre todo el mundo. De oeste a este están el robledal (abscisas 0 a 30), los senderos (30 a 71), el claro del puesto (71 a 88) y el camino de lastre a Providencia (88,4 a 92). La Interamericana cruza arriba, en las ordenadas 2 a 8, y la danta no sube de 10,5. Al este del camino a Providencia se unirá la turbera; después el páramo, la carretera y el poblado. Cualquier cambio de estos valores se anota aquí antes de pedir piezas nuevas.

El cielo y el sol quedan fijos. Las nubes, la lejanía y los cerros se desplazan al 30 % del movimiento de la cámara, la arboleda del horizonte y la bruma al 60 %, y el suelo con todo lo que está en él al 100 %; una capa puede pedir otra profundidad con el campo `profundidad`. Por eso las bandas deben repetirse sin costuras. El primer plano inferior queda fijo en la pantalla. El suelo, las vías, el claro y los senderos se dibujan en coordenadas del mundo con piezas que se repiten o se colocan en un punto; no hace falta una imagen gigante del mapa, y no conviene, porque las coordenadas del mundo se estiran distinto en vertical y en horizontal. Las capas del mundo se componen con una densidad de hasta 1,25 y se reducen para no pasar de unos 20 MB, así que el arte del suelo no debe depender de detalles de un píxel. Hacia el norte el código achica los árboles para que ninguna copa tape la Interamericana.

Las personas siguen reglas de lugar que el arte debe respetar. En el parque solo hay visitas en el claro del puesto y sobre los senderos, incluso donde los senderos atraviesan el robledal; fuera de los senderos del robledal no hay nadie. Quien ofrece comida lo intenta desde el sendero y no sigue a la danta al bosque; quien respeta toma fotos de lejos, sin destello. En la turbera no hay visitas. En el páramo la danta recorre la vegetación y las personas solo están en las bahías de la Interamericana; la torre de telecomunicaciones reemplaza al mirador y no tiene sendero público, y desde una bahía una familia puede observar con binoculares y cámara, sin acercarse, ofrecer comida, hacer ruido ni usar destello. En los demás tramos de la Interamericana hay tránsito frecuente y movimiento en las orillas, nunca personas sobre la calzada. En el poblado hay habitantes y turistas, y la despedida de la danta depende del trato recibido. En la Ruta 2 no hay pasos de fauna.

## 14. Recursos del primer recorrido: puesto, senderos y robledal

Esta es la lista de piezas que el recorrido continuo necesita, en orden de prioridad. Cada pieza ya tiene su lugar en el código: al registrarla en `recursosArte` con la clave indicada, el juego la usa en lugar del dibujo provisional, sin más cambios, salvo las capas de lejanía y del suelo, a las que Claude les agrega el campo `src` al integrarlas. Todas son WebP en sRGB, sin texto y sin sombra pintada en el suelo. Las medidas son las del archivo en píxeles; el peso es el máximo transferido. El estilo lo decide la dirección artística; la guía del PR 4 recomienda su estudio B, con los helechos y musgos de C, y Pablo todavía no lo aprobó.

Primero, el suelo y los caminos, que dan la lectura del recorrido.

`senderoTierra` es un patrón de tierra apisonada sin dirección, de 256 × 256, que se repite en los dos ejes. El código lo usa como relleno del trazo de los senderos (15 unidades S de ancho) y del paseo del claro (11 unidades S); el borde más oscuro lo sigue dibujando el código. Debe quedar libre de piedras grandes, huellas o ramas, porque las huellas de la danta las dibuja el código. Peso hasta 20 KB y 0,26 MB en memoria. Va en `explora/arte/parque/`.

`pastoParque` es la textura del suelo de pasto de montaña, de 512 × 512, que se repite sin costura en los dos ejes y se dibuja a densidad 2, es decir, cada mosaico ocupa 256 píxeles CSS. Va en la capa `suelo` (z 60, tipo textura, se mueve con el suelo). Toda la pieza debe tener contraste bajo, sin flores grandes, piedras ni manchas oscuras que se confundan con objetos o con huellas, para que los senderos, las personas y la danta se lean encima. Peso hasta 50 KB y 1 MB en memoria.

`interamericanaTramo` es un tramo de asfalto horizontal de 1024 × 128 que se repite de lado a lado sin costura. El código lo escala al alto de la franja de la vía. Lleva dos carriles con la línea central amarilla discontinua a la mitad del alto y las líneas blancas de borde cerca del 12 % y del 88 %. No lleva vehículos, señales con texto, pasos peatonales ni pasos de fauna: los vehículos los dibuja el código encima, con las ruedas a la mitad del alto en el carril lejano y cerca del 92 % en el cercano. Peso hasta 35 KB y 0,5 MB.

`lastreProvidencia` es un patrón de lastre sin dirección, de 256 × 256, para el relleno del camino a Providencia; el borde lo sigue dibujando el código. Sin marcas de llantas que indiquen un sentido. Peso hasta 25 KB y 0,26 MB.

Segundo, las personas del parque, que llevan la mecánica de los puntos.

`visitanteCamara`, `visitanteComida` y `visitanteSaluda` son tres hojas de fotogramas de 768 × 576, con 8 celdas de 192 × 288 en 4 columnas y 2 filas, ancla `[0.5, 1]` en los pies y 8 cuadros por segundo. Cada entrada declara `fotogramas:{n:8,columnas:4,fps:8,estados:{camina:[0,3],reposo:[4],foto:[5],ofrece:[6],retrocede:[0,3]}}`. Las celdas 0 a 3 son el ciclo de caminar de costado, la 4 el reposo, la 5 la cámara levantada, la 6 la mano extendida y la 7 queda de reserva. Miran hacia la derecha (el código las refleja) y se ven a 90 unidades S de alto, un poco más que la danta. Son personas genéricas y variadas con ropa de montaña, sin logos. Quien toma fotos lleva cámara; quien ofrece comida extiende la mano vacía, porque la comida es una pieza aparte; quien saluda está en el paseo del claro y también puede tomar fotos, así que su hoja tiene las mismas celdas. Sin destello ni sombra. Peso hasta 60 KB cada una y 1,77 MB en memoria cada una.

`iconoFoto` es el ícono de cámara que aparece durante una foto, de 64 × 64, ancla `[0.5, 0.5]`, dibujado a 26 unidades S sobre la cabeza de quien toma la foto. No lleva destello ni brillo. Peso hasta 3 KB.

`comidaVisitante` es la comida que se ofrece, por ejemplo un pedazo de pan, de 96 × 64, ancla `[0.5, 0.5]`, dibujada a 12 unidades S en la mano de quien ofrece. Peso hasta 3 KB.

Tercero, el puesto.

`cabin` es la cabaña de las guardaparques, de 640 × 480, ancla `[0.5, 0.95]`, dibujada a 112 unidades S junto al camino a Providencia. Reemplaza a la cabaña en todo el juego. El rótulo dice solo «Guardaparques», sin logos. El 40 % izquierdo del frente, desde el suelo hasta la mitad del alto, queda libre, porque ahí el código dibuja a la guardaparque de visera. Peso hasta 45 KB y 1,2 MB; es arte común.

`estacionamientoParque` es el estacionamiento de lastre, visto de frente, con cuatro o cinco espacios marcados y sin vehículos, de 768 × 384, ancla `[0.5, 0.5]`. El código lo centra en el rectángulo del estacionamiento (abscisas 76 a 87,5 y ordenadas 40 a 52 del parque) a 84 unidades S de alto, y dibuja encima los tres vehículos estacionados con sus claves del atlas. Las dos filas de espacios, cerca del 44 % y del 85 % del alto, quedan libres. Peso hasta 40 KB y 1,2 MB.

`vehiculoFrente1`, `vehiculoFrente2` y `vehiculoFrente3`, con `vehiculoEspalda1`, `vehiculoEspalda2` y `vehiculoEspalda3`, son los tres vehículos del camino a Providencia vistos de frente, cuando bajan hacia la cámara, y de espaldas, cuando suben hacia la Interamericana. Miden 256 × 224, con ancla `[0.5, 1]` en el centro entre las ruedas, y sin marcas institucionales. El código les pone la sombra. Peso hasta 12 KB y 0,23 MB cada uno.

Cuarto, los árboles y las plantas.

`robleMusgoso` es el roble de referencia del robledal, el objeto `arbol` en la abscisa 12 y la ordenada 30 del parque, dibujado a 179 unidades S. Debe reconocerse desde los dos sentidos de la caminata, con musgo y epífitas. Mide 640 × 600, con ancla `[0.5, 0.98]`. La base del tronco queda libre de ramas bajas, porque la danta pasa por delante y por detrás. Peso hasta 70 KB y 1,5 MB.

`oak1` y `oak2` son los robles del bosque, de 576 × 540, ancla `[0.5, 0.98]`. Reemplazan a los robles en todo el juego, se dibujan entre 34 y 179 unidades S y el código los achica hacia el norte. El tronco, hasta el 20 % del alto, queda libre de ramas que lo crucen. Peso hasta 45 KB y 1,2 MB cada uno; son arte común.

`shrub1` y `fern2` son el arbusto y el helecho del sotobosque, de 256 × 192 y 256 × 256, con ancla `[0.5, 1]`, dibujados entre 22 y 60 unidades S. Peso hasta 12 KB cada uno; son arte común.

Quinto, la lejanía, que se puede reutilizar en El despertar y El robledal.

`cieloParque` es el cielo de la mañana, de 1024 × 768, para la capa `cielo` (z 0, fija), escalado para cubrir la pantalla con foco `[0.5, 1]`. El cuadrante superior derecho queda libre, porque el código dibuja ahí el sol. Peso hasta 50 KB y 3 MB.

`lejaniaParque` es la cordillera de Talamanca a lo lejos, una banda de 2048 × 512 que se repite sin costura de lado a lado, para la capa `lejania` (z 30, profundidad 0,3), con la fila del horizonte declarada en `lineaHorizonte`. La torre de telecomunicaciones no va en esta banda; es una pieza del páramo. Peso hasta 90 KB y 4 MB.

`cerrosParque` es una banda de cerros de 2048 × 384 que se repite sin costura, para la capa `cerros` (z 40, profundidad 0,3). Peso hasta 70 KB y 3 MB.

`arboledaParque` es la arboleda de robles en el horizonte, una banda de 2048 × 256 que se repite sin costura, para la capa `arboleda` (z 50, profundidad 0,6). Peso hasta 50 KB y 2 MB.

Por último, las insignias de los dos capítulos de este tramo, que se cargan bajo demanda (`capitulos: []`). `insigniaFotografoNaturaleza` (capítulo 2) e `insigniaGuardianRobles` (capítulo 3) miden 256 × 256, con el dibujo inscrito en un círculo central de 220 píxeles y el mismo borde y puntadas que Explorador del bosque. Peso hasta 35 KB y 256 KB en memoria cada una. La presentación del premio queda pendiente en el código.

Con estos máximos, el arte propio del parque suma unos 760 KB y unos 23,5 MB en memoria, dentro del límite de 800 KB y 32 MB de la sección 9. El arte común nuevo (cabaña, robles, arbusto y helecho) suma unos 160 KB y 4,2 MB: la carga inicial quedaría en unos 870 KB, debajo de los 900 KB, y la memoria común en unos 19,7 MB, debajo de los 24 MB. Las insignias suman 70 KB que se descargan solo al mostrar el premio. Cada pieza nueva con movimiento o interacción se revisa también en su sonido; ninguna de esta lista necesita un sonido nuevo, porque la foto y la comida ya tienen sus sonidos sintetizados.

## 15. Cómo entregar y cómo se verifica

El trabajo de arte se sube a una rama propia con un pull request hacia `desarrollo/rediseno-explora` (nunca hacia `main`). Mientras el PR de integración de Vida libre siga abierto, las piezas de la sección 14 pueden apuntar a la rama `integracion/vida-libre`, donde ya está su lugar en el código. Cada entrega agrega los archivos en su carpeta y sus entradas en `explora/escenas.js`, y no modifica los archivos de la danta ni de las guardaparques.

La prueba `tools/arte.test.mjs` comprueba de forma automática que cada archivo registrado existe, que sus dimensiones coinciden con las declaradas, que no pasa de 2048 píxeles por lado, que los anclajes están entre 0 y 1, que las hojas de fotogramas cuadran con su número de celdas, que ninguna entrada intenta reemplazar a la danta ni a las guardaparques, que cada capa apunta a un recurso registrado o a una capa provisional existente, y que el peso y la memoria por capítulo respetan los límites de la sección 9. Se ejecuta junto con las demás con `npm test`, que no necesita instalar paquetes. Una entrega solo se integra si todas las pruebas pasan.

Nada de la rama se publica en `main` ni en GitHub Pages sin la aprobación expresa de Pablo.
