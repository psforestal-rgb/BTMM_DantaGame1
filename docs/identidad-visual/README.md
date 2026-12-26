# Huellas de Danta · Vida libre y El despertar

## Los siete escenarios forman una sola matriz de paisaje

En **Vida libre**, la danta puede salir del puesto, bajar por el sendero, bordear las charcas y regresar por el robledal. Puede darse vuelta a medio camino y volver a encontrar el mismo árbol. El terreno continúa bajo sus patas mientras la cámara la acompaña. Los números del plano corresponden al relato de **Aventura**. El jugador elige el recorrido en Vida libre.

[![Plano de Vida libre sobre el terreno del juego. El puesto queda entre el robledal y las charcas. La carretera atraviesa el paisaje. El poblado es una propuesta.](vida-libre.webp)](vida-libre.webp)

El plano se dibujó con el terreno del propio juego a partir del [mundo de la v9](../../build/mods/10_world.js), su [dibujo del paisaje](../../build/mods/20_landscape.js) y los [elementos originales](../../src/original.html). Las coordenadas siguientes son internas del juego y carecen de escala geográfica. Los rótulos señalan referencias para el diseño, sin fijar límites de movimiento.

| Referencia | Continuidad visual y orientación |
| --- | --- |
| Puesto y senderos | La cabaña en (445, 648) sirve de referencia para volver al inicio. Desde el claro se distingue el sendero que continúa bajo los árboles. |
| Robledal | Las copas se cierran poco a poco hacia la izquierda. Un roble con una rama donde se posa el quetzal puede reconocerse desde ambos sentidos. La hojarasca se mezcla con el pasto del claro. |
| Turbera | El suelo se oscurece y aparecen musgos, barro y reflejos antes de llegar a las cinco charcas alrededor de (930, 985). Dejar margen para distinguir las huellas junto al agua. |
| Páramo | Entre el bosque y el terreno abierto van bajando los arbustos. Mantener la silueta del mirador de la v9 en (2046, 452) como punto de orientación. Respetar las áreas de acceso restringido de la historia. |
| Carretera | La vía atraviesa la matriz. Puede verse desde varios lugares antes de jugar su capítulo. Mantener las curvas al desplazarse y dejar despejada la visibilidad a ambos lados. En la Ruta 2 no se agrega ningún paso de fauna. |
| Poblado | El restaurante de (95, 313) ya está en el terreno. Se propone ubicar el borde del poblado cerca de (300, 356). Las casas, los cultivos y los linderos siguen por definir. |

### Cómo compartir el paisaje entre los modos

1. Aventura concentra la atención en un sector y en su microjuego. En ambos modos se deben reconocer los mismos caminos, árboles, edificios y orillas. Una relación que el niño aprendió en un capítulo puede servirle para orientarse al regresar.
2. En Vida libre, dibujar cada objeto una sola vez en coordenadas del mundo y proyectarlo según la cámara. Dar continuidad al suelo y a la vegetación en las zonas de contacto. La v9 ya calcula la mezcla de ambientes con `biomeWeights`. Mantener una sola luz y un solo reloj para toda la caminata.
3. El minimapa y el plano completo sirven para consultar la posición. Al cerrarlos, la danta permanece donde estaba. El nombre del lugar puede cambiar sin una pausa, un menú o un reinicio. El progreso de Aventura debe conservarse al salir de Vida libre.
4. Preparar y guardar en caché los tramos estáticos que entren en el encuadre y anticipar los vecinos. Compartir las texturas, las piezas de vegetación y las poses originales. Ordenar la danta y los objetos por la base de cada figura. Mantener la sombra en el lugar donde tocan las patas. Con «Reducir el movimiento», conservar el control directo y prescindir de gestos, balanceos y efectos de cámara.

**Estado de integración.** En la base de desarrollo `b227146`, [mapaLibre](../../explora/paneles.js) presenta los lugares en un selector. Al llamar a [iniciar](../../explora/juego.js) se reinicia el tiempo de Vida libre. Queda pendiente integrar la cámara y las coordenadas compartidas en el motor. La transición entre dos ambientes durante una caminata debe conservar la posición, la dirección, la hora y los hallazgos.

**Prueba de aceptación propuesta.** Salir del puesto, tomar el sendero y bordear la turbera. Abrir el mapa y cerrarlo, volver al robledal por el mismo sendero y girar el teléfono. Comprobar que la charca conserva su orilla, que el camino sigue unido y que los objetos cercanos al cambio de ambiente aparecen una sola vez. Repetir en sentido inverso, con la palanca en el otro lado y con «Reducir el movimiento». Al retomar Aventura, comprobar la partida guardada.

## El despertar

Tres propuestas para elegir cómo se verá el Cerro de la Muerte al amanecer. La guardaparque de visera espera junto al puesto. La danta encuentra al colibrí junto a las flores rojas. La primera acción del niño es descubrir cómo seguirlo.

| A · Cuento ilustrado | B · Naturaleza animada | C · Explorador naturalista |
| --- | --- | --- |
| [![Acuarela del claro y los personajes](muestras/a-cuento.webp)](muestras/a-cuento.webp) | [![Claro con siluetas definidas y luz dorada](muestras/b-animada.webp)](muestras/b-animada.webp) | [![Bosque de montaña con musgos y helechos](muestras/c-naturalista.webp)](muestras/c-naturalista.webp) |
| [Ver la acuarela](fondos/a-cuento.webp) | [Ver el fondo de B](fondos/b-animada.webp) | [Ver la ilustración naturalista](fondos/c-naturalista.webp) |
| Luz suave, niebla violeta y textura de papel. Da un inicio tranquilo a la historia. | El contorno oscuro conecta con la danta. El verde azulado separa el colibrí de los cerros. | Las ramas, las epífitas y la neblina tienen más detalle. Conviene comprobar a tamaño pequeño cuánto compiten con el ave. |

Los personajes están ampliados para comparar el trazo y el contraste. En el juego se mantienen las dimensiones y las posiciones del motor. La aprobación del estilo queda pendiente.

## Dirección recomendada

Usar **B** para el recorrido. De **C** tomaría los helechos, las ramas con musgos y la profundidad de las laderas. Conservaría las aguadas de **A** para las páginas de la libreta. En cada encuentro, un niño debería poder ubicar primero a la danta, luego la pista y finalmente los detalles del bosque.

- **El claro.** Iluminar el suelo bajo las patas y mantener las texturas suaves. Reservar las hojas más oscuras para los bordes. Evitar manchas fuertes que parezcan obstáculos o huellas.
- **La pista.** El colibrí se reconoce por la silueta del pico y el contraste con la neblina. Dejar aire alrededor de la flor. Reservar el coral más vivo para el destino de la acción.
- **La profundidad.** Dibujar el follaje cercano con sombras de dos o tres tonos. En los cerros lejanos se pierden primero las líneas y después la saturación. El cielo sigue visible sobre el puesto.
- **Los personajes.** Se reutilizan las regiones originales de `bosque.webp` y `equipo.webp`. La danta conserva su dibujo, proporciones, gestos y marcha. La guardaparque usa la figura `gp_1_visera`. No hay versiones nuevas de estos personajes en el registro.
- **La interfaz.** Usar Fredoka 500 y 600. Una tarea breve por vez, por ejemplo «Seguí al colibrí». El borde punteado del cartel repite las puntadas de la insignia. Mantener las etiquetas en HTML, los iconos SVG, la palanca reversible y las superficies táctiles de al menos 44 píxeles CSS.

### Colores orientativos

| Estilo | Tinta | Segundo plano | Follaje o niebla | Luz | Acento |
| --- | --- | --- | --- | --- | --- |
| A | `#425E53` | `#8EB9A9` | `#AFBAD7` | `#FDE3A0` | `#F8BFAC` |
| B | `#174C43` | `#297B72` | `#9FBE3A` | `#FFCF64` | `#F87868` |
| C | `#143E32` | `#347B7A` | `#8DBDCF` | `#B4C750` | `#EAA449` |

Los controles comparten tinta verde `#153E3B`, papel `#FFFBED` y miel `#FFDA75`. Los contornos originales de la danta y de las guardaparques se dejan intactos.

## La primera insignia

<img src="../../explora/arte/insignias/explorador-del-bosque.webp" width="160" alt="Parche dorado con el colibrí, la flor roja y el sol sobre los cerros"> <img src="../../explora/arte/insignias/explorador-del-bosque.webp" width="48" alt="Lectura de la misma insignia a 48 píxeles">

**Explorador del bosque** se asocia con *El concierto del amanecer*. El borde dorado, el aro verde oscuro y las puntadas claras pueden repetirse en la colección. Dos ondas junto al pico recuerdan la actividad de escuchar. La insignia se entiende también con la animación desactivada. No requiere un sonido propio.

[WebP con transparencia](../../explora/arte/insignias/explorador-del-bosque.webp) de 256 × 256 píxeles. Dibujo inscrito en un círculo central de 220 píxeles. Se comprobó la transparencia exterior y la lectura a 48 píxeles. Memoria decodificada de 256 KiB. Se propone cargarlo al presentar la recompensa o abrir la libreta.

La insignia ya figura como `insigniaExploradorBosque` en el [registro de arte](../../explora/escenas.js), con `capitulos: []` para dejarla fuera de la precarga. Cuando se integre el premio, la libreta podrá pedirla mediante `await recursos.cargar('insigniaExploradorBosque')`. Se mantiene el [contrato de arte](../contrato-arte.md).

## Recorrido elegido para el rediseño

Esta es la secuencia que eligió Pablo para el diseño. La sección 12 del contrato inicial de la rama de desarrollo describe capítulos provisionales. Antes de fijar carpetas y posiciones de los capítulos 2 a 7, hay que conciliar las dos listas.

| N.º | Entorno | Microjuego presentado por una guardaparque | Insignia |
| --- | --- | --- | --- |
| 1 | El despertar, junto al puesto | El concierto del amanecer | Explorador del bosque |
| 2 | Los senderos del parque | El fotógrafo de la naturaleza | Fotógrafo de la naturaleza |
| 3 | El robledal | El bosque escondido | Guardián de los robles |
| 4 | La turbera | Detectives del barro | Detective de fauna |
| 5 | El páramo | Vigilantes del páramo | Vigilante del páramo |
| 6 | La carretera | ¡Ahora conducís vos! | Protector de los caminos |
| 7 | El poblado | Una comunidad amiga de las dantas | Amigo de las dantas |

En el primer capítulo, distinguir la flor donde el colibrí busca néctar de los brotes de dalia que busca la danta. El colibrí como guía es un recurso narrativo. En el robledal, reservar una rama de apoyo para el quetzal cerca del aguacatillo. En la turbera, dejar barro despejado para leer las huellas. En el páramo, mostrar tanto el paisaje sano como los avisos de ingreso restringido y el humo que se comunica a las guardaparques. En la Ruta 2 no se agrega ningún paso de fauna. En el poblado, el corazón con cúpula de bellota se reserva para despedirse de quienes le dieron espacio. Si alguien la hostiga, la danta se aleja con indiferencia.

## Paso de la ilustración a las capas del juego

El plano, los tres fondos y las tres muestras de esta carpeta son referencias de diseño. Quedan fuera del juego, el registro y la precarga. Los estudios de El despertar usan un encuadre vertical 9:16. El puesto y la vegetación de esos estudios son interpretaciones artísticas. Para las láminas de identificación harán falta referencias botánicas verificadas.

Los porcentajes de la tabla corresponden al encuadre de Aventura. En Vida libre, las piezas del suelo, los caminos, la vegetación y las charcas se sitúan en la matriz común y se desplazan con la cámara. Los fondos de referencia sirven para elegir el trazo, la luz y los colores de esas piezas.

| Orden de dibujo | Trabajo para la versión jugable |
| --- | --- |
| 0 a 50 | Separar cielo, sol, nubes, montañas, cerros y arboleda. Alinear el horizonte al 24,5 % del alto. Probar el empalme de las bandas. |
| 60 a 95 | Extender el terreno caminable al límite superior de la zona. En el boceto el suelo empieza cerca de la mitad de la pantalla y en el juego la zona vertical arranca al 33 %. Separar el marco de los lados y la textura del suelo. |
| Objetos | Extraer el puesto y las plantas como piezas independientes, sin sombras incorporadas. Las posiciones jugables corresponden a la lógica del capítulo. Mantener las sombras y la ordenación por profundidad del motor. |
| 200 a 220 | Dejar la neblina y las motas como efectos opcionales. Mantener los helechos del primer plano lejos de los objetivos. Preparar una pose fija al reducir el movimiento. |

Antes de integrar la escena hay que revisar los encuadres vertical, horizontal y de tableta, los controles a ambos lados, las zonas de toque, el peso y la fluidez en Android. Los bocetos no miden el rendimiento final del juego. Esta entrega no cambia la lógica, las partidas, la publicación ni los archivos de los personajes.
