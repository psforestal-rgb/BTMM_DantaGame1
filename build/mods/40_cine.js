// ===== Escenas de capítulo (v9) =====
// Antes las escenas (bus de turistas, sándwich, danto, perezoso) se montaban sobre la orilla visible mientras la
// danta seguía caminando, y además se repetían al azar. Ahora cada una ocurre una sola vez, al terminar su capítulo:
// el juego se detiene, la danta queda quieta en un escenario compuesto y la escena corre completa (o se salta).
// El escenario usa coordenadas propias: x=0 es el centro y y=0 la línea del suelo donde está parada la danta.
const cineUi=document.querySelector('#cineUi'),cineKicker=document.querySelector('#cineKicker'),cineTitle=document.querySelector('#cineTitle'),cineCap=document.querySelector('#cineCap'),cineSkip=document.querySelector('#cineSkip');
const cine={active:false,key:'',scene:null,t:0,fired:new Set(),onEnd:null,saved:null,ending:-1,scale:1,win:{x:0,y:0,w:0,h:0},actors:[],skyK:1,sun:null,data:{}};
const DANTA_SPOT=Object.freeze({x:-108,y:6});
function layoutCine(){
 const portrait=viewportH>viewportW;
 const stageH=portrait?Math.min(viewportH-200,Math.round(viewportW*1.05)):0;
 const topH=portrait?Math.max(76,Math.round((viewportH-stageH)*.38)):Math.round(clamp(viewportH*.15,46,74));
 const botH=portrait?viewportH-stageH-topH:Math.round(clamp(viewportH*.21,62,100));
 cine.win={x:0,y:topH,w:viewportW,h:viewportH-topH-botH};
 cine.scale=Math.min(viewportW/600,cine.win.h/250);
 cineUi.style.setProperty('--cine-top',topH+'px');cineUi.style.setProperty('--cine-bottom',botH+'px');
 cineCamera();
}
function cineCamera(){imageScale=cine.scale;imageLeft=viewportW/2;imageTop=cine.win.y+cine.win.h*(viewportH>viewportW?.74:.8);}
function cineSay(x,y,text,tone='info'){spawnFloatText(x,y,text,tone);}
function cineCaption(text){setText(cineCap,text);announce(text);}
function startCine(key,onEnd){
 const scene=SCENES[key];if(!scene){if(onEnd)onEnd();return;}
 clearAllInputs();
 Object.assign(cine,{active:true,key,scene,t:0,onEnd,ending:-1,actors:[],skyK:1,sun:{x:186,y:-164},data:{}});
 cine.fired.clear();
 cine.saved={x:player.x,y:player.y,facing:player.facing,scale:player.scale};
 player.x=DANTA_SPOT.x;player.y=DANTA_SPOT.y;player.vx=player.vy=0;player.facing=1;player.scale=1;player.shield=0;
 particles.length=0;banners.length=0;screenConfetti.length=0;info.dataset.active='false';
 friendly.people=[];friendly.bus=null;friendly.car=null;friendly.danto=null;friendly.sloth=null;friendly.phase='idle';
 setText(cineKicker,freeRoam?'Vida libre':`¡Capítulo ${chapter} completado!`);setText(cineTitle,scene.title);setText(cineCap,'');
 document.body.classList.add('cine');cineUi.hidden=false;cineSkip.disabled=true;
 layoutCine();
 scene.setup(cine);
 if(scene.sticker)earnSticker(scene.sticker,true);
 sfxLevelUp();needsRedraw=true;
}
function endCine(){
 const done=cine.onEnd;
 cine.active=false;cine.onEnd=null;cine.actors=[];
 Object.assign(player,cine.saved,{vx:0,vy:0});player.shield=2;
 particles.length=0;
 friendly.people=[];friendly.bus=null;friendly.car=null;friendly.danto=null;friendly.sloth=null;friendly.phase='idle';
 document.body.classList.remove('cine');cineUi.hidden=true;
 updateCamera(0,true);cacheUiRects();lastTime=0;needsRedraw=true;idleT=0; // tras mirar la escena se vuelve a contar desde cero
 if(done)done();
}
// Corta la escena sin pasar de capítulo (por ejemplo, al reiniciar la partida desde el menú).
function abortCine(){cine.onEnd=null;endCine();}
function skipCine(){if(cine.active&&cine.ending<0&&cine.t>.8)cine.ending=0;}
cineSkip.addEventListener('click',skipCine);
function tickCine(dt){
 const c=cine;
 c.t+=dt;
 if(c.t>.8&&cineSkip.disabled)cineSkip.disabled=false;
 updateDantaExpressions(dt);updateParticles(dt);
 if(c.ending<0){
  c.scene.update(c,dt);
  if(c.t>=c.scene.dur)c.ending=0;
 }else{
  c.ending+=dt;
  if(c.ending>=.4)endCine();
 }
}
// «Una sola vez»: ejecuta fn cuando el reloj de la escena pasa por el segundo t.
function cineAt(c,t,fn){if(c.t>=t&&!c.fired.has(t)){c.fired.add(t);fn();}}
const cineMove=(v,target,speed,dt)=>v+clamp(target-v,-speed*dt,speed*dt);

// ----- Escenario: cielo, cordillera, lomas, suelo y (si la escena la pide) la orilla de la carretera -----
const STAGE_SETS=Object.freeze({
 arbol:{ground:['#d6e4c4','#c5dbb0'],hills:['#b3c9a0','#c5d9b0'],decor:[['scn_oak2',-262,-86,122],['scn_oak1',44,-90,108],['scn_oak2',316,-84,128],['scn_shrub1',-238,34,26],['scn_fern1',262,38,22],['scn_rock2',188,46,17],['scn_shrub2',-40,52,22]]},
 borde:{ground:['#c9dfb6','#b4d0a2'],hills:['#a9c49a','#b7d0a6'],decor:[['scn_oak1',-250,-88,150],['scn_oak2',-96,-92,124],['scn_oak2',96,-90,140],['scn_oak1',300,-86,156],['scn_fern1',-232,36,24],['scn_fern2',250,40,18],['scn_rock1',150,50,18],['scn_fern1',-20,54,20]]},
 roble:{ground:['#bcd5a8','#a9c796'],hills:['#a9c49a','#b7d0a6'],decor:[['scn_oak1',-268,-22,210],['scn_oak2',250,-30,196],['scn_oak2',-70,-62,150],['scn_fern1',-196,36,24],['scn_fern2',170,40,18],['scn_rock1',-30,54,20],['scn_fern1',300,30,22],['scn_chus3',-290,44,30]]},
 paramo:{ground:['#dcd9a8','#cfcb94'],hills:['#c6c79a','#d2d2a2'],decor:[['scn_chus1',-262,-18,58],['scn_chus2',214,-26,50],['scn_chus3',292,26,40],['scn_rock1',128,-34,26],['scn_chus2',-196,42,44],['scn_rock2',-28,52,16],['scn_shrub2',60,44,22]]},
 mirador:{ground:['#dcd9a8','#cfcb94'],hills:['#bfc39c','#d2d2a2'],decor:[['scn_chus1',-278,-10,54],['scn_chus3',286,34,40],['scn_rock1',-200,40,22],['scn_shrub2',-10,54,22],['scn_chus2',240,-18,44]]}
});
const SKY_DAY=['#bfe0f2','#eef4ec'],SKY_DAWN=['#4b4878','#f1a98a'];
function mixHex(a,b,t){const A=artRGB(a),B=artRGB(b);return artHex(lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t));}
function drawStage(c){
 const S=imageScale,x0=-imageLeft/S,x1=(viewportW-imageLeft)/S,y0=(c.win.y-imageTop)/S,y1=(c.win.y+c.win.h-imageTop)/S;
 const set=STAGE_SETS[c.scene.set],k=c.skyK,HZ=-98;
 const sky=ctx.createLinearGradient(0,y0,0,HZ);sky.addColorStop(0,mixHex(SKY_DAWN[0],SKY_DAY[0],k));sky.addColorStop(1,mixHex(SKY_DAWN[1],SKY_DAY[1],k));
 ctx.fillStyle=sky;ctx.fillRect(x0,y0,x1-x0,HZ-y0+4);
 if(c.sun){const sp=charSprite('scn_sun'),h=62,w=sp.w*h/sp.h;ctx.drawImage(sp.canvas,c.sun.x-w/2,c.sun.y-h/2,w,h);}
 // nubes que se desplazan despacio
 const drift=reducedMotion?0:c.t*5;
 for(const [n,cx,cy,h] of [[1,-220,-196,34],[2,60,-188,26],[3,250,-172,22],[2,-40,-160,18]]){
  const sp=charSprite('scn_cloud'+n),w=sp.w*h/sp.h,span=x1-x0+w*2,x=x0-w+((((cx+drift-x0)%span)+span)%span);
  ctx.globalAlpha=.55+.45*k;ctx.drawImage(sp.canvas,x,cy,w,h);
 }
 ctx.globalAlpha=1;
 // cordillera de Talamanca (pieza de la lámina), en mosaico
 {const sp=charSprite('scn_mountains'),mw=c.scene.set==='mirador'?600:470,mh=mw*sp.h/sp.w;
  for(let x=Math.floor((x0-40)/(mw-70))*(mw-70)-120;x<x1;x+=mw-70)ctx.drawImage(sp.canvas,x,HZ-mh+10,mw,mh);}
 if(c.scene.set==='mirador'){ // mar de nubes entre las filas
  for(const [n,cx,h] of [[2,-250,26],[1,-60,30],[3,120,22],[2,280,28]]){const sp=charSprite('scn_cloud'+n),w=sp.w*h/sp.h;ctx.globalAlpha=.92;ctx.drawImage(sp.canvas,cx-w/2,HZ-18,w,h);}
  ctx.globalAlpha=1;
 }
 const hill=(base,amp,ph,col)=>{ctx.beginPath();ctx.moveTo(x0-4,y1+4);ctx.lineTo(x0-4,base);for(let x=x0-4;x<=x1+8;x+=8)ctx.lineTo(x,base+Math.sin(x/120+ph)*amp+Math.sin(x/53+ph)*amp*.3);ctx.lineTo(x1+8,y1+4);ctx.closePath();ctx.fillStyle=col;ctx.fill();};
 hill(HZ-4,11,1.3,set.hills[0]);hill(HZ+14,8,3.9,set.hills[1]);
 const gr=ctx.createLinearGradient(0,HZ+30,0,y1);gr.addColorStop(0,set.ground[0]);gr.addColorStop(1,set.ground[1]);
 ctx.fillStyle=gr;ctx.fillRect(x0-4,HZ+30,x1-x0+8,y1-HZ-26);
 if(c.scene.road){ // orilla de la carretera al fondo: talud, cuneta, asfalto y raya
  ctx.fillStyle='#AFC394';ctx.fillRect(x0-4,-80,x1-x0+8,62);
  ctx.fillStyle='#E4E0D4';ctx.fillRect(x0-4,-76,x1-x0+8,54);
  ctx.fillStyle='#ABA9BA';ctx.fillRect(x0-4,-70,x1-x0+8,36);
  ctx.strokeStyle='#f9f3e3';ctx.lineWidth=1.6;for(const y of [-69,-35]){ctx.beginPath();ctx.moveTo(x0-4,y);ctx.lineTo(x1+4,y);ctx.stroke();}
  ctx.strokeStyle='#fff0bd';ctx.lineWidth=2.4;ctx.setLineDash([13,10]);ctx.beginPath();ctx.moveTo(x0-4,-52);ctx.lineTo(x1+4,-52);ctx.stroke();ctx.setLineDash([]);
 }
 // pasto y florecillas del primer plano (posiciones fijas)
 for(let i=0;i<34;i++){
  const hx=hash2(i,77),hy=hash2(i,191),x=x0+hx*(x1-x0),y=(c.scene.road?-14:-40)+hy*(y1-(c.scene.road?-14:-40))-4;
  if(i%3===0){const sp=charSprite('scn_grass'+(1+i%3)),h=10,w=sp.w*h/sp.h;ctx.drawImage(sp.canvas,x-w/2,y-h,w,h);}
  else if(i%3===1){ctx.strokeStyle='#8cac78';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+7);ctx.stroke();ctx.fillStyle=['#f1c4ce','#fff6d8','#d9cbea'][(i>>1)%3];for(let p=0;p<5;p++){const a=p*Math.PI*.4;ctx.beginPath();ctx.arc(x+Math.cos(a)*2.8,y+Math.sin(a)*2.8,2.4,0,ART_TAU);ctx.fill();}ctx.fillStyle='#e9cc7d';ctx.beginPath();ctx.arc(x,y,1.8,0,ART_TAU);ctx.fill();}
  else{ctx.strokeStyle='#9fbf8c88';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x,y+4);ctx.lineTo(x+3,y-2);ctx.stroke();}
 }
}
function drawCine(){
 const c=cine;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.fillStyle=ART.ink;ctx.fillRect(0,0,viewportW,viewportH);
 ctx.save();ctx.beginPath();ctx.rect(c.win.x,c.win.y,c.win.w,c.win.h);ctx.clip();
 ctx.translate(imageLeft,imageTop);ctx.scale(imageScale,imageScale);
 drawStage(c);
 const set=STAGE_SETS[c.scene.set];
 const list=[...set.decor.map(([name,x,y,h])=>({y,draw(){const sp=charSprite(name),w=sp.w*h/sp.h;artGroundShadow(x,y+2,w*.36,Math.max(3,w*.08));ctx.drawImage(sp.canvas,x-w/2,y-h*.965,w,h);}})),
  ...c.actors,{y:player.y,draw:drawDanta}].sort((a,b)=>a.y-b.y);
 for(const a of list){ctx.save();a.draw();ctx.restore();}
 drawParticles();
 if(c.scene.overlay)c.scene.overlay(c);
 ctx.restore();
 // fundido de entrada y de salida
 const fade=c.ending>=0?clamp(c.ending/.35,0,1):1-clamp(c.t/.35,0,1);
 if(fade>0){ctx.fillStyle=ART.ink;ctx.globalAlpha=fade;ctx.fillRect(0,0,viewportW,viewportH);ctx.globalAlpha=1;}
}

// ----- Piezas que usan las escenas -----
function drawTourBus(b){
 // Mismo sistema que el tráfico: sprite prerrenderizado del autobús, en amarillo de señal.
 const key='tourbus';
 if(!spriteCache.has(key))spriteCache.set(key,createSprite({type:{key:'bus'},length:104,art:['veh_bus',0],dir:1},TOUR_BUS_ART_SCALE));
 const im=spriteCache.get(key),f=b.dir||1,k=TOUR_BUS_ART_SCALE,label=b.label||'TOUR';
 ctx.save();ctx.translate(b.x,b.y-13.5*k);ctx.scale(f,1);ctx.drawImage(im.canvas,-im.width/2,-im.height/2,im.width,im.height);ctx.restore();
 // Rótulo en el techo, fuera del sprite para que el texto nunca salga en espejo.
 const busH=CHAR_ART.veh_bus.h*104/CHAR_ART.veh_bus.w;
 ctx.save();ctx.translate(b.x-f*14*k,b.y-(busH+5)*k);ctx.scale(k,k);
 ctx.font=`600 7px ${FONT}`;const hw=Math.max(16,ctx.measureText(label).width/2+6);
 ctx.strokeStyle=ART.ink;ctx.lineWidth=1.2;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(-9,3);ctx.lineTo(-9,6);ctx.moveTo(9,3);ctx.lineTo(9,6);ctx.stroke();
 artBox(-hw,-5,hw*2,10,5,ART.white,{shade:0,gloss:false,lw:1.2});
 ctx.fillStyle=ART.ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,0,.4);
 ctx.restore();
}
function drawTurista(p){
 const vis=p.vis===undefined?1:p.vis;
 if(vis<=0)return;
 const i=friendly.people.indexOf(p);
 const name=p.art||(p.cam?'tour_cam':(i===0?'tour_wave':'tour_bino'));
 // Siempre miran a la danta (los dibujos miran a la derecha).
 const dx=player.x-p.x;
 if(Math.abs(dx)>8)p.face=Math.sign(dx);
 const f=p.face||1;
 const pop=.82+.18*artEase.outBack(vis);
 ctx.save();ctx.globalAlpha*=vis;ctx.translate(p.x,p.y);ctx.scale(f*pop,pop);
 artGroundShadow(0,1.2,12,3);
 const hop=reducedMotion?0:-Math.abs(Math.sin(performance.now()/330+i))*1.2;
 drawCharArt(name,CHAR_UNITS.people,.5,hop);
 if(p.cam&&p.flash>0){
  ctx.globalAlpha=Math.min(1,p.flash*2.4);
  const r=4+(0.4-p.flash)*16;
  ctx.fillStyle='#ffffff';ctx.strokeStyle=ART.yellow;ctx.lineWidth=1.2;
  ctx.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,rr=k%2?r*.45:r;const x=22+Math.cos(a)*rr,y=-35+Math.sin(a)*rr;if(k)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();
  ctx.globalAlpha=1;
 }
 ctx.restore();
}
// Persona voluntaria: el mismo dibujo del turista que saluda, con la ropa en verde (solo cambia el tono de la tela).
CHAR_ART.tour_helper={w:CHAR_ART.tour_wave.w,h:CHAR_ART.tour_wave.h,p:CHAR_ART.tour_wave.p.map(([fill,d])=>{const [h,s,l]=artHSL(fill);return [(s>.2&&l>.28&&l<.9&&(h>255||h<8))?artFromHSL(150+(h>255?(h-300)*.25:10),s*.8,l):fill,d];})};

// ----- Las seis escenas -----
const SCENES={
 // Capítulo 1 → 2: turistas que miran de lejos.
 turistas:{title:'¡Sonríe, dant{a|o}!',set:'arbol',road:true,dur:11.6,sticker:'turistas',
  setup(c){
   const bus=friendly.bus={x:470,y:-22,dir:-1};
   friendly.people=[{x:116,y:2,cam:false,flash:0,vis:0},{x:72,y:9,cam:true,flash:0,vis:0},{x:28,y:1,cam:false,flash:0,vis:0}];
   c.actors.push({get y(){return bus.y;},draw(){drawTourBus(bus);}},...friendly.people.map(p=>({y:p.y,draw(){drawTurista(p);}})));
   c.data.flashT=3.6;sfxBusArrive();cineCaption('Un bus de turistas se detiene a la orilla de la carretera…');
  },
  update(c,dt){
   const bus=friendly.bus,P=friendly.people;
   if(c.t<3)bus.x=cineMove(bus.x,214,260*Math.max(.25,1-c.t/2.6),dt);
   P.forEach((p,i)=>{p.vis=c.t<8.4?clamp((c.t-2.5-i*.3)/.25,0,1):1-clamp((c.t-8.4-(2-i)*.3)/.25,0,1);p.flash=Math.max(0,p.flash-dt);});
   if(c.t>3.6&&c.t<8.2&&c.t>=c.data.flashT){c.data.flashT=c.t+.85;P[1].flash=.4;sfxCamera();spawnIconFloat(P[1].x+rand(-8,8),P[1].y-60,'camera');
    if(Math.random()<.7)cineSay(player.x+rand(-12,12),player.y-84,pick(['¡Pose!','¡Sonríe!','{¡Qué linda!|¡Qué lindo!}']),'good');}
   cineAt(c,4.6,()=>cineCaption('Las dantas son silvestres: se miran de lejos, con calma y sin tocarlas.'));
   if(c.t>9.3)bus.x-=250*Math.min(1,(c.t-9.3)/.8)*dt;
   cineAt(c,9.3,()=>cineSay(bus.x,bus.y-96,'¡Adiós, dant{a|o}!','info'));
  }},
 // Capítulo 2 → 3: nunca dar comida humana.
 sandwich:{title:'No, gracias',set:'borde',road:true,dur:11.8,sticker:'visitante',
  setup(c){
   const car=friendly.car={x:470,y:-22,dir:-1},p={x:166,y:4,dir:-1,vis:0,board:false};friendly.people=[p];
   c.actors.push({get y(){return car.y;},draw(){drawParkedCar(car);}},{get y(){return p.y;},draw(){if(p.vis>0&&!p.board){ctx.globalAlpha=p.vis;drawVisitorSandwich(p);}}});
   cineCaption('Un visitante quiere darle su merienda {a la danta|al danto}…');
  },
  update(c,dt){
   const car=friendly.car,p=friendly.people[0];
   if(c.t<1.8)car.x=cineMove(car.x,214,250*Math.max(.25,1-c.t/1.6),dt);
   if(c.t>1.8&&c.t<2.2)p.vis=clamp((c.t-1.8)/.3,0,1);else if(c.t>=2.2)p.vis=1;
   cineAt(c,2.3,()=>cineSay(p.x,p.y-74,'¡Ven, dantit{a|o}!','info'));
   if(c.t>2.4&&c.t<5.4){p.dir=-1;p.x=cineMove(p.x,-6,62,dt);}
   cineAt(c,5.3,()=>cineSay(p.x,p.y-74,'¡Toma, es para ti!','info'));
   cineAt(c,6.1,()=>{cineSay(player.x,player.y-84,'¡No, gracias!','good');player.facing=-1;sfxWhoosh();
    cineCaption('La comida de las personas enferma a las dantas. Ellas comen hojas, brotes y frutos del bosque.');});
   cineAt(c,7.6,()=>cineSay(p.x,p.y-74,'Bueno, más para mí…','info'));
   if(c.t>8.1&&!p.board){p.dir=1;p.x=cineMove(p.x,car.x-20,92,dt);if(Math.abs(p.x-(car.x-20))<3){p.board=true;cineSay(car.x,car.y-64,'¡Brum, brum!','info');}}
   cineAt(c,9.2,()=>{player.facing=1;});
   if(p.board)car.x-=230*dt;
  }},
 // Capítulo 3 → 4: la basura enferma; las personas voluntarias limpian la orilla.
 limpieza:{title:'Orilla limpia',set:'arbol',road:true,dur:12,sticker:'voluntarios',
  setup(c){
   const bus=friendly.bus={x:580,y:-22,dir:-1,label:'VOLUNTARIOS'};
   friendly.people=[{x:112,y:3,art:'tour_wave',vis:0},{x:52,y:10,art:'tour_helper',vis:0}];
   const litter=c.data.litter=[{x:74,y:8,kind:0,gone:0},{x:22,y:16,kind:1,gone:0},{x:-34,y:6,kind:2,gone:0}];
   c.actors.push({get y(){return bus.y;},draw(){drawTourBus(bus);}},...friendly.people.map(p=>({get y(){return p.y;},draw(){drawTurista(p);}})),
    ...litter.map(l=>({y:l.y-6,draw(){if(l.gone<1){ctx.globalAlpha=1-l.gone;drawLitterItem(l.x,l.y,l.kind,1.9);}}})));
   cineCaption('Alguien tiró basura desde un carro. ¡La basura enferma a los animales!');
  },
  update(c,dt){
   const bus=friendly.bus,P=friendly.people,L=c.data.litter;
   cineAt(c,.7,()=>{cineSay(player.x+10,player.y-84,'¡Puaj!','warn');sfxYuck();});
   if(c.t>1.4&&c.t<4.2)bus.x=cineMove(bus.x,214,300*Math.max(.25,1-(c.t-1.4)/2.4),dt);
   cineAt(c,1.4,()=>sfxBusArrive());
   P.forEach((p,i)=>{p.vis=c.t<9?clamp((c.t-3.9-i*.3)/.25,0,1):1-clamp((c.t-9-(1-i)*.3)/.25,0,1);});
   cineAt(c,4.4,()=>cineCaption('¡Llegaron las personas voluntarias! Recogen cada bolsa y cada botella.'));
   const pickUp=i=>{L[i].gone=.01;spawnBurst(L[i].x,L[i].y-8,'spark');sfxSprout();cineSay(L[i].x,L[i].y-34,'¡Listo!','good');};
   cineAt(c,5.2,()=>pickUp(0));cineAt(c,6,()=>pickUp(1));
   if(c.t>6&&c.t<7.4)P[1].x=cineMove(P[1].x,0,60,dt);
   cineAt(c,7.3,()=>pickUp(2));
   for(const l of L)if(l.gone>0)l.gone=Math.min(1,l.gone+dt*3);
   cineAt(c,7.7,()=>{cineCaption('Carretera limpia, bosque sano. La basura se lleva de vuelta a casa.');cineSay(player.x,player.y-84,'¡Gracias!','good');spawnBurst(player.x+14,player.y-70,'heart');sfxHeart();});
   if(c.t>9.8)bus.x-=250*Math.min(1,(c.t-9.8)/.8)*dt;
  }},
 // Capítulo 4 → 5: el danto del páramo.
 // La visita es del sexo contrario al elegido para la danta. Macho y hembra se ven casi iguales; la hembra suele ser
 // un poco más grande, y eso es lo único que cambia en el dibujo de la visita.
 danto:{title:'{Un amigo en el páramo|Una amiga en el páramo}',set:'paramo',road:false,dur:10.6,sticker:'danto',
  setup(c){
   const d=friendly.danto={x:440,y:8,dir:-1},k=dantaSex==='f'?.95:1.06;
   c.actors.push({get y(){return d.y+.5;},draw(){ctx.translate(d.x,d.y+19);ctx.scale(k,k);ctx.translate(-d.x,-(d.y+19));drawDanto(d);}});
   sfxHeart();cineCaption('En el páramo aparece {un danto|una danta} con una flor…');
  },
  update(c,dt){
   const d=friendly.danto;
   if(c.t<4.6){d.dir=-1;d.x=cineMove(d.x,-18,118,dt);if(Math.abs(d.x+18)<1)friendly.phase='coqueteando';}
   cineAt(c,4.9,()=>{friendly.phase='beso';spawnBurst(-62,-62,'heart');cineSay(-62,-96,'¡Besito de amistad!','good');sfxHeart();
    cineCaption('Las dantas viven solas casi todo el tiempo. Macho y hembra se buscan, se saludan y luego cada cual sigue su camino.');});
   cineAt(c,6.2,()=>spawnIconFloat(-62,-80,'heart'));
   if(c.t>7.4){friendly.phase='idle';d.dir=1;d.x+=122*dt;}
   cineAt(c,7.4,()=>cineSay(d.x,d.y-78,'¡Hasta pronto!','info'));
  }},
 // Capítulo 5 → 6: el perezoso, a su ritmo.
 perezoso:{title:'Cada quien a su ritmo',set:'roble',road:false,dur:10.4,sticker:'perezoso',
  setup(c){
   const s=friendly.sloth={x:66,baseY:16,y:0,sway:0};
   c.actors.push({get y(){return s.baseY;},draw(){drawSloth(s);}});
   sfxSloth();cineCaption('Un perezoso baja despacito de su rama para felicitar {a la danta|al danto}.');
  },
  update(c,dt){
   const s=friendly.sloth;s.sway+=dt;
   if(c.t<7.6)s.y=Math.min(34,s.y+7.4*dt);else s.y=Math.max(0,s.y-12*dt);
   cineAt(c,1,()=>cineSay(s.x,s.baseY-98,'¡Holaaa…!','info'));
   cineAt(c,3.1,()=>cineSay(s.x,s.baseY-98,'Sigo bajando…','info'));
   cineAt(c,4.9,()=>{cineSay(s.x,s.baseY-98,'¡Felicidades, dantit{a|o}!','good');sfxSloth();spawnBurst(player.x+20,player.y-74,'spark');
    cineCaption('Cada quien a su ritmo: despacio también se cuida el bosque.');});
   cineAt(c,7.6,()=>cineSay(s.x,s.baseY-98,'Adióóós…','info'));
  }},
 // Capítulo 6 → vida libre: amanecer en el mirador.
 amanecer:{title:'{¡Guardiana del Cerro!|¡Guardián del Cerro!}',set:'mirador',road:false,dur:13,sticker:'mirador',
  setup(c){
   c.skyK=0;c.sun={x:150,y:-70};c.data.q={x:420,y:-176,on:false,t:0};c.data.bloomT=4.4;c.data.blooms=0;
   if(!propSprites)buildPropSprites();
   c.actors.push({y:-16,draw(){const sp=propSprites.mirador;ctx.drawImage(sp.canvas,146-sp.ax*.9,-16-sp.ay*.9,sp.W*.9,sp.H*.9);}});
   cineCaption('Desde el mirador se ve toda la cordillera de Talamanca.');
  },
  update(c,dt){
   c.skyK=smoothstep(.4,6.5,c.t);c.sun.y=lerp(-70,-164,smoothstep(.8,7.5,c.t));
   const q=c.data.q;
   cineAt(c,3,()=>{q.on=true;sfxQuetzal();});
   if(q.on){q.t+=dt;q.x-=128*dt;q.y=-178+Math.sin(q.t*2.2)*14;if(q.x<-460)q.on=false;}
   if(c.t>=c.data.bloomT&&c.data.blooms<14){
    c.data.bloomT=c.t+.3;c.data.blooms++;
    const a=rand(0,6.3),r=rand(30,96),bx=player.x+Math.cos(a)*r,by=player.y+14+Math.abs(Math.sin(a))*r*.42;
    particles.push({x:bx,y:by,vx:0,vy:0,life:0,max:rand(5,7),kind:'bloom',size:rand(2.8,4),rot:rand(0,6.3),vr:0,color:pick(['#eebac9','#cdb9ea','#f4e7ba','#a7c9dc','#f0a8c0']),text:''});
    if(c.data.blooms%4===1)sfxSprout();
   }
   cineAt(c,5.6,()=>cineCaption('Donde vive la danta, el bosque está sano y nace el agua para todos.'));
   cineAt(c,8.2,()=>{sfxCelebrate();cineSay(player.x+30,player.y-98,'¡Lo lograste!','good');for(const x of [-150,-40,70,180])spawnBurst(x,-150,'confetti');});
   cineAt(c,9.4,()=>{cineCaption('¡Gracias por cuidar el Cerro de la Muerte y a quienes viven en él!');for(const x of [-200,0,200])spawnBurst(x,-120,'confetti');});
  },
  overlay(c){ // el quetzal cruza el cielo
   const q=c.data.q;if(!q.on)return;
   const sp=charSprite('scn_quetzal'),h=46,w=sp.w*h/sp.h,flap=1+Math.sin(q.t*9)*.07;
   ctx.save();ctx.translate(q.x,q.y);ctx.scale(-1,flap);ctx.drawImage(sp.canvas,-w/2,-h/2,w,h);ctx.restore();
  }}
};
