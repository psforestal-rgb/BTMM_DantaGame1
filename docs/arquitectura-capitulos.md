# Arquitectura de Aventura y Vida libre · Explora el Cerro

Rama `integracion/vida-libre`, basada en `desarrollo/rediseno-explora` · 27 de diciembre de 2026

Este documento explica cómo está armado el juego en la rama de integración, para que el arte que prepara ChatGPT entre por partes sin romper la versión jugable. Las reglas técnicas de cada recurso gráfico, y la lista de piezas que necesita el primer recorrido continuo, están en `docs/contrato-arte.md`. La guía de identidad visual del PR 4 (`docs/identidad-visual/` en la rama `arte/identidad-visual`) es la referencia de lugares, personas y estilo; esta rama la sigue sin incorporar sus archivos, que se integrarán cuando ese PR se apruebe.

## Lo que cambió en esta etapa

Pablo confirmó el orden de la historia de Aventura y que Vida libre es un solo paisaje con los siete ambientes. Esta etapa construye el primer tramo de ese paisaje: el claro del puesto, la red de senderos y el robledal se recorren caminando en los dos sentidos, sin elegir una pantalla y sin que el juego reinicie la escena al pasar de un ambiente a otro. El resto del mundo sigue disponible como lugares aparte hasta que se una al paisaje.

La segunda entrega del parque, descrita más abajo, aplica la paleta C, conecta los tres robles aprobados y compone el paisaje por teselas.

Con el arte provisional, la portada y los cuatro capítulos cuyo contenido no cambió (El despertar, El robledal, La turbera y Jardinera del bosque) se ven idénticos píxel por píxel a la rama de desarrollo. Se comprobó con 26 imágenes por tamaño (portada y cada uno de esos capítulos en marcha, en su decisión final y de noche en Vida libre, con y sin Reducir el movimiento), en horizontal y en vertical.

## El orden de Aventura

Aventura cuenta la historia en siete capítulos y las guardaparques presentan cada microjuego. El capítulo 1 es El despertar, cerca del puesto, con El concierto del amanecer. El capítulo 2 son Los senderos del parque, con El fotógrafo de la naturaleza. El capítulo 3 es El robledal, con El bosque escondido. El capítulo 4 es La turbera, con Detectives del barro y las huellas de animales. El capítulo 5 es El páramo, con Vigilantes del páramo. El capítulo 6 es La carretera, con ¡Ahora conducís vos!. El capítulo 7 es El poblado, con Una comunidad amiga de las dantas. El puesto es el inicio y el poblado cierra la aventura.

Los siete capítulos son jugables, cada uno con tres hallazgos y una decisión final, pero cuatro siguen siendo provisionales y lo indican en la pantalla de Rutas. Ningún microjuego nuevo está implementado todavía: la decisión final sigue siendo la pregunta de dos respuestas y los retos de las guardaparques del álbum siguen igual.

Los capítulos 1, 3 y 4 conservan su contenido completo. El capítulo 2 usa el mismo terreno que Vida libre, con la chusquea, el arbusto con frutos y la hoja del roble al borde del robledal como hallazgos; la danta puede llegar hasta el borde del robledal, pero no internarse en él, para que la atención quede en los senderos. El capítulo 5 aprovecha la escena de la antigua cumbre: la torre de telecomunicaciones reemplaza al mirador, se ve a lo lejos y no es una meta, el tercer hallazgo pasa a ser la puya y la decisión final pregunta desde dónde observan el páramo las personas (desde la bahía, no caminando hasta la torre). El capítulo 6 aprovecha la escena de Rumbo al páramo sin el túnel, sin el camino que llevaba al asfalto y sin la segunda danta como meta: la danta se queda del lado del bosque, busca refugio, come chusquea y encuentra el arbusto con frutos, y ningún objetivo premia acercarse al tráfico. El capítulo 7 es nuevo y provisional, con dos casas, una vecina, una turista, la dalia del jardín, el arbusto del cerco y la despedida junto al roble.

Jardinera del bosque, que era el capítulo 5 publicado, no tiene un lugar inequívoco en el orden nuevo. Se conserva como ruta extra, fuera de los siete capítulos, con todo su contenido y su registro: quien la terminó la sigue teniendo como completada y conserva el accesorio que le dio.

Quedan pendientes los siete microjuegos y sus insignias, la despedida del poblado según el trato recibido, las bahías de la Interamericana con la familia que observa desde ahí, el humo que se comunica a las guardaparques en el páramo, el barro despejado para las huellas en la turbera y la rama del quetzal junto al aguacatillo. Mientras tanto, el contenido útil de las rutas anteriores se mantiene.

## Identificadores estables y partidas guardadas

Cada ruta tiene un `id` fijo en `explora/senderos.js` y las partidas lo guardan en lugar del número de capítulo. Las rutas con número de Aventura tienen el campo `aventura` (1 a 7); `jardinera` es extra y `parque` existe solo para Vida libre.

La versión anterior guardaba el avance en la clave `huellas.explora.1` con capítulos numerados. La rama guarda en `huellas.explora.2` y, si esa clave no existe, lee la 1 y la convierte una sola vez. La clave 1 nunca se modifica, así que queda como registro y la versión publicada sigue leyendo su propio avance. La conversión usa la lista de capítulos de esa clave: 0 El despertar, 1 El robledal, 2 La turbera, 3 Rumbo al páramo (pasa a `carretera`), 4 Jardinera del bosque (pasa a la ruta extra `jardinera`), 5 La cumbre (pasa a `paramo`) y 6, que solo existía en la rama de desarrollo, El puesto y los senderos (pasa a `senderos`). Se conservan el álbum, incluida la lámina del paso de fauna para quien ya la tenía, las fotos reconocidas, los sellos, el accesorio, los puntos, las búsquedas de Vida libre y los ajustes.

Una partida en curso se conserva con su paso y su posición, salvo en los dos capítulos cuyos objetivos cambiaron: en La carretera y en Los senderos del parque la partida empieza ese capítulo desde el inicio, porque sus hallazgos ya no son los mismos. En La carretera la danta queda además del lado del bosque. Los capítulos completos se conservan siempre.

La lámina del paso de fauna ya no se puede ganar. Solo la ve en el álbum quien ya la tenía, con un texto que aclara que en la Interamericana del Cerro no hay pasos de fauna, y no cuenta en el total de láminas, que pasa a ser 20.

Vida libre guarda aparte, en `paseo`, el último lugar de la danta en el parque, y nunca escribe la partida de Aventura.

## El parque: un solo terreno para Vida libre y el capítulo 2

La escena `parque` de `explora/escenas.js` mide cinco veces el ancho de la zona de juego y tres veces su alto. De oeste a este tiene el robledal (abscisas 0 a 30), la red de senderos (30 a 71), el claro del puesto (71 a 88) y el camino de lastre a Providencia (88,4 a 92). La Interamericana cruza arriba, en las ordenadas 2 a 8, y la danta no sube de 10,5. Las coordenadas son porcentajes del mundo y conservan las relaciones del plano del PR 4: la cabaña junto al camino a Providencia, cerca del cruce con la Interamericana, los senderos al oeste de ese camino y el robledal al final de los senderos. Al este del camino empieza el lugar de la turbera, que todavía no está unido; al llegar al borde, un aviso dice que por ahora se visita desde el mapa de Vida libre.

Las mismas piezas se usan en los dos modos, porque las rutas `parque` y `senderos` comparten la tabla `lugaresParque`: la cabaña, las dalias del despertar, el pizote, la chusquea, los arbustos, la hoja del roble, el roble de referencia del robledal, el quetzal, la bellota y el roble de refugio están en el mismo sitio en Aventura y en Vida libre.

La escena define también lo que no son objetos: las franjas de las dos vías, el césped y el estacionamiento del claro, los trazados donde pueden estar las personas (tres tramos de senderos y el paseo del claro), los visitantes y las franjas de bosque, más denso en el robledal. Hacia el norte los árboles se achican, como si estuvieran más lejos, para que ninguna copa tape la Interamericana.

## Caminar de un ambiente a otro

La cámara del sector del puesto se extendió al parque. Sigue a la danta con un margen central en el que no se mueve y, con Reducir el movimiento, salta por tramos en lugar de deslizarse. Las capas estáticas se dividen en tres grupos según su profundidad (30 %, 60 % y 100 % del movimiento de la cámara), además del cielo fijo, y cada grupo se compone por teselas (ver «Segunda entrega del parque»).

El nombre del lugar cambia en la barra superior según la abscisa de la danta (El robledal, Los senderos, El puesto), sin pausa, menú ni reinicio; en Vida libre aparece además un aviso breve con el nombre. La función `iniciar()` no se llama al pasar de un ambiente a otro, así que se conservan la posición, la dirección, el reloj del día y la noche, la búsqueda en curso, las láminas y los puntos. Si se cambia de lugar desde el mapa de Vida libre hacia uno de los lugares que todavía están aparte, el reloj también se conserva.

En la pausa del parque hay un botón Ver el mapa. El plano se dibuja copiando el mismo suelo compuesto del juego, con los nombres de los ambientes, la cabaña, el roble de referencia y un punto donde está la danta. En pantallas angostas el plano no baja de 150 píxeles de alto y muestra la parte del parque donde está la danta. Cerrar el mapa devuelve al mismo punto.

Al girar el teléfono, la danta, los objetos y las visitas conservan su lugar en el mundo: cada visita recuerda el tramo de su trazado y la fracción recorrida, no la distancia en píxeles, que cambia con la orientación.

## Visitas en el parque

La lógica está en `explora/sector.js`. En el parque las personas solo pueden estar sobre un trazado: la red de senderos o el paseo del claro. Su posición se calcula siempre a partir del recorrido sobre ese trazado, así que sus pies no salen de él al caminar, esperar, girar, acercarse ni retroceder. En el robledal fuera de los senderos, y en la turbera, el páramo y la carretera, no hay visitas.

Hay seis personas: dos que intentan dar comida en los senderos y cuatro que toman fotos de lejos, tres en los senderos y una que saluda en el paseo del claro. Quien ofrece comida solo se acerca por su sendero, hasta el punto del trazado más cercano a la danta, y solo si ella está a menos de 180 unidades S y a menos de 110 unidades S del trazado: si la danta se interna en el bosque, nadie la sigue. Si la distancia baja de 70 unidades S le ofrece comida y se restan 10 puntos, como máximo una vez cada 10 segundos. Quien respeta se detiene a mirarla cuando está entre 150 y 350 unidades S y, tras un segundo y medio a esa distancia, le toma una foto de lejos que suma 5 puntos, como máximo una vez cada 20 segundos; si la danta se le acerca a menos de 150 unidades S retrocede por su trazado hacia el lado que lo aleja de ella. La foto se marca con un ícono de cámara, sin destello. Los puntos empiezan en cero, no bajan de cero y se guardan con el avance.

Por el camino a Providencia pasa un vehículo cada 25 a 40 segundos, nunca sobre la danta; mientras pasa, la danta espera en la orilla. Por la Interamericana pasa tránsito continuo y la danta no puede subir a ella. Cruzar una carretera nunca es una meta: en Vida libre no se pide buscar nada del otro lado del camino a Providencia.

## Arte intercambiable

`explora/recursos.js` descarga cada recurso registrado una sola vez, lo guarda en la caché del navegador con su versión y mantiene en memoria el arte común, el de la escena actual y el de la siguiente escena de Aventura. Rechaza cualquier intento de reemplazar a la danta o a las guardaparques. La función `arte()` de `explora/paisaje.js` busca primero un recurso registrado con la misma clave; si no lo hay, usa el dibujo del atlas o el dibujo provisional de código.

Esta etapa agrega dos cosas. La primera son claves nuevas con un dibujo provisional de respaldo: `robleVeterano`, `robleAdulto` y `robleJoven` (con `oak1` y `oak2`), `visitanteCamara`, `visitanteComida` y `visitanteSaluda` (hoy las figuras del atlas), y `torreTelecomunicaciones` y `casaPoblado`, dibujadas por código con las mismas claves que las piezas del PR 4. Cuando se registre el WebP con esa clave, el juego lo usa sin tocar el código. La segunda son las hojas de fotogramas por estados: una entrada puede declarar `fotogramas.estados`, por ejemplo `{camina:[0,3],reposo:[4],foto:[5],ofrece:[6],retrocede:[0,3]}`, y el código elige las celdas según lo que hace cada persona; con Reducir el movimiento usa la primera celda del estado.

## Compatibilidad y regla de la Ruta 2

Se mantienen la palanca intercambiable a cada lado, el toque, las dos orientaciones, la caché de poses de la danta, la composición de capas estáticas, los dibujos originales de la danta y las guardaparques, la marcha y el apoyo de la danta sobre su sombra, y Reducir el movimiento. No se agregaron dependencias ni se tocó `versions/`. El código del túnel imaginario se eliminó por completo, junto con la animación de cruce: en la Ruta 2 no hay pasos de fauna y ningún objetivo del juego lleva a la danta al asfalto.

## Segunda entrega del parque

La paleta C · Explorador naturalista ya pinta el parque. Los seis tonos que usa el motor salen de los cinco colores de referencia, sin ningún filtro sobre el lienzo. Cada capa provisional toma el tono de su plano, y los personajes conservan los suyos. Una penumbra continua oscurece de a poco el suelo del robledal, y los senderos llevan un borde ámbar oscuro para leerse sobre el pasto claro. Los detalles están en la sección 16 del contrato.

Los tres robles del PR 4 tienen su lugar. El veterano es el árbol de referencia en (12, 30), en el mismo punto del terreno y del mapa. Los jóvenes marcan la entrada al bosque, entre las abscisas 29 y 37, y los adultos llenan el robledal. Mientras falten o si falla su carga, el juego dibuja oak1 y oak2 en el mismo lugar. Solo la escena del parque los pide, por su campo `piezas`, y la portada no los carga. El bosque se planea una vez con dos teléfonos de referencia, así que no cambia al girar ni al volver. Los árboles grandes se dibujan en cada cuadro, ordenados con la danta, que pasa por delante y por detrás de ellos. La sección 17 del contrato dice qué debe declarar el registro al unir las ramas.

El paisaje estático se compone por teselas de 256 × 256 píxeles del lienzo, como propone la guía del PR 4. Solo existen las que se ven y sus vecinas, compuestas en los momentos libres, y las lejanas se liberan. Las que faltan a la vista se componen juntas, en una sola pasada, y nunca queda un hueco. El mapa de la pausa compone el suelo completo aparte, solo mientras está abierto. Las teselas coinciden píxel a píxel con el mismo grupo compuesto de una vez, salvo el suavizado de algunos bordes, con diferencias de hasta 32 niveles en menos del 0,1 % de los valores, repartidas y no concentradas en las uniones.

El quetzal ya se posa en el aguacatillo del PR 4 cuando está registrado: el quetzal no se mueve, el árbol se coloca con su apoyo bajo las patas y el ave pierde su rama propia, así que se ve una sola rama. La sección 18 del contrato da las medidas.

## Rendimiento medido

Las mediciones se hicieron fuera del navegador, con un lienzo Skia en Node, y no en un teléfono. Se repitió el mismo recorrido de ida y vuelta por el parque, de 11 tramos, con la versión anterior (355a265) y con esta.

En un teléfono de 873 × 393 en horizontal, dibujar un cuadro pasó de 1,12 ms a 1,44 ms en promedio, y el 95 % de los cuadros quedó por debajo de 2,69 ms antes y de 2,92 ms ahora. El aumento viene de los árboles grandes, que ahora se dibujan en cada cuadro, y de copiar varias teselas. Componer las vecinas costó en promedio 0,41 ms por cuadro, en los momentos libres. El primer cuadro al entrar al parque compone las teselas visibles en 43 ms; antes esa composición ocurría al preparar la escena, en unos 14 ms y a menos densidad. Después del primer cuadro, ninguno tuvo que componer teselas. En vertical y en la tableta los resultados son parecidos.

La memoria de los lienzos del paisaje, contando el fondo y el borde, pasó de 30,5 a 32,4 MB en el teléfono, en las dos orientaciones, y de 47,5 a 49,4 MB en la tableta. Con esa memoria, el suelo ganó nitidez: su densidad pasó de 1,07 a 1,56 en horizontal, de 0,92 a 1,38 en vertical y de 0,49 a 0,80 en la tableta. En el mismo recorte de un sendero, la varianza del laplaciano de la luminancia, una medida del contraste de los bordes, pasó de 8,3 a 16,3. La memoria ya no depende del ancho del mundo: con un parque de 10 o 20 pantallas, la densidad sigue igual, mientras que con el mundo entero habría bajado a 0,79 y 0,57.

La caché de poses de la danta sigue igual, y el dibujo de cada cuadro no descarga archivos ni usa filtros.

## Cómo se prueba

`npm test` ejecuta 83 pruebas sin instalar paquetes, y 92 en la copia de prueba con el arte del PR 4 hasta su commit cf4f557. Recorren los siete capítulos y la ruta extra en Peques y Grandes en cuatro tamaños de pantalla, y los siete capítulos con la palanca a cada lado en cinco tamaños; comprueban el orden de Aventura, que ningún objetivo lleve a un túnel, a un paso de fauna o a un mirador, la migración de partidas de seis capítulos y del puesto provisional, que la clave anterior queda intacta, el recorrido de ida y vuelta por el parque sin reiniciar la escena y conservando reloj, búsqueda, puntos y la partida de Aventura, que el giro del teléfono y el mapa no mueven a nadie, que las visitas no salen de su trazado en un recorrido de 160 posiciones de la danta, que quien ofrece comida no la sigue al bosque y sí la intenta desde el sendero, que la cámara no deja ver fuera del mundo, que la danta no entra a la Interamericana y espera en la orilla del camino a Providencia, las claves nuevas con dibujo de respaldo, las hojas por estados y que `tools/arte.test.mjs` detecta cada incumplimiento del contrato. En esta entrega se agregaron pruebas para el bosque que no cambia al girar ni al volver y deja libres los senderos, para los robles que se piden solo en el parque y caen en oak1 y oak2, para el veterano en el mismo punto del terreno y del mapa con la danta delante y detrás, para las teselas que cubren la pantalla sin cortes y con memoria acotada, para la paleta derivada de los cinco colores y el contraste de los senderos, para el aguacatillo con una sola rama bajo el quetzal y para el presupuesto de 800 KB del parque y 500 KB por capítulo.

La comparación píxel por píxel, las mediciones de tiempo y las grabaciones se hicieron con el arnés Skia, fuera del repositorio. La portada y los capítulos que no usan el parque siguen idénticos píxel por píxel a la entrega anterior. No hubo prueba en un Android físico ni se escucharon los sonidos; esta entrega no agrega ningún sonido.
