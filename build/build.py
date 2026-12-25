#!/usr/bin/env python3
"""Compila «Huellas de Danta» v9 a partir del archivo original y los módulos nuevos.

El original nunca se edita: aquí se quitan las funciones que se reemplazan, se aplican
sustituciones exactas (cada una debe aparecer el número esperado de veces) y se insertan
el CSS, el HTML y los módulos de JavaScript nuevos. El dibujo de la danta no se toca.

Uso:
  python3 build/build.py              # escribe build/dist/Huellas_de_Danta.html
  python3 build/build.py --publish    # además actualiza versions/v9-huellas-de-danta/index.html
"""
import argparse
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent
REPO = ROOT.parent
SRC = REPO / 'src' / 'original.html'
OUT = ROOT / 'dist' / 'Huellas_de_Danta.html'
PUBLISH = REPO / 'versions' / 'v9-huellas-de-danta' / 'index.html'
MODS = ROOT / 'mods'

parser = argparse.ArgumentParser(description='Compila Huellas de Danta v9')
parser.add_argument(
    '--publish',
    action='store_true',
    help='Copia el HTML compilado a versions/v9-huellas-de-danta/index.html',
)
args = parser.parse_args()

if not SRC.is_file():
    raise SystemExit(f'No se encontró el original: {SRC}')

src = SRC.read_text(encoding='utf-8')
log = []


def replace(old, new, count=1):
    global src
    n = src.count(old)
    if n != count:
        raise SystemExit(f'REPLACE: se esperaban {count} y hay {n}: {old[:90]!r}')
    src = src.replace(old, new)


def between(start, end, include_end=False):
    """Texto del original entre dos marcas (la primera aparición de cada una)."""
    a = src.index(start)
    b = src.index(end, a + len(start))
    return src[a:b + (len(end) if include_end else 0)]


def remove_between(start, end, include_end=False):
    global src
    seg = between(start, end, include_end)
    if src.count(seg) != 1:
        raise SystemExit('REMOVE_BETWEEN ambiguo: ' + start[:60])
    src = src.replace(seg, '')
    log.append(f'- tramo {start[:50]!r} … ({len(seg)} car.)')


def remove_fn(name):
    """Quita una función de nivel superior: una sola línea, o hasta la línea «}» en columna 0."""
    global src
    lines = src.split('\n')
    idx = [i for i, l in enumerate(lines) if l.startswith(f'function {name}(')]
    if len(idx) != 1:
        raise SystemExit(f'REMOVE_FN {name}: {len(idx)} coincidencias')
    i = idx[0]
    first = lines[i]
    if first.count('{') == first.count('}') and first.count('{') > 0:
        j = i
    else:
        j = i + 1
        while lines[j] != '}' and lines[j] != '}\r':
            j += 1
            if j - i > 400:
                raise SystemExit(f'REMOVE_FN {name}: no se halló el cierre')
    log.append(f'- función {name}: {j - i + 1} líneas | {first[:70]!r} … {lines[j][-40:]!r}')
    # los comentarios pegados encima describen a la función que se va: se quitan con ella
    while i > 0 and lines[i - 1].lstrip().startswith('//'):
        i -= 1
        log.append(f'    comentario: {lines[i][:110]}')
    del lines[i:j + 1]
    src = '\n'.join(lines)


def mod(name):
    return (MODS / name).read_text(encoding='utf-8')


exec(compile((ROOT / 'patches.py').read_text(encoding='utf-8'), 'patches.py', 'exec'))

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(src, encoding='utf-8')
(ROOT / 'dist' / 'build.log').write_text('\n'.join(log), encoding='utf-8')
# copia solo del script, para revisar la sintaxis con node --check
m = re.search(r"<script>\n(.*)</script>", src, re.S)
if not m:
    raise SystemExit('No se encontró el bloque <script> del juego compilado')
(ROOT / 'dist' / 'game.js').write_text(m.group(1), encoding='utf-8')

if args.publish:
    PUBLISH.parent.mkdir(parents=True, exist_ok=True)
    PUBLISH.write_text(src, encoding='utf-8')
    print(f'Publicado {PUBLISH.relative_to(REPO)}')

print(f'OK {len(src)/1e6:.2f} MB · {len(log)} quitas')
