// Una sola fuente para la raíz, /jugar/ y /explora/. Los recursos viven en /explora/.
// Los guiones y la hoja de estilo se escriben con comentarios en explora/ y se publican sin ellos en explora/publicado/:
// la página pide la copia publicada y el código fuente conserva su documentación. Para volver atrás basta con que
// explora/index.html vuelva a nombrar los archivos sin «publicado/» y borrar esa carpeta.
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const explora = new URL('../explora/', import.meta.url);
export const CARPETA_PUBLICADA = 'publicado/';

/* Quita las líneas que son solo un comentario de línea y los bloques de comentario que empiezan al inicio de una línea.
   No toca un comentario que sigue a código en la misma línea ni nada dentro de una cadena, así que el programa queda
   igual. No usa dependencias. La prueba «Publicación sin comentarios» compara cada copia publicada con esta función. */
export function sinComentarios(codigo) {
  const salida = [];
  let enBloque = false;
  for (const linea of codigo.split('\n')) {
    const t = linea.trim();
    if (enBloque) { if (t.endsWith('*/')) enBloque = false; continue; }
    if (t.startsWith('//')) continue;
    if (t.startsWith('/*')) { if (!(t.length > 3 && t.endsWith('*/'))) enBloque = true; continue; }
    salida.push(linea);
  }
  return salida.join('\n');
}

// La hoja de estilo publicada vive una carpeta más abajo: sus url() relativas suben un nivel.
export function estiloPublicado(css) {
  return sinComentarios(css).replace(/url\((?!data:|https?:|\/)([^)'"]+)\)/g, 'url(../$1)');
}

// Guiones y estilo que la página pide desde la carpeta publicada, en el orden de explora/index.html.
export function archivosPublicados(html) {
  return [...html.matchAll(/\b(?:src|href)="publicado\/([\w.-]+\.(?:js|css))(?:\?v=[^"]*)?"/g)].map(m => m[1]);
}

export function publicar(html) {
  const destino = new URL(CARPETA_PUBLICADA, explora);
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  for (const archivo of archivosPublicados(html)) {
    const fuente = readFileSync(new URL(archivo, explora), 'utf8');
    writeFileSync(new URL(archivo, destino), archivo.endsWith('.css') ? estiloPublicado(fuente) : sinComentarios(fuente));
  }
}

// Cada cambio en un guion o en la hoja de estilo recibe una URL propia en las tres entradas.
export function versionar(html) {
  return html.replace(/\b(src|href)="((?:publicado\/)?[\w.-]+\.(?:js|css))(?:\?v=[^"]*)?"/g,
    (_, atributo, archivo) => {
      const contenido = readFileSync(new URL(archivo, explora));
      const version = createHash('sha256').update(contenido).digest('hex').slice(0,12);
      return atributo+'="'+archivo+'?v='+version+'"';
    });
}

export function portada(html, base='./explora/') {
  const referencia = '<meta charset="utf-8">';
  if (!html.includes(referencia) || /<base\b/i.test(html)) throw Error('Revisá la cabecera de explora/index.html');
  return html.replace(referencia, referencia+'\n<base href="'+base+'">');
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const entrada = new URL('index.html', explora);
  const original = readFileSync(entrada,'utf8');
  publicar(original);
  const html = versionar(original);
  const principal = portada(html);
  const jugar = portada(html,'../explora/');
  mkdirSync(new URL('../jugar/', import.meta.url),{recursive:true});
  if (html !== original) writeFileSync(entrada, html);
  writeFileSync(new URL('../index.html', import.meta.url), principal);
  writeFileSync(new URL('../jugar/index.html', import.meta.url), jugar);
}
