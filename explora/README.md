# Huellas de Danta · Explora el Cerro

[**Jugar**](https://psforestal-rgb.github.io/BTMM_DantaGame1/jugar/) · [Página principal](https://psforestal-rgb.github.io/BTMM_DantaGame1/) · [Álbum de las guardaparques](https://psforestal-rgb.github.io/BTMM_DantaGame1/#guardaparques)

Explora es la edición principal de Huellas de Danta. Los dos enlaces de juego usan los archivos de esta carpeta y comparten el avance en el mismo navegador. Para publicar cambios en los estilos, los guiones o el HTML, ejecutá `npm run build` desde la raíz.

## Para jugar

- Elegí Peques (5 a 7 años) o Grandes (8 en adelante). Entrá en **Aventura** o **Vida libre** desde la portada. **Continuar** recupera tu capítulo y **Retomar** recupera tu paseo.
- Arrastrá la palanca en cualquier dirección y soltala para parar. Cuanto más la alejás del centro, más rápido camina la danta. En Ajustes y ayuda, elegí Izquierda, Derecha o Tocar. Esta última opción permite tocar o arrastrar el paisaje para caminar. La elección se guarda en el navegador. También podés usar las flechas o WASD. Con H obtenés una pista. Con espacio observás el elemento cercano. B abre el álbum y P abre la pausa.
- Usá el hocico para olfatear o los binoculares para observar de cerca. Podés descubrir animales opcionales y obtener las 20 láminas en ambos niveles.
- Aventura tiene siete capítulos con tres objetivos de observación o exploración y una actividad en cada uno. En **Rutas** podés cambiar de capítulo o elegir la ruta extra *Jardinera del bosque*.

| Capítulo | Actividad |
| --- | --- |
| 1. El despertar | El concierto del amanecer |
| 2. Los senderos del parque | El fotógrafo de la naturaleza |
| 3. El robledal | El bosque escondido |
| 4. La turbera | Detectives del barro |
| 5. El páramo | Vigilantes del páramo |
| 6. La carretera | ¡Ahora conducís vos! |
| 7. El poblado | Una comunidad amiga |

### Vida libre y álbum

- Caminá del robledal al poblado por los senderos, el puesto, la turbera, el páramo y la carretera. El paisaje sigue a la danta. Las visitas del parque suman puntos de convivencia cuando toman fotos de lejos y los restan si intentan darle comida. Se mantiene la paleta C · Explorador naturalista.
- Abrí **Pausa → Ver el mapa**. Elegí un destino o tocá **Paseo guiado** para recorrer el Cerro de ida y vuelta. Con **Detener el paseo** volvés a dirigir a la danta. Si cerrás durante el paseo y el navegador permite guardar, elegí **Vida libre → Retomar → Seguir el paseo** al volver. Tu caminata conserva su posición y su hora por separado de Aventura.
- En la pausa también podés practicar las actividades de cada lugar. Desde **Ajustes y ayuda** podés cambiar el ciclo de día y noche, el viento y la lluvia.
- El álbum reúne **Láminas**, **Retos**, **Insignias** y **Postales**. En la actividad de fotografía de Aventura podés guardar las postales del colibrí, el quetzal y la danta.
- Jugá con fotografías reales desde el álbum, incluso si todavía no has completado las láminas.
- En Vida libre, Visera observa con los binoculares junto al sendero sur. Lentes se acomoda los anteojos junto a la cabaña y Chaleco saluda entre la dalia y el estacionamiento. Gorro señala el jardín del poblado.
- Las guardaparques tienen cuatro retos opcionales. Sus sellos se guardan aparte de las láminas. Las tarjetas y las fichas del álbum conservan los dibujos originales. Los retos y los diálogos de las actividades usan los personajes del recorrido. En esas pantallas, tocá a cada una para repetir su gesto o activá Reducir el movimiento para ver las poses fijas.
- Ajustes permite cambiar los efectos de sonido, activar la lectura de pistas si el navegador la admite, reducir el movimiento, personalizar la danta y en Grandes activar el encuentro opcional con el cazador y el perro.

## Diseño y fuentes

En el capítulo de la carretera la danta permanece del lado del bosque. El desafío consiste en tomar decisiones al conducir. La historia de la dispersión ilustra un proceso posible sin adjudicarlo a toda la dieta ni a un arbusto concreto. El ramoneo de hojas y el recorrido de una semilla son acciones diferentes. No se recomienda manipular plantas u observar fauna fuera de senderos.

- [Tobler, dieta de la danta en Talamanca](https://doi.org/10.1111/j.1744-7429.2002.tb00563.x)
- [León Alfaro y Reyes Chaves, turberas de Salsipuedes y cerro Asunción](https://doi.org/10.22458/urj.v10i1.2030)
- [Capece, Aliaga-Rossel y Jansen, semillas transportadas por dantas en Panamá](https://doi.org/10.1111/j.1749-4877.2012.00313.x)
- [American Bird Conservancy, plumaje del quetzal macho](https://abcbirds.org/birds/resplendent-quetzal/)

La danta, las animaciones de marcha y gestos, la fauna del atlas, los elementos decorativos y los accesorios proceden de Huellas de Danta v9. El álbum conserva la ilustración del quetzal en vuelo. En `quetzal.js`, las patas del quetzal posado se apoyan en la rama y la cabeza y las plumas se mueven de forma independiente. El colibrí visita la dalia. Los créditos de los [cantos del quetzal y del jilguero](./sonidos/amanecer/creditos.json) incluyen autoría, fuente, cambios y licencias.

En reposo, la danta orienta las orejas, da dos sacudidas con una sola oreja, estira la trompa, olfatea con cinco tirones o mueve la cola. Elige un gesto distinto cada 3 a 7 segundos. Después de dos segundos quieta y sin comer puede hacer un guiño con una sonrisa pícara. Es un detalle juguetón del personaje. La sonrisa empieza justo antes de cerrar un ojo y dura un poquito más que el guiño. Caminar o comer interrumpe el gesto. Deben pasar al menos 28 segundos entre guiños, incluso si cambiás de ruta.

Al salir de la charca de La turbera se sacude el agua. El cuerpo gira sobre las patas, las orejas lo siguen y saltan gotitas. Es el único gesto espontáneo con sonido. Si pedís una pista durante otro gesto, recibís el aviso y su sonido sin interrumpir la animación. **Reducir el movimiento** desactiva los gestos, las gotas y el sonido de la sacudida.

El módulo plantas.js contiene los dibujos botánicos de esta edición. Las ocho fotografías incluyen autor, enlace de origen y licencia en senderos.js. Los créditos están visibles en Ajustes y ayuda, en las fichas y en los retos. La figura 1A se extrajo del artículo de Cruz-Laufer, Mardones y Piepenbring con su flecha original. Las fotografías conservan sus propias licencias. El texto de la licencia de Fredoka está en fredoka-OFL.txt.

## Escenas y arte intercambiable

Cada capítulo y la portada se dibujan por capas definidas en escenas.js. Mientras no haya arte definitivo, cada capa usa su versión provisional dibujada por código en paisaje.js, que reproduce píxel por píxel la escena publicada. Un recurso registrado en recursosArte reemplaza al provisional con la misma clave, y recursos.js lo descarga una vez, lo guarda en la caché del navegador con su versión y lo libera al cambiar de capítulo. La danta y las guardaparques se mantienen fuera del registro intercambiable. Los detalles están en docs/contrato-arte.md y docs/arquitectura-capitulos.md.

El recorrido y los retos comparten la hoja transparente `equipo-campo.webp` de cuatro celdas de 330 × 444. En `guias.js` las botas fijan la posición y las guías usan el mismo tamaño de referencia de 90 unidades que los visitantes. Lentes mide un 7 % más y Chaleco un 9 % menos que Visera y Gorro. El álbum sigue usando `equipo.webp` y las animaciones de `equipo.js`. Los retratos originales también sirven de respaldo si falla la carga de la hoja de campo.

## Ejecución y pruebas

Es una aplicación web estática sin compilación. Desde la raíz del repositorio, para probar esta edición en un servidor local, ejecutá lo siguiente.

```sh
python3 -m http.server 8080
```

Abrí http://localhost:8080/ o http://localhost:8080/jugar/. Los archivos se sirven juntos y las fotos se cargan al consultarlas. El estado se guarda en la clave `huellas.explora.2` de localStorage. Si solo existe la clave `huellas.explora.1`, el juego lee y migra el progreso sin modificar la clave anterior. Las partidas de v9 quedan separadas. La edición no usa cuentas ni telemetría.

```sh
npm test
```

Las pruebas automatizadas de lógica usan Node sin paquetes adicionales. Simulan desplazamiento y selección en ambos niveles, cuatro tamaños de pantalla, los 21 objetivos, fin de capítulos, el álbum completo, Vida libre, guardado y restauración, almacenamiento bloqueado, la migración de partidas anteriores, el recorrido continuo del parque, las visitas sobre sus trazados y archivos fotográficos. No sustituyen pruebas con familias. Las comprobaciones de la palanca incluyen la orientación, la cancelación, el cambio de lado y los 21 objetivos. tools/arte.test.mjs revisa que el arte registrado en escenas.js cumpla docs/contrato-arte.md. La publicación principal es la raíz de GitHub Pages.
