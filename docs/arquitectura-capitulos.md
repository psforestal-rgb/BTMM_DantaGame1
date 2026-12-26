# Arquitectura de los siete capítulos · Explora el Cerro

Rama `desarrollo/rediseno-explora` · 26 de diciembre de 2026

Este documento explica cómo está armado el juego en la rama de desarrollo para que el arte nuevo se integre por partes, sin romper la versión jugable. Las reglas que debe cumplir cada recurso gráfico están en `docs/contrato-arte.md`.

## Qué cambió respecto de la versión publicada

La versión publicada en `main` tiene seis capítulos y un paisaje dibujado por código dentro de una sola función, con decisiones que dependían del número de capítulo. En la rama, el paisaje se divide en capas declaradas en `explora/escenas.js`, el arte se carga a través de un registro en `explora/recursos.js`, las mecánicas propias de cada capítulo se activan por rasgos con nombre en lugar de por número, y se agrega un séptimo capítulo provisional. Con el arte provisional, los seis capítulos existentes y la portada se ven idénticos píxel por píxel a la versión publicada: se comprobó comparando 38 imágenes por tamaño de pantalla (portada, cada capítulo en marcha, en su decisión final y de noche en Vida libre, con y sin Reducir el movimiento) en cuatro tamaños, dos verticales y dos horizontales.

## Archivos

`explora/senderos.js` sigue siendo el archivo de contenido de juego: objetos, posiciones, pistas, preguntas, fichas y créditos de fotos. Cada capítulo tiene ahora un `id` fijo y una lista de `rasgos`. Los capítulos nuevos se agregan al final, porque las partidas guardadas recuerdan el número de capítulo y así siguen siendo válidas.

`explora/escenas.js` es el archivo del arte. Contiene `recursosArte`, el registro de imágenes, y `escenas`, la lista de capas de la portada y de cada capítulo con el mismo `id` que en `senderos.js`. Está pensado para que ChatGPT lo edite directamente.

`explora/recursos.js` descarga cada recurso una sola vez, lo guarda en la caché del navegador con su número de versión, lo decodifica fuera del dibujo y mantiene en memoria solo el arte común, el del capítulo actual y el del siguiente. Si un archivo falta o falla, se avisa una vez en la consola y el juego sigue con el dibujo provisional. Rechaza cualquier intento de reemplazar a la danta o a las guardaparques.

`explora/paisaje.js` compone las capas. Las estáticas se pintan una vez por tamaño de pantalla y capítulo en dos lienzos intermedios, uno detrás de los objetos y otro delante, y las dinámicas se dibujan en cada cuadro en cuatro momentos: antes de los objetos, después de los objetos, después de las motas de luz y por encima del primer plano. Las capas provisionales están en `capasProvisionales` y reproducen el paisaje anterior. Cuando una capa tiene arte cargado, el código igual recorre su versión provisional sobre un lienzo que no dibuja, para que las demás capas provisionales conserven exactamente su lugar. La función `arte()` busca primero un recurso registrado con la misma clave, de modo que cualquier árbol, planta o animal del atlas se puede sustituir sin tocar el código del juego.

## Rasgos de los capítulos

Las mecánicas que antes dependían del número de capítulo se activan ahora por rasgos. `colibri` hace que el colibrí visite la segunda dalia en El despertar. `cazador` habilita el encuentro opcional con el cazador y el perro en El robledal, solo en Grandes. `charca` activa el baño, la subida gradual al entrar al agua y la sacudida con gotas en La turbera. `via` activa la carretera, el tráfico, el túnel imaginario y el bocado de chusquea en Rumbo al páramo. `germinar` activa el rastro de semillas y el brote que aparece en Jardinera del bosque. `amanecer` activa la luz que se abre al terminar La cumbre. La niebla de La turbera y de La cumbre pasó a ser una capa dinámica de su escena. Las ayudas del primer recorrido siguen atadas al primer capítulo de la lista, porque su sentido es justamente ese.

El rasgo `via` mantiene el túnel imaginario del capítulo 4 tal como está publicado. Choca con la regla de que en la Ruta 2 no hay pasos de fauna, así que no se amplió y queda pendiente que Pablo decida si se quita, se reemplaza por otra forma de cruzar o se mantiene como elemento ficticio.

## El séptimo capítulo

En el código publicado hay seis capítulos y no encontré ninguna definición de un séptimo, ni en el repositorio ni en la v9, que también tiene seis. Para que la arquitectura de siete capítulos sea jugable de punta a punta, la rama agrega «De regreso», marcado como provisional en los datos y en la pantalla de Rutas. Usa solo fichas ya verificadas del juego: el jugador reconoce la hoja entera del roble, la roseta de la puya y vuelve a la cabaña, y la decisión final pregunta qué hacer cuando una guardaparques pide volver por el sendero marcado. No agrega láminas, así que el álbum sigue teniendo 21. El título «Guardiana del Cerro» y la entrada directa a Vida libre llegan ahora al completar los siete capítulos, y el séptimo no da un accesorio nuevo, porque los seis accesorios de capítulo ya estaban asignados.

## Microjuegos y progresión

La decisión final de cada capítulo sigue siendo la pregunta con dos respuestas, explicación y reintento, y los cuatro retos de las guardaparques del álbum siguen igual. La progresión se guarda en la misma clave del navegador, `huellas.explora.1`, ahora con capítulos válidos del 0 al 6. Una partida guardada con los seis capítulos terminados conserva su avance y queda con el séptimo por jugar.

## Cómo se prueba

`npm test` ejecuta 66 pruebas sin instalar paquetes. Además de las que ya existían, ahora recorren los siete capítulos en Peques y Grandes en cuatro tamaños de pantalla y con la palanca a cada lado en cinco tamaños, comprueban que las partidas anteriores siguen valiendo, que una capa con arte no mueve a las demás, que las bandas cubren todo el ancho con el horizonte en su lugar, que las capas dinámicas se quedan quietas con Reducir el movimiento, que el arte se descarga una vez y se renueva al cambiar su versión, y que `tools/arte.test.mjs` detecta cada incumplimiento del contrato. La comparación píxel por píxel y las mediciones de tiempo de dibujo se hicieron con un lienzo Skia fuera del repositorio; no se probó en un teléfono real.
