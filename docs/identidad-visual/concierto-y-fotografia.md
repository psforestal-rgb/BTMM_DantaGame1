# Del canto a la foto · Capítulos 1 y 2

[![El concierto reúne a un jilguero y un quetzal al amanecer. El visor de la cámara enfoca un colibrí junto a una flor. Tres postales muestran al colibrí, al quetzal y a la danta en la poza.](muestras/concierto-y-fotografia.webp)](muestras/concierto-y-fotografia.webp)

La primera guardaparques propone escuchar al bosque. La segunda enseña a encuadrar sin acercarse al animal. En la libreta, la insignia de cada actividad va junto al recuerdo que la persona consiguió. En el mundo se mantienen los dibujos y los colores de la danta, las guardaparques, el colibrí y el quetzal.

El PR #4 aporta el dibujo del jilguero, la insignia de la cámara, dos cantos con créditos, el registro en [escenas.js](../../explora/escenas.js), [pruebas](../../tools/arte.test.mjs) y un [visor de referencia](visor-de-campo.js). La integración de la partida corresponde al PR #5. El visor es una referencia de composición para la libreta, sin controles de la partida y sin carga desde el juego publicado.

## El concierto del amanecer

En Aventura, al volver a la cabaña en El despertar, Visera levanta los binoculares. La práctica permite tocar las dos ilustraciones tantas veces como se quiera. La primera ronda propone reconocer un ave y la segunda propone la otra. La tercera pide repetir una secuencia corta, con las dos especies en orden variable. En Peques son dos llamadas y en Grandes son tres. El error invita a volver a escuchar o mirar. Se conserva lo conseguido.

| Ave | Dibujo | Pista visual y descripción equivalente |
| --- | --- | --- |
| Jilguero, *Myadestes melanops* | [Jilguero con ramita](../../explora/arte/cap1-despertar/jilguero.webp) · 288 × 262 px | Tres trazos breves que cambian de altura y uno más largo al final. |
| Quetzal, *Pharomachrus mocinno* | Usar el dibujo del juego y su rama en el PR #5. | Dos trazos descendentes con una pausa en medio. |

Los trazos sirven para distinguir estas dos grabaciones. Son una guía de juego. La descripción debe poder leerse sin depender del color. Al escuchar sin pistas se esconde el patrón hasta que la persona lo pida. En silencio se muestran el patrón y el orden. Con movimiento reducido quedan visibles sin animación.

El sonido comienza apagado. La persona lo activa y pide una llamada. Detener primero cualquier reproducción anterior, incluidos los intervalos de una secuencia. Al salir, pausar o cambiar de pestaña, cancelar la reproducción y soltar los recursos. Si falla el audio, ofrecer las mismas rondas con pistas visuales. No pedir micrófono. En el bosque conviene jugar en silencio.

La recompensa usa la [insignia Explorador del bosque](../../explora/arte/insignias/explorador-del-bosque.webp) existente. El colibrí de esa insignia forma parte del recorrido entre las dalias. Los cantos identificados son los de las dos aves de la tabla.

### Procedencia y condiciones de uso

| Grabación y origen | Autor y licencia elegida | Tratamiento de la copia |
| --- | --- | --- |
| [Costa Rica Chirripo Solitaire Myadestes melanops](https://commons.wikimedia.org/wiki/File:Costa_Rica_Chirripo_Solitaire_Myadestes_melanops.ogg) · Chirripó, Costa Rica · abril de 2007 | Claude Humbert · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Grabación completa](../../explora/sonidos/amanecer/jilguero.mp3), volumen reducido en 12 dB y conversión a MP3 mono a 22 050 Hz. La copia conserva CC BY-SA 3.0. |
| [Resplendent Quetzal song (Pharomachrus mocinno)](https://commons.wikimedia.org/wiki/File:Resplendent_Quetzal_song_(Pharomachrus_mocinno).ogg) · [XC872148](https://xeno-canto.org/872148) · Santiago Atitlán, Sololá, Guatemala · 9 de febrero de 2024 | Leander Khil · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Fragmento](../../explora/sonidos/amanecer/quetzal.mp3) de 0,18 a 2,10 s, fundidos breves y conversión a MP3 mono a 22 050 Hz. |

Ambas especies figuran en el [diagnóstico del Parque Nacional Los Quetzales de SINAC](https://www.sinac.go.cr/ES/planmanejo/Plan%20Manejo%20ACC/PN%20Los%20Quetzales%20%282018%29/Diagn%C3%B3stico%20PN%20Los%20Quetzales%20%282018%29.pdf#page=142). Los lugares de grabación son los indicados en la tabla. El [archivo de créditos](../../explora/sonidos/amanecer/creditos.json) contiene los datos para una pantalla accesible desde el juego. Mostrá los autores, lugares, títulos, fuentes, licencias enlazadas y modificaciones aunque los audios se guarden sin conexión. Mantené los MP3 como archivos separados. La ilustración del [jilguero](https://www.avesdecostarica.com/Myadestes-melanops.html) usa plumaje gris, máscara oscura, pico y patas anaranjados.

## El fotógrafo de la naturaleza

Al terminar Los senderos del parque, Lentes invita a mirar desde el sendero. La persona selecciona el encuadre, modifica el zoom y espera una conducta que se repite. Siempre queda otra oportunidad. La cámara funciona dentro de la ilustración. El gesto de acercar cambia el visor y deja la posición de la persona en el sendero.

| Postal | Momento | Cuidado del dibujo |
| --- | --- | --- |
| Colibrí | El pico alcanza la flor. | Usar las dos poses del atlas y mantener la punta del pico en el mismo sitio al cambiar de pose. La flor colgante pertenece a la vista de la cámara. Conservar las dalias del recorrido. |
| Quetzal | Gira la cabeza y se ve de perfil. | Anclar ambas patas a la rama. Incluir la cabeza y las cobertoras largas enteras. |
| Danta | Salpica en la poza. | Mantener el dibujo completo detrás del agua, con las patas parcialmente sumergidas, ondas y gotas. |

Se puede tocar para centrar, arrastrar, usar más y menos, pulsar Centrar o mover el encuadre con las flechas. Enter o Foto guardan la toma. El texto explica si hace falta centrar, ajustar el zoom o esperar. Con movimiento reducido se congela una pose válida. La postal conserva la vista elegida sin retícula ni botones. Se puede repetir una toma y guardar un PNG de la anterior antes de reemplazarla.

La tercera postal distinta concede la [insignia Fotógrafo de la naturaleza](../../explora/arte/insignias/fotografo-de-la-naturaleza.webp). El mensaje de observación sigue la [guía de Costa Rica Silvestre para el turista responsable](https://costaricasilvestre.go.cr/wp-content/uploads/2025/10/turista-responsable-2025_compressed.pdf#page=12). Usá el zoom desde el sendero, sin flash, alimento ni cantos para atraer fauna.

## Cómo reproducir la composición

El archivo [visor-de-campo.js](visor-de-campo.js) define la función pura de inicio `cuadernoDeCampo(A, quetzal)`. Dibujá con el quetzal de `explora/quetzal.js` del PR #5 y las funciones del juego. Las siguientes entradas se refieren a imágenes ya decodificadas. En el juego se pueden tomar desde el atlas o el registro actual.

| Entrada en A | Origen |
| --- | --- |
| cielo, lejania, cerros, arboleda, pasto, sotobosque | Capas homónimas de [parque](../../explora/arte/parque) con sufijo `-parque.webp` |
| roble-adulto, roble-veterano | [Árboles compartidos](../../explora/arte/comun) |
| hum1, hum2, danta | Recortes originales del atlas sin margen adicional. La muestra usa 238 × 175, 238 × 147 y 416 × 320 px respectivamente. |
| jilguero | Clave `jilgueroAmanecer` con la ramita incluida. |

La composición de referencia usa un lienzo lógico de 960 × 600. El concierto corresponde a `i = -1`. Las tomas usan 0, 1 y 2. El centro se guarda como `x, y`, el zoom como `z` y el instante en segundos como `t`. Para restaurar el álbum se conserva además si estaba detenido el movimiento. Validá los campos al leer y guardá la versión y la especie junto a estos valores. Los números se refieren al lienzo y carecen de significado geográfico.

```js
const campo = cuadernoDeCampo(A, quetzal)
const v = campo.encuadre({i: 0, x: 303, y: 263, z: 1.75, t: 3.4})
const guia = campo.evaluar(v, false)
campo.pintar(g, v, null, false)
campo.visor(g, guia.lista)
```

En la libreta, usá el mismo fondo para el visor y para restaurar la postal. Para un fondo precalculado creá un lienzo de 1020 × 660, trasladá su origen 30 px en ambos ejes y llamá a `campo.fondo(contexto, v.i)` una vez. Pasá ese lienzo en el tercer argumento de `pintar`. Al guardar, repetí solo `pintar` con la misma pose. El visor permanece fuera de la postal.

El prototipo independiente reúne todas las capas para poder abrirse como un solo archivo. En la integración, reutilizá el paisaje disponible de cada capítulo. En El despertar se puede usar el fondo de la cabaña y componer el amanecer con bruma. Evitá cargar el parque entero para mostrar los dos pájaros. Usá el gestor de recursos del juego, liberá lo solicitado y conservá el dibujo alternativo cuando falte una pieza.

## Continuidad y pruebas

1. Aventura conserva los identificadores, recorridos y hallazgos de los dos capítulos. Al volver de la actividad se conserva una sola vez el aprendizaje final de la ficha de visitantes. La práctica y la repetición respetan los premios obtenidos.
2. Vida libre tiene progreso aparte para cada actividad. Al cerrar se recuperan posición, orientación, cámara y controles. No altera el avance ni las insignias de Aventura.
3. El jilguero y la insignia de la cámara se solicitan bajo demanda. El registro mantiene vacía la lista de capítulos y desactiva la anticipación. Los archivos nuevos de ilustración suman 43 694 bytes. Los dos MP3 suman 30 923 bytes. El crédito JSON ocupa 1 652 bytes.
4. Probar respuesta incorrecta, repetición, cambio de modo, silencio, audio bloqueado, salida a mitad de secuencia, rotación, encuadre incompleto, movimiento reducido, reanudación, fotos repetidas y recuperación de las postales. Comparar las tomas antes y después de cargar la partida. Confirmar que los dos audios estén acreditados y que se pueda terminar sin red ni permisos del dispositivo.
