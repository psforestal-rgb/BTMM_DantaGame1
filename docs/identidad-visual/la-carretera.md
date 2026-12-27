# La carretera · Capítulo 6

[![La Interamericana a la luz de la tarde. Desde el bosque, la danta puede ver a otra danta en la orilla opuesta. La actividad se desarrolla bajo el roble, junto a la chusquea y en el arbusto con frutos.](muestras/la-carretera.webp)](muestras/la-carretera.webp)

La lámina muestra el lienzo del juego en una copia local, con las tarjetas y el marco añadidos para presentar el diseño. La paleta es [Explorador naturalista](README.md#paleta-explorador-naturalista). El encuadre es una interpretación para el juego. Las curvas, la posición de la señal y las plantas no representan un punto geográfico concreto.

## Qué se puede integrar

La rama de arte contiene diez WebP, el registro en [escenas.js](../../explora/escenas.js) y [pruebas de recursos](../../tools/arte.test.mjs). La composición se ofrece en [la-carretera.patch](la-carretera.patch) como referencia para la rama de código. El parche incorpora el paisaje y el tránsito a la ruta existente. La activación del microjuego, el álbum, la conexión de los sectores de Vida libre y el fin del estado provisional se coordinan en el PR #5.

El parche está actualizado para el código que ya incluye el paisaje y el microjuego de El páramo. Se probó con [0661314](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/0661314883a07f46e74fb4c57084dac61415efe9) y con una copia temporal que incluye también estas ilustraciones. En una copia de la rama de código, revisá primero el contenido del parche y comprobá su base con `git apply --check`. Si sigue vigente, aplicalo con `git apply`. Si la rama avanzó después de esa revisión, trasladá solamente lo pendiente. El parche usa la altura del cielo que ya admite El páramo y conserva su franja de arboleda. Evitá duplicar el registro de la rama de arte. Ejecutá `npm run build`, `npm test` y `git diff --check` antes de subir.

## Disposición

La misma vegetación se reconoce en los dos sentidos del viaje. En la distancia se ven los cerros entre bruma. Más cerca, el roble da sombra y el bambú y el arbusto ofrecen alimento natural. La carretera conserva la textura del acceso al parque. La señal toma su silueta de la danta del atlas. Es un pictograma ilustrado para el juego. El [boletín del SINAC de octubre de 2017, página 8](https://www.sinac.go.cr/ES/Boletines%20Prensa/Boletines%202017/Bolet%C3%ADn%20OCTUBRE.pdf#page=8) documenta la instalación de señales de danta en la Interamericana Sur.

| Lugar | Posición en el juego | Función |
| --- | --- | --- |
| Inicio | (52, 90) | La protagonista conserva su dibujo, la marcha y su apoyo sobre la sombra. |
| Roble adulto | (76, 85) | El refugio se reconoce por la copa. El ancla queda en la raíz. |
| Chusquea | (30, 80) | Al comer, una pequeña muesca en las hojas conserva la planta reconocible y respeta la clave lógica del bocado. |
| Arbusto con frutos | (10, 73) | Los racimos rojos contrastan con las hojas y los tonos de la orilla. |
| Otra danta y puya | (48, 7) y (16, 21) | Se puede observar a la otra danta desde donde se está. Ningún premio exige llegar a la otra orilla. |
| Ruta 2 | Centro alrededor de y = 45 | El borde inferior queda antes de y = 58. La protagonista se mantiene en y ≥ 62. No se agregan túneles, pasos de fauna, caminos de acceso ni recolectas en la vía. |

Las posiciones son porcentajes de la zona de juego. Al girar a horizontal, la parte jugable de la carretera se encuadra entre los controles para conservar la escala del refugio y de los dos carriles. El dibujo del asfalto y la posición de cada par de ruedas usan la misma curva. El carro azul circula por el carril lejano. El carro amarillo y el vehículo de guardaparques se alternan al completar un recorrido fuera de pantalla. Los tres vienen del atlas. Con «Reducir el movimiento» quedan dos carros visibles y quietos.

## ¡Ahora conducís vos!

Propuesta para la libreta tras los tres hallazgos. Chaleco presenta un viaje imaginario en el que se ayuda a la persona adulta que maneja.

1. **La señal.** «¿Qué animal aparece en la señal?» La figura permite reconocer a la danta y anticipar que puede haber fauna cerca.
2. **El viaje.** «Hay una danta junto al bosque. ¿Qué hacemos?» Se elige bajar la velocidad y prestar atención. El carro pasa despacio por su carril y la danta sigue en el bosque. Esta decisión integra la pregunta final de la ruta.
3. **La merienda.** «¿Dónde guardamos la envoltura?» La mochila vuelve con la familia. La orilla queda limpia. Nadie se baja a la vía para buscar residuos ni se ofrece comida a los animales.

Peques usa dos opciones y una pista visual. General usa tres. No hay cronómetro, penalización, bocinas ni representación de choques. En Aventura se gana **Protector de los caminos** una sola vez. En Vida libre la libreta permite repetir la actividad con marcas propias y volver al lugar donde se dejó la danta. Para el contenido educativo se consultaron las fichas de Costa Rica Silvestre sobre [prevención de atropellos](https://costaricasilvestre.go.cr/wp-content/uploads/2022/06/17_Ficha_atropellos.pdf) y [alimentación de la fauna silvestre](https://costaricasilvestre.go.cr/wp-content/uploads/2022/01/15_Ficha_alimentacion_silvestre.pdf).

## Piezas y memoria

Las anclas y el foco se expresan como fracciones de las dimensiones. La línea de horizonte es la fila medida desde arriba.

| Recurso nuevo | Píxeles | Referencia | Bytes |
| --- | ---: | --- | ---: |
| [cieloCarretera](../../explora/arte/cap6-carretera/cielo-carretera.webp) | 1024 × 512 | Foco 0.54 · 0.59 | 30368 |
| [lejaniaCarretera](../../explora/arte/cap6-carretera/lejania-carretera.webp) | 1376 × 118 | Horizonte 106 | 23016 |
| [cerrosCarretera](../../explora/arte/cap6-carretera/cerros-carretera.webp) | 1408 × 231 | Horizonte 187 | 59870 |
| [arboledaCarretera](../../explora/arte/cap6-carretera/arboleda-carretera.webp) | 1344 × 188 | Horizonte 157 | 73516 |
| [sueloCarretera](../../explora/arte/cap6-carretera/suelo-carretera.webp) | 512 × 512 | Textura | 27816 |
| [frutosCarretera](../../explora/arte/cap6-carretera/frutos-carretera.webp) | 222 × 210 | Ancla 0.46 · 0.973 | 32596 |
| [orillaCarretera](../../explora/arte/cap6-carretera/orilla-carretera.webp) | 262 × 171 | Ancla 0.48 · 0.934 | 28526 |
| [avisoDanta](../../explora/arte/cap6-carretera/aviso-danta.webp) | 192 × 192 | Ancla 0.5 · 0.99 | 9382 |
| [mochilaCarretera](../../explora/arte/cap6-carretera/mochila-carretera.webp) | 220 × 226 | Ancla 0.5 · 0.958 | 23072 |
| [insigniaProtectorCaminos](../../explora/arte/cap6-carretera/protector-de-los-caminos.webp) | 256 × 256 | Ancla 0.5 · 0.5 | 38492 |

Las piezas nuevas suman 346 654 bytes. Las cuatro que se comparten con otros sectores son [el tramo de la Interamericana](../../explora/arte/parque/interamericana-tramo.webp), [el roble adulto](../../explora/arte/comun/roble-adulto.webp), [la chusquea](../../explora/arte/cap4-turbera/chusquea-turbera.webp) y [la puya](../../explora/arte/cap5-paramo/puya-paramo.webp). Cuentan por otros 88 278 bytes en el presupuesto del capítulo, sin archivos duplicados.

- **Al entrar** se piden doce imágenes que suman 364,62 KB. La opción de anticipación del parche evita pedirlas desde El páramo y conserva la carga habitual del parque.
- **En la actividad y el álbum** se reservan la mochila y la insignia. Aun con ambas abiertas, el capítulo ocupa 434 932 bytes, **424,74 de 500 KB**. Quedan 77 068 bytes. El parque ocupa 768,70 de 800 KB.
- **En píxeles RGBA** son 8 601 996 bytes, **8,20 de 32 MiB**. Esta cifra excluye las superficies del navegador y las cachés del motor. La estimación de carga inicial de la copia integrada es 823,98 de 900 KB. Se usan 1024 bytes por KB.
- **Por cuadro** se calcula la trayectoria de dos vehículos. El bosque, la señal, las orillas y la textura de la vía se componen en las capas estáticas al cargar o girar. No se agregan poses de la danta, sonidos ni dependencias.

## Verificación local

| Combinación | Pruebas aprobadas |
| --- | ---: |
| Arte | 95 |
| Arte con la base de desarrollo 18812d4 | 99 |
| Arte con el PR #5 en 0661314 | 153 |
| Código en 0661314 con el parche, sin el arte nuevo | 126 |
| Arte y código en 0661314 con el parche | 155 |

Las pruebas con el PR #5 incluyen ahora Vigilantes del páramo. Al cambiar de base se comparó píxel por píxel el lienzo de la muestra, que resultó idéntico. En las cinco combinaciones se reconstruyó la portada y se comprobó que quedó idéntica. La simulación de Canvas recorrió los hallazgos en 320 × 568, 390 × 844, 393 × 873 y 936 × 1363 y las orientaciones inversas. Se retiraron cinco imágenes en 360 × 730 y las doce de la escena en 375 × 667, también al girar. Se comprobaron el límite sur, la observación a distancia, el cambio de orientación, la inmovilidad con movimiento reducido y la carga y liberación de las dos imágenes de libreta.

Queda comprobar en un teléfono Android la interacción táctil real, la legibilidad al sol, la fluidez, el audio y la memoria utilizada. El recorrido de la muestra usa el motor en Canvas con el parche. La actividad de la libreta se prueba aparte de la partida.
