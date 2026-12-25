export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  console.log('migr',JSON.stringify(await ev(()=>({owned:[...owned],accessory,best,bank,names:ACCESSORIES.map(a=>a.name).join(',')}))));
  console.log('continueBtn',await ev(()=>continueButton.hidden+' '+continueButton.textContent));
  await page.click('#continueGame'); await page.waitForTimeout(700);
  console.log('cont',JSON.stringify(await ev(()=>({chapter,freeRoam,prev:preview.active,dur:preview.dur,mission:missionEl.textContent}))));
  await page.waitForTimeout(1100); await shot('1preview');
  await page.waitForTimeout(3000);
  console.log('after',JSON.stringify(await ev(()=>({prev:preview.active,on:onScreen(player.x,player.y,-40)}))));
  await page.click('#mapBtn'); await page.waitForTimeout(400); await shot('2map');
  console.log('map',JSON.stringify(await ev(()=>({open:!mapOverlay.hidden,paused,scroll:document.querySelector('#mapScroll').scrollLeft}))));
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  console.log('map closed',JSON.stringify(await ev(()=>({open:!mapOverlay.hidden,paused}))));
  // teclado
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(600); await page.keyboard.up('ArrowRight');
  console.log('kbd x',await ev(()=>Math.round(player.x)));
  await page.keyboard.press('Space'); await page.waitForTimeout(300);
  console.log('paused by space',await ev(()=>paused+' '+overlayTitle.textContent));
  await page.keyboard.press('Space'); await page.waitForTimeout(300);
  console.log('resumed',await ev(()=>!paused));
}
