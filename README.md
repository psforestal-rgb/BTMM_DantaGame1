# Huellas de Danta

Juego educativo en HTML sobre la danta centroamericana (*Tapirus bairdii*) y el cruce seguro en el Cerro de la Muerte, Costa Rica.

[**Jugar en GitHub Pages**](https://psforestal-rgb.github.io/BTMM_DantaGame1/) · [Guardaparques](https://psforestal-rgb.github.io/BTMM_DantaGame1/#guardaparques) · [Guía de Explora](./explora/README.md)

## Cómo jugar a Explora el Cerro

1. Elegí **Peques** o **Grandes** y tocá **Jugar**. **Continuar** recupera la partida de este navegador.
2. Arrastrá la palanca de la esquina inferior derecha para caminar. Alejala del centro para acelerar y soltala para parar.
3. Entrá en **Ajustes y ayuda** desde la portada o la pausa. En **Control de movimiento**, elegí **Izquierda**, **Derecha** o **Tocar**. También funcionan las flechas y WASD.
4. Acercate a los objetivos del bosque. El hocico da pistas. Activá los binoculares y tocá una especie para observarla.
5. Abrí el álbum para jugar con las guardaparques o reconocer plantas en fotos. Hay siete capítulos de Aventura (en la rama de integración, cuatro todavía provisionales), una ruta extra, 20 láminas y cuatro retos opcionales. En Vida libre el puesto, los senderos y el robledal forman un solo paisaje.

El navegador guarda el lado elegido y el avance de Explora. La partida de GitHub Pages es independiente de la que se haya jugado en otros dominios.

## Versiones anteriores

También están en **Ajustes y ayuda → Versiones anteriores**.

- [Huellas de Danta · Aventura en el Cerro de la Muerte, v9](./versions/v9-huellas-de-danta/index.html)
- [Danta Crossing · El bosque florece, Kawaii 7](./versions/v7-danta-crossing-kawaii7/index.html)
- [Danta · Cruce del Bosque](./versions/v1-cruce-del-bosque/index.html)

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
4. **Explora el Cerro** (diciembre 2026). Versión principal con fotografías, guardaparques animadas y palanca configurable.

## Estructura del repositorio

```text
index.html                 portada de Explora en GitHub Pages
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

Editá los recursos en `explora/`. Si cambia la cabecera o el HTML de entrada, ejecutá `npm run build` y guardá también el cambio en el `index.html` de la raíz. El script mantiene un único conjunto de recursos. Para probar todo el proyecto localmente ejecutá `python3 -m http.server 8080` desde la raíz.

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
