import { loadChromium, chromePath, gameUrl } from './load-playwright.mjs';
const chromium = await loadChromium();
import fs from 'fs';
const [,, file, outdir] = process.argv;
const browser = await chromium.launch({executablePath:chromePath(), args:['--no-sandbox']});
const ctx = await browser.newContext({viewport:{width:1200,height:800}, deviceScaleFactor:1});
const page = await ctx.newPage();
page.on('pageerror', e=>console.log('PAGEERROR', e.message));
await page.goto(gameUrl(file));
await page.waitForTimeout(2500);
const save=async(name,expr)=>{const url=await page.evaluate(expr);fs.writeFileSync(outdir+'/'+name,Buffer.from(url.split(',')[1],'base64'));};
await save('fullmap.jpg',`(()=>{const a=createLandscapeArt();const c=document.createElement('canvas');const k=1568/a.width;c.width=1568;c.height=Math.round(a.height*k);const g=c.getContext('2d');g.drawImage(a,0,0,c.width,c.height);
 // road markings & props overlay
 const real=ctx;ctx=g;g.save();g.scale(k*1.75,k*1.75);g.translate(-MAP_X0,0);try{drawRoadMarkings();for(const p of PROPS)drawProp(p);g.strokeStyle='rgba(255,0,0,.5)';g.lineWidth=3;g.strokeRect(MAP_X0+WALK_MARGIN_L,190,MAP_W-WALK_MARGIN_L-WALK_MARGIN_R,IMAGE_H-45-190);
 g.fillStyle='#000';g.font='40px sans-serif';for(let x=-750;x<2336;x+=250)g.fillText(String(x),x,60);for(let y=200;y<1500;y+=200)g.fillText(String(y),MAP_X0+5,y);}finally{g.restore();ctx=real;}
 return c.toDataURL('image/jpeg',.85);})()`);
await save('artsheet.jpg',`renderArtSheet().toDataURL('image/jpeg',.85)`);
await save('unused.png',`(()=>{const names=['scn_mountains','scn_oak1','scn_oak2','scn_chus1','scn_chus2','scn_chus3','scn_fern1','scn_fern2','scn_shrub1','scn_shrub2','scn_rock1','scn_rock2','scn_rock3','scn_grass1','scn_quetzal','scn_hum1','road_signwhite','road_guardrail','road_kmpost','acc_coffee','acc_beanie','food_mound'];const c=document.createElement('canvas');c.width=1500;c.height=700;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1500,700);let x=10,y=10,rowH=0;g.font='14px sans-serif';for(const n of names){const sp=charSprite(n);const w=Math.min(sp.w,460),h=sp.h*w/sp.w;if(x+w>1490){x=10;y+=rowH+30;rowH=0;}g.drawImage(sp.canvas,x,y,w,h);g.fillStyle='#000';g.fillText(n+' '+sp.w+'x'+sp.h,x,y+h+14);x+=w+16;rowH=Math.max(rowH,h);}return c.toDataURL('image/png');})()`);
await browser.close();
