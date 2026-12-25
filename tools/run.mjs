// Uso: node run.mjs <html> <outprefix> <w> <h> [script.js]  — abre el juego, pulsa Jugar, ejecuta el guion y captura.
import { loadChromium, chromePath, gameUrl } from './load-playwright.mjs';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
const chromium = await loadChromium();
const [,, file, out, w='892', h='412', scriptFile=''] = process.argv;
const browser = await chromium.launch({executablePath:chromePath(), args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const ctx = await browser.newContext({viewport:{width:+w,height:+h}, deviceScaleFactor:2, hasTouch:true, isMobile:true});
const page = await ctx.newPage();
const errs=[];
page.on('console', m=>{ if(m.type()==='error') errs.push('console.error: '+m.text()); });
page.on('pageerror', e=>errs.push('PAGEERROR: '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
fs.mkdirSync('shots', { recursive: true });
await page.goto(gameUrl(file));
await page.waitForTimeout(2500);
await page.screenshot({path: out+'_0menu.png'});
const shot=async(name)=>page.screenshot({path:`${out}_${name}.png`});
if(scriptFile){ const mod=await import(pathToFileURL(path.resolve(scriptFile)).href); await mod.default(page,shot); }
else{ await page.click('#resumeGame'); await page.waitForTimeout(2500); await shot('1play'); }
console.log(errs.length?[...new Set(errs)].slice(0,12).join('\n'):'no errors');
await browser.close();
if(errs.length)process.exitCode=1;
