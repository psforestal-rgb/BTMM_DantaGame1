# Vida libre · De punta a punta del Cerro

[![El puesto y su camino de lastre. Debajo aparecen el plano del juego y seis vistas del robledal, los senderos, la turbera, el páramo, la carretera y el poblado.](../muestras/recorrido-continuo.webp)](../muestras/recorrido-continuo.webp)

La danta sale del puesto. A un lado quedan los senderos y el robledal. Al otro lado del camino de lastre cambia el suelo, aparecen los cojines de musgo y se abre la turbera. La torre permite orientarse en el páramo. La danta puede seguir por el lado del bosque hasta la huerta del poblado, dar media vuelta y regresar a los mismos árboles. Todo sucede durante una sola caminata.

Esta propuesta del PR #4 prolonga el terreno que ya funciona en el PR #5. Mantiene las cinco pantallas del parque y propone otras ocho, dos por cada ambiente que falta unir. Las coordenadas se refieren a la escena del juego y carecen de escala geográfica. La numeración de la lámina sigue el orden del plano de oeste a este. El orden de Aventura permanece intacto.

## Posiciones y referencias

| Ambiente | Intervalo de x | Referencia de la muestra (x, y) | Qué permite reconocerlo |
| --- | --- | --- | --- |
| El robledal | 0 a 30 | 15, 43 | El roble veterano y el quetzal con las patas apoyadas sobre el aguacatillo. |
| Los senderos | 30 a 71 | 49, 54 | Las dos curvas principales y el ramal hacia el sur. |
| El puesto | 71 a 100 | 79, 36 | La cabaña, el estacionamiento y el camino de lastre de x 88,4 a 92. |
| La turbera | 100 a 140 | 131,6 y 76 | Los musgos, el barro con huellas y la charca del este. |
| El páramo | 140 a 180 | 162, 27 | La torre detrás de la vía, los pajonales y dos bahías. |
| La carretera | 180 a 220 | 199, 27 | La señal, las chusqueas, el roble y el tránsito al norte. |
| El poblado | 220 a 260 | 242, 48 | La soda, la huerta, la vecina y las mascotas dentro de la casa. |

Cada intervalo incluye su extremo izquierdo. El último incluye 260. Y conserva el dominio de 0 a 100. Los lugares son referencias para mirar el entorno. Los hallazgos y los puntos de interacción de los capítulos conservan sus propias identidades.

## Material de referencia

- [enlace.js](enlace.js) define la geometría, los nombres, los destinos, la transición de texturas, los límites, la espera en el lastre y la restauración de coordenadas. La función de entrada es `corredorLibre()`. Se puede probar sin DOM.
- [paisaje.js](paisaje.js) muestra cómo componer las siete zonas en una vista. La misma posición física determina las capas visibles al ir y regresar. Se usa una semilla fija para la vegetación. El dibujo del suelo mezcla las dos texturas vecinas entre seis unidades antes y seis después del límite. La variación sigue la función suave `u²(3−2u)`.
- [plano.js](plano.js) muestra un esquema pequeño que toma la geometría anterior y la posición actual. Los números marcan referencias del paisaje. El círculo coral indica dónde está la danta.
- [Pruebas](../../../tools/arte.test.mjs) comprueban las posiciones originales, el regreso a cada ambiente, las doce transiciones, los límites de la vía y las bahías, la espera por ambos lados y el baño.

Los tres módulos sirven para trasladar al motor las decisiones de dibujo. En la muestra autónoma, `viaje(canvas, A, M)` recibe imágenes decodificadas por clave en A y las anclas y hojas del registro en M. Las imágenes del atlas se recortan sin relleno adicional. Para la guardaparques se usa la pose original de Visera. `quetzal.posar` se toma de quetzal.js. El adaptador `protagonista(canvas, pieza)` usa las funciones originales de paso.js y paisaje.js. Su método `mover(dt, dx, dy, quieto, salir)` actualiza el paso y las expresiones, y llama una vez a la sacudida al salir del agua. El método `pintar(x, y, escala, sentido)` llama al dibujo de la danta. El motor ya realiza esas tareas en su ciclo de juego. Mantené una sola actualización por cuadro.

La muestra ofrece palanca intercambiable, toque, teclado, pausa, mapa, tres horas de referencia y un paseo guiado opcional. Al elegir un ambiente se fija un destino. La danta camina hasta él y la persona puede tomar el control a mitad de camino. Abrir, cerrar o consultar el plano conserva el estado. La muestra guarda la posición en una clave propia y deja las actividades educativas para el juego integrado.

## Traslado al PR de integración

En la revisión 231b0da de integración, la ruta `parque` comparte terreno con `senderos`. Extendé solo el mundo de Vida libre. El capítulo 2 conserva el encuadre y sus límites. Se puede conservar el eje horizontal del parque y usar 0 a 260 en la escena extendida. Si el motor necesita porcentajes sobre todo el ancho, normalizá con `x × 100 / 260` y usá la inversa al proyectar de vuelta. La coordenada 79 del puesto queda en 79 unidades del terreno, equivalentes a 30,3846 % del mundo completo. Aplicá la conversión una sola vez.

### Partidas ya existentes

En juego.js, la lectura de `raw.paseo` usa el intervalo antiguo 2 a 98. También hay límites predeterminados para el movimiento, un tope 97 al convertir un toque y una restauración directa al entrar al parque. Revisá esos cuatro puntos y la escritura de `datos.paseo` juntos. Mantené los topes actuales de Aventura.

1. Para un paseo antiguo sin versión, conservá x, y y sentido dentro de los límites anteriores. Un guardado en el puesto debe seguir allí.
2. Para la versión nueva, guardá la posición del mundo extendido, el sentido y el reloj. La referencia propone `version: 2` y unidades de 0 a 260. Validá datos no finitos y verificá si el motor ya tiene otra convención de versiones antes de usarla.
3. Al cerrar en x 242, y 48, la partida vuelve al poblado, incluso después de girar la pantalla. Al cambiar de ambiente se conserva el mismo objeto de la partida. Evitá llamar a `iniciar`, `restablecer` o `reiniciarSector` por cruzar un límite.
4. Las actividades de cada ambiente se abren en el punto de encuentro o desde la pausa. Devolvé posición, cámara y control al salir. Conservá la progresión de cada actividad libre separada de los premios de Aventura.

### Personas, agua y tránsito

- Mantené las seis visitas del parque del PR #5 y sus trazados, incluidos los comportamientos de observar a distancia y de intentar dar comida. En el robledal, solo pueden estar sobre los tramos autorizados. La muestra de composición presenta una selección de las visitas para comprobar las posiciones.
- En la turbera queda espacio para las huellas. Las cinco elipses del esquema representan distintos sectores del agua. La última se corresponde con la charca de baño. Dejá los otros espejos como fondo. Los pies de las personas permanecen fuera del humedal.
- En el páramo, las dos bahías de la propuesta ocupan x de 146 a 153 y de 170 a 177, y de 8 a 15. Son el único sitio para visitantes en ese tramo. La torre queda al otro lado de la vía como referencia lejana. No hay camino a ella.
- La Interamericana continúa por el norte. El margen de la danta en y 10,5 queda separado del asfalto. Conservá los dos carriles y la ausencia de cruce, túnel o paso de fauna en la Ruta 2. El lastre a Providencia mantiene la espera en ambas orillas. Si la danta ya va por el lastre, posponé la aparición del vehículo hasta que esté libre. Conservá la lógica de tránsito vigente en el motor.
- En el poblado, la vivienda, la soda y los cultivos forman parte del terreno. Las personas, mascotas y despedida conservan las reglas de Una comunidad amiga de las dantas.

### Rendimiento y comprobación

La muestra autónoma reúne las imágenes dentro del HTML para funcionar sin conexión. Su composición completa sirve de guía visual. En el PR #5 mantené el sistema de teselas de 256 px con dos de margen, la liberación de recursos lejanos y la carga por demanda. El registro de arte y sus límites se conservan. Cargá primero lo visible, prepará el sector vecino en la dirección del desplazamiento y mantené cada textura compartida hasta que deje de estar a la vista. Probar la inversión de marcha en plena transición es clave para detectar huecos y liberaciones prematuras.

Compará la partida antes y después de abrir el mapa, interrumpir el paseo, visitar una actividad, cambiar de orientación y cerrar el archivo. Probá los bordes desde los dos lados, con y sin movimiento reducido, además de la lectura de una partida antigua. El video de referencia recorre los siete lugares sin cortes y acelera solo el ciclo de luz para mostrar distintos horarios. La verificación de la muestra usa Canvas con controles y almacenamiento simulados. Las pruebas en navegador y Android físico siguen pendientes.
