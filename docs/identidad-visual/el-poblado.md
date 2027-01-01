# El poblado · Capítulo 7

[![Al atardecer, una vecina trabaja en la huerta y una visita espera frente a la soda. La danta encuentra una dalia imperial, un arbusto con frutos y un roble. En la insignia, una bellota tiene forma de corazón.](muestras/el-poblado.webp)](muestras/el-poblado.webp)

La danta está de regreso en el bosque. En el último tramo de Aventura se despide de quienes viven junto al sendero y de quienes visitan la montaña. El dibujo sigue la paleta [Explorador naturalista](README.md#paleta-explorador-naturalista). La vista central procede del lienzo del juego en una copia local, con el control por toque. Los títulos y las tarjetas pertenecen a esta lámina. El poblado es una composición para el juego, sin correspondencia con una vivienda ni un trazado reales.

## Cómo incorporar el paisaje

El PR #4 aporta [diez WebP](../../explora/arte/cap7-poblado), las entradas en [recursosArte](../../explora/escenas.js) y las [pruebas de arte](../../tools/arte.test.mjs). El [parche de composición](el-poblado.patch) se preparó sobre [75a746b del PR #5](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/75a746b8d64b40b66cea0e92fb2449e2feb196c0), que ya incluye La carretera y ¡Ahora conducís vos! El parche contiene únicamente los cambios de escenas.js, paisaje.js, senderos.js y la prueba de exploración para esa base. Conserva el estado provisional de la ruta hasta completar su actividad.

En una copia del código, verificá el parche con `git apply --check` antes de aplicarlo con `git apply`. Si el paisaje ya está integrado o la rama avanzó, compará las diferencias y trasladá solo lo pendiente. Mantené el registro y los archivos de imagen en la rama de arte. Probá con `npm run build`, `npm test` y `git diff --check` en la rama de código y en una copia con el arte. Conservá la versión pública.

## El recorrido

| Punto | Coordenadas de juego | Qué se ve |
| --- | --- | --- |
| Inicio | (48, 88) | La danta se apoya junto al sendero. Conserva las poses, los accesorios y el dibujo del atlas. |
| Soda y visitante | (20, 15) y (17, 34) | Fachada de madera con techo verde. La persona de paso mantiene la cámara en reposo. |
| Huerta y vecina | (46, 14), (48, 21) y (55, 31) | Hortalizas y una vecina que lleva su canasta. La danta puede completar el recorrido sin entrar a los cultivos. |
| Casa | (78, 18) | La ventana con el perro y el gato se dibuja sobre la fachada izquierda. Si falta la casa, tampoco se dibuja la ventana. |
| 1 · jardín | (68, 54) | La dalia imperial conserva las claves de objetivo `jardin` y de ficha `dalia`. |
| 2 · cerco | (23, 72) | El arbusto comparte el dibujo de La carretera. Se conservan `cerco` y `frutos`. Los frutos quedan en la planta. |
| 3 · roble | (86, 93) | El tronco marca la salida al bosque. La zona táctil de `roble` sigue el apoyo de la ilustración. |

Todas las coordenadas se expresan en el sistema local del capítulo. El sendero es peatonal. En horizontal se dejan libres ambos lados para la palanca. La casa, la soda, la dalia y el roble limitan su tamaño en pantallas cortas. La escena toma la silueta de las montañas de La carretera con una luz más cálida. El terreno, los huertos y la franja de vegetación se dibujan al entrar o al recomponer el paisaje.

## Las piezas nuevas

| Clave | Dimensiones | Uso |
| --- | --- | --- |
| `cieloPoblado` | 1024 × 576 | Nubes de atardecer. El motor añade el disco solar. |
| `arboledaPoblado` | 1152 × 187 | Ladera y huertas del fondo, apoyadas por la fila 184. |
| `sodaPoblado` | 365 × 250 | Soda de montaña. |
| `huertaPoblado` | 236 × 126 | Dos hileras de hortalizas. |
| `cercaPoblado` | 236 × 125 | Tramos cortos junto a los jardines. |
| `vecinaPoblado` | 160 × 266 | Vecina con canasta de verduras. |
| `mascotasPoblado` | 240 × 159 | Perro y gato dentro de la casa. |
| `daliaPoblado` | 207 × 248 | Flores lilas del primer hallazgo. |
| `corazonBellota` | 112 × 112 | Beso de la danta. Ancla central. |
| `insigniaAmigoDantas` | 256 × 256 | Insignia bordada para el cierre y el álbum. |

El paisaje comparte `lejaniaCarretera`, `cerrosCarretera`, `pastoParque`, `senderoTierra`, `casaPoblado`, `visitanteCamara`, `robleAdulto` y `frutosCarretera`. La libreta reutiliza `iconoFoto`, `comidaVisitante` y `mochilaCarretera`. Los cinco dibujos de la libreta y el premio se piden cuando se necesitan con `recursos.pedir` y se liberan con `recursos.soltar`. La entrada al poblado solicita las otras 16 piezas. Todas las piezas nuevas quedan fuera de la carga anticipada.

## Propuesta para la libreta del PR #5

**Una comunidad amiga de las dantas** se abre después del roble. Gorro acompaña tres decisiones. El comportamiento de cada persona determina la respuesta de la danta. Al cambiar de conducta, cambia también el desenlace del encuentro.

1. **La casa.** El perro y el gato observan desde la ventana. La comida de ambos queda dentro. La vecina deja que la danta pase tranquila por fuera.
2. **La soda.** Una persona intenta atraerla con pan. La danta mueve una oreja, vuelve la mirada al bosque y sigue. La persona guarda la merienda en la mochila.
3. **La foto.** La visita puede observar desde lejos y dejar libre la salida junto al roble. La danta se despide con un guiño. Un solo corazón de bellota sale de la trompa y se desvanece antes de alcanzar a la persona.

Con movimiento reducido, presentá un gesto fijo y una frase para cada desenlace. Conservá el estado al girar y al reanudar. La insignia **Amigo de las dantas** corresponde al cierre de Aventura. La práctica en Vida libre mantiene un avance independiente. La lógica de la libreta, la despedida, el álbum y los enlaces entre sectores corresponden a la integración del PR #5.

Las decisiones se inspiran en [Convivamos con los animales silvestres, actividad sobre mascotas](https://costaricasilvestre.go.cr/wp-content/uploads/2025/10/vecinos-silvestres-2025_compressed.pdf#page=23), la [ficha sobre alimentación de fauna silvestre](https://costaricasilvestre.go.cr/wp-content/uploads/2022/01/15_Ficha_alimentacion_silvestre.pdf) y la [campaña Stop Animal Selfies](https://costaricasilvestre.go.cr/campanas/stopanimalselfies/) de Costa Rica Silvestre. El beso es un recurso narrativo del juego.

## Verificación de la composición

| Medida | Resultado | Límite |
| --- | --- | --- |
| Diez WebP nuevos | 206 722 bytes | Incluidos en el capítulo |
| Once WebP compartidos | 274 488 bytes | Incluidos en el capítulo |
| Total de las 21 piezas | 481 210 bytes · 469,93 KB | 500 KB |
| Memoria RGBA estimada | 11 071 396 bytes · 10,56 MiB | 32 MiB |
| Carga inicial estimada de la copia combinada | 833,67 KB | 900 KB |
| Juego sin fotos en la copia combinada | 3,02 MiB | 4,5 MiB |

El cálculo utiliza 1024 bytes por KB, texto comprimido y una sola copia de cada imagen. La estimación RGBA corresponde a las 21 imágenes decodificadas. La memoria del dispositivo también incluye el lienzo, el atlas común, el programa y el navegador.

En la base indicada pasaron 97 pruebas de la rama de arte, 132 del código con el parche y 163 de la combinación local. La comprobación de los tres hallazgos incluye 320 × 568, 390 × 844 y 768 × 1024 en ambas orientaciones, con palanca a izquierda y derecha y control por toque. Se revisó la composición en Canvas con los WebP y con los respaldos. La comprobación en navegador y en Android físico sigue pendiente.
