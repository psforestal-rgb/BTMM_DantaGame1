import { loadChromium, chromePath, gameUrl } from './load-playwright.mjs';
const chromium = await loadChromium();
const [,, file, w, h, isNew] = process.argv;
const browser = await chromium.launch({executablePath:chromePath(), args:['--no-sandbox']});
const ctx = await browser.newContext({viewport:{width:+w,height:+h}, deviceScaleFactor:2.5, hasTouch:true, isMobile:true});
const page = await ctx.newPage();
page.on('pageerror', e=>console.log('PAGEERROR', e.message));
await page.goto(gameUrl(file)); await page.waitForTimeout(2500);
await page.click('#resumeGame'); await page.waitForTimeout(1500);
const spots=isNew==='1'?[[572,658,'salida'],[-300,860,'robledal'],[930,985,'turbera'],[1900,600,'paramo'],[700,470,'carretera']]:[[572,658,'salida'],[100,600,'izq'],[1700,700,'der']];
for(const [x,y,name] of spots){
  const r=await page.evaluate(([x,y])=>{player.x=x;player.y=y;updateCamera(0,true);for(let i=0;i<30;i++){update(1/60);draw();}
    let t0=performance.now();for(let i=0;i<120;i++)update(1/60);const tu=(performance.now()-t0)/120;
    t0=performance.now();for(let i=0;i<120;i++)draw();const td=(performance.now()-t0)/120;return [tu.toFixed(2),td.toFixed(2)];},[x,y]);
  console.log(name,'update ms',r[0],'draw ms',r[1]);
}
const mem=await page.evaluate(()=>({land:landscapeArt.width+'x'+landscapeArt.height}));console.log(JSON.stringify(mem));
await browser.close();
