# Huellas de Danta · Vida libre y El despertar

La paleta elegida para los siete capítulos y Vida libre es [C · Explorador naturalista](#paleta-explorador-naturalista). La [muestra original de El despertar](muestras/c-naturalista.webp) sirve de referencia para las nuevas ilustraciones.

[El concierto del amanecer y El fotógrafo de la naturaleza · Capítulos 1 y 2](concierto-y-fotografia.md) incluye los dos cantos de campo con créditos, la ilustración del jilguero, la insignia de la cámara y el visor para crear las tres postales.

[La turbera · Capítulo 4](la-turbera.md) reúne las trece piezas del humedal. [Detectives del barro](detectives-del-barro.md) agrega cuatro animales, sus huellas y la insignia **Detective de fauna**. El conjunto ocupa 487,54 de los 500 KB del capítulo.

[El páramo · Capítulo 5](el-paramo.md) reúne el paisaje del amanecer, las tres plantas y la insignia **Vigilante del páramo**. Incluye una muestra y un parche de composición para la rama de código. Con la torre y el rótulo ocupa 383,92 de los 500 KB del capítulo.

[La carretera · Capítulo 6](la-carretera.md) enlaza el refugio del roble, la chusquea y el arbusto con frutos. La escena y las dos piezas de **¡Ahora conducís vos!** ocupan 424,74 de 500 KB, incluidas las cuatro ilustraciones compartidas.

[El poblado · Capítulo 7](el-poblado.md) cierra el recorrido con la dalia imperial, el arbusto con frutos y el roble. Incluye el corazón de bellota y la insignia **Amigo de las dantas**. Las 21 piezas suman 469,93 de 500 KB.

## Los siete escenarios forman una sola matriz de paisaje

[Recorrido continuo de Vida libre](recorrido/README.md) reúne la [lámina con siete vistas](muestras/recorrido-continuo.webp), el plano, la composición del terreno y las pruebas de ida y vuelta. La propuesta amplía el parque por el este con las coordenadas del PR de integración. El boceto histórico de la v9 que sigue sirve como referencia de lugares y usos.

En **Vida libre**, la danta puede salir del puesto, bajar por el sendero, bordear las charcas y regresar por el robledal. Puede darse vuelta a medio camino y volver a encontrar el mismo árbol. El terreno continúa bajo sus patas mientras la cámara la acompaña. Los números del plano corresponden al relato de **Aventura**. El jugador elige el recorrido en Vida libre.

[![En el parque hay visitantes en el puesto y sobre los senderos. La turbera queda libre de visitas. En el páramo las personas permanecen en las bahías de la Interamericana. Una torre sobresale entre los arbustos. En el poblado se encuentran habitantes y turistas.](vida-libre.webp)](vida-libre.webp)

El plano se dibujó con el terreno del propio juego a partir del [mundo de la v9](../../build/mods/10_world.js), su [dibujo del paisaje](../../build/mods/20_landscape.js) y los [elementos originales](../../src/original.html). Las coordenadas siguientes son internas del juego y carecen de escala geográfica. Los rótulos señalan referencias para el diseño, sin fijar límites de movimiento.

| Referencia | Continuidad visual y orientación |
| --- | --- |
| Puesto | En el claro junto a la cabaña (445, 648) las guardaparques reciben a quienes llegan al parque. Se reconoce la conexión del camino de lastre a Providencia con la Interamericana. |
| Senderos | La red de senderos queda al lado del puesto, hacia el robledal. Las personas observan desde el camino, dejan espacio y mantienen libre la salida de la danta. Si alguien intenta darle comida, lo hace desde el sendero. |
| Robledal | Fuera de los senderos no hay visitantes. Un roble cubierto de musgo y el quetzal posado junto al aguacatillo ayudan a reconocer el lugar desde ambos sentidos. |
| Turbera | No hay visitantes ni rutas públicas junto a las cinco charcas alrededor de (930, 985). El suelo se oscurece y aparecen musgos, barro y reflejos. Dejar espacio para las huellas de animales. |
| Páramo | La danta recorre la vegetación abierta. La visita al interior está prohibida. Las personas solo permanecen en las bahías junto a la Interamericana. Los rótulos señalan el límite para la gente. La torre de telecomunicaciones en (2046, 452) reemplaza al mirador como referencia lejana. Se suprime el ramal que antes llevaba hasta allí. |
| Interamericana | Hay tránsito frecuente y movimiento de personas en las orillas. Al atravesar el páramo, las personas a pie se limitan a las bahías. Mantener las curvas y el campo visual de la danta. En la Ruta 2 no se agrega ningún paso de fauna. |
| Poblado | En un entorno transitado conviven quienes viven allí y turistas que van de paso. Hay habitantes junto a sus casas y cultivos, y visitantes cerca del restaurante de (95, 313). La actitud hacia la danta depende de lo que hace cada persona. |

### Por dónde camina cada personaje

Las reglas del rediseño se aplican en Aventura y en Vida libre. La posición de la danta es independiente de las zonas de visita. Si entra al robledal, una persona que la estaba observando desde el sendero se queda en el camino. Si el encuadre muestra al mismo tiempo la turbera y el puesto, puede verse gente junto al puesto. El criterio son las coordenadas de los pies de cada persona.

- **Dentro del parque**, las visitas solo aparecen en el entorno del puesto o sobre la red de senderos. El desplazamiento, la espera, el intento de alimentación y el retroceso deben respetar esa misma zona. No generar personas al azar al cambiar de ambiente.
- **En el páramo**, el interior y la torre quedan libres de visitantes. Desde la bahía se puede observar el paisaje, detectar humo y dar aviso. No proponer caminatas a la torre, rutas para acercarse al fuego ni premios por ingresar. La señal representa la restricción para las personas y deja pasar a la danta.
- **En la carretera**, mantener separadas la trayectoria de los carros y la ubicación de las personas a pie. Dar prioridad a la regla de las bahías en el tramo del páramo.
- **En el poblado**, distinguir a los personajes por su actividad. Una familia puede cuidar su cultivo y una persona de paso puede tomar fotos desde lejos. Tanto habitantes como turistas pueden darle espacio a la danta o incomodarla. Al retirarse, ella responde al trato recibido con un corazón de bellota o con indiferencia.
- **En los microjuegos**, las guardaparques pueden presentar la actividad desde la libreta. Así, por ejemplo, la presentación de Detectives del barro deja la turbera libre de visitantes.

[La distribución del boceto](vida-libre.json) contiene las posiciones de las personas, sus roles, los trazados, las bahías y la torre. Las dos bahías dibujadas, la ubicación del poblado, el número de personajes y los edificios son decisiones de composición para esta muestra. No representan un inventario ni una ubicación de campo. Las coordenadas se refieren al terreno de la v9. Al integrarlas deben adaptarse al sistema de coordenadas de cada sector de Explora.

### Desde la bahía

<img src="desde-la-bahia.webp" width="480" alt="Una persona adulta y un peque se quedan en la bahía. Observan a la danta desde lejos, con binoculares y una cámara, mientras ella pasa entre la chusquea.">

En la bahía oeste, una familia observa a la danta. «¡Mirá! Desde aquí la vemos muy bien». El niño puede seguir caminando entre la chusquea sin detenerse para activar el encuentro. Las dos personas se quedan en la bahía. La escena da un ejemplo de cómo observar sin acercarse, llamar al animal ni ofrecerle comida.

En la muestra, la frase aparece cuando la danta pasa por el páramo con la familia a la vista. Al seguir caminando se recupera el texto del lugar. La escena es silenciosa, sin destello, desplazamiento de los visitantes ni premio por acercarse. Con «Reducir el movimiento» se mantiene la misma lectura. Se reutilizan las figuras `tour_bino` y `tour_cam` del juego y la pose original de la danta.

En **Mapa → Ver familia** se puede consultar la lámina sin cambiar la posición de la partida. El punto `dantaEnLaLamina` del archivo de referencia solo encuadra esta ilustración. El jugador elige su recorrido. La lámina queda fuera de la descarga de Explora.

### Piezas para integrar

| Torre de telecomunicaciones | Límite de la bahía | Casa del poblado |
| --- | --- | --- |
| <img src="../../explora/arte/comun/torre-telecomunicaciones.webp" alt="Torre de celosía con antenas y dos platos" height="166"> | <img src="../../explora/arte/comun/acceso-restringido.webp" alt="Señal de prohibición de ingreso peatonal" height="88"> | <img src="../../explora/arte/comun/casa-poblado.webp" alt="Casa de techo rojo con jardineras" height="95"> |
| `torreTelecomunicaciones` · 300 × 600 | `accesoRestringido` · 126 × 192 | `casaPoblado` · 360 × 246 |

Las tres piezas son WebP transparentes, sin texto ni sombra pintada. El ancla es el centro de la base. Están registradas en [escenas.js](../../explora/escenas.js) con `capitulos: []`, fuera de la precarga hasta que se integren en sus respectivos sectores. Son estáticas, se leen con «Reducir el movimiento» y no tienen sonido. Las figuras y vehículos en la lámina indican ubicaciones de ejemplo. La casa de techo azul es una variante de composición para el boceto.

### Cómo compartir el paisaje entre los modos

1. Aventura concentra la atención en un sector y en su microjuego. En ambos modos se deben reconocer los mismos caminos, árboles, edificios y orillas. Una relación que el niño aprendió en un capítulo puede servirle para orientarse al regresar.
2. En Vida libre, dibujar cada objeto una sola vez en coordenadas del mundo y proyectarlo según la cámara. Dar continuidad al suelo y a la vegetación en las zonas de contacto. La v9 ya calcula la mezcla de ambientes con `biomeWeights`. Mantener una sola luz y un solo reloj para toda la caminata.
3. El minimapa y el plano completo sirven para consultar la posición. Al cerrarlos, la danta permanece donde estaba. El nombre del lugar puede cambiar sin una pausa, un menú o un reinicio. El progreso de Aventura debe conservarse al salir de Vida libre.
4. Preparar y guardar en caché los tramos estáticos que entren en el encuadre y anticipar los vecinos. Compartir las texturas, las piezas de vegetación y las poses originales. Ordenar la danta y los objetos por la base de cada figura. Mantener la sombra en el lugar donde tocan las patas. Con «Reducir el movimiento», conservar el control directo y prescindir de gestos, balanceos y efectos de cámara.

**Estado de integración.** En la base de desarrollo `b227146`, [mapaLibre](../../explora/paneles.js) presenta los lugares en un selector. Al llamar a [iniciar](../../explora/juego.js) se reinicia el tiempo de Vida libre. El desarrollo posterior [18812d4](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/18812d41fbafe0fa818326d5ccae80e6d40a84cf) ya incorpora una cámara y visitantes para el sector del puesto. Queda pendiente la continuidad entre sectores y la adaptación del capítulo provisional de la cumbre, incluido el objetivo y el texto educativo del antiguo mirador. La transición entre dos ambientes durante una caminata debe conservar la posición, la dirección, la hora y los hallazgos.

**Prueba de aceptación propuesta.** Salir del puesto, tomar el sendero y bordear la turbera. Abrir el mapa y cerrarlo, volver al robledal por el mismo sendero y girar el teléfono. Comprobar que la charca conserva su orilla, que el camino sigue unido y que los objetos cercanos al cambio de ambiente aparecen una sola vez. Repetir en sentido inverso, con la palanca en el otro lado y con «Reducir el movimiento». Al retomar Aventura, comprobar la partida guardada.

## Suelo y caminos

[![La danta deja huellas en el camino de tierra bajo el aguacatillo. En el claro se distingue el lastre que llega a la Interamericana. Abajo se ven los cuatro materiales.](muestras/suelo-y-caminos.webp)](muestras/suelo-y-caminos.webp)

En la paleta **C · Explorador naturalista**, la tierra clara ayuda a seguir el recorrido de la danta desde el puesto hasta el robledal. El mismo material llena el paseo del claro y los senderos. Los fragmentos de hojas secas quedan en el pasto. El lastre tiene piedritas grises y beige para distinguirlo del sendero. La Interamericana conserva las líneas claras de borde y la línea amarilla discontinua. Los vehículos y las huellas los dibuja el juego. La Ruta 2 sigue sin pasos de fauna.

| WebP | Clave en [escenas.js](../../explora/escenas.js) | Píxeles | Repetición | Bytes | Tope en KB |
| --- | --- | ---: | --- | ---: | ---: |
| [Pasto de montaña](../../explora/arte/parque/pasto-parque.webp) | `pastoParque` | 512 × 512 | Ambos ejes | 31 236 | 50 |
| [Tierra apisonada](../../explora/arte/parque/sendero-tierra.webp) | `senderoTierra` | 256 × 256 | Ambos ejes | 4 238 | 20 |
| [Lastre de Providencia](../../explora/arte/parque/lastre-providencia.webp) | `lastreProvidencia` | 256 × 256 | Ambos ejes | 11 264 | 25 |
| [Interamericana](../../explora/arte/parque/interamericana-tramo.webp) | `interamericanaTramo` | 1024 × 128 | Horizontal | 9 120 | 35 |

### Presupuesto del parque

El límite acordado es **800 KB** de arte propio del parque. Como en las pruebas, 1 KB equivale a 1024 bytes. Los cuatro materiales suman **55 858 bytes** y ocupan 2 MiB decodificados en RGBA. Las láminas de esta guía quedan fuera del juego.

| Piezas acumuladas | Bytes | KB usados | KB disponibles |
| --- | ---: | ---: | ---: |
| Tres robles y aguacatillo | 232 944 | 227,48 | 572,52 |
| Árboles y cuatro texturas | 288 802 | 282,03 | 517,97 |
| Con las tres visitas, la cámara y el pan | 422 594 | 412,69 | 387,31 |
| Con el jardín y la lupa bajo demanda | 482 304 | 471,00 | 329,00 |
| Con el estacionamiento y las seis vistas de vehículos | 552 734 | 539,78 | 260,22 |
| Con el cielo y la cordillera lejana | 653 274 | 637,96 | 162,04 |
| Con los cerros y la arboleda | 738 686 | 721,37 | 78,63 |
| Con el sotobosque | 771 356 | 753,28 | 46,72 |
| **Con las orillas de los senderos** | **787 148** | **768,70** | **31,30** |

El total incluye cada archivo una sola vez. El jardín y la lupa suman 59 710 bytes. Las 31 imágenes del parque ocupan **25,76 de 32 MiB** en RGBA. El robledal usa **225 874 bytes, 220,58 de 500 KB**. Las insignias pertenecen a la interfaz común y se piden al mostrarlas.

Los [cuatro fondos del parque](#cerros-y-dosel-de-robles) ocupan 181,59 de 185 KB. Se conserva la resolución original de los tres robles y del aguacatillo. El puesto de guardaparques pertenece al arte común.

### Integración con Vida libre y Los senderos

La lámina original combina esta rama con el [PR de código n.º 5 en `8007b04`](https://github.com/psforestal-rgb/BTMM_DantaGame1/tree/8007b048d1e05044e9f51b1b46db5de7d2aed53b). El [parche de suelo](suelo-parque.patch) queda como referencia histórica. El PR n.º 5 [ya integró las texturas y apartó la dalia del estacionamiento en `0d3be23`](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/0d3be23c058e176baf134fa1809f0749f953e25d). Aplicar otra vez ese parche duplicaría el trabajo.

1. En `escenas.parque.piezas`, pedir las cuatro claves una sola vez para ambos modos. Quedan fuera de la portada. Si falta una imagen, conservar su representación provisional.
2. En la capa `suelo` (z 60), aplicar `patron(g,'pastoParque')` al 60 % entre el degradado y la penumbra. Usar el origen del mundo y la misma superficie que el degradado. Así se conserva la transición de luz hacia los robles. La textura de pasto cubre 256 píxeles CSS por lado y las de tierra y lastre cubren 128. Los bordes siguen a cargo del motor.
3. Rellenar el asfalto de una sola vez con `repeat-x`, ajustando los dos ejes al alto de la vía. Dibujar tiras contiguas por separado dejaba ver una línea del pasto al coincidir los extremos entre píxeles. La posición de los carriles y el límite de movimiento de la danta se mantienen.
4. Componer el terreno en las teselas estáticas y reutilizarlo en el mapa de pausa. El suelo carece de animación y sonido. Agrega cero poses y conserva el apoyo de la danta, la marcha y el ajuste de movimiento reducido.

Se revisaron los bordes de los WebP tras decodificarlos y se simularon desplazamientos, giro de pantalla y consulta del mapa en Canvas con 320 × 568, 360 × 800 y 390 × 844 píxeles CSS y sus orientaciones horizontales. Al girar se mantuvieron la posición y el sentido de marcha, sin volver a solicitar las cuatro texturas. Queda por comprobar la fluidez en Android físico.

## A la orilla del sendero

Al dejar el claro aparecen hojas sueltas, ramitas y piedras con musgo. Hacia el robledal hay más bellotas y raíces superficiales. Los colores de la hojarasca son más apagados que los de los objetos de la misión. Los dibujos quedan en el pasto y el centro de la tierra clara permite seguir las huellas de la danta.

<a href="muestras/orillas-del-sendero.webp"><img src="muestras/orillas-del-sendero.webp" width="432" alt="Hojas, dos bellotas, raíces y piedras junto al sendero. Abajo, la danta y una visitante caminan junto al robledal."></a>

Arriba se amplían y reagrupan las ilustraciones para apreciar sus formas. Abajo se muestra un recorte de Vida libre, simulado con el motor y el arte a escala de teléfono. La pregunta de la lámina queda fuera del juego.

La [hoja de orillas](../../explora/arte/parque/orillas-senderos.webp) mide **256 × 120 píxeles** y pesa **15 792 bytes, 15,42 de 20 KB**. La clave `orillasSenderos` registra cuatro columnas por tres filas. Cada celda de 64 × 40 tiene un margen transparente y ancla central. La hoja es estática, ocupa 120 KiB decodificada y se pide una sola vez al entrar al parque. La prueba del registro verifica su tamaño, transparencia, distribución en celdas, carga compartida y presupuesto.

| Fila | Primera celda | Segunda | Tercera | Cuarta |
| --- | --- | --- | --- | --- |
| 1 | Hojas dorada y cobriza | Hoja curva | Tres hojas | Hoja verde |
| 2 | Bellota con hoja | Dos bellotas | Piedras con musgo | Piedra con hoja |
| 3 | Raíz bifurcada | Raíces entrelazadas | Piedras con hierba | Ramita con hojas |

### Integración de las orillas

El [parche de orillas](orillas-senderos.patch) se probó en una copia temporal del [PR de código n.º 5 en e52c344](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/e52c34441721ca93c960c9bc1479d53fdcc7241b). Esa revisión ya incluye el sotobosque. Este PR de arte aporta el archivo, el registro y las pruebas de arte. El parche queda disponible para activar la pieza desde la rama de código.

1. Usar la clave en `escenas.parque.piezas` con `anticipar:false`. Si falta el archivo, se dibujan las rutas de siempre. La textura de tierra y la hojarasca tienen respaldos independientes.
2. Los tres trazados de `trazados.senderos` tienen 46 ubicaciones en total. Cada motivo conserva el tramo, la fracción recorrida y el lado al girar la pantalla. Al cambiar las dimensiones, el motor recalcula la inclinación y la distancia al eje. Las teselas comparten ese cálculo y omiten los motivos que quedan fuera.
3. Dibujar en la capa estática `senderos`, z 82, antes de los dos trazos de 19 y 15 unidades S. Así quedan libres las curvas y los cruces. El paseo del puesto, el estacionamiento, el lastre y la Interamericana se mantienen como estaban. Los motivos carecen de interacción, sonido y movimiento. Se añaden cero poses a la caché de la danta.

En Canvas se compararon ocho encuadres de Los senderos y Vida libre con y sin los dibujos. Coincidieron los 302 274 píxeles comprobados en el centro de los caminos. Se revisaron las dos orientaciones, el regreso al mismo sitio, el mapa, la noche, el movimiento reducido y los fallos de carga. En 96 cuadros con la cámara quieta se reutilizaron las teselas. En la copia de código con el parche pasaron 102 pruebas y en la copia combinada con arte pasaron 123. Queda por comprobar la fluidez en un Android físico.

## El borde del bosque

Los helechos, las piedras con musgo y los arbustos bajos interrumpen la línea recta entre la hierba y los robles. Entre los grupos quedan claros para que se distingan los troncos. Las sombras de las plantas ya están pintadas en el mismo archivo.

<a href="muestras/borde-del-bosque.webp"><img src="muestras/borde-del-bosque.webp" width="432" alt="Detalle ampliado del sotobosque al amanecer y vista de la danta junto al puesto en Vida libre."></a>

Arriba se amplían los elementos del paisaje. Abajo se ve el lienzo de Vida libre sin controles táctiles, en una simulación con el motor y los WebP del juego. Ambas vistas son muestras externas al juego.

El [sotobosque](../../explora/arte/parque/sotobosque-parque.webp) pesa **32 670 bytes, 31,90 KB**. La clave `sotobosqueParque` registra 1536 × 108 píxeles y el ancla `[0,60/108]`. Ocupa 0,63 MiB en RGBA y se cuenta como parte del suelo. Los cuatro fondos panorámicos mantienen su presupuesto independiente.

### Activación en Los senderos y Vida libre

El [commit e52c344 del PR n.º 5](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/e52c34441721ca93c960c9bc1479d53fdcc7241b) ya integró el sotobosque. Su parche se conserva como referencia histórica.

Esta rama aporta el WebP, la entrada de arte y sus pruebas. El [parche de integración](sotobosque-parque.patch) se probó en una copia del [PR de código n.º 5 en ecac6d4](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/ecac6d480ccb8f9c51f9d70e2967e8a286f6cba7). El parche incluye una prueba del motor y queda fuera de los scripts del juego.

1. Pedir la pieza al entrar en el parque. Respetar `anticipar:false` en el anticipo de escena para evitar su descarga durante El despertar. Si la imagen falta, queda el terreno anterior.
2. Componer la franja en las teselas de `suelo` (z 60, profundidad 1) después del pasto y antes de la penumbra. Situar el origen horizontal en `rect.x` y la fila 60 al inicio del pasto. Con `k = rect.w / 1536`, el extremo superior queda en `y - 60 * k`. Un solo patrón `repeat-x` conserva la ubicación al girar y abrir el mapa. Se omiten las teselas ajenas a la franja.
3. La pieza queda fija al terreno, también con movimiento reducido. Añade cero poses, sonidos e interacciones. Se mantienen libres la carretera y los senderos. La marcha y el apoyo de la danta se conservan.

En Canvas se probaron cuatro tamaños en ambas orientaciones, la vuelta al mismo lugar, la noche, el mapa y la ausencia del WebP. En los ocho encuadres hubo al menos 13,24 píxeles CSS entre la franja y la carretera. Durante 48 cuadros con la cámara quieta se reutilizaron las teselas. Pasaron 120 pruebas con las dos ramas juntas y 121 al aplicar también el parche. Queda por comprobar el desplazamiento en un Android físico.

## Cerros y dosel de robles

[![Vista panorámica de las cumbres azules, las laderas verdes, la neblina de los valles y las copas de los robles al amanecer.](muestras/panorama-del-parque.webp)](muestras/panorama-del-parque.webp)

Los cerros verdes dejan una abertura entre laderas para ver la neblina al pie de la cordillera. En el dosel, las ramas torcidas y las copas desiguales ayudan a reconocer los robles del recorrido. Cuando la danta camina, las copas se desplazan el doble que los cerros. El cielo y el sol quedan fijos.

<a href="muestras/cerros-y-robles.webp"><img src="muestras/cerros-y-robles.webp" width="432" alt="Arriba, los cuatro planos ampliados. Abajo, el cielo, los cerros y el dosel a escala de juego junto al puesto de guardaparques."></a>

El panorama y la vista superior amplían las piezas para apreciar los detalles. La vista inferior muestra el lienzo de Vida libre en una simulación de Canvas con los WebP reales y sin controles táctiles. Las dos muestras quedan fuera del juego. Los senderos y Vida libre componen el paisaje a partir de los mismos cuatro archivos.

| Plano | Clave | Píxeles | Bytes | KB | RGBA |
| --- | --- | ---: | ---: | ---: | ---: |
| [Cielo](../../explora/arte/parque/cielo-parque.webp) | `cieloParque` | 1024 × 768 | 34 396 | 33,59 | 3 MiB |
| [Cordillera](../../explora/arte/parque/lejania-parque.webp) | `lejaniaParque` | 2048 × 512 | 66 144 | 64,59 | 4 MiB |
| [Cerros intermedios](../../explora/arte/parque/cerros-parque.webp) | `cerrosParque` | 2048 × 384 | 50 098 | 48,92 | 3 MiB |
| [Dosel de robles](../../explora/arte/parque/arboleda-parque.webp) | `arboledaParque` | 2048 × 256 | 35 314 | 34,49 | 2 MiB |
| **Cuatro planos** | | | **185 952** | **181,59** | **12 MiB** |

### Ajuste del horizonte

El [registro de arte](../../explora/escenas.js) aporta las claves, las filas de referencia y el foco. El [PR de integración en `41b21aa`](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/41b21aaa71b128e45e0b7825f123ea3a58a00923) ya los lee en `escenas.parque`. Los fondos se solicitan por capa, con `anticipar: false`. La portada y El despertar quedan libres de estas descargas. Cada fondo conserva su dibujo provisional si la carga falla.

| Capa | Orden | Profundidad | Fila de referencia | Alto | Mínimo en S | Desplazamiento vertical |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cielo | 0 | 0 | Foco `[0.5, 1]` | Cubrir | — | — |
| Lejanía | 30 | 0,3 | 226 | 0,25 | 90 | 0 |
| Cerros | 40 | 0,3 | **164** | 0,12 | 66 | 0 |
| Arboleda | 50 | 0,6 | **240** | 0,04 | 56 | 0,056 |

- **Cerros.** Se compararon las filas 256, 190, 144 y 116. Con 256, los cerros cubrían las cumbres azules en parte del recorrido horizontal. La fila 164, entre las dos opciones centrales, permite distinguir la cordillera sin perder la ladera intermedia detrás de las copas. El motor alinea esa fila con el horizonte del 24,5 %. Desde la fila 184 hasta la base, todos los píxeles son opacos. La última fila conserva un solo color, `#195F59`, para que `extender: true` alcance el terreno sin rayas.
- **Arboleda.** La última fila con dibujo es la 239. La fila 240 sitúa el pie de los árboles detrás del terreno. Los extremos transparentes forman un claro entre grupos al repetir la banda. Se conservan el sol, las nubes y la bruma del motor, así como la cámara, la marcha y los límites de la danta. Las dos bandas son estáticas y silenciosas.

### Verificación con los cuatro archivos

Pasaron 85 pruebas en la rama de arte, 89 con desarrollo en `18812d4` y 119 al reunir temporalmente el arte y el PR 5 en `41b21aa`. La combinación funciona directamente. El motor alinea los extremos de las bandas con píxeles enteros. El parche de la entrega anterior queda como referencia histórica. El validador calcula **791,12 de 900 KB** de carga inicial.

En Canvas se examinaron las uniones de las dos franjas nuevas con 33 alturas y cinco densidades por franja. El alfa mínimo de las zonas opacas muestreadas en los cerros y su extensión fue 255 de 255. Las dos columnas del claro de la arboleda conservaron alfa cero. Se probaron 320 × 568, 390 × 844, 393 × 873 y 936 × 1363 en ambas orientaciones, el mapa de pausa, la noche, el movimiento reducido y fallos de carga por separado y en conjunto.

Cada fondo se solicitó una sola vez por recorrido, incluido el giro de pantalla. En 56 posiciones comprobadas se reutilizaron las teselas al repintar con cámara fija. Los máximos observados fueron 11,60 MiB visibles y 21,92 MiB en total con la reserva. Son mediciones del contador de teselas de la simulación. Queda por medir la fluidez y la memoria del dispositivo en Android físico.

## Cielo y cordillera de Talamanca

Esta sección registra el primer ensayo con dos planos, anterior a los [cuatro fondos terminados](#cerros-y-dosel-de-robles). Los pesos y las pruebas de ese ensayo se mantienen para comparar ambas etapas.

<a href="muestras/cielo-y-cordillera.webp"><img src="muestras/cielo-y-cordillera.webp" width="432" alt="Al amanecer, la luz ámbar alcanza las cumbres y deja neblina en los valles. Abajo se ve la danta junto al puesto y el mismo horizonte en Vida libre."></a>

En la vista ampliada se distinguen las pinceladas durazno sobre el azul del cielo y las crestas iluminadas entre valles de neblina. El sol y el halo se dibujan aparte. La silueta es una interpretación del paisaje de Talamanca. La vista inferior muestra el lienzo de Vida libre sin controles táctiles en una copia de prueba. Los cerros intermedios y la arboleda aún usan los dibujos provisionales.

| Plano | Clave | Píxeles | Bytes | KB | RGBA |
| --- | --- | ---: | ---: | ---: | ---: |
| [Cielo opaco](../../explora/arte/parque/cielo-parque.webp) | `cieloParque` | 1024 × 768 | 34 396 | 33,59 | 3 MiB |
| [Cordillera con transparencia](../../explora/arte/parque/lejania-parque.webp) | `lejaniaParque` | 2048 × 512 | 66 144 | 64,59 | 4 MiB |
| **Dos planos** | | | **100 540** | **98,18** | **7 MiB** |

### Encuadre en Los senderos y Vida libre

Esta rama incluye los dos WebP y su [registro](../../explora/escenas.js), versión 1 con `capitulos: []`. El código del PR 5 debe asignar cada `src` por separado en `escenas.parque` cuando exista la clave correspondiente. Conservar `provisional` y trabajar sobre copias de las capas compartidas. El cielo y la cordillera se solicitan por capa y quedan fuera de `piezas`, de la portada y de El despertar.

| Capa | Orden | Profundidad | Parámetros de la muestra |
| --- | ---: | ---: | --- |
| `cielo` | 0 | 0 | Cubrir el lienzo con `foco: [0.5, 1]` del registro. |
| `lejania` | 30 | 0,3 | `tipo: 'banda'`, `alto: 0.25`, `altoMinS: 90`, `dy: 0`, `repetir: true`. Pasar `recursosArte.lejaniaParque.lineaHorizonte` a la capa. |

La fila **226** se alinea al 24,5 % de la altura de referencia. Deja espacio para ver el sol entre cumbres. Mantener el astro en z 10, las nubes en z 20 y la bruma en z 55. Hacia el interior del parque el terreno oculta gradualmente el horizonte. Conservar la cámara y los límites de movimiento de la danta. Ninguno de los dos planos añade sonido, poses o movimiento autónomo.

### Unión de la banda y comprobaciones

Al dibujar dos copias contiguas con `drawImage` se filtraba el cielo donde los extremos caían entre píxeles. En una prueba de Canvas con la banda real a escala 0,255 y 33 desplazamientos fraccionarios, el alfa mínimo de la zona opaca en la unión fue 192 de 255. Con un relleno `repeat-x` en una sola pasada fue 255 de 255. El [parche para el PR 5](bandas-repetidas.patch) conserva el recorte de las hojas de animación, comprueba el horizonte y aísla las referencias reales en la prueba que sustituye el registro por archivos ficticios. El validador del juego sigue comprobando los archivos reales.

La propuesta se verificó contra [el código de integración en `be9b9b8`](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/be9b9b8cd01db932a56efe8acbebe217e337f42c). La conexión de las dos capas se ensayó en una copia local. La revisión `41b21aa` ya resuelve las uniones y la prueba de presupuesto. No volver a aplicar el parche.

| Entorno de prueba | Pruebas aprobadas |
| --- | ---: |
| Rama de arte | 84 |
| Con desarrollo en `18812d4` | 88 |
| Con el PR 5 en `be9b9b8`, antes de conectar los fondos | 114 |
| Solo código del PR 5 con el parche propuesto | 97 |
| Copia combinada con el parche y ambos planos activos | 115 |

En la última copia, el validador calcula **790,09 de 900 KB** de carga inicial. Se simularon vistas de 320 × 568, 390 × 844, 393 × 873 y 768 × 1024 en ambas orientaciones. Al repintar con cámara fija se reutilizaron las teselas y al girar no se repitieron las solicitudes de los WebP. Se comprobó que el plano de pausa conservaba la posición y la cámara. También se dibujaron escenas de noche, con movimiento reducido y con uno o ambos fondos ausentes. Quedan pendientes el control táctil, la fluidez y las uniones en Android físico.

## El puesto de guardaparques

El techo de zinc verde y el rótulo claro sirven para reconocer el puesto al volver por el sendero. La fachada de madera deja libre la parte izquierda para la guardaparque. A la derecha, las gradas conducen a la puerta junto al farol y la bromelia. En la ventana se reflejan los cerros. El rótulo dice únicamente «Guardaparques».

<a href="muestras/puesto-guardaparques.webp"><img src="muestras/puesto-guardaparques.webp" width="432" alt="Arriba, el puesto al amanecer con la guardaparque de lentes, una danta y un colibrí. Abajo, el mismo edificio en el recorrido de Vida libre junto al estacionamiento."></a>

La parte superior es un estudio de ambientación para El despertar. El fondo pintado se usa solo en esta lámina. La parte inferior muestra el lienzo de Vida libre en una copia de prueba del juego con el estacionamiento conectado, sin la interfaz táctil.

### Uso del puesto en el juego

- [El WebP transparente](../../explora/arte/comun/puesto-guardaparques.webp) mide 640 × 480 píxeles. Usa la clave existente `cabin`, versión 1 y ancla `[0.5, 0.95]`. Los apoyos de la galería caen en la fila 456 y el último escalón sobresale un poco hacia adelante. En el recorrido, el juego lo dibuja a 112 unidades S de alto.
- El registro omite `capitulos` para compartir una sola imagen entre El despertar, el parque, el mapa de pausa y las fichas. El puesto se activa al reunir las ramas. No requiere un parche adicional ni añadir `cabin` a `parque.piezas`. Mientras llega la imagen o si falla la carga, el atlas conserva la cabaña anterior.
- La figura se mantiene separada. La sección 14 del contrato del PR 5 en `be9b9b8` menciona a la guardaparque de visera. El motor dibuja a la de lentes (`gp_2_rubia`) en `patrulla.cabana`. Se conservó esa elección. El farol y la antena son estáticos. El puesto no incorpora sonidos ni poses de la danta.

### Peso y comprobaciones

El archivo pesa **45 622 bytes, 44,55 de 45 KB**, y ocupa 1 228 800 bytes en RGBA. Cuenta en el arte común y en la carga inicial. Las siguientes cifras corresponden a la entrega del puesto, cuando el estacionamiento ya estaba incluido y faltaban los fondos. El [presupuesto del parque](#presupuesto-del-parque) recoge el total actual.

| Copia de prueba | Carga inicial calculada | Pruebas aprobadas |
| --- | ---: | ---: |
| Rama de arte | 758,06 KB | 83 |
| Con la base de desarrollo `18812d4` | 765,32 KB | 87 |
| Con el PR 5 en `a7587d3` | 789,52 KB | 111 |
| Con el PR 5 en `be9b9b8`, con el estacionamiento integrado | 789,75 KB | 113 |

En la última copia, el arte común ocupa 16,69 de 24 MiB decodificados. Quedan 110,25 KB de los 900 KB de carga inicial según el validador del repositorio.

Se simuló el recorrido en Canvas con los WebP del juego a 390 × 844 y 320 × 568 píxeles CSS en ambas orientaciones. En el recorrido se comprobó que la figura deja libres las letras al acomodarse los lentes. Se revisó la ficha y se abrió el plano antes y después del giro. La misma imagen se mantuvo en memoria al cambiar de escena. Con «Reducir el movimiento», el puesto y la guardaparque quedaron quietos. Falta comprobar la lectura del rótulo con niños y la fluidez en Android físico.

## Estacionamiento y camino a Providencia

Al acercarse un carro se ven los ojos y la sonrisa. Al alejarse se ven las luces rojas, el vidrio trasero y el limpiaparabrisas. Cada par conserva el color y la silueta del vehículo. La parrilla del techo distingue al azul. El jugador puede reconocer el sentido de marcha sin leer y sin depender solo del color.

<a href="muestras/estacionamiento-y-vehiculos.webp"><img src="muestras/estacionamiento-y-vehiculos.webp" width="432" alt="La danta espera junto al estacionamiento de lastre. Un carro amarillo baja por el camino a Providencia. Debajo se comparan los frentes y las partes traseras de los tres carros."></a>

La lámina combina una vista del motor en Canvas con una guía para comparar las seis ilustraciones. Las flechas y los textos de la guía forman parte de la lámina.

| Pieza | Clave | Dimensiones en píxeles | Ancla | Bytes | Máximo en KB |
| --- | --- | ---: | --- | ---: | ---: |
| [Estacionamiento de lastre](../../explora/arte/parque/estacionamiento-parque.webp) | `estacionamientoParque` | 768 × 384 | Centro | 25 146 | 30 |
| [Amarillo de frente](../../explora/arte/parque/vehiculo-frente-1.webp) | `vehiculoFrente1` | 256 × 224 | Entre llantas | 7 756 | 9 |
| [Amarillo de espaldas](../../explora/arte/parque/vehiculo-espalda-1.webp) | `vehiculoEspalda1` | 256 × 224 | Entre llantas | 7 848 | 9 |
| [Coral de frente](../../explora/arte/parque/vehiculo-frente-2.webp) | `vehiculoFrente2` | 256 × 224 | Entre llantas | 6 974 | 9 |
| [Coral de espaldas](../../explora/arte/parque/vehiculo-espalda-2.webp) | `vehiculoEspalda2` | 256 × 224 | Entre llantas | 7 458 | 9 |
| [Azul de frente](../../explora/arte/parque/vehiculo-frente-3.webp) | `vehiculoFrente3` | 256 × 224 | Entre llantas | 7 652 | 9 |
| [Azul de espaldas](../../explora/arte/parque/vehiculo-espalda-3.webp) | `vehiculoEspalda3` | 256 × 224 | Entre llantas | 7 596 | 9 |

Las siete piezas transparentes suman **70 430 bytes, 68,78 de 84 KB**, y ocupan 2,44 MiB decodificadas en RGBA. El registro las deja fuera de la portada. El [PR 5 en `be9b9b8`](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/be9b9b8cd01db932a56efe8acbebe217e337f42c) ya activa las siete claves en `escenas.parque.piezas` para ambos modos y añade dos pruebas. El [parche del estacionamiento](estacionamiento-y-vehiculos.patch) se conserva como referencia histórica.

- **En el puesto.** El lastre tiene cinco espacios vacíos. El motor superpone tres vehículos del atlas y deja dos espacios libres. Al girar el teléfono cambia la proporción del rectángulo del mundo. Por eso se centra el dibujo de 168 × 84 unidades S en ese rectángulo y se colocan los vehículos respecto del dibujo. Los centros entre llantas quedan al 30 % y al 70 % del ancho en la fila del 44 % y al 50 % en la del 84 %. La altura de cada vehículo es el 29 % del alto del estacionamiento. El acceso de la derecha reutiliza el lastre del camino. Todo queda en las teselas estáticas que utiliza también el mapa de pausa.
- **En el camino.** El motor elige el frente cuando el carro baja hacia la cámara y la espalda cuando sube hacia la Interamericana. Dibuja su propia sombra. Se conservan los intervalos de 25 a 40 segundos, la velocidad y las reglas de circulación. La Ruta 2 sigue igual. Se mantienen los dibujos provisionales si falta el estacionamiento o una vista de un carro.
- **En pantalla chica.** Se simuló la escena en Canvas con las imágenes reales en Vida libre a 390 × 844 y en Los senderos a 320 × 568, además de las dos orientaciones horizontales. Al girar y abrir el mapa se conservaron los recursos. Al repetir la misma vista se reutilizaron las teselas. Falta verificar en un Android físico la fluidez y comprobar con niños si reconocen el sentido de marcha a primera vista.

Para reproducir la integración, combinar esta rama de arte con el PR 5 en `be9b9b8` en una copia temporal y ejecutar `npm test`. Los tres parches de esta guía ya se incorporaron al código. Los resultados de la combinación con el puesto figuran en [Peso y comprobaciones](#peso-y-comprobaciones).

## Guardián de los robles y visitantes

<a href="muestras/guardian-y-visitantes.webp"><img src="muestras/guardian-y-visitantes.webp" width="432" alt="La lupa muestra la hoja enrollada en el roble veterano. Una bellota bordada distingue la insignia. En el sendero hay una persona con cámara, otra que ofrece pan y otra que saluda."></a>

La parte superior usa la pregunta y la lupa del capítulo 3. La parte inferior reúne las poses a mayor tamaño para compararlas. En la partida, los visitantes caminan por los senderos o por el paseo del puesto. Quien fotografía se queda a distancia. La mano de quien ofrece comida está vacía en la ilustración y el motor añade el pan durante el intento. La tercera persona levanta la mano mientras camina y también lleva cámara. Las tres figuras mantienen las botas sobre la misma línea de apoyo.

| Recurso | Clave | Píxeles | Bytes | Máximo |
| --- | --- | --- | ---: | ---: |
| [Guardián de los robles](../../explora/arte/insignias/guardian-de-los-robles.webp) | `insigniaGuardianRobles` | 256 × 256 | 25 064 | 35 KB |
| [Cámara](../../explora/arte/parque/visitante-camara.webp) | `visitanteCamara` | 768 × 576 | 43 296 | 45 KB |
| [Merienda](../../explora/arte/parque/visitante-comida.webp) | `visitanteComida` | 768 × 576 | 42 984 | 45 KB |
| [Saludo](../../explora/arte/parque/visitante-saluda.webp) | `visitanteSaluda` | 768 × 576 | 42 382 | 45 KB |
| [Ícono de foto](../../explora/arte/parque/icono-foto.webp) | `iconoFoto` | 64 × 64 | 2 918 | 3 KB |
| [Pan](../../explora/arte/parque/comida-visitante.webp) | `comidaVisitante` | 96 × 64 | 2 212 | 3 KB |

Las tres hojas suman 125,65 KB y los dos objetos, 5,01 KB. Cada hoja tiene ocho celdas de 192 × 288 píxeles en dos filas, con ancla en los pies `[0.5, 1]`. El motor refleja cada figura según su dirección y dibuja la sombra. Las celdas 0 a 3 forman el ciclo de caminar y retroceder a 8 cuadros por segundo. La 4 es el reposo, la 5 la foto y la 6 la mano extendida. La 7 queda de reserva con un saludo. La insignia y los objetos usan ancla central.

La insignia lleva una bellota, hojas y montañas con el borde cosido de la colección. Se muestra a 64 píxeles CSS al ganar y a 44 en el álbum. El motor conserva la bellota provisional mientras se solicita el archivo, si falta o si falla la descarga. Una vez copiada la insignia al lienzo estático, se libera el recurso. El código de premios y las marcas de Vida libre se conservan.

### Cómo probar la integración

La rama de arte registra las visitas y la insignia con `capitulos: []`. El [PR 5 en `a7587d3`](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/a7587d39d9645b8e83c79678b727a19ff4d274b1) ya activa los recursos de visitas y solicita el premio al abrirlo. El [parche de visitas e insignia](visitas-e-insignia.patch) se conserva como referencia histórica. Para revisar solo las visitas y la insignia basta con reunir ambas ramas en una copia temporal y ejecutar `npm test`.

Los visitantes comparten sus hojas entre las instancias del parque. No se añaden dependencias, descargas en la portada, destellos, sonidos ni poses de la danta.

En una simulación de Canvas con los WebP reales se revisaron las 24 celdas, el premio, el álbum, el movimiento reducido y el giro entre 390 × 844 y 844 × 390. La pregunta se dibujó a seis anchos entre 280 y 740 píxeles CSS. A 320, el helecho mide 27,7 píxeles de alto y se puede seleccionar el árbol completo. Falta comprobar la lectura con niños, los controles táctiles, el audio y la fluidez en Android físico.

## Robles de Talamanca

Los tres diseños aprobados comparten el contorno oscuro de la danta. El joven tiene el tronco delgado, el adulto se abre en una horqueta alta y el veterano extiende una rama baja hacia un lado. La forma de la copa permite distinguirlos aun con los colores atenuados por la neblina. Los nombres describen las siluetas del juego. La [ficha de roble](../../explora/senderos.js) toma como referencia *Quercus costaricensis*. Las ilustraciones son interpretaciones para el juego y carecen de valor diagnóstico para estimar la edad de un árbol o identificar la especie en el campo.

<a href="robles.webp"><img src="robles.webp" width="480" alt="El veterano junto al aguacatillo y el quetzal. Debajo se comparan los tres robles antes y después del ajuste, con el helecho en la misma horqueta."></a>

**Estilo de la versión 2.** La copa se organiza en grupos de hojas pequeñas con nervaduras y reflejos amarillo verdosos. Las sombras toman el verde azulado del aguacatillo. La corteza tiene vetas curvas en tonos cobrizos, musgo en los lomos de las ramas y manchas de líquenes claros. Se conservan las tres formas de la copa, las dimensiones de los WebP, los apoyos y las coordenadas del jardín. La versión cambia solo en las tres entradas de los robles. El conjunto pesa 29 048 bytes menos que en la primera entrega.

La escena superior es una composición de referencia con la danta y el quetzal del juego. Las dos franjas inferiores muestran la pregunta del capítulo dibujada en Canvas al mismo tamaño, con el arte anterior y el nuevo.

**Una pista para El bosque escondido.** La guardaparque muestra el detalle ampliado y pregunta «¿En cuál de los robles se esconde este helecho?». Al acertar, puede decir «¡Lo encontraste! Este helecho crece sobre la rama del roble». Si hace falta una pista, invita a mirar donde se juntan las ramas. Se puede aceptar un toque en todo el árbol para que el niño no tenga que acertar en una hoja diminuta. El PR 5 reconoce el toque en todo el árbol.

| Pieza y archivo | Clave | Alto sugerido | Píxeles | Ancla del tronco | Bytes |
| --- | --- | ---: | ---: | --- | ---: |
| [Joven](../../explora/arte/comun/roble-joven.webp) | `robleJoven` | 112 S | 198 × 336 | `[0.48, 1]` | 20 718 |
| [Adulto](../../explora/arte/comun/roble-adulto.webp) | `robleAdulto` | 153 S | 325 × 459 | `[0.47, 1]` | 42 096 |
| [Veterano](../../explora/arte/comun/roble-veterano.webp) | `robleVeterano` | 180 S | 670 × 540 | `[0.42, 1]` | 103 350 |

**Ubicación en Vida libre.** El joven puede marcar el paso del claro al bosque. El adulto da continuidad al robledal y el veterano puede servir de referencia al regresar. Conservar la posición y la orientación de cada árbol en ambos sentidos del recorrido. En el veterano, dejar espacio hacia el lado de la rama baja. Al reflejarlo, mantener el eje de giro en la raíz. Reservar al aguacatillo la rama de apoyo para el quetzal.

**Integración en Explora.** Las tres piezas del [registro](../../explora/escenas.js) son WebP transparentes, estáticas y sin textos ni sombras incorporadas. En conjunto ocupan 166 164 bytes y unos 2,20 MiB al decodificarse en RGBA. No requieren sonido ni poses nuevas. Se conservan `oak1` y `oak2` para las escenas existentes. La lámina de arriba es solo una referencia de arte.

Las entradas tienen `capitulos: []`. En la combinación con el PR 5, la escena solicita los árboles por su campo `piezas` y el motor resuelve la sombra y la ordenación por la base. La primera lámina ilustraba la pista con un recorte del árbol. Para la pregunta actual se dibuja `helechoEpifito` sobre la horqueta y se muestra la misma planta en la lupa.

**Revisión visual.** En una copia con el PR 5 se revisaron los robles junto al aguacatillo y la danta en Canvas a 390 × 844 y 844 × 390. El giro reutilizó las imágenes en caché. Se comprobaron los pies de cada tronco con y sin reflejo y el apoyo de las cuatro epífitas en el veterano. Las zonas de selección de los tres árboles conservaron al menos 44 × 44 píxeles CSS a seis anchos de pantalla. Queda por probar la lectura, el tacto y la fluidez en un Android físico.

## El jardín del roble

<a href="muestras/jardin-del-roble.webp"><img src="muestras/jardin-del-roble.webp" width="300" alt="La danta junto al roble veterano. Arriba crece una bromelia frondosa, a la izquierda hay musgo, en la horqueta un helecho y sobre la rama derecha una cepa de orquídeas mosca."></a> <a href="muestras/orquidea-mosca.webp"><img src="muestras/orquidea-mosca.webp" width="300" alt="La cepa tiene cuatro flores pequeñas. Una lupa amplía el centro de la flor superior."></a>

En el capítulo 3, cuando el niño reconoce el roble veterano, la guardaparque le dice «Tocá una planta para verla de cerca». En la muestra se puede tocar la planta en el árbol o elegir su dibujo en el cuaderno. Cada ficha destaca un rasgo visible. Al recorrer las cuatro aparece «¡Las cuatro son epífitas! Crecen sobre el roble». El niño observa sin arrancar nada. En Vida libre se puede abrir la misma vista al volver a ese árbol.

| Dibujo | Clave | Píxeles | Punto de apoyo en la planta | Posición y alto en el roble | Bytes |
| --- | --- | --- | --- | --- | ---: |
| [Helecho](../../explora/arte/comun/helecho-epifito.webp) | `helechoEpifito` | 137 × 120 | `[0.50, 0.57]` | `[276, 308, 119]` | 11 732 |
| [Bromelia](../../explora/arte/comun/bromelia-tanque.webp) | `bromeliaTanque` | 143 × 120 | `[0.50, 0.75]` | `[283, 167, 107]` | 12 188 |
| [Orquídea mosca](../../explora/arte/comun/orquidea-epifita.webp) | `orquideaEpifita` | 178 × 102 | `[0.50, 0.885]` | `[431, 340, 63]` | 12 230 |
| [Musgo](../../explora/arte/comun/musgo-rama.webp) | `musgoRama` | 178 × 120 | `[0.50, 0.62]` | `[127, 290, 70]` | 12 186 |

La bromelia tiene varias capas de hojas alrededor del agua. La cepa de orquídeas se extiende sobre la rama derecha y luce cuatro flores pequeñas a distintas alturas. El musgo cubre casi el mismo ancho de corteza, con una altura un 29 % menor y brotes individuales mucho más finos. Las cuatro plantas están en la versión 2. El verde frío de las frondas y la espiral clara distinguen el helecho de los penachos de los otros dos robles. El cambio suma 356 bytes. Se mantienen el tamaño y el ancla. Las plantas pintadas en el veterano quedan debajo de las piezas del jardín. Las vistas del jardín y de Guardián de los robles usan el veterano y el helecho de la versión 2.

**Integración para Claude Duet**

1. Conservar el roble original durante la caminata. En la vista ampliada, solicitar las cuatro claves de [`robleVeterano.epifitas`](../../explora/escenas.js) con [`recursos.cargar`](../../explora/recursos.js). Las entradas tienen `capitulos: []` y quedan fuera de la precarga. Mantener el dibujo base mientras cargan y si falla alguna imagen.
2. Cada terna indica `[x, y, alto]` en píxeles desde la esquina superior izquierda del roble de 670 × 540. Transformar el roble y las plantas en conjunto, con el mismo reflejo y la misma escala. En las coordenadas del dibujo, trasladar el contexto a `(x, y)` y usar `recursos.dibujar` con ese alto. La función ya descuenta el ancla de la planta. Las partes colgantes quedan por debajo del apoyo. Usar una sola sombra en la raíz del roble.
3. Componer el detalle una vez al cargar o cambiar el tamaño. Las piezas ocupan 48 336 bytes y suman 292 464 bytes en RGBA. Son estáticas y silenciosas, tienen la misma vista con movimiento reducido y agregan cero poses de la danta. La lámina y sus ampliaciones son material de referencia y quedan fuera de los recursos del juego.
4. En la caminata, permitir seleccionar el árbol entero. En el detalle, mantener las zonas de toque de al menos 44 × 44 píxeles CSS y ofrecer las cuatro opciones con nombre en HTML. Conservar la selección y las marcas al girar la pantalla. Al cerrar la vista, volver a la misma posición del paisaje. La propuesta se puede usar como ampliación de *El bosque escondido*.
5. En la ficha de la orquídea se selecciona la cepa completa. Mantener las flores pequeñas en la rama. La lupa apunta al centro de la flor superior, a un 35,6 % del ancho y un 10,8 % del alto de la ilustración. Al abrir esa ficha, solicitar [`detalleOrquideaMosca`](../../explora/arte/interfaz/detalle-orquidea-mosca.webp), un recorte de la misma flor de 168 × 168 píxeles y 11 374 bytes, con ancla central. Dibujarlo dentro de un círculo de 84 píxeles CSS de diámetro. Si falta, conservar la vista completa de la cepa.

**Pistas de la guardaparque y fundamento botánico**

- **Helecho.** «¿Ves la hoja enrollada? Es una hoja nueva. Al crecer, se desenrolla». [Universidad de Connecticut, desarrollo de las frondas](https://homegarden.cahnr.uconn.edu/factsheets/growing-indoor-ferns/).
- **Bromelia.** «¿Ves el agua en el centro? Las hojas de esta bromelia guardan agua de lluvia». La ilustración representa una bromelia que acumula agua entre sus hojas. [Universidad Estatal de Carolina del Norte, bromelias de tanque](https://plants.ces.ncsu.edu/plants/guzmania/common-name/bromeliad/).
- **Orquídea mosca.** «¡Cuatro flores en una cepa! El centro de cada una parece una mosquita». La ficha ampliada lleva el nombre *Telipogon costaricensis*. El [Jardín Botánico Lankester de la UCR](https://www.epidendra.com/taxones/Telipogon/Telipogon%20costaricensis/index.html) indica el nombre común, los pelos de la columna y su hábitat en robledales y bosques húmedos entre 2700 y 3200 m. La ilustración toma como referencias el [parecido con una mosca descrito por el Museo UCR](https://museo.ucr.ac.cr/orquideas2.html) y la [fotografía de campo de R. B. Foster, Field Museum](https://plantidtools.fieldmuseum.org/es/nlp/catalogue/3680430). Las cuatro flores son las que se cuentan en el dibujo. Su número puede variar en el bosque.
- **Musgo.** «¿Ves las tres cápsulas? Guardan esporas. De ellas pueden nacer más musgos». [Jardines Botánicos Nacionales de Australia, cápsulas y esporas](https://www.anbg.gov.au/bryophyte/what-is-moss.html).

La composición toma como referencia los grupos de plantas descritos por M. Kappelle en [*Structure and Composition of Costa Rican Montane Oak Forests*, capítulo 10 (2006)](https://link.springer.com/book/10.1007/3-540-28909-7). Se ampliaron algunos rasgos para facilitar la observación. El helecho, la bromelia y el musgo representan grupos de plantas. La orquídea se inspira en una especie de altura y su presencia en la escena es ilustrativa.

**Alcance de la revisión.** En una lámina independiente de Canvas, con entradas simuladas, se comprobaron las cuatro fichas en 20 tamaños de pantalla, el cambio de orientación y las áreas de toque. Falta probar la integración con la cámara y los controles reales, la lectura en un navegador móvil y el rendimiento en Android.

## El aguacatillo y el quetzal

<a href="muestras/aguacatillo-quetzal.webp"><img src="muestras/aguacatillo-quetzal.webp" width="320" alt="En el claro del robledal la danta encuentra al quetzal posado junto a dos frutos verdes. La guardaparque invita a observar desde el cuaderno."></a>

En el capítulo 3, la guardaparque pregunta «¿Ves los dos frutos junto al quetzal?». Al descubrirlos, el niño aprende que el árbol alimenta al ave y que esta puede llevar la semilla a otro lugar. El acercamiento de la muestra sirve para ver los frutos. Con **Reducir el movimiento**, se puede dar la misma pista con la imagen fija. El retrato pertenece al diálogo. El claro está libre de visitantes.

**Para integrar en los dos modos**

1. Usar el [aguacatillo transparente](../../explora/arte/comun/aguacatillo.webp) del [registro](../../explora/escenas.js). El [fondo del robledal](fondos/robledal.webp) y la [composición](muestras/aguacatillo-quetzal.webp) son referencias para la paleta C y el encuadre. Mantener el paisaje por capas en el juego.
2. Conservar el punto de interacción del quetzal. En el WebP de 480 × 480, la raíz está en `ancla: [0.29, 1]` como fracción del tamaño y el centro entre los pies en `apoyoQuetzal: [338, 298]` en píxeles de origen. A partir de la raíz, sumar `(338 / 480 - 0.29) * alto` en X y `(298 / 480 - 1) * alto` en Y. Invertir el desplazamiento horizontal al reflejar el conjunto. Para colocar el árbol debajo del ave, restar esos mismos desplazamientos al punto de agarre.
3. En la muestra, el árbol mide `160 * S` y la altura que recibe el dibujo del ave equivale a `38 * 1.94 * S`. Así queda aire entre la cresta y las hojas. Esta proporción es una referencia visual. La posición, la zona de toque y el tamaño del quetzal en el juego siguen intactos.
4. Ordenar el conjunto por la raíz, con una sola sombra al pie del tronco. Dibujar primero las plumas largas del [quetzal original](../../explora/quetzal.js), después el árbol y al final el cuerpo con las patas y la cabeza. Usar una sola transformación para el conjunto y conservar su orientación al recorrer Vida libre de regreso. Si falta el árbol, usar `quetzal.posar` con su rama habitual. Si está disponible, omitir esa rama provisional. Con movimiento reducido, usar la pose de reposo.
5. La pieza ocupa 66 780 bytes y 900 KiB decodificada en RGBA. Es estática, silenciosa y agrega cero poses a la caché de la danta. Queda con `capitulos: []` hasta que la capa del robledal declare el recurso. En Vida libre, conservarlo solo mientras haga falta en el sector.

**Comprobaciones.** En una muestra independiente de Canvas se verificó el contacto de los dos pies con la rama durante ocho instantes del gesto, con y sin reflejo, a 360 × 800, 800 × 360, 390 × 844 y 844 × 390. Se compararon dos instantes con movimiento reducido y se obtuvo la misma imagen. Queda comprobar en el juego la zona táctil, las oclusiones durante la marcha, los cambios de sector y la fluidez en Android.

**Referencias naturales.** El [diagnóstico del Parque Nacional Los Quetzales del SINAC](https://www.sinac.go.cr/ES/planmanejo/Plan%20Manejo%20ACC/PN%20Los%20Quetzales%20%282018%29/Diagn%C3%B3stico%20PN%20Los%20Quetzales%20%282018%29.pdf#page=141) describe la alimentación del quetzal y la dispersión de semillas de las lauráceas. [Wenny y Levey (1998)](https://pmc.ncbi.nlm.nih.gov/articles/PMC27627/) estudiaron la dispersión de *Ocotea endresiana* en Monteverde. Los frutos verdes sobre una cúpula rojiza se inspiran en la [colecta de Erick Bello 2212, Manual de Plantas de Costa Rica](https://www.mobot.org/manual.plantas/019996/S020526.html). En la historia se usa el nombre común «aguacatillo», sin atribuir una especie precisa a este claro.

## El despertar

Los tres estudios muestran el Cerro de la Muerte al amanecer. Se eligió la paleta de **C · Explorador naturalista**. La guardaparque de visera espera junto al puesto. La danta encuentra al colibrí junto a las flores rojas. La primera acción del niño es descubrir cómo seguirlo.

| A · Cuento ilustrado | B · Naturaleza animada | C · Explorador naturalista |
| --- | --- | --- |
| [![Acuarela del claro y los personajes](muestras/a-cuento.webp)](muestras/a-cuento.webp) | [![Claro con siluetas definidas y luz dorada](muestras/b-animada.webp)](muestras/b-animada.webp) | [![Bosque de montaña con musgos y helechos](muestras/c-naturalista.webp)](muestras/c-naturalista.webp) |
| [Ver la acuarela](fondos/a-cuento.webp) | [Ver el fondo de B](fondos/b-animada.webp) | [Ver la ilustración naturalista](fondos/c-naturalista.webp) |
| Luz suave, niebla violeta y textura de papel. Da un inicio tranquilo a la historia. | El contorno oscuro conecta con la danta. El verde azulado separa el colibrí de los cerros. | Las ramas, las epífitas y la neblina tienen más detalle. Conviene comprobar a tamaño pequeño cuánto compiten con el ave. |

Los personajes están ampliados para comparar el trazo y el contraste. En el juego se mantienen las dimensiones y las posiciones del motor.

## Paleta Explorador naturalista

Usar los cinco tonos de la propuesta C como base para los escenarios y las nuevas piezas de vegetación. Al pasar de un ambiente a otro en Vida libre, mantener la continuidad de los verdes y variar gradualmente la luz y la neblina. En cada encuentro, el niño debe poder ubicar primero a la danta, luego la pista y finalmente los detalles del bosque.

| Color de referencia | Uso en el paisaje |
| --- | --- |
| Verde profundo `#143E32` | Contornos de la vegetación y sombras bajo las copas. |
| Verde azulado `#347B7A` | Laderas boscosas y vegetación de segundo plano. |
| Azul neblina `#8DBDCF` | Bruma entre los cerros y distancia entre planos. |
| Verde musgo `#B4C750` | Luz sobre el follaje, los musgos y los helechos. |
| Ámbar `#EAA449` | Acentos cálidos y reflejos del amanecer. |

En el robledal, conservar las tres siluetas aprobadas y tomar esta paleta como referencia para el aguacatillo y el entorno que comparten los árboles. Aplicar el color por plano para que la danta, las guardaparques y la fauna conserven sus tonos originales.

- **El claro.** Iluminar el suelo bajo las patas y mantener las texturas suaves. Reservar las hojas más oscuras para los bordes. Evitar manchas fuertes que parezcan obstáculos o huellas.
- **La pista.** El colibrí se reconoce por la silueta del pico y el contraste con la neblina. Dejar aire alrededor de la flor para que su rojo destaque entre los verdes.
- **La profundidad.** Dibujar el follaje cercano con sombras de dos o tres tonos. En los cerros lejanos se pierden primero las líneas y después la saturación. El cielo sigue visible sobre el puesto.
- **Los personajes.** Se reutilizan las regiones originales de `bosque.webp` y `equipo.webp`. La danta conserva su dibujo, proporciones, gestos y marcha. La guardaparque usa la figura `gp_1_visera`. No hay versiones nuevas de estos personajes en el registro.
- **La interfaz.** Usar Fredoka 500 y 600. Una tarea breve por vez, por ejemplo «Seguí al colibrí». El borde punteado del cartel repite las puntadas de la insignia. Mantener las etiquetas en HTML, los iconos SVG, la palanca reversible y las superficies táctiles de al menos 44 píxeles CSS.

### Paletas de los estudios originales

| Estilo | Tinta | Segundo plano | Follaje o niebla | Luz | Acento |
| --- | --- | --- | --- | --- | --- |
| A | `#425E53` | `#8EB9A9` | `#AFBAD7` | `#FDE3A0` | `#F8BFAC` |
| B | `#174C43` | `#297B72` | `#9FBE3A` | `#FFCF64` | `#F87868` |
| **C · Elegida** | `#143E32` | `#347B7A` | `#8DBDCF` | `#B4C750` | `#EAA449` |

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
| Objetos | El puesto ya se dibuja como una pieza independiente. Las plantas también se preparan por separado, sin sombras incorporadas. Las posiciones jugables corresponden a la lógica del capítulo. Mantener las sombras y la ordenación por profundidad del motor. |
| 200 a 220 | Dejar la neblina y las motas como efectos opcionales. Mantener los helechos del primer plano lejos de los objetivos. Preparar una pose fija al reducir el movimiento. |

Antes de integrar la escena hay que revisar los encuadres vertical, horizontal y de tableta, los controles a ambos lados, las zonas de toque, el peso y la fluidez en Android. Los bocetos no miden el rendimiento final del juego. Esta entrega no cambia la lógica, las partidas, la publicación ni los archivos de los personajes.
