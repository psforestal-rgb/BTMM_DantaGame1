# Orillas de los senderos de bosque

**Huellas de Danta · Explora el Cerro** · Talamanca, 2 500–3 100 m · Paleta C, Explorador naturalista · Contorno violeta `#322e3f`.

[WebP transparente](../../explora/arte/parque/orillas-bosque.webp) · [Registro en escenas.js](../../explora/escenas.js#L78-L81) · [Hoja de contacto](orillas-contacto.png) · [Maqueta vertical](sendero-84-vertical.png) · [Maqueta horizontal](sendero-84-horizontal.png) · [Parche para el PR 13](orillas-senderos-pr13.patch)

El **PR 4** incorpora el atlas y su registro. El **parche separado** activa el dibujo sobre el PR 13. Las maquetas usan los WebP del juego y el trazado del parche en dos curvas de muestra, con 42 S de tierra a cada lado del eje. La barra mide 84 S a 3 px/S. El entorno se compuso para las maquetas. En el juego se conserva el ancho variable de 71 a 97 S.

![Curva en el bosque con tierra visible en el centro](sendero-84-horizontal.png)

## Registro de los 24 motivos

`orillasBosque` · **23 456 B** en una sola descarga · 256 × 240 px · 4 columnas y 6 filas · `anticipar: false` · ancla central `[0.5, 0.5]`. El WebP se comprime como una unidad, sin pesos independientes por motivo.

Cada recorte mide **64 × 40 px**. El origen (x, y) se cuenta desde la esquina superior izquierda. «Dibujo» mide el rectángulo de los píxeles con alfa mayor que cero. «En juego» incluye el margen transparente y respeta la proporción de la celda. Todas las bases llegan a la fila local 37, con dos filas transparentes debajo.

| ID | Motivo | Origen en px | Dibujo en px | En juego, S |
|---:|---|---:|---:|---:|
| 00 | Helecho pequeño con fronda arqueada | 0, 0 | 60 × 29 | 32 × 20 |
| 01 | Helecho pequeño con brote enrollado | 64, 0 | 60 × 35 | 40 × 25 |
| 02 | Helecho mediano en abanico | 128, 0 | 60 × 34 | 56 × 35 |
| 03 | Helecho mediano sobre piedra | 192, 0 | 56 × 36 | 56 × 35 |
| 04 | Cojín de musgo con cápsulas | 0, 40 | 59 × 36 | 32 × 20 |
| 05 | Mechón de musgo caído | 64, 40 | 60 × 21 | 40 × 25 |
| 06 | Piedra con manto de musgo | 128, 40 | 60 × 33 | 40 × 25 |
| 07 | Dos piedras con musgo y pasto | 192, 40 | 60 × 32 | 48 × 30 |
| 08 | Raíz expuesta de roble, bifurcada | 0, 80 | 60 × 26 | 56 × 35 |
| 09 | Raíces de roble entrelazadas | 64, 80 | 60 × 29 | 56 × 35 |
| 10 | Tronco caído con musgo | 128, 80 | 60 × 27 | 56 × 35 |
| 11 | Tocón quebrado con raíces | 192, 80 | 60 × 32 | 48 × 30 |
| 12 | Dos hojas ocres de roble | 0, 120 | 60 × 34 | 24 × 15 |
| 13 | Hoja de roble seca sobre otra verde | 64, 120 | 60 × 26 | 32 × 20 |
| 14 | Bellota sobre hoja de roble | 128, 120 | 60 × 30 | 24 × 15 |
| 15 | Dos bellotas y hojas de roble | 192, 120 | 60 × 31 | 24 × 15 |
| 16 | Bromelia caída de tonos cobrizos | 0, 160 | 60 × 35 | 40 × 25 |
| 17 | Bromelia verde caída con raíces | 64, 160 | 56 × 36 | 40 × 25 |
| 18 | Pasto fino con una hoja seca | 128, 160 | 60 × 33 | 32 × 20 |
| 19 | Pasto azulado junto a una piedra | 192, 160 | 60 × 28 | 40 × 25 |
| 20 | Mata baja de hoja ancha | 0, 200 | 60 × 35 | 40 × 25 |
| 21 | Mata baja con brote cobrizo | 64, 200 | 60 × 35 | 40 × 25 |
| 22 | Rama caída con musgo colgante | 128, 200 | 59 × 36 | 40 × 25 |
| 23 | Raíz de roble sobre piedra musgosa | 192, 200 | 60 × 30 | 56 × 35 |

En los motivos 12–15, el roble es *Quercus costaricensis* Liebm. Las hojas tienen lámina coriácea, margen entero y silueta elíptica sin lóbulos. Las bellotas se amplían para distinguir la cúpula. Los demás grupos se representan por su forma, sin asignarles una especie. Referencias de dibujo en [Morales, 2010, *Manual de Plantas de Costa Rica*, V, pp. 778–779](https://www.researchgate.net/publication/274714755_Morales_J_F_2010_Fagaceae_In_B_E_Hammel_M_Grayum_C_Herrera_N_Zamora_eds_Manual_of_Plants_of_Costa_Rica_vol_V_Monogr_Syst_Bot_Missouri_Bot_Gard_119_776-781) y [Zamora, Jiménez y Poveda, *Árboles de Costa Rica*, IV, pp. 44–45](https://api.pageplace.de/preview/DT0400.9789977664705_A38590398/preview-9789977664705_A38590398.pdf#page=44).

## Cómo se reparte la orilla

- El juego mantiene los 12 motivos de `orillasSenderos` (15 792 B) debajo de la tierra. Después pinta la hoja nueva. Si aún no llegó, queda la composición original.
- Cada lado usa una semilla estable. Alterna grupos y claros, refleja algunas piezas y evita repetir las cuatro selecciones anteriores del mismo lado. Al oeste de la coordenada 36 se elige el grupo de raíces, madera, hojas y bellotas con probabilidad del 46 %. En el resto, del 25 %.
- La celda puede entrar de 2 a 8 S en el borde si hay espacio. Se reduce esa entrada o se omite el motivo cuando hace falta. Se comprueba el rectángulo girado contra todas las sendas para dejar **70 S centrales libres** incluso en curvas y uniones. El reparto termina antes del estacionamiento y excluye la Interamericana.

## Integración y comprobación

[Parche autónomo](orillas-senderos-pr13.patch) para [`naturaleza/senderos-plantas` en `42fad01`](https://github.com/psforestal-rgb/BTMM_DantaGame1/commit/42fad0128dd8f317f3a579fe176a1397dece047e). Incluye el WebP y el registro del PR 4. Aplicar una sola vez sobre esa base limpia con `git apply --check` y luego `git apply`, indicando la ruta al parche. Validar con `npm run build` y `npm test`. Los PNG son material de revisión y quedan fuera de la carga del juego.

| Medición local del PR 13 | Antes | Con parche |
|---|---:|---:|
| Arte del parque, límite 819 200 B | 787 148 B | 810 604 B |
| Espacio libre | 32 052 B | **8 596 B** |
| Memoria RGBA del parque | 27 008 748 B | 27 254 508 B |
| Inicio según el validador, texto con gzip | 826 136 B | 827 001 B |

El atlas aporta **0 B al anticipo**. El registro y el código del parche suman 865 B al cálculo inicial. La validación local pasó 104 pruebas en el PR 4 y 293 en la copia del PR 13 con el parche. En ocho configuraciones de Canvas con Skia, la comparación con y sin la hoja encontró 0 cambios en 4 547 094 píxeles del paso central. Queda pendiente revisar en navegador y en un teléfono Android físico.

<details>
<summary>Archivos y líneas del parche respecto de 42fad01</summary>

La primera columna de líneas se refiere al PR 13 original. La segunda corresponde al resultado. Las copias generadas por la compilación local se incluyen para que las tres entradas usen las mismas versiones.

| Archivo | Base | Resultado | Cambio |
|---|---|---|---|
| `explora/arte/parque/orillas-bosque.webp` | Nuevo | Binario | Atlas de 24 celdas |
| `explora/escenas.js` | Tras 79 y en 486 | 80–83 y 490 | Registro, anchos y lista de piezas del parque |
| `explora/corredor.js` | 115 | 115 | Carga por tramo de Vida libre en el intervalo 12–74 |
| `explora/sector.js` | Tras 387 y en 399 | 388–448 y 460 | Protección del paso, reparto, dibujo por tesela y llamada tras la tierra |
| `tools/arte.test.mjs` | Tras 606 y en 612 | 607–614 y 620 | Retícula, ancla, dimensiones, carga y peso |
| `tools/explora.test.mjs` | Tras 4478 | 4479–4507 | Prueba de reparto, anticipo, respaldo, teselas y paso libre |
| `explora/publicado/escenas.js` | Tras 42 y en 357 | 43–45 y 360 | Registro y piezas generados |
| `explora/publicado/corredor.js` | 77 | 77 | Intervalo generado |
| `explora/publicado/sector.js` | Tras 335 y en 344 | 336–390 y 399 | Dibujo generado |
| `explora/index.html` | 17 y 24–25 | 17 y 24–25 | Versiones de los tres guiones |
| `index.html` y `jugar/index.html` | 18 y 25–26 | 18 y 25–26 | Las mismas versiones |

En el PR 4, el registro queda en `explora/escenas.js` (78–81) y las pruebas en `tools/arte.test.mjs` (567–574 y 580). El lector nuevo permanece dentro del parche.

</details>
