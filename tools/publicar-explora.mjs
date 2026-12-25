// La página raíz y la entrada directa de Explora comparten los mismos recursos.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
export function portada(html) {
  const referencia = '<meta charset="utf-8">';
  if (!html.includes(referencia) || /<base\b/i.test(html)) throw Error('Revisá la cabecera de explora/index.html');
  return html.replace(referencia, referencia+'\n<base href="./explora/">');
}
if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const entrada = new URL('../explora/index.html', import.meta.url);
  writeFileSync(new URL('../index.html', import.meta.url), portada(readFileSync(entrada,'utf8')));
}
