// =====================================================================================================
// ===== Versión 9 · Mundo explorable: la pantalla muestra una sección y la danta recorre todo el Cerro =====
// =====================================================================================================
// Zona que la danta puede pisar: todo el mapa (antes solo lo que se veía en pantalla).
const WALK=Object.freeze({x0:MAP_X0+WALK_MARGIN_L,x1:MAP_X1-WALK_MARGIN_R,y0:318,y1:IMAGE_H-45});
// Azar con semilla: el paisaje sale igual en todos los teléfonos y en todas las partidas.
function seeded(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function hash2(ix,iy){let h=Math.imul(ix|0,374761393)+Math.imul(iy|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
// Ruido suave (0–1) para que los bordes entre ecosistemas sean orgánicos y no manchas de borde duro.
function vnoise(x,y){
 const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 return lerp(lerp(hash2(ix,iy),hash2(ix+1,iy),u),lerp(hash2(ix,iy+1),hash2(ix+1,iy+1),u),v);
}

// ----- Ecosistemas del Cerro de la Muerte, ordenados como en la montaña: de oeste (más bajo) a este (la cumbre) -----
// robledal → áreas arboladas con claros → arbustal de altura → páramo; la turbera ocupa una depresión húmeda.
const BIOMES=['roble','arbol','turba','arbustal','paramo'];
const BIOME_INFO=Object.freeze({
 roble:{name:'Robledal',food:'acorn',tip:'Bosque de robles gigantes cubiertos de musgo y bromelias. Aquí caen las bellotas.'},
 arbol:{name:'Áreas arboladas',food:'dahlia',tip:'Claros con árboles dispersos, arbustos y flores como la dalia imperial.'},
 turba:{name:'Turbera',food:'rush',tip:'Suelo esponjoso de musgo que guarda el agua de lluvia. Aquí crecen los juncos.'},
 arbustal:{name:'Arbustal de altura',food:'chusquea',tip:'Donde el bosque se hace bajito: arbustos y bambú enano antes del páramo.'},
 paramo:{name:'Páramo',food:'chusquea',tip:'La cumbre fría y ventosa, sin árboles, cubierta de chusquea (bambú enano).'}
});
const TURB=Object.freeze({x:930,y:985,rx:360,ry:158});
// Pesos (suman 1) de cada ecosistema en un punto, en el orden de BIOMES. «out» evita crear arreglos por píxel.
function biomeWeights(x,y,out=[0,0,0,0,0]){
 const n=vnoise(x/230+3.1,y/230+7.7)*2-1,n2=vnoise(x/95+41.3,y/95+13.9)*2-1,warp=n*78+n2*24;
 const yy=clamp(y,300,1160);
 const xb=1130+(yy-350)*.72; // línea donde empieza el páramo: acompaña la bajada de la carretera
 const par=smoothstep(-60,130,x-xb+warp);
 const td=Math.hypot((x-TURB.x)/TURB.rx,(y-TURB.y)/TURB.ry)+n*.14+n2*.06;
 const tur=(1-smoothstep(.74,1.06,td))*(1-par);
 const arb=smoothstep(-350,-120,x-xb+warp)*(1-par)*(1-tur);
 const xr=150+(yy-700)*.1;   // borde del robledal
 const rob=(1-smoothstep(-90,210,x-xr+warp*1.2))*(1-tur);
 const open=Math.max(0,1-par-tur-arb-rob);
 const sum=rob+open+tur+arb+par||1;
 out[0]=rob/sum;out[1]=open/sum;out[2]=tur/sum;out[3]=arb/sum;out[4]=par/sum;
 return out;
}
const biomeScratch=[0,0,0,0,0];
function biomeAt(x,y){const w=biomeWeights(x,y,biomeScratch);let k=0;for(let i=1;i<5;i++)if(w[i]>w[k])k=i;return BIOMES[k];}

// ----- Senderos: el de siempre (entra por abajo, pasa por la cabaña y cruza la carretera) y uno nuevo al mirador -----
const TRAILS=[
 [[650,IMAGE_H+LAND_APRON+40],['C',680,1360,520,1120,540,1000],['Q',556,900,571,825],['C',529,659,667,541,597,449],['C',574,402,592,352,588,322]],
 [[1528,702],['C',1650,640,1760,566,1880,522],['C',1950,496,2010,476,2046,470]]
];
const MIRADOR=Object.freeze({x:2046,y:452});
function trailPath(g,tr){
 g.beginPath();g.moveTo(tr[0][0],tr[0][1]);
 for(let i=1;i<tr.length;i++){const s=tr[i];if(s[0]==='C')g.bezierCurveTo(s[1],s[2],s[3],s[4],s[5],s[6]);else g.quadraticCurveTo(s[1],s[2],s[3],s[4]);}
}
const TRAIL_PTS=[];
for(const tr of TRAILS){
 let px=tr[0][0],py=tr[0][1];
 for(let i=1;i<tr.length;i++){
  const s=tr[i];
  for(let k=1;k<=26;k++){
   const t=k/26,u=1-t;let x,y;
   if(s[0]==='C'){x=u*u*u*px+3*u*u*t*s[1]+3*u*t*t*s[3]+t*t*t*s[5];y=u*u*u*py+3*u*u*t*s[2]+3*u*t*t*s[4]+t*t*t*s[6];}
   else{x=u*u*px+2*u*t*s[1]+t*t*s[3];y=u*u*py+2*u*t*s[2]+t*t*s[4];}
   TRAIL_PTS.push({x,y});
  }
  px=s[s.length-2];py=s[s.length-1];
 }
}
function trailDist(x,y){let d=1e9;for(const p of TRAIL_PTS){const q=Math.hypot(p.x-x,p.y-y);if(q<d)d=q;}return d;}

// ----- Charcas de la turbera: la danta se baña en ellas -----
const POOLS=[[-170,-22,62,24],[42,-56,54,21],[152,26,66,26],[-42,46,58,22],[252,-36,44,18]].map(([dx,dy,rx,ry])=>({x:TURB.x+dx,y:TURB.y+dy,rx,ry}));
function poolAt(x,y,pad=0){for(const p of POOLS)if(((x-p.x)/(p.rx+pad))**2+((y-p.y)/(p.ry+pad))**2<1)return p;return null;}

// Distancia libre a la calzada (medida en perpendicular) mayor que «margin».
function roadFree(x,y,margin){const r=roadNear(x);return Math.abs(y-r.y)*r.c>r.w*.9+margin;}
// ¿El dibujo de un árbol (base en x,y; ancho w; alto h) deja libre la franja de la carretera? Así ninguna copa tapa el tráfico.
function spriteClearOfRoad(x,y,w,h){
 for(const k of [-.42,0,.42]){const r=roadNear(x+k*w),half=r.w*.62/Math.max(.35,r.c)+10;if(y+12>r.y-half&&y-h<r.y+half)return false;}
 return true;
}
const sceneScale=y=>clamp(.66+(y/BASE_H)*.42,.62,1.04); // misma perspectiva que la danta

// ----- Vegetación con profundidad: robles, macollas de chusquea, arbustos y piedras. La danta pasa por delante o por detrás -----
const START_FOOD=[[660,736],[478,772],[706,612]]; // tres alimentos junto a la salida, para aprender a comer
const canopyCovers=(s,x,y)=>s.oak&&Math.abs(x-s.x)<s.w*.52&&y<s.y+6&&y>s.y-s.h*.96;
const SCENERY=[];
{
 const rng=seeded(20261112),w5=[0,0,0,0,0];
 const blocked=(x,y,pad)=>propCovers(x,y,pad)||trailDist(x,y)<pad+20||poolAt(x,y,pad)||Math.hypot(x-startPos.x,y-startPos.y)<pad+78||Math.hypot(x-MIRADOR.x,y-MIRADOR.y)<pad+96;
 // Robles: densos en el robledal, dispersos en las áreas arboladas y achaparrados en el arbustal. Ninguno en la turbera ni en el páramo.
 for(let gy=356;gy<IMAGE_H+LAND_APRON-30;gy+=104)for(let gx=MAP_X0-40;gx<MAP_X1+40;gx+=124){
  const x=gx+(rng()-.5)*84,y=gy+(rng()-.5)*70,roll=rng(),sizeR=rng(),art=rng()<.5?'scn_oak1':'scn_oak2',flip=rng()<.5;
  biomeWeights(x,y,w5);
  if(roll>w5[0]*.44+w5[1]*.3+w5[3]*.12||w5[2]>.12||w5[4]>.3)continue;
  const k=sceneScale(y);
  let h=(w5[0]>.5?168+sizeR*46:w5[3]>.35?84+sizeR*26:122+sizeR*40)*k;
  const road=roadNear(x);
  if(y>road.y){ // al sur de la carretera la copa no debe tapar la calzada: cerca de ella, árboles jóvenes
   const room=(y-road.y)-road.w*.62/Math.max(.35,road.c)-14;
   if(room<64*k)continue;
   h=Math.min(h,room);
  }
  const w=h*1.06;
  if(!spriteClearOfRoad(x,y,w,h)||blocked(x,y,34)||trailDist(x,y-h*.45)<w*.44)continue; // la copa tampoco tapa el sendero
  if(START_FOOD.some(([fx,fy])=>canopyCovers({oak:true,x,y,w,h},fx,fy)))continue;
  if(PROPS.some(p=>x+w*.45>p.rect.x0&&x-w*.45<p.rect.x1&&y>p.rect.y0-10&&y-h<p.rect.y1+30))continue; // no tapa los edificios
  if(SCENERY.some(s=>s.oak&&Math.hypot(s.x-x,(s.y-y)*1.7)<(w5[0]>.5?150:120)))continue; // robles separados: la danta siempre se ve entre ellos
  SCENERY.push({name:art,x,y,h,w,flip,oak:true});
 }
 // Chusquea (bambú enano): macollas en el páramo y el arbustal, algunas en el sotobosque del robledal.
 for(let gy=350;gy<IMAGE_H+LAND_APRON-20;gy+=62)for(let gx=MAP_X0-20;gx<MAP_X1+30;gx+=78){
  const x=gx+(rng()-.5)*62,y=gy+(rng()-.5)*46,roll=rng(),sizeR=rng(),v=1+Math.floor(rng()*3),flip=rng()<.5;
  biomeWeights(x,y,w5);
  if(roll>w5[4]*.5+w5[3]*.36+w5[0]*.07)continue;
  const h=(32+sizeR*20)*sceneScale(y),w=h*(v===1?.92:v===2?.86:1);
  if(!roadFree(x,y,16)||!spriteClearOfRoad(x,y,w,h)||blocked(x,y,14))continue;
  if(SCENERY.some(s=>Math.hypot(s.x-x,(s.y-y)*1.5)<(s.oak?40:30)))continue;
  SCENERY.push({name:'scn_chus'+v,x,y,h,w,flip,oak:false});
 }
 // Arbustos y piedras con musgo.
 for(let gy=360;gy<IMAGE_H+LAND_APRON-20;gy+=88)for(let gx=MAP_X0;gx<MAP_X1+20;gx+=112){
  const x=gx+(rng()-.5)*96,y=gy+(rng()-.5)*70,roll=rng(),kind=rng(),sizeR=rng(),flip=rng()<.5;
  biomeWeights(x,y,w5);
  const pShrub=w5[3]*.5+w5[1]*.16+w5[0]*.08,pRock=w5[4]*.2+w5[3]*.1+w5[0]*.1+w5[1]*.05;
  if(roll>pShrub+pRock)continue;
  const rock=roll>pShrub,name=rock?'scn_rock'+(kind<.5?1:2):'scn_shrub'+(kind<.5?1:2);
  const h=(rock?17+sizeR*11:20+sizeR*9)*sceneScale(y),sp=CHAR_ART[name],w=h*sp.w/sp.h;
  if(!roadFree(x,y,14)||blocked(x,y,10))continue;
  if(SCENERY.some(s=>Math.hypot(s.x-x,(s.y-y)*1.5)<(s.oak?42:34)))continue;
  SCENERY.push({name,x,y,h,w,flip,oak:false});
 }
 SCENERY.sort((a,b)=>a.x-b.x);
}
const maxSceneryWidth=SCENERY.reduce((w,s)=>Math.max(w,s.w),0);
// ¿La danta está bajo la copa de un roble? Sirve para esconderse del cazador furtivo.
function underOak(x,y){for(const s of SCENERY)if(s.oak&&Math.abs(x-s.x)<s.w*.4&&y>s.y-34&&y<s.y+30)return true;return false;}
let dantaOccluded=false; // en este cuadro, ¿alguna copa tapa a la danta?
function drawSceneryItem(s){
 const sp=charSprite(s.name);
 // Si la danta (o el cazador) queda detrás de la copa, el árbol se vuelve translúcido para no perderla de vista.
 const behind=a=>a&&a.y<s.y-1&&a.y>s.y-s.h*.92&&Math.abs(a.x-s.x)<s.w*.46;
 const hidesDanta=s.oak&&behind(player);if(hidesDanta)dantaOccluded=true;
 const target=hidesDanta||(s.oak&&(behind(encounter.hunter)||behind(encounter.dog)||behind(encounter.pizote)))?.42:1;
 s.alpha=s.alpha===undefined?target:s.alpha+(target-s.alpha)*(reducedMotion?1:.16);
 ctx.save();ctx.globalAlpha=s.alpha;ctx.translate(s.x,s.y+s.h*.035);if(s.flip)ctx.scale(-1,1);
 ctx.drawImage(sp.canvas,-s.w/2,-s.h,s.w,s.h);ctx.restore();
}

// ----- Sitios de comida: cada ecosistema da su alimento, repartido por todo el mapa -----
const FOOD_BY_BIOME=Object.freeze({roble:'acorn',arbol:'dahlia',turba:'rush',arbustal:'chusquea',paramo:'chusquea'});
const FAR_SIDE=-1; // lado de la carretera opuesto al de la salida: allí queda el páramo
const FOOD_SITES=[];
{
 const rng=seeded(4471),w5=[0,0,0,0,0],quota={acorn:9,dahlia:12,rush:8,chusquea:13};
 const valid=(x,y,gap)=>x>WALK.x0+20&&x<WALK.x1-20&&y>WALK.y0+34&&y<WALK.y1-10&&roadFree(x,y,34)&&!propCovers(x,y,22)&&!propBlocks(x,y)&&!poolAt(x,y,16)
  &&Math.hypot(x-MIRADOR.x,y-MIRADOR.y)>70&&!SCENERY.some(s=>Math.hypot(s.x-x,s.y-y)<(s.oak?38:24)||canopyCovers(s,x,y))&&!FOOD_SITES.some(f=>Math.hypot(f.x-x,f.y-y)<gap);
 for(const [x,y] of START_FOOD)if(valid(x,y,60))FOOD_SITES.push({x,y,kind:'dahlia',cool:0,food:null});
 for(let tries=0;tries<9000;tries++){
  const x=WALK.x0+rng()*(WALK.x1-WALK.x0),y=WALK.y0+rng()*(WALK.y1-WALK.y0);
  biomeWeights(x,y,w5);let k=0;for(let i=1;i<5;i++)if(w5[i]>w5[k])k=i;
  if(w5[k]<.58)continue; // solo donde el ecosistema está bien definido
  const kind=FOOD_BY_BIOME[BIOMES[k]];
  if(kind==='chusquea'&&(sideOfRoad(x,y)!==FAR_SIDE||x<1200))continue; // la chusquea se come en el páramo, cruzando la carretera
  if(FOOD_SITES.filter(f=>f.kind===kind).length>=quota[kind]||!valid(x,y,kind==='rush'?94:128))continue;
  FOOD_SITES.push({x,y,kind,cool:0,food:null});
 }
}

// ----- Cámara: sigue a la danta por todo el mapa -----
const cam={lx:0,ly:0};
let hudBottomPx=60;
function gameScale(){const portrait=viewportH>viewportW;return clamp(portrait?viewportW/540:viewportH/560,.6,1.6);}
// Posición del mapa en pantalla para encuadrar el punto (fx,fy), sin salirse de los bordes del mundo.
function cameraFor(fx,fy){
 const worldH=IMAGE_H+LAND_APRON;
 let tx=viewportW/2-fx*imageScale,ty=viewportH*(viewportH>viewportW?.52:.57)-fy*imageScale;
 tx=MAP_W*imageScale>=viewportW?clamp(tx,viewportW-MAP_X1*imageScale,-MAP_X0*imageScale):(viewportW-MAP_W*imageScale)/2-MAP_X0*imageScale;
 ty=worldH*imageScale>=viewportH?clamp(ty,viewportH-worldH*imageScale,0):0;
 return [tx,ty];
}
function updateCamera(dt=0,snap=false){
 if(cine.active){cineCamera();return;}
 imageScale=gameScale();
 // mira un poco hacia donde camina la danta, para ver antes lo que viene
 const k=snap||reducedMotion?1:1-Math.exp(-dt*2.2);
 cam.lx=lerp(cam.lx,clamp(player.vx*.42,-70,70),k);cam.ly=lerp(cam.ly,clamp(player.vy*.3,-46,46),k);
 const [tx,ty]=cameraFor(player.x+cam.lx,player.y-30*(player.scale||1)+cam.ly);
 const f=snap||!cameraReady||reducedMotion?1:1-Math.exp(-dt*6);
 imageLeft=lerp(imageLeft,tx,f);imageTop=lerp(imageTop,ty,f);cameraReady=true;
}
// Vista previa del capítulo: con el juego detenido, la cámara viaja hasta el objetivo de la misión, lo muestra y regresa.
const preview={active:false,t:0,dur:3,tx:0,ty:0};
function startPreview(target){
 preview.active=false;
 if(!target||reducedMotion||onScreen(target.x,target.y,-70))return; // si ya se ve, no hace falta
 Object.assign(preview,{active:true,t:0,tx:target.x,ty:target.y,dur:clamp(2.2+Math.hypot(target.x-player.x,target.y-player.y)/1100,2.6,3.6)});
 compass.target=target;clearAllInputs();player.vx=player.vy=0;
}
function tickPreview(dt){
 preview.t+=dt;
 tickCelebrations(dt);updateDantaExpressions(dt);updateParticles(dt);
 const u=preview.t/preview.dur,k=u<.4?smoothstep(0,.4,u):u<.7?1:1-smoothstep(.7,1,u);
 imageScale=gameScale();
 const a=cameraFor(player.x,player.y-30*(player.scale||1)),b=cameraFor(preview.tx,preview.ty-20);
 imageLeft=lerp(a[0],b[0],k);imageTop=lerp(a[1],b[1],k);
 tickMiniMap(dt);
 if(preview.t>=preview.dur){preview.active=false;cam.lx=cam.ly=0;updateCamera(0,true);}
}
function skipPreview(){if(preview.active&&preview.t<preview.dur*.7)preview.t=preview.dur*.7;}
// Parte del mapa que se ve y que además se puede pisar (para colocar encuentros dentro de la pantalla).
function visibleXRange(){
 const a=Math.max(WALK.x0,(8-imageLeft)/imageScale+54),b=Math.min(WALK.x1,(viewportW-8-imageLeft)/imageScale-54);
 return a<=b?[a,b]:[(a+b)/2,(a+b)/2];
}
function visibleYRange(){
 const a=Math.max(WALK.y0,(hudBottomPx+12-imageTop)/imageScale+58),b=Math.min(WALK.y1,(viewportH-12-imageTop)/imageScale-26);
 return a<=b?[a,b]:[(a+b)/2,(a+b)/2];
}
function onScreen(x,y,m=0){const sx=imageLeft+x*imageScale,sy=imageTop+y*imageScale;return sx>-m&&sx<viewportW+m&&sy>-m&&sy<viewportH+m;}
function cacheUiRects(){
 const hb=document.querySelector('.hud').getBoundingClientRect().bottom;
 if(hb){hudBottomPx=hb;encounterHint.style.top=Math.round(hb+8)+'px';encounterHint.style.bottom='auto';}
 uiRects=['.hud','#encounterHint'].map(sel=>document.querySelector(sel)).filter(el=>el&&!el.hidden).map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>({left:r.left-4,top:r.top-4,right:r.right+4,bottom:r.bottom+4}));
}
function underUi(x,y,margin=19){const sx=imageLeft+x*imageScale,sy=imageTop+y*imageScale,m=margin*imageScale;return uiRects.some(r=>sx+m>r.left&&sx-m<r.right&&sy+m>r.top&&sy-m<r.bottom);}
function actorUnderUi(x,y){return underUi(x,y,46);}

// ----- Movimiento: por todo el mapa, con palanca analógica o teclas -----
const walkTop=x=>Math.max(WALK.y0,hillTop(x)+16); // la danta no sube más allá de la línea de las lomas
function movePlayerAxis(axis,delta){
 if(!delta)return;
 const from=player[axis],dest=clamp(from+delta,axis==='x'?WALK.x0:walkTop(player.x),axis==='x'?WALK.x1:WALK.y1);
 const x=axis==='x'?dest:player.x,y=axis==='y'?dest:player.y;
 if(!(propBlocks(x,y)&&!propBlocks(player.x,player.y)))player[axis]=dest; // no atraviesa los edificios
 if(dest!==from+delta||player[axis]===from)player[axis==='x'?'vx':'vy']=0;
}
function nearestFood(maxD=175){
 let best=null,bd=maxD;
 for(const f of edibleFlowers){if(f.eaten)continue;const d=Math.hypot(f.x-player.x,f.y-player.y);if(d<bd){bd=d;best=f;}}
 return best;
}
function updatePlayer(dt){
 if(gameOver)return;
 const immobilized=healthState.stun>0;
 let mx=(input.right?1:0)-(input.left?1:0),my=(input.down?1:0)-(input.up?1:0);
 if(mx||my)[mx,my]=norm(mx,my);
 else if(stick.active){mx=stick.ax;my=stick.ay;} // palanca: dirección libre y velocidad según cuánto se empuja
 if(immobilized)mx=my=0;
 const pool=poolAt(player.x,player.y);
 const speed=165*(pool?.7:1)*(healthState.yuck>0?.62:1),smooth=clamp(dt*10,0,1);
 player.vx=lerp(player.vx,mx*speed,smooth);
 player.vy=lerp(player.vy,my*speed,smooth);
 if(immobilized)player.vx=player.vy=0;
 const oldX=player.x,oldY=player.y;
 movePlayerAxis('x',player.vx*dt);
 movePlayerAxis('y',player.vy*dt);
 player.y=Math.max(player.y,walkTop(player.x));
 player.scale=sceneScale(player.y);
 if(Math.abs(player.vx)>6)player.facing=player.vx<0?-1:1;
 else if(!mx&&!my){const food=nearestFood();if(food&&Math.abs(food.x-player.x)>8)player.facing=food.x<player.x?-1:1;}
 player.bob+=dt*(mx||my?1.6:.55);
 player.shield=Math.max(0,player.shield-dt);
 eatPose=Math.max(0,eatPose-dt);
 updateDantaGait(dt,player.x-oldX,player.y-oldY);
 plantSeed(dt,player.x-oldX,player.y-oldY);
 updateFood(dt);
 updateBath(dt,pool,Math.hypot(player.x-oldX,player.y-oldY));
}
function respawnPlayer(){
 player.x=startPos.x;player.y=startPos.y;
 player.vx=player.vy=0;player.bob=0;
 player.scale=sceneScale(player.y);player.shield=1.6;player.alive=true;
}
function resize(){
 const vv=window.visualViewport;
 viewportW=Math.round(vv?.width||window.innerWidth);viewportH=Math.round(vv?.height||window.innerHeight);
 dpr=clamp(window.devicePixelRatio||1,1,2.35);
 canvas.width=Math.round(viewportW*dpr);canvas.height=Math.round(viewportH*dpr);
 canvas.style.width=viewportW+'px';canvas.style.height=viewportH+'px';needsRedraw=true;
 document.body.classList.toggle('portrait',viewportH>viewportW);
 if(!gameReady)return;
 clearAllInputs();player.vx=player.vy=0;
 cacheUiRects();updateCamera(0,true);layoutStick();updateRotateTip();updateMission();
 if(cine.active)layoutCine();
 document.body.classList.toggle('padmode',controlMode==='pad');
}
