// Una sola fuente para la raíz, /jugar/ y /explora/. Los recursos viven en /explora/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const explora = new URL('../explora/', import.meta.url);

// Cada cambio en un guion o en la hoja de estilo recibe una URL propia en las tres entradas.
export function versionar(html) {
  return html.replace(/\b(src|href)="([\w.-]+\.(?:js|css))(?:\?v=[^"]*)?"/g,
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
  const html = versionar(original);
  const principal = portada(html);
  const jugar = portada(html,'../explora/');
  mkdirSync(new URL('../jugar/', import.meta.url),{recursive:true});
  if (html !== original) writeFileSync(entrada, html);
  writeFileSync(new URL('../index.html', import.meta.url), principal);
  writeFileSync(new URL('../jugar/index.html', import.meta.url), jugar);
}
