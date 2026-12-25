# Huellas de Danta · Revisión técnica de la v9

25 de diciembre de 2026 · [Código de partida, 6edc02e](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/6edc02e055da4c6d19f660b431d0e7536219a937)

## Alcance

La revisión cubre el juego que se genera desde `src/original.html`, los parches, los nueve módulos de JavaScript, la interfaz, la carga de recursos y el manejo de caché. La reconstrucción inicial produjo un `index.html` idéntico al de GitHub. Los cambios se aplicaron a las fuentes del compilador y se regeneró el HTML autónomo. Se conservaron el archivo original, la imagen de la danta protagonista, la pista de audio, los seis capítulos y los dos niveles de dificultad.

En las versiones históricas se revisó la interacción de la PWA de julio con el juego actual. El único cambio dentro de `versions/` afecta el alcance de la caché de esa PWA. La evaluación de jugabilidad corresponde a la v9.

## Qué se corrigió

| Situación comprobada | Efecto anterior | Comportamiento corregido |
| --- | --- | --- |
| La alcancía quedaba en cero y el récord era de 251 puntos | Al abrir de nuevo se restablecían los 251 puntos | Se conserva el cero. La migración por récord sigue disponible para perfiles sin saldo previo. |
| Fallaba la escritura de la partida, pero el navegador aceptaba una escritura pequeña de prueba | La portada confirmaba el guardado de 72 puntos, aunque solo se habían escrito 55 | Se comprueba la escritura real. Los 72 siguen en la pestaña y el aviso explica el riesgo de cerrarla o recargarla. |
| Se volvía a abrir la partida encima de una dalia recién comida | Se sumaban dos puntos adicionales por la misma dalia | Los 42 sitios conservan la información de rebrote. También se recuperan la racha, la distancia de siembra y el paso del tutorial. |
| Se continuaba en la primera charca durante la misión de dos baños | La misma charca completaba los dos baños | Se conserva la última charca que contó y la flecha orienta hacia otra. |
| Se guardaba durante la celebración de Vida libre | Un bono de 15 puntos podía sumar 30 y contar dos misiones | Al continuar se selecciona la siguiente misión y se respeta el bono ya pagado. |
| Se salía antes de empezar la escena de fin de capítulo | La partida indicaba el capítulo siguiente, pero la lámina y el desbloqueo podían quedar pendientes | Se registran al cumplir la última tarea. Al completar la aventura se conserva el puntaje de entrada a Vida libre. |
| La danta ya tenía hambre cuando terminaba un capítulo | Podía perder su última fracción de energía durante la espera y borrar la partida | El desgaste se suspende durante el encuentro activo y la espera de la escena. Se detiene la simulación al terminar la partida. |
| La danta se refugiaba bajo un roble durante el salto del perro | Perdía diez puntos de salud aunque el juego indicaba que estaba escondida | El refugio también la protege durante el salto. |
| Se iniciaba Vida libre desde cero | Los primeros vehículos nacían con el multiplicador del capítulo 6 y luego desaceleraban | Se aplica el nivel de tráfico de Vida libre desde la aparición de cada vehículo. |
| Se reiniciaba después de una sesión larga | Podían quedar el aviso de puntos y otros efectos de la partida anterior | Se reinician los relojes y avisos temporales. |
| Se abría el mapa durante una vista previa | La barra espaciadora podía saltar la vista en vez de cerrar el mapa | El mapa tiene prioridad, se evita la repetición automática de M y se actualiza la estrella al abrirlo. |
| La misión tenía una instrucción larga en una pantalla angosta | Algunas frases excedían la cinta, por ejemplo la de descanso y siembra bajo un roble | Se mide el texto con la fuente del juego y se ajusta la altura al número de renglones. |
| Se comía durante una racha de puntos dobles | El lector de pantalla podía anunciar dos puntos cuando se habían ganado cuatro | Se anuncia lo realmente ganado. Los avisos de misión cumplida mantienen prioridad. |
| Un arbusto estrecho estaba fuera del borde derecho y un roble más ancho quedaba detrás en la lista | Se podía interrumpir el dibujo antes de alcanzar la copa visible | El recorrido toma en cuenta el mayor ancho del conjunto. |
| Nueve curvas vectoriales tenían coordenadas unidas | Un motor de Canvas estricto rechazaba los trazados afectados | Se separaron los valores en el compilador y se añadió una prueba de los pares de coordenadas. |

## Caché de aplicaciones que comparten dominio

El service worker de transición intentaba borrar todas las cachés del origen y recargar incluso ventanas ajenas. El de la copia de julio borraba toda caché distinta de la suya al activarse. Ambos podían afectar otras aplicaciones alojadas bajo el mismo dominio de GitHub Pages.

La transición ahora identifica las cachés históricas de Danta, quita solo recursos del ámbito del juego y deja las copias archivadas. Se limita a las ventanas controladas de la portada o de `index.html`. La PWA archivada usa un nombre de caché que incluye su ámbito y descarta solicitudes externas. Las pruebas simulan una aplicación vecina, una caché compartida y varias ventanas. La corrección es preventiva. No hay evidencia de que se hayan perdido datos de una aplicación concreta.

## Dibujo y rendimiento

Las dos líneas de carril se calculaban otra vez al dibujar el mapa y cada fotograma. Se guardan como trazados vectoriales reutilizables cuando existe `Path2D`. Se mantiene una alternativa de dibujo directo. Las tablas de tráfico de cada nivel también se preparan una vez. El marcador de misión se actualiza al cambiar el estado que muestra.

Al contar las llamadas a `sample()` dentro de `drawRoadMarkings()`, el resultado pasó de **985 a 5 por dibujo** una vez construidos los trazados. Las cinco restantes corresponden a tres flechas y dos señales. En cuatro encuadres de la carretera se comparó el canal alfa del dibujo aislado, píxel por píxel, sin diferencias. La referencia para Canvas fue la base con las nueve curvas reparadas porque el motor local rechazaba los trazados originales. El conteo corresponde solo a las marcas de la vía. Para conocer los fotogramas por segundo, la batería o la latencia en un teléfono hacen falta mediciones en ese dispositivo.

## Verificación

- Las 13 pruebas de `npm test` pasaron sobre el HTML reconstruido y los dos service workers. Las pruebas de lógica usan Node.js con eventos y almacenamiento simulados. El recorrido mueve la palanca hacia los objetivos con una secuencia de azar repetible. Mantiene activos el daño y el hambre.
- En una ejecución adicional con Canvas 2D local y la fuente Fredoka del juego se comprobaron los 18 pasos y las escenas de turistas, merienda, limpieza, visita del páramo, perezoso y amanecer. Se verificó que el estado guardado al terminar correspondiera a Vida libre.
- Se revisaron los textos de las 18 tareas a 320, 360, 390, 412, 640, 892 y 1364 píxeles de ancho. También se simularon teclado, arrastre, cancelación del puntero, cruceta, cambio de orientación, pausa por pérdida de foco, cierre del mapa, reanudación y reinicio.
- El archivo compilado pasó la comprobación de sintaxis. Se verificó la portada de la versión de partida en Chrome. El entorno local carecía del ejecutable de Chromium requerido por Playwright. Quedan pendientes la validación de la nueva versión en un navegador completo, el audio en un dispositivo y la transición de caché con una instalación real de la PWA antigua.

| Simulación adicional con daño y hambre activos | Pasos | Escenas | Puntaje al entrar en Vida libre | Salud al terminar |
| --- | ---: | ---: | ---: | ---: |
| 892 × 412 · Grandes | 18 | 6 | 474 | 44 de 100 |
| 390 × 844 · Peques | 18 | 6 | 482 | 5 de 5 corazones |
| 1364 × 936 · Grandes con movimiento reducido | 18 | 6 | 478 | 83 de 100 |

Estas cifras corresponden a recorridos automáticos concretos. El puntaje depende del trayecto, la racha y los encuentros. Los tamaños indican el lienzo simulado, sin emulación de un modelo de teléfono.

## Cómo repetir las pruebas

Desde la raíz del repositorio, con Python 3 y Node.js 18 o posterior, se puede reconstruir el HTML, compararlo con el incluido en el repositorio y ejecutar las pruebas automatizadas.

```bash
python3 build/build.py
node --check build/dist/game.js
cmp build/dist/Huellas_de_Danta.html index.html
npm test
```

Las pruebas de navegador se ejecutan con Playwright y Chromium. Los guiones de captura aceptan rutas relativas. El de salida comprueba la reanudación, la confirmación al comenzar de cero y el regreso a la portada. Conviene usar un perfil de prueba para verificar una actualización desde la PWA antigua.

```bash
npm install
npx playwright install chromium
npm run smoke
node tools/run.mjs index.html /tmp/danta 892 412 tools/t_basic.mjs
node tools/run.mjs index.html /tmp/danta-vertical 390 844 tools/t_exit.mjs
node tools/run.mjs index.html /tmp/danta-guardar 390 844 tools/t_save.mjs
node tools/perf.mjs index.html 892 412 1
```
