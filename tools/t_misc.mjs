export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#modeKids'); await page.waitForTimeout(400); await shot('1kidsmenu');
  await page.click('#resumeGame'); await page.waitForTimeout(1200);
  await ev(()=>{tut.step=-1;});
  await shot('2kidsplay');
  console.log(JSON.stringify(await ev(()=>({kids:kidsMode,hearts:healthState.value,oaks:SCENERY.filter(s=>s.oak).length,scn:SCENERY.length}))));
  // robledal
  await ev(()=>{player.x=-300;player.y=860;updateCamera(0,true);}); await page.waitForTimeout(700); await shot('3robledal');
  // cruceta
  await page.click('#toggleMotion'); await page.waitForTimeout(300);
  await ev(()=>{document.querySelectorAll('details.help')[2].open=true;});
  await page.click('#toggleControl'); await page.waitForTimeout(200); await shot('4options');
  await page.click('#resumeGame'); await page.waitForTimeout(500); await shot('5pad');
  // lámina de arte y chonete grande
  const url=await ev(()=>renderArtSheet().toDataURL('image/jpeg',.85));
  (await import('fs')).writeFileSync('shots/artsheet2.jpg',Buffer.from(url.split(',')[1],'base64'));
  const u2=await ev(()=>{const c=document.createElement('canvas');c.width=520;c.height=420;const g=c.getContext('2d');g.fillStyle='#f7fbef';g.fillRect(0,0,520,420);const real=ctx;ctx=g;g.save();g.translate(260,300);g.scale(4,4);g.drawImage(dantaSprite.canvas,-52,-57,104,80);drawAccessory('chonete');g.restore();ctx=real;return c.toDataURL();});
  (await import('fs')).writeFileSync('shots/chonete_big.png',Buffer.from(u2.split(',')[1],'base64'));
}
