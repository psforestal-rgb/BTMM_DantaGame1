# Detectives del barro · La turbera

[<img src="muestras/detectives-del-barro.webp" width="432" alt="Danta, coyote, conejo de monte y cabro de monte junto a sus rastros. Una lupa con la huella de la danta identifica la insignia Detective de fauna.">](muestras/detectives-del-barro.webp)

La guardaparque Lentes abre su libreta y pregunta «¿Quién caminó por el barro?». En **Peques**, cada animal lleva una miniatura de su huella para poder comparar formas sin leer. En **General** se elige entre tres animales. La actividad propone tres rastros distintos de los cuatro disponibles. En Aventura se gana la insignia **Detective de fauna** una sola vez. En Vida libre se puede volver al claro de barro y jugar sin modificar la partida de Aventura.

La lámina reúne las cuatro parejas para revisarlas juntas. En el juego se descubre una por vez. Las huellas se agrandan por separado y sus tamaños relativos cambian. Las ilustraciones sirven para comparar formas. Una identificación de campo también requiere escala, sustrato y otros indicios.

## Cómo leer las huellas

| Animal | Qué comparar | Referencia y alcance |
| --- | --- | --- |
| Danta · *Tapirus bairdii* | Tres dedos anchos. El del centro se adelanta. | Se ilustra el pie trasero. El delantero tiene cuatro dedos. El manual de Aranda, págs. 164–165, también muestra la superposición de las pisadas. |
| Coyote · *Canis latrans* | Cuatro dedos y, por delante, pequeñas marcas de las uñas. | Se eligió una pisada delantera en barro blando. Las uñas pueden no quedar impresas en otros sustratos. Aranda, págs. 104–105, y la guía del National Park Service. |
| Conejo de monte · *Sylvilagus dicei* | Huella trasera alargada con los dedos agrupados en un extremo. | **Aproximación de género.** Aranda, págs. 78–81, describe a *S. cunicularius* y *S. floridanus*. La forma y la longitud de referencia proceden de otros conejos. Falta una impresión medida y atribuida directamente a *S. dicei*. |
| Cabro de monte · *Mazama temama* | Dos pezuñas de puntas cercanas. | Se consultó la fotografía del Museo Nacional de Costa Rica. Aranda, págs. 174–175, reúne a *M. temama* y *M. pandora*. Los 3 cm de esa guía son orientativos para México. La ficha propuesta evita atribuir la fotografía a una pata concreta. |

Las referencias regionales documentan los animales en Talamanca. Su aparición en el mismo claro de barro es parte del relato. Los dibujos son originales y las fotografías de consulta se mantienen en sus sitios de origen.

## Las nueve piezas

El [registro](../../explora/escenas.js) declara las imágenes en [arte/cap4-turbera](../../explora/arte/cap4-turbera/), todas con transparencia, sin fotogramas, con `anticipar:false`, `capitulos:[]` y versión 1. Cada una de las cuatro fichas se apoya en los pies del animal, en [0.5, 1]. Las huellas y la insignia se centran en [0.5, 0.5]. La insignia muestra una lupa sobre el rastro de la danta, con el musgo, la laguna y la puya alrededor.

| Clave | Píxeles | Bytes |
| --- | ---: | ---: |
| [animalDanta](../../explora/arte/cap4-turbera/animal-danta.webp) | 238 × 168 | 28 574 |
| [huellaDanta](../../explora/arte/cap4-turbera/huella-danta.webp) | 272 × 272 | 13 474 |
| [animalCoyote](../../explora/arte/cap4-turbera/animal-coyote.webp) | 260 × 228 | 8 932 |
| [huellaCoyote](../../explora/arte/cap4-turbera/huella-coyote.webp) | 226 × 272 | 13 680 |
| [animalConejo](../../explora/arte/cap4-turbera/animal-conejo.webp) | 258 × 228 | 6 792 |
| [huellaConejo](../../explora/arte/cap4-turbera/huella-conejo.webp) | 136 × 272 | 8 926 |
| [animalCabro](../../explora/arte/cap4-turbera/animal-cabro.webp) | 215 × 228 | 7 246 |
| [huellaCabro](../../explora/arte/cap4-turbera/huella-cabro.webp) | 224 × 272 | 10 184 |
| [insigniaDetectiveFauna](../../explora/arte/cap4-turbera/detective-de-fauna.webp) | 256 × 256 | 16 690 |
| **Total nuevo** | | **114 498** |

Para la danta se usó el recorte `danto` del atlas del juego, codificado como WebP sin pérdida. La comprobación contra el atlas encontró el mismo canal alfa y los mismos colores en los 25 429 píxeles visibles. La danta que camina, sus patas, su sombra y su caché de poses permanecen intactas. La entrega agrega cero poses y cero sonidos. Las pistas son estáticas.

## Conexión con el código

El [PR de código en 6bdace0](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/6bdace019061d47121164b76a1d56955fa4d5d2a) ya compone [el paisaje](la-turbera.md) y pide los WebP de cada vista. El barro limpio se usa tanto en el paisaje como en la lámina. Las nueve imágenes adicionales se piden al abrir las vistas correspondientes. En el álbum solo hace falta la insignia. La lámina con las cuatro parejas pertenece a la documentación y queda fuera de la descarga del juego.

En la charca de baño se midió la elipse del agua en píxeles del WebP. El registro usa `agua:[223,94,135,53]` para el centro y los radios, y `ancla:[0.55,0.616]` para el apoyo. El motor de 6bdace0 ya lee esos datos. La laguna oscura y el claro de barro conservan sus funciones independientes. Las trece imágenes del paisaje siguen siendo las de la entrega anterior.

El [parche de integración](detectives-del-barro.patch) se preparó para la rama de código en 6bdace0. Está guardado como documentación en el PR de arte. Requiere que se incorpore al PR de código para activar estos tres ajustes.

- En `barro.js`, cada pista toma su posición del campo `pistas` de la huella. Cada terna [x, y, radio] usa el centro como origen y el alto dibujado como unidad. En Peques, la miniatura conserva su propio espacio para que se vean el hocico y las orejas. En la ficha y el cierre también se limita el ancho del animal. Los esquemas siguen disponibles durante la carga y ante errores.
- En `senderos.js`, las pistas describen lo que se ve y las fichas distinguen la evidencia del cabro de la aproximación para el conejo.
- En `tools/explora.test.mjs`, dos pruebas ejercitan las coordenadas a distintas escalas, la ausencia de marcas opcionales y el ancho disponible para el animal.

Sobre una copia limpia de la rama de código en 6bdace0, la comprobación del parche se puede reproducir así.

```sh
git fetch origin arte/identidad-visual
parche=$(mktemp)
git show origin/arte/identidad-visual:docs/identidad-visual/detectives-del-barro.patch > "$parche"
git apply --check "$parche" && git apply "$parche"
git diff --check
npm test
```

Si la rama avanzó, revisar las diferencias y conservar los cambios nuevos. En la entrega de código corresponde actualizar la versión de los guiones modificados y regenerar la entrada con `npm run build`. El parche de paisaje de la primera entrega ya fue incorporado por el equipo de código.

## Medidas y pruebas

| Concepto | Medido | Límite |
| --- | ---: | ---: |
| 13 imágenes del paisaje | 384 748 bytes · 375,73 KB | |
| 9 imágenes de la actividad | 114 498 bytes · 111,81 KB | |
| **La turbera completa** | **499 246 bytes · 487,54 KB** | **500 KB** |
| Margen para La turbera | 12 754 bytes · 12,46 KB | |
| 22 imágenes decodificadas en RGBA | 10 234 480 bytes · 9,76 MiB | 32 MiB |
| Arte del parque | 787 148 bytes · 768,70 KB | 800 KB |
| Carga inicial estimada en la copia combinada con parche | 828 168 bytes · 808,76 KB | 900 KB |

El repositorio cuenta 1024 bytes por KB. El consumo RGBA suma los píxeles de las imágenes. El motor, los lienzos y el navegador ocupan memoria adicional.

| Copia local probada con `npm test` | Pruebas aprobadas |
| --- | ---: |
| Arte | 91 de 91 |
| Arte con desarrollo 18812d4 | 95 de 95 |
| Arte con código 6bdace0 | 140 de 140 |
| Código 6bdace0 con parche | 117 de 117 |
| Arte con código 6bdace0 y parche | 142 de 142 |

Las [pruebas del registro](../../tools/arte.test.mjs) controlan dimensiones, anclas, transparencia, pistas, presupuestos, solicitudes repetidas y liberación de recursos. Las combinaciones se hicieron en copias locales. Se probó la escena en Canvas en vertical y horizontal. Con el WebP del coyote, su huella y la insignia ausentes simultáneamente, el motor recurrió a los esquemas y liberó los recursos al cerrar la vista. En una muestra independiente con documento simulado se probaron 36 rondas entre Peques y General, con reintento, acierto, cambio de tamaño y cierre.

Quedan pendientes la legibilidad de las uñas y los anillos en un teléfono al sol, la respuesta táctil, el audio, la composición del navegador y el rendimiento en un Android de gama media.

## Fuentes

- Museo Nacional de Costa Rica. [Mamíferos de los páramos de Talamanca](https://www.museocostarica.go.cr/nuestro-trabajo/investigaciones/historia-natural/paramos-de-talamanca/mamiferos/) y [fotografía del rastro de cabro de monte](https://www.museocostarica.go.cr/wp-content/uploads/Investigaciones/historia-natural/Paramos/Datos-Biodiversidad/Mamiferos/Riqueza/Imagenes/mazama-temama.jpg).
- González Tenorio, Eppert y Mooring (2021). [Diversidad y patrones de actividad de mamíferos silvestres medianos y grandes en la Cordillera de Talamanca, Costa Rica](https://doi.org/10.22458/urj.v13i2.3621). Cuadernos de Investigación UNED.
- Aranda Sánchez (2012). [Manual para el rastreo de mamíferos silvestres de México](https://www.conanp.gob.mx/Guias/ManualRastreoMamiferosMexico.pdf). CONABIO.
- National Park Service (2021). [Carnivore Tracking in Washington’s National Parks](https://www.nps.gov/mora/planyourvisit/upload/Carnivore-Tracks-12-20-21_508.pdf#page=6).
- [Ficha de Sylvilagus dicei](https://zenodo.org/records/6625771). Referencia del aspecto del conejo.
