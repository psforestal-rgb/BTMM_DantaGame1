# Huellas de Danta

Juego educativo en HTML sobre la danta centroamericana (*Tapirus bairdii*) y el cruce seguro en el Cerro de la Muerte, Costa Rica.

La versión publicada y principal es **Huellas de Danta · Aventura en el Cerro de la Muerte** (v9, noviembre 2026). GitHub Pages sirve el `index.html` de la raíz.

## Cómo jugar

1. Abre la página publicada o el archivo `index.html` de la raíz.
2. Elige si tu danta es hembra o macho, y el nivel **Peques** o **Grandes**.
3. Pulsa **Aventura**.
4. Muévete con la palanca táctil, arrastrando el paisaje, o con las flechas / WASD.
5. Busca alimento, cruza la carretera con cuidado y avanza por los capítulos del Cerro.

Para retomar la aventura, usa **Pausa → Guardar y salir** y luego **Continuar partida** en el mismo navegador y dispositivo. Si aparece un aviso de que la partida solo está en la pestaña, mantenla abierta hasta poder guardarla.

También puedes abrir las versiones anteriores:

- [Danta: Cruce del Bosque](./versions/v1-cruce-del-bosque/index.html) (julio 2026)
- [Danta Crossing · El bosque florece, Kawaii 7](./versions/v7-danta-crossing-kawaii7/index.html) (noviembre 2026)

## Historial de versiones

1. **v1 · Danta: Cruce del Bosque** (julio 2026). Prototipo PWA con Mamá Danta, crías y pasos de fauna. Archivado en `versions/v1-cruce-del-bosque/`.
2. **Kawaii 7 · Danta Crossing · El bosque florece** (noviembre 2026). Juego autónomo con modo peques, paso de fauna y evaluación de Z.ai. Archivado en `versions/v7-danta-crossing-kawaii7/`.
3. **v9 · Huellas de Danta · Aventura en el Cerro de la Muerte** (noviembre 2026). Versión actual: exploración por ecosistemas, capítulos, mapa y actividades del bosque. Es el `index.html` de la raíz.

## Estructura del repositorio

```text
index.html                 versión publicada (v9 compilada)
src/original.html          base de Huellas de Danta usada por el compilador
build/build.py             compilador de v9
build/patches.py           sustituciones exactas sobre el original
build/mods/                módulos v9 (mundo, interfaz, sonido, bucle)
tools/                     pruebas de lógica, caché y navegador
versions/                  juegos anteriores con caché propia para la PWA de julio
docs/revision-v9.md         revisión técnica de diciembre de 2026
docs/evaluacion-kawaii7/   informe de Z.ai sobre Kawaii 7
docs/arquitectura-v1/      notas de la PWA de julio 2026
sw.js                      limpia el service worker antiguo de la PWA
```

## Reconstruir la versión publicada

Hace falta Python 3. El original no se edita a mano: el compilador aplica los parches y escribe el HTML autónomo.

```bash
python3 build/build.py --publish
```

Eso genera `build/dist/Huellas_de_Danta.html` y copia el mismo archivo a `index.html` en la raíz. Sin `--publish`, solo se actualiza la carpeta `build/dist/`.

Para revisar la sintaxis del juego compilado:

```bash
node --check build/dist/game.js
```

## Pruebas

Con Node.js 18 o posterior, ejecuta las pruebas de lógica sobre el `index.html` de la raíz y los dos service workers. No requieren instalar paquetes.

```bash
npm test
```

Para verificar la interfaz con Playwright puedes usar estos comandos. Si tienes Chrome en una ruta personalizada, defínela en `CHROME_PATH`.

```bash
npm install
npx playwright install chromium
npm run smoke
node tools/run.mjs index.html /tmp/danta 892 412 tools/t_basic.mjs
node tools/run.mjs index.html /tmp/danta-vertical 390 844 tools/t_exit.mjs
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
