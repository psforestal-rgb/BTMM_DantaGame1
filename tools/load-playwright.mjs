// Carga Playwright desde el entorno local o desde la ruta original de las pruebas.
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function gameUrl(file) {
  return pathToFileURL(file).href;
}

export async function loadChromium() {
  const candidates = [
    'playwright',
    '/opt/npm-tools/node_modules/playwright/index.mjs',
    '/usr/lib/node_modules/playwright/index.mjs'
  ];
  const errors = [];
  for (const spec of candidates) {
    try {
      const mod = await import(spec);
      if (mod.chromium) return mod.chromium;
    } catch (error) {
      errors.push(`${spec}: ${error.message}`);
    }
  }
  throw new Error('No se encontró Playwright.\n' + errors.join('\n'));
}

export function chromePath() {
  // Sin una instalación de Chrome del sistema, usar el Chromium de Playwright.
  return process.env.CHROME_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
}
