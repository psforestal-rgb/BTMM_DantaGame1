// ===== Paisaje v9: ecosistemas en gradiente, con bordes que se mezclan =====
// El suelo se calcula a baja resolución mezclando el color de cada ecosistema según su peso y luego se
// suaviza al ampliarlo; las plantas pequeñas se siembran con la misma probabilidad, así en los bordes
// conviven las de los dos ecosistemas vecinos. Los árboles y macollas grandes van aparte (SCENERY).
const LAND_F=1.5; // píxeles del fondo por unidad de mapa (antes 1,75: ahorra un 27 % de memoria en teléfonos)
const GROUND_RGB=[[166,199,150],[209,226,188],[167,181,128],[198,208,158],[216,211,158]]; // roble, arbolada, turbera, arbustal, páramo
const hillTop=x=>311+Math.sin(x/155+5.2)*29+Math.sin(x/79+5.2)*7.25; // línea de la loma donde empieza el suelo
function createLandscapeArt(){
  const art=document.createElement('canvas'),f=LAND_F;art.width=Math.ceil(MAP_W*f);art.height=Math.ceil((IMAGE_H+LAND_APRON)*f);
  const b=art.getContext('2d');b.scale(f,f);b.translate(-MAP_X0,0);
  const noise=i=>{const v=Math.sin(i*127.19+82.7)*43758.5;return v-Math.floor(v);};
  const put=(name,x,y,h,{alpha=1,flip=false}={})=>{const sp=charSprite(name),w=sp.w*h/sp.h;b.save();b.globalAlpha=alpha;b.translate(x,y);if(flip)b.scale(-1,1);b.drawImage(sp.canvas,-w/2,-h,w,h);b.restore();};
/*@@ORIG:sky@@*/
  // Lomas lejanas: verdes hacia el robledal (oeste) y pajizas hacia el páramo (este).
  const hillPath=(y,phase,amp)=>{b.beginPath();b.moveTo(MAP_X0-40,IMAGE_H+LAND_APRON);b.lineTo(MAP_X0-40,y);for(let x=MAP_X0-40;x<=IMAGE_W+42;x+=8)b.lineTo(x,y+Math.sin(x/155+phase)*amp+Math.sin(x/79+phase)*amp*.25);b.lineTo(IMAGE_W+42,IMAGE_H+LAND_APRON);b.closePath();};
  {const g=b.createLinearGradient(MAP_X0,0,MAP_X1,0);g.addColorStop(0,'#b4cdaa');g.addColorStop(.5,'#c3d2b4');g.addColorStop(1,'#d2d0ac');hillPath(268,2.6,39);b.fillStyle=g;b.fill();}
  // Suelo por ecosistema (mezcla suave).
  {
    const G=6,gw=Math.ceil(MAP_W/G),gh=Math.ceil((IMAGE_H+LAND_APRON)/G),gc=document.createElement('canvas');gc.width=gw;gc.height=gh;
    const gg=gc.getContext('2d'),im=gg.createImageData(gw,gh),px=im.data,w5=[0,0,0,0,0];
    for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
      const x=MAP_X0+(i+.5)*G,y=(j+.5)*G,o=(j*gw+i)*4;
      biomeWeights(x,y,w5);
      let r=0,g=0,bl=0;for(let k=0;k<5;k++){r+=w5[k]*GROUND_RGB[k][0];g+=w5[k]*GROUND_RGB[k][1];bl+=w5[k]*GROUND_RGB[k][2];}
      // manchas suaves de luz y sombra y un leve aclarado hacia el fondo (lejanía)
      const sh=1+(vnoise(x/64+9,y/40+3)-.5)*.085+(vnoise(x/19,y/13)-.5)*.04+(1-Math.min(1,y/900))*.035;
      px[o]=clamp(r*sh,0,255);px[o+1]=clamp(g*sh,0,255);px[o+2]=clamp(bl*sh,0,255);px[o+3]=255;
    }
    gg.putImageData(im,0,0);
    b.save();hillPath(311,5.2,29);b.clip();b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high';b.drawImage(gc,MAP_X0,0,gw*G,gh*G);b.restore();
    // loma intermedia apenas insinuada, para conservar la sensación de profundidad
    b.save();b.globalAlpha=.16;hillPath(369,2.3,24);b.fillStyle='#f1f4dc';b.fill();b.restore();
  }
  // Senderos de tierra clara.
  for(const [col,lw] of [['#eee8cd',64],['#faf3d9',40]])for(const [i,tr] of TRAILS.entries()){b.strokeStyle=col;b.lineWidth=i?lw*.6:lw;b.lineCap='round';b.lineJoin='round';trailPath(b,tr);b.stroke();}
  // Piedras de paso de la cabaña al sendero.
  {const c=PROPS.find(p=>p.name==='cabin');
   for(let i=0;i<4;i++){const x=c.x+40+i*26,y=c.y+4-i*2;b.beginPath();b.ellipse(x,y,9,4.5,0,0,ART_TAU);b.fillStyle='#ece5cd';b.fill();b.strokeStyle='#cfc4a5';b.lineWidth=1.3;b.stroke();}}
  const zk=y=>.55+Math.min(y,BASE_H)/BASE_H*.45; // perspectiva de los detalles
  // --- Piezas pequeñas dibujadas (mismos trazos que la versión anterior) ---
  const D={
    flower(c){b.strokeStyle='#8cac78';b.lineWidth=1.5;b.beginPath();b.moveTo(0,0);b.lineTo(0,8);b.stroke();b.fillStyle=c;for(let i=0;i<5;i++){const a=i*Math.PI*2/5;b.beginPath();b.arc(Math.cos(a)*3,Math.sin(a)*3,2.7,0,ART_TAU);b.fill();}b.fillStyle='#e9cc7d';b.beginPath();b.arc(0,0,2,0,ART_TAU);b.fill();},
    tick(){b.strokeStyle='#9fbf8c66';b.lineWidth=1.7;b.beginPath();b.moveTo(-3,0);b.lineTo(0,4);b.lineTo(3,-2);b.stroke();},
    litter(i){for(let j=0;j<4;j++){b.fillStyle=['#c9a36a','#b98a5c','#d7b77c','#a9b46e'][(i+j)%4];b.beginPath();b.ellipse((noise(i*5+j)-.5)*18,(noise(i*9+j)-.5)*8,2.6,1.4,noise(i+j)*3,0,ART_TAU);b.fill();}},
    cushion(i){ // cojines de musgo Sphagnum: ocres, dorados, verdes y algún rojizo
      b.fillStyle=['#c49a78','#d3b56e','#a3c07f','#b98f86','#c9bc78','#98b878'][i%6];
      for(let j=0;j<5;j++){b.beginPath();b.ellipse((noise(i*7+j)-.5)*20,(noise(i*11+j)-.5)*9,5+noise(i*3+j)*5,3.5+noise(i*5+j)*2.5,0,0,ART_TAU);b.fill();}
      b.fillStyle='rgba(255,255,255,.35)';b.beginPath();b.arc(-2,-2,1.6,0,ART_TAU);b.fill();},
    sedge(){b.strokeStyle='#6f8f55';b.lineWidth=1.6;b.beginPath();for(let j=-3;j<=3;j++){b.moveTo(j*1.5,0);b.quadraticCurveTo(j*3,-9,j*5.5,-14+Math.abs(j)*2);}b.stroke();
      b.fillStyle='#8a6b4c';for(const j of [-2,2]){b.beginPath();b.ellipse(j*5,-13+Math.abs(j),1.4,3,j*.2,0,ART_TAU);b.fill();}},
    puya(){b.fillStyle='#6a87752b';b.beginPath();b.ellipse(0,1,14,4,0,0,ART_TAU);b.fill();
      for(let j=0;j<9;j++){const a=-Math.PI/2+(j-4)*.3,L=16-Math.abs(j-4)*1.3;b.beginPath();b.moveTo(-2,0);b.quadraticCurveTo(Math.cos(a)*L*.5-2,Math.sin(a)*L*.5,Math.cos(a)*L,Math.sin(a)*L);b.quadraticCurveTo(Math.cos(a)*L*.5+2,Math.sin(a)*L*.5,2,0);b.closePath();
        b.fillStyle=j%2?'#a7bba0':'#93ab8f';b.fill();b.strokeStyle='#5d7660';b.lineWidth=.9;b.stroke();}},
    blooms(){for(let j=0;j<3;j++){b.fillStyle=j===1?'#fff6d8':'#fbfaf3';b.beginPath();b.arc((j-1)*5,-(j%2)*3,1.8,0,ART_TAU);b.fill();}},
    tussock(){ // macolla de pajonal: abanico de hojas finas
      b.fillStyle='#6a87752b';b.beginPath();b.ellipse(0,1,12,3.4,0,0,ART_TAU);b.fill();
      for(let j=0;j<9;j++){const a=-Math.PI/2+(j-4)*.2,L=19-Math.abs(j-4)*1.9;b.beginPath();b.moveTo(-1.5,0);b.quadraticCurveTo(Math.cos(a)*L*.6-2,Math.sin(a)*L*.6,Math.cos(a)*L,Math.sin(a)*L);b.quadraticCurveTo(Math.cos(a)*L*.6+2,Math.sin(a)*L*.6,1.5,0);b.closePath();
        b.fillStyle=j%3===0?'#a9ab55':j%3===1?'#c4c26c':'#b6b960';b.fill();b.strokeStyle='#6f7340';b.lineWidth=.8;b.stroke();}},
    redshrub(){ // arbusto de altura con brotes rojizos
      b.fillStyle='#6a87752b';b.beginPath();b.ellipse(0,1,17,4.5,0,0,ART_TAU);b.fill();
      b.beginPath();b.moveTo(-16,0);b.bezierCurveTo(-20,-12,-8,-20,0,-16);b.bezierCurveTo(8,-22,20,-12,16,0);b.closePath();b.fillStyle='#93a777';b.fill();b.strokeStyle='#5f7350';b.lineWidth=1.2;b.stroke();
      for(const [x,y] of [[-9,-12],[-2,-16],[6,-15],[11,-8],[-12,-5]]){b.fillStyle='#c97a66';b.beginPath();b.arc(x,y,1.9,0,ART_TAU);b.fill();}},
    hyper(){for(let j=0;j<4;j++){const x=(j-1.5)*6,y=-(j%2)*4;b.strokeStyle='#7f8f55';b.lineWidth=1.1;b.beginPath();b.moveTo(x,4);b.lineTo(x,y);b.stroke();b.fillStyle='#f0cd5a';b.beginPath();b.arc(x,y,2.2,0,ART_TAU);b.fill();}}
  };
  const at=(x,y,k,fn,arg)=>{b.save();b.translate(x,y);b.scale(k,k);b.lineJoin='round';b.lineCap='round';fn(arg);b.restore();};
  // Charcas de la turbera (antes de las plantas, que las rodean).
  for(const p of POOLS){
    b.save();b.translate(p.x,p.y);
    b.beginPath();b.ellipse(0,0,p.rx+7,p.ry+5,0,0,ART_TAU);b.fillStyle='#8e9f74';b.fill();
    b.beginPath();b.ellipse(0,0,p.rx,p.ry,0,0,ART_TAU);const gr=b.createLinearGradient(0,-p.ry,0,p.ry);gr.addColorStop(0,'#5f8aa3');gr.addColorStop(1,'#8fb6c9');b.fillStyle=gr;b.fill();
    b.strokeStyle='#4f6c7d';b.lineWidth=1.6;b.stroke();
    b.strokeStyle='rgba(255,255,255,.8)';b.lineWidth=2.2;b.lineCap='round';b.beginPath();b.ellipse(-p.rx*.25,-p.ry*.25,p.rx*.38,p.ry*.3,0,Math.PI*1.05,Math.PI*1.7);b.stroke();
    b.restore();
  }
  // Plantas pequeñas, sembradas según el peso de cada ecosistema en cada punto.
  {
    const rng=seeded(7719),w5=[0,0,0,0,0];
    for(let gy=300;gy<IMAGE_H+LAND_APRON-6;gy+=28)for(let gx=MAP_X0+8;gx<MAP_X1;gx+=33){
      const x=gx+(rng()-.5)*30,y=gy+(rng()-.5)*24,pickR=rng(),roll=rng(),flip=rng()<.5,i=Math.floor(rng()*1e4);
      if(y<hillTop(x)+10||!roadFree(x,y,7)||trailDist(x,y)<(y>IMAGE_H?40:27)||propCovers(x,y,8)||poolAt(x,y,9))continue;
      biomeWeights(x,y,w5);
      let acc=0,bi=4;for(let k=0;k<5;k++){acc+=w5[k];if(pickR<acc){bi=k;break;}}
      const k=zk(y);
      if(bi===0){ // robledal: helechos, hojarasca, piedras con musgo
        if(roll<.2)put('scn_fern'+(1+i%2),x,y+3,(15+noise(i)*9)*k,{flip});
        else if(roll<.5)at(x,y,k,D.litter,i);
        else if(roll<.6)put('scn_grass'+(1+i%3),x,y+3,10*k,{flip});
        else if(roll<.63)put('scn_rock3',x,y+3,11*k,{flip});
        else if(roll<.7)at(x,y,k*.85,D.flower,'#fff6d8');
      }else if(bi===1){ // áreas arboladas: pasto, flores del claro
        if(roll<.2)at(x,y,k*.9,D.flower,['#f1c4ce','#fff6d8','#d9cbea'][i%3]);
        else if(roll<.38)put('scn_grass'+(1+i%3),x,y+3,10*k,{flip});
        else if(roll<.62)at(x,y,1,D.tick);
        else if(roll<.65)put('scn_fern2',x,y+3,13*k,{flip});
      }else if(bi===2){ // turbera: cojines de musgo, juncos, puyas y florecillas
        if(roll<.5)at(x,y,k,D.cushion,i);
        else if(roll<.66)at(x,y,k,D.sedge);
        else if(roll<.7)at(x,y,k,D.puya);
        else if(roll<.82)at(x,y,k,D.blooms);
      }else if(bi===3){ // arbustal: arbustos bajos, hipérico, pasto
        if(roll<.14)at(x,y,k*.8,D.redshrub);
        else if(roll<.26)at(x,y,k,D.hyper);
        else if(roll<.44)put('scn_grass'+(1+i%3),x,y+3,11*k,{flip});
        else if(roll<.52)at(x,y,k*.75,D.tussock);
        else if(roll<.56)put('scn_rock3',x,y+3,10*k,{flip});
      }else{ // páramo: pajonal, hipérico, puyas, piedras
        if(roll<.3)at(x,y,k*(.75+noise(i)*.4),D.tussock);
        else if(roll<.42)at(x,y,k,D.hyper);
        else if(roll<.46)at(x,y,k,D.puya);
        else if(roll<.56)put('scn_grass3',x,y+3,9*k,{flip});
        else if(roll<.6)put('scn_rock3',x,y+3,11*k,{flip});
      }
    }
  }
  // Sombra en el suelo de cada árbol, macolla y piedra con profundidad.
  for(const s of SCENERY){b.fillStyle=s.oak?'rgba(84,112,92,.2)':'rgba(84,112,92,.15)';b.beginPath();b.ellipse(s.x,s.y+2,s.w*(s.oak?.34:.42),Math.max(3,s.w*(s.oak?.075:.11)),0,0,ART_TAU);b.fill();}
  // Línea lejana: robles pequeños hacia el oeste; hacia el páramo, donde ya no crecen árboles, solo arbustos y piedras.
  {
    const rng=seeded(911),w5=[0,0,0,0,0];
    for(let i=-16;i<62;i++){
      const x=-32+i*41+(rng()-.5)*18,y=hillTop(x)+6+rng()*13,r=rng(),r2=rng();
      if(Math.abs(x-588)<56||propCovers(x,y,14)||!roadFree(x,y,4))continue;
      biomeWeights(x,y+60,w5);
      if(r<w5[0]*.95+w5[1]*.7+w5[3]*.3){const h=(w5[3]>.4?34:44)+r2*22;if(spriteClearOfRoad(x,y,h,h))put(r2<.5?'scn_oak1':'scn_oak2',x,y,h,{flip:r<.3});}
      else if(r2<.5)put('scn_shrub'+(1+Math.abs(i)%2),x,y,12+r2*8);
      else if(r2<.75)put('scn_rock'+(1+Math.abs(i)%3),x,y,9+r2*6);
    }
    // bruma de lejanía sobre la línea de árboles
    const hz=b.createLinearGradient(0,236,0,372);hz.addColorStop(0,'rgba(226,238,230,0)');hz.addColorStop(.6,'rgba(226,238,230,.3)');hz.addColorStop(1,'rgba(226,238,230,0)');b.fillStyle=hz;b.fillRect(MAP_X0,236,MAP_W,136);
  }
/*@@ORIG:road@@*/
  return art;
}
function drawProp(p){
 if(!propSprites)buildPropSprites();
 const sp=propSprites[p.name];
 // Si la danta (o el cazador) pasa por detrás, el edificio se vuelve translúcido para no perderla de vista.
 const behind=a=>a&&a.y<p.y-2&&a.y>p.rect.y0-30&&a.x>p.rect.x0-45&&a.x<p.rect.x1+45;
 const target=behind(player)||behind(encounter.hunter)?.45:1;
 p.alpha=p.alpha===undefined?target:p.alpha+(target-p.alpha)*(reducedMotion?1:.18);
 ctx.save();ctx.globalAlpha=p.alpha;
 ctx.drawImage(sp.canvas,p.x-sp.ax*p.s,p.y-sp.ay*p.s,sp.W*p.s,sp.H*p.s);
 ctx.restore();
 if(!p.smoke)return;
 // humo de la chimenea: tres bocanadas que suben, se agrandan y se desvanecen
 const sx=p.x+p.smoke.x*p.s,sy=p.y+p.smoke.y*p.s,t0=reducedMotion?0:playTime*.32;
 ctx.save();ctx.lineWidth=1;ctx.strokeStyle='rgba(57,45,63,.18)';
 for(let i=0;i<3;i++){
  const t=reducedMotion?(i+.5)/3:(t0+i/3)%1;
  const x=sx+Math.sin(t*5+i*2)*5*p.s+t*10*p.s,y=sy-t*58*p.s,r=(4+t*8)*p.s;
  ctx.globalAlpha=.75*(1-t)*clamp(t*6,0,1);ctx.fillStyle='#f7f4ee';
  ctx.beginPath();ctx.arc(x,y,r,0,ART_TAU);ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
// Mirador del páramo: tarima de madera con baranda y rótulo. Es la meta del último capítulo.
function drawMirador(g){
 g.fillStyle='#6a87752b';g.beginPath();g.ellipse(0,4,74,10,0,0,ART_TAU);g.fill();
 // tarima
 propBox(g,-62,-14,124,16,4,'#c99a6e');
 g.strokeStyle='#ad8058';g.lineWidth=1.2;g.beginPath();for(let x=-44;x<=44;x+=22){g.moveTo(x,-13);g.lineTo(x,1);}g.stroke();
 // baranda
 for(const x of [-58,-20,20,58])propBox(g,x-3,-46,6,34,2,'#b9875f',1.8);
 propBox(g,-64,-50,128,7,3,'#cfa074',1.9);propBox(g,-60,-34,120,5,2,'#cfa074',1.6);
 // rótulo sobre dos postes
 propBox(g,-34,-92,5,46,2,'#a9805c',1.6);propBox(g,29,-92,5,46,2,'#a9805c',1.6);
 propBox(g,-46,-104,92,26,7,'#f6efdc',2);
 g.fillStyle='#4d6b52';g.font=`600 14px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('Mirador',0,-90.5);
 // catalejo
 propBox(g,40,-64,4,16,1.5,'#8f8c9e',1.4);
 g.save();g.translate(42,-66);g.rotate(-.35);propBox(g,-11,-4,22,8,3.5,'#a9a6b6',1.6);g.restore();
}
PROP_DRAW.mirador=drawMirador;

// Las rayas no cambian al mover la cámara. Conservamos el trazado vectorial
// en coordenadas del mundo, con la misma escala y los mismos guiones que antes.
function traceLane(path,extra){
 let started=false;
 for(let d=0;d<=totalDistance;d+=5){
  const c=laneCenters(d);
  if(extra&&c.blend<.03)continue;
  const p=roadOffset(d,extra?c.extra:c.divider);
  if(started)path.lineTo(p.x,p.y);
  else{path.moveTo(p.x,p.y);started=true;}
 }
}
const laneLines=[
 {extra:false,color:'#fff0bd',width:2.6,dash:[13,10],alpha:.95},
 {extra:true,color:'#fffbec',width:2.1,dash:[9,11],alpha:.92}
];
if(typeof Path2D==='function')for(const line of laneLines){
 line.path=new Path2D();traceLane(line.path,line.extra);
}
function drawLaneLines(){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const line of laneLines){
  ctx.lineWidth=line.width;ctx.strokeStyle=line.color;ctx.globalAlpha=line.alpha;ctx.setLineDash(line.dash);
  if(line.path)ctx.stroke(line.path);
  else{ctx.beginPath();traceLane(ctx,line.extra);ctx.stroke();}
 }
 ctx.restore();
}

// ----- Mapa pequeño y mapa completo: el mismo paisaje con los árboles, a escala -----
const MAP_VIEW=Object.freeze({x0:MAP_X0,x1:MAP_X1,y0:236,y1:IMAGE_H+26});
let mapArt=null;
function buildMapArt(){
 if(!landscapeArt)landscapeArt=createLandscapeArt();
 const W=1120,k=W/(MAP_VIEW.x1-MAP_VIEW.x0),H=Math.round((MAP_VIEW.y1-MAP_VIEW.y0)*k),c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d'),lk=landscapeArt.width/MAP_W;
 g.drawImage(landscapeArt,0,MAP_VIEW.y0*lk,landscapeArt.width,(MAP_VIEW.y1-MAP_VIEW.y0)*lk,0,0,W,H);
 const real=ctx,savedAlpha=SCENERY.map(s=>s.alpha);ctx=g;
 try{
  g.save();g.scale(k,k);g.translate(-MAP_VIEW.x0,-MAP_VIEW.y0);
  drawRoadMarkings();
  const items=[...SCENERY.map(s=>({y:s.y,s})),...PROPS.map(p=>({y:p.y,p}))].sort((a,b)=>a.y-b.y);
  for(const it of items){
   if(it.s){const s=it.s,sp=charSprite(s.name);g.save();g.translate(s.x,s.y+s.h*.035);if(s.flip)g.scale(-1,1);g.drawImage(sp.canvas,-s.w/2,-s.h,s.w,s.h);g.restore();}
   else{if(!propSprites)buildPropSprites();const p=it.p,sp=propSprites[p.name];g.drawImage(sp.canvas,p.x-sp.ax*p.s,p.y-sp.ay*p.s,sp.W*p.s,sp.H*p.s);}
  }
  g.restore();
 }finally{ctx=real;SCENERY.forEach((s,i)=>{s.alpha=savedAlpha[i];});}
 mapArt={canvas:c,k,W,H};
 return mapArt;
}
