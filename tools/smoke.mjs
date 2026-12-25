// Comprueba que el HTML publicado abre, muestra la portada y no deja errores de consola.
import { loadChromium, chromePath } from './load-playwright.mjs';
import path from 'path';
import { pathToFileURL } from 'url';

const chromium = await loadChromium();
const file = path.resolve(process.argv[2] || 'versions/v9-huellas-de-danta/index.html');
const browser = await chromium.launch({
  executablePath: chromePath(),
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage({ viewport: { width: 892, height: 412 } });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push('console.error: ' + m.text()); });
page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
await page.goto(pathToFileURL(file).href);
await page.locator('#resumeGame').waitFor({state:'visible'});
const title = await page.title();
const overlay = await page.locator('#overlayTitle').textContent();
await page.click('#resumeGame');
await page.waitForFunction(() => gameReady && !paused && playTime > 0);
const playing = await page.evaluate(() => ({
  paused: typeof paused === 'undefined' ? null : paused,
  x: typeof player === 'undefined' ? null : player.x,
  y: typeof player === 'undefined' ? null : player.y
}));
console.log(JSON.stringify({ title, overlay, playing, errors: [...new Set(errs)] }, null, 2));
await browser.close();
if (errs.length) process.exit(1);
if (!/Huellas de Danta/.test(title)) process.exit(2);
if (!/Huellas de Danta/.test(overlay) || playing.paused !== false ||
    !Number.isFinite(playing.x) || !Number.isFinite(playing.y)) process.exit(3);
