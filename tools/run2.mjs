// Igual que run.mjs pero con datos guardados de una versión anterior y opción de movimiento reducido.
import { loadChromium, chromePath, gameUrl } from './load-playwright.mjs';
import path from 'path';
import { pathToFileURL } from 'url';
const chromium = await loadChromium();
const [,, file, out, w='892', h='412', scriptFile='', reduced='0', hash=''] = process.argv;
const browser = await chromium.launch({executablePath:chromePath(), args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--allow-file-access-from-files']});
const ctx = await browser.newContext({viewport:{width:+w,height:+h}, deviceScaleFactor:2, hasTouch:true, isMobile:true, reducedMotion:reduced==='1'?'reduce':'no-preference'});
await ctx.addInitScript(()=>{try{if(!localStorage.getItem('__seeded')){localStorage.setItem('__seeded','1');localStorage.setItem('danta.flowers.v2','520');localStorage.setItem('danta.bank.v1','340');localStorage.setItem('danta.owned.v1',JSON.stringify(['flower','coffee']));localStorage.setItem('danta.accessory.v1','coffee');localStorage.setItem('danta.chapter.v1','4');localStorage.setItem('danta.tut.v1','done');}}catch(e){}});
const page = await ctx.newPage();
const errs=[];
page.on('console', m=>{ if(m.type()==='error') errs.push('console.error: '+m.text()); });
page.on('pageerror', e=>errs.push('PAGEERROR: '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await page.goto(gameUrl(file)+hash);
await page.waitForTimeout(2500);
const shot=async(name)=>page.screenshot({path:`${out}_${name}.png`});
await shot('0menu');
if(scriptFile){ const mod=await import(pathToFileURL(path.resolve(scriptFile)).href); await mod.default(page,shot); }
console.log(errs.length?[...new Set(errs)].slice(0,12).join('\n'):'no errors');
await browser.close();
if(errs.length)process.exitCode=1;
