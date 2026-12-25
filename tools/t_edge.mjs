export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  await ev(()=>{tut.step=-1;});
  // 1. vista previa del capítulo 2
  await ev(()=>{chapStats.eat=3;checkGoal();});
  await page.waitForTimeout(2300);
  console.log('cine?',await ev(()=>cine.active+' '+cine.key));
  await page.click('#cineSkip'); await page.waitForTimeout(700);
  console.log('after skip',JSON.stringify(await ev(()=>({cine:cine.active,chapter,prev:preview.active,t:preview.t.toFixed(2),dur:preview.dur}))));
  await page.waitForTimeout(900); await shot('1preview');
  await page.waitForTimeout(2600);
  console.log('after preview',JSON.stringify(await ev(()=>({prev:preview.active,px:Math.round(player.x),camOk:onScreen(player.x,player.y,-40)}))));
  await shot('2afterpreview');
  // 2. reinicio durante una escena
  await ev(()=>{chapStats.acorn=4;checkGoal();});
  await page.waitForTimeout(2400);
  await page.keyboard.press('Tab'); // nada
  await ev(()=>{setPaused(true);});
  await page.waitForTimeout(300);
  await ev(()=>{document.querySelector('#restart').click();});
  await page.waitForTimeout(600);
  console.log('restart in cine',JSON.stringify(await ev(()=>({cine:cine.active,chapter,paused,x:Math.round(player.x),y:Math.round(player.y),bodyCine:document.body.classList.contains('cine'),ui:cineUi.hidden,score}))));
  // 3. fin de partida en vida libre y continuar
  await ev(()=>{chapter=6;freeRoam=true;pickFreeMission(false);score=300;healthState.value=1;player.shield=0;healthState.vehicleGrace=0;damagePlayer(30,'vehicle');});
  await page.waitForTimeout(400);
  console.log('end free',JSON.stringify(await ev(()=>({gameOver,btn:restartGameButton.textContent,fresh:!restartFreshButton.hidden,text:overlayText.textContent}))));
  await page.click('#restartGame'); await page.waitForTimeout(500);
  console.log('cont free',JSON.stringify(await ev(()=>({gameOver,freeRoam,chapter,score,mission:missionEl.textContent,level:levelEl.textContent}))));
  await shot('3free');
  // 4. pausa → tarjeta
  await page.click('#toggleMotion'); await page.waitForTimeout(300);
  await ev(()=>{document.querySelector('#albumDetails').open=true;});
  await page.waitForTimeout(200); await shot('4pause_album');
  console.log('album',await ev(()=>document.querySelector('#albumSummary').textContent));
}
