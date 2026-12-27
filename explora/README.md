# Huellas de Danta · Explora el Cerro

[Jugar en GitHub Pages](https://psforestal-rgb.github.io/BTMM_DantaGame1/) · [Álbum de las guardaparques](https://psforestal-rgb.github.io/BTMM_DantaGame1/#guardaparques)

Explora es la edición principal de Huellas de Danta. La portada usa los recursos de esta carpeta. Tras editar este index.html, ejecutá `npm run build` desde la raíz para actualizar la portada.

## Para jugar

- Elegí Peques (5 a 7 años) o Grandes (8 en adelante) y tocá Jugar. Continuar recupera el punto de la aventura que guardó este navegador.
- Arrastrá la palanca en cualquier dirección y soltala para parar. Cuanto más la alejás del centro, más rápido camina la danta. En Ajustes y ayuda, elegí Izquierda, Derecha o Tocar. Esta última opción permite tocar o arrastrar el paisaje para caminar. La elección se guarda en el navegador. También podés usar las flechas o WASD. Con H obtenés una pista. Con espacio observás el elemento cercano. B abre el álbum y P abre la pausa.
- Usá el hocico para olfatear o los binoculares para observar de cerca. Podés descubrir animales opcionales y obtener las 20 láminas en ambos niveles.
- Aventura tiene siete capítulos en este orden: El despertar, Los senderos del parque, El robledal, La turbera, El páramo, La carretera y El poblado. Cada uno tiene tres objetivos de observación o exploración y una decisión final con explicación y reintento. Jardinera del bosque queda como ruta extra. Rutas permite saltar a otro capítulo.
- En Vida libre el claro del puesto, los senderos y el robledal son un solo paisaje de cinco pantallas que se recorre caminando en los dos sentidos, con un mapa en la pausa. Las visitas solo están en el claro y sobre los senderos: quien toma fotos de lejos suma puntos de convivencia y quien intenta darle comida desde el sendero los resta. Los demás lugares se visitan aparte mientras se une el resto del paisaje. El parque usa la paleta C · Explorador naturalista y los robles del robledal; su paisaje se compone por teselas cercanas a la cámara. Vida libre no cambia la partida de Aventura.
- Jugá con fotografías reales desde el álbum, incluso si todavía no has completado las láminas.
- Las guardaparques tienen cuatro retos opcionales. Sus sellos se guardan aparte de las láminas. Tocá a cada una para repetir su gesto o activá Reducir el movimiento para ver las poses fijas.
- Ajustes permite cambiar los efectos de sonido, activar la lectura de pistas si el navegador la admite, reducir el movimiento, personalizar la danta y en Grandes activar el encuentro opcional con el cazador y el perro.

## Diseño y fuentes

El paso de fauna es un elemento ficticio. La danta espera a cubierto y se desplaza por debajo de los vehículos. No se premia invadir la carretera. La historia de la dispersión ilustra un proceso posible sin adjudicarlo a toda la dieta ni a un arbusto concreto. El ramoneo de hojas y el recorrido de una semilla son acciones diferentes. No se recomienda manipular plantas u observar fauna fuera de senderos.

- [Tobler, dieta de la danta en Talamanca](https://doi.org/10.1111/j.1744-7429.2002.tb00563.x)
- [León Alfaro y Reyes Chaves, turberas de Salsipuedes y cerro Asunción](https://doi.org/10.22458/urj.v10i1.2030)
- [Capece, Aliaga-Rossel y Jansen, semillas transportadas por dantas en Panamá](https://doi.org/10.1111/j.1749-4877.2012.00313.x)
- [American Bird Conservancy, plumaje del quetzal macho](https://abcbirds.org/birds/resplendent-quetzal/)

La danta, las animaciones de marcha y gestos, la fauna del atlas, los elementos decorativos y los accesorios proceden de Huellas de Danta v9. El álbum conserva la ilustración del quetzal en vuelo. En la portada, El robledal y La cumbre, quetzal.js dibuja al ave posada, con las patas fijas en la rama y movimiento independiente de la cabeza y las plumas.

En reposo, la danta orienta las orejas, da dos sacudidas con una sola oreja, estira la trompa, olfatea con cinco tirones o mueve la cola. Elige un gesto distinto cada 3 a 7 segundos. Después de dos segundos quieta y sin comer puede hacer un guiño con una sonrisa pícara. Es un detalle juguetón del personaje. La sonrisa empieza justo antes de cerrar un ojo y dura un poquito más que el guiño. Caminar o comer interrumpe el gesto. Deben pasar al menos 28 segundos entre guiños, incluso si cambiás de ruta.

Al salir de la charca de La turbera se sacude el agua. El cuerpo gira sobre las patas, las orejas lo siguen y saltan gotitas. Es el único gesto espontáneo con sonido. Si pedís una pista durante otro gesto, recibís el aviso y su sonido sin interrumpir la animación. **Reducir el movimiento** desactiva los gestos, las gotas y el sonido de la sacudida.

El módulo plantas.js contiene los dibujos botánicos de esta edición. Las ocho fotografías incluyen autor, enlace de origen y licencia en senderos.js. Los créditos están visibles en Ajustes y ayuda, en las fichas y en los retos. La figura 1A se extrajo del artículo de Cruz-Laufer, Mardones y Piepenbring con su flecha original. Las fotografías conservan sus propias licencias. El texto de la licencia de Fredoka está en fredoka-OFL.txt.

## Escenas y arte intercambiable

Cada capítulo y la portada se dibujan por capas definidas en escenas.js. Mientras no haya arte definitivo, cada capa usa su versión provisional dibujada por código en paisaje.js, que reproduce píxel por píxel la escena publicada. Un recurso registrado en recursosArte reemplaza al provisional con la misma clave, y recursos.js lo descarga una vez, lo guarda en la caché del navegador con su versión y lo libera al cambiar de capítulo. La danta y las guardaparques no se pueden reemplazar. Los detalles están en docs/contrato-arte.md y docs/arquitectura-capitulos.md.

## Ejecución y pruebas

Es una aplicación web estática sin compilación. Desde la raíz del repositorio, para probar esta edición en un servidor local, ejecutá lo siguiente.

```sh
python3 -m http.server 8080
```

Abrí http://localhost:8080/. Los archivos se sirven juntos y las fotos se cargan al consultarlas. El estado reside únicamente en la clave huellas.explora.1 de localStorage. Las partidas de v9 quedan separadas. La edición no usa cuentas ni telemetría.

```sh
node --test tools/explora.test.mjs
```

Las pruebas automatizadas de lógica usan Node sin paquetes adicionales. Simulan desplazamiento y selección en ambos niveles, cuatro tamaños de pantalla, los 21 objetivos, fin de capítulos, el álbum completo, Vida libre, guardado y restauración, almacenamiento bloqueado, la migración de partidas anteriores, el recorrido continuo del parque, las visitas sobre sus trazados y archivos fotográficos. No sustituyen pruebas con familias. Las comprobaciones de la palanca incluyen la orientación, la cancelación, el cambio de lado y los 21 objetivos. tools/arte.test.mjs revisa que el arte registrado en escenas.js cumpla docs/contrato-arte.md. La publicación principal es la raíz de GitHub Pages.
