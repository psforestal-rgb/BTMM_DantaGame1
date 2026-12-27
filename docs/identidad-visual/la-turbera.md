# La turbera · Capítulo 4

**Actualización.** El [PR de código en 6bdace0](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/6bdace019061d47121164b76a1d56955fa4d5d2a) ya incorpora el paisaje. El parche de composición de esta página queda como referencia histórica. Para la entrega actual usá [Detectives del barro](detectives-del-barro.md), con las nueve piezas que completan la actividad, el ajuste de la charca y el presupuesto de las 22 imágenes.

[![Ilustración del humedal y simulación de la danta entre dos aguas. La laguna oscura queda junto al musgo. El claro de barro se distingue de la charca de baño.](muestras/la-turbera.webp)](muestras/la-turbera.webp)

La escena se abre entre el bosque nublado y el páramo. Las laderas azuladas y el dosel bajo dejan ver los reflejos de la tarde. El musgo forma cojines pequeños, la puya lleva las flores azules por encima de la roseta y el barro tiene un centro limpio para superponer los rastros de **Detectives del barro**. La paleta es [Explorador naturalista](README.md#paleta-explorador-naturalista).

Arriba se ve la ilustración de referencia. Abajo se ve el lienzo del juego en una simulación local de 740 × 492, con la danta original y el parche de composición. El título, la pregunta y el marco pertenecen a la lámina. La descarga del capítulo excluye esta muestra.

## Qué conecta cada pieza

El PR de arte agrega los WebP, el registro en [escenas.js](../../explora/escenas.js) y las [pruebas del arte](../../tools/arte.test.mjs). El [parche de composición](arte-turbera.patch) está en la documentación para que el equipo de código pueda reproducir el diseño. El registro por sí solo deja la escena provisional en su sitio.

| Referencia | Posición de juego | Tratamiento |
| --- | --- | --- |
| Inicio | (47, 81) | Dejar libre la silueta de la danta, los pies y su sombra. |
| Laguna | (17, 10) | Reflejo oscuro y musgo. Es parte del paisaje. |
| Primer objetivo | (24, 22) | El cojín de musgo conserva el identificador `cojin` y la ficha `musgo`. Su alto es de 46 S con la nueva ilustración. |
| Segundo objetivo | (77, 16) | La puya de 131 S destaca delante del dosel. La puya del páramo conserva su dibujo. |
| Tercer objetivo | (79, 84) | La charca clara conserva el identificador `poza` y la clave lógica `agua`. Solo aquí se activa el baño. |
| Barro | Centro izquierdo, bajo el helecho | Ajustar el encuadre al girar. Las huellas educativas deben ir en otra capa. Separarlas del rastro temporal de la danta. |

Las posiciones son porcentajes de la zona de juego y S es la escala que calcula el motor al cambiar la pantalla. La vegetación de la orilla y los elementos del primer plano reutilizan las cinco plantas. En el humedal no hay visitantes, senderos ni pasarelas. En Vida libre se conservan los mismos puntos de referencia. La conexión continua con los demás sectores y la actividad de las huellas corresponden al desarrollo de la partida.

## Registro y presupuesto de la primera entrega

Las 13 piezas están en [explora/arte/cap4-turbera](../../explora/arte/cap4-turbera/). Todas son estáticas, con `version:1`, `capitulos:[]` y `anticipar:false`. Al entrar en la escena el parche pide cinco imágenes por sus capas y ocho por la lista de piezas. Cada planta se dibuja desde la misma imagen aunque se repita. La capa de cielo y la textura del suelo son opacas. Las once piezas restantes tienen transparencia.

| Clave | Píxeles | Apoyo o encuadre | Bytes |
| --- | ---: | --- | ---: |
| [cieloTurbera](../../explora/arte/cap4-turbera/cielo-turbera.webp) | 896 × 448 | Foco [0.64, 0] | 24 756 |
| [lejaniaTurbera](../../explora/arte/cap4-turbera/lejania-turbera.webp) | 1408 × 192 | Horizonte en la fila 156 | 16 172 |
| [cerrosTurbera](../../explora/arte/cap4-turbera/cerros-turbera.webp) | 1408 × 288 | Horizonte en la fila 225 | 49 288 |
| [arboledaTurbera](../../explora/arte/cap4-turbera/arboleda-turbera.webp) | 1100 × 200 | Horizonte en la fila 161 | 67 904 |
| [sueloTurbera](../../explora/arte/cap4-turbera/suelo-turbera.webp) | 512 × 512 | Repetición en ambos ejes | 27 504 |
| [lagunaTurbera](../../explora/arte/cap4-turbera/laguna-turbera.webp) | 716 × 208 | Ancla [0.5, 0.56] | 53 016 |
| [charcaTurbera](../../explora/arte/cap4-turbera/charca-turbera.webp) | 404 × 178 | Ancla [0.55, 0.616] · Agua [223, 94, 135, 53] | 25 050 |
| [barroTurbera](../../explora/arte/cap4-turbera/barro-turbera.webp) | 480 × 190 | Ancla [0.5, 0.5] | 30 244 |
| [cojinTurbera](../../explora/arte/cap4-turbera/cojin-turbera.webp) | 280 × 148 | Ancla [0.5, 0.935] | 20 942 |
| [puyaTurbera](../../explora/arte/cap4-turbera/puya-turbera.webp) | 178 × 384 | Ancla [0.54, 0.935] | 26 024 |
| [helechoTurbera](../../explora/arte/cap4-turbera/helecho-turbera.webp) | 176 × 126 | Ancla [0.49, 0.905] | 12 922 |
| [chusqueaTurbera](../../explora/arte/cap4-turbera/chusquea-turbera.webp) | 180 × 156 | Ancla [0.5, 0.955] | 17 936 |
| [arbustoTurbera](../../explora/arte/cap4-turbera/arbusto-turbera.webp) | 176 × 120 | Ancla [0.5, 0.942] | 12 990 |

Las anclas y el foco están expresados como fracciones [x, y] desde la esquina superior izquierda. Las filas del horizonte se miden en píxeles del archivo original. Se usa la convención del repositorio de 1024 bytes por KB.

| Presupuesto | Medido | Límite |
| --- | ---: | ---: |
| Arte propio de La turbera | 384 748 bytes · 375,73 KB | 500 KB |
| Memoria RGBA de las 13 imágenes | 8 210 400 bytes · 7,83 MiB | 32 MiB |
| Arte del parque, por separado | 787 148 bytes · 768,70 KB | 800 KB |
| Carga inicial estimada con ambas ramas y el parche | 814 259 bytes · 795,17 KB | 900 KB |

La primera entrega dejó 127 252 bytes disponibles. Las huellas, los animales y la insignia «Detective de fauna» ocupan 114 498 bytes. Quedan **12 754 bytes**. Las ilustraciones que se pidan al abrir el microjuego también cuentan en ese límite. La memoria RGBA se refiere a las imágenes decodificadas. La memoria total del navegador incluye además los lienzos, la interfaz y otros recursos.

## Cómo se preparó la primera composición

El [parche](arte-turbera.patch) se preparó sobre [261aa35 del PR de código](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/261aa35728c8e4617eff459a8e9b0b7bf32216e3). Antes de aplicarlo, revisar los cambios posteriores en el capítulo y conservar los que ya estén implementados. Si la escena ya usa las piezas, comparar el resultado con la lámina y tomar solo los ajustes pendientes.

- En `explora/escenas.js` se eligen las capas de tarde y se conservan las salidas provisionales por pieza. El horizonte está a 0,245 del alto de pantalla. La lejanía, los cerros y la arboleda leen la línea de apoyo del registro. Las bandas se ensanchan con un límite en horizontal para reducir la repetición de las cumbres.
- En `explora/paisaje.js` se preparan el terreno, las aguas, el barro y el borde en los lienzos estáticos. La semilla fija conserva la distribución. Solo siguen como capas dinámicas la niebla y las motas, sujetas a «Reducir el movimiento». Las plantas de los objetivos participan en el orden de dibujo de los objetos.
- En `explora/juego.js` la detección del toque usa el centro visible de la charca. Su centro se proyecta 9 S encima del punto de llegada, para contener tanto los pies como el anillo que asciende al entrar. La forma irregular del borde ilustrado aproxima la elipse de interacción. Se reutilizan `nivelCharca()`, el sonido del agua y la sacudida de salida. Se añaden cero poses y cero sonidos.
- Las dos pruebas nuevas de `tools/explora.test.mjs` verifican la carga localizada, la separación de las zonas de agua, los toques y la sustitución de una sola planta. En `tools/arte.test.mjs` la prueba con imágenes ficticias separa las capas reales de ambas escenas antes de calcular los casos de exceso de peso. Los límites y las aserciones de presupuesto se mantienen.

Estos comandos solo sirven para reproducir la composición en la base histórica 261aa35. Evitá volver a aplicar este parche sobre 6bdace0 o sus sucesores.

```sh
git fetch origin arte/identidad-visual
parche=$(mktemp)
git show origin/arte/identidad-visual:docs/identidad-visual/arte-turbera.patch > "$parche"
git apply --check "$parche" && git apply "$parche"
git diff --check
npm test
```

La entrega de código debe conservar los cambios posteriores del PR #5, actualizar las versiones de los scripts modificados y regenerar la entrada según la convención del proyecto. Los WebP y las entradas de `recursosArte` permanecen en el PR #4.

## Controles de la primera entrega

- Pasaron 89 pruebas en arte, 93 al combinar con desarrollo y 125 al combinar con el PR #5 sin el parche. Con el parche pasaron 104 pruebas en la copia del PR #5 y 127 al combinar ambas ramas. Todas las combinaciones se hicieron fuera de las ramas remotas.
- Se decodificaron los 13 archivos. Se revisaron las dimensiones, la transparencia en el borde de los recortes, el apoyo de las cinco plantas y la concordancia del canal alfa en las uniones de las bandas. La compresión con pérdida admite ligeras diferencias de color.
- En la simulación local de Canvas se usaron 320 × 568, 390 × 844, 393 × 873, 936 × 1363, 370 × 730 y 360 × 680, también en sentido horizontal. Se simularon el cambio de orientación, la noche, el movimiento reducido, la falta simultánea de tres piezas y la ausencia de las trece. Se observó una solicitud por imagen y una sacudida por salida cuando el movimiento estaba permitido.
- Quedan por comprobar en navegador y en Android físico la fluidez, la legibilidad al sol, la superposición de los controles reales, los toques en los extremos de la charca y el audio. La prueba usa los guiones del juego y un documento simulado. La maqueta de la escena no incluye la interfaz del microjuego.

## Referencias del ambiente

El [estudio de Salsipuedes y Cerro Asunción publicado por la UNED](https://doi.org/10.22458/urj.v10i1.2030) orientó la transición desde el musgo de la zona anegada hacia puyas, helechos, chusqueas y arbustos. La [guía de plantas comunes de humedales del Área de Conservación La Amistad Pacífico, ficha de Puya dasylirioides](https://www.sinac.go.cr/ES/docu/Inventario%20Nacional%20Humedales/GU%C3%8DA%20de%20plantas%20comunes%20de%20humedales%20del%20Area%20de%20Conservacion%20La%20Amistad%20Pacifico.pdf#page=36) sirvió para la roseta, la inflorescencia erecta y los pétalos azules. La disposición de las dos aguas responde a los objetivos del juego. Las fuentes de las huellas están en [Detectives del barro](detectives-del-barro.md).
