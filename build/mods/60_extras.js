// ===== Actividades nuevas (v9): álbum de naturaleza, baño en las charcas, basura en la orilla,
// ===== conductores atentos, neblina, flecha de misión y mirador =====

// ----- Álbum de naturaleza: láminas que se ganan explorando; se guardan en el teléfono -----
const ALBUM=[
 {key:'food_dahlia',name:'Dalia imperial',icon:'food_dahlia',how:'Come una dalia',fact:'Es una dalia gigante: su tallo puede crecer más alto que una persona adulta.'},
 {key:'food_acorn',name:'Bellota',icon:'food_acorn',how:'Come una bellota',fact:'Las bellotas son las semillas del roble. Las que quedan enterradas se convierten en árboles nuevos.'},
 {key:'food_rush',name:'Junco',icon:'food_rush',how:'Come un junco',fact:'Los juncos crecen donde el suelo está empapado, como en la turbera.'},
 {key:'food_chusquea',name:'Chusquea',icon:'food_chusquea',how:'Come una chusquea',fact:'La chusquea es un bambú de altura. Es la planta que más abunda en el páramo y a la danta le encantan sus brotes.'},
 {key:'roble',name:'Roble',icon:'scn_oak1',how:'Escóndete bajo un roble o visita el robledal',fact:'Los robles del Cerro viven cientos de años y pasan de 30 metros de alto. En sus ramas crecen musgos, bromelias y orquídeas.'},
 {key:'turbera',name:'Turbera',icon:'food_mound',how:'Visita la turbera',fact:'La turbera es como una esponja: su musgo guarda el agua de la lluvia y la suelta poco a poco hacia los ríos.'},
 {key:'charca',name:'Baño de danta',icon:'pool',how:'Báñate en una charca',fact:'A las dantas les encanta el agua: se bañan para refrescarse y son muy buenas nadadoras.'},
 {key:'paramo',name:'Páramo',icon:'scn_chus1',how:'Sube al páramo',fact:'El páramo está en las cumbres, más arriba de donde crecen los árboles. Hace frío, hay viento y casi todas las plantas son bajitas.'},
 {key:'neblina',name:'Neblina',icon:'fog',how:'Camina entre la neblina',fact:'En el Cerro de la Muerte la neblina llega de repente. El bosque atrapa sus gotitas y así también recoge agua.'},
 {key:'semilla',name:'Jardinera',icon:'sprout',how:'Siembra una semilla',fact:'La danta es la jardinera del bosque: las semillas que come brotan lejos, donde ella las deja.'},
 {key:'quetzal',name:'Quetzal',icon:'scn_quetzal',how:'Mira pasar un quetzal',fact:'El quetzal vive en los bosques de altura y come aguacatillos, unos frutos pequeños parientes del aguacate.'},
 {key:'colibri',name:'Colibrí garganta de fuego',icon:'scn_hum1',how:'Mira un colibrí en una dalia',fact:'Este colibrí solo vive en las montañas de Costa Rica y del oeste de Panamá.'},
 {key:'pizote',name:'Pizote',icon:'coati',how:'Encuentra un pizote (modo peques)',fact:'Los pizotes buscan comida de día con su nariz larga. No hay que darles de comer.'},
 {key:'danto',name:'Danta centroamericana',icon:'danto',how:'Termina el capítulo 4',fact:'Es el mamífero terrestre más grande de Centroamérica: puede pesar más de 250 kilos. Está en peligro de extinción.'},
 {key:'perezoso',name:'Perezoso',icon:'sloth',how:'Termina el capítulo 5',fact:'El perezoso duerme gran parte del día y baja de su árbol más o menos una vez por semana.'},
 {key:'turistas',name:'Mirar de lejos',icon:'tour_cam',how:'Termina el capítulo 1',fact:'Los animales silvestres se miran de lejos, en silencio y sin tocarlos.'},
 {key:'visitante',name:'Sin comida humana',icon:'sandwich',how:'Termina el capítulo 2',fact:'Nunca des comida a los animales silvestres: se enferman y pierden el miedo a las carreteras.'},
 {key:'voluntarios',name:'Orilla limpia',icon:'tour_helper',how:'Termina el capítulo 3',fact:'La basura que cae a la orilla de la carretera termina en el bosque. Llévala siempre de vuelta.'},
 {key:'conductor',name:'Conductor atento',icon:'veh_sedan',how:'Un vehículo frena para que cruces',fact:'En las carreteras de montaña hay que manejar despacio: los animales cruzan sin avisar.'},
 {key:'guardaparques',name:'Guardaparques',icon:'veh_sinac_r',how:'Escapa del cazador sin un susto',fact:'Las personas guardaparques cuidan las áreas protegidas y su vida silvestre. Cazar ahí está prohibido.'},
 {key:'mirador',name:'Cordillera de Talamanca',icon:'scn_mountains',how:'Llega al mirador',fact:'Es la cordillera más alta de Costa Rica. Sus bosques y páramos dan agua a muchísimas personas.'}
];
let album=(()=>{try{const a=JSON.parse(localStorage.getItem('danta.album.v1')||'[]');return Array.isArray(a)?a.filter(k=>ALBUM.some(s=>s.key===k)):[];}catch{return [];}})();
function earnSticker(key,silent=false){
 const st=ALBUM.find(s=>s.key===key);
 if(!st||album.includes(key))return false;
 album.push(key);try{localStorage.setItem('danta.album.v1',JSON.stringify(album))}catch{}
 if(!silent&&!cine.active&&gameReady&&!gameOver){
  showToast(`¡Lámina nueva para el álbum: ${st.name}! (${album.length}/${ALBUM.length})`,3.4,st.icon);
  sfxSticker();
 }
 return true;
}

// ----- Baño en las charcas de la turbera -----
const bath={pool:null,t:0,splashT:0,counted:false,heal:0,last:null}; // last: última charca que contó como baño (la siguiente debe ser otra)
function spawnSplash(x,y,n){
 if(reducedMotion)return;
 for(let i=0;i<n;i++){const a=-Math.PI/2+rand(-1.1,1.1),sp=rand(40,95);particles.push({x:x+rand(-10,10),y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0,max:rand(.35,.6),kind:'drop',size:rand(1.6,2.6),rot:0,vr:0,color:'#a9cfe0',text:''});}
}
function updateBath(dt,pool,moved){
 if(!pool){bath.pool=null;bath.t=0;bath.counted=false;return;}
 if(bath.pool!==pool){bath.pool=pool;bath.t=0;bath.counted=false;sfxSplash();spawnSplash(player.x,player.y+6,9);}
 bath.t+=dt;
 if(moved>.4){bath.splashT-=dt;if(bath.splashT<=0){bath.splashT=.24;spawnSplash(player.x-player.facing*12,player.y+8,2);}}
 if(gameOver)return;
 const cap=kidsMode?5:HEALTH_RULES.max;
 if(healthState.value<cap){ // el agua fresca devuelve salud poco a poco
  bath.heal+=dt*(kidsMode?.22:2.5);
  if(bath.heal>=1){const n=Math.floor(bath.heal);bath.heal-=n;healthState.value=Math.min(cap,healthState.value+n);syncHealth();}
 }
 if(!bath.counted&&bath.t>1.1&&pool!==bath.last){
  bath.counted=true;bath.last=pool;chapStats.bath++;runStats.baths++;
  spawnIconFloat(player.x,player.y-84,'heart');
  if(!earnSticker('charca')){showToast('¡Qué rico baño! El agua fresca le devuelve salud {a la danta|al danto}.',3,'pool');}
  announce('{La danta|El danto} se baña en una charca de la turbera y recupera salud.');
  checkGoal();
 }
}
// Agua sobre las patas (se dibuja encima de la danta; su dibujo no se modifica) y ondas alrededor.
function drawBathOverlay(){
 if(!bath.pool)return;
 const k=player.scale||1,t=reducedMotion?0:playTime;
 ctx.save();ctx.translate(player.x,player.y+13*k);
 ctx.fillStyle='rgba(143,182,201,.82)';ctx.beginPath();ctx.ellipse(0,2*k,36*k,8.5*k,0,0,ART_TAU);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.6;
 for(let i=0;i<2;i++){const ph=((t*.7+i*.5)%1);ctx.globalAlpha=.8*(1-ph);ctx.beginPath();ctx.ellipse(0,2*k,(30+ph*22)*k,(6+ph*5)*k,0,0,ART_TAU);ctx.stroke();}
 ctx.restore();
}
function drawPoolShimmer(){
 if(reducedMotion)return;
 ctx.save();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.4;ctx.lineCap='round';
 for(const p of POOLS){
  if(!onScreen(p.x,p.y,p.rx+20))continue;
  for(let i=0;i<2;i++){const ph=(playTime*.22+i*.5+p.x*.01)%1,x=p.x-p.rx*.55+ph*p.rx*1.1,y=p.y+(i?.32:-.1)*p.ry;ctx.globalAlpha=Math.sin(ph*Math.PI)*.8;ctx.beginPath();ctx.moveTo(x-7,y);ctx.quadraticCurveTo(x,y-2.4,x+7,y);ctx.stroke();}
 }
 ctx.restore();
}

// ----- Basura en la orilla: algunos carros la tiran; a la danta la enferma. La patrulla la recoge al pasar -----
const litter=[];let litterT=30;
ICON_DRAW.litter=g=>{g.beginPath();g.moveTo(5,20);g.bezierCurveTo(1.6,13,5.6,8.4,9.6,8.2);g.lineTo(8.2,4.6);g.lineTo(12,6);g.lineTo(15.8,4.6);g.lineTo(14.4,8.2);g.bezierCurveTo(18.4,8.4,22.4,13,19,20);g.closePath();g.fillStyle='#B9B4C6';g.fill();g.stroke();g.lineWidth=1.4;g.beginPath();g.moveTo(9.6,8.4);g.lineTo(14.4,8.4);g.stroke();};
ICON_DRAW.fog=g=>{g.beginPath();g.moveTo(6,13.6);g.bezierCurveTo(1.8,13.6,2,8.2,6.2,8.4);g.bezierCurveTo(7,3.6,14.6,3.4,15.6,8);g.bezierCurveTo(21,7.4,22,13.6,18,13.6);g.closePath();g.fillStyle='#EEF2EE';g.fill();g.stroke();g.beginPath();g.moveTo(5,17);g.lineTo(19,17);g.moveTo(8,20.4);g.lineTo(16,20.4);g.stroke();};
function drawLitterItem(x,y,kind,s=1){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=ART.ink;ctx.lineWidth=1.2;
 artGroundShadow(0,2,9,2.6);
 if(kind===0){ // bolsa amarrada
  ctx.beginPath();ctx.moveTo(-7,1);ctx.bezierCurveTo(-10,-6,-6,-11,-2,-11);ctx.lineTo(-3.4,-14.6);ctx.lineTo(0,-13);ctx.lineTo(3.4,-14.6);ctx.lineTo(2,-11);ctx.bezierCurveTo(6,-11,10,-6,7,1);ctx.closePath();ctx.fillStyle='#B9B4C6';ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.moveTo(-4.6,-6);ctx.quadraticCurveTo(-4.4,-8.6,-2.2,-9);ctx.stroke();
 }else if(kind===1){ // botella de plástico
  ctx.save();ctx.rotate(-.35);ctx.beginPath();ctx.roundRect(-8,-4,13,7,3);ctx.fillStyle='#CFE3EE';ctx.fill();ctx.stroke();ctx.beginPath();ctx.roundRect(5,-2.4,4,4,1);ctx.fillStyle=ART.coral;ctx.fill();ctx.stroke();ctx.restore();
 }else{ // envoltura
  ctx.beginPath();ctx.moveTo(-7,-1);ctx.lineTo(-3,-7);ctx.lineTo(5,-6);ctx.lineTo(8,-1);ctx.lineTo(3,1.4);ctx.lineTo(-4,1.6);ctx.closePath();ctx.fillStyle=ART.yellow;ctx.fill();ctx.stroke();
  ctx.fillStyle=ART.coral;ctx.beginPath();ctx.arc(1,-3,1.8,0,ART_TAU);ctx.fill();
 }
 ctx.restore();
}
function tickLitter(dt){
 if(chapter>=2||freeRoam){
  litterT-=dt;
  if(litterT<=0){
   litterT=5;
   const side=sideOfRoad(player.x,player.y)||1;
   const cand=cars.filter(c=>{if(c.sinac||c.careful||c.speed<20)return false;const p=lanePose(c.d,c.dir,c.laneT);return onScreen(p.x,p.y,-30)&&roadNear(p.x).c>.86;});
   if(cand.length&&litter.length<3&&!pendingScene&&encounter.phase==='idle'){
    const car=pick(cand),p=lanePose(car.d,car.dir,car.laneT),tx=p.x+car.dir*rand(10,46),ty=roadsideY(tx,side,rand(30,62));
    if(tx>WALK.x0&&tx<WALK.x1&&ty>WALK.y0&&ty<WALK.y1&&!propCovers(tx,ty,10)&&!poolAt(tx,ty,8)&&Math.hypot(tx-player.x,ty-player.y)>70){
     litter.push({sx:p.x,sy:p.y-16,tx,ty,x:p.x,y:p.y-16,t:0,kind:Math.floor(rand(0,3)),life:36,landed:false});
     spawnFloatText(p.x,p.y-58,'¡Eso no se hace!','warn');sfxWhoosh();
     announce('Un vehículo tiró basura a la orilla. No te la comas: la basura enferma a los animales.');
     litterT=rand(38,60)*(kidsMode?1.5:1);
    }
   }
  }
 }
 for(let i=litter.length-1;i>=0;i--){
  const l=litter[i];
  if(!l.landed){l.t+=dt/.75;const t=Math.min(1,l.t);l.x=lerp(l.sx,l.tx,t);l.y=lerp(l.sy,l.ty,t)-Math.sin(Math.PI*t)*44;if(t>=1){l.landed=true;l.x=l.tx;l.y=l.ty;}continue;}
  l.life-=dt;
  if(Math.hypot(player.x-l.x,player.y-l.y)<25&&damagePlayer(8,'litter')){litter.splice(i,1);continue;}
  const patrol=cars.find(c=>{if(!c.sinac)return false;const p=lanePose(c.d,c.dir,c.laneT);return Math.hypot(p.x-l.x,p.y-l.y)<170;});
  if(patrol){spawnBurst(l.x,l.y-8,'spark');spawnFloatText(l.x,l.y-30,'¡Limpio!','good');litter.splice(i,1);continue;}
  if(l.life<=0)litter.splice(i,1);
 }
}

// ----- Conductores atentos: frenan cuando ven a la danta en la calzada (no todos: hay que mirar siempre) -----
const frameRoad={near:false,d:0};
function carefulGap(car){
 if(!car.careful||!frameRoad.near)return null;
 const rel=(frameRoad.d-car.d)*car.dir;
 if(rel<=0||rel>340)return null;
 return rel-(66+carHalfLength(car));
}
function tickCareful(){
 for(const car of cars){
  car.yielding=carefulGap(car)!==null;
  if(car.yielding&&car.speed<5&&!car.thanked){
   car.thanked=true;const p=lanePose(car.d,car.dir,car.laneT);
   spawnFloatText(p.x,p.y-58,'¡Pase, dant{a|o}!','good');
   earnSticker('conductor');
  }
 }
}
function drawCarefulSigns(){
 for(const car of cars){
  if(!car.yielding||car.speed>30)continue;
  const p=lanePose(car.d,car.dir,car.laneT);if(!onScreen(p.x,p.y,60))continue;
  drawAlertBalloon(p.x,p.y-30*vehArtScale(car)*Math.max(.65,scaleFor(p))-16/imageScale,'heart',1.15/imageScale,1);
 }
}

// ----- Neblina del Cerro: baja la visibilidad lejos de la danta; los vehículos se reconocen por sus luces -----
const fog={a:0,on:false,t:0,next:60};
function tickFog(dt){
 if(chapter>=3||freeRoam){
  if(!fog.on){fog.next-=dt;if(fog.next<=0&&!pendingScene){fog.on=true;fog.t=rand(18,26);
   if(!earnSticker('neblina'))showToast('¡Llegó la neblina! Fíjate en las luces de los vehículos.',4,'fog');
   announce('Llegó la neblina. Fíjate en las luces de los vehículos antes de cruzar.');}}
  else{fog.t-=dt;if(fog.t<=0){fog.on=false;fog.next=rand(75,115);}}
 }else fog.on=false;
 fog.a=lerp(fog.a,fog.on?(kidsMode?.46:.74):0,1-Math.exp(-dt*.8));
 if(fog.a<.004)fog.a=0;
}
function nightAmount(){const t=dayCycle().t;return smoothstep(.66,.74,t)*(1-smoothstep(.88,.97,t));}
// Se dibuja en coordenadas de pantalla, después del paisaje y de los personajes.
function drawWeather(){
 const lights=Math.max(fog.a,nightAmount()*.85);
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
 if(fog.a>0){
  const cx=imageLeft+player.x*imageScale,cy=imageTop+(player.y-24)*imageScale,R=Math.max(viewportW,viewportH)*.66;
  const g=ctx.createRadialGradient(cx,cy,R*.2,cx,cy,R);
  g.addColorStop(0,'rgba(236,241,237,0)');g.addColorStop(.5,`rgba(236,241,237,${(fog.a*.72).toFixed(3)})`);g.addColorStop(1,`rgba(236,241,237,${fog.a.toFixed(3)})`);
  ctx.fillStyle=g;ctx.fillRect(0,0,viewportW,viewportH);
  if(!reducedMotion){ // bancos de niebla que pasan
   for(let i=0;i<3;i++){const sp=charSprite(i%2?'scn_fog1':'scn_fog2'),h=70+i*26,w=sp.w*h/sp.h,span=viewportW+w,x=((playTime*(14+i*7)+i*310)%span)-w,y=viewportH*(.2+i*.27);ctx.globalAlpha=fog.a*.5;ctx.drawImage(sp.canvas,x,y,w,h);}
   ctx.globalAlpha=1;
  }
 }
 if(lights>.08){ // faros
  for(const car of cars){
   const p=lanePose(car.d,car.dir,car.laneT),sc=scaleFor(p),L=car.length*.5*vehArtScale(car)*sc;
   const sx=imageLeft+(p.x+Math.cos(p.angle)*car.dir*L)*imageScale,sy=imageTop+(p.y+Math.sin(p.angle)*car.dir*L-5*sc)*imageScale;
   if(sx<-40||sx>viewportW+40||sy<-40||sy>viewportH+40)continue;
   const r=(20+10*sc)*imageScale,g=ctx.createRadialGradient(sx,sy,0,sx,sy,r);
   g.addColorStop(0,`rgba(255,244,196,${(.9*lights).toFixed(3)})`);g.addColorStop(.35,`rgba(255,236,170,${(.45*lights).toFixed(3)})`);g.addColorStop(1,'rgba(255,236,170,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,sy,r,0,ART_TAU);ctx.fill();
  }
 }
 ctx.restore();
}

// ----- Flecha de la misión: señala el objetivo pendiente más cercano cuando queda fuera de pantalla -----
const compass={target:null,t:0};
function drawCompass(){
 const tg=compass.target;if(!tg||gameOver)return;
 const sx=imageLeft+tg.x*imageScale,sy=imageTop+tg.y*imageScale,m=34,top=hudBottomPx+30;
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin='round';ctx.lineCap='round';
 const bob=reducedMotion?0:Math.sin(performance.now()/240)*4;
 if(sx>m&&sx<viewportW-m&&sy>top&&sy<viewportH-m){
  // en pantalla: flechita que rebota sobre el objetivo
  const y=sy-62*imageScale-bob;
  ctx.beginPath();ctx.moveTo(sx-9,y-10);ctx.lineTo(sx+9,y-10);ctx.lineTo(sx,y+3);ctx.closePath();
  ctx.fillStyle=ART.yellow;ctx.fill();ctx.strokeStyle=ART.ink;ctx.lineWidth=2;ctx.stroke();
 }else{
  const px=clamp(sx,m,viewportW-m),py=clamp(sy,top,viewportH-m),a=Math.atan2(sy-py,sx-px);
  ctx.translate(px+Math.cos(a)*bob*.6,py+Math.sin(a)*bob*.6);
  ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(17,-10);ctx.lineTo(17,10);ctx.closePath();ctx.fillStyle=ART.yellow;ctx.fill();ctx.strokeStyle=ART.ink;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  ctx.beginPath();ctx.arc(0,0,19,0,ART_TAU);ctx.fillStyle=ART.white;ctx.fill();ctx.strokeStyle=ART.ink;ctx.lineWidth=2;ctx.stroke();
  ctx.drawImage(iconSprite(tg.icon),-14,-14,28,28);
 }
 ctx.restore();
}

// ----- Lugar actual, láminas de fauna y mirador -----
const place={biome:'',t:0,seen:new Set(),oakT:0};
const placeEl=document.querySelector('#placeTag');
function tickPlace(dt){
 place.t-=dt;
 if(place.t>0)return;
 place.t=.3;
 compass.target=missionTarget();
 const b=biomeAt(player.x,player.y);
 if(b!==place.biome){
  place.biome=b;
  setText(placeEl,BIOME_INFO[b].name);placeEl.dataset.show='true';place.hideAt=playTime+2.6;
  if(!place.seen.has(b)){
   place.seen.add(b);
   const st={roble:'roble',turba:'turbera',paramo:'paramo'}[b];
   if(playTime>2&&!(st&&earnSticker(st)))showToast(`${BIOME_INFO[b].name}: ${BIOME_INFO[b].tip}`,4.6,'food_'+BIOME_INFO[b].food);
   announce(`Entraste a: ${BIOME_INFO[b].name}. ${BIOME_INFO[b].tip}`);
  }
 }
 if(placeEl.dataset.show==='true'&&playTime>(place.hideAt||0))placeEl.dataset.show='false';
 // metas de «llegar a un lugar»: ecosistema (el páramo cuenta solo del otro lado de la carretera), cabaña y descanso bajo un roble
 if(b!=='arbustal'&&(b!=='paramo'||sideOfRoad(player.x,player.y)===FAR_SIDE))chapStats['v_'+b]=1;
 {const c=PROPS.find(p=>p.name==='cabin');if(Math.hypot(player.x-(c.x+58),player.y-(c.y+28))<72)chapStats.cabin=1;}
 if(underOak(player.x,player.y)&&Math.hypot(player.vx,player.vy)<14){place.oakT+=.3;if(place.oakT>=2.1&&!chapStats.oak){chapStats.oak=1;earnSticker('roble');spawnFloatText(player.x,player.y-88,'¡Aquí nadie te ve!','good');}}else place.oakT=0;
 checkGoal();
 // en el robledal cae de vez en cuando una hoja desde alguna copa visible
 if(b==='roble'&&!reducedMotion&&Math.random()<.4){
  const oaks=SCENERY.filter(s=>s.oak&&onScreen(s.x,s.y-s.h*.6,-10));
  if(oaks.length){const s=pick(oaks);particles.push({x:s.x+rand(-.3,.3)*s.w,y:s.y-s.h*rand(.45,.8),vx:rand(-22,22),vy:rand(-30,-8),life:0,max:rand(1.1,1.6),kind:'leaf',size:rand(1.6,2.4),rot:rand(0,6.3),vr:rand(-3,3),color:pick(['#8BBC95','#A9D3B1','#c9a35a','#b98a4a']),text:''});}
 }
 if(chapStats.seeds>0||runStats.seedsPlanted>0)earnSticker('semilla');
 if(!album.includes('quetzal')&&birds.some(q=>onScreen(q.x,q.y,-20)))earnSticker('quetzal');
 if(!album.includes('colibri')&&hummer&&hummer.target&&onScreen(hummer.x,hummer.y,-20)&&Math.hypot(hummer.x-hummer.target.x,hummer.y-hummer.target.y)<60)earnSticker('colibri');
 if(Math.hypot(player.x-MIRADOR.x,player.y-(MIRADOR.y+26))<70&&!chapStats.mirador){
  chapStats.mirador=1;
  const last=!freeRoam&&currentMission()&&currentMission().need.mirador; // es la meta final: enseguida viene la escena del amanecer
  if(!earnSticker('mirador',!!last)&&!last)showToast('¡Qué vista! Desde aquí se ve toda la cordillera de Talamanca.',3.5,'scn_mountains');
  spawnBurst(player.x,player.y-60,'spark');sfxFanfare();
  checkGoal();
 }
}
function resetExtras(){
 litter.length=0;litterT=rand(26,40);
 Object.assign(fog,{a:0,on:false,t:0,next:rand(40,65)});
 Object.assign(bath,{pool:null,t:0,splashT:0,counted:false,heal:0,last:null});
 Object.assign(place,{biome:'',t:0,hideAt:0,oakT:0});place.seen.clear();
 compass.target=null;cam.lx=cam.ly=0;
 if(placeEl)placeEl.dataset.show='false';
}
function tickExtras(dt){tickPlace(dt);tickLitter(dt);tickCareful();tickFog(dt);}
