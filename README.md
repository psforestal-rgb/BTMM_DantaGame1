# Huellas de Danta

Juego educativo en HTML sobre la danta centroamericana (*Tapirus bairdii*) y el cruce seguro en el Cerro de la Muerte, Costa Rica.

[**Jugar a Huellas de Danta · Explora el Cerro**](https://psforestal-rgb.github.io/BTMM_DantaGame1/jugar/) · [Página principal](https://psforestal-rgb.github.io/BTMM_DantaGame1/) · [Guardaparques](https://psforestal-rgb.github.io/BTMM_DantaGame1/#guardaparques) · [Guía de Explora](./explora/README.md)

## Cómo jugar a Explora el Cerro

1. Elegí **Peques** o **Grandes**. Entrá en **Aventura** para avanzar por capítulos o en **Vida libre** para recorrer el Cerro a tu ritmo.
2. Arrastrá la palanca de la esquina inferior derecha para caminar. Alejala del centro para acelerar y soltala para parar.
3. Entrá en **Ajustes y ayuda** desde la portada o la pausa. En **Control de movimiento**, elegí **Izquierda**, **Derecha** o **Tocar**. También funcionan las flechas y WASD.
4. Acercate a los objetivos del bosque. El hocico da pistas. Activá los binoculares y tocá una especie para observarla.
5. Abrí el **Álbum** para consultar tus láminas, resolver los cuatro retos de las guardaparques, ver tus insignias y revisar tus postales. En **Mi danta** podés cambiar de accesorio.

## Dos formas de recorrer el Cerro

**Aventura** incluye siete capítulos con una actividad en cada uno. En **Rutas** también podés elegir la ruta extra *Jardinera del bosque*.

**Vida libre** conecta el robledal, los senderos, el puesto, la turbera, el páramo, la carretera y el poblado. En **Pausa → Ver el mapa** podés escoger un destino o iniciar el **Paseo guiado**. El recorrido sale del puesto, llega al poblado, vuelve por el robledal y termina en el puesto. Para retomar el control, tocá **Detener el paseo**. En **Ajustes y ayuda** podés activar o desactivar el ciclo de día y noche, la lluvia y el viento.

La portada y el enlace directo comparten el avance en el mismo navegador, perfil y dispositivo si el almacenamiento local está disponible. Para reanudar una caminata, entrá en **Vida libre → Retomar**. Si habías dejado un paseo guiado en curso, elegí **Seguir el paseo**. El avance de Aventura se conserva por separado.

## Versiones anteriores

También están en **Ajustes y ayuda → Versiones anteriores**.

- [Huellas de Danta · Aventura en el Cerro de la Muerte, v9](https://psforestal-rgb.github.io/BTMM_DantaGame1/versions/v9-huellas-de-danta/)
- [Danta Crossing · El bosque florece, Kawaii 7](https://psforestal-rgb.github.io/BTMM_DantaGame1/versions/v7-danta-crossing-kawaii7/)
- [Danta · Cruce del Bosque](https://psforestal-rgb.github.io/BTMM_DantaGame1/versions/v1-cruce-del-bosque/)

### Cómo jugar a la v9

1. Abrí la v9 desde Versiones anteriores.
2. Elige si tu danta es hembra o macho, y el nivel **Peques** o **Grandes**.
3. Pulsa **Aventura**.
4. Muévete con la palanca táctil, arrastrando el paisaje, o con las flechas / WASD.
5. Busca alimento, cruza la carretera con cuidado y avanza por los capítulos del Cerro.

Si nadie toca la pantalla, el ratón ni el teclado durante 30 segundos de juego, la partida se pausa y se guarda sola; basta tocar **Continuar** para seguir. Mantener el dedo en la palanca o una flecha pulsada cuenta como juego activo.

Para retomar la aventura, usa **Pausa → Guardar y salir** y luego **Continuar partida** en el mismo navegador y dispositivo. Si aparece un aviso de que la partida solo está en la pestaña, mantenla abierta hasta poder guardarla.

## Historial de versiones

1. **v1 · Danta: Cruce del Bosque** (julio 2026). Prototipo PWA con Mamá Danta, crías y pasos de fauna. Archivado en `versions/v1-cruce-del-bosque/`.
2. **Kawaii 7 · Danta Crossing · El bosque florece** (noviembre 2026). Juego autónomo con modo peques, paso de fauna y evaluación de Z.ai. Archivado en `versions/v7-danta-crossing-kawaii7/`.
3. **v9 · Huellas de Danta · Aventura en el Cerro de la Muerte** (noviembre 2026). Exploración por ecosistemas, capítulos, mapa y actividades del bosque. Se conserva en `versions/v9-huellas-de-danta/`.
4. **Explora el Cerro** (diciembre 2026). Edición principal con siete ambientes conectados, paseo guiado, guardaparques animadas, actividades de observación, cantos de aves, fotografías, álbum y palanca configurable.

## Estructura del repositorio

```text
index.html                 portada de Explora en GitHub Pages
jugar/index.html           acceso directo al mismo juego
explora/                   código, recursos y entrada de Explora
versions/v9-huellas-de-danta/  v9 completa
src/original.html          base de Huellas de Danta usada por el compilador
build/build.py             compilador de v9
build/patches.py           sustituciones exactas sobre el original
build/mods/                módulos v9 (mundo, interfaz, sonido, bucle)
tools/                     pruebas de lógica, caché y navegador
versions/                  juegos anteriores con caché propia para la PWA de julio
docs/revision-v9.md         revisión técnica de diciembre de 2026
docs/contrato-arte.md       contrato técnico del arte para el rediseño de Explora
docs/arquitectura-capitulos.md  orden de Aventura, Vida libre continua, partidas por id y escenas por capas
docs/evaluacion-kawaii7/   informe de Z.ai sobre Kawaii 7
docs/arquitectura-v1/      notas de la PWA de julio 2026
sw.js                      limpia el service worker antiguo de la PWA
```

## Actualizar la página principal

Editá los recursos en `explora/`. Ejecutá `npm run build` después de cambiar el HTML, los guiones o los estilos. Guardá las tres entradas que genera el proceso en `explora/index.html`, `index.html` y `jugar/index.html`. Todas cargan el mismo conjunto de recursos. Cada guion y hoja de estilo lleva una versión que cambia con su contenido para que el navegador pida el archivo actualizado. Ejecutá `npm test` y probá el sitio localmente con `python3 -m http.server 8080` desde la raíz.

## Reconstruir la v9 archivada

Hace falta Python 3. El original no se edita a mano: el compilador aplica los parches y escribe el HTML autónomo.

```bash
python3 build/build.py --publish
```

Eso genera `build/dist/Huellas_de_Danta.html` y copia el mismo archivo a `versions/v9-huellas-de-danta/index.html`. Sin `--publish`, solo se actualiza la carpeta `build/dist/`.

Para revisar la sintaxis del juego compilado:

```bash
node --check build/dist/game.js
```

## Pruebas

Con Node.js 18 o posterior, ejecuta las pruebas de lógica sobre Explora, la v9 y los dos service workers. No requieren instalar paquetes.

```bash
npm test
```

Para verificar la interfaz de v9 con Playwright puedes usar estos comandos. Si tienes Chrome en una ruta personalizada, defínela en `CHROME_PATH`.

```bash
npm install
npx playwright install chromium
npm run smoke
node tools/run.mjs versions/v9-huellas-de-danta/index.html /tmp/danta 892 412 tools/t_basic.mjs
node tools/run.mjs versions/v9-huellas-de-danta/index.html /tmp/danta-vertical 390 844 tools/t_exit.mjs
```

La [revisión técnica de la v9](./docs/revision-v9.md) detalla los cambios, las pruebas realizadas y sus límites.

## Evaluación de Kawaii 7

- [Portada del informe](./docs/evaluacion-kawaii7/portada.html)
- [Informe PDF de Z.ai](./docs/evaluacion-kawaii7/informe-zai-kawaii7.pdf)

## Publicar en GitHub Pages

1. En GitHub, abre `Settings` > `Pages`.
2. En `Build and deployment`, elige `Deploy from a branch`.
3. Usa la rama `main` y la carpeta `/ (root)`.

La página queda en:

```text
https://psforestal-rgb.github.io/BTMM_DantaGame1/
```

El archivo `.nojekyll` evita el procesamiento de Jekyll. El `sw.js` de la raíz desregistra el service worker de la PWA de julio 2026 para que el navegador cargue el `index.html` actual.

## Medir y probar Explora en el navegador

Estas herramientas usan Chromium de Playwright y un servidor local que imita a GitHub Pages. Necesitan `npm install` y OpenSSL. `../base` es una copia de la versión anterior.

```bash
node tools/rendimiento-explora.mjs ../base . --corridas=5 --salida=/tmp/rendimiento.json
node tools/visual-explora.mjs ../base . --salida=/tmp/visual
node tools/navegador-explora.test.mjs . --base=../base
```

`rendimiento-explora.mjs` acepta varias versiones con `nombre=carpeta` y alterna su orden. Mide por separado cuándo se habilita Jugar, el primer cuadro y la escena completa de Vida libre, la respuesta a un gesto táctil sobre la palanca, el teclado, el primer reto y la primera actividad. `observar-explora.mjs` revisa el arte visible y las guardaparques dibujadas sin pedir recursos, y marca aparte las escenas con respaldo.
