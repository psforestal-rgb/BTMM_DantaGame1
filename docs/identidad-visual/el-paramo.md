# El páramo · Capítulo 5

**Actualización del PR #5.** [El código en 0661314](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/0661314883a07f46e74fb4c57084dac61415efe9) ya incorpora la composición, Vigilantes del páramo y la insignia. El parche de este capítulo queda como referencia histórica. Continúa pendiente la unión continua con La turbera en Vida libre. Para el siguiente capítulo usá la [guía de La carretera](la-carretera.md). Las notas de entrega que siguen corresponden a la base anterior.

[![El amanecer en el páramo. La danta está entre la dalia, la chusquea y la puya. Una familia mira desde la bahía. La torre se distingue en la loma lejana.](muestras/el-paramo.webp)](muestras/el-paramo.webp)

La muestra combina el lienzo del juego en una simulación local y una lámina con las tres plantas y la insignia. La paleta es [Explorador naturalista](README.md#paleta-explorador-naturalista). El marco, las tarjetas y la pregunta ilustran la propuesta. La lámina queda fuera de la descarga del capítulo.

## Qué queda en cada rama

Esta entrega agrega trece WebP, su registro en [escenas.js](../../explora/escenas.js) y [pruebas de arte](../../tools/arte.test.mjs). La ruta mantiene la escena provisional hasta que se conecte el paisaje en la rama de código.

El [parche de composición](el-paramo.patch) reproduce la escena de la muestra. Se probó sobre [b23acbe del PR #5](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/b23acbeed3cef8251d6ab32d237150dac0486e57) y sobre una copia de esa revisión con el arte. El parche incluye la composición, la selección de objetivos y sus pruebas. La actividad con Visera, la entrega de la insignia y la unión continua de sectores en Vida libre quedan a cargo de la integración.

En una copia de trabajo de código, compará primero con los cambios posteriores a esa revisión. Si la composición está pendiente, comprobá con `git apply --check` y usá `git apply` con la ruta del parche. Si ya hay una implementación, tomá solamente los ajustes que hagan falta. No dupliqués el registro de recursos. Corré `npm run build`, `npm test` y `git diff --check`, también en una copia combinada con el arte.

## Dónde ocurre cada cosa

| Lugar | Composición y comportamiento |
| --- | --- |
| Amanecer | Cielo melocotón, lomas azuladas y matorral bajo. El sol se dibuja detrás de las cumbres. La torre de telecomunicaciones queda en el horizonte y no responde al toque. |
| Interamericana | La carretera y las dos bahías se componen por encima de la zona jugable. La familia observa desde una bahía, con binoculares y cámara. El vehículo ocupa la otra. El rótulo indica el límite para las personas. En el interior no hay visitantes ni caminos públicos. La danta permanece en la vegetación, sin cruces de carretera ni pasos de fauna. |
| Claro | Se mantienen el inicio (46, 87) y los identificadores del guion. Las macollas y las rocas con líquenes se concentran en los bordes. El quetzal tiene una rama de apoyo. |
| Dalia · `pasado` (21, 69) | Buscar las hojas divididas de la planta que apareció con flores en el primer capítulo. La dalia es un vínculo narrativo del guion. |
| Chusquea · `altura` (81, 44) | Distinguir las cañas y sus nudos entre las hojas estrechas. |
| Puya · `otra` (38, 43) | Reconocer las hojas en roseta y la espiga de flores. El parche resuelve el nombre de la puya en la pista de Vida libre y conserva el de la flor del colibrí donde corresponde. |

Las posiciones de las plantas son porcentajes de la zona de juego. Las dos bahías y la ubicación de las especies se eligieron para el relato. El dibujo carece de escala geográfica y no documenta una localidad botánica. Para el aspecto del paisaje se consultaron la [descripción de los páramos de Talamanca](https://www.museocostarica.go.cr/nuestro-trabajo/investigaciones/historia-natural/paramos-de-talamanca/descripcion-de-paramos-de-talamanca/), la [flora](https://www.museocostarica.go.cr/nuestro-trabajo/investigaciones/historia-natural/paramos-de-talamanca/plantas/) y los [líquenes](https://www.museocostarica.go.cr/divulgacion/articulos-educativos/liquenes-del-paramo/) del Museo Nacional de Costa Rica.

## Vigilantes del páramo

La guardaparque Visera presenta tres preguntas en la libreta. En Peques se muestran dos dibujos y en General, tres. Se puede intentar de nuevo con una pista, sin perder puntos ni correr contra el tiempo.

1. **Observar.** La familia mira a la danta desde la bahía. Incluso en las respuestas equivocadas, la gente permanece fuera del páramo.
2. **Reconocer.** Buscar la chusquea por sus tallos y hojas. Compararla con la puya y una roca con líquenes.
3. **Avisar.** Visera dice «Vemos humo a lo lejos. ¿Qué hacemos?». El humo se muestra solo durante este ejemplo. Desde un lugar seguro, se avisa de inmediato a una persona adulta y a la guardaparque. La persona adulta reporta el incendio al 9-1-1, según [Bomberos de Costa Rica](https://www.bomberos.go.cr/incendio-en-vegetacion/). El niño nunca necesita acercarse ni comprobar si hay fuego. La actividad termina con el aviso.

En Aventura, otorgar **Vigilante del páramo** una sola vez. En Vida libre, conservar marcas propias y restaurar posición, dirección y cámara al salir. Evitar repetir la pregunta de la bahía en el cierre.

## Registro y carga

El foco y el ancla se expresan como fracciones del ancho y del alto. El horizonte se mide en píxeles desde arriba de la imagen.

| Pieza | Píxeles | Referencia | Bytes |
| --- | ---: | --- | ---: |
| [cieloParamo](../../explora/arte/cap5-paramo/cielo-paramo.webp) | 1024 × 512 | Foco 0.4 · 0.08 | 42814 |
| [lejaniaParamo](../../explora/arte/cap5-paramo/lejania-paramo.webp) | 1408 × 148 | Horizonte 120 | 14940 |
| [cerrosParamo](../../explora/arte/cap5-paramo/cerros-paramo.webp) | 1440 × 248 | Horizonte 191 | 67558 |
| [matorralParamo](../../explora/arte/cap5-paramo/matorral-paramo.webp) | 1248 × 156 | Horizonte 122 | 57480 |
| [sueloParamo](../../explora/arte/cap5-paramo/suelo-paramo.webp) | 512 × 512 | Textura | 30728 |
| [chusqueaParamo](../../explora/arte/cap5-paramo/chusquea-paramo.webp) | 286 × 254 | Ancla 0.484 · 0.968 | 33514 |
| [puyaParamo](../../explora/arte/cap5-paramo/puya-paramo.webp) | 255 × 282 | Ancla 0.495 · 0.956 | 19126 |
| [hojasParamo](../../explora/arte/cap5-paramo/hojas-paramo.webp) | 235 × 244 | Ancla 0.482 · 0.981 | 17570 |
| [arbustoParamo](../../explora/arte/cap5-paramo/arbusto-paramo.webp) | 234 × 183 | Ancla 0.524 · 0.966 | 24768 |
| [pajonalParamo](../../explora/arte/cap5-paramo/pajonal-paramo.webp) | 170 × 161 | Ancla 0.405 · 0.955 | 13904 |
| [rocaParamo](../../explora/arte/cap5-paramo/roca-paramo.webp) | 186 × 135 | Ancla 0.56 · 0.93 | 10734 |
| [humoParamo](../../explora/arte/cap5-paramo/humo-paramo.webp) | 166 × 247 | Ancla 0.337 · 0.959 | 4910 |
| [insigniaVigilanteParamo](../../explora/arte/cap5-paramo/vigilante-del-paramo.webp) | 256 × 256 | Ancla 0.5 · 0.5 | 25252 |

Las trece piezas nuevas suman 363 298 bytes. La torre y el rótulo ya existentes agregan 29 834 bytes al presupuesto. Las quince piezas ocupan **393 132 bytes (383,92 de 500 KB)**. Quedan 118 868 bytes libres. El cálculo de los píxeles RGBA de las imágenes da 8 618 200 bytes (8,22 de 32 MiB). La memoria real del dispositivo incluye además lienzos, cachés y navegador. El parque queda en 768,70 de 800 KB y La turbera en 487,54 de 500 KB. Se usan 1024 bytes por KB.

Al entrar se piden cinco capas, seis elementos de vegetación y roca, la torre y la señal. Las figuras `tour_bino`, `tour_cam` y `veh_suv` usan el atlas del juego. El humo y la insignia se reservan para la actividad y el álbum. Cada imagen tiene respaldo independiente en el paisaje. Los elementos fijos se componen al cargar o cambiar el tamaño del lienzo. Se conservan las poses en caché y la marcha de la danta, sin poses ni sonidos nuevos. Con «Reducir el movimiento» se conserva la información sin animar.

## Pruebas de la entrega

| Copia local | Pruebas aprobadas |
| --- | ---: |
| Arte | 93 |
| Arte con la base de desarrollo 18812d4 | 97 |
| Arte con el PR #5 en b23acbe | 144 |
| Código en b23acbe con el parche y sin las ilustraciones nuevas | 119 |
| Arte con el PR #5 en b23acbe y el parche | 146 |

En las dos últimas copias se reconstruyó la portada y se comprobó que quedó idéntica. La simulación de Canvas probó los hallazgos en 320 × 568, 390 × 844, 393 × 873 y 936 × 1363 y sus orientaciones inversas. También se probaron imágenes ausentes, giro, movimiento reducido, solicitudes de imágenes y liberación de los dos recursos bajo demanda. Falta comprobar en un Android físico el contraste al sol, los toques, la fluidez y el uso de memoria. El microjuego aún requiere pruebas dentro de la partida.
