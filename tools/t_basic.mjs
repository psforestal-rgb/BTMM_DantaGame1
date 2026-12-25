export default async function(page,shot){
  await page.click('#resumeGame'); await page.waitForTimeout(800);
  // caminar con la palanca: arrastre táctil simulado con el ratón
  await page.mouse.move(200,300); await page.mouse.down(); await page.mouse.move(260,330,{steps:4}); await page.waitForTimeout(1500);
  await shot('1walk');
  await page.mouse.up();
  const st=await page.evaluate(()=>({x:player.x,y:player.y,eat:chapStats.eat,sites:FOOD_SITES.length,kinds:FOOD_SITES.reduce((a,s)=>(a[s.kind]=(a[s.kind]||0)+1,a),{}),scn:SCENERY.length,oaks:SCENERY.filter(s=>s.oak).length,scale:imageScale}));
  console.log(JSON.stringify(st));
  // mapa completo
  await page.click('#mapBtn'); await page.waitForTimeout(500); await shot('2map');
  await page.click('#mapClose');
  // mapa grande a archivo
  const url=await page.evaluate(()=>{renderBigMap();return mapCanvas.toDataURL('image/jpeg',.9)});
  (await import('fs')).writeFileSync('shots/bigmap.jpg',Buffer.from(url.split(',')[1],'base64'));
}
