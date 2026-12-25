import { loadChromium, chromePath, gameUrl } from './load-playwright.mjs';
const chromium = await loadChromium();
const [,, file, out, w='412', h='892', script=''] = process.argv;
const browser = await chromium.launch({executablePath:chromePath(), args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const ctx = await browser.newContext({viewport:{width:+w,height:+h}, deviceScaleFactor:2, hasTouch:true, isMobile:true});
const page = await ctx.newPage();
const errs=[];
page.on('console', m=>{ if(m.type()==='error'||m.type()==='warning') errs.push(m.type()+': '+m.text()); });
page.on('pageerror', e=>errs.push('PAGEERROR: '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await page.goto(gameUrl(file));
await page.waitForTimeout(2500);
await page.screenshot({path: out+'_menu.png'});
if(script){ const r = await page.evaluate(script); if(r!==undefined) console.log('RESULT', JSON.stringify(r)); }
else { await page.click('#resumeGame'); }
await page.waitForTimeout(2500);
await page.screenshot({path: out+'_play.png'});
console.log(errs.slice(0,20).join('\n')||'no errors');
await browser.close();
