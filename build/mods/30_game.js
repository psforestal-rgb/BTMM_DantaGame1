// ===== Capítulos, misiones y comida por ecosistema (v9) =====
// Aventura: seis capítulos; cada uno tiene tres pasos (unos tres minutos en total, lo que dura una partida corta de
// los juegos móviles actuales). Al cumplir el tercer paso hay una escena y sube el tráfico. Para ampliar el juego
// basta con agregar capítulos o pasos a esta lista. Vida libre: misiones sueltas sin fin, desde el inicio o al terminar.
// Los textos pueden llevar {femenino|masculino}: se resuelven según el sexo elegido para la danta (ver gx).
const GOAL_LABEL=Object.freeze({eat:'Alimentos',acorn:'Bellotas',dahlia:'Dalias',rush:'Juncos',chusquea:'Chusqueas',bath:'Baños',seeds:'Semillas',cross:'Cruces',mirador:'Mirador',
 cabin:'Cabaña',oak:'Roble',v_roble:'Robledal',v_turba:'Turbera',v_paramo:'Páramo',v_arbol:'Claros',seed_roble:'Semillas',seed_turba:'Semillas',seed_paramo:'Semillas',seed_arbol:'Semillas'});
const CHAPTERS=[
 {name:'El despertar',scene:'turistas',steps:[
  {need:{eat:4},text:'Come 4 alimentos del bosque',hint:'Acércate a las plantas con número: {la danta se las come sola|el danto se las come solo}.'},
  {need:{seeds:4},text:'Siembra 4 semillas: sigue caminando',hint:'Cada alimento deja una semilla. Camina y {la danta|el danto} la siembra.'},
  {need:{cabin:1,dahlia:3},text:'Visita la cabaña de guardaparques y come 3 dalias',hint:'La cabaña está junto al sendero. Las dalias crecen en los claros.'}]},
 {name:'El robledal',scene:'sandwich',steps:[
  {need:{v_roble:1},text:'Camina hasta el robledal',hint:'El robledal queda al oeste. Sigue la flecha amarilla.'},
  {need:{acorn:6},text:'Come 6 bellotas',hint:'Las bellotas caen de los robles: búscalas entre los árboles.'},
  {need:{oak:1,seed_roble:2},text:'Descansa bajo un roble y siembra 2 semillas en el robledal',hint:'Quédate quiet{a|o} bajo la copa de un roble: ahí nadie te ve. Te servirá más adelante.'}]},
 {name:'La turbera',scene:'limpieza',steps:[
  {need:{rush:4},text:'Come 4 juncos en la turbera',hint:'La turbera está al sur, pasando la cabaña.'},
  {need:{bath:2},text:'Báñate en 2 charcas',hint:'Entra al agua y quédate un momento: el baño devuelve salud.'},
  {need:{cross:2},text:'Cruza la carretera, ida y vuelta',hint:'Mira a ambos lados y cruza cuando no venga nadie.'}]},
 {name:'Rumbo al páramo',scene:'danto',steps:[
  {need:{v_paramo:1},text:'Cruza la carretera y sube al páramo',hint:'El páramo está al este, del otro lado de la carretera. Mira a ambos lados.'},
  {need:{chusquea:6},text:'Come 6 chusqueas',hint:'La chusquea es el bambú enano del páramo.'},
  {need:{seed_paramo:4},text:'Siembra 4 semillas en el páramo',hint:'Come y sigue caminando por el páramo.'}]},
 {name:'Jardiner{a|o} del bosque',scene:'perezoso',steps:[
  {need:{seed_turba:3},text:'Siembra 3 semillas en la turbera',hint:'Vuelve a cruzar con cuidado. Come juncos y camina por la turbera.'},
  {need:{seed_roble:3},text:'Siembra 3 semillas en el robledal',hint:'Come bellotas y camina entre los robles.'},
  {need:{seed_arbol:3},text:'Siembra 3 semillas en las áreas arboladas',hint:'Come dalias y camina por los claros.'}]},
 {name:'La cumbre',scene:'amanecer',steps:[
  {need:{acorn:1,dahlia:1,rush:1},text:'Reúne fuerzas: come una bellota, una dalia y un junco',hint:'Un alimento de cada ecosistema antes de subir.'},
  {need:{chusquea:3},text:'Cruza al páramo y come 3 chusqueas',hint:'Falta poco. Cruza la carretera con cuidado.'},
  {need:{mirador:1},text:'Sube al mirador',hint:'Sigue el sendero del páramo hasta el mirador.'}]}
];
const FREE_MISSIONS=[
 {need:{eat:6},text:'Come 6 alimentos'},{need:{acorn:3},text:'Come 3 bellotas'},{need:{rush:3},text:'Come 3 juncos'},
 {need:{chusquea:3},text:'Come 3 chusqueas'},{need:{dahlia:4},text:'Come 4 dalias'},{need:{bath:2},text:'Date 2 baños en las charcas'},
 {need:{seeds:5},text:'Siembra 5 semillas'},{need:{cross:4},text:'Cruza la carretera 4 veces'},{need:{mirador:1},text:'Visita el mirador'},
 {need:{oak:1},text:'Descansa bajo un roble'},{need:{seed_paramo:3},text:'Siembra 3 semillas en el páramo'},{need:{seed_roble:3},text:'Siembra 3 semillas en el robledal'},
 {need:{acorn:1,dahlia:1,rush:1,chusquea:1},text:'Come un alimento de cada ecosistema'}
];
const BIOME_ANCHOR=Object.freeze({roble:[-260,830],turba:[TURB.x+40,TURB.y+20],paramo:[1840,640],arbol:[startPos.x,startPos.y+44]}); // punto de llegada de cada ecosistema
// chapStep: paso dentro del capítulo. freeDone: misiones cumplidas en vida libre (de ellas depende su tráfico).
let chapter=1,chapStep=0,freeRoam=false,freeDone=0,chapterDone=false,pendingScene=null,chapterStartScore=0,freeMission=null,freeNextT=0;
let chapStats={};
let bestChapter=(()=>{try{const n=Number(localStorage.getItem('danta.chapter.v1'));return Number.isFinite(n)?clamp(Math.floor(n),1,7):1;}catch{return 1;}})();
function newChapStats(){chapStats={};for(const k of Object.keys(GOAL_LABEL))chapStats[k]=0;}
newChapStats();
function currentMission(){return freeRoam?freeMission:CHAPTERS[chapter-1].steps[chapStep];}
function goalParts(m){return Object.entries(m.need).map(([k,n])=>({key:k,n,have:Math.min(n,chapStats[k]||0)}));}
function goalMet(m){return goalParts(m).every(p=>p.have>=p.n);}
function missionLine(){
 const m=currentMission();if(!m)return '';
 if(chapterDone)return '¡Misión cumplida!';
 const parts=goalParts(m),pre=freeRoam?'':`${chapStep+1}/${CHAPTERS[chapter-1].steps.length} · `;
 if(parts.length===1)return pre+(parts[0].n>1?`${m.text} (${parts[0].have}/${parts[0].n})`:m.text);
 return pre+parts.map(p=>p.n>1?`${GOAL_LABEL[p.key]} ${p.have}/${p.n}`:`${GOAL_LABEL[p.key]} ${p.have?'✓':'…'}`).join(' · ');
}
// Niveles de tráfico: uno por capítulo. En vida libre sube un nivel cada dos misiones cumplidas.
// La tabla se comparte entre vehículos. Los valores no cambian durante la partida.
const trafficStages=STAGES.map((s,i)=>({...s,level:i+1}));
const kidsTrafficStages=trafficStages.map(s=>({...s,speed:+(s.speed*.8).toFixed(3),
 traffic:s.traffic.map(t=>+(t*1.3).toFixed(2)),cap:Math.max(3,s.cap-1)}));
function difficulty(){
 const i=clamp(freeRoam?1+Math.floor(freeDone/2):chapter,1,STAGES.length)-1;
 return (kidsMode?kidsTrafficStages:trafficStages)[i];
}
function syncHud(){
 scoreEl.textContent=String(score);
 bestEl.textContent=String(best);
 levelEl.textContent=freeRoam?'∞':String(chapter);
}
function updateMission(){
 const line=missionLine(),key=[line,paused,gameOver,gameReady,freeRoam,chapter].join('|');
 if(key===lastMissionKey)return;lastMissionKey=key;
 setText(missionEl,line);missionEl.hidden=!line;missionEl.classList.toggle('done',chapterDone);
 scheduleUiMeasure();
}

// ----- Comida: cada sitio da el alimento de su ecosistema y vuelve a brotar un rato después de comido -----
function spawnFoodAt(site,grown){
 const f={x:site.x,y:site.y,age:grown?2:0,life:Infinity,eaten:false,fade:0,kind:site.kind,site,side:sideOfRoad(site.x,site.y)};
 site.food=f;edibleFlowers.push(f);
}
function resetFood(){edibleFlowers.length=0;for(const s of FOOD_SITES){s.cool=0;s.food=null;spawnFoodAt(s,true);}}
function updateFood(dt){
 for(const s of FOOD_SITES)if(!s.food){s.cool-=dt;if(s.cool<=0&&Math.hypot(s.x-player.x,s.y-player.y)>130)spawnFoodAt(s,false);}
 for(const f of edibleFlowers){
  f.age+=dt;
  if(!f.eaten&&f.age>=.8&&Math.hypot(player.x-f.x,player.y-f.y)<30){
   f.eaten=true;onScore(f);
   break;
  }
 }
 for(let i=edibleFlowers.length-1;i>=0;i--){
  const f=edibleFlowers[i];if(!f.eaten)continue;
  f.fade+=dt;
  if(f.fade>.65){if(f.site){f.site.food=null;f.site.cool=rand(38,60);}edibleFlowers.splice(i,1);}
 }
}
function drawEdibleFlowers(){
 for(const f of edibleFlowers){
  if(!onScreen(f.x,f.y,70))continue;
  if(f.eaten&&dantaMotionEnabled())continue;
  const type=foodType(f);
  const alpha=clamp(f.age/1.3,0,1)*(f.eaten?Math.max(0,1-f.fade/.65):1);
  ctx.save();ctx.translate(f.x,f.y);ctx.globalAlpha=alpha;
  const sc=reducedMotion?1:.75+.25*Math.min(1,f.age/1.3);ctx.scale(sc,sc);
  artGroundShadow(0,13,18,4.5);
  drawFoodIcon(type.key);
  drawFoodValue(type.points,23); // el valor se ve sin abrir tarjetas sobre el mapa
  ctx.restore();
 }
}
// Semillas: cada alimento deja una; la danta la siembra al caminar (es la «jardinera del bosque»).
function plantSeed(dt,dx,dy){
 stepDistance+=Math.hypot(dx,dy);
 if(seedCredits>0&&stepDistance>36&&roadFree(player.x,player.y,20)&&!poolAt(player.x,player.y,6)){
  const x=player.x-player.facing*14,y=player.y+10;
  if(!buds.some(b=>Math.hypot(b.x-x,b.y-y)<27)){
   buds.push({x,y,age:0,hue:Math.floor(rand(0,3))});seedCredits--;runStats.seedsPlanted++;chapStats.seeds++;
   {const k='seed_'+biomeAt(x,y);if(k in chapStats)chapStats[k]++;} // la semilla cuenta también para su ecosistema
   if(playTime-(plantSeed.sfxT||-9)>.4){plantSeed.sfxT=playTime;sfxSprout();}
   if(buds.length>70)buds.shift();
   checkGoal();
  }
  stepDistance=0;
 }
 for(const bud of buds)bud.age+=dt;
}
// Los brotes crecen y, con el tiempo, florecen: el rastro de la danta se queda en el bosque.
function drawGarden(){
 ctx.save();
 for(const bud of buds){
  if(!onScreen(bud.x,bud.y,30))continue;
  const growth=reducedMotion?1:clamp(bud.age/5,0,1),bloom=reducedMotion?1:clamp((bud.age-14)/5,0,1);
  ctx.fillStyle='#a2936b';ctx.beginPath();ctx.ellipse(bud.x,bud.y,2.5,1.6,0,0,Math.PI*2);ctx.fill();
  if(growth>.1){
   ctx.strokeStyle='#82a677';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(bud.x,bud.y);ctx.lineTo(bud.x,bud.y-growth*9-bloom*4);ctx.stroke();
   ctx.fillStyle='#a4c68c';for(const dir of [-1,1]){ctx.beginPath();ctx.ellipse(bud.x+dir*3,bud.y-growth*6,4*growth,2.4*growth,dir*.5,0,Math.PI*2);ctx.fill();}
  }
  if(bloom>0){
   const y=bud.y-13;ctx.fillStyle=['#eebac9','#e5d0ef','#f4e7ba'][bud.hue||0];
   for(let k=0;k<5;k++){const a=k*Math.PI*.4;ctx.beginPath();ctx.arc(bud.x+Math.cos(a)*3*bloom,y+Math.sin(a)*3*bloom,2.6*bloom,0,Math.PI*2);ctx.fill();}
   ctx.fillStyle='#d8bd76';ctx.beginPath();ctx.arc(bud.x,y,1.8*bloom,0,Math.PI*2);ctx.fill();
  }
 }
 ctx.restore();
}

// ----- Puntos y avance de la misión -----
function onScore(food){
 const type=foodType(food);
 comboCount++;comboTimer=COMBO_WINDOW;
 let gained=type.points;
 if(comboCount>=3){gained*=2;spawnFloatText(player.x,player.y-80,'¡Racha ×2!','good');sfxCombo(comboCount);if(comboCount===3)celebrate(2,{title:'¡Racha de 3!',sub:'Puntos ×2'});}
 score+=gained;foodsEaten++;chapStats.eat++;chapStats[type.key]++;if(type.key==='acorn')runStats.acorns++;
 recoverHealth();updateBest();syncHud();pulse(scoreEl);popScore(gained);
 eatPose=1;dantaFace.biteKind=type.key;dantaFace.chewStart=dantaFace.clock;dantaFace.chewLength=faceBetween(1.9,2.3);seedCredits=Math.min(5,seedCredits+1);
 sfxEat(type.points);
 celebrate(1,{x:food.x,y:food.y,text:'+'+gained,gold:gained>=8});
 if(tut.step>=0)tut.ate=true;
 earnSticker('food_'+type.key);
 announce(`${type.name}, más ${gained} ${gained===1?'punto':'puntos'}. Total ${score}.`);
 checkGoal();
}
function checkGoal(){
 const m=currentMission();
 if(!m||chapterDone||gameOver)return;
 updateMission();
 if(!goalMet(m))return;
 if(freeRoam){
  chapterDone=true;lastMissionKey='';updateMission();freeDone++;
  score+=15;updateBest();syncHud();
  celebrate(2,{title:'¡Misión cumplida!',sub:'+15 puntos'});announce('Misión cumplida. Quince puntos de bono. Las mariposas llegan a celebrar.');sfxFanfare();
  butterflySwarm(5);sfxBloom(); // el bosque sano se llena de vida
  freeNextT=3;saveRun();
  return;
 }
 const steps=CHAPTERS[chapter-1].steps;
 if(chapStep<steps.length-1){ // paso cumplido: sigue el siguiente paso del mismo capítulo
  score+=8;updateBest();syncHud();sfxFanfare();
  chapStep++;newChapStats();lastMissionKey='';updateMission();
  const st=steps[chapStep];
  celebrate(2,{title:`¡Paso ${chapStep} de ${steps.length} cumplido!`,sub:gx(st.text)});
  showToast(st.hint,5.5,'star');announce(`Paso cumplido, ocho puntos. Ahora: ${st.text}. ${st.hint}`);
  compass.target=missionTarget();startPreview(compass.target);
  saveRun();
  return;
 }
 chapterDone=true;lastMissionKey='';updateMission();
 player.shield=Math.max(player.shield,2.4); // nada la lastima mientras llega la escena
 score+=20;updateBest();syncHud();
 celebrate(2,{title:'¡Capítulo cumplido!',sub:`Capítulo ${chapter} · +20 puntos`});announce(`Capítulo ${chapter} completo. Veinte puntos de bono.`);sfxFanfare();
 pendingScene={key:CHAPTERS[chapter-1].scene,delay:1.5,wait:0};
 // Si se cierra antes de la escena, el capítulo y la lámina ya están ganados.
 const sticker=SCENES[pendingScene.key].sticker;
 if(sticker)earnSticker(sticker,true);
 unlockChapter(chapter+1);
 saveRun();
}
function unlockChapter(n){
 if(n<=bestChapter)return;
 bestChapter=n;
 try{localStorage.setItem('danta.chapter.v1',String(n))}catch{}
}
// La escena de capítulo espera a que la danta esté fuera de la calzada y no haya un encuentro en marcha.
function tickChapterFlow(dt){
 if(freeRoam&&chapterDone){freeNextT-=dt;if(freeNextT<=0){pickFreeMission(true);saveRun();}}
 if(!pendingScene)return;
 player.shield=Math.max(player.shield,.6);
 pendingScene.delay-=dt;pendingScene.wait+=dt;
 if(pendingScene.delay>0)return;
 if(encounter.phase==='active'||encounter.phase==='warning')beginRetreat(true);
 const road=roadNear(player.x),offRoad=Math.abs(player.y-road.y)*road.c>road.w*.62+14;
 if((offRoad&&encounter.phase==='idle')||pendingScene.wait>9){
  const key=pendingScene.key;pendingScene=null;
  startCine(key,advanceChapter);
 }
}
function advanceChapter(){
 if(chapter>=CHAPTERS.length){
  freeRoam=true;freeDone=Math.max(freeDone,10);chapterStartScore=score; // tras la aventura, la vida libre va con el tráfico al máximo
  pickFreeMission(false);saveRun();
  showWinCard();
  return;
 }
 chapter++;
 startChapter(true);saveRun();
}
function startChapter(announceIt){
 chapterDone=false;chapStep=0;newChapStats();chapterStartScore=score;lastMissionKey='';
 const c=CHAPTERS[chapter-1],m=c.steps[0];
 syncHud();updateMission();
 if(announceIt){
  celebrate(2,{title:gx(`Capítulo ${chapter} · ${c.name}`),sub:gx(m.text)});sfxLevelUp();
  showToast(m.hint,5.5,'star');
  announce(`Capítulo ${chapter}: ${c.name}. ${m.text}. ${m.hint}${chapter>1?' Ahora hay un poco más de tráfico.':''}`);
  startPreview(missionTarget()); // la cámara muestra hacia dónde hay que ir
 }
}
function pickFreeMission(announceIt){
 const pool=FREE_MISSIONS.filter(m=>m!==freeMission);
 freeMission=pool[Math.floor(Math.random()*pool.length)];
 chapterDone=false;newChapStats();lastMissionKey='';updateMission();syncHud();
 if(announceIt){showToast('Nueva misión: '+freeMission.text,3.5,'star');announce('Nueva misión. '+freeMission.text);}
}
// Punto al que señala la flecha de la misión: el objetivo pendiente más cercano.
function missionTarget(){
 const m=currentMission();
 if(!m||chapterDone||gameOver)return null;
 const part=goalParts(m).find(p=>p.have<p.n);if(!part)return null;
 const nearest=(list)=>{let best=null,bd=1e9;for(const o of list){const d=Math.hypot(o.x-player.x,o.y-player.y);if(d<bd){bd=d;best=o;}}return best;};
 const k=part.key;
 let kind=k==='eat'||k==='seeds'?null:k;
 if(k==='bath'){const p=nearest(POOLS.filter(q=>q!==bath.last));return p?{x:p.x,y:p.y,icon:'pool'}:null;} // cada baño, en una charca distinta de la anterior
 if(k==='mirador')return {x:MIRADOR.x,y:MIRADOR.y+26,icon:'star'};
 if(k==='cross'){ // la otra orilla respecto a la última que pisó (no cambia a mitad de la calzada), donde haya sitio para llegar
  const side=lastBank||sideOfRoad(player.x,player.y);
  for(let d=0;d<=900;d+=30)for(const x of d?[player.x+d,player.x-d]:[player.x]){
   if(x<WALK.x0+20||x>WALK.x1-20)continue;
   const y=roadsideY(x,-side,70);
   if(y>walkTop(x)+8&&y<WALK.y1-8&&safelyOnSide(x,y,-side)&&!propBlocks(x,y))return {x,y,icon:'star'};
  }
  return null;
 }
 if(k==='cabin'){const c=PROPS.find(p=>p.name==='cabin');return {x:c.x+58,y:c.y+28,icon:'star'};}
 if(k==='oak'){const o=nearest(SCENERY.filter(s=>s.oak&&s.x>WALK.x0+30&&s.x<WALK.x1-30&&s.y<WALK.y1-12&&s.y>walkTop(s.x)+24));return o?{x:o.x,y:o.y+8,icon:'hide'}:null;}
 if(k.startsWith('v_')){const a=BIOME_ANCHOR[k.slice(2)];return {x:a[0],y:a[1],icon:'star'};}
 if(k.startsWith('seed_')){
  const b=k.slice(5);
  if(seedCredits>0){if(biomeAt(player.x,player.y)===b)return null;const a=BIOME_ANCHOR[b];return {x:a[0],y:a[1],icon:'sprout'};} // lleva semillas: ir al ecosistema y caminar
  kind=FOOD_BY_BIOME[b];
 }
 if(k==='seeds'&&seedCredits>0)return null; // ya lleva semillas: solo tiene que caminar
 const food=nearest(edibleFlowers.filter(f=>!f.eaten&&(!kind||f.kind===kind)));
 if(food)return {x:food.x,y:food.y,icon:'food_'+food.kind};
 const site=nearest(FOOD_SITES.filter(s=>!kind||s.kind===kind));
 return site?{x:site.x,y:site.y,icon:'food_'+site.kind}:null;
}
function calcStars(){return freeRoam?3:chapter>=4?2:chapter>=2?1:0;}

function resetRound(clearScore=false,fromChapter=1){
 if(cine.active)abortCine();
 preview.active=false;
 // fromChapter: 1–6 capítulo de la aventura; 0 vida libre desde cero; 7 vida libre conservando su nivel de tráfico
 const free=fromChapter<1||fromChapter>CHAPTERS.length;
 if(fromChapter<1)freeDone=0;
 chapter=free?CHAPTERS.length:fromChapter;chapStep=0;freeRoam=free;freeMission=null;pendingScene=null;
 if(clearScore){score=free||chapter>1?chapterStartScore:0;foodsEaten=0;runBanked=score;}
 runStartBest=best;
 gameOver=false;overlay.hidden=true;respawnPlayer();resetFood();
 buds.length=0;playTime=0;eatPose=0;seedCredits=0;stepDistance=0;frameAccumulator=0;
 runStats={crossings:0,seedsPlanted:0,acorns:0,banks:0,cleanEscapes:0,nearMisses:0,baths:0};damageInEncounter=false;
 comboCount=0;comboTimer=0;shake=0;hurtFlash=0;particles.length=0;banners.length=0;
 screenConfetti.length=0;bannerRect=null;toastPlaceT=scorePopUntil=0;document.querySelector('#scorePop').hidden=true;
 plantSeed.sfxT=-9;saveT=3;idleT=0;
 lastBank=safelyOnSide(player.x,player.y,1)?1:(safelyOnSide(player.x,player.y,-1)?-1:0);
 mascotEl.classList.remove('dance');
 resetDantaExpressions();resetTraffic();resetEncounter();resetExtras();updateCamera(0,true);cacheUiRects();
 if(free){
  chapterStartScore=score;pickFreeMission(false);
  celebrate(2,{title:'Vida libre',sub:freeMission.text});showToast('Misión: '+freeMission.text+'. Al cumplirla llega otra.',4.5,'star');
  announce('Vida libre. Misión: '+freeMission.text);
 }else startChapter(true);
 compass.target=missionTarget();drawMiniMap();
 tut.ate=false;if(tut.step>=0){tut.step=0;showToast('Toca la pantalla y arrastra el dedo para caminar.',5.5);}
}
function endGame(){
 if(gameOver)return;
 gameOver=true;player.alive=false;pendingScene=null;updateBest();bankRun();clearRun();syncHud();feedbackHit();needsRedraw=true;
 overlay.hidden=false;
 announce(freeRoam?`Fin de la partida. Puntuación ${score}. Puedes seguir en vida libre.`:`Fin de la partida. Puntuación ${score}. Llegaste al capítulo ${chapter}. Puedes seguir desde ese capítulo.`);
 factIdx=(factIdx+1)%FACTS.length;try{localStorage.setItem('danta.fact.v1',String(factIdx))}catch{} // rota la curiosidad en cada partida
 clearAllInputs();updateMission();refreshModal('end');
}
// ===== Tutorial jugado: pistas breves solo la primera vez =====
function tickTutorial(dt){
 if(tut.step<0||gameOver)return;
 if(tut.step===0){if(stepDistance>55||runStats.seedsPlanted>0||Math.hypot(player.x-startPos.x,player.y-startPos.y)>60){tut.step=1;showToast('¡Acércate a la comida para comerla!',3.5,'food_dahlia');}}
 else if(tut.step===1){if(tut.ate)tut.step=2;}
 else if(tut.step===2){const r=roadNear(player.x);if(Math.abs(player.y-r.y)*r.c<r.w*.9+70){tut.step=3;showToast('¡Mira a ambos lados antes de cruzar!',4,'alert');announce('Mira a ambos lados antes de cruzar.');}}
 else if(tut.step===3){if(runStats.crossings>=1){tut.step=-1;try{localStorage.setItem('danta.tut.v1','done')}catch{}}}
}

// ===== Guardado automático: si el navegador se cierra sin querer, la partida se retoma donde iba =====
// Se guarda cada pocos segundos, al cumplir cada paso, al pausar y cuando la página pasa a segundo plano.
const RUN_KEY='danta.run.v1';
let saveT=3,saveFailed=false;
// El orden de los sitios es fijo. null indica alimento disponible, -1 el instante
// en que acaba de comerse y un número no negativo los segundos hasta que rebrote.
function restoreFood(cooldowns){
 if(!Array.isArray(cooldowns)||cooldowns.length!==FOOD_SITES.length)return;
 for(let i=0;i<FOOD_SITES.length;i++){
  const seconds=cooldowns[i];
  if(!Number.isFinite(seconds)||seconds< -1)continue;
  const site=FOOD_SITES[i];
  site.cool=seconds===-1?rand(38,60):clamp(seconds,0,60);site.food=null;
 }
 for(let i=edibleFlowers.length-1;i>=0;i--)if(!edibleFlowers[i].site.food)edibleFlowers.splice(i,1);
}
function runSnapshot(){
 const pos=cine.active&&cine.saved?cine.saved:player;
 return {v:1,at:Date.now(),kids:kidsMode,sex:dantaSex,chapter,step:chapStep,free:freeRoam,freeDone,freeIdx:freeRoam?FREE_MISSIONS.indexOf(freeMission):-1,
  score,startScore:chapterStartScore,banked:runBanked,foods:foodsEaten,stats:{...chapStats},run:{...runStats},
  health:+healthState.value.toFixed(1),meal:Math.round(healthState.sinceMeal),x:Math.round(pos.x),y:Math.round(pos.y),facing:pos.facing<0?-1:1,
  time:Math.round(playTime),seeds:seedCredits,tut:tut.step,ate:tut.ate,
  lastPool:POOLS.indexOf(bath.last),combo:comboCount,comboTimer,stepDistance,
  cooldowns:FOOD_SITES.map(s=>s.food?(s.food.eaten?-1:null):Math.ceil(Math.max(0,s.cool))),
  buds:buds.slice(-40).map(b=>[Math.round(b.x),Math.round(b.y),Math.min(30,Math.round(b.age)),b.hue||0])};
}
function saveRun(){
 if(!gameReady||gameOver||intro)return;
 const s=runSnapshot();
 if(!freeRoam&&(chapterDone||pendingScene||cine.active)){ // capítulo recién cumplido: se guarda ya el comienzo del siguiente
  s.step=0;s.stats={};s.startScore=score;
  if(chapter>=CHAPTERS.length){s.free=true;s.freeDone=Math.max(freeDone,10);s.freeIdx=-1;}else s.chapter=chapter+1;
 }
 // Conservar en esta pestaña incluso si se llenó la cuota o se bloqueó el almacenamiento.
 savedRun=s;
 try{localStorage.setItem(RUN_KEY,JSON.stringify(s));saveFailed=false;}
 catch{saveFailed=true;}
 return !saveFailed;
}
function clearRun(){savedRun=null;saveFailed=false;try{localStorage.removeItem(RUN_KEY)}catch{saveFailed=true;}}
function loadRun(){
 try{
  const s=JSON.parse(localStorage.getItem(RUN_KEY)||'null');
  if(!s||s.v!==1||!Number.isFinite(s.score)||s.score<0)return null;
  if(!s.free&&!(Number.isInteger(s.chapter)&&s.chapter>=1&&s.chapter<=CHAPTERS.length))return null;
  return s;
 }catch{return null;}
}
let savedRun=loadRun();
function savedRunLabel(){
 const s=savedRun;if(!s)return '';
 return s.free?'Continuar partida · vida libre':`Continuar partida · capítulo ${s.chapter}, paso ${clamp((s.step|0)+1,1,3)}`;
}
function restoreRun(){
 const s=savedRun;if(!s||!gameReady)return;
 const num=(v,d=0)=>Number.isFinite(v)?v:d;
 if(!!s.kids!==kidsMode){kidsMode=!!s.kids;try{localStorage.setItem('danta.kids.v1',kidsMode?'on':'off')}catch{}syncKidsButton();}
 if(s.sex==='m'||s.sex==='f')setSex(s.sex);
 clearAllInputs();intro=false;gameOver=false;pauseKind='pause';
 if(!overlay.hidden||paused)setPaused(false);
 if(s.free)freeDone=clamp(Math.floor(num(s.freeDone)),0,999);
 chapterStartScore=Math.max(0,Math.floor(num(s.startScore)));
 resetRound(true,s.free?7:s.chapter);
 // lo guardado sustituye a los valores de comienzo
 score=Math.max(0,Math.floor(num(s.score)));runBanked=clamp(Math.floor(num(s.banked)),0,score);foodsEaten=Math.max(0,Math.floor(num(s.foods)));
 if(s.free){
  if(Number.isInteger(s.freeIdx)&&FREE_MISSIONS[s.freeIdx])freeMission=FREE_MISSIONS[s.freeIdx];
 }else{
  chapStep=clamp(Math.floor(num(s.step)),0,CHAPTERS[chapter-1].steps.length-1);
  unlockChapter(chapter);
 }
 newChapStats();if(s.stats)for(const k of Object.keys(chapStats))if(Number.isFinite(s.stats[k]))chapStats[k]=Math.max(0,s.stats[k]);
 // Las partidas v1 guardadas durante los tres segundos de celebración ya incluyen el bono.
 if(s.free&&goalMet(freeMission))pickFreeMission(false);
 if(s.run)for(const k of Object.keys(runStats))if(Number.isFinite(s.run[k]))runStats[k]=Math.max(0,s.run[k]);
 restoreFood(s.cooldowns);
 if(Number.isInteger(s.lastPool))bath.last=POOLS[s.lastPool]||null;
 comboTimer=clamp(num(s.comboTimer),0,COMBO_WINDOW);comboCount=comboTimer>0?Math.max(0,Math.floor(num(s.combo))):0;
 stepDistance=clamp(num(s.stepDistance),0,37);
 healthState.value=clamp(num(s.health,kidsMode?5:100),1,kidsMode?5:HEALTH_RULES.max);healthState.sinceMeal=Math.min(num(s.meal),8); // al volver, un rato sin hambre
 const x=num(s.x,startPos.x),y=num(s.y,startPos.y);
 if(x>=WALK.x0&&x<=WALK.x1&&y>=walkTop(x)&&y<=WALK.y1&&!propBlocks(x,y)&&roadFree(x,y,16)){player.x=x;player.y=y;player.scale=sceneScale(y);}
 player.facing=s.facing<0?-1:1;player.shield=2.5;playTime=Math.max(0,num(s.time));seedCredits=clamp(Math.floor(num(s.seeds)),0,5);
 buds.length=0;if(Array.isArray(s.buds))for(const b of s.buds.slice(-40))if(Array.isArray(b)&&Number.isFinite(b[0])&&Number.isFinite(b[1]))buds.push({x:b[0],y:b[1],age:num(b[2],20),hue:clamp(Math.floor(num(b[3])),0,2)});
 if(tut.step!==-1&&Number.isInteger(s.tut))tut.step=clamp(s.tut,-1,3);
 tut.ate=!!s.ate||foodsEaten>0;
 lastBank=safelyOnSide(player.x,player.y,1)?1:(safelyOnSide(player.x,player.y,-1)?-1:0);
 particles.length=0;banners.length=0;preview.active=false;chapterDone=false;
 place.biome=biomeAt(player.x,player.y);place.seen.add(place.biome); // sin repetir el rótulo del ecosistema donde ya estaba
 syncHud();syncHealth();lastMissionKey='';updateMission();updateCamera(0,true);compass.target=missionTarget();drawMiniMap();
 const m=currentMission();
 celebrate(2,{title:'Partida recuperada',sub:freeRoam?'Vida libre':gx(`Capítulo ${chapter} · ${CHAPTERS[chapter-1].name}`)});
 showToast('Seguimos donde ibas. '+m.text+'.',4.5,'star');announce('Partida recuperada. '+m.text);
 saveT=3;
}
function tickAutosave(dt){saveT-=dt;if(saveT<=0){saveT=4;saveRun();}}
window.addEventListener('pagehide',saveRun);

// ===== Pausa por inactividad =====
// Antes, con la pantalla encendida y sin que nadie tocara nada, la danta moría de hambre en unos
// dos minutos y medio y la partida guardada se borraba. Ahora, si pasan IDLE_PAUSE_S segundos de juego sin
// tocar la pantalla, el ratón ni el teclado, la partida se pausa y se guarda. Mantener el dedo en la palanca
// o una flecha pulsada cuenta como juego activo. El reloj solo corre durante el juego: no cuenta la escena de
// capítulo, la vista previa del objetivo, el mapa abierto ni la pausa.
const IDLE_PAUSE_S=30;
let idleT=0;
function markActive(){idleT=0;}
for(const type of ['pointerdown','pointermove','keydown','wheel','touchstart'])window.addEventListener(type,markActive,{capture:true,passive:true});
// Devuelve true si acaba de pausar la partida.
function tickIdle(dt){
 if(stick.active||input.up||input.down||input.left||input.right){idleT=0;return false;}
 idleT+=dt;
 if(idleT<IDLE_PAUSE_S)return false;
 idleT=0;pauseKind='idle';setPaused(true);
 announce('Partida en pausa porque nadie jugó en un rato. Tu avance quedó guardado. Toca «Continuar» para seguir.');
 return true;
}
