// Guardado automático: jugar, «cerrar» (recargar sin avisar) y continuar. También sexo macho y vida libre desde el inicio.
export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#sexM'); await page.waitForTimeout(200);
  console.log('intro macho:',await ev(()=>overlayText.textContent.slice(0,60)+' | '+sexNoteEl.textContent.slice(0,50)));
  await shot('1intro');
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  // avanzar hasta el capítulo 2, paso 2, con algo de estado
  await ev(()=>{tut.step=-1;chapter=2;startChapter(false);preview.active=false;chapStep=1;newChapStats();chapStats.acorn=3;score=137;foodsEaten=11;healthState.value=64;syncHealth();seedCredits=2;player.x=-180;player.y=880;playTime=77;buds.push({x:-200,y:890,age:20,hue:1});runStats.crossings=2;updateCamera(0,true);lastMissionKey='';updateMission();});
  await page.waitForTimeout(4600); // espera un guardado periódico
  const before=await ev(()=>({chapter,step:chapStep,score,acorn:chapStats.acorn,health:healthState.value,x:Math.round(player.x),mission:missionEl.textContent,saved:!!localStorage.getItem('danta.run.v1')}));
  console.log('antes   ',JSON.stringify(before));
  await page.reload(); await page.waitForTimeout(2500);
  console.log('botón   ',await ev(()=>savedButton.hidden+' | '+savedButton.textContent+' | aventura: '+resumeButton.textContent+' | sexo '+dantaSex));
  await shot('2intro_saved');
  await page.click('#resumeSaved'); await page.waitForTimeout(900);
  const after=await ev(()=>({chapter,step:chapStep,score,acorn:chapStats.acorn,health:Math.round(healthState.value),x:Math.round(player.x),y:Math.round(player.y),mission:missionEl.textContent,seeds:seedCredits,buds:buds.length,cross:runStats.crossings,time:Math.round(playTime),paused,sex:dantaSex}));
  console.log('después ',JSON.stringify(after));
  await shot('3restored');
  // textos en masculino
  await ev(()=>{healthState.sinceMeal=999;});await page.waitForTimeout(700);
  console.log('toast macho:',await ev(()=>info.textContent));
  // escena del páramo con danto jugador → visita hembra
  await ev(()=>{startCine('danto',()=>{});});await page.waitForTimeout(5200);
  console.log('escena:',await ev(()=>cineTitle.textContent+' | '+cineCap.textContent));
  await shot('4escena_macho');
  await ev(()=>abortCine());
  // fin de partida borra el guardado
  await ev(()=>{healthState.value=1;healthState.vehicleGrace=0;player.shield=0;damagePlayer(40,'vehicle');});await page.waitForTimeout(400);
  console.log('tras fin, guardado:',await ev(()=>localStorage.getItem('danta.run.v1')),'| texto:',await ev(()=>overlayText.textContent.slice(0,70)));
  // vida libre desde el inicio
  await page.reload(); await page.waitForTimeout(2500);
  await page.click('#freeGame'); await page.waitForTimeout(700);
  console.log('vida libre:',JSON.stringify(await ev(()=>({freeRoam,freeDone,level:difficulty().level,mission:missionEl.textContent,cap:levelEl.textContent}))));
  await ev(()=>{for(let i=0;i<4;i++){for(const k in chapStats)chapStats[k]=9;checkGoal();pickFreeMission(false);}});
  console.log('tras 4 misiones:',JSON.stringify(await ev(()=>({freeDone,level:difficulty().level,score}))));
  await shot('5free');
}
