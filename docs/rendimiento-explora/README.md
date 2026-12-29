# Rendimiento de Explora

Versiones comparadas: `main` 207ceefa3bf3818ea712eb1ca877c1ddd106c428, PR anterior c626216d315fab54ac3d4d418019a39d4b3048d7 y revisión nueva 6dd9ae9eac2601d196263124847f62902c10c446.

Todos los datos son de emulación en Chromium 131.0.6778.33 sin interfaz y sin GPU. No hubo un Android físico disponible.

## Perfil

- Pantalla 390 × 844, DPR 2, `isMobile` y `hasTouch`, agente de usuario Android 13.
- Red: 8 Mbit/s de bajada, 2 Mbit/s de subida y 40 ms de latencia. CPU sin limitación.
- Servidor local HTTP/2 con gzip y `max-age=600` bajo `/BTMM_DantaGame1/jugar/`.
- 5 corridas por versión y tipo de caché, con el orden rotado. Recorrido de 6 s en Vida libre con lluvia y 2 repeticiones para la memoria.
- Cuadro largo: más de 50 ms.

## Comandos

```bash
git worktree add /tmp/base 207ceefa3bf3818ea712eb1ca877c1ddd106c428
git worktree add /tmp/prev c626216d315fab54ac3d4d418019a39d4b3048d7
npm run build
npm test
node tools/navegador-explora.test.mjs . --base=/tmp/base
node tools/visual-explora.mjs /tmp/base . --tamanos=320x568,568x320,390x844,844x390,1024x768
node tools/rendimiento-explora.mjs main=/tmp/base pr=/tmp/prev nueva=. --corridas=5 --salida=/tmp/rendimiento.json
```

## Definiciones

- Jugar: desde el inicio de la navegación hasta que el botón queda habilitado.
- Primer cuadro: desde el toque hasta que termina el manejador del botón con la partida dibujada.
- Escena completa: desde el toque de Vida libre hasta un cuadro con todo el arte visible y las guardaparques visibles dibujadas. Exige que el arte estuviera listo desde el cuadro anterior, para dar tiempo a recomponer las capas fijas.
- Control táctil desde Jugar: desde el toque de Jugar hasta el primer cuadro en que la danta se mueve con un gesto táctil real sobre la palanca. Incluye el tiempo que Playwright tarda en enviar el gesto.
- Respuesta de la palanca: desde `pointerdown` sobre la palanca hasta ese primer cuadro con movimiento.
- Teclado: desde el toque de Jugar hasta el movimiento con la flecha derecha, medido en la sesión de Vida libre después de volver a la portada.
- Primer reto: desde Álbum, pasando por Retos y la ficha de Lentes, hasta que la figura del reto está dibujada y hay opciones habilitadas.
- Primera actividad: desde el botón El concierto del amanecer de la pausa hasta que su arte está cargado y Empezar está habilitado.

## Medianas y diferencias

### Caché fría

| Medida | main | PR c626216 | nueva | nueva − main | nueva − c626216 |
|---|---|---|---|---|---|
| Hasta habilitar Jugar (ms) | 1051.2 | 1043.7 | 1014.7 | -36.5 (-3.5 %) | -29 (-2.8 %) |
| Hasta habilitar Jugar, 2.ª sesión (ms) | 1049.5 | 1050.5 | 1023.6 | -25.9 (-2.5 %) | -26.9 (-2.6 %) |
| Vida libre directa: primer cuadro (ms) | 164.9 | 160.6 | 161.6 | -3.3 (-2.0 %) | +1 (+0.6 %) |
| Vida libre directa: escena completa (ms) | 3148 | 3006.1 | 2957 | -191 (-6.1 %) | -49.1 (-1.6 %) |
| Vida libre: respuesta de la palanca (ms) | 250.8 | 254.7 | 265.8 | +15 (+6.0 %) | +11.1 (+4.4 %) |
| Teclado desde Jugar (ms) | 143.7 | 143.9 | 147.1 | +3.4 (+2.4 %) | +3.2 (+2.2 %) |
| Aventura: primer cuadro (ms) | 86.7 | 87.3 | 87.7 | +1 (+1.2 %) | +0.4 (+0.5 %) |
| Control táctil desde Jugar (ms) | 264.7 | 258.3 | 259 | -5.7 (-2.2 %) | +0.7 (+0.3 %) |
| Aventura: respuesta de la palanca (ms) | 99.1 | 89 | 90.7 | -8.4 (-8.5 %) | +1.7 (+1.9 %) |
| Primer reto desde Álbum (ms) | 270.7 | 268.9 | 270.9 | +0.2 (+0.1 %) | +2 (+0.7 %) |
| Reto desde su botón (ms) | 47.6 | 47.5 | 47.7 | +0.1 (+0.2 %) | +0.2 (+0.4 %) |
| Desafío de fotos (ms) | 636.6 | 620 | 620 | -16.6 (-2.6 %) | 0 (0.0 %) |
| Primera actividad (ms) | 129.4 | 128.1 | 144.4 | +15 (+11.6 %) | +16.3 (+12.7 %) |
| Cuadro mediana (ms) | 33.3 | 33.3 | 33.3 | 0 (0.0 %) | 0 (0.0 %) |
| Cuadro p95 (ms) | 200 | 183.4 | 200 | 0 (0.0 %) | +16.6 (+9.1 %) |
| Cuadros largos > 50 ms | 25 | 26 | 25 | 0 (0.0 %) | -1 (-3.8 %) |
| Cuadros del recorrido | 100 | 104 | 100 | 0 (0.0 %) | -4 (-3.8 %) |
| pintar mediana (ms) | 3.6 | 3.5 | 3.4 | -0.2 (-5.6 %) | -0.1 (-2.9 %) |
| pintar p95 (ms) | 118.8 | 116.8 | 119.1 | +0.3 (+0.3 %) | +2.3 (+2.0 %) |
| Bytes iniciales | 831712 | 832439 | 832641 | +929 (+0.1 %) | +202 (+0.0 %) |
| Solicitudes iniciales | 30 | 30 | 30 | 0 (0.0 %) | 0 (0.0 %) |
| Bytes totales | 3174909 | 3175613 | 3175815 | +906 (+0.0 %) | +202 (+0.0 %) |
| Solicitudes totales | 94 | 94 | 94 | 0 (0.0 %) | 0 (0.0 %) |
| Memoria de lienzos (bytes) | 60047844 | 59410764 | 59234292 | -813552 (-1.4 %) | -176472 (-0.3 %) |
| Memoria de imágenes (bytes) | 29098684 | 29098684 | 29098684 | 0 (0.0 %) | 0 (0.0 %) |
| Memoria de teselas (bytes) | 17035200 | 17035200 | 17035200 | 0 (0.0 %) | 0 (0.0 %) |
| Heap (bytes) | 5335704 | 5345504 | 5030456 | -305248 (-5.7 %) | -315048 (-5.9 %) |
| Poses de la danta en caché | 107 | 112 | 108 | +1 (+0.9 %) | -4 (-3.6 %) |

- main: p95 de todos los cuadros 200.1 ms (504 cuadros); escenas arte, arte, arte, arte, arte.
- pr: p95 de todos los cuadros 183.4 ms (527 cuadros); escenas arte, arte, arte, arte, arte.
- nueva: p95 de todos los cuadros 200.1 ms (516 cuadros); escenas arte, arte, arte, arte, arte.

### Caché caliente

| Medida | main | PR c626216 | nueva | nueva − main | nueva − c626216 |
|---|---|---|---|---|---|
| Hasta habilitar Jugar (ms) | 235.4 | 238.3 | 238.8 | +3.4 (+1.4 %) | +0.5 (+0.2 %) |
| Hasta habilitar Jugar, 2.ª sesión (ms) | 234.1 | 234.9 | 237.5 | +3.4 (+1.5 %) | +2.6 (+1.1 %) |
| Vida libre directa: primer cuadro (ms) | 162.2 | 162.9 | 161.6 | -0.6 (-0.4 %) | -1.3 (-0.8 %) |
| Vida libre directa: escena completa (ms) | 828 | 837 | 827.6 | -0.4 (-0.0 %) | -9.4 (-1.1 %) |
| Vida libre: respuesta de la palanca (ms) | 275.1 | 273.6 | 274.1 | -1 (-0.4 %) | +0.5 (+0.2 %) |
| Teclado desde Jugar (ms) | 143.6 | 142.9 | 142.9 | -0.7 (-0.5 %) | +0 (+0.0 %) |
| Aventura: primer cuadro (ms) | 86.8 | 87.1 | 87.4 | +0.6 (+0.7 %) | +0.3 (+0.3 %) |
| Control táctil desde Jugar (ms) | 313.9 | 307.5 | 308.1 | -5.8 (-1.8 %) | +0.6 (+0.2 %) |
| Aventura: respuesta de la palanca (ms) | 97.8 | 88.5 | 94.5 | -3.3 (-3.4 %) | +6 (+6.8 %) |
| Primer reto desde Álbum (ms) | 274.6 | 274.9 | 274.1 | -0.5 (-0.2 %) | -0.8 (-0.3 %) |
| Reto desde su botón (ms) | 50.2 | 50.8 | 50.2 | 0 (0.0 %) | -0.6 (-1.2 %) |
| Desafío de fotos (ms) | 31.6 | 31.7 | 31.8 | +0.2 (+0.6 %) | +0.1 (+0.3 %) |
| Primera actividad (ms) | 86.3 | 79.5 | 83.4 | -2.9 (-3.4 %) | +3.9 (+4.9 %) |
| Cuadro mediana (ms) | 33.3 | 33.3 | 33.3 | 0 (0.0 %) | 0 (0.0 %) |
| Cuadro p95 (ms) | 183.4 | 200 | 200 | +16.6 (+9.1 %) | 0 (0.0 %) |
| Cuadros largos > 50 ms | 27 | 25 | 25 | -2 (-7.4 %) | 0 (0.0 %) |
| Cuadros del recorrido | 103 | 102 | 110 | +7 (+6.8 %) | +8 (+7.8 %) |
| pintar mediana (ms) | 3.5 | 3.5 | 3.2 | -0.3 (-7.1 %) | -0.3 (-7.1 %) |
| pintar p95 (ms) | 119.9 | 119.4 | 115.6 | -4.3 (-3.6 %) | -3.8 (-3.2 %) |
| Bytes iniciales | 0 | 0 | 0 | 0 (n/a) | 0 (n/a) |
| Solicitudes iniciales | 29 | 29 | 29 | 0 (0.0 %) | 0 (0.0 %) |
| Bytes totales | 659214 | 659214 | 659214 | 0 (0.0 %) | 0 (0.0 %) |
| Solicitudes totales | 56 | 56 | 56 | 0 (0.0 %) | 0 (0.0 %) |
| Memoria de lienzos (bytes) | 59443356 | 58892876 | 59350244 | -93112 (-0.2 %) | +457368 (+0.8 %) |
| Memoria de imágenes (bytes) | 29098684 | 29098684 | 29098684 | 0 (0.0 %) | 0 (0.0 %) |
| Memoria de teselas (bytes) | 17035200 | 17035200 | 17035200 | 0 (0.0 %) | 0 (0.0 %) |
| Heap (bytes) | 5351776 | 5358820 | 5374500 | +22724 (+0.4 %) | +15680 (+0.3 %) |
| Poses de la danta en caché | 98 | 99 | 106 | +8 (+8.2 %) | +7 (+7.1 %) |

- main: p95 de todos los cuadros 199.9 ms (515 cuadros); escenas arte, arte, arte, arte, arte.
- pr: p95 de todos los cuadros 200 ms (515 cuadros); escenas arte, arte, arte, arte, arte.
- nueva: p95 de todos los cuadros 183.4 ms (552 cuadros); escenas arte, arte, arte, arte, arte.

## Variación por corrida

### Valores por corrida, caché fría

| Medida | main | PR c626216 | nueva |
|---|---|---|---|
| Hasta habilitar Jugar (ms) | 1051.5, 1042.7, 1045.5, 1051.2, 1054.4 (rango 11.7) | 1043.7, 1042, 1042.7, 1054.4, 1048.5 (rango 12.4) | 1014, 1015.9, 1014.7, 1014.3, 1018.1 (rango 4.1) |
| Hasta habilitar Jugar, 2.ª sesión (ms) | 1040.3, 1049.5, 1041.6, 1055.5, 1052 (rango 15.2) | 1049.6, 1051.4, 1051.7, 1048.6, 1050.5 (rango 3.1) | 1024, 1015.1, 1023.6, 1023.6, 1015.5 (rango 8.9) |
| Vida libre directa: primer cuadro (ms) | 188.1, 160.7, 164.9, 164.4, 166.1 (rango 27.4) | 158.4, 158.5, 161.8, 160.6, 161 (rango 3.4) | 161.3, 159.5, 162.8, 161.6, 164 (rango 4.5) |
| Vida libre directa: escena completa (ms) | 2966.5, 3027.9, 3148, 3230.5, 3165.9 (rango 264) | 2919.6, 2995.2, 3006.1, 3072.5, 3218.8 (rango 299.2) | 3215.5, 2957, 2614.9, 2893.9, 3213.6 (rango 600.6) |
| Vida libre: respuesta de la palanca (ms) | 250.8, 250.2, 252.5, 231.6, 255.5 (rango 23.9) | 273.5, 254.7, 271.6, 249.3, 233.5 (rango 40) | 269.7, 251, 268.2, 265.8, 265 (rango 18.7) |
| Teclado desde Jugar (ms) | 130.7, 143.8, 143.3, 143.7, 143.9 (rango 13.2) | 158.6, 159, 125.1, 126.2, 143.9 (rango 33.9) | 158.8, 144.9, 131.3, 147.1, 159.5 (rango 28.2) |
| Aventura: primer cuadro (ms) | 86.5, 87.8, 86.4, 86.7, 88.3 (rango 1.9) | 86.9, 87.3, 89.1, 87.3, 88.3 (rango 2.2) | 87.5, 87.7, 88.1, 87.7, 86.7 (rango 1.4) |
| Control táctil desde Jugar (ms) | 264.7, 297.8, 263.5, 263.6, 282.3 (rango 34.3) | 258.2, 275, 242.2, 258.3, 258.4 (rango 32.8) | 275.4, 242.5, 259, 258.2, 274.4 (rango 32.9) |
| Aventura: respuesta de la palanca (ms) | 109.9, 110.1, 97.6, 99.1, 98 (rango 12.5) | 89, 89.7, 88.3, 88.9, 91.1 (rango 2.8) | 90.7, 89, 88.4, 92.7, 104 (rango 15.6) |
| Primer reto desde Álbum (ms) | 271.7, 270.7, 267.3, 270.7, 268 (rango 4.4) | 268.9, 268.9, 269.5, 253.4, 281.8 (rango 28.4) | 269.9, 270.9, 267.5, 272.4, 271.8 (rango 4.9) |
| Reto desde su botón (ms) | 45.1, 47.6, 47.2, 47.9, 48 (rango 2.9) | 48, 46.4, 47.5, 47.5, 60.4 (rango 14) | 47.7, 47.8, 47.7, 47.7, 47.7 (rango 0.1) |
| Desafío de fotos (ms) | 619.1, 636.8, 636.6, 620.2, 637.8 (rango 18.7) | 619.6, 619.8, 636.4, 620, 621.3 (rango 16.8) | 620.8, 619.7, 620.3, 620, 620 (rango 1.1) |
| Primera actividad (ms) | 148.8, 129.1, 129.4, 150.9, 128.4 (rango 22.5) | 127.8, 138.3, 152.8, 127.5, 128.1 (rango 25.3) | 127.4, 144.6, 131.4, 148.2, 144.4 (rango 20.8) |
| Cuadro mediana (ms) | 33.3, 33.4, 33.3, 33.3, 33.3 (rango 0.1) | 33.4, 33.3, 33.3, 33.3, 33.4 (rango 0.1) | 33.3, 33.3, 33.3, 33.3, 33.4 (rango 0.1) |
| Cuadro p95 (ms) | 200.1, 200, 216.7, 200, 200 (rango 16.7) | 183.3, 183.4, 216.6, 183.3, 183.4 (rango 33.3) | 216.7, 200.1, 200, 183.4, 183.4 (rango 33.3) |
| Cuadros largos > 50 ms | 25, 25, 24, 24, 28 (rango 4) | 26, 27, 24, 26, 25 (rango 3) | 25, 24, 23, 27, 27 (rango 4) |
| Cuadros del recorrido | 100, 103, 97, 105, 99 (rango 8) | 104, 104, 99, 116, 104 (rango 17) | 98, 100, 107, 111, 100 (rango 13) |
| pintar mediana (ms) | 3.5, 3.6, 3.6, 3.5, 3.7 (rango 0.2) | 3.5, 3.5, 3.6, 3.3, 3.6 (rango 0.3) | 3.7, 3.4, 3.3, 3.3, 3.6 (rango 0.4) |
| pintar p95 (ms) | 118.8, 115.8, 121.8, 114.6, 121.4 (rango 7.2) | 115.5, 115.6, 119.5, 117.1, 116.8 (rango 4) | 121.9, 119.1, 116.8, 116.3, 121.4 (rango 5.6) |
| Bytes iniciales | 831712, 831712, 831712, 831712, 831712 (rango 0) | 832439, 832439, 832439, 832439, 832439 (rango 0) | 832641, 832641, 832641, 832641, 832641 (rango 0) |
| Solicitudes iniciales | 30, 30, 30, 30, 30 (rango 0) | 30, 30, 30, 30, 30 (rango 0) | 30, 30, 30, 30, 30 (rango 0) |
| Bytes totales | 3174909, 3174886, 3174909, 3174909, 3174886 (rango 23) | 3175613, 3175636, 3175613, 3175613, 3175636 (rango 23) | 3175815, 3175815, 3175815, 3175815, 3175815 (rango 0) |
| Solicitudes totales | 94, 94, 94, 94, 94 (rango 0) | 94, 94, 94, 94, 94 (rango 0) | 94, 94, 94, 94, 94 (rango 0) |
| Memoria de lienzos (bytes) | 60457120, 60459764, 60047844, 59527000, 59718316 (rango 932764) | 60282524, 59410764, 59142136, 58733068, 59809732 (rango 1549456) | 59247312, 59682492, 58108216, 59040456, 59234292 (rango 1574276) |
| Memoria de imágenes (bytes) | 29098684, 29098684, 29098684, 29098684, 29098684 (rango 0) | 29098684, 29098684, 29098684, 29098684, 29098684 (rango 0) | 29098684, 29098684, 29098684, 29098684, 29098684 (rango 0) |
| Memoria de teselas (bytes) | 17035200, 17035200, 17035200, 17035200, 17035200 (rango 0) | 17035200, 17035200, 17035200, 17035200, 17035200 (rango 0) | 17035200, 17035200, 15953600, 17035200, 17035200 (rango 1081600) |
| Heap (bytes) | 5327344, 5369920, 5335704, 5350852, 5334268 (rango 42576) | 4673376, 5345504, 5357712, 5346348, 5325580 (rango 684336) | 4700228, 5353392, 5030456, 4667968, 5332772 (rango 685424) |
| Poses de la danta en caché | 112, 113, 107, 105, 102 (rango 11) | 122, 112, 107, 105, 117 (rango 17) | 108, 113, 103, 105, 108 (rango 10) |

### Valores por corrida, caché caliente

| Medida | main | PR c626216 | nueva |
|---|---|---|---|
| Hasta habilitar Jugar (ms) | 234.4, 235.4, 233.2, 237.5, 244.1 (rango 10.9) | 239.8, 232.9, 232.7, 241.9, 238.3 (rango 9.2) | 238.6, 238.8, 241.2, 240.3, 235.3 (rango 5.9) |
| Hasta habilitar Jugar, 2.ª sesión (ms) | 234.1, 228.8, 234.4, 233.4, 246.9 (rango 18.1) | 238.3, 240.4, 234.3, 234.9, 233.5 (rango 6.9) | 234.2, 244.1, 240.6, 237.5, 233.1 (rango 11) |
| Vida libre directa: primer cuadro (ms) | 160.6, 162.2, 164.6, 161.6, 166 (rango 5.4) | 165, 162.9, 162, 162.4, 163.7 (rango 3) | 160.7, 162.4, 161.6, 163.6, 121.8 (rango 41.8) |
| Vida libre directa: escena completa (ms) | 828, 814, 812.8, 832.1, 836.6 (rango 23.8) | 832.8, 858.8, 843.5, 834.9, 837 (rango 26) | 846.1, 840, 827.1, 827.6, 542.9 (rango 303.2) |
| Vida libre: respuesta de la palanca (ms) | 281.5, 269.9, 270, 275.1, 276.3 (rango 11.6) | 273.6, 276.8, 240.6, 266.2, 279.4 (rango 38.8) | 277.3, 270.4, 274.1, 274.6, 133.2 (rango 144.1) |
| Teclado desde Jugar (ms) | 176.6, 129.3, 143.6, 126.5, 143.8 (rango 50.1) | 141.4, 159.1, 112.7, 142.9, 159.4 (rango 46.7) | 126.3, 159.1, 142.9, 142.6, 142.9 (rango 32.8) |
| Aventura: primer cuadro (ms) | 86.8, 88.2, 86.9, 86.8, 86.5 (rango 1.7) | 86.9, 87.1, 88.2, 87.1, 87.5 (rango 1.3) | 87.4, 87.4, 87.2, 89, 88.3 (rango 1.8) |
| Control táctil desde Jugar (ms) | 314.1, 314.6, 298.1, 313.9, 313.7 (rango 16.5) | 291.4, 307.5, 308.8, 291.4, 341 (rango 49.6) | 308.9, 308.1, 311.7, 292, 308 (rango 19.7) |
| Aventura: respuesta de la palanca (ms) | 97.8, 98, 95.6, 108.2, 96.1 (rango 12.6) | 87.9, 103.3, 88.3, 88.5, 103.8 (rango 15.9) | 103.6, 92.2, 94.5, 91.2, 103.6 (rango 12.4) |
| Primer reto desde Álbum (ms) | 274.8, 275.2, 274.5, 273.8, 274.6 (rango 1.4) | 275.4, 275.2, 274.9, 274.9, 274.9 (rango 0.5) | 274.7, 274.1, 274.8, 271, 273.9 (rango 3.8) |
| Reto desde su botón (ms) | 50.2, 50.9, 50, 50, 50.4 (rango 0.9) | 51, 50.8, 50, 50.8, 50.7 (rango 1) | 50.3, 50.2, 50.1, 50.4, 49.7 (rango 0.7) |
| Desafío de fotos (ms) | 31.5, 32.1, 31.6, 31.6, 31.6 (rango 0.6) | 31.9, 31.7, 31.7, 31.7, 31.7 (rango 0.2) | 31.9, 31.7, 31.9, 31.7, 31.8 (rango 0.2) |
| Primera actividad (ms) | 86.3, 75.9, 75.8, 87.8, 89.8 (rango 14) | 76, 77.6, 82.7, 88.2, 79.5 (rango 12.2) | 76.4, 71.8, 98.2, 83.4, 88.6 (rango 26.4) |
| Cuadro mediana (ms) | 33.4, 33.3, 33.3, 33.3, 33.3 (rango 0.1) | 33.4, 33.4, 33.3, 33.3, 33.3 (rango 0.1) | 33.3, 33.3, 33.4, 33.4, 33.3 (rango 0.1) |
| Cuadro p95 (ms) | 183.4, 200, 183.4, 183.2, 200 (rango 16.8) | 200, 200, 183.3, 199.9, 200 (rango 16.7) | 183.3, 200, 200, 183.4, 200 (rango 16.7) |
| Cuadros largos > 50 ms | 28, 27, 27, 27, 25 (rango 3) | 24, 25, 25, 25, 25 (rango 1) | 28, 26, 24, 25, 20 (rango 8) |
| Cuadros del recorrido | 103, 98, 106, 110, 98 (rango 12) | 98, 101, 111, 102, 103 (rango 13) | 119, 101, 110, 109, 113 (rango 18) |
| pintar mediana (ms) | 3.5, 3.5, 2.7, 3.3, 3.6 (rango 0.9) | 3.6, 3.6, 3.3, 3.5, 3.5 (rango 0.3) | 2, 3.5, 3.2, 3.3, 3.2 (rango 1.5) |
| pintar p95 (ms) | 116.8, 119.9, 120, 114.3, 122.5 (rango 8.2) | 122.6, 119.2, 114.3, 119.9, 119.4 (rango 8.3) | 115.5, 121.4, 115.6, 115.2, 122.9 (rango 7.7) |
| Bytes iniciales | 0, 0, 0, 0, 0 (rango 0) | 0, 0, 0, 0, 0 (rango 0) | 0, 0, 0, 0, 0 (rango 0) |
| Solicitudes iniciales | 29, 29, 29, 29, 29 (rango 0) | 29, 29, 29, 29, 29 (rango 0) | 29, 29, 29, 29, 29 (rango 0) |
| Bytes totales | 659214, 659237, 659214, 659214, 659214 (rango 23) | 659214, 659237, 659214, 659214, 659214 (rango 23) | 659237, 659214, 659237, 659214, 659214 (rango 23) |
| Solicitudes totales | 56, 56, 56, 56, 56 (rango 0) | 56, 56, 56, 56, 56 (rango 0) | 56, 56, 56, 56, 56 (rango 0) |
| Memoria de lienzos (bytes) | 60121744, 59265396, 59569276, 59443356, 57928204 (rango 2193540) | 59316124, 58769296, 58892876, 58823496, 59153104 (rango 546828) | 59750988, 58682900, 59350244, 59848980, 59299728 (rango 1166080) |
| Memoria de imágenes (bytes) | 29098684, 29098684, 29098684, 29098684, 29098684 (rango 0) | 29098684, 29098684, 29098684, 29098684, 29098684 (rango 0) | 29098684, 29098684, 29098684, 29098684, 29098684 (rango 0) |
| Memoria de teselas (bytes) | 17035200, 17035200, 17035200, 17035200, 15953600 (rango 1081600) | 17035200, 17035200, 17035200, 17035200, 17035200 (rango 0) | 17035200, 17035200, 17035200, 17035200, 17035200 (rango 0) |
| Heap (bytes) | 5391708, 5390536, 5351776, 5004420, 4988616 (rango 403092) | 5375400, 5358820, 5352004, 5370512, 5322008 (rango 53392) | 5384972, 5367592, 5374500, 5402244, 5348932 (rango 53312) |
| Poses de la danta en caché | 105, 95, 100, 98, 93 (rango 12) | 103, 99, 98, 98, 100 (rango 5) | 110, 100, 105, 107, 106 (rango 10) |

