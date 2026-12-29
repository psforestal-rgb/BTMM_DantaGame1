# Fluidez de Vida libre

> Tanda original, conservada como referencia. Su medición principal ejecutó siempre la base primero. La tanda corregida está en [corregido/README.md](corregido/README.md).

Punto de partida: `1a858ce106c9fadb0f3a27c7f3df5317e246b4d2`. Código probado: `4aab9cf27a1f6d3325882d801944038cd164dc6c`.

## Diagnóstico

En Chromium se repitieron las cantidades del ensayo en Node. Con `robleAdulto` en x=78 y x=80,5 se recompusieron 35 teselas visibles idénticas y las 71 teselas con vecinas coincidieron. En x=91,9 cambió el cuadro y no las teselas, y omitir la recomposición dio el mismo cuadro. Con `pastoParque` cambiaron 15 de 35 teselas y omitir la recomposición dejó un cuadro distinto. No se dispuso del ZIP de evidencia.

## Corrección

`escenario` y `pintarGrupo` registran las claves de arte que consultan el cielo, el borde y cada tesela, incluidas las vecinas, las pasadas sobre el lienzo nulo y las imágenes pendientes que usaron un reemplazo. Solo se guardan nombres de claves. Si llega arte que no está en ese conjunto, se vuelve a pintar sin recomponer. Se recompone todo cuando no hay teselas registradas, cuando falta una imagen que el mosaico usó o cuando no se conoce el aviso.

Un primer ensayo que conservaba cualquier mosaico cambió 5 de 138 cuadros del recorrido con carga tardía. La causa está en el mosaico original: una misma tesela varía unos pocos niveles según el bloque en que se compuso. Por eso la corrección solo conserva el mosaico si las teselas visibles salieron del mismo bloque que compondría uno nuevo, y suelta las vecinas para que se anticipen igual que antes.

Registrar las dependencias cuesta alrededor de 0,1 ms por tesela y guarda unas 46 claves. Una recomposición completa cuesta entre 157 y 220 ms.

## Comandos

```bash
git worktree add /tmp/partida 1a858ce106c9fadb0f3a27c7f3df5317e246b4d2
npm run build
npm test
node tools/mosaico-explora.mjs /tmp/partida
node tools/mosaico-explora.mjs .
node tools/navegador-explora.test.mjs . --base=/tmp/partida
node tools/visual-explora.mjs /tmp/partida . --tamanos=320x568,568x320,390x844,844x390,1024x768
node tools/recorrido-tardio-explora.mjs /tmp/partida . --tamanos=320x568,568x320,390x844,844x390,1024x768
node tools/recorrido-tardio-explora.mjs /tmp/partida . --control
node tools/rendimiento-explora.mjs base=/tmp/partida nueva=. --corridas=10 --salida=mediciones.json
node tools/carga-explora.mjs base=/tmp/partida nueva=. --corridas=10 --salida=carga.json
node tools/palanca-explora.mjs base=/tmp/partida nueva=. --corridas=3 --salida=palanca.json
```

## Validación

- `npm test`: 286 pruebas correctas. Carga inicial calculada: 916 463 de 921 600 bytes. Memoria común: 24 477 056 bytes.
- Navegador: 55 pruebas correctas.
- Comparación visual: 0 diferencias en 1265 cuadros.
- Recorrido con carga tardía: 0 diferencias en 679 cuadros y teselas. El control sin actualización del fondo detectó 93 diferencias.

## Mediciones

Emulación en Chromium 131.0.6778.33 sin GPU, 390 × 844, DPR 2, 8 Mbit/s y 40 ms. No hubo un Android físico.

### Caché fría

| Medida | Base: mediana (mín–máx) | Nueva: mediana (mín–máx) | Diferencia |
|---|---|---|---|
| Jugar (ms) | 1019.5 (958.2–1044) | 1022.0 (1019.3–1073) | +2.5 (+0.2 %) |
| Vida libre: primer cuadro (ms) | 164.3 (113.8–200.2) | 163.5 (134.9–167.4) | -0.7 (-0.4 %) |
| Escena completa (ms) | 3203.8 (2893.2–3343.3) | 3031.2 (2580.3–3169.1) | -172.6 (-5.4 %) |
| Palanca en Vida libre (ms) | 251.5 (134.7–284) | 275.9 (139.3–286.1) | +24.4 (+9.7 %) |
| Control táctil desde Jugar (ms) | 258.6 (209.1–285.3) | 257.8 (238.5–290.7) | -0.7 (-0.3 %) |
| Palanca en Aventura (ms) | 92.7 (87–121.5) | 92.1 (87.9–125.4) | -0.6 (-0.6 %) |
| Teclado (ms) | 149.3 (129.7–190.9) | 142 (108.9–178.1) | -7.3 (-4.9 %) |
| Primer reto (ms) | 270.4 (255.3–309.6) | 271.3 (269.4–304.2) | +0.9 (+0.4 %) |
| Primera actividad (ms) | 143.2 (130.1–154.6) | 144.6 (126.1–155.6) | +1.5 (+1.0 %) |
| Cuadro mediana (ms) | 33.4 (33.3–33.4) | 33.3 (33.3–33.4) | -0.1 (-0.2 %) |
| Cuadro p95 (ms) | 200 (133.3–216.7) | 183.4 (183.3–233.3) | -16.6 (-8.3 %) |
| Intervalos > 50 ms (%) | 24.7 (11.3–27.8) | 25.1 (19.0–26.2) | +0.4 (+1.5 %) |
| Intervalos > 100 ms (%) | 14.7 (5.4–15.5) | 11.3 (9.9–13.1) | -3.4 (-22.9 %) |
| Cuadros por recorrido | 102.5 (97–168) | 108.5 (99–121) | +6 (+5.9 %) |
| Bytes iniciales | 832641 (832641–832641) | 833203 (833203–833203) | +562 (+0.1 %) |
| Solicitudes iniciales | 30 (30–30) | 30 (30–30) | 0 (0.0 %) |
| Bytes totales | 3175815 (3175815–3175861) | 3176400 (3176377–3176423) | +585 (+0.0 %) |
| Solicitudes totales | 94 (94–94) | 94 (94–94) | 0 (0.0 %) |
| Lienzos (bytes) | 58604416 (56430340–60933360) | 58111470 (56802716–59767888) | -492946 (-0.8 %) |
| Imágenes (bytes) | 29098684 (29098684–29098684) | 29098684 (29098684–29098684) | 0 (0.0 %) |
| Teselas (bytes) | 15953600 (15953600–17035200) | 15953600 (15953600–17035200) | 0 (0.0 %) |
| Heap (bytes) | 5043790 (4955548–5442688) | 5039486 (5001248–5745044) | -4304 (-0.1 %) |

p95 por recorrido: base 133.3, 200, 200, 200, 216.7, 199.9, 183.3, 200.1, 183.4, 200; nueva 200, 183.3, 200, 183.4, 233.3, 216.7, 183.3, 183.3, 183.4, 183.4.

### Caché caliente

| Medida | Base: mediana (mín–máx) | Nueva: mediana (mín–máx) | Diferencia |
|---|---|---|---|
| Jugar (ms) | 239.6 (181.4–249) | 243.2 (198.3–255.2) | +3.6 (+1.5 %) |
| Vida libre: primer cuadro (ms) | 163.8 (140.1–168.1) | 164.3 (161.2–172.8) | +0.5 (+0.3 %) |
| Escena completa (ms) | 857.3 (838.3–877.5) | 794.5 (767.1–814.8) | -62.8 (-7.3 %) |
| Palanca en Vida libre (ms) | 276.6 (232.9–281) | 281.8 (236.8–288.6) | +5.2 (+1.9 %) |
| Control táctil desde Jugar (ms) | 324.4 (273.8–342) | 307.2 (221.6–346.9) | -17.2 (-5.3 %) |
| Palanca en Aventura (ms) | 90.8 (87.6–104.2) | 91.1 (82.7–105) | +0.3 (+0.3 %) |
| Teclado (ms) | 140.5 (127.3–192.2) | 151.4 (125.1–175.7) | +10.8 (+7.7 %) |
| Primer reto (ms) | 274.7 (238.8–292.1) | 275.1 (257.6–276.7) | +0.4 (+0.1 %) |
| Primera actividad (ms) | 82.9 (54.6–92.5) | 81 (67.9–91.9) | -1.9 (-2.3 %) |
| Cuadro mediana (ms) | 33.4 (33.3–33.4) | 33.3 (33.3–33.4) | 0 (-0.1 %) |
| Cuadro p95 (ms) | 200 (116.7–216.7) | 183.3 (166.7–233.2) | -16.7 (-8.3 %) |
| Intervalos > 50 ms (%) | 24.5 (16.1–27.6) | 23.1 (19.7–25.5) | -1.4 (-5.7 %) |
| Intervalos > 100 ms (%) | 14.4 (6.6–16.2) | 11.4 (7.9–14) | -2.9 (-20.5 %) |
| Cuadros por recorrido | 104.5 (99–137) | 111 (100–127) | +6.5 (+6.2 %) |
| Bytes iniciales | 0 (0–0) | 0 (0–0) | 0 (n/a) |
| Solicitudes iniciales | 29 (29–29) | 29 (29–29) | 0 (0.0 %) |
| Bytes totales | 659214 (659214–659237) | 659214 (659214–659214) | 0 (0.0 %) |
| Solicitudes totales | 56 (56–56) | 56 (56–56) | 0 (0.0 %) |
| Lienzos (bytes) | 57504552 (56943676–59608048) | 57932442 (56283940–58575292) | +427890 (+0.7 %) |
| Imágenes (bytes) | 29098684 (29098684–29098684) | 29098684 (29098684–29098684) | 0 (0.0 %) |
| Teselas (bytes) | 15953600 (15953600–17035200) | 15953600 (15953600–17035200) | 0 (0.0 %) |
| Heap (bytes) | 5020000 (4970868–5080736) | 5061656 (4739328–5406260) | +41656 (+0.8 %) |

p95 por recorrido: base 116.7, 200, 216.6, 183.3, 183.3, 216.7, 199.9, 216.6, 200, 200; nueva 183.3, 183.3, 233.2, 166.7, 199.9, 183.3, 183.4, 183.3, 183.4, 183.3.

### Entrada a Vida libre mientras llega el arte (4 s en frío, 1,5 s en caliente)

| Caché | Medida | Base | Nueva | Diferencia |
|---|---|---|---|---|
| fria | Reinicios del mosaico | 17 (15–17) | 11 (10–12) | -6 (-35.3 %) |
| fria | Teselas compuestas | 611 (543–613) | 403 (373–438) | -208 (-34.0 %) |
| fria | Tiempo componiendo teselas (ms) | 851.7 (795.5–1015.2) | 617.7 (539.8–676.2) | -234 (-27.5 %) |
| fria | Cuadros presentados | 49 (44–54) | 60 (58–84) | +11 (+22.4 %) |
| fria | Cuadro p95 (ms) | 166.7 (166.6–183.3) | 166.6 (100–166.7) | -0.1 (-0.1 %) |
| fria | Intervalos > 50 ms (%) | 43.5 (39.6–50) | 36.6 (26.2–44.8) | -7 (-16.0 %) |
| fria | Intervalos > 100 ms (%) | 34.7 (25.9–38.6) | 16.9 (4.8–22.0) | -17.7 (-51.1 %) |
| caliente | Reinicios del mosaico | 3 (3–3) | 2 (2–3) | -1 (-33.3 %) |
| caliente | Teselas compuestas | 113 (111–113) | 78 (76–113) | -35 (-31.0 %) |
| caliente | Tiempo componiendo teselas (ms) | 209.5 (163.6–225.0) | 170.3 (116.3–184.6) | -39.2 (-18.7 %) |
| caliente | Cuadros presentados | 27 (26–42) | 28.5 (27–48) | +1.5 (+5.6 %) |
| caliente | Cuadro p95 (ms) | 150 (83.3–166.7) | 149.9 (66.7–166.7) | -0.1 (-0.0 %) |
| caliente | Intervalos > 50 ms (%) | 20.0 (11.9–42.3) | 19.8 (6.3–28.6) | -0.2 (-0.8 %) |
| caliente | Intervalos > 100 ms (%) | 11.1 (4.8–11.5) | 7.0 (2.1–7.4) | -4.1 (-36.8 %) |

### Palanca

Tres corridas por combinación de lado, modo Peques o Grandes y momento del gesto.

| Medida (ms) | Base al entrar | Nueva al entrar | Base completa | Nueva completa |
|---|---|---|---|---|
| pointerdown → cuadro con movimiento | 267.5 | 268.8 | 243.4 | 246.5 |
| pointerdown → primer pointermove útil | 125.5 | 125.4 | 107.4 | 115.7 |
| pointermove útil → la danta se mueve | 123.5 | 122.6 | 117.5 | 116.7 |
| Dibujo de ese cuadro | 19 | 19 | 18.9 | 17.2 |
| pointerdown → presentación estimada | 297.2 | 293.7 | 273.2 | 274.2 |
| Demora de entrega de pointerdown | 121.9 | 121.8 | 104.9 | 113.3 |
| Demora de entrega de pointermove | 122.5 | 121.9 | 116.9 | 116 |

La demora está en la entrega de cada evento táctil mientras el navegador rasteriza los cuadros por software. Playwright envía `pointermove` después de que se confirma `pointerdown`, así que esa demora se paga dos veces. En los 48 gestos no hubo recomposición del mosaico. Hubo composición de teselas vecinas en 6, trabajo en reposo en 6 y decodificación de arte en 1. La diferencia de la palanca observada en la medición principal no se repitió en este desglose.
