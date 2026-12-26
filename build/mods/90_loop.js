// ===== Bucle principal (v9) =====
function update(dt){
  if(gameOver)return;
  if(cine.active){tickCine(dt);return;} // durante la escena de capítulo el mundo queda detenido
  if(preview.active){tickPreview(dt);refreshTransientUi();return;} // y también mientras la cámara muestra el objetivo
  if(tickIdle(dt))return; // nadie juega: se pausa y se guarda antes de que pase el tiempo de este cuadro
 playTime+=dt;tickHealth(dt);
  if(gameOver)return;
  tickSceneLife(dt);
  updateDantaExpressions(dt);
  updatePlayer(dt);
  const bankNow=safelyOnSide(player.x,player.y,1)?1:(safelyOnSide(player.x,player.y,-1)?-1:0);
  if(bankNow!==0&&lastBank!==0&&bankNow!==lastBank){runStats.crossings++;chapStats.cross++;checkGoal();}
  if(bankNow!==0)lastBank=bankNow;
  updateCamera(dt);refreshTransientUi();
  updatePatrolHalt(dt);
  updateEncounter(dt);
  if(gameOver)return;
  tickExtras(dt);
  if(gameOver)return;
  tickChapterFlow(dt);tickMiniMap(dt);tickAutosave(dt);
  if(gameOver||cine.active)return;
  for(const f of flow){
    f.next-=dt;
    if(f.next<=0){
      // El ritmo depende de cada sentido, evitando vehículos superpuestos al entrar.
      if(spawn(f.dir))f.next=rand(...difficulty().traffic);
      else f.next=rand(1.2,2.4);
    }
  }
/*@@ORIG:traffic@@*/
}
function draw(){
  if(cine.active){drawCine();return;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle='#dbefda';ctx.fillRect(-24,-24,viewportW+48,viewportH+48);
  if(shake>0)ctx.translate(rand(-shake,shake)*.7,rand(-shake,shake)*.7);
  ctx.translate(imageLeft,imageTop);ctx.scale(imageScale,imageScale);
  if(!landscapeArt)landscapeArt=createLandscapeArt();
  const m=24/imageScale,vx0=-imageLeft/imageScale-m,vy0=-imageTop/imageScale-m,vx1=(viewportW-imageLeft)/imageScale+m,vy1=(viewportH-imageTop)/imageScale+m;
  { // solo el trozo visible del paisaje (con margen para la sacudida): menos píxeles que muestrear por cuadro
    const LH=IMAGE_H+LAND_APRON,k=landscapeArt.width/MAP_W;
    const x0=clamp(vx0,MAP_X0,MAP_X1),y0=clamp(vy0,0,LH),x1=clamp(vx1,MAP_X0,MAP_X1),y1=clamp(vy1,0,LH);
    if(x1>x0&&y1>y0)ctx.drawImage(landscapeArt,(x0-MAP_X0)*k,y0*k,(x1-x0)*k,(y1-y0)*k,x0,y0,x1-x0,y1-y0);
  }
  drawSky();
  drawPoolShimmer();
  drawGarden();
  drawEdibleFlowers();
  for(const l of litter)if(l.landed&&onScreen(l.x,l.y,30)){ // basura en la orilla, con un aro de aviso que late
    ctx.globalAlpha=clamp(l.life/1.2,0,1);
    if(!reducedMotion){const ph=(playTime*.9)%1;ctx.strokeStyle=`rgba(194,64,90,${(.7*(1-ph)).toFixed(3)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(l.x,l.y+2,12+ph*14,5+ph*6,0,0,ART_TAU);ctx.stroke();}
    drawLitterItem(l.x,l.y,l.kind,1.5);ctx.globalAlpha=1;
  }
  drawRoadMarkings();
  drawEncounterWarnings();
  drawTutorialArrow();
  const actors=[{kind:'player',y:player.y}];
  for(const car of cars){const p=lanePose(car.d,car.dir,car.laneT),sx=imageLeft+p.x*imageScale;if(sx>-160&&sx<viewportW+160)actors.push({kind:'car',car,p,y:p.y});}
  if(encounter.hunter){
   actors.push({kind:'hunter',actor:encounter.hunter,y:encounter.hunter.y});
   actors.push({kind:'dog',actor:encounter.dog,y:Math.hypot(encounter.dog.x-player.x,encounter.dog.y-player.y)<95?Math.max(encounter.dog.y,player.y+.1):encounter.dog.y});
  }else if(encounter.pizote)actors.push({kind:'pizote',actor:encounter.pizote,y:encounter.pizote.y});
  for(const p of PROPS)if(imageLeft+p.rect.x1*imageScale>-40&&imageLeft+p.rect.x0*imageScale<viewportW+40)actors.push({kind:'prop',prop:p,y:p.y});
  // árboles, macollas y piedras con profundidad: solo los que caen dentro de la pantalla (SCENERY va ordenado por x)
  for(const s of SCENERY){
   // Un arbusto pequeño puede ir seguido de una copa ancha que aún se ve.
   if(s.x>vx1+maxSceneryWidth)break;
   if(s.x+s.w<vx0||s.x-s.w>vx1)continue;
   if(s.y<vy0||s.y-s.h>vy1)continue;
   actors.push({kind:'scn',s,y:s.y});
  }
  actors.sort((a,b)=>a.y-b.y);
  dantaOccluded=false;
  for(const actor of actors){
    if(actor.kind==='scn')drawSceneryItem(actor.s);
    else if(actor.kind==='car')drawCar(actor.car,actor.p);
    else if(actor.kind==='prop')drawProp(actor.prop);
    else if(actor.kind==='player'){drawDanta();drawBathOverlay();}
    else drawEncounterActor(actor.actor,actor.kind);
  }
  if(dantaOccluded){ctx.save();ctx.globalAlpha=.36;drawDanta();ctx.restore();} // silueta tenue de la danta a través de la copa que la tapa
  for(const l of litter)if(!l.landed)drawLitterItem(l.x,l.y,l.kind,1.5); // la bolsa todavía va por el aire
  drawCarefulSigns();
  drawSinacBadges();
  drawHungerBalloon();
  drawHideBalloon();
  drawParticles();
  drawSceneLife();
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  const tint=dayCycle();
  if(tint.a>.01){ctx.globalCompositeOperation='multiply';ctx.fillStyle=`rgb(${Math.round(tint.r)},${Math.round(tint.g)},${Math.round(tint.b)})`;ctx.globalAlpha=tint.a;ctx.fillRect(0,0,viewportW,viewportH);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}
  ctx.restore();
  drawWeather();
  if(hurtFlash>0){
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    const vg=ctx.createRadialGradient(viewportW/2,viewportH/2,Math.min(viewportW,viewportH)*.3,viewportW/2,viewportH/2,Math.max(viewportW,viewportH)*.75);
    vg.addColorStop(0,'rgba(251,151,162,0)');vg.addColorStop(1,`rgba(251,151,162,${(.46*hurtFlash/.45).toFixed(3)})`);
    ctx.fillStyle=vg;ctx.fillRect(0,0,viewportW,viewportH);ctx.restore();
  }
  drawCompass();
  drawCelebrations();
}
