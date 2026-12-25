// ===== Encuentro con el cazador furtivo (v9): sigilo, sin disparos ni mordidas =====
// Apto para niñas y niños: el cazador busca, su perro persigue y ladra; la danta se esconde bajo un roble o se
// aleja, y la patrulla de guardaparques los hace retirarse. Cazar en el parque está prohibido: ese es el mensaje.
ICON_DRAW.bark=g=>{ // ladrido: hocico abierto con ondas de sonido
 g.beginPath();g.moveTo(3.4,8);g.lineTo(11,10.4);g.lineTo(11,14);g.lineTo(3.4,16.6);g.closePath();g.fillStyle=ART.cream;g.fill();g.stroke();
 g.lineWidth=2;for(const r of [3.6,6.6,9.6]){g.beginPath();g.arc(11.6,12.2,r,-.95,.95);g.stroke();}
};
ICON_DRAW.hide=g=>{ // escondite: hojas de roble
 for(const [a,c] of [[-.75,ART.mint],[.1,'#A9D3B1'],[.95,ART.mint]]){g.save();g.translate(12,19);g.rotate(a);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-5.4,-4.6,-5,-12.6,0,-16.4);g.bezierCurveTo(5,-12.6,5.4,-4.6,0,0);g.closePath();g.fillStyle=c;g.fill();g.stroke();g.lineWidth=1.3;g.beginPath();g.moveTo(0,-2.4);g.lineTo(0,-12.6);g.stroke();g.restore();}
};
ICON_DRAW.pool=g=>{ // charca
 g.beginPath();g.ellipse(12,14.4,9.2,5.4,0,0,ART_TAU);g.fillStyle='#8FB6C9';g.fill();g.stroke();
 g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.6;g.beginPath();g.ellipse(10,13.2,4,1.8,0,Math.PI*1.05,Math.PI*1.8);g.stroke();
 g.strokeStyle=ICON_INK;g.lineWidth=1.8;g.beginPath();g.moveTo(12,3);g.bezierCurveTo(9.6,6.2,9.8,8.2,12,8.2);g.bezierCurveTo(14.2,8.2,14.4,6.2,12,3);g.closePath();g.fillStyle='#CFE3EE';g.fill();g.stroke();
};
function playerHidden(){return underOak(player.x,player.y);}
function updateEncounterHint(){
 let text='';
 const e=encounter;
 if(e.phase==='warning')text=kidsMode?'¡Un pizote curioso se acerca!':'Se oyen pasos y un perro…';
 if(e.phase==='active')text=e.pizote?'Pizote curioso · ¡protege tu comida!':healthState.stun>0?'¡Qué susto! Prepárate para correr':e.hidden?'¡Bien escondid{a|o}! Bajo los robles no te ven':e.dog?.state==='windup'?'¡El perro va a saltar! Corre':e.hunter?.alert>0?'¡Te vieron! Aléjate o escóndete bajo un roble':e.patrolCalled?'La patrulla de guardaparques viene en camino':'Cazador furtivo cerca · escóndete bajo un roble';
 if(e.phase==='retreat')text=kidsMode?'La patrulla acompaña al pizote de vuelta al bosque':'Los guardaparques hacen retirarse al cazador';
 text=gx(text);
 if(encounterHint.textContent!==text){setText(encounterHint,text);encounterHint.hidden=!text;scheduleUiMeasure();}
}
function beginEncounter(){
 if(difficulty().level<3||gameOver||encounter.phase!=='idle'||cars.some(c=>c.sinac)||pendingScene)return false;
 const entry=findEncounterEntry();if(!entry)return false;
 const e=encounter;
 e.phase='warning';e.clock=0;e.side=entry.side;e.encounters++;e.hidden=false;e.hideT=0;e.hideSaid=false;
 damageInEncounter=false;
 if(kidsMode){
  e.hunter=null;e.dog=null;
  const p=bankPoint(entry.x,entry.y,entry.side);
  e.pizote={x:p.x,y:p.y,facing:1,walk:0,target:null,roam:0};
  e.duration=encounterBetween(9,13);
  showToast('¡Un pizote curioso busca comida!',3,'coati');announce('Un pizote curioso se acerca. Puede llevarse un alimento.');
  earnSticker('pizote');
 }else{
  e.pizote=null;
  e.hunter={x:entry.x,y:entry.y,facing:1,walk:0,target:null,roam:0,alert:0,shoutT:0};
  const p=bankPoint(entry.x+32,entry.y+15,entry.side);
  e.dog={...p,facing:1,walk:0,state:'wander',clock:0,cooldown:2,target:null,roam:0,track:0};
  e.duration=encounterBetween(12,17);
  showToast('¡Cuidado! Anda un cazador furtivo con su perro. Escóndete bajo un roble o aléjate.',4,'hide');
  announce('Se acerca un cazador furtivo con un perro. Cazar aquí está prohibido. Escóndete bajo un roble o aléjate hasta que lleguen los guardaparques.');sfxBark();sfxShout('ey');
 }
 e.patrolCalled=false;e.patrolRetry=0;
 updateEncounterHint();return true;
}
function beginRetreat(approaching=false){
 const e=encounter;
 if(!['active','warning'].includes(e.phase))return;
 if(e.phase==='active'&&!damageInEncounter&&!kidsMode){runStats.cleanEscapes++;earnSticker('guardaparques');}
 e.phase='retreat';e.retreatTime=0;e.hidden=false;
 if(e.hunter)e.hunter.alert=0;
 if(e.dog){e.dog.state='retreat';e.dog.target=null;}
 if(e.hunter&&!kidsMode)sfxShout('uy');
 healthState.stun=0;healthState.threatGrace=Math.max(healthState.threatGrace,2);
 const msg=kidsMode?'El pizote vuelve al bosque con la patrulla.':'Cazar aquí está prohibido: el cazador y su perro se van.';
 showToast(approaching?`Se acercan los guardaparques. ${msg}`:`Llegaron los guardaparques. ${msg}`,3.5,'veh_sinac_r');
 announce(kidsMode?'La patrulla de guardaparques acompaña al pizote de vuelta al bosque.':'La patrulla de guardaparques hace retirarse al cazador furtivo y a su perro.');updateEncounterHint();
}
function updateEncounter(dt){
 const e=encounter;
 if(e.pendingPatrol){e.patrolRetry-=dt;if(e.patrolRetry<=0){if(spawnSinacPatrol())e.pendingPatrol=false;e.patrolRetry=.5;}}
 if(e.phase==='idle'){
  if(difficulty().level>=3){e.nextAt-=dt;if(e.nextAt<=0){if(e.pendingPatrol||!beginEncounter())e.nextAt=3;}}
  return;
 }
 e.clock+=dt;
 if(e.phase==='warning'){
  if(e.clock>=2.5){e.phase='active';e.clock=0;}
  updateEncounterHint();return;
 }
 const h=e.hunter,d=e.dog;
 if(e.phase==='retreat'){
  e.retreatTime+=dt;
  for(const actor of [h,d,e.pizote])if(actor)moveBankActor(actor,bankPoint(actor.x+actor.facing*180,actor.y+e.side*120,e.side),75,dt);
  if(e.retreatTime>=3){e.phase='idle';e.hunter=e.dog=null;e.pizote=null;e.nextAt=encounterBetween(50,75);e.clock=0;}
  updateEncounterHint();return;
 }
 if(e.clock>=e.duration){
  e.patrolCalled=true;e.patrolRetry-=dt;
  if(e.patrolRetry<=0){spawnSinacPatrol();e.patrolRetry=.5;}
 }
 // En cuanto la patrulla entra en pantalla, el encuentro termina.
 const arriving=cars.find(c=>c.sinac&&(()=>{const p=lanePose(c.d,c.dir,c.laneT),x=imageLeft+p.x*imageScale;return x>=-40&&x<=viewportW+40;})());
 if(arriving){beginRetreat();return;}
 // Ventana máxima aunque el tráfico retrase la entrada de la patrulla.
 if(e.clock>=e.duration+2){e.pendingPatrol=!cars.some(c=>c.sinac);beginRetreat(true);return;}
 if(e.pizote){updatePizote(dt);updateEncounterHint();return;}
 const sameBank=safelyOnSide(player.x,player.y,e.side);
 const dogDistance=Math.hypot(player.x-d.x,player.y-d.y),hunterDistance=Math.hypot(player.x-h.x,player.y-h.y);
 // Escondite: bajo la copa de un roble ni el cazador ni el perro encuentran a la danta.
 e.hidden=playerHidden();
 if(e.hidden){
  e.hideT+=dt;d.track=0;
  if(e.hideT>1.6&&!e.hideSaid){e.hideSaid=true;spawnFloatText(player.x,player.y-88,'¡No te ven!','good');sfxSprout();earnSticker('roble');}
 }else e.hideT=0;
 // El cazador solo mira: si ve a la danta, avisa a su perro. Nunca dispara.
 h.alert=Math.max(0,h.alert-dt);h.shoutT=Math.max(0,h.shoutT-dt);
 const seen=!e.hidden&&sameBank&&hunterDistance<235;
 if(seen){
  h.facing=player.x<h.x?-1:1;d.track=5;
  if(h.shoutT<=0){h.shoutT=4.5;h.alert=1.3;sfxShout('ey');spawnFloatText(h.x,h.y-96,'¡Allá va!','warn');announce('El cazador vio {a la danta|al danto}. Aléjate o escóndete bajo un roble.');}
 }else if(h.alert<=0){
  h.roam-=dt;
  if(!h.target||h.roam<=0){ // camina despacio hacia donde anda la danta, sin saber exactamente dónde está
   const k=e.hidden?.15:.45;h.target=bankPoint(lerp(h.x,player.x,k)+encounterBetween(-90,90),lerp(h.y,player.y,k)+encounterBetween(-60,60),e.side);h.roam=encounterBetween(2.5,4.5);
  }
  moveBankActor(h,h.target,27,dt);
 }
 // El perro: persigue si le avisaron o si la danta pasa cerca; al alcanzarla ladra y la asusta (sin mordida).
 d.cooldown=Math.max(0,d.cooldown-dt);d.clock+=dt;d.track=Math.max(0,d.track-dt);
 if(d.state==='bark'){
  if(healthState.stun<=0){d.state='recover';d.clock=0;d.cooldown=2.4;}
 }else if(d.state==='windup'){
  if(!sameBank||e.hidden||healthState.threatGrace>0){d.state='recover';d.clock=0;d.cooldown=2;}
  else if(d.clock>=.5){d.state='lunge';d.clock=0;}
 }else if(d.state==='lunge'){
  moveBankActor(d,d.target,225,dt);
  if(sameBank&&!e.hidden&&Math.hypot(player.x-d.x,player.y-d.y)<25&&damagePlayer(HEALTH_RULES.bite,'scare')){d.state='bark';d.clock=0;}
  else if(d.clock>=.32){d.state='recover';d.clock=0;d.cooldown=2.4;}
 }else if(d.state==='recover'){
  if(d.clock>=.55){d.state='wander';d.clock=0;}
 }else{
  const chasing=!e.hidden&&healthState.threatGrace<=0&&(d.track>0?dogDistance<430:dogDistance<150);
  if(chasing){
   if(sameBank&&dogDistance<72&&d.cooldown<=0){d.state='windup';d.clock=0;d.target={x:player.x,y:player.y};sfxGrowl();sfxBark();}
   else moveBankActor(d,player,sameBank?132:90,dt);
  }else{
   d.roam-=dt;if(!d.target||d.roam<=0){d.target=chooseBankTarget(h,65);d.roam=encounterBetween(2,4);}moveBankActor(d,d.target,38,dt);
  }
 }
 updateEncounterHint();
}
function hunterPose(actor){
 const e=encounter;
 if(e.phase==='retreat')return (e.retreatTime||0)<.75?'hunter_startled':'hunter_retreat';
 if(e.phase==='warning'||actor.alert>0)return 'hunter_alert';
 return Math.floor((actor.walk||0)*.4)%2?'hunter_walk2':'hunter_walk1';
}
function dogPose(state){
 if(state==='retreat')return 'dog_sit';
 if(state==='lunge')return 'dog_leap';
 if(state==='windup'||state==='recover'||state==='bark')return 'dog_alert';
 return 'dog_sniff';
}
function drawEncounterActor(actor,kind){
 if(!actor)return;
 // El cazador se dibuja a la misma escala que las demás personas (sin reducción por profundidad).
 const e=encounter,scale=kind==='hunter'?1:sceneScale(actor.y);
 const alpha=e.phase==='warning'?clamp(e.clock,0,1):e.phase==='retreat'?clamp(1-e.retreatTime/3,0,1):1;
 ctx.save();ctx.translate(actor.x,actor.y);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
 ctx.fillStyle=ART.ground;ctx.beginPath();ctx.ellipse(0,10,kind==='dog'?23:kind==='hunter'?17:15,5,0,0,Math.PI*2);ctx.fill();
 ctx.scale(actor.facing,1);
 const gait=charGait(actor.walk);
 ctx.translate(0,10+gait.y);ctx.rotate(gait.rot);
 if(kind==='hunter'){
  // la pose de retirada mira hacia la izquierda en la lámina: se compensa para que mire hacia donde camina
  const pose=hunterPose(actor);ctx.rotate(-gait.rot);ctx.translate(0,-gait.y*.6);
  drawCharAnchored(pose,CHAR_UNITS.hunter,pose==='hunter_retreat');
 }
 else if(kind==='pizote')drawCharArt('coati',CHAR_UNITS.coati,.55);
 else{
  const pose=dogPose(actor.state);
  if(actor.state==='bark'&&!reducedMotion)ctx.translate(Math.sin(performance.now()/22)*1.4,0);
  drawCharArt(pose,CHAR_UNITS.dog,.5,pose==='dog_leap'?-6:0);
 }
 ctx.restore();
 ctx.save();ctx.globalAlpha=alpha;
 if(kind==='hunter'&&actor.alert>0&&e.phase==='active')drawAlertBalloon(actor.x,actor.y-96,'alert',1.25/imageScale,1.3-actor.alert);
 if(kind==='dog'){
  if(actor.state==='windup')drawAlertBalloon(actor.x+actor.facing*10*scale,actor.y-44*scale,'alert',1.25/imageScale,actor.clock);
  else if(actor.state==='bark')drawAlertBalloon(actor.x+actor.facing*14*scale,actor.y-46*scale,'bark',1.5/imageScale,actor.clock,true);
 }
 ctx.restore();
}
// Globo de aviso único del juego: crema con contorno de tinta e icono dibujado (sin texto ni emoji).
// icon: 'alert' (exclamación) o cualquier icono de ICON_DRAW ('bark', 'hunger', 'hide', 'heart'…). impact añade rayitas alrededor.
function drawAlertBalloon(x,y,icon,size=1,t=0,impact=false){
 const s=size,r=10*s;
 ctx.save();ctx.translate(x,y);
 const pop=reducedMotion?1:artEase.outBack(clamp(t/.3,0,1));ctx.scale(pop,pop);
 ctx.lineJoin='round';ctx.lineCap='round';
 if(impact){
  ctx.strokeStyle=ART.ink;ctx.lineWidth=1.6*s;
  for(const a of [-2.6,-1.95,-1.2,-.55,.1]){const c=Math.cos(a),n=Math.sin(a);ctx.beginPath();ctx.moveTo(c*(r+3*s),n*(r+3*s));ctx.lineTo(c*(r+7*s),n*(r+7*s));ctx.stroke();}
 }
 ctx.fillStyle=ART.white;ctx.strokeStyle=ART.ink;ctx.lineWidth=1.8*s;
 ctx.beginPath();ctx.moveTo(-4*s,r*.6);ctx.lineTo(0,r+6*s);ctx.lineTo(4*s,r*.6);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.arc(0,0,r,0,ART_TAU);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(-2.9*s,r*.5);ctx.lineTo(0,r+4.2*s);ctx.lineTo(2.9*s,r*.5);ctx.closePath();ctx.fill();
 if(icon==='alert'){
  ctx.fillStyle=ART.ink;ctx.beginPath();ctx.roundRect(-1.7*s,-6.6*s,3.4*s,8.4*s,1.7*s);ctx.fill();
  ctx.beginPath();ctx.arc(0,4.4*s,1.8*s,0,ART_TAU);ctx.fill();
 }else drawIcon(icon,0,0,15.5*s);
 ctx.restore();
}
function drawEncounterWarnings(){
 ctx.save();
 if(healthState.stun>0||healthState.threatGrace>0){
  ctx.strokeStyle=healthState.stun>0?'#b07a87':'#b3d8df';ctx.lineWidth=2;ctx.setLineDash(healthState.stun>0?[3,3]:[]);
  ctx.beginPath();ctx.ellipse(player.x,player.y+8,37*player.scale,17*player.scale,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
// Globo «escondida» sobre el lomo de la danta mientras el cazador anda cerca y ella está bajo un roble.
function drawHideBalloon(){
 if(encounter.phase!=='active'||!encounter.hidden||gameOver)return;
 const k=player.scale||1;
 drawAlertBalloon(player.x-(player.facing||1)*16*k,player.y-64*k-16/imageScale,'hide',1.25/imageScale,encounter.hideT);
}
function damagePlayer(amount,source){
 if(gameOver||!player.alive||player.shield>0||cine.active)return false;
 const road=source==='vehicle'||source==='heavy';
 if(source==='scare'&&healthState.threatGrace>0)return false;
 if(road&&healthState.vehicleGrace>0)return false;
 if(kidsMode){if(source!=='litter')healthState.value=Math.max(0,healthState.value-(source==='heavy'?2:1));}
 else healthState.value=Math.max(0,healthState.value-(source==='heavy'?60:amount));
 healthState.flash=.35;hurtFlash=source==='litter'?.22:.45;addShake(source==='heavy'?9:source==='litter'?3:6);
 if(road)spawnPum(player.x+rand(-6,6),player.y-34*(player.scale||1));
 comboCount=0;comboTimer=0;
 if(source==='scare'){healthState.stun=HEALTH_RULES.stun;healthState.threatGrace=HEALTH_RULES.escape;player.vx=player.vy=0;damageInEncounter=true;}
 else if(source==='litter')healthState.yuck=2.4;
 else{healthState.vehicleGrace=HEALTH_RULES.vehicleGrace;healthState.threatGrace=Math.max(healthState.threatGrace,2);healthState.stun=0;}
 syncHealth();
 const message={scare:'¡El perro te alcanzó y te dio un susto! Corre y escóndete bajo un roble.',heavy:'Un vehículo grande golpeó {a la danta|al danto}. Come para recuperarte.',vehicle:'Un vehículo golpeó {a la danta|al danto}. Come para recuperarte.',litter:'¡Puaj! La basura enferma a los animales. Aléjate de ella.'}[source];
 if(healthState.value<=0){
  healthState.reason=road?'Un vehículo alcanzó {a la danta|al danto} en la carretera.':'{La danta|El danto} se quedó sin energía.';
  endGame();
 }else{
  showToast(message,source==='scare'?2.4:3,source==='litter'?'litter':'alert');
  announce(`${message} ${kidsMode?`${Math.round(healthState.value)} de 5 corazones.`:`Salud ${Math.round(healthState.value)} de 100.`}`);
  if(source==='scare')sfxScare();else if(source==='litter')sfxYuck();else sfxPum();
  try{navigator.vibrate?.(source==='scare'?40:65);}catch{}
 }
 return true;
}
function tickHealth(dt){
 healthState.vehicleGrace=Math.max(0,healthState.vehicleGrace-dt);
 healthState.threatGrace=Math.max(0,healthState.threatGrace-dt);
 healthState.stun=Math.max(0,healthState.stun-dt);
 healthState.flash=Math.max(0,healthState.flash-dt);
 healthState.yuck=Math.max(0,(healthState.yuck||0)-dt);
 // Hambre: si pasa mucho tiempo sin comer, la salud baja poco a poco. Espera durante el encuentro y antes de una escena.
 if(encounter.phase==='active'||pendingScene)return;
 healthState.sinceMeal+=dt;
 const grace=kidsMode?HEALTH_RULES.mealGraceKids:HEALTH_RULES.mealGrace;
 const starving=!gameOver&&healthState.sinceMeal>grace;
 if(starving){
  if(!healthState.hungerActive){healthState.hungerActive=true;syncHealth();
   showToast('¡{La danta|El danto} tiene hambre! Busca una planta con número.',3.5,'hunger');
   announce('{La danta|El danto} tiene hambre. Busca un alimento para recuperar salud.');sfxHunger();}
  const before=Math.round(healthState.value);
  healthState.value=Math.max(0,healthState.value-(kidsMode?HEALTH_RULES.hungerKids:HEALTH_RULES.hunger)*dt);
  healthState.hungerTick+=dt;
  if(healthState.hungerTick>=8){healthState.hungerTick=0;announce('¡{La danta|El danto} sigue con hambre! Come para recuperar salud.');}
  if(healthState.value<=0){healthState.reason='{A la danta|Al danto} le dio mucha hambre. ¡Recuerda alimentar{la|lo} de vez en cuando!';endGame();return;}
  if(Math.round(healthState.value)!==before)syncHealth();
 }else if(healthState.hungerActive){healthState.hungerActive=false;healthState.hungerWarned=false;syncHealth();showToast('{¡Danta satisfecha!|¡Danto satisfecho!}',2,'heart');}
}
