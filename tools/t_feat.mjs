export default async function(page,shot){
  await page.click('#resumeGame'); await page.waitForTimeout(400);
  const ev=(f,a)=>page.evaluate(f,a);
  const tp=(x,y)=>ev(([x,y])=>{player.x=x;player.y=y;player.vx=player.vy=0;updateCamera(0,true);},[x,y]);
  await ev(()=>{tut.step=-1;info.dataset.active='false';});
  // 1. cazador furtivo en el robledal
  await ev(()=>{chapter=3;startChapter(false);});
  const spot=await ev(()=>{const o=SCENERY.filter(s=>s.oak&&s.x<0&&s.y>760&&s.y<1000)[3];return {x:o.x,y:o.y,w:o.w,h:o.h};});
  await tp(spot.x+150,spot.y+30); await page.waitForTimeout(300);
  await ev(()=>{encounter.nextAt=0;});
  await page.waitForTimeout(4200); await shot('1hunter');
  console.log('enc',JSON.stringify(await ev(()=>({phase:encounter.phase,h:!!encounter.hunter,hint:encounterHint.textContent}))));
  await tp(spot.x,spot.y+8); await page.waitForTimeout(2600); await shot('2hidden');
  console.log('hid',JSON.stringify(await ev(()=>({hidden:encounter.hidden,hint:encounterHint.textContent,phase:encounter.phase}))));
  await ev(()=>{encounter.clock=encounter.duration+1;}); await page.waitForTimeout(2500); await shot('3retreat');
  console.log('ret',JSON.stringify(await ev(()=>({phase:encounter.phase,hint:encounterHint.textContent,clean:runStats.cleanEscapes}))));
  await page.waitForTimeout(3500);
  // 2. baño
  await ev(()=>{healthState.value=60;syncHealth();});
  await tp(760,965); await page.waitForTimeout(1800); await shot('4bath');
  console.log('bath',JSON.stringify(await ev(()=>({bath:chapStats.bath,health:healthState.value,biome:place.biome}))));
  // 3. basura + conductor atento + neblina junto a la carretera
  await tp(700,540); await ev(()=>{litterT=0;fog.next=0;player.shield=30;});
  for(let i=0;i<30;i++){await page.waitForTimeout(400);const n=await ev(()=>litter.length);if(n)break;}
  await page.waitForTimeout(1200); await shot('5litter_fog');
  console.log('lit',JSON.stringify(await ev(()=>({litter:litter.length,fog:+fog.a.toFixed(2)}))));
  await tp(700,462); // sobre la calzada
  let yielded=false;for(let i=0;i<40;i++){await page.waitForTimeout(300);if(await ev(()=>cars.some(c=>c.yielding&&c.speed<5))){yielded=true;break;}}
  await shot('6careful'); console.log('careful',yielded);
  // 4. noche en el páramo
  await ev(()=>{playTime=118;fog.on=false;fog.a=0;player.shield=0;});
  await tp(1900,600); await page.waitForTimeout(900); await shot('7night_paramo');
  // 5. fin de partida
  await ev(()=>{playTime=10;healthState.value=1;healthState.vehicleGrace=0;player.shield=0;damagePlayer(35,'vehicle');});
  await page.waitForTimeout(700); await shot('8end');
  console.log('end',JSON.stringify(await ev(()=>({gameOver,title:overlayTitle.textContent,text:overlayText.textContent,btn:restartGameButton.textContent}))));
  await page.click('#restartGame'); await page.waitForTimeout(600);
  console.log('cont',JSON.stringify(await ev(()=>({gameOver,chapter,score,paused,mission:missionEl.textContent}))));
  // 6. mapa
  await page.click('#mapBtn'); await page.waitForTimeout(500); await shot('9map');
  await page.click('#mapClose');
  // 7. chonete
  const url=await ev(()=>{owned.push('chonete');accessory='chonete';renderAccPreview();return accPreviewCanvas.toDataURL();});
  (await import('fs')).writeFileSync('shots/chonete.png',Buffer.from(url.split(',')[1],'base64'));
}
