// Huellas de Danta v9 · gestos, paso y accesorios del personaje original.
const dantaFace={
 clock:0,seed:(Math.random()*4294967296>>>0)||319871,
 blinkAt:0,blinkStart:-10,blinkLength:.25,doublePending:false,
 gestureAt:0,gestureStart:-10,gestureLength:1,kind:'',sign:1,ear:0,
 chewStart:-10,chewLength:2.1,quietaDesde:0,ultimoGuino:-99,shakeStart:-10,shakeLength:.95
};
const faceFrames=new Map();
let faceSource=null;
function faceRandom(){let n=dantaFace.seed|0;n^=n<<13;n^=n>>>17;n^=n<<5;dantaFace.seed=n>>>0;return dantaFace.seed/4294967296;}
function faceBetween(a,b){return a+(b-a)*faceRandom();}
function resetDantaExpressions(){
 const f=dantaFace;dantaGait.phase=0;dantaGait.weight=0;
 // El reloj y el último guiño se conservan entre la portada, los ajustes y las rutas.
 f.quietaDesde=f.clock;f.blinkStart=f.gestureStart=f.chewStart=f.shakeStart=-10;f.doublePending=false;
 f.blinkAt=f.clock+faceBetween(1.3,2.6);f.gestureAt=f.clock+faceBetween(3,7);
}
const duracionesDanta={
 ears:[.86,1.18],trunk:[1.18,1.65],tail:[.72,1.04],oreja:[.52,.65],
 olfatear:[1.36,1.64],guino:[1.1,1.35]
};
const gestosEnMarcha=['ears','oreja','tail'];
const gestosEnReposo=[...gestosEnMarcha,'trunk','olfatear'];
function comiendoDanta(f){return bocado>0||f.clock<f.chewStart+.44+f.chewLength}
function iniciarGestoDanta(kind){
 const f=dantaFace;
 if(!dantaMotionEnabled()||!player.alive||comiendoDanta(f)||f.clock<f.shakeStart+f.shakeLength||
    f.clock<f.gestureStart+f.gestureLength||f.clock<f.blinkStart+f.blinkLength)return;
 if(kind==='guino')f.ultimoGuino=f.clock;
 f.kind=kind;f.sign=faceRandom()<.5?-1:1;f.ear=faceRandom()<.5?0:1;
 f.gestureStart=f.clock;f.gestureLength=faceBetween(...duracionesDanta[kind]);
 // Al menos tres segundos de descanso y como máximo siete entre inicios espontáneos.
 f.gestureAt=f.clock+faceBetween(f.gestureLength+3,7);
 f.blinkAt=Math.max(f.blinkAt,f.clock+f.gestureLength+faceBetween(.45,1.2));f.doublePending=false;
}
function updateDantaExpressions(dt){
 if(!player.alive||!dantaMotionEnabled())return;
 const f=dantaFace;f.clock+=dt;
 const caminando=player.vx!==0||player.vy!==0||dantaGait.weight>0;
 const ocupada=comiendoDanta(f)||cruzando>0;
 if(caminando||ocupada)f.quietaDesde=f.clock;
 if(f.clock<f.shakeStart+f.shakeLength)return;
 if(ocupada){
  f.gestureStart=f.blinkStart=-10;f.doublePending=false;
  f.gestureAt=Math.max(f.gestureAt,f.clock+3);f.blinkAt=Math.max(f.blinkAt,f.clock+.5);
  return;
 }
 if(caminando&&f.kind==='guino')f.gestureStart=-10;
 if(f.clock<f.gestureStart+f.gestureLength)return;
 if(f.clock>=f.gestureAt){
  if(f.clock-f.quietaDesde>=2&&f.clock-f.ultimoGuino>28&&faceRandom()<.18)iniciarGestoDanta('guino');
  else{
   // Sortear solo entre los posibles evita que caminar convierta muchos gestos en coletazos.
   const opciones=(caminando?gestosEnMarcha:gestosEnReposo).filter(k=>k!==f.kind);
   iniciarGestoDanta(opciones[Math.floor(faceRandom()*opciones.length)]);
  }
 }else if(f.clock>=f.blinkAt&&f.clock+.4<f.gestureAt){
  f.blinkStart=f.clock;f.blinkLength=faceBetween(.29,.36);
  const double=f.doublePending;f.doublePending=false;
  if(!double&&faceRandom()<.16){f.doublePending=true;f.blinkAt=f.clock+f.blinkLength+.15;}
  else f.blinkAt=f.clock+faceBetween(2.8,6.6);
 }
}
// Una sola sacudida aunque se cruce el borde varias veces seguidas.
function sacudirDanta(){
 const f=dantaFace;
 if(!player.alive||!dantaMotionEnabled()||f.clock-f.shakeStart<1.6)return false;
 f.gestureStart=f.blinkStart=-10;f.doublePending=false;f.shakeStart=f.clock;
 f.shakeLength=faceBetween(.88,.98);
 f.gestureAt=f.clock+f.shakeLength+faceBetween(3,6);f.blinkAt=f.clock+f.shakeLength+faceBetween(.4,1.4);
 return true;
}
function sacudidaDanta(){
 const f=dantaFace,q=(f.clock-f.shakeStart)/f.shakeLength;
 if(!(q>=0&&q<1)||!dantaMotionEnabled()||!player.alive)return null;
 // Arranque breve, oscilaciones cada vez más lentas y orejas que siguen al lomo con retraso.
 const fase=2*Math.PI*(4.8*q-1.05*q*q),fuerza=smoothstep(0,.12,q)*(1-smoothstep(.18,.96,q));
 return {giro:.038*fuerza*Math.sin(fase),orejas:.9*fuerza*Math.sin(fase-.85),q};
}
// Cada impulso sale y llega con velocidad cero. La subida y la vuelta pueden durar distinto.
function impulso(p,inicio,pico,fin){
 if(p<=inicio||p>=fin)return 0;
 return p<pico?smoothstep(inicio,pico,p):1-smoothstep(pico,fin,p);
}
function expressionAmounts(sacudida=sacudidaDanta()){
 if(!dantaMotionEnabled()||!player.alive)return {blink:0,move:0,sonrisa:0,chew:0,bite:0,intake:-1,kind:'ears'};
 const f=dantaFace,b=(f.clock-f.blinkStart)/f.blinkLength,p=(f.clock-f.gestureStart)/f.gestureLength;
 let blink=0,move=0,kind=f.kind,bite=0,sonrisa=0;
 if(sacudida)return {blink,move:sacudida.orejas,sonrisa,chew:0,bite,intake:-1,kind:'ears'};
 const elapsed=f.clock-f.chewStart;
 const intake=elapsed>=0&&elapsed<.44?elapsed/.44:-1;
 const chewPhase=(elapsed-.44)/f.chewLength;
 let chew=0;
 if(intake>=0)bite=Math.sin(Math.PI*intake);
 else if(chewPhase>=0&&chewPhase<1){
  const envelope=Math.min(1,chewPhase/.12,(1-chewPhase)/.2);
  chew=envelope*(.70+.30*Math.sin(chewPhase*Math.PI*8));
 }else if(p>=0&&p<1){
  switch(kind){
   case 'ears':
    // Orientar, escuchar un instante y soltar.
    move=f.sign*(.8*(smoothstep(0,.26,p)-smoothstep(.38,.79,p))-.13*impulso(p,.79,.87,1));
    break;
   case 'trunk':
    move=f.sign*.92*(smoothstep(0,.43,p)-smoothstep(.52,1,p));
    break;
   case 'tail':
    move=f.sign*(.68*impulso(p,0,.22,.5)-.32*impulso(p,.5,.67,1));
    break;
   case 'oreja':
    kind='oreja'+f.ear;
    move=f.sign*(.69*impulso(p,0,.13,.41)+.5*impulso(p,.46,.56,1));
    break;
   case 'olfatear':
    // Cinco tirones irregulares sobre la trompa ya adelantada, sin retraerla entre ellos.
    kind='trompa';
    move=-.31*(smoothstep(0,.14,p)-smoothstep(.84,1,p))
         -.44*impulso(p,.14,.19,.27)-.33*impulso(p,.27,.32,.39)-.51*impulso(p,.39,.45,.55)
         -.4*impulso(p,.56,.61,.69)-.31*impulso(p,.69,.75,.84);
    break;
   case 'guino':
    // La comisura se adelanta al guiño y sigue arriba un instante al reabrir el ojo.
    sonrisa=Math.round(12*(smoothstep(0,.34,p)-smoothstep(.69,1,p)))/12;
    blink=smoothstep(.16,.3,p)-smoothstep(.51,.67,p);
    break;
  }
 }else if(b>=0&&b<1){
  if(b<.37)blink=Math.sin(b/.37*Math.PI/2);else if(b<.53)blink=1;else blink=Math.cos((b-.53)/.47*Math.PI/2);
 }
 return {blink,move,sonrisa,chew,bite,intake,kind};
}
// Deformación local del sprite en canvas. El cuerpo y el pañuelo permanecen estables.
// Cada posición de gesto, parpadeo o paso se calcula una sola vez y se guarda como recorte: solo el
// rectángulo donde los píxeles difieren de la ilustración. Fuera de ese rectángulo el fotograma completo
// equivale a la base (la ilustración tal cual en el parpadeo, o reescrita con putImageData en los demás),
// así que al componer se obtiene el mismo resultado píxel por píxel que con el fotograma entero.
// Caben todas las posiciones (144 de gestos, 12 de masticar, 12 de parpadeo y 96 de paso) y no se descarta
// ninguna; antes se guardaban 48 gestos, 14 parpadeos y 26 pasos, y al caminar se recalculaban sin parar.
const MAX_FOTOGRAMAS=256;
let faceBase=null;
function baseReescrita(){
 if(faceBase)return faceBase;
 const src=dantaSprite.canvas;
 if(!faceSource)faceSource=src.getContext('2d').getImageData(0,0,src.width,src.height);
 faceBase=document.createElement('canvas');faceBase.width=src.width;faceBase.height=src.height;
 faceBase.getContext('2d').putImageData(faceSource,0,0);
 return faceBase;
}
// Rectángulo (en coordenadas del sprite) donde dos conjuntos de píxeles RGBA de ancho w difieren.
function zonaDistinta(a,b,w,filas,y0){
 let minX=w,minY=filas,maxX=-1,maxY=-1;
 for(let y=0;y<filas;y++){
  const fila=y*w*4;
  for(let x=0;x<w;x++){
   const i=fila+x*4;
   if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}
  }
 }
 return maxX<0?null:{x:minX,y:minY+y0,w:maxX-minX+1,h:maxY-minY+1};
}
function lienzoDe(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Fotograma recortado: base, recorte y su lugar. width y height son los del sprite completo.
function fotograma(base,zona,recorte){
 return {base,parche:recorte,x:zona?zona.x:0,y:zona?zona.y:0,w:zona?zona.w:0,h:zona?zona.h:0,width:base.width,height:base.height};
}
function guardarFotograma(mapa,key,f){mapa.set(key,f);if(mapa.size>MAX_FOTOGRAMAS)mapa.delete(mapa.keys().next().value);return f}
// Equivale a g.clearRect(x,y,w,h) y luego copiar esa zona del fotograma completo en el mismo sitio.
function copiarZona(g,f,x,y,w,h){
 g.clearRect(x,y,w,h);
 if(!f.base){g.drawImage(f,x,y,w,h,x,y,w,h);return}
 g.drawImage(f.base,x,y,w,h,x,y,w,h);
 if(!f.parche)return;
 const ix=Math.max(x,f.x),iy=Math.max(y,f.y),fx=Math.min(x+w,f.x+f.w),fy=Math.min(y+h,f.y+f.h);
 if(fx<=ix||fy<=iy)return;
 g.clearRect(ix,iy,fx-ix,fy-iy);
 g.drawImage(f.parche,ix-f.x,iy-f.y,fx-ix,fy-iy,ix,iy,fx-ix,fy-iy);
}
const earRegions=[
 {x0:630,y0:55,x1:925,y1:373,cx:773,cy:219,rx:141,ry:154,px:824,py:333,angle:.24},
 {x0:996,y0:44,x1:1215,y1:302,cx:1100,cy:174,rx:109,ry:128,px:1064,py:269,angle:-.19}
];
const trunkRegion={x0:1084,y0:532,x1:1365,y1:883,cx:1230,cy:710,rx:132,ry:170,px:1168,py:570,angle:.19};
const eyeAreas=[{cx:951,cy:452,rx:93,ry:88,outer:133},{cx:1150,cy:438,rx:47,ry:72,outer:106}];
function getFaceFrame(kind,amount){
 const keyAmount=Math.round(amount*12);if(!keyAmount)return dantaSprite.canvas;
 const key=kind+':'+keyAmount;if(faceFrames.has(key))return faceFrames.get(key);
 const src=dantaSprite.canvas,w=src.width,h=src.height;
 if(!faceSource)faceSource=src.getContext('2d').getImageData(0,0,w,h);
 const sx=w/1450,sy=h/1085,a=keyAmount/12;
 if(kind==='blink'){
  const out=lienzoDe(w,h),g=out.getContext('2d');
  g.drawImage(src,0,0);
  for(const e of eyeAreas){
   const cx=e.cx*sx,cy=e.cy*sy,rx=e.rx*sx,ry=e.ry*sy;
   const index=(Math.round((e.cy-e.ry-18)*sy)*w+Math.round(cx))*4;
   const color=faceSource.data;
   g.fillStyle=`rgb(${color[index]},${color[index+1]},${color[index+2]})`;
   g.beginPath();g.ellipse(cx,cy,rx+1,ry+1,0,0,Math.PI*2);g.fill();
   const openness=Math.max(.025,1-a);
   if(a<.95){
    g.save();g.beginPath();g.ellipse(cx,cy,rx,ry*openness,0,0,Math.PI*2);g.clip();
    g.translate(0,cy*(1-openness));g.scale(1,openness);g.drawImage(src,0,0);g.restore();
   }else{
    g.strokeStyle='#483c50';g.lineWidth=2.1;g.lineCap='round';
    g.beginPath();g.moveTo(cx-rx*.78,cy);g.quadraticCurveTo(cx,cy+ry*.32,cx+rx*.78,cy);g.stroke();
   }
  }
  const zona=zonaDistinta(g.getImageData(0,0,w,h).data,faceSource.data,w,h,0);
  let recorte=null;
  if(zona){recorte=lienzoDe(zona.w,zona.h);recorte.getContext('2d').drawImage(out,zona.x,zona.y,zona.w,zona.h,0,0,zona.w,zona.h)}
  return guardarFotograma(faceFrames,key,fotograma(src,zona,recorte));
 }
 const pixels=src.getContext('2d').createImageData(w,h);pixels.data.set(faceSource.data);
 let regions;
 if(kind==='blink')regions=eyeAreas.map(e=>({x0:e.cx-e.rx*1.35,y0:e.cy-e.outer,x1:e.cx+e.rx*1.35,y1:e.cy+e.outer,eye:e}));
 else if(kind==='ears')regions=earRegions;
 else if(kind==='oreja0'||kind==='oreja1'){const e=earRegions[kind==='oreja0'?0:1];regions=[{...e,angle:e.angle*1.9}]}
 else if(kind==='trunk')regions=[trunkRegion];
 // «trompa» es la misma zona con casi el doble de giro para olfatear.
 else if(kind==='trompa')regions=[{...trunkRegion,angle:trunkRegion.angle*1.9}];
 else if(kind==='chew')regions=[{x0:750,y0:520,x1:1135,y1:758,cx:940,cy:638,rx:180,ry:116,cheek:true}];
 else regions=[{x0:83,y0:474,x1:286,y1:716,cx:178,cy:607,rx:98,ry:108,px:230,py:538,angle:.32}];
 function samplePixel(x,y,index){
  const fx=Math.max(0,Math.min(w-1,x)),fy=Math.max(0,Math.min(h-1,y));
  const ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
  const ids=[(iy*w+ix)*4,(iy*w+Math.min(ix+1,w-1))*4,(Math.min(iy+1,h-1)*w+ix)*4,(Math.min(iy+1,h-1)*w+Math.min(ix+1,w-1))*4];
  const weights=[(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty];
  let alpha=0,r=0,green=0,b=0;const data=faceSource.data;
  for(let k=0;k<4;k++){const j=ids[k],v=weights[k]*data[j+3];alpha+=v;r+=v*data[j];green+=v*data[j+1];b+=v*data[j+2];}
  pixels.data[index]=alpha?r/alpha:0;pixels.data[index+1]=alpha?green/alpha:0;pixels.data[index+2]=alpha?b/alpha:0;pixels.data[index+3]=alpha;
 }
 for(const region of regions){
  for(let y=Math.max(0,Math.floor(region.y0*sy));y<Math.min(h,Math.ceil(region.y1*sy));y++)for(let x=Math.max(0,Math.floor(region.x0*sx));x<Math.min(w,Math.ceil(region.x1*sx));x++){
   const px=x/sx,py=y/sy;let ux=px,uy=py;
   if(region.eye){
    const e=region.eye,edge=Math.abs(px-e.cx)/e.rx;
    const weight=1-smoothstep(.86,1.35,edge),scale=1-a*.965*weight;
    const dy=py-e.cy,ad=Math.abs(dy);if(!weight||ad>=e.outer)continue;
    const mapped=ad<e.ry*scale?ad/scale:e.ry+(ad-e.ry*scale)*(e.outer-e.ry)/(e.outer-e.ry*scale);
    uy=e.cy+Math.sign(dy)*mapped;
   }else if(region.cheek){
    const dx=px-region.cx,dy=py-region.cy;
    const radius=Math.hypot(dx/region.rx,dy/region.ry);
    const weight=1-smoothstep(.45,1,radius);if(!weight)continue;
    ux=region.cx+dx/(1+.38*a*weight)+10*a*weight;
    uy=region.cy+dy/(1+.22*a*weight)-13*a*weight;
   }else{
    const radius=Math.hypot((px-region.cx)/region.rx,(py-region.cy)/region.ry);
    const weight=1-smoothstep(.48,1,radius);if(!weight)continue;
    const angle=-region.angle*a*weight,dx=px-region.px,dy=py-region.py;
    ux=region.px+dx*Math.cos(angle)-dy*Math.sin(angle);uy=region.py+dx*Math.sin(angle)+dy*Math.cos(angle);
   }
   samplePixel(ux*sx,uy*sy,(y*w+x)*4);
  }
 }
 return guardarFotograma(faceFrames,key,recortarPixeles(pixels,faceSource.data,w,h,0));
}
// Recorta la zona de pixels (filas desde y0 del sprite) que difiere de la ilustración original.
// putImageData con rectángulo sucio escribe esos píxeles igual que si se escribiera la imagen entera.
function recortarPixeles(pixels,original,w,filas,y0){
 const base=baseReescrita(),zona=zonaDistinta(pixels.data,original,w,filas,y0);
 let recorte=null;
 if(zona){recorte=lienzoDe(zona.w,zona.h);recorte.getContext('2d').putImageData(pixels,-zona.x,-(zona.y-y0),zona.x,zona.y-y0,zona.w,zona.h)}
 return fotograma(base,zona,recorte);
}
// Paso suave basado en distancia real: los pies no patinan contra los bordes.
const dantaGait={phase:0,weight:0};
const gaitFrames=new Map();
const legAreas=[
 {x0:430,x1:626,y0:775,y1:1025,cx:525,rx:104,root:775,foot:1005,offset:Math.PI,gain:.72},
 {x0:878,x1:1110,y0:738,y1:1015,cx:994,rx:109,root:738,foot:995,offset:0,gain:.72},
 {x0:220,x1:460,y0:660,y1:1052,cx:340,rx:114,root:660,foot:1030,offset:0,gain:1},
 {x0:630,x1:918,y0:744,y1:1080,cx:775,rx:135,root:744,foot:1052,offset:Math.PI,gain:1}
];
function updateDantaGait(dt,dx,dy){
 const distance=Math.hypot(dx,dy),speed=dt>0?distance/dt:0;
 const enabled=gestureMode!=='off'&&player.alive&&healthState.stun<=0;
 const target=enabled?clamp(speed/80,0,1):0;
 dantaGait.weight=lerp(dantaGait.weight,target,1-Math.exp(-dt*14));
 if(!enabled)dantaGait.weight=0;
 if(target>.015)dantaGait.phase=(dantaGait.phase+distance*.085)%(Math.PI*2);
 if(dantaGait.weight<.015)dantaGait.weight=0;
}
function getGaitFrame(){
 const strength=Math.round(dantaGait.weight*4),phaseIndex=Math.round(dantaGait.phase/(Math.PI*2)*24)%24;
 if(!strength)return null;
 return gaitFrameFor(phaseIndex,strength);
}
function gaitFrameFor(phaseIndex,strength){
 const key=phaseIndex+':'+strength;
 if(gaitFrames.has(key))return gaitFrames.get(key);
 const src=dantaSprite.canvas,w=src.width,h=src.height;
 if(!faceSource)faceSource=src.getContext('2d').getImageData(0,0,w,h);
 const top=Math.floor(650*h/1085),pixels=src.getContext('2d').createImageData(w,h-top),data=faceSource.data;
 pixels.data.set(data.subarray(top*w*4));
 const sx=w/1450,sy=h/1085,a=strength/4,phase=phaseIndex/24*Math.PI*2;
 function sample(x,y,index){
  const fx=clamp(x,0,w-1),fy=clamp(y,0,h-1),ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
  const ids=[(iy*w+ix)*4,(iy*w+Math.min(w-1,ix+1))*4,(Math.min(h-1,iy+1)*w+ix)*4,(Math.min(h-1,iy+1)*w+Math.min(w-1,ix+1))*4];
  const weights=[(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty];let alpha=0,r=0,green=0,b=0;
  for(let k=0;k<4;k++){const j=ids[k],v=weights[k]*data[j+3];alpha+=v;r+=v*data[j];green+=v*data[j+1];b+=v*data[j+2];}
  pixels.data[index]=alpha?r/alpha:0;pixels.data[index+1]=alpha?green/alpha:0;pixels.data[index+2]=alpha?b/alpha:0;pixels.data[index+3]=alpha;
 }
 for(const leg of legAreas){
  const swing=Math.sin(phase+leg.offset)*24*a*leg.gain;
  const lift=Math.max(0,Math.cos(phase+leg.offset))*19*a*leg.gain;
  for(let y=Math.max(top,Math.floor(leg.y0*sy));y<Math.min(h,Math.ceil(leg.y1*sy));y++){
   for(let x=Math.max(0,Math.floor(leg.x0*sx));x<Math.min(w,Math.ceil(leg.x1*sx));x++){
    const px=x/sx,py=y/sy;
    const side=1-smoothstep(.68,1.05,Math.abs(px-leg.cx)/leg.rx);
    const attachment=smoothstep(leg.root+15,leg.foot-40,py);
    const fade=1-smoothstep(leg.foot+5,leg.y1,py),weight=side*attachment*fade;
    if(weight<=0)continue;
    sample((px-swing*weight)*sx,(py+lift*weight)*sy,((y-top)*w+x)*4);
   }
  }
 }
 // Solo se guarda el recorte de la parte baja que cambió; caben las 96 posiciones (24 fases por 4 fuerzas).
 const f=recortarPixeles(pixels,data.subarray(top*w*4),w,h-top,top);f.top=top;
 return guardarFotograma(gaitFrames,key,f);
}
function drawWalkingLegs(g){
 if(gestureMode==='off'||!player.alive)return;
 const frame=getGaitFrame();if(!frame)return;
 const source=dantaSprite.canvas;
 for(const leg of legAreas){
  const x=Math.max(0,Math.floor(leg.x0*source.width/1450)),y=Math.max(frame.top,Math.floor(leg.y0*source.height/1085));
  const w=Math.min(source.width-x,Math.ceil((leg.x1-leg.x0)*source.width/1450)+2),h=Math.min(source.height-y,Math.ceil((leg.y1-leg.y0)*source.height/1085)+2);
  copiarZona(g,frame,x,y,w,h);
 }
}
let dantaComposite=null,claveCompuesta='';
// La danta compuesta solo se rehace cuando cambia su pose; mientras tanto se reutiliza la misma imagen.
function clavePose(pose){
 const nivel=v=>Math.round(v*12);
 const cara=pose.sonrisa?'sonrisa'+nivel(pose.sonrisa):nivel(pose.move)?pose.kind+nivel(pose.move):'0';
 const paso=gestureMode==='off'||!player.alive?'-':Math.round(dantaGait.weight*4)?Math.round(dantaGait.phase/(Math.PI*2)*24)%24+':'+Math.round(dantaGait.weight*4):'0';
 return [cara,paso,pose.chew>0?nivel(pose.chew):'-',pose.bite>0?pose.bite:'-',pose.blink>0?nivel(pose.blink):'-'].join('|');
}
function spriteExpresivo(sacudida){
 const pose=expressionAmounts(sacudida),source=dantaSprite.canvas;
 if(!dantaComposite){dantaComposite=document.createElement('canvas');dantaComposite.width=source.width;dantaComposite.height=source.height;claveCompuesta='';}
 const clave=clavePose(pose);
 if(clave!==claveCompuesta){
  claveCompuesta=clave;
  componerDanta(dantaComposite.getContext('2d'),pose,source);
 }
 return dantaComposite;
}
// Coordenadas del recorte original del atlas (416 × 320). La mejilla contigua cubre
// la sonrisa en reposo antes de girar el mismo trazo hacia el ojo más cercano.
function sonrisaPicara(g,source,a){
 g.save();
 g.drawImage(source,265,185,22,9,287,185,22,9);
 g.translate(305-6*a,188-.7*a);g.rotate(.39*a);
 g.drawImage(source,287,185,22,9,-18,-3,22,9);
 g.restore();
}
function guinarOjo(g,source,blink){
 const cierre=Math.round(blink*12)/12;
 if(!cierre)return;
 // Girar el párpado del parpadeo completo solo sobre el ojo cercano.
 const frame=getFaceFrame('blink',1);
 g.save();g.beginPath();g.ellipse(270,129,22,24,0,0,Math.PI*2);g.clip();
 g.translate(270,129);g.rotate(Math.PI-.12);
 g.drawImage(frame.parche,249-frame.x,109-frame.y,47,49,-23.5,-24.5,47,49);
 g.restore();
 // Dejar ver la pupila original por la abertura, sin aplastarla al cerrar.
 if(cierre<1){
  g.save();g.beginPath();g.ellipse(270,129,23,25*(1-cierre),-.08,0,Math.PI*2);g.clip();
  g.drawImage(source,245,103,50,53,245,103,50,53);
  g.restore();
 }
}
function componerDanta(g,pose,source){
 copiarZona(g,getFaceFrame(pose.kind,pose.move),0,0,source.width,source.height);
 drawWalkingLegs(g);
 if(pose.chew>0){
  const frame=getFaceFrame('chew',pose.chew);
  const x=Math.floor(750*frame.width/1450),y=Math.floor(520*frame.height/1085);
  const w=Math.ceil(385*frame.width/1450)+2,h=Math.ceil(238*frame.height/1085)+2;
  copiarZona(g,frame,x,y,w,h);
 }
 if(pose.sonrisa){
  sonrisaPicara(g,source,pose.sonrisa);
  guinarOjo(g,source,pose.blink);
  return;
 }
 if(pose.bite>0){
  g.save();g.scale(source.width/1450,source.height/1085);
  g.beginPath();g.ellipse(1080,663,47,12+35*pose.bite,-.18,0,Math.PI*2);
  g.fillStyle='#503d50';g.fill();g.strokeStyle='#4d4055';g.lineWidth=7;g.stroke();
  g.beginPath();g.ellipse(1080,678,27,8*pose.bite,-.18,0,Math.PI*2);
  g.fillStyle='#e89aae';g.fill();g.restore();
 }
 if(pose.blink>0){
  const frame=getFaceFrame('blink',pose.blink);
  for(const e of eyeAreas){
   const x=Math.floor((e.cx-e.rx*1.35)*frame.width/1450),y=Math.floor((e.cy-e.outer)*frame.height/1085);
   const w=Math.ceil(e.rx*2.7*frame.width/1450)+2,h=Math.ceil(e.outer*2*frame.height/1085)+2;
   copiarZona(g,frame,x,y,w,h);
  }
 }
}

// Con el navegador desocupado y sin partida en curso (portada, menús o pausa), se preparan de antemano las
// posiciones que falten, una por vez. Así casi nunca hace falta calcular una mientras se juega.
// Sin requestIdleCallback (por ejemplo en Safari) se calculan la primera vez que se usan, como antes.
function precalentarDanta(){
 if(typeof requestIdleCallback!=='function'||precalentarDanta.activo)return;
 precalentarDanta.activo=true;
 const tareas=[];
 for(let s=1;s<=4;s++)for(let f=0;f<24;f++)tareas.push(()=>gaitFrameFor(f,s));
 for(const k of ['ears','trunk','tail','oreja0','oreja1','trompa'])for(let n=-12;n<=12;n++)if(n)tareas.push(()=>getFaceFrame(k,n/12));
 for(let n=1;n<=12;n++){tareas.push(()=>getFaceFrame('blink',n/12));tareas.push(()=>getFaceFrame('chew',n/12))}
 const libre=()=>!juega||panel.open;
 const turno=plazo=>{
  while(tareas.length&&libre()&&plazo.timeRemaining()>12)tareas.shift()();
  if(!tareas.length)return;
  if(libre())requestIdleCallback(turno);else setTimeout(()=>requestIdleCallback(turno),1500);
 };
 requestIdleCallback(turno);
}

const ACC_PLACE=Object.freeze({
 flower:{cx:1,cy:-50,w:15,rot:-.15,mirror:true},
 shades:{cx:21,cy:-25.5,w:30,rot:-.03,mirror:true},
 beanie:{cx:16,cy:-47,w:30,rot:0,mirror:false},
 crown:{cx:18,cy:-46,w:23,rot:0,mirror:false},
 bow:{cx:13,cy:1,w:17,rot:-.1,mirror:false},
 chonete:{cx:16,cy:-41.5,w:44,rot:-.06,mirror:false},
 mariposa:{cx:40,cy:-44,w:15,rot:-.25,mirror:false},
 // la bandera la sostiene con la boca: el extremo inferior del asta (ax,ay) queda en la comisura (24,-10)
 // asta alargada (stick) para que la tela ondee sobre la cabeza sin tapar los ojos
 bandera:{cx:24.3,cy:-10.4,w:24,rot:.62,mirror:true,ax:.075,ay:.975,lip:true,stick:24}
});
function drawAccessory(key){
 if(!key||key==='none'||!ACC_PLACE[key])return;
 const pl=ACC_PLACE[key],name='acc_'+key,sp=charSprite(name),sc=pl.w/sp.w,h=sp.h*sc;
 ctx.save();ctx.translate(pl.cx,pl.cy);ctx.rotate(pl.rot);if(pl.mirror)ctx.scale(-1,1);
 const ax=pl.ax??.5,ay=pl.ay??.5;
 if(pl.stick){
  // tramo de asta desde la boca hasta la bandera, con el mismo color y contorno que el dibujo
  ctx.lineCap='round';ctx.strokeStyle=ART.ink;ctx.lineWidth=2.9;ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,-pl.stick);ctx.stroke();
  ctx.strokeStyle='#D69D68';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,-pl.stick);ctx.stroke();
  ctx.translate(0,-pl.stick);
 }
 ctx.drawImage(sp.canvas,-pl.w*ax,-h*ay,pl.w,h);
 ctx.restore();
 if(pl.lip){
  // labio del hocico por encima del asta para que se vea agarrada con la boca
  ctx.save();ctx.translate(pl.cx,pl.cy);
  ctx.fillStyle='#F6DCC6';ctx.beginPath();ctx.ellipse(-.6,.5,2.5,1.5,-.15,0,ART_TAU);ctx.fill();
  ctx.strokeStyle=ART.ink;ctx.lineWidth=.9;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-3,-.3);ctx.quadraticCurveTo(-.6,1.4,1.8,-.2);ctx.stroke();
  ctx.restore();
 }
}
