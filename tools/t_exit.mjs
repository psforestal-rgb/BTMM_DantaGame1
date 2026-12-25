// «Guardar y salir»: pausa → salir → portada con «Continuar partida»; confirmación al empezar de cero; fin de partida; tarjeta final; escena.
export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  const st=()=>ev(()=>({intro,paused,gameOver,overlay:!overlay.hidden,chapter,step:chapStep,score,free:freeRoam,cine:cine.active,preview:preview.active,
    exitHidden:exitButton.hidden,exitText:exitButton.textContent,savedBtn:savedButton.hidden?null:savedButton.textContent,resume:resumeButton.hidden?null:resumeButton.textContent,
    freeBtn:freeButton.hidden?null:freeButton.textContent,note:savedNoteEl.hidden?null:savedNoteEl.textContent,title:overlayTitle.textContent,
    saved:JSON.parse(localStorage.getItem('danta.run.v1')||'null')}));
  const brief=s=>JSON.stringify({...s,saved:s.saved&&{ch:s.saved.chapter,step:s.saved.step,score:s.saved.score,free:!!s.saved.free}});
  console.log('portada inicial ',brief(await st()));
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  await ev(()=>{tut.step=-1;chapter=2;startChapter(false);preview.active=false;chapStep=1;newChapStats();chapStats.acorn=3;score=137;foodsEaten=11;healthState.value=64;syncHealth();seedCredits=2;player.x=-180;player.y=880;playTime=77;runStats.crossings=2;updateCamera(0,true);lastMissionKey='';updateMission();});
  await page.waitForTimeout(600);
  await page.click('#toggleMotion'); await page.waitForTimeout(400);
  console.log('pausa           ',brief(await st()));
  await shot('1pausa');
  await page.click('#exitGame'); await page.waitForTimeout(600);
  let s=await st(); console.log('tras salir      ',brief(s));
  await shot('2portada');
  // un toque en «Aventura desde el inicio» no debe borrar nada
  await page.click('#resumeGame'); await page.waitForTimeout(300);
  s=await st(); console.log('1er toque avent.',brief(s));
  await page.click('#freeGame'); await page.waitForTimeout(300);
  s=await st(); console.log('1er toque libre ',brief(s));
  await shot('3confirmar');
  await page.waitForTimeout(4500); // en la portada el guardado periódico no debe tocar la partida
  s=await st(); console.log('tras 4,5 s      ',brief(s));
  await page.click('#resumeSaved'); await page.waitForTimeout(900);
  console.log('continuar       ',JSON.stringify(await ev(()=>({intro,paused,chapter,step:chapStep,score,acorn:chapStats.acorn,x:Math.round(player.x),y:Math.round(player.y),health:Math.round(healthState.value),mission:missionEl.textContent,foods:foodsEaten}))));
  await shot('4continuar');
  // salir, recargar («cerrar el navegador») y continuar
  await page.click('#toggleMotion'); await page.waitForTimeout(300);
  await page.click('#exitGame'); await page.waitForTimeout(500);
  await page.reload(); await page.waitForTimeout(2500);
  s=await st(); console.log('tras recargar   ',brief(s));
  await page.click('#resumeSaved'); await page.waitForTimeout(900);
  console.log('continuar 2     ',JSON.stringify(await ev(()=>({intro,paused,chapter,step:chapStep,score,acorn:chapStats.acorn,x:Math.round(player.x)}))));
  // salir durante una escena de fin de capítulo: se guarda el comienzo del capítulo siguiente
  await ev(()=>{chapStep=2;for(const k in chapStats)chapStats[k]=9;checkGoal();});
  await page.waitForTimeout(3500);
  console.log('escena activa   ',JSON.stringify(await ev(()=>({cine:cine.active,pending:!!pendingScene,done:chapterDone,chapter}))));
  await ev(()=>setPaused(true)); await page.waitForTimeout(300);
  await page.click('#exitGame'); await page.waitForTimeout(600);
  s=await st(); console.log('salir en escena ',brief(s));
  await page.click('#resumeSaved'); await page.waitForTimeout(900);
  console.log('continuar 3     ',JSON.stringify(await ev(()=>({chapter,step:chapStep,score,cine:cine.active,mission:missionEl.textContent}))));
  // fin de partida → «Salir a la portada»
  await ev(()=>{preview.active=false;healthState.value=1;healthState.vehicleGrace=0;player.shield=0;damagePlayer(40,'vehicle');}); await page.waitForTimeout(500);
  s=await st(); console.log('fin de partida  ',brief(s));
  await shot('5fin');
  await page.click('#exitGame'); await page.waitForTimeout(600);
  s=await st(); console.log('salir tras fin  ',brief(s));
  await shot('6portada_fin');
  // sin partida guardada, «Aventura» arranca al primer toque
  await page.click('#resumeGame'); await page.waitForTimeout(600);
  s=await st(); console.log('aventura directa',brief(s));
  // doble toque con partida guardada: empieza de cero
  await ev(()=>{tut.step=-1;preview.active=false;score=55;chapter=3;startChapter(false);});
  await page.click('#toggleMotion'); await page.waitForTimeout(300);
  await page.click('#exitGame'); await page.waitForTimeout(500);
  await page.click('#modeKids'); await page.waitForTimeout(500);
  s=await st(); console.log('peques en port. ',brief(s));
  await page.click('#modeAdv'); await page.waitForTimeout(500);
  await page.click('#resumeGame'); await page.waitForTimeout(250);
  await page.click('#resumeGame'); await page.waitForTimeout(700);
  s=await st(); console.log('doble toque     ',brief(s));
  // tarjeta final → guardar y salir → vida libre guardada
  await ev(()=>{tut.step=-1;preview.active=false;resetRound(true,7);preview.active=false;score=420;showWinCard();}); await page.waitForTimeout(500);
  s=await st(); console.log('tarjeta final   ',brief(s));
  await shot('7final');
  await page.click('#exitGame'); await page.waitForTimeout(600);
  s=await st(); console.log('salir tras final',brief(s));
  await page.click('#resumeSaved'); await page.waitForTimeout(900);
  console.log('continuar libre ',JSON.stringify(await ev(()=>({freeRoam,score,mission:missionEl.textContent,paused,intro}))));
}
