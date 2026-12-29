# Fluidez de Vida libre: tanda corregida

Base: `1a858ce106c9fadb0f3a27c7f3df5317e246b4d2`. Candidata medida: `db37e29b3327beb2058a7ff69ce48b684bf11e80`.
La tanda original se conserva en la carpeta superior y no se mezcla con esta.

## Correcciones

- `escenario()` controla `consultadas`. `reiniciarMosaico()` solo restablece `mosaico.usadas` y `mosaico.listas`. Si en un mundo grande el registro no es el vigente, se recompone todo.
- `tools/rendimiento-explora.mjs` alterna A-B y B-A y verifica el orden al terminar. El ensayo de carga conserva su propia alternancia.
- `tools/comparar-cuadros.mjs` separa los fallos de la prueba de las diferencias de píxeles.
- El recorrido tardío usa ahora el capítulo `senderos` para el capítulo 2.
- La comparación visual espera las promesas de `pintarInsignia` y agrega las insignias provisionales.

## Entorno

Emulación en Chromium 131.0.6778.33 sin interfaz. CPU Intel Xeon de 4 núcleos, Linux 6.12, Node 22.24.0. Sin GPU: lienzo 2D, composición y rasterización por software. Perfil 390 × 844, DPR 2, táctil, 8 Mbit/s de bajada, 2 Mbit/s de subida y 40 ms de latencia. No hubo un Android físico. La medición principal empezó el 29/12/2026 a las 11:49 (UTC-6).

## Comandos

```bash
git worktree add /tmp/partida 1a858ce106c9fadb0f3a27c7f3df5317e246b4d2
npm run build
npm test
node tools/transicion-explora.mjs /tmp/partida .
node tools/mosaico-explora.mjs .
node tools/navegador-explora.test.mjs . --base=/tmp/partida
node tools/visual-explora.mjs /tmp/partida . --tamanos=320x568,568x320,390x844,844x390,1024x768
node tools/poses-explora.mjs /tmp/partida .
node tools/recorrido-tardio-explora.mjs /tmp/partida . --tamanos=320x568,568x320,390x844,844x390,1024x768
node tools/recorrido-tardio-explora.mjs /tmp/partida . --control
node tools/rendimiento-explora.mjs base=/tmp/partida nueva=. --corridas=10 --salida=mediciones.json
node tools/orden-explora.mjs mediciones.json
node tools/carga-explora.mjs base=/tmp/partida nueva=. --corridas=10 --salida=carga.json
node tools/palanca-explora.mjs base=/tmp/partida nueva=. --corridas=2 --salida=palanca-fria.json
node tools/palanca-explora.mjs base=/tmp/partida nueva=. --corridas=1 --modo=caliente --salida=palanca-caliente.json
node tools/control-palanca-explora.mjs . --salida=control-palanca.json
```

## Pruebas

- `npm test`: 293 pruebas correctas. Carga inicial calculada: 916 477 de 921 600 bytes.
- Navegador: 55 pruebas correctas.
- Visual: 0 diferencias en 1300 cuadros (los 1265 anteriores y 35 de insignias provisionales).
- Poses de la danta: 0 diferencias en 264.
- Diagnóstico del mosaico: `robleAdulto` no recompone y `pastoParque` sí.
- Transiciones: 2 composiciones en las tres transiciones, igual que la base, con los mismos píxeles. La llegada del cielo recompone.
- Recorrido tardío: 0 diferencias y 0 fallas en 679 cuadros y teselas. Control negativo: 92 diferencias y 0 fallas.

## Medición principal

Diez corridas por versión y caché. Cada versión empezó cinco parejas en cada caché. `mas50` y `mas100` son porcentajes de intervalos. Los reinicios cuentan solo los del mundo grande.

### Caché fría

| Métrica | Base: mediana (mín–máx) | Nueva: mediana (mín–máx) | Diferencia |
|---|---|---|---|
| bytesInicial | 832641 (832641–832641) | 833216 (833216–833216) | +575 (+0.1 %) |
| solicitudesInicial | 30 (30–30) | 30 (30–30) | 0 (0.0 %) |
| bytesTotal | 3175838 (3175815–3175838) | 3176390 (3176390–3176413) | +552 (+0.0 %) |
| solicitudesTotal | 94 (94–94) | 94 (94–94) | 0 (0.0 %) |
| jugar | 1023.2 (964.8–1055.5) | 1026.2 (1017.5–1057.7) | +3 (+0.3 %) |
| jugar2 | 1021.2 (1010.2–1067.4) | 1023.3 (1015–1026.4) | +2 (+0.2 %) |
| vidaPrimerCuadro | 161.0 (158.5–182.4) | 161.5 (113.4–163.8) | +0.5 (+0.3 %) |
| vidaEscenaCompleta | 3080.6 (2679.3–3175.7) | 2996.8 (2835.2–3066.9) | -83.8 (-2.7 %) |
| tactilVida | 249.6 (214–279.1) | 258.6 (247.2–282.5) | +9 (+3.6 %) |
| teclado | 144.4 (108.9–175.7) | 142.8 (112.2–176.2) | -1.6 (-1.1 %) |
| aventuraPrimerCuadro | 88.5 (86.7–93) | 87.9 (59.6–92.1) | -0.6 (-0.7 %) |
| tactil | 259.5 (241.7–276.6) | 258.3 (187.8–277.3) | -1.2 (-0.5 %) |
| respuestaPalanca | 91.9 (89.6–121) | 90.8 (85–108.2) | -1.1 (-1.2 %) |
| reto | 270.1 (267.8–288.4) | 270.4 (256.3–285.5) | +0.3 (+0.1 %) |
| retoDesdeBoton | 47.7 (47.4–67.6) | 48.0 (47.5–64.4) | +0.3 (+0.7 %) |
| retoFotos | 629.0 (620–638.3) | 635.0 (613.9–637.7) | +6 (+1.0 %) |
| actividad | 128.8 (109.4–149.2) | 131.5 (125.7–155.4) | +2.7 (+2.1 %) |
| cuadroMediana | 33.3 (33.3–33.4) | 33.3 (33.3–33.4) | 0 (-0.1 %) |
| cuadroP95 | 200 (183.4–233.3) | 183.4 (183.3–216.7) | -16.6 (-8.3 %) |
| cuadrosLargos | 25.5 (22–27) | 27 (25–30) | +1.5 (+5.9 %) |
| cuadros | 100.5 (98–119) | 107.5 (105–117) | +7 (+7.0 %) |
| pintarMediana | 3.6 (2.5–3.8) | 3.5 (2.5–3.6) | -0.1 (-3.5 %) |
| pintarP95 | 120.8 (118.2–124.7) | 117.5 (114.8–120.5) | -3.3 (-2.7 %) |
| lienzos | 59699038 (58312676–61788828) | 59307130 (58174464–60757660) | -391908 (-0.7 %) |
| imagenes | 29098684 (29098684–29098684) | 29098684 (29098684–29098684) | 0 (0.0 %) |
| teselas | 17035200 (17035200–17035200) | 17035200 (15953600–17035200) | 0 (0.0 %) |
| heap | 5319700 (4841252–5360744) | 5147886 (5035496–5419748) | -171814 (-3.2 %) |
| poses | 112.5 (95–159) | 110 (105–142) | -2.5 (-2.2 %) |
| mas50 | 25.4 (18.5–26.7) | 24.6 (23.1–28.0) | -0.7 (-2.8 %) |
| mas100 | 15.1 (10.1–16.3) | 11.3 (8.5–12.1) | -3.8 (-25.3 %) |
| reiniciosEntrada | 15.5 (15–17) | 12 (10–14) | -3.5 (-22.6 %) |
| reiniciosRecorrido | 15 (14–15) | 12 (11–13) | -3 (-20.0 %) |
| reiniciosTotal | 53 (50–58) | 49.5 (47–52) | -3.5 (-6.6 %) |

p95 agrupado: base 200 ms (1023 cuadros), nueva 183.4 ms (1091 cuadros).
p95 por recorrido: base 183.4, 199.9, 200, 183.4, 200, 216.7, 233.3, 200, 216.7, 200; nueva 200, 216.7, 200, 200, 183.3, 183.3, 183.4, 183.3, 183.3, 183.3.

### Caché caliente

| Métrica | Base: mediana (mín–máx) | Nueva: mediana (mín–máx) | Diferencia |
|---|---|---|---|
| bytesInicial | 0 (0–0) | 0 (0–0) | 0 (n/a) |
| solicitudesInicial | 29 (29–29) | 29 (29–29) | 0 (0.0 %) |
| bytesTotal | 659214 (659214–659237) | 659214 (659214–659237) | 0 (0.0 %) |
| solicitudesTotal | 56 (56–56) | 56 (56–56) | 0 (0.0 %) |
| jugar | 237.3 (232.9–252.2) | 237.8 (230–244.2) | +0.5 (+0.2 %) |
| jugar2 | 237.0 (173.4–244) | 235.6 (229.6–240.7) | -1.4 (-0.6 %) |
| vidaPrimerCuadro | 161.7 (153.2–165.2) | 161.8 (159.7–165.5) | +0.1 (+0.1 %) |
| vidaEscenaCompleta | 844.1 (828.8–882.3) | 776.4 (753.4–800.1) | -67.7 (-8.0 %) |
| tactilVida | 276.2 (204.7–280) | 277.1 (273.4–284.9) | +0.9 (+0.3 %) |
| teclado | 143.2 (111.2–240.3) | 147.1 (109.9–160.1) | +3.9 (+2.7 %) |
| aventuraPrimerCuadro | 87.9 (85.9–88.6) | 87.9 (87.4–89.8) | 0 (-0.0 %) |
| tactil | 308.3 (289.2–341.2) | 307.8 (291.5–323.6) | -0.4 (-0.1 %) |
| respuestaPalanca | 91.1 (83.7–95.1) | 91.4 (87.8–104.3) | +0.3 (+0.3 %) |
| reto | 274.7 (274–278.6) | 275.1 (274.2–276) | +0.4 (+0.1 %) |
| retoDesdeBoton | 50.8 (50.6–51.9) | 50.9 (49.7–51.8) | +0.1 (+0.1 %) |
| retoFotos | 31.8 (31.3–32) | 31.8 (31.3–31.9) | 0 (0.0 %) |
| actividad | 76.2 (67.1–90.5) | 83 (75.5–93.4) | +6.8 (+8.9 %) |
| cuadroMediana | 33.3 (33.3–33.4) | 33.3 (33.3–33.3) | +0 (+0.0 %) |
| cuadroP95 | 191.7 (166.6–233.3) | 191.7 (166.7–200) | +0 (+0.0 %) |
| cuadrosLargos | 25 (20–27) | 26 (23–28) | +1 (+4.0 %) |
| cuadros | 104 (97–145) | 111.5 (106–120) | +7.5 (+7.2 %) |
| pintarMediana | 2.9 (1.8–3.9) | 1.9 (1.8–3.7) | -1 (-35.0 %) |
| pintarP95 | 118.6 (91.7–125.2) | 116.4 (113.9–123.2) | -2.2 (-1.9 %) |
| lienzos | 58684690 (57541144–61411340) | 58817032 (57352856–60723848) | +132342 (+0.2 %) |
| imagenes | 29098684 (29098684–29098684) | 29098684 (29098684–29098684) | 0 (0.0 %) |
| teselas | 17035200 (15953600–17035200) | 17035200 (15953600–17035200) | 0 (0.0 %) |
| heap | 5391716 (5010520–5425352) | 5350240 (5080920–5446468) | -41476 (-0.8 %) |
| poses | 99 (86–139) | 102.5 (97–125) | +3.5 (+3.5 %) |
| mas50 | 24.4 (13.8–26) | 23.5 (19.5–25) | -0.9 (-3.8 %) |
| mas100 | 13.5 (7.6–15.7) | 10.8 (9.2–12.3) | -2.8 (-20.5 %) |
| reiniciosEntrada | 3 (3–3) | 2 (2–2) | -1 (-33.3 %) |
| reiniciosRecorrido | 15 (12–15) | 12 (11–13) | -3 (-20.0 %) |
| reiniciosTotal | 45.5 (43–50) | 40 (38–41) | -5.5 (-12.1 %) |

p95 agrupado: base 183.4 ms (1126 cuadros), nueva 183.4 ms (1122 cuadros).
p95 por recorrido: base 200, 166.6, 183.3, 200, 183.4, 200, 183.3, 183.4, 233.3, 199.9; nueva 166.7, 200, 200, 183.4, 200, 200, 200, 183.3, 183.4, 183.3.

## Ensayo de carga al entrar

| Caché | Medida | Base | Nueva | Diferencia |
|---|---|---|---|---|
| fria | Reinicios del mosaico | 16 (15–17) | 12 (10–12) | -4 (-25.0 %) |
| fria | Teselas compuestas | 583 (543–613) | 438 (373–443) | -145 (-24.9 %) |
| fria | Tiempo componiendo teselas (ms) | 822.4 (738.1–924.9) | 679.4 (619.9–822.6) | -143 (-17.4 %) |
| fria | Cuadros presentados | 52 (49–69) | 58 (55–60) | +6 (+11.5 %) |
| fria | Cuadro p95 (ms) | 166.7 (150–166.8) | 166.7 (150–183.4) | 0 (-0.0 %) |
| fria | Intervalos > 50 ms (%) | 42.3 (31.9–46.9) | 40.9 (36.2–46.6) | -1.4 (-3.4 %) |
| fria | Intervalos > 100 ms (%) | 31.4 (18.8–34.7) | 20.7 (15–21.8) | -10.7 (-34.2 %) |
| caliente | Reinicios del mosaico | 3 (3–3) | 2 (2–2) | -1 (-33.3 %) |
| caliente | Teselas compuestas | 113 (113–113) | 78 (76–78) | -35 (-31.0 %) |
| caliente | Tiempo componiendo teselas (ms) | 220.7 (198.0–227.3) | 180.7 (158.9–183.8) | -39.9 (-18.1 %) |
| caliente | Cuadros presentados | 27 (26–39) | 28 (28–29) | +1 (+3.7 %) |
| caliente | Cuadro p95 (ms) | 150 (150.0–166.6) | 150 (149.9–166.6) | 0 (0.0 %) |
| caliente | Intervalos > 50 ms (%) | 24.5 (12.8–33.3) | 25 (17.2–35.7) | +0.5 (+2.0 %) |
| caliente | Intervalos > 100 ms (%) | 11.1 (7.7–11.5) | 7.1 (6.9–10.7) | -4 (-35.7 %) |

## Palanca (ms)

Cada combinación cubre ambos lados y los modos Peques y Grandes. En la condición completa se confirmó que la escena estuviera completa. El gesto `fuera` movió la danta desde `pointerdown`.

| Caché | Gesto | Momento | Versión | Toque → dibujo | Presentación | Espera down | Espera útil | Recepción → danta | Envío down | Envío move | Teselas |
|---|---|---|---|---|---|---|---|---|---|---|---|
| fria | centro | entrada | base | 273.2 | 301.7 | 123.3 | 127.6 | 0.9 | 126.8 | 129.1 | 0 |
| fria | centro | completa | base | 253 | 284.5 | 112.8 | 115.4 | 0.7 | 116.1 | 117.5 | 0 |
| fria | fuera | entrada | base | 154 | 180.7 | 124.6 | 125.1 | 0.6 | 127.1 | — | 0 |
| fria | fuera | completa | base | 132.8 | 164.3 | 113.3 | 113.9 | 0.7 | 116.3 | — | 2 |
| fria | centro | entrada | nueva | 271.1 | 300.1 | 122.3 | 125.1 | 0.9 | 128.2 | 126.6 | 0 |
| fria | centro | completa | nueva | 256.3 | 289.9 | 113.8 | 116.8 | 0.7 | 117.2 | 119.7 | 0 |
| fria | fuera | entrada | nueva | 150.1 | 178.1 | 123.5 | 124 | 0.7 | 126.4 | — | 0 |
| fria | fuera | completa | nueva | 116.8 | 149.7 | 97.9 | 98.5 | 0.7 | 99.5 | — | 2 |
| caliente | centro | entrada | base | 381.8 | 411.4 | 237.8 | 119.4 | 0.8 | 239.9 | 122.4 | 37 |
| caliente | centro | completa | base | 258.9 | 291.1 | 116.2 | 117.5 | 0.7 | 119.8 | 119.8 | 2 |
| caliente | fuera | entrada | base | 262.7 | 293.9 | 239 | 239.6 | 0.6 | 240.8 | — | 37 |
| caliente | fuera | completa | base | 138.8 | 174.3 | 116.5 | 117.1 | 0.7 | 118.4 | — | 2 |
| caliente | centro | entrada | nueva | 380.9 | 410.1 | 238.5 | 120.1 | 0.8 | 240.6 | 122.9 | 37 |
| caliente | centro | completa | nueva | 257.7 | 284 | 115.8 | 115.1 | 0.7 | 120.6 | 116.7 | 2 |
| caliente | fuera | entrada | nueva | 256.3 | 285 | 235.6 | 236.3 | 0.6 | 237.6 | — | 37 |
| caliente | fuera | completa | nueva | 137.7 | 174 | 116.8 | 117.4 | 0.6 | 120.9 | — | 2 |

Control de la espera de `pointerdown`: 100,7 ms con el dibujo normal, 9,7 ms sin dibujar y 1,3 ms con el bucle detenido. En una traza de 1 s, la fase de pintado del navegador ocupó 848 ms. Esto vincula la demora con el dibujo del cuadro en este entorno sin GPU.
