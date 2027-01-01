/* Lienzo adaptable. Al girar la pantalla, cada punto conserva su sitio en la ruta. */
const $=id=>document.getElementById(id),canvas=$('mundo'),ctx=canvas.getContext('2d',{alpha:false});
const bitmap=new Image(),sprites=new Map();
const ART={ink:'#322e3f'},ART_TAU=TAU,healthState={stun:0};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
function smoothstep(a,b,x){let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
let W=0,H=0,S=1,dpr=1,ancho=false,rect={},listo=false,tiempo=0,dantaSprite,gestureMode='auto';
// Mientras se componen las capas estáticas, las hojas de fotogramas usan su pose de reposo.
let componiendo=false;
const player={alive:true,vx:0,vy:0};
const dantaMotionEnabled=()=>!datos.reducir;
const fondo=document.createElement('canvas'),borde=document.createElement('canvas');
function charSprite(id){
 if(sprites.has(id))return sprites.get(id);
 let [x,y,w,h]=atlas[id],c=document.createElement('canvas');c.width=w;c.height=h;
 c.getContext('2d').drawImage(bitmap,x,y,w,h,0,0,w,h);let item={canvas:c,w,h};sprites.set(id,item);return item
}
// Claves nuevas del arte que todavía no tienen dibujo propio: mientras no llega el WebP se usa este dibujo del atlas.
const sustitutos={robleVeterano:'oak1',robleAdulto:'oak2',robleJoven:'oak1',visitanteCamara:'tour_cam',visitanteComida:'visitor',visitanteSaluda:'tour_wave',vecinaPoblado:'tour_wave'};
const provisionalDe=k=>atlas[k]?k:sustitutos[k]||k;
// Un recurso registrado en escenas.js reemplaza al provisional con la misma clave (salvo la danta).
// estado elige las celdas de un personaje con hoja de fotogramas por estados (ver recursos.js).
function arte(g,k,x,y,h,flip=false,rot=0,estado){
 g.save();g.translate(x,y);if(flip)g.scale(-1,1);if(rot)g.rotate(rot);
 if(recursos.dibujar(g,k,h,tiempo,datos.reducir||componiendo,estado)){}
 else if(atlas[k=provisionalDe(k)]){
  const [a,b,w,v]=atlas[k],r=w*h/v;
  g.drawImage(bitmap,a,b,w,v,-r/2,-h,r,h)
 }else{
  const img=dibujo(k),r=h/(k==='semilla'?46:k==='agua'?66:k==='musgo'?68:k==='brote'?78:k==='roseta'?71:k==='paso'?96:108);
  g.drawImage(img,-80*r,-112.6667*r,160*r,120*r)
 }
 g.restore()
}
function muestra(k){
 const c=document.createElement('canvas');c.width=320;c.height=230;
 const g=c.getContext('2d');const ratio=recursos.proporcion(k)??(atlas[k]?atlas[k][2]/atlas[k][3]:['agua','musgo','roseta'].includes(k)?1.94:1.22);
 const h=Math.min(205,294/ratio);
 arte(g,k,160,115+h*.5,h);return c
}
// Mundo y cámara. Un capítulo con mundo.ancho mayor que 1 es más ancho que la pantalla y la cámara sigue a la danta.
// Las abscisas van de 0 a 100 sobre todo el mundo, salvo en el de Vida libre, que va de 0 a 260 (mundo.escala, ver
// corredor.js). En el parque y en Vida libre una unidad mide 30 S de ancho y 14 S de alto en cualquier pantalla.
const cam={x:0,y:0};
// En Grandes 8+, un capítulo de una sola pantalla mide tres pantallas de ancho: los mismos lugares de 0 a 100, más
// separados, para caminar y explorar más. Peques conserva una pantalla. El capítulo 2 y Vida libre tienen su propio mundo.
const MUNDO_GRANDES=Object.freeze({ancho:3,alto:1});
const mundoActual=()=>juega?terreno().mundo||(datos.peques?null:MUNDO_GRANDES):null;
function anchoMundo(){return mundoActual()?.ancho||1}
function altoMundo(){return mundoActual()?.alto||1}
function escalaX(){return mundoActual()?.escala||100}
const mundoGrande=()=>anchoMundo()>1||altoMundo()>1;
// El parque y Vida libre tienen medida fija en S (mundo.sx y mundo.sy por unidad), igual en vertical, en horizontal y en tableta:
// los caminos, el claro y las distancias guardan su proporción con las personas al girar el teléfono.
function mundoW(){const m=mundoActual();return m?.sx?m.sx*S*escalaX():rect.w*anchoMundo()}
function mundoH(){const m=mundoActual();return m?.sy?m.sy*S*100:rect.h*altoMundo()}
// Píxeles por unidad del terreno en cada eje.
function uX(){return mundoW()/escalaX()}
function uY(){return mundoH()/100}
function camMax(){return mundoW()-rect.w}
function camMaxY(){return mundoH()-rect.h}
function X(u){return rect.x+uX()*u-cam.x}
function Y(v){return rect.y+mundoH()*v/100-cam.y}
function reajustar(){
 W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;
 dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3600000/(W*H)));
 ancho=W/H>=1.2;S=ancho?Math.min(H/477,W/740):Math.min(W/421,H/730);
 let w=Math.min(.954*W,H*1.76);
 rect={x:(W-w)/2,w,y:H*(ancho?.374:.33),h:H*(ancho?.461:.516)};
 // Mantener libres los objetos del borde inferior aunque cambie la orientación.
 if(juega&&ancho&&idEscena()==='poblado'){
  // En horizontal se deja la franja de la palanca libre en ambos lados.
  const margen=Math.min(W*.205,Math.max(104,Math.min(160,H*.308)));
  rect={x:margen,w:W-2*margen,y:H*.343,h:H*.575}
 }else if(juega&&ancho&&rasgo('carretera')){
  // En horizontal se aprovecha la franja entre el cuaderno y la palanca para
  // que el refugio no quede reducido a una línea por debajo del tráfico.
  const margen=Math.min(W*.21,Math.max(112,Math.min(160,H*.32)));
  rect={x:margen,w:W-2*margen,y:H*.314,h:H*.607}
 }else if(juega&&datos.mando!=='tocar'){
  const limite=$('palanca').getBoundingClientRect?.().top;
  if(limite>rect.y)rect.h=Math.min(rect.h,Math.max(H*.32,limite-rect.y-4))
 }
 for(let c of [canvas,fondo,borde]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(juega){centrarCamara();reubicarVisitantes()}
 if(listo){escenario();pintar()}
}
function degradado(g,y1,y2,...colores){
 let a=g.createLinearGradient(0,y1,0,y2);colores.forEach((c,i)=>a.addColorStop(i/(colores.length-1),c));return a
}
function cerros(g,y,amp,color,fase,arb){
 let ruido=semillaAzar(127+fase),silueta=[];
 g.beginPath();g.moveTo(0,H);
 for(let x=0;x<=W+8;x+=3){
  let v=y+(Math.cos(x/W*7+fase)*.54+Math.sin(x/W*14+fase)*.18+Math.sin(x/W*4-fase)*.4)*amp;
  g.lineTo(x,v);silueta.push([x,v])
 }
 g.lineTo(W,H);g.fillStyle=color;g.fill();
 if(arb)for(let i=0;i<silueta.length;i+=2){
  let [x,v]=silueta[i];oval(g,x,v,4+ruido()*7,3+ruido()*7,color)
 }
}
// tinta: color de sombra de la vegetación de la escena (paleta C en el parque); sin ella, el tono de siempre.
function sombra(g,x,y,w,alfa=1,tinta){
 g.save();g.globalAlpha*=alfa;oval(g,x,y,w,w*.23,tinta?tinta+'44':'#29594344');oval(g,x,y-1,w*.69,w*.15,tinta?tinta+'32':'#244d3c32');g.restore()
}
function arbol(g,k,x,y,h,flip=false,tinta){
 sombra(g,x,y,h*.43,1,tinta);arte(g,k,x,y,h,flip)
}
function camino(g,inicio,idx){
 const cx=inicio?(ancho?.7:.51):.5;
 const anch=inicio?.38:.19,alfa=inicio?.64:.67;
 const a=H*(inicio?.51:.27),b=H;
 function p(t,signo){
   return [W*cx+Math.sin(t*6+idx*1.23)*W*(inicio?.08:.135)+signo*(.035+t*anch)*Math.min(H*.91,W)*.62,lerp(a,b,t)]
 }
 g.save();g.globalAlpha=alfa;g.beginPath();
 for(let i=0;i<=50;i++)g.lineTo(...p(i/50,-1));
 for(let i=50;i>=0;i--)g.lineTo(...p(i/50,1));
 g.closePath();g.fillStyle=degradado(g,a,b,'#f5e3a6','#efd59d','#dca56f');g.fill();g.clip();
 let rng=semillaAzar(98);
 for(let i=0;i<165;i++){
  const [x,y]=p(rng(),rng()*2-1);oval(g,x,y,1.5+rng()*4,1.5,rng()<.7?'#a16a412d':'#ffefc583')
 }
 g.restore()
}
function orilla(g,x,y,h,espejo){
 g.save();g.translate(x,y);g.scale(espejo?-h:h,h);
 for(let i=0;i<8;i++){
  const a=i*.23-.31;g.rotate(-a);
  const ink=i%2?'#135449':'#226856';
  trazo(g,'M0 0 Q-.27 -.46 -.04 -.94 Q.26 -.6 0 0Z',ink,'#194f46',.016);
  linea(g,0,-.1,-.036,-.84,'#49875b',.012);
  for(let k=0;k<5;k++){const yy=-.26-k*.1;linea(g,-.017,yy,.065,yy-.1,'#49875b',.008)}
  g.rotate(a)
 }
 g.restore()
}
function charca(g,x,y,rx,ry){
 g.save();g.translate(x,y);g.scale(rx/100,ry/50);
 const d=contornoCharca;
 trazo(g,d,'#58b4bb','#688457',8);trazo(g,d,degradado(g,-45,45,'#378694','#70cbd0','#a7e2d1'),'#ffe195',3);
 for(let i=0;i<14;i++){const a=Math.sin(i*4.7)*60,b=Math.cos(1+i*1.7)*32;linea(g,a-6,b,a+4+i%4,b,'#e4ffea97',1.8)}
 g.restore()
}
/* Respaldo de la laguna oscura de la turbera, mientras lagunaTurbera no está o no cargó: agua honda y quieta con una
   orilla de musgo alrededor. Es parte del humedal y la danta no se baña aquí. Usa el contorno de la charca, en oscuro. */
const contornoCharca='M-98 -5 C-93 -42 -54 -31 -23 -44 C18 -67 55 -26 76 -25 C110 -19 114 24 64 31 Q48 53 3 46 C-47 42 -100 46 -98 -5Z';
function laguna(g,x,y,rx,ry,colores){
 const rng=semillaAzar(411),hondo=colores?.agua||'#26494f';
 g.save();g.translate(x,y);g.scale(rx/100,ry/50);
 trazo(g,contornoCharca,'#6f8a48','#4d6b3c',22);
 trazo(g,contornoCharca,degradado(g,-45,45,hondo,'#355f62','#4f7470'),'#3b5b45',4);
 for(let i=0;i<6;i++){const a=Math.sin(i*2.9)*55,b=Math.cos(1+i*1.3)*22;linea(g,a-8,b,a+6,b,'#c8dcd055',1.6)}
 g.restore();
 // Cojines de musgo alrededor de la orilla, sin tapar el agua.
 for(let i=0;i<9;i++){
  const t=i/9*TAU+rng()*.3,px=x+Math.cos(t)*rx*1.06,py=y+Math.sin(t)*ry*.92+ry*.12;
  if(!fueraDeZona(px,py,40*S))arte(g,'musgo',px,py,(20+rng()*12)*S,rng()<.5)
 }
}
// Rasgos de juego de cada capítulo, definidos en senderos.js. Evitan depender del número de capítulo.
function rasgo(n,r=estado.ruta){return !!rutas[r]?.rasgos?.includes(n)}
// Escena de una ruta: la suya o la que comparte (el capítulo 2 y Vida libre usan la escena del parque).
const escenaDe=r=>r?(r.escena||r.id):null;
const idEscena=()=>juega?escenaDe(rutas[estado.ruta]):'portada';
const capasOrden=new Map();
// Orden estable por z: dos capas con el mismo z se pintan en el orden en que aparecen.
function capasOrdenadas(id){
 if(!capasOrden.has(id))capasOrden.set(id,(escenas[id]?.capas||[]).map((c,n)=>[c,n]).sort((a,b)=>a[0].z-b[0].z||a[1]-b[1]).map(a=>a[0]));
 return capasOrden.get(id)
}
// Lienzo que acepta cualquier operación sin dibujar. Permite consumir la misma secuencia de azar de una capa
// provisional ya reemplazada, para que las demás capas provisionales no cambien de lugar.
// Zona de la tesela que se compone (coordenadas de su grupo). Fuera de una tesela vale null y no se omite nada.
let zonaTesela=null;
// true si un dibujo con centro (x, y) y radio r cae fuera de la tesela: se salta el dibujo, no el azar.
function fueraDeZona(x,y,r){const z=zonaTesela;return !!z&&(x+r<z[0]||x-r>z[2]||y<z[1]-r*.2||y-r*1.6>z[3])}
const lienzoNulo=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:lienzoNulo,apply:()=>lienzoNulo,set:()=>true});
/* Composición de La turbera, tomada del parche arte-turbera.patch del PR 4 (commit 3808144). Una laguna oscura, una
   charca de baño y un barro libre para las huellas, en los lienzos estáticos. Las tres zonas cambian de encuadre al
   girar la pantalla. Solo la charca de (79, 84) moja (nivelCharca). Con el WebP de una zona se usa el archivo, apoyado
   por su ancla en el centro de la zona; sin él, el respaldo provisional. */
// Las zonas de la turbera guardan la proporción de su dibujo: una sola escala, la media geométrica de las dos que pedía
// el encuadre y nunca menos del 90 % de su alto (la danta necesita ese fondo para bañarse), así el área casi no cambia y
// el agua, el barro y la laguna no se estiran al girar. El centro no se mueve
// (la danta llega al agua en el mismo punto), la zona nunca pasa de la fracción del ancho indicada y el agua no sale de lado.
function proporcionZona(k,z,maxW=rect.w*.62){
 const e=recursos.entrada?.(k);
 if(!(e?.ancho>0&&e?.alto>0))return z;
 const sy=z.h/e.alto;let s=Math.min(Math.max(Math.sqrt(z.w/e.ancho*sy),sy*.9),maxW/e.ancho);
 // Si el dibujo marca su agua, el agua entera queda dentro del terreno de juego (la orilla sí puede salir).
 if(Array.isArray(e.agua)){const [cx,,rx]=e.agua,o=(e.ancla||[.5,.5])[0]*e.ancho;s=Math.min(s,(z.cx-X(0))/Math.max(1,o-cx+rx),(X(100)-z.cx)/Math.max(1,cx+rx-o))}
 return {...z,w:e.ancho*s,h:e.alto*s}
}
function espacioCharca(x,y){
 return proporcionZona('charcaTurbera',{cx:x,cy:y-9*S,w:rect.w*.44,h:Math.max(.255*rect.h,Math.min(110*S,.2*rect.w),ancho?90*S:0)})
}
// El barro del centro izquierdo, bajo el helecho. El objeto barro de la ruta (33, 66) cae dentro en los dos sentidos.
function espacioBarro(){
 return proporcionZona('barroTurbera',{cx:X(ancho?30:36),cy:Y(ancho?70:63),w:S*(ancho?178:157),h:S*(ancho?62:73)})
}
function dibujarZonaTurbera(g,k,x,y,w,h){
 const img=recursos.imagen(k);
 if(!img)return false;
 const [ax,ay]=recursos.entrada(k).ancla||[.5,.5];
 g.drawImage(img,x-ax*w,y-ay*h,w,h);return true
}
// Plantas de la orilla: el WebP de la turbera o, si no está o no cargó, su dibujo provisional.
const respaldoTurbera={cojin:'musgo',puya:'roseta',chusquea:'bambu',helecho:'fern2',arbusto:'arbusto'};
function mataTurbera(g,nombre,x,y,h,flip=false){
 const k=nombre+'Turbera',img=recursos.imagen(k),r=img?recursos.proporcion(k):1.2;
 sombra(g,x,y,h*r*.39,.73,'#143e32');arte(g,img?k:respaldoTurbera[nombre],x,y,h,flip)
}
function orillasTurbera(g,e){
 // Composición estática. La semilla mantiene el mismo orden si alguna pieza todavía no llegó.
 if(!(S>0))return;
 const rng=semillaAzar(99),planta=mataTurbera;
 // Las briznas quedan bajo el agua y el barro. Nunca se imprimen sobre el espacio de las huellas.
 const hierba=semillaAzar(177);
 g.save();
 for(let j=0;j<Math.min(230,Math.floor(W*H/(S*S*1900)));j++){
  const x=hierba()*W,y=H*(.35+hierba()*.65);
  g.globalAlpha=.16+hierba()*.18;
  for(let i=-1;i<=1;i++){
   const alto=(1+hierba()*4)*S;
   g.beginPath();g.moveTo(x-S*1.6,y);g.quadraticCurveTo(x+i*3*S,y-alto,x+i*5*S,y-alto);
   g.lineTo(x+S*1.8,y);g.fillStyle=hierba()<.6?'#325f34':'#f3d776';g.fill()
  }
 }
 g.restore();
 for(let x=-20*S;x<W+30*S;x+=S*(12+11*rng())){
  const y=H*(.316+rng()*.012);
  planta(g,rng()<.4?'arbusto':'chusquea',x,y,S*(13+16*rng()),rng()<.5);
  if(rng()<.52)planta(g,'cojin',x+8*S,y+5*S,S*(8+6*rng()),rng()<.5)
 }
 const l=proporcionZona('lagunaTurbera',{cx:X(17),cy:Y(10),w:rect.w*(ancho?.43:.64),h:ancho?Math.max(79*S,rect.h*.47):Math.min(rect.h*.25,92*S)},rect.w*.7);
 if(!dibujarZonaTurbera(g,'lagunaTurbera',l.cx,l.cy,l.w,l.h))laguna(g,l.cx,l.cy,l.w*.42,l.h*.42,e?.colores);
 const b=espacioBarro();
 if(!dibujarZonaTurbera(g,'barroTurbera',b.cx,b.cy,b.w,b.h))oval(g,b.cx,b.cy,b.w*.44,b.h*.4,'#936249');
 const a=espacioCharca(X(79),Y(84));
 if(!dibujarZonaTurbera(g,'charcaTurbera',a.cx,a.cy,a.w,a.h))charca(g,a.cx,a.cy,a.w*.36,a.h*.34);
 const p=(k,x,y,h,f=false)=>planta(g,k,X(x),Y(y),S*h,f);
 for(let lado of [-1,1]){
  const borde=lado<0?X(0):X(100);
  for(let i=0;i<Math.max(1,Math.floor(rect.x/(50*S)));i++){
   for(let t=20;t<=100;t+=12){
    const x=borde+lado*(S*(i*50+30+rng()*36));
    planta(g,['arbusto','helecho','chusquea'][Math.floor(rng()*3)],x,Y(t),S*(48+38*rng()),rng()<.5)
   }
  }
 }
 p('chusquea',-2,31,65);p('helecho',3,35,36,true);p('cojin',1,41,31);
 p('arbusto',97,15,59);p('chusquea',103,24,76,true);p('helecho',94,26,46);
 p('cojin',97,33,35);p('helecho',-2,65,60,true);p('arbusto',4,88,53,true);
 p('chusquea',101,63,63);p('arbusto',101,72,37,true);
 if(!ancho){
  p('cojin',4,96,34);p('helecho',-3,94,68);p('chusquea',3,59,48,true);p('arbusto',-5,52,42);
  p('arbusto',99,55,49,true);p('helecho',91,62,40);p('cojin',100,101,41);p('chusquea',109,107,82,true)
 }else{
  p('helecho',18,93,21);p('helecho',86,54,34,true);p('chusquea',94,112,60);
  p('chusquea',2,125,76,true);p('arbusto',9,129,46,true);p('helecho',14,124,34,true);p('cojin',17,135,24);
  p('helecho',98,116,54);p('arbusto',97,137,56);p('helecho',88,134,40,true);p('cojin',84,139,26)
 }
}
function frenteTurbera(g){
 if(!(S>0))return;
 const planta=mataTurbera;
 // Sin ninguna planta de la turbera cargada se usa el primer plano provisional de siempre.
 if(!Object.values(plantasTurbera).some(([k])=>recursos.imagen(k))){frente(g);return}
 g.fillStyle=degradado(g,H*.83,H,'#143e3200','#143e3277');g.fillRect(0,H*.83,W,H*.18);
 const rng=semillaAzar(719);
 for(let x=-25*S;x<W+80*S;){
  const a=.4+1.7*Math.abs(.5-x/W);
  const h=S*a*(64+56*rng()),y=H+12*S;
  planta(g,rng()>.6?'chusquea':'arbusto',x,y,h,rng()>.5);
  planta(g,rng()>.5?'cojin':'helecho',x-S*15,y+S*4,h*.7,rng()>.5);
  x+=Math.max(20*S,h*.87)
 }
 planta(g,'chusquea',W*.87,H+S*12,99*S,true);planta(g,'cojin',W*.79,H+S*5,46*S);
 planta(g,'helecho',W*.04,H+10*S,121*S);planta(g,'helecho',W*.96,H+21*S,127*S,true);
}
// Capas dibujadas por código. Reproducen la escena publicada hasta que llegue el arte definitivo.
// El páramo. El asfalto y las dos bahías quedan por encima de rect.y incluso en horizontal.
// La vía, el rótulo, las personas y el vehículo se componen una vez en el fondo.
function viaParamo(){
 const u=Math.min(S,H/562),a=8.5*u,base=rect.y-48*u;
 const y=x=>base+u*(3.7*Math.cos(2*TAU*x/W-.34)+1.9*Math.sin(TAU*x/W));
 const bahias=[.306,.814].map(f=>{
  const x=W*f,medio=Math.min(.157*W,80*u);
  return {x,medio,orilla:y(x)+a,fondo:y(x)+a+30*u}
 });
 const b=bahias[0];
 const familia=[['tour_bino',b.x-14*u,b.fondo-5*u,42*u],['tour_cam',b.x+12*u,b.fondo-6*u,33*u]];
 return {u,a,y,bahias,familia}
}
function bahiasParamo(g){
 const {u,a,y,bahias,familia}=viaParamo();
 g.save();
 const curva=(color,ancho,dy=0,rayas=[])=>{
  g.strokeStyle=color;g.lineWidth=ancho;g.setLineDash(rayas);g.beginPath();
  for(let j=-1;j<=81;j++){const x=j*W/80;g.lineTo(x,y(x)+dy)}
  g.stroke()
 };
 for(const b of bahias){
  const {x,medio:m,fondo:v}=b;
  g.beginPath();g.moveTo(x-m-u*8,y(x-m));g.lineTo(x-m+7*u,v-5*u);
  g.quadraticCurveTo(x-m+11*u,v,x-m+20*u,v);
  g.lineTo(x+m-20*u,v);g.quadraticCurveTo(x+m-11*u,v,x+m-7*u,v-5*u);
  g.lineTo(x+m+8*u,y(x+m));g.closePath();
  g.fillStyle=degradado(g,v-36*u,v,'#a49980','#d5c099');g.strokeStyle='#938060';g.lineWidth=u*2;g.fill();g.stroke()
 }
 curva('#bfa881',2*a+6*u);curva('#767576',2*a+2*u);curva('#88888b',2*a-2*u);
 curva('#fff8d1',1.05*u,-a+1.4*u);curva('#fff8d1',1.05*u,a-1.4*u);
 curva('#ffdc83',1.4*u,0,[13*u,11*u]);g.setLineDash([]);
 for(let i=0;i<16;i++){
  const x=(i+.46)*W/16;
  if(bahias.some(b=>Math.abs(x-b.x)<b.medio+8*u))continue;
  const v=y(x)+a+4*u;
  linea(g,x,v,x,v-8*u,'#f8edda',3.2*u);linea(g,x,v-5*u,x,v-7*u,'#514038',3.2*u)
 }
 for(const b of bahias){
  const x=b.x+b.medio*.65,v=b.fondo-u;
  sombra(g,x,v,6*u,.8);
  if(recursos.imagen('accesoRestringido'))arte(g,'accesoRestringido',x,v,29*u);
  else{
   linea(g,x,v,x,v-21*u,'#614f3f',3*u);oval(g,x,v-21*u,8*u,8*u,'#fff4dc','#b6452b',2*u);
   linea(g,x-5*u,v-26*u,x+5*u,v-16*u,'#b6452b',2*u)
  }
 }
 const este=bahias[1];sombra(g,este.x-8*u,este.fondo-4*u,33*u,.95);arte(g,'veh_suv',este.x-8*u,este.fondo-4*u,22*u);
 for(const [k,x,v,h] of familia){
  sombra(g,x,v,h*.29,.95);arte(g,k,x,v,h)
 }
 g.restore()
}
function mataParamo(g,k,x,y,h,espejo){
 const img=k+'Paramo',alternativa={arbusto:'shrub1',pajonal:'grass2',roca:'rock1',chusquea:'bambu',puya:'puya',hojas:'hojas'}[k];
 arte(g,recursos.imagen(img)?img:alternativa,x,y,h,espejo)
}
function pajonalParamo(g){
 const rng=semillaAzar(480),u=Math.min(S,H/562);
 // Una hilera baja entre las bahías y la zona jugable. Las matas de los costados enmarcan los tres hallazgos.
 const via=viaParamo(),{bahias}=via;
 for(let x=-10*u;x<W+24*u&&u>0;x+=(10+17*rng())*u){
  const cerca=bahias.some(b=>Math.abs(x-b.x)<b.medio*.98);
  const h=(cerca?6+7*rng():17+19*rng())*u;
  if(!cerca)mataParamo(g,rng()<.57?'pajonal':'arbusto',x,via.y(x)+via.a+(13+10*rng())*u,h*.5,rng()<.5);
  mataParamo(g,rng()<.53?'pajonal':'arbusto',x,rect.y+7*u*rng(),h,rng()<.5)
 }
 for(let i=0;i<68;i++){
  const lado=i%2?1:-1;
  const yy=Y(17+90*rng()),x=(lado<0?X(0):X(100))+lado*S*(23*rng()-8);
  const h=S*(14+45*rng());
  mataParamo(g,i%7===0?'roca':i%3?'pajonal':'arbusto',x,yy,h,rng()<.5)
 }
 const muestra=(k,x,y,h,espejo=false)=>mataParamo(g,k,X(x),Y(y),S*h,espejo);
 for(let j=0;j<175;j++){
  const x=rng()*W,y=rect.y+rng()*(H-rect.y);
  const h=S*(19+rng()*48);
  if(Math.abs(x-W*.5)>rect.w*.49||y-h>Y(102))mataParamo(g,j%3?'pajonal':'arbusto',x,y,h,rng()<.5)
 }
 for(const a of [['roca',55,9,17],['pajonal',58,10,25],['pajonal',64,17,25,1],['arbusto',97,23,38],
  ['roca',95,28,23],['pajonal',4,43,38],['roca',3,47,24],['pajonal',95,66,35,1],['roca',94,69,28],
  ['arbusto',2,87,32],['pajonal',3,92,31],['pajonal',25,98,15,1],['pajonal',94,99,41]])muestra(...a);
 for(let j=0;j<5;j++){
  const x=X([10,61,95,7,90][j]),y=Y([97,67,28,49,93][j]);
  for(let i=0;i<8;i++)mataParamo(g,i===2?'roca':'pajonal',x+(rng()-.5)*S*50,y+(rng()-.5)*S*14,S*(7+14*rng()),rng()<.5)
 }
 for(let i=0;i<36;i++){
  const x=rng()*W,y=Y(3+rng()*98),h=S*(3+rng()*7);
  mataParamo(g,'pajonal',x,y,h,rng()<.5)
 }
}
function frenteParamo(g){
 const rng=semillaAzar(849),u=S;
 g.fillStyle=degradado(g,.832*H,H,'#17393200','#143e327d');g.fillRect(0,H*.832,W,.17*H);
 for(let j=0;j<2;j++)for(let x=-25*u;x<W+65*u&&u>0;){
  const h=(36+54*rng()+75*Math.abs(2*x/W-1))*u*(j?.72:1);
  const z=H+h*(j?.41:.28),k=j?(rng()<.6?'pajonal':'roca'):(rng()<.5?'arbusto':'chusquea');
  mataParamo(g,k,x,z,h,rng()<.5);x+=h*(.45+.29*rng())
 }
}
// El atajo peatonal entre los cultivos se pierde en el bosque. Se compone una vez junto con el suelo.
function huertosPoblado(g){
 const tinta='#143e32',tierra=recursos.imagen('senderoTierra');
 g.save();
 const v=Math.min(rect.w,rect.h*1.58),r=semillaAzar(72);
 // Fundir la última fila de árboles con el jardín.
 const bosque=H*.309;
 g.fillStyle=degradado(g,bosque-H*.048,bosque+H*.062,'#133f3100','#36592888','#ab9f4c00');
 g.fillRect(0,bosque-H*.048,W,H*.11);
 for(let j=0;j<104;j++){
  const x=(j+r())*W/104,y=bosque+H*(r()*.012+.004);
  arte(g,j%3?'grass1':'shrub1',x,y,H*(.009+r()*.019),j%2===0)
 }
 const senda=(t,s)=>[X(44-10*Math.sin(6*t)+12*t)+s*v*(.012+.147*t+.003*Math.sin(t*157)),lerp(H*.31,H+3,t)];
 g.beginPath();
 for(let i=0;i<=80;i++)g.lineTo(...senda(i/80,-1));
 for(let i=80;i>=0;i--)g.lineTo(...senda(i/80,1));
 g.closePath();g.clip();
 g.fillStyle=degradado(g,H*.3,H,'#e9cd91','#f5db9f','#cd975a');g.fillRect(0,H*.3,W,H);
 if(tierra){
  g.globalAlpha=.42;g.scale(.5,.5);g.fillStyle=g.createPattern(tierra,'repeat');g.fillRect(0,H*.6,2*W,2*H)
 }
 g.restore();
 for(const s of [-1,1])for(let i=0;i<100;i++){
  const t=r(),[x,y]=senda(t,s),x1=x+s*S*(r()-.34)*(3+16*t);
  oval(g,x1,y,S*(.6+r()*2.2),S*.85,i%3?'#e8ce91a8':'#78854776')
 }
 for(const lado of [0,1]){
  const ladoX=lado?W:0;
  for(let j=0;j<(ancho?7:2);j++){
   const x=ladoX+(lado?-1:1)*(j*24-13)*S,y=H*(.34+(.035*r()));
   arbol(g,'robleAdulto',x,y,S*(51+42*r()),lado===1,tinta)
  }
 }
 // Las verduras y la cerca nunca son objetivos. La dalia y el arbusto se colocan con los objetos.
 const h=Math.min(S*50,rect.w*.108);
 for(const [u,v] of [[46,14],[48,21]]){
  if(recursos.imagen('huertaPoblado'))arte(g,'huertaPoblado',X(u),Y(v),h);
  else for(const dx of [-19,0,19])arte(g,'roseta',X(u)+S*dx,Y(v),S*19)
 }
 if(recursos.imagen('cercaPoblado')){
  for(const [u,v,alto] of [[11,62,40],[94,37,33]])arte(g,'cercaPoblado',X(u),Y(v),S*alto)
 }else{
  for(const u of [3,11,19])linea(g,X(u),Y(62),X(u),Y(62)-30*S,'#845a41',5*S);
  for(const y of [8,22])linea(g,X(3),Y(62)-S*y,X(19),Y(62)-S*y,'#ae764b',4*S)
 }
 for(let i=0;i<64;i++){
  const x=r()*W,y=H*(.34+.66*r());
  if(x>W*.08&&x<W*.92&&r()<.83)continue;
  if(Math.abs(x-senda((y/H-.31)/.69,0)[0])<v*.17)continue;
  arte(g,i%3?'grass1':'grass2',x,y,S*(7+11*r()),i%2===0)
 }
}
function frentePoblado(g){
 const r=semillaAzar(64);
 for(const derecha of [false,true]){
  for(let i=0;i<9;i++){
   const u=i/8,x=(derecha?1-u*.265:u*.265)*W,y=H*(1.015-.116*(1-u)**2);
   const alto=(1.13-.83*u)*S*(38+25*r());
   arte(g,i%3?'fern1':'fern2',x,y,alto,derecha);
   if(i%3===0)arte(g,'shrub1',x,y+S*19,alto*.84,derecha)
  }
 }
}
const capasProvisionales={
 huertosPoblado,frentePoblado,
 solPoblado(g,e){g.save();g.translate(-W*.132,-H*.024);capasProvisionales.astro(g,e);g.restore()},
 bahiasParamo,pajonalParamo,frenteParamo,
 solParamo(g,e){
  g.save();g.translate(-.45*W,-.059*H);g.globalAlpha=.925;capasProvisionales.astro(g,e);g.restore()
 },
 cumbreParamo(g,e){
  const x=W*.592,y=H*.207,h=Math.min(H*.156,110*S);
  arte(g,'torreTelecomunicaciones',x,y,h);
  mataParamo(g,'pajonal',x-h*.123,y+.01*H,h*.17,true);
  mataParamo(g,'arbusto',x+h*.12,y+.01*H,h*.14,false)
 },
 solTurbera(g,e){
  g.save();g.translate(-W*.12,-H*.027);g.globalAlpha=.7;capasProvisionales.astro(g,e);g.restore()
 },
 pisoTurbera(g,e,c){
  const y=c.franja[0]*H;
  g.fillStyle=degradado(g,y,H,...c.degradado);g.fillRect(0,y,W,H-y)
 },
 orillasTurbera,frenteTurbera,
 cielo(g,e){g.fillStyle=degradado(g,0,H*e.horizonte,e.tema[0],e.tema[1]);g.fillRect(0,0,W,H)},
 astro(g,e){
  const home=e.home,sx=W*(home?(ancho?.77:.75):.74),sy=H*(home?.265:.19);
  const r=Math.min(W,H)*.075;
  // Con la paleta C el halo toma el ámbar de los acentos de luz.
  const acento=e.colores?.acento;
  let halo=g.createRadialGradient(sx,sy,r*.4,sx,sy,r*3.1);halo.addColorStop(0,acento?'#fbe2aada':'#fff7b5da');halo.addColorStop(1,acento?acento+'00':'#fff4b200');
  g.fillStyle=halo;g.fillRect(0,0,W,H*e.horizonte*1.4);oval(g,sx,sy,r,r,'#fff6bd')
 },
 nubes(g,e){for(let j=0;j<5;j++)arte(g,'cloud'+(1+j%3),W*(j/4+.057),H*(.09+e.horizonte*e.rng()*.48),S*(18+e.rng()*27))},
 lejania(g,e){g.save();g.globalAlpha=.66;arte(g,'mountains',W*.5,e.y+H*.061,Math.max(.18*W,H*(e.home?.234:.151)));g.restore()},
 cerros(g,e){
  const y=e.y;
  // Con la paleta C: laderas lejanas en bosque con bruma y la ladera media en el verde azulado del bosque.
  cerros(g,y-H*.035,H*.068,e.colores?.lejos||(e.home?'#70a5a0':'#7cad9d'),2,false);
  cerros(g,y+H*.024,H*.046,e.colores?.bosque||e.tema[4],3,true);
  cerros(g,y+H*.036,H*.035,degradado(g,y,H,...e.tema.slice(2,5)),8,false)
 },
 arboleda(g,e,c){
  for(let j=0;j<Math.min(61,Math.ceil(W/(37*S)));j++){
   let x=e.rng()*W,h=(24+e.rng()*29)*S;
   if(c.especie==='bambu'){if(!fueraDeZona(x,e.inicio,h))arte(g,'bambu',x,e.inicio,h*.63);continue}
   const y=e.inicio+e.rng()*H*.028;if(fueraDeZona(x,y,h))continue;
   g.save();g.globalAlpha=.66;arte(g,j%2?'oak1':'oak2',x,y,h,!!(j%2));g.restore()
  }
 },
 bruma(g,e){
  const b=e.colores?.bruma,v=b?degradado(g,e.y-H*.025,e.y+H*.08,b+'00',b+'8c',b+'00'):degradado(g,e.y-H*.025,e.y+H*.08,'#faf3b100','#fff4c667','#f3edbe00');
  g.fillStyle=v;g.fillRect(0,e.y-H*.03,W,H*.13)
 },
 camino(g,e,c){camino(g,e.home,c.fase??e.i)},
 pradera(g,e){
  // En Vida libre la pradera cubre solo el parque, con el mismo ancho y el mismo azar que en el capítulo 2.
  const Wp=enCerro()?W-mundoW()+uX()*100:W;
  const pc=Math.min(430,Math.floor(Wp*H/(S*S*900))),rng=e.rng,inicio=e.inicio;
  for(let j=0;j<pc;j++){
   // Se consume el mismo azar aunque la mata quede fuera de la tesela que se compone.
   const x=rng()*Wp,t=rng(),yy=lerp(inicio+3,H,t),big=S*(.45+t*.83),largo=(2+rng()*12)*big,dibuja=!fueraDeZona(x,yy,30*big);
   if(dibuja)oval(g,x,yy,largo,1.7*big,j%3===0?(e.colores?'#dde4a659':'#fff5bc59'):(e.colores?e.colores.sombra+'25':'#39714c25'));
   if(j%7===0){const h=(5+rng()*8)*big;if(dibuja)arte(g,'grass'+(1+j%2),x,yy,h)}
   if(j%13===0){
    for(let l=0;l<3;l++){const q=x+rng()*15*big,u=yy-rng()*8*big;if(dibuja){oval(g,q,u,big*2.5,big*2.3,['#ffde8a','#fff4e0','#f4bac3'][j%3]);oval(g,q,u,big,big,e.colores?.acento||'#f7ae48')}}
   }
  }
 },
 portadaBosque(g,e){
  const rng=e.rng;
  for(let j=0;j<9;j++){
   let x=rng()*W,yy=H*(.55+rng()*.06);if(Math.abs(x/W-(ancho?.69:.53))<.155)continue;
   arbol(g,j%2?'oak1':'oak2',x,yy,(65+60*rng())*S)
  }
  const h=ancho?H*.47:Math.min(W*.78,H*.39);
  arbol(g,'oak1',ancho?W*.003:-W*.075,H*.593,h);
  arbol(g,'oak2',ancho?W*.99:W*1.11,H*.635,h*1.07,true);
  if(ancho)arbol(g,'oak2',W*.44,H*.622,h*.56);
  for(const side of [0,1]){
   for(let k=0;k<5;k++){const xx=W*(side+(side?-.04:.04)*k);arte(g,k%2?'shrub1':'fern2',xx,H*(.65+rng()*.095),(.06+rng()*.074)*H,!!side)}
  }
 },
 portadaFlora(g){floraPortada(g)},
 charca(g,e,c){charca(g,X(c.x),Y(c.y),c.rx*rect.w,c.ry*rect.h);for(let k=0;k<4;k++)arte(g,'musgo',X(1+10*k),Y(23+6*e.rng()),(32+e.rng()*14)*S)},

 solVia(g,e){g.save();g.translate(-W*.085,-H*.061);capasProvisionales.astro(g,e);g.restore()},
 frenteVia(g){bordeVia(g)},
 carretera(g){carretera(g)},
 marco(g,e,c){
  const rng=e.rng;
  for(let j=0;j<13;j++){
   const x=rng()<.5?X(-4+rng()*4):X(escalaX()+rng()*4),v=rng();
   if(c.omitir&&v>c.omitir[0]&&v<c.omitir[1])continue;
   if(c.especie==='robles'){const h=(64+73*rng())*S;if(!fueraDeZona(x,Y(v*98),h))arbol(g,j%2?'oak1':'oak2',x,Y(v*98),h,false,e.colores?.sombra)}
   else{const h=(37+rng()*28)*S;if(!fueraDeZona(x,Y(v*100),h))arte(g,c.especie==='bambu'?'bambu':j%2?'fern2':'shrub1',x,Y(v*100),h)}
  }
 },
 marcoAncho(g){if(ancho&&W>rect.w+40*S)for(let j=0;j<2;j++)arbol(g,'oak2',j?W:0,Y(77),H*.55)},
 niebla(g,e,c,t){
  g.save();g.globalAlpha=c.opacidadFinal!=null&&estado.paso===3?c.opacidadFinal:c.opacidad??.3;
  for(let i=0;i<4;i++){
   let h=H*.083;
   let x=(W+12*h)*((i*.26+.0045*t+.16)%1)-6*h;
   arte(g,'fog'+(1+i%2),x,H*(.29+i*.108),h)
  }
  g.restore()
 },
 motas(g){
  if(datos.reducir)return;
  for(let i=0;i<15;i++){
   const u=(i*.153+tiempo*(.003+i%5*.0007))%1;
   const y=H*(.34+(i%7)*.086)+Math.sin(i+tiempo*.7)*12*S;
   oval(g,W*u,y,1.35*S,1.35*S,i%3?'#fff5b38f':'#ffffe5b5')
  }
 },
 primerPlano(g){frente(g)},
 // Relleno del suelo para mundos más altos que la pantalla: cubre lo que deja ver la cámara al bajar.
 suelo(g,e){
  const y=inicioSuelo(e);g.fillStyle=degradado(g,y,H,e.tema[3],e.tema[4],e.tema[5]);g.fillRect(0,y,W,H-y);
  // Textura en coordenadas del terreno. Conserva el degradado y recibe la penumbra.
  const pasto=g!==lienzoNulo&&patron(g,'pastoParque');
  if(pasto){
   g.save();g.globalAlpha*=.60;g.fillStyle=pasto;g.fillRect(0,y,W,H-y);g.restore()
  }
  if(g!==lienzoNulo&&idEscena()==='parque')pintarSotobosque(g,y);
  // Penumbra bajo el robledal: crece sin saltos de un ambiente al otro y queda debajo de los senderos.
  const p=e.colores?.penumbra;
  if(p){
   const a=X(p.desde),b=X(p.hasta),v=g.createLinearGradient(a,0,b,0),s=e.colores.sombra;
   v.addColorStop(0,s+'00');v.addColorStop(1,s+Math.round(p.alfa*255).toString(16).padStart(2,'0'));
   g.fillStyle=v;g.fillRect(0,y,W,H-y)
  }
  // Vida libre: el suelo de la turbera, el páramo, la carretera y el poblado entra con un fundido (corredor.js).
  sueloCerro(g,y)
 }
};
// La franja queda fija al terreno. Una repetición por ancho de la zona de juego
// mantiene las mismas plantas en cada abscisa al girar la pantalla y al abrir el mapa.
function pintarSotobosque(g,y){
 const img=recursos.imagen('sotobosqueParque');
 if(!img)return;
 const r=recursos.entrada('sotobosqueParque'),k=rect.w/r.ancho;
 const alto=r.alto*k,arriba=y-alto*r.ancla[1];
 if(zonaTesela&&(zonaTesela[3]<=arriba||zonaTesela[1]>=arriba+alto))return;
 const franja=g.createPattern?.(img,'repeat-x');
 if(!franja)return;
 g.save();g.translate(rect.x,arriba);g.scale(k,k);
 g.fillStyle=franja;g.fillRect(-rect.x/k,0,W/k,r.alto);g.restore()
}
// Una capa con arte cargado usa el arte; si no, su versión provisional. Ver docs/contrato-arte.md, sección 3.
function arteDeCapa(c){
 if(c.src)return recursos.imagen(c.src)?true:false;
 return !!c.claves?.some(k=>recursos.imagen(k))
}
function pintarCapa(g,c,e,t){
 // Vida libre: la arboleda del horizonte cambia de banda con el ambiente (corredor.js).
 if(c.id==='arboleda'&&!e.cerro&&enCerro()&&mundoGrande())return arboledaCerro(g,c,e,t,()=>pintarCapa(g,c,{...e,cerro:true,rng:e.rng},t));
 const provisional=capasProvisionales[c.provisional];
 if(arteDeCapa(c)){
  if(provisional&&!c.dinamica)provisional(lienzoNulo,e,c,t);
  colocarCapa(g,c,e,t);return
 }
 provisional?.(g,e,c,t)
}
function colocarCapa(g,c,e,t){
 const quieto=datos.reducir;
 g.save();
 let alfa=c.opacidad??1;
 if(c.opacidadFinal!=null&&juega&&estado.paso===3)alfa=c.opacidadFinal;
 if(c.pulso&&!quieto)alfa*=1-c.pulso*(.5+.5*Math.sin(t*2*Math.PI/(c.periodo||6)));
 const dibujar=(k,h)=>{if(!recursos.dibujar(g,k,h,t,quieto))arte(g,k,0,0,h)};
 if(c.tipo==='textura'){
  const [a,b]=c.franja||[e.horizonte,1];
  if(c.degradado){g.fillStyle=degradado(g,H*a,H*b,...c.degradado);g.fillRect(0,H*a,W,H*(b-a))}
  g.globalAlpha*=alfa;
  const img=recursos.imagen(c.src),r=recursos.entrada(c.src),lado=r.ancho/2;
  g.beginPath();g.rect(0,H*a,W,H*(b-a));g.clip();
  // La textura se diseña para densidad 2: 512 píxeles ocupan 256 píxeles CSS.
  for(let y=H*a;y<H*b;y+=lado*r.alto/r.ancho)for(let x=0;x<W;x+=lado)g.drawImage(img,x,y,lado,lado*r.alto/r.ancho);
  g.restore();return
 }
 g.globalAlpha*=alfa;
 if(c.tipo==='cielo'){
  const img=recursos.imagen(c.src),r=recursos.entrada(c.src),alto=H*(c.altoCielo??1),k=Math.max(W/r.ancho,alto/r.alto),w=r.ancho*k,h=r.alto*k,[fx,fy]=c.foco||[.5,.5];
  g.drawImage(img,(W-w)*fx,(alto-h)*fy,w,h)
 }else if(c.tipo==='banda'){
  const r=recursos.entrada(c.src),img=recursos.imagen(c.src),[sx0,sy,sw0,sh]=recursos.celda(r,t,quieto);
  // Los lados vacíos o que se adelgazan se recortan: las copias se unen a la altura de una hondonada normal, sin claro.
  const [bi,bd]=r.recorteLados||[0,0],sx=sx0+bi,sw=sw0-bi-bd;
  // En un teléfono apaisado se evita que se repita varias veces la misma cumbre (escalaAncha, en la turbera y el páramo).
  const panoramica=ancho&&c.escalaAncha;
  const h=Math.max(H*(c.alto??.15),S*(c.altoMinS??0))*(panoramica||1),k=h/sh;
  const anchoBanda=c.continua?Math.max(W,sw*k):panoramica?Math.min(Math.max(sw*k,W),sw*k*1.49):sw*k;
  // La banda se apoya por su fila de horizonte, sin usar el ancla de la entrada.
  const arriba=H*e.horizonte+H*(c.dy??0)-(c.lineaHorizonte??sh)*k;
  // d es la densidad del lienzo (la de la tesela al componer el parque). El ancho de cada copia y su comienzo caen
  // en píxeles enteros: dos copias vecinas comparten el borde exacto, sin una línea entre ellas, y cada tesela
  // calcula las mismas posiciones que el grupo entero.
  const m=g.getTransform?.(),d=m&&typeof m.a==='number'&&m.a>0?m.a:1,w=Math.max(1,Math.round(anchoBanda*d))/d;
  const corrimiento=quieto?0:((c.deriva??0)*t)%w;
  let x0=Math.round((W/2-w/2+corrimiento)*d)/d;
  // extender: la última fila del archivo se estira hasta abajo, para que no quede cielo entre la banda y el suelo.
  const copia=x=>{
   g.drawImage(img,sx,sy,sw,sh,x,arriba,w,h);
   if(c.extender&&arriba+h<H)g.drawImage(img,sx,sy+sh-1,sw,1,x,arriba+h-1/d,w,H-arriba-h+1/d)
  };
  if(c.repetir===false)copia(x0);
  else{x0-=Math.ceil(x0/w)*w;for(let i=0;x0+i*w<W;i++)copia(x0+i*w)}
 }else if(c.tipo==='dispersos'){
  const rng=semillaAzar(c.semilla??1),claves=(c.claves||[]).filter(k=>recursos.imagen(k)||atlas[k]),[a,b]=c.franja||[e.horizonte,1],[lo,hi]=c.altoS||[20,40];
  const n=Math.round((c.cantidad??20)*Math.min(1.6,W*H/(S*S*740*477))),lista=[];
  for(let j=0;j<n&&claves.length;j++){
   const k=claves[Math.floor(rng()*claves.length)],x=rng()*W,y=H*(a+(b-a)*rng()),h=S*(lo+(hi-lo)*rng());
   lista.push([k,x,y,h,!!c.reflejar&&rng()<.5])
  }
  for(const [k,x,y,h,flip] of lista.sort((p,q)=>p[2]-q[2]))arte(g,k,x,y,h,flip)
 }else{
  const pos=!ancho&&c.vertical?{...c,...c.vertical}:c;
  if(c.tipo==='zona')g.translate(X(pos.x),Y(pos.y));else g.translate(W*pos.x,H*pos.y);
  const h=c.tipo==='zona'?(pos.altoS!=null?S*pos.altoS:rect.h*(pos.alto??.2)):H*(pos.alto??.2);
  if(pos.ancla){const r=recursos.entrada(c.src),[,,sw,sh]=recursos.celda(r,t,quieto),w=h*sw/sh,[ax,ay]=r.ancla||[.5,1];g.translate(w*(ax-pos.ancla[0]),h*(ay-pos.ancla[1]))}
  dibujar(c.src,h)
 }
 g.restore()
}
// Capas dinámicas entre dos valores de z, dibujadas en cada cuadro.
function capasDinamicas(desde,hasta){
 const id=idEscena(),esc=escenas[id],t=datos.reducir?0:tiempo;
 const e={home:!juega,i:juega?estado.ruta:0,tema:esc.paleta,colores:esc.colores,horizonte:esc.horizonte,y:H*esc.horizonte,inicio:H*esc.horizonte+.049*H};
 for(const c of capasOrdenadas(id))if(c.dinamica&&c.z>=desde&&c.z<hasta)pintarCapa(ctx,c,e,t)
}
function escenario(){
 const g=fondo.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 const capa=borde.getContext('2d');capa.setTransform(dpr,0,0,dpr,0,0);capa.clearRect(0,0,W,H);
 const id=idEscena(),esc=escenas[id],home=!juega;
 // En memoria: el arte de esta escena y el de la siguiente de Aventura. En Vida libre, el del tramo a la vista y el
 // de la pantalla siguiente en el sentido de la marcha (corredor.js).
 if(!home&&enCerro())prepararCerro(true);
 else{
  const sig=home?aventura[0]:aventura[aventura.indexOf(rutas[estado.ruta])+1];
  soltarCerro();recursos.preparar(id,escenaDe(sig))
 }
 const e={home,i:home?0:estado.ruta,tema:esc.paleta,colores:esc.colores,rng:semillaAzar(esc.semilla),horizonte:esc.horizonte};
 e.y=H*e.horizonte;e.inicio=e.y+.049*H;
 componiendo=true;
 try{
  reiniciarMosaico(id,{...e,semilla:esc.semilla});
  if(!mundoGrande())for(const c of capasOrdenadas(id)){if(!c.dinamica)pintarCapa(c.z>=200?capa:g,c,e,0)}
  else{
   // Lo fijo (cielo y astro) va al fondo y lo de adelante al borde; el resto se compone por teselas.
   const Wp=W,Hp=H,cx=cam.x,cy=cam.y;cam.x=cam.y=0;
   try{
    for(const c of capasOrdenadas(id)){
     if(c.dinamica||c.id==='astro'&&libre&&enCerro())continue;
     const fc=c.z>=200?0:grupoDe(c),gr=fc?mosaico.grupos[GRUPOS.indexOf(fc)-1]:null;
     W=gr?gr.ancho:Wp;H=fc===1?gr.alto:Hp;
     pintarCapa(c.z>=200?capa:fc===0?g:lienzoNulo,c,e,0)
    }
   }finally{W=Wp;H=Hp;cam.x=cx;cam.y=cy}
  }
 }finally{componiendo=false}
}
// Profundidad de cada capa: 0 queda fija, 1 se mueve con el suelo. Ver docs/contrato-arte.md, sección 13.
const PROFUNDIDAD={cielo:0,astro:0,nubes:.3,lejania:.3,cerros:.3,arboleda:.6,bruma:.6};
const GRUPOS=[0,.3,.6,1];
function grupoDe(c){
 const p=c.profundidad??PROFUNDIDAD[c.id]??1;
 return GRUPOS.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a)
}
/* Paisaje por tramos. En un mundo más grande que la pantalla, cada grupo de profundidad (0,3, 0,6 y 1) se divide
   en teselas de 256 × 256 píxeles del lienzo. Solo se componen las que se ven y, en los momentos libres, las
   vecinas; las lejanas se liberan y su lienzo se reutiliza. La memoria ya no depende del ancho del mundo.
   - Cada tesela empieza en un píxel entero del lienzo y se compone con las mismas capas, el mismo azar y la misma
     posición que el mundo entero: dos teselas vecinas coinciden en el borde, sin cortes al mover la cámara.
   - Lleva un margen de 2 píxeles que no se muestra: al escalarla, el filtrado toma esos píxeles y no el vacío.
   - La densidad sube hasta la de la pantalla (máximo 2) mientras las teselas visibles de los tres grupos quepan
     en 14 MB; con las vecinas y los dos lienzos de reserva no se pasa de 22 MB. Lo lejano usa algo menos de
     densidad que el suelo.
   - El mapa de la pausa compone el suelo completo aparte, con poca densidad, solo mientras está abierto. */
const TESELA=256,MARGEN=2,LADO=TESELA+2*MARGEN,DENSIDAD_GRUPO={.3:.65,.6:.8,1:1};
const MB=1048576,VISIBLE_MAX=14*MB,TOTAL_MAX=22*MB;
const mosaico={grupos:[],reserva:[],cuadro:0,bytes:0,compuestas:0,ms:0,id:null,base:null,pendiente:false};
const bytesTesela=LADO*LADO*4;
// Teselas que cubren la pantalla en un grupo con densidad d, en el peor caso de la cámara.
function teselasVisibles(d,alto){
 return (Math.ceil(W*d/TESELA)+1)*(Math.min(Math.ceil(Math.min(H,alto)*d/TESELA)+1,Math.ceil(alto*d/TESELA)))
}
function densidadMosaico(){
 const altos=GRUPOS.slice(1).map(f=>f===1?H+camMaxY():H);
 let d=Math.min(dpr,2);
 while(d>.3&&GRUPOS.slice(1).reduce((a,f,n)=>a+teselasVisibles(d*DENSIDAD_GRUPO[f],altos[n]),0)*bytesTesela>VISIBLE_MAX)d*=.94;
 return d
}
// mosaico.bytes cuenta las teselas y los lienzos de reserva.
function soltarTesela(t){
 if(mosaico.reserva.length<2)mosaico.reserva.push(t.lienzo);else{t.lienzo.width=t.lienzo.height=0;mosaico.bytes-=bytesTesela}
}
function reiniciarMosaico(id,base){
 for(const gr of mosaico.grupos)for(const t of gr.teselas.values())soltarTesela(t);
 mosaico.grupos=[];mosaico.id=id;mosaico.base=base;
 if(!mundoGrande()){for(const c of mosaico.reserva)c.width=c.height=0;mosaico.reserva.length=0;mosaico.bytes=0;return}
 const d=densidadMosaico();
 mosaico.grupos=GRUPOS.slice(1).map(f=>{
  const ancho=W+camMax()*f,alto=H+camMaxY()*f,dg=d*DENSIDAD_GRUPO[f],lado=TESELA/dg;
  return {f,ancho,alto,d:dg,lado,columnas:Math.ceil(ancho/lado),filas:Math.ceil((f===1?alto:H)/lado),teselas:new Map()}
 })
}
// Pinta en g las capas estáticas de un grupo con la cámara en el origen. Las demás capas se recorren sobre el lienzo
// nulo para consumir la misma secuencia de azar: cada tesela queda igual que en el mundo compuesto de una vez.
function pintarGrupo(g,f){
 const Wp=W,Hp=H,cx=cam.x,cy=cam.y,e={...mosaico.base,rng:semillaAzar(mosaico.base.semilla)};
 cam.x=cam.y=0;componiendo=true;
 try{
  for(const c of capasOrdenadas(mosaico.id)){
   if(c.dinamica)continue;
   const fc=c.z>=200?0:grupoDe(c),gr=fc?mosaico.grupos[GRUPOS.indexOf(fc)-1]:null;
   W=gr?gr.ancho:Wp;H=fc===1?gr.alto:Hp;
   pintarCapa(fc===f&&c.z<200?g:lienzoNulo,c,e,0)
  }
 }finally{W=Wp;H=Hp;cam.x=cx;cam.y=cy;componiendo=false}
}
function componerTesela(gr,i,j){
 const t0=typeof performance!=='undefined'?performance.now():0;
 let lienzo=mosaico.reserva.pop();
 if(!lienzo){lienzo=document.createElement('canvas');mosaico.bytes+=bytesTesela}
 if(lienzo.width!==LADO)lienzo.width=LADO;
 if(lienzo.height!==LADO)lienzo.height=LADO;
 const g=lienzo.getContext('2d');
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,LADO,LADO);
 // El píxel (0,0) de la tesela es el píxel i·256−2 del grupo: siempre un número entero.
 g.setTransform(gr.d,0,0,gr.d,MARGEN-i*TESELA,MARGEN-j*TESELA);
 const z=[(i*TESELA-MARGEN)/gr.d,(j*TESELA-MARGEN)/gr.d,(i*TESELA+TESELA+MARGEN)/gr.d,(j*TESELA+TESELA+MARGEN)/gr.d];
 g.beginPath();g.rect(z[0],z[1],z[2]-z[0],z[3]-z[1]);g.clip();
 zonaTesela=z;
 try{pintarGrupo(g,gr.f)}finally{zonaTesela=null}
 g.setTransform(1,0,0,1,0,0);
 const t={lienzo,uso:mosaico.cuadro};
 gr.teselas.set(i+','+j,t);mosaico.compuestas++;
 if(t0)mosaico.ms+=performance.now()-t0;
 return t
}
// Un bloque de teselas vecinas (columnas i0 a i1, filas j0 a j1) se compone de una sola pasada en un lienzo pasajero
// y se reparte en teselas: el mismo dibujo, recortado. Solo se crean las que faltan.
function componerBloque(gr,i0,i1,j0,j1){
 if(i0===i1&&j0===j1){if(!gr.teselas.has(i0+','+j0))componerTesela(gr,i0,j0);return}
 const t0=typeof performance!=='undefined'?performance.now():0;
 const ancho=(i1-i0+1)*TESELA+2*MARGEN,alto=(j1-j0+1)*TESELA+2*MARGEN,b=document.createElement('canvas');
 b.width=ancho;b.height=alto;
 const g=b.getContext('2d');
 g.setTransform(gr.d,0,0,gr.d,MARGEN-i0*TESELA,MARGEN-j0*TESELA);
 const z=[(i0*TESELA-MARGEN)/gr.d,(j0*TESELA-MARGEN)/gr.d,((i1+1)*TESELA+MARGEN)/gr.d,((j1+1)*TESELA+MARGEN)/gr.d];
 g.beginPath();g.rect(z[0],z[1],z[2]-z[0],z[3]-z[1]);g.clip();
 zonaTesela=z;
 try{pintarGrupo(g,gr.f)}finally{zonaTesela=null}
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  if(gr.teselas.has(i+','+j))continue;
  let lienzo=mosaico.reserva.pop();
  if(!lienzo){lienzo=document.createElement('canvas');mosaico.bytes+=bytesTesela}
  if(lienzo.width!==LADO)lienzo.width=LADO;
  if(lienzo.height!==LADO)lienzo.height=LADO;
  const k=lienzo.getContext('2d');k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,LADO,LADO);
  k.drawImage(b,(i-i0)*TESELA,(j-j0)*TESELA,LADO,LADO,0,0,LADO,LADO);
  gr.teselas.set(i+','+j,{lienzo,uso:mosaico.cuadro});mosaico.compuestas++
 }
 b.width=b.height=0;
 if(t0)mosaico.ms+=performance.now()-t0
}
// Columnas y filas de un grupo a la vista con la cámara actual; margen en teselas agrega las vecinas.
function rangoVisible(gr,margen=0){
 const ox=cam.x*gr.f,oy=cam.y*gr.f,a=TESELA/gr.d;
 return [Math.max(0,Math.floor(ox/a)-margen),Math.min(gr.columnas-1,Math.floor((ox+W-1e-6)/a)+margen),
  Math.max(0,Math.floor(oy/a)-margen),Math.min(gr.filas-1,Math.floor((oy+H-1e-6)/a)+margen)]
}
function liberarLejanas(){
 if(mosaico.bytes<=TOTAL_MAX)return;
 const lista=[];
 for(const gr of mosaico.grupos)for(const [k,t] of gr.teselas)if(t.uso<mosaico.cuadro)lista.push([t.uso,gr,k,t]);
 lista.sort((a,b)=>a[0]-b[0]);
 for(const [,gr,k,t] of lista){if(mosaico.bytes<=TOTAL_MAX)break;gr.teselas.delete(k);soltarTesela(t)}
}
// Libera la tesela usada hace más tiempo que ya no está a la vista ni junto a ella. Devuelve false si no hay.
function liberarFuera(){
 let peor=null;
 for(const gr of mosaico.grupos){
  const [i0,i1,j0,j1]=rangoVisible(gr,1);
  for(const [k,t] of gr.teselas){
   const [i,j]=k.split(',').map(Number);
   if((gr.oculto||i<i0||i>i1||j<j0||j>j1)&&(!peor||t.uso<peor[2].uso))peor=[gr,k,t]
  }
 }
 if(!peor)return false;
 peor[0].teselas.delete(peor[1]);soltarTesela(peor[2]);return true
}
function inicioSuelo(e){return e.inicio*1.1-e.y*.1}
function dibujarMosaico(g,visible=H){
 mosaico.cuadro++;
 g.save();g.setTransform(1,0,0,1,0,0);
 for(const gr of mosaico.grupos){
  // No copiar las franjas de fondo que quedarán debajo del terreno opaco.
  const tope=gr.f===1?Infinity:Math.ceil(visible*dpr);
  gr.oculto=tope<=0;
  if(gr.oculto)continue;
  const [i0,i1,j0,j1]=rangoVisible(gr),ox=cam.x*gr.f,oy=cam.y*gr.f,a=TESELA/gr.d;
  // Las teselas visibles que faltan se componen en el momento, juntas: nunca queda un hueco.
  let faltan=null;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!gr.teselas.has(i+','+j)){
   if(!faltan)faltan=[i,i,j,j];else{faltan[0]=Math.min(faltan[0],i);faltan[1]=Math.max(faltan[1],i);faltan[2]=Math.min(faltan[2],j);faltan[3]=Math.max(faltan[3],j)}
  }
  if(faltan)componerBloque(gr,...faltan);
  const recorte=tope>0&&tope<canvas.height;
  if(recorte){g.save();g.beginPath();g.rect(0,0,canvas.width,tope);g.clip()}
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const t=gr.teselas.get(i+','+j);t.uso=mosaico.cuadro;
   // Bordes redondeados al píxel de la pantalla: dos teselas vecinas comparten el mismo borde exacto.
   const x0=Math.round((i*a-ox)*dpr),x1=Math.round(((i+1)*a-ox)*dpr),y0=Math.round((j*a-oy)*dpr),y1=Math.round(((j+1)*a-oy)*dpr);
   if(y0>=tope)continue;
   g.drawImage(t.lienzo,MARGEN,MARGEN,TESELA,TESELA,x0,y0,x1-x0,y1-y0)
  }
  if(recorte)g.restore()
 }
 g.restore();
 liberarLejanas();
 if(!mosaico.pendiente)anticiparPronto()
}
// Compone vecinas mientras haya tiempo libre: primero las del suelo y las más cercanas a la vista.
function anticipar(limite=6){
 const t0=typeof performance!=='undefined'?performance.now():0;
 let hechas=0;
 for(const gr of [...mosaico.grupos].reverse()){
  if(gr.oculto)continue;
  const [i0,i1,j0,j1]=rangoVisible(gr,1),centro=rangoVisible(gr);
  const faltan=[];
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!gr.teselas.has(i+','+j))
   faltan.push([Math.max(centro[0]-i,i-centro[1],0)+Math.max(centro[2]-j,j-centro[3],0),i,j]);
  faltan.sort((a,b)=>a[0]-b[0]);
  // Las vecinas de una misma columna se componen juntas, la más cercana primero.
  const columnas=[...new Set(faltan.map(f=>f[1]))];
  for(const i of columnas){
   const js=faltan.filter(f=>f[1]===i).map(f=>f[2]);
   while(mosaico.bytes+js.length*bytesTesela-mosaico.reserva.length*bytesTesela>TOTAL_MAX)if(!liberarFuera())return hechas;
   componerBloque(gr,i,i,Math.min(...js),Math.max(...js));
   for(const j of js){const t=gr.teselas.get(i+','+j);if(t)t.uso=mosaico.cuadro-1}
   hechas+=js.length;
   if(t0&&performance.now()-t0>limite)return hechas
  }
 }
 return hechas
}
function anticiparPronto(){
 mosaico.pendiente=true;
 const fn=d=>{mosaico.pendiente=false;if(mosaico.grupos.length)anticipar(d?.timeRemaining?Math.max(2,d.timeRemaining()-2):6)};
 if(typeof requestIdleCallback==='function')requestIdleCallback(fn,{timeout:300});
 else if(typeof setTimeout==='function')setTimeout(fn,30);else mosaico.pendiente=false
}
// Suelo completo para el mapa de la pausa: unos 3,5 MB como máximo, con la misma composición que las teselas.
// Incluye los árboles grandes del bosque, que en el juego se dibujan en cada cuadro para pasar delante y detrás.
function sueloCompleto(){
 const gr=mosaico.grupos[GRUPOS.length-2];
 if(!gr)return null;
 const d=Math.min(1,Math.sqrt(3.5*MB/4/(gr.ancho*gr.alto))),c=document.createElement('canvas');
 c.width=Math.round(gr.ancho*d);c.height=Math.round(gr.alto*d);c.ancho=gr.ancho;c.alto=gr.alto;
 const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);
 pintarGrupo(g,1);
 const Wp=W,Hp=H,cx=cam.x,cy=cam.y;cam.x=cam.y=0;W=gr.ancho;H=gr.alto;componiendo=true;
 try{if(typeof arbolesBosque==='function')arbolesBosque(g)}finally{W=Wp;H=Hp;cam.x=cx;cam.y=cy;componiendo=false}
 return c
}
// La cámara sigue a la danta en cada eje con un margen central en el que no se mueve.
function seguirEje(eje,pos,centro,lado,max,dt,deslizar){
 if(max<=0){cam[eje]=0;return}
 const objetivo=clamp(pos-centro,0,max),en=pos-cam[eje];
 if(dt===undefined){cam[eje]=objetivo;return}
 // Con Reducir el movimiento la cámara salta por tramos en lugar de deslizarse.
 if(datos.reducir&&!deslizar){if(en<centro-lado*.35||en>centro+lado*.35)cam[eje]=objetivo;return}
 const margen=lado*.12;
 if(Math.abs(en-centro)>margen){
  const meta=clamp(pos-centro-Math.sign(en-centro)*margen,0,max);
  cam[eje]+=(meta-cam[eje])*(1-Math.exp(-dt*6))
 }
}
// deslizar calcula el encuadre de la cámara que se desliza aunque esté activo Reducir el movimiento (con un dt largo, de un salto).
// En una parada del paseo con mira [u, v, alto en S], la danta baja en la pantalla lo justo para que esa pieza quepa
// entera desde el 16 % del alto, mientras llega y mientras espera. Cerca de la Casa de Guardaparques pasa lo mismo con
// su techo, que queda bajo la cabecera con la tarea.
function centrarCamara(dt,deslizar){
 const e=viaje?.guiado&&viaje.etapas[viaje.parada>0?viaje.i-1:viaje.i],c=terreno().claro;let cy=rect.y+rect.h*.55;
 let m=e?.mira;if(!m&&c?.techo&&mundoGrande()&&Math.abs(estado.x-c.cesped[0])<c.cesped[2]&&estado.y<c.techo+21)m=[c.cesped[0],c.techo,0];
 if(m){const [u,v,a]=m;cy=Math.min(e?.mira?H-40*S:rect.y+rect.h,Math.max(cy,H*(e?.mira?.16:.19)+mundoH()*(estado.y-v-transversalCerro(u))/100+a*S))}
 seguirEje('x',rect.x+uX()*estado.x,W/2,W,camMax(),dt,deslizar);
 seguirEje('y',rect.y+mundoH()*estado.y/100,cy,rect.h,camMaxY(),dt,deslizar)
}
recursos.alCambiar(()=>{if(listo){escenario();pintar()}});
function floraPortada(g){
 let tallo=ancho?H*.302:Math.min(H*.23,W*.42);
 arte(g,'dalia',W*(ancho?.501:.146),H*(ancho?.76:.67),tallo);
 arte(g,'dalia2',W*(ancho?.92:.902),H*.756,tallo*1.28);
 arte(g,'bambu',W*(ancho?.425:.02),H*.77,tallo*.81);
 arte(g,'puya',W*(ancho?.9:.92),H*.88,tallo);
}
// La Interamericana del capítulo 6, con postes en las dos orillas. No tiene túnel ni paso de fauna.
// El asfalto, los dos márgenes y los vehículos usan la misma curva. Su borde inferior
// siempre queda al norte de Y(58), con espacio antes del límite de la danta en Y(62).
function trazadoVia(x){
 const a=TAU*(x/W-.08),r=.095*rect.h;
 return {r,centro:Y(45)+r*.24*Math.cos(a),pendiente:-r*.24*TAU/W*Math.sin(a)}
}
function bordeVia(g){
 g.fillStyle=degradado(g,H*.83,H,'#143e3200','#143e327d');g.fillRect(0,H*.83,W,H*.18);
 const rng=semillaAzar(732),f=recursos.imagen('orillaCarretera')?'orillaCarretera':'fern1';
 for(let i=0;i<2;i++){
  const dir=i?1:-1;
  for(let j=0;j<7;j++)arte(g,f,i*W-dir*j*S*26,H+S*(12+rng()*18),(99-j*11)*S,!!(j%2))
 }
}
function carretera(g){
 const rng=semillaAzar(462),f=recursos.imagen('orillaCarretera')?'orillaCarretera':'fern1';
 const asfalto=recursos.imagen('interamericanaTramo'),{r}=trazadoVia(0),paso=Math.max(4,S*10);
 const arbol=recursos.imagen('robleAdulto')?'robleAdulto':'oak2';
 g.save();
 // La arboleda se funde con el claro sin una franja recta en el horizonte.
 const copa=escenas.carretera.capas.find(c=>c.id==='arboleda');
 const banda=recursos.imagen(copa.src)&&recursos.entrada(copa.src);
 const alto=Math.max(H*copa.alto,S*copa.altoMinS)*(ancho?copa.escalaAncha:1);
 const yBosque=H*(escenas.carretera.horizonte+copa.dy)+(banda?alto*(1-copa.lineaHorizonte/banda.alto):0);
 g.fillStyle=degradado(g,yBosque-H*.055,yBosque+H*.074,'#153d3000','#25493374','#8da75700');
 g.fillRect(0,yBosque-H*.055,W,H*.13);
 for(let j=0;j<97;j++){
  const x=W*j/96,h=(.012+rng()*.019)*H;
  arte(g,f,x,yBosque+(.004+rng()*.013)*H,h,!!(j%2))
 }
 // El talud de enfrente deja a la vista la otra danta y su planta.
 for(let j=0;j<32;j++){
  const x=W*(j+rng()*.53)/31;
  if(Math.abs(x-X(48))<43*S)continue;
  const h=S*(13+rng()*21),y=H*.31+rng()*H*.035;
  if(x<W*.24||x>W*.73||rng()<.36)arte(g,f,x,y,h,rng()<.5)
 }
 for(let i=0;i<2;i++){
  const x=i?W:0;
  arte(g,arbol,x+(i?-9:6)*S,Y(27),(i?151:184)*S,!!i);
  for(let j=0;j<9;j++)arte(g,f,x+(i?-1:1)*rng()*W*.06,Y(10+22*rng()),S*(15+37*rng()),!!(j%2))
 }
 // La sombra de los robles de los costados enmarca el claro.
 for(let i=0;i<2;i++){
  const x=i*W,y=Y(12),z=Math.min(W*.31,134*S);
  const luz=g.createRadialGradient(x,y,z*.05,x,y,z);
  luz.addColorStop(0,'#163f3675');luz.addColorStop(1,'#163f3600');
  g.fillStyle=luz;g.fillRect(x-z,y-z,z*2,z*2)
 }
 // El fondo de grava amortigua el borde de la textura. Las bandas rectas de asfalto
 // se inclinan siguiendo la tangente y se guardan con el resto del fondo estático.
 function franja(color,grosor,distancia=0,guiones=[]){
  g.beginPath();g.strokeStyle=color;g.lineWidth=grosor;g.setLineDash(guiones);
  for(let j=-1;j<=81;j++){const x=j*W/80;g.lineTo(x,trazadoVia(x).centro+distancia)}
  g.stroke();g.setLineDash([])
 }
 franja('#a78e64',2*r+13*S);franja('#ddc48f',2*r+10*S);franja('#566065',2*r+S);
 if(asfalto){
  const ancho=16*r,n=Math.max(12,Math.ceil(ancho/paso)),dx=ancho/n;
  for(let j=0;j*dx<W;j++){
   const x=j*dx,y=trazadoVia(x).centro,dy=trazadoVia(x+dx).centro-y;
   g.save();g.transform(1,dy/dx,0,1,x,y);
   g.drawImage(asfalto,(j%n)*asfalto.width/n,0,asfalto.width/n,asfalto.height,0,-r,dx+1/dpr,2*r);g.restore()
  }
 }else{
  for(let lado of [-1,1])franja('#fff8dc',1.65*S,lado*.82*r);
  franja('#fed36b',2*S,0,[13*S,12*S])
 }
 for(let i=0;i<2;i++){
  const lado=i?1:-1;
  for(let j=0;j<10;j++){
   const x=(j+.4)*W/10,y=trazadoVia(x).centro+lado*(r+3*S);
   if(Math.abs(x-W*.824)<22*S)continue;
   linea(g,x,y,x,y-8*S,'#fff3d8',3*S);linea(g,x,y-5*S,x,y-8*S,'#39403e',3*S)
  }
  for(let j=0;j<45;j++){
   const x=W*rng(),y=trazadoVia(x).centro+lado*(r+S*(6+7*rng()));
   const h=(i?4+6*rng():7+17*rng())*S;
   if(i||Math.abs(x-W*.824)>h*1.7)arte(g,f,x,y,h,!!(j%2))
  }
 }
 const x=W*.824,v=trazadoVia(x).centro-r-S*5,h=Math.min(67*S,rect.h*.235);
 sombra(g,x,v,h*.22,.56);linea(g,x,v,x,v-h*.72,'#644d38',3.5*S);
 if(recursos.imagen('avisoDanta'))arte(g,'avisoDanta',x,v-h*.4,h*.72);
 else{
  g.save();g.translate(x,v-.75*h);g.rotate(Math.PI/4);
  g.fillStyle='#ffcf46';g.strokeStyle='#383733';g.lineWidth=S*1.7;
  g.fillRect(-h*.24,-h*.24,h*.48,h*.48);g.strokeRect(-h*.24,-h*.24,h*.48,h*.48);
  g.restore();arte(g,'danta',x,v-h*.602,h*.28)
 }
 // Claros y mechones del talud, fuera de los hallazgos. Se pintan una vez.
 for(let j=0;j<46;j++){
  const x=rng()*W,y=Y(94)+(H-Y(94))*rng(),h=(3+12*rng())*S;
  if(y<Y(104)&&x>W*.16&&x<W*.83)continue;
  arte(g,f,x,y,h,!!(j%2))
 }
 for(let i=0;i<2;i++)for(let j=0;j<16;j++){
  const x=i*W+(i?-1:1)*W*rng()*.056,y=Y(93)+rng()*(H-Y(93));
  arte(g,f,x,y,(16+55*rng())*S,!!(j%2))
 }
 g.restore()
}
/* Agua visible de la charca de baño, en píxeles de pantalla: la elipse {cx, cy, a, b}. Sale de la zona de la charca de la
   composición (espacioCharca), la misma que dibuja el fondo con charcaTurbera o con el contorno provisional. Si la
   entrada de charcaTurbera trae agua:[cx, cy, rx, ry] en píxeles del archivo, se usa esa elipse; si no, la elipse de
   interacción de la composición (36 % del ancho y 34 % del alto de la zona), que aproxima el borde ilustrado y es la
   misma del anillo de pista. Todo depende del encuadre de la zona, así que al girar la pantalla siguen juntos el agua
   dibujada, el punto de llegada (9 S bajo el centro) y el nivel. */
function aguaCharca(o){
 const z=espacioCharca(o.x,o.y),e=recursos.imagen('charcaTurbera')&&recursos.entrada('charcaTurbera');
 if(e&&Array.isArray(e.agua)){
  const [ax,ay]=e.ancla||[.5,.5],sx=z.w/e.ancho,sy=z.h/e.alto,izq=z.cx-ax*z.w,arr=z.cy-ay*z.h,[cx,cy,rx,ry]=e.agua;
  return {real:true,cx:izq+cx*sx,cy:arr+cy*sy,a:rx*sx,b:ry*sy,zona:z}
 }
 return {real:!!e,cx:z.cx,cy:z.cy,a:z.w*.36,b:z.h*.34,zona:z}
}
// El nivel depende de dónde pisa la danta dentro del agua visible, nunca del tiempo. Al parar se fija también la sombra.
// Solo la charca de baño moja: la laguna y los espejos del humedal no tienen nivel.
function nivelCharca(){
 if(enCerro()){
  // Vida libre: solo la charca del este moja. La laguna y los espejos del humedal no tienen nivel.
  const a=zonaCharcaCerro(),d=Math.hypot((X(estado.x)-a.cx)/a.a,(Y(estado.y)-a.cy)/a.b);
  return smoothstep(0,.6,1-d)
 }
 if(!rasgo('charca'))return 0;
 const base=rutas[estado.ruta].objetos.find(o=>o[1]==='agua');
 if(!base)return 0;
 const a=aguaCharca(lienzoObjeto(base)),d=Math.hypot((X(estado.x)-a.cx)/a.a,(Y(estado.y)-a.cy)/a.b);
 // El agua sube en el 60 % exterior del radio: la danta entra y sale de a poco, y en la llegada está toda mojada.
 return smoothstep(0,.6,1-d)
}
function danta(x,y,k,dir,comiendo=0){
 const sacudida=sacudidaDanta(),imagen=spriteExpresivo(sacudida);
 const {width:w,height:h}=dantaSprite;
 sombra(ctx,x,y-1,k*37);
 ctx.save();ctx.translate(x,y);ctx.scale(dir*k,k);ctx.translate(0,-16);
 if(!datos.reducir){
  // Quieta, la danta queda apoyada sobre su sombra; solo al caminar sube y baja con cada paso.
  ctx.translate(0,Math.sin(dantaGait.phase*2)*.75*dantaGait.weight);
  if(comiendo>0&&!sacudida)ctx.rotate(Math.sin(comiendo*10)*.055);
 }
 // El corte atraviesa las patas justo bajo el pañuelo. Solo gira la parte superior.
 // Se usa la misma pose para ambos recortes, incluida la marcha si se sigue caminando.
 const union=7;
 if(sacudida){
  ctx.save();ctx.beginPath();ctx.rect(-w,-h,2*w,h+union+1);ctx.clip();
  ctx.translate(0,union);ctx.rotate(sacudida.giro);ctx.translate(0,-union);
 }
 ctx.drawImage(imagen,-w/2,-57,w,h);drawAccessory(datos.acc);
 if(sacudida){
  ctx.restore();
  // La misma escala y el mismo origen evitan redondeos distintos en pantallas fraccionarias.
  ctx.save();ctx.beginPath();ctx.rect(-w,union,2*w,h);ctx.clip();
  ctx.drawImage(imagen,-w/2,-57,w,h);ctx.restore();
  gotitas(sacudida.q);
 }
 ctx.restore()
}
// Dos tandas de gotas. Cada una sale del lomo o de las orejas y sigue su propio arco.
// Los valores son el instante de salida, el origen (x, y) y el impulso (x, y).
const gotasDanta=[
 [.08,-25,-31,-29,-51],[.10,-12,-36,-16,-67],[.13,4,-43,10,-59],[.16,25,-41,28,-46],
 [.27,-29,-27,-32,-38],[.30,-6,-35,-6,-50],[.33,18,-39,39,-41]
];
function gotitas(q){
 const alfa=ctx.globalAlpha;
 ctx.save();ctx.lineWidth=.6;ctx.strokeStyle=ART.ink;ctx.fillStyle='#a9dcf0';
 for(const [salida,x,y,vx,vy] of gotasDanta){
  const u=(q-salida)/.63;
  if(u<=0||u>=1)continue;
  const r=1.8-.48*u;
  ctx.globalAlpha=alfa*smoothstep(0,.09,u)*(1-smoothstep(.58,1,u));
  ctx.beginPath();ctx.ellipse(x+vx*u,y+vy*u+58*u*u,r,r*.78,Math.atan2(vy+116*u,vx),0,Math.PI*2);
  ctx.fill();ctx.stroke();
 }
 ctx.restore()
}
// Vida libre. El reloj del Cerro también mueve el follaje. Cada componente da
// un número entero de vueltas en 84 s, incluida la fase de las plantas rezagadas.
const brisaCerro=(()=>{
 const aire={fase:0,lluvia:0};
 function actualizar(t,c){
  aire.fase=TAU*(t%CICLO_LIBRE)/CICLO_LIBRE;
  aire.lluvia=c?.gotas||0;
  return aire
 }
 // El viento viene de la derecha. La misma ráfaga llega más tarde a las
 // plantas de la izquierda. Al cesar hay un pequeño retorno elástico.
 function soplo(v,u,retardo=0){
  if(!v)return 0;
  const a=v.fase-retardo*TAU/CICLO_LIBRE;
  const p=a*17+u*.138,ola=.5+.5*Math.sin(9*a+.066*u);
  const pico=ola*ola*(.72+.28*Math.cos(5*a-.075*u));
  const libre=.25*Math.sin(p)+.12*Math.sin(31*a+u*.23)-pico*.71;
  const r=libre*(1+.18*v.lluvia)-v.lluvia*(.37+.11*Math.sin(11*a));
  // Amortiguación progresiva para que una ráfaga fuerte no congele la punta.
  return r<-.64?-.64+(r+.64)/(1-(r+.64)/.36):r
 }
 // La geometría pertenece solo al veterano aprobado, versión 2. Se guardan
 // las máscaras una vez. Ninguna de ellas contiene al quetzal ni su rama.
 let cortes;
 function mascaras(){
  if(cortes)return cortes;
  const rama='M425 292H536V316H577V336H621V421H425Z';
  const musgo='M581 256H627V334H581Z';
  const hojas='M281 163C273 151 258 141 245 145Q253 132 273 139Q265 129 256 125Q268 117 283 135Q284 122 292 114Q298 116 299 133Q311 120 323 126Q313 130 306 139Q322 135 332 147Q309 145 296 164Z';
  return cortes={
   fijo:new Path2D('M-1 -1H671V541H-1Z M440 292H536V316H577V336H621V421H440Z M581 261H627V334H581Z'),
   rama:new Path2D(rama),musgo:new Path2D(musgo),hojas:new Path2D(hojas)
  }
 }
 function recorte(g,img,path,x,y,w,h,px,py,giro){
  g.save();g.translate(px,py);g.rotate(giro);g.translate(-px,-py);
  g.clip(path);g.drawImage(img,x,y,w,h,x,y,w,h);g.restore()
 }
 function veterano(g,x,y,h,u,v){
  if(!v||typeof Path2D==='undefined')return false;
  if(g===ctx&&(x+h*.8<0||x-h*.55>W||y<0||y>H+h))return true;
  const k='robleVeterano',img=recursos.imagen(k),e=img&&recursos.entrada(k);
  if(!e||e.ancho!==670||e.alto!==540||e.version!==2||e.ancla?.[0]!==.42||e.ancla[1]!==1)return false;
  const m=mascaras();
  g.save();g.translate(x,y);g.scale(h/540,h/540);g.translate(-670*.42,-540);
  g.save();g.clip(m.fijo,'evenodd');g.drawImage(img,0,0,670,540);g.restore();
  recorte(g,img,m.rama,425,292,196,129,434,338,.044*soplo(v,u,.31));
  recorte(g,img,m.musgo,581,256,46,78,603,258,-.115*soplo(v,u,.48));
  // Al inclinar la roseta se entreven hojas verdes de la misma copa. La
  // horqueta, el pie de la bromelia y el helecho de abajo no cambian de lugar.
  g.save();g.clip(m.hojas);g.drawImage(img,313,55,90,52,243,113,90,52);g.restore();
  recorte(g,img,m.hojas,243,113,90,52,289,162,.156*soplo(v,u,.09));
  g.restore();return true
 }
 // Solo se separan los tres helechos centrales. Los laterales y la sombra
 // permanecen en el marco fijo. Mismo origen que las gotas de la lluvia.
 const helechos=[];
 function separar(i,x,y,h){
  if(i!==6&&i!==8&&i!==10)return false;
  helechos[i]={x,y,h,giro:0};
  return true
 }
 let vientoMarco;
 function frente(v){
  vientoMarco=v;
  for(let i=6;i<helechos.length;i+=2){
   const f=helechos[i];if(!f)continue;
   f.giro=.13*soplo(v,20*f.x/W,(i-6)*.046);
   arte(ctx,'fern2',f.x,f.y,f.h,true,-f.giro)
  }
 }
 function punta(i,q,u=0){
  const f=helechos[i];
  if(!f||!vientoMarco)return q;
  // Al soltarse, la gota conserva la posición de salida aunque vuelva la hoja.
  const dt=Math.max(0,u-.89)/(.31+.027*i);
  const giro=dt?.13*soplo(vientoMarco,20*f.x/W,(i-6)*.046+dt):f.giro;
  const c=Math.cos(giro),s=Math.sin(giro),dx=q.x-f.x,dy=q.y-f.y;
  f.px=f.x+dx*c-dy*s;f.py=f.y+dx*s+dy*c;
  return f
 }
 return {actualizar,soplo,veterano,separar,frente,punta}
})();

function frente(g){
 let home=!juega,h=home?H*.25:H*.082;
 if(ancho)h*=1.34;
 const r=semillaAzar(437);
 const shadow=degradado(g,H-h*1.05,H,'#21493b00',home?'#153f3edb':'#194a44ae');g.fillStyle=shadow;g.fillRect(0,H-h*1.37,W,h*1.37);
 for(let k=0;k<(home?20:11);k++){
  const x=r()*W;if(home&&Math.abs(x/W-(ancho?.68:.5))<.19)continue;
  const alto=h*(.35+.69*r());
  if(!home&&enCerro()&&g!==lienzoNulo){
   lluviaCerro.fijarHoja(k,x,H+h*.15,alto);
   if(brisaCerro.separar(k,x,H+h*.15,alto))continue
  }
  arte(g,k%2?'fern1':'fern2',x,H+h*.15,alto,k%2===0)
 }
 for(let x of [0,W]){orilla(g,x,H+5,h*1.05,!!x);if(home)arte(g,'dalia2',x+(x?-1:1)*.15*h,H+h*.07,h*.75)}
}
function portada(){
 const t=datos.reducir?0:tiempo,h=Math.min(H*(ancho?.372:.227),W*(ancho?.291:.56));
 const x=W*(ancho?.687:.5),y=H*(ancho?.763:.642);
 const k=h/72;
 danta(x,y,k,1);
 const ax=ancho?W*.50:W*.19,ay=ancho?H*.435:H*.408;
 arte(ctx,Math.floor(t*16)%2?'hum1':'hum2',ax+Math.sin(t*1.5)*S*7,ay+Math.cos(t*2.4)*S*7,h*.19,true,-.14);
 quetzal.posar(ctx,W*(ancho?.87:.814),H*(ancho?.29:.386),h*.46,t,W);
 if(ancho)arte(ctx,'coati',x+h*.71,y+h*.06,h*.29,true)
}

// Árboles y plantas: su sombra toma el verde profundo de la paleta de la escena, si la tiene.
const esVegetal=k=>/^(roble|oak)/.test(k)||['arbusto','hojas','bambu','bayas','fern1','fern2','shrub1','shrub2','dalia','dalia2','roseta','hoja','macollaPasto'].includes(k);
/* Aguacatillo del quetzal (sección 18 del contrato). Mientras no esté registrado, o si falla su carga, el quetzal
   usa su propia rama. Registrado, el quetzal se queda donde se posa hoy, con su tamaño y su zona de toque, y el árbol
   se coloca debajo: su punto apoyoQuetzal (píxeles del archivo, desde la esquina superior izquierda) cae en el
   agarre de las patas. Queda una sola rama bajo las patas. hq es el alto con que se dibuja el quetzal. */
const ALTO_AGUACATILLO=160;
function aguacatillo(x,y,hq){
 const e=recursos.imagen('aguacatillo')&&recursos.entrada('aguacatillo');
 if(!e||!Array.isArray(e.apoyoQuetzal))return null;
 const h=S*ALTO_AGUACATILLO,w=h*e.ancho/e.alto,[ax,ay]=e.ancla||[.5,1],[px,py]=e.apoyoQuetzal;
 const gx=x,gy=y-hq*.475,rx=gx-(px/e.ancho-ax)*w,ry=gy-(py/e.alto-ay)*h;
 return {h,w,gx,gy,rx,ry,cx:rx+(.5-ax)*w}
}
// La charca y el barro están en el suelo: la danta siempre pasa por encima y no los vuelve transparentes.
const esPlano=k=>k==='agua'||k==='barro';
function objetoVisible(o){
 if(idEscena()==='paramo'&&o[0]==='torre')return false;
 if(rasgo('germinar')&&o[0]==='retoño'&&!libre&&estado.paso<2)return false;
 return true
}
function lienzoObjeto(o){
 let [id,k,u,v,tam]=o,x=X(u),y=Y(v),h=S*tam;
 // Objetos del este en Vida libre (corredor.js): la charca y el barro son zonas del suelo; los demás usan su arte si
 // ya llegó. Se conserva k para el cuaderno y las reglas.
 const extra=o[6];
 if(extra){
  if(extra.zona==='charca'){const z=zonaCharcaCerro();return {id,k,x,y,cx:z.cx,cy:z.cy,w:z.w,h:z.h,base:o}}
  if(extra.zona==='barro'){const z=zonaBarroCerro();return {id,k,x:z.cx,y:z.cy,...z,base:o}}
  const [imagen,alto]=extra;
  if(Array.isArray(extra)&&recursos.imagen(imagen)){
   const [ax,ay]=recursos.entrada(imagen).ancla||[.5,1];h=S*alto;const w=h*recursos.proporcion(imagen);
   return {id,k,x,y,cx:x+(.5-ax)*w,cy:y+(.5-ay)*h,w,h,imagen,base:o}
  }
 }
 if(idEscena()==='poblado'){
  const p=dibujosPoblado[id],imagen=p&&recursos.imagen(p[0])?p[0]:null;
  if(imagen||id==='casa'||id==='roble'||id==='casa2'){
   // Las dos fachadas y el roble dejan libres las tres áreas de toque.
   const r=imagen?recursos.proporcion(imagen):recursos.proporcion(k)??(id==='roble'?1:1.46);
   const [ax,ay]=recursos.entrada(imagen||k)?.ancla||[.5,1];
   h=S*(imagen?p[1]:tam);
   if(id==='casa2'||id==='casa')h=Math.min(h,rect.w*.349/r,H*(ancho?.225:.188));
   if(id==='roble')h=Math.min(h,rect.w*.21/r,rect.h*.54);
   if(id==='jardin')h=Math.min(h,rect.h*.319,rect.w*.16/r);
   const w=h*r;
   return {id,k,x,y,cx:x+(.5-ax)*w,cy:y+(.5-ay)*h,w,h,imagen,base:o}
  }
 }
 if(idEscena()==='paramo'){
  const p=plantasParamo[id];
  if(p&&recursos.imagen(p[0])){
   const imagen=p[0],ax=recursos.entrada(imagen).ancla?.[0]??.5;
   h=S*p[1];const w=h*recursos.proporcion(imagen);
   return {id,k,x,y,cx:x+(.5-ax)*w,w,h,imagen,base:o}
  }
 }
 if(idEscena()==='turbera'){
  // Se conserva k para el cuaderno y las reglas. Solo cambian el dibujo y su zona de toque. La charca y el barro ya
  // están en el fondo: el objeto es su zona, con el centro visible en cx, cy.
  if(k==='agua')return {id,k,x,y,...espacioCharca(x,y),base:o};
  if(k==='barro'){const b=espacioBarro();return {id,k,x:b.cx,y:b.cy,...b,base:o}}
  const p=plantasTurbera[id];
  if(p&&recursos.imagen(p[0])){
   const imagen=p[0],ax=recursos.entrada(imagen).ancla?.[0]??.5;
   h=S*p[1];const w=h*recursos.proporcion(imagen);
   return {id,k,x,y,cx:x+(.5-ax)*w,w,h,imagen,base:o}
  }
 }
 if(idEscena()==='carretera'){
  // El ancla sigue sobre el punto de llegada. La libreta conserva el tipo original.
  const p=vegetacionVia[id];
  if(id==='canas'&&estado.paso>=2)k='mordido';
  if(p&&recursos.imagen(p[0])){
   const imagen=p[0],[ax,ay]=recursos.entrada(imagen).ancla||[.5,1];
   h=Math.min(S*p[1],rect.h*(id==='espera'?.571:id==='fruta'?.244:.351));
   const w=h*recursos.proporcion(imagen);
   return {id,k,x,y,cx:x+(.5-ax)*w,cy:y+(.5-ay)*h,w,h,imagen,base:o}
  }
 }
 if(k==='agua'&&ancho)h*=.78;
 // El quetzal posado ocupa una silueta vertical. El pie del área táctil
 // sigue en la misma coordenada del sendero, también en Vida libre.
 if(k==='quetzal'){
  // Con el aguacatillo, el conjunto se ordena por la raíz del árbol y la transparencia al pasar detrás sigue al
  // árbol; el área táctil sigue siendo la del quetzal.
  const a=aguacatillo(x,y,h*1.94);
  return {id,k,x,y,cx:x,w:h*1.72,h:h*1.94,base:o,...(a?{yOrden:a.ry,oclusion:{cx:a.cx,w:a.w,h:a.h,y:a.ry}}:{})}
 }
 const kp=provisionalDe(k);
 let r=recursos.proporcion(k)??(atlas[kp]?atlas[kp][2]/atlas[kp][3]:({agua:1.96,musgo:1.62,semilla:1.46,paso:1.31,brote:.93,roseta:1.6,dalia:.81,dalia2:.82,bambu:1.08,bayas:1.06,casaPoblado:1.46,torreTelecomunicaciones:.5}[k]||1));
 // cx es el centro visible. Con un recurso de ancla desplazada (el roble veterano apoya el tronco en 0,42 del ancho)
 // la copa queda corrida hacia un lado: el área táctil y la transparencia al pasar detrás siguen a la copa,
 // mientras el apoyo y la distancia para encontrarlo siguen al pie del tronco.
 const ax=recursos.imagen(k)?recursos.entrada(k).ancla?.[0]??.5:.5;
 return {id,k,x,y,cx:x+(.5-ax)*h*r,w:h*r,h,base:o}
}
function objetos(){return rutas[estado.ruta].objetos.filter(objetoVisible).map(lienzoObjeto)}
function anillo(x,y,w,h,c,peso){
 ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);ctx.lineWidth=peso;ctx.strokeStyle=c;ctx.stroke()
}
function brillos(x,y,r,t){
 for(let k=0;k<7;k++){
  const a=k*2.4,dist=r*(.6+.35*Math.sin(t*2.4+k));oval(ctx,x+Math.cos(a)*dist,y+Math.sin(a)*dist,2.4*S,2.4*S,'#fff9b1','#b5753c',.55)
 }
}
// Los vuelos se calculan con el reloj del paseo. El final de cada visita
// coincide con la pose de descanso antes de la noche y del cambio de día.
function horaAves(){
 const t=tiempoLibre%CICLO_LIBRE;
 return datos.reducir||datos.ciclo&&t>=42?0:t
}
function aveDelCerro(o){
 if(!libre||!enCerro())return null;
 if(o.id==='ave'&&o.k==='quetzal')return quetzal.viaje(horaAves());
 if(o.id==='otra'&&o.k==='dalia2')return colibriCerro.visita(horaAves());
 return null
}
// El toque en el animal en movimiento remite al objeto original. Su raíz,
// el lugar al que camina la danta y la elipse de siempre siguen disponibles.
function tocaAve(o,mx,my){
 const q=aveDelCerro(o);if(!q)return false;
 if(o.id==='ave'){
  const e=o.h/172,dx=(mx-o.x)/e-q.x,dy=(my-o.y+.475*o.h)/e-q.y;
  return quetzal.contiene(q,dx,dy,e)
 }
 const r=o.h/108,c=Math.cos(q.giro),s=Math.sin(q.giro);
 const x=q.x+11*Math.sin(q.angulo),y=q.y-11*Math.cos(q.angulo);
 return Math.hypot(mx-o.x-r*(x*c-y*s),my-o.y-r*(x*s+y*c))<Math.max(22,24*r)
}
function pintarObjeto(o,t,viento=null){
 let {id,k,x,y,w,h}=o;
 const visita=id==='otra'?aveDelCerro(o):null;
 const objetivo=id===actual()?.[0],focus=objetivo&&pistaT>0;
 if(o.cy!=null&&(k==='agua'||k==='barro')){
  // La charca y el barro de la turbera ya están en el fondo. La charca solo se destaca al pedir una pista.
  if(k==='agua'&&focus){
   anillo(x,o.cy,w*.36,h*.34,'#254d41',5*S);
   anillo(x,o.cy,w*.36,h*.34,'#ffed75',3*S);
   if(!datos.reducir)brillos(x,o.cy,Math.min(w*.36,h*.6),t)
  }
  return
 }
 if(focus){
  oval(ctx,x,y,w*.58,h*.14,'#fff8ac9c');
  anillo(x,y,w*.59,h*.14,'#254d41',5*S);
  anillo(x,y,w*.59,h*.14,'#ffed75',3*S)
 }
 if(k==='agua'){
  charca(ctx,x,y-h*.42,h*.86,h*.42);
  anillo(x,y-.42*h,(17+4*Math.sin(t*2))*S,6*S,'#ffffe5',1.1*S);
 }else if(k==='quetzal'){
  // El quetzal se dibuja con 1,94 veces el tamaño del objeto (89 S en el parque), igual que antes.
  const hq=S*o.base[4]*1.94,a=aguacatillo(x,y,hq);
  const q=aveDelCerro(o);
  if(q){
   if(x+2*h<0||x-2*h>W||y+h<0||y-2.5*h>H)return;
   const gy=y-hq*.475;
   if(a)sombra(ctx,a.rx,a.ry,a.w*.22,.65,escenas[idEscena()]?.colores?.sombra);
   quetzal.volar(ctx,x,gy,hq,horaAves(),q,'atras');
   if(a)arte(ctx,'aguacatillo',a.rx,a.ry,a.h);
   else{
    ctx.save();ctx.translate(x,gy);ctx.scale(hq/172,hq/172);
    ctx.lineCap=ctx.lineJoin='round';quetzal.rama(ctx,0);ctx.restore()
   }
   quetzal.volar(ctx,x,gy,hq,horaAves(),q,'adelante')
  }else if(a){
   // Una sola sombra al pie del tronco. Primero las plumas largas, después el árbol y al final el cuerpo.
   sombra(ctx,a.rx,a.ry,a.w*.22,.65,escenas[idEscena()]?.colores?.sombra);
   quetzal.posar(ctx,a.gx,a.gy,hq,t,0,{sinRama:true,parte:'atras'});
   arte(ctx,'aguacatillo',a.rx,a.ry,a.h);
   quetzal.posar(ctx,a.gx,a.gy,hq,t,0,{sinRama:true,parte:'adelante'})
  }else quetzal.posar(ctx,x,y-hq*.475,hq,t)
 }else{
  if(k!=='sloth'&&!esPlano(k))sombra(ctx,(x+o.cx)/2,y,w*.42,.65,(o.imagen||esVegetal(k))?escenas[idEscena()]?.colores?.sombra:undefined);
  const rot=visita?.giro??(['dalia','dalia2','hojas','bambu','bayas','arbusto'].includes(k)?Math.sin(t*1.4+x)*.032:0);
  if(k==='coati')x+=Math.sin(t*1.05)*7*S;
  if(k==='brote'&&florecer>0){
   h*=.4+.6*smoothstep(0,1.4,1.4-florecer)
  }
  if(k==='mordido'&&o.imagen){
   // El bocado recorta solo las puntas de las cañas centrales. El pie de la planta no se desplaza.
   ctx.beginPath();ctx.rect(x-w,y-h*1.1,2*w,h*1.35);ctx.moveTo(x+w*.23,y-h*.96);ctx.arc(x+w*.06,y-h*.96,w*.17,0,TAU);ctx.clip('evenodd')
  }
  if(o.imagen==='visitanteCamara')arte(ctx,o.imagen,x,y,h,false,0,'reposo');
  else if((o.imagen||k)==='robleVeterano'&&viento){
   if(!brisaCerro.veterano(ctx,x,y,h,o.base[2],viento))arte(ctx,o.imagen||k,x,y,h)
  }else if(o.imagen==='helechoTurbera'&&viento){
   arte(ctx,o.imagen,x,y,h,false,.103*brisaCerro.soplo(viento,o.base[2],.23))
  }else arte(ctx,o.imagen||k,x,y,h,k==='coati'||k==='danto',o.imagen?0:rot);
  if((idEscena()==='poblado'&&id==='casa'||id==='casaCerro')&&recursos.imagen('casaPoblado')&&recursos.imagen('mascotasPoblado')){
   // La ventana se coloca con relación a la fachada, también al girar.
   arte(ctx,'mascotasPoblado',x-w*.253,y-h*.262,w*.227/recursos.proporcion('mascotasPoblado'))
  }
  ctx.globalAlpha=1;
 }
 if(k==='cabin'){
  // La escala de Lentes coincide con la de las visitas. Dejá libre el letrero del puesto.
  const gx=x-w*.5-8*S,gy=y+8*S;
  ctx.save();
  if(gy>Y(estado.y)+4&&Math.abs(gx-X(estado.x))<34*S&&Y(estado.y)>gy-108*S)ctx.globalAlpha=.53;
  patrulla.cabana(ctx,gx,gy,t);
  ctx.restore()
 }
 if(id==='otra'&&rasgo('colibri')&&(libre||estado.paso>=1)){
  if(visita){
   if(x+1.3*h>0&&x-1.3*h<W&&y>0&&y-1.65*h<H)colibriCerro.pintar(ctx,x,y,h,visita)
  }
  else{
   const vuela=libre||estado.paso>=2;
   const dx=vuela?(-.43+Math.cos(t*1.8)*.12):-.83;
   arte(ctx,Math.floor(t*15)%2?'hum2':'hum1',x+h*dx,y-h*(vuela?.98:.76)+Math.sin(4*t)*6*S,26*S,false,.1)
  }
 }
 if(focus)brillos(o.cx,y-h*.5,Math.max(h,w)*.63,t)
}
// El modelo depende del viaje completo. Solo cambia con el carro fuera del cuadro.
function carroVia(carril,t){
 const ida=carril===1,largo=W+200*S;
 const avance=datos.reducir?100*S+W*(ida?.363:.42):t*(ida?100:77)*S+100*S+W*(ida?.196:.421);
 const vuelta=Math.floor(avance/largo),dx=avance-vuelta*largo-100*S,x=ida?dx:W-dx;
 const {centro,r,pendiente}=trazadoVia(x),h=Math.min(42*S,1.15*r);
 const k=ida?(vuelta%2?'veh_sinac_r':'veh_car_yellow'):'veh_car_blue';
 return {k,x,y:centro+(ida?.653:-.326)*r,h,flip:!ida,giro:Math.atan(pendiente)*(ida?1:-1)}
}
function trafico(t){
 for(let i=0;i<2;i++){
  const {k,x,y,h,flip,giro}=carroVia(i,t);
  if(x<-h||x>W+h)continue;
  sombra(ctx,x,y,h*.72,.65);arte(ctx,k,x,y,h,flip,giro)
 }
}
function huella(g,x,y,a,r,color){
 g.save();g.translate(x,y);g.rotate(a+Math.PI/2);g.scale(r,r);
 for(let i=-1;i<=1;i++)oval(g,i*2.9,1.65*Math.abs(i),1.25,2.1,color,'',1,i*.53);
 oval(g,0,3.65,2.74,1.8,color);g.restore()
}
// Flecha al borde de la pantalla, entre la tarjeta de la tarea y los controles. Devuelve dónde quedó, o null.
function flechaBorde(o,t){
 const tx=o.cx??o.x,ty=o.cy??o.y-o.h*.5,arriba=Math.min(H*.19,128),abajo=H-Math.min(H*.22,150),izq=26,der=W-26;
 if(tx>-o.w*.2&&tx<W+o.w*.2&&ty>arriba-o.h*.3&&ty<H)return null;
 const cx=W/2,cy=(arriba+abajo)/2,dx=tx-cx,dy=ty-cy,a=Math.atan2(dy,dx);
 const k=Math.min(dx?((dx>0?der:izq)-cx)/dx:Infinity,dy?((dy>0?abajo:arriba)-cy)/dy:Infinity);
 const r=Math.max(18,15*S),vaiven=datos.reducir?0:Math.sin(t*4)*r*.18,x=cx+dx*k+Math.cos(a)*vaiven,y=cy+dy*k+Math.sin(a)*vaiven;
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 oval(ctx,0,0,r,r,'#fff7a2','#446251',2);
 ctx.beginPath();ctx.moveTo(r*.62,0);ctx.lineTo(-r*.34,-r*.5);ctx.lineTo(-r*.34,r*.5);ctx.closePath();ctx.fillStyle='#446251';ctx.fill();
 ctx.restore();return {x,y,a}
}
function partida(viento=null){
 const t=datos.reducir?0:tiempo,lista=objetos(),obj=lista.find(o=>o.id===actual()?.[0]);
 const px=X(estado.x),py=Y(estado.y);
 if(rasgo('carretera'))trafico(t);
 if(rasgo('interamericana'))traficoSector(t);
 if(rasgo('amanecer')&&estado.paso===3){
  const sol=ctx.createRadialGradient(W*.29,H*.131,0,W*.29,H*.131,H*.59);
  sol.addColorStop(0,'#fff4a897');sol.addColorStop(1,'#ffd73100');
  ctx.fillStyle=sol;ctx.fillRect(0,0,W,H)
 }

 if(rasgo('germinar')&&(libre||estado.paso>=1)){
  for(let i=1;i<9;i++)huella(ctx,X(79-6.3*i),Y(71-i*1.4+Math.sin(i*2)*2),3.4,S*1.32,'#795336ad')
 }
 for(const h of huellas){
  ctx.globalAlpha=h.vida*.35;huella(ctx,X(h.x),Y(h.y),h.a,S*1.2,'#7f5733');ctx.globalAlpha=1
 }
 if(destino&&destino.id==null){anillo(X(destino.x),Y(destino.y),S*13,6*S,'#fffadb',3*S)}
 if(obj&&pistaT>0){
  const a=Math.atan2(obj.y-py,obj.x-px);
  let len=Math.min(132*S,Math.hypot(obj.x-px,obj.y-py));
  for(let i=1;i<6;i++){
   let u=datos.reducir?i/6:(i+t*1.5)%6/6;
   const x=px+Math.cos(a)*len*u,y=py+Math.sin(a)*len*u-S*24;
   if(len>40*S)oval(ctx,x,y,(3+u*2)*S,(3+u*2)*S,'#fff7a2','#446251',1.4*S)
  }
 }
 // Si lo que se busca no está en pantalla, una flecha en el borde señala hacia dónde queda: Peques la ve siempre y
 // Grandes, solo mientras dura la pista que pidió.
 if(obj&&(datos.peques||pistaT>0))flechaBorde(obj,t);
 if(enRiesgo()){
  const x=X(6+(t*7)%32),y=Y(29);
  arte(ctx,Math.floor(t*4)%2?'hunter_walk1':'hunter_walk2',x,y,90*S);
  arte(ctx,'dog_alert',x+38*S,y+17*S,40*S)
 }
 let tapir=()=>{
  let x=px,y=py,k=S*(ancho?1.01:.955)*(.94+estado.y*.0019);
  const agua=nivelCharca();
  y-=S*19*agua;
  danta(x,y,k,estado.dir,bocado);
  if(agua){
   ctx.globalAlpha*=agua;
   oval(ctx,x,y-3*S,37*S,6*S,'#67c8d0bc');anillo(x,y-4*S,S*43,S*7,'#c7f5ec',2*S)
  }
  ctx.globalAlpha=1
 };
 // La horqueta queda detrás de la danta, también al pasar junto al tronco. Con el aguacatillo, el conjunto es un
 // árbol y se ordena por su raíz como los demás.
 const posado=lista.find(o=>o.k==='quetzal'&&o.yOrden===undefined);
 const reposo=libre&&enCerro()&&!datos.reducir?tiempoLibre%CICLO_LIBRE:t;
 if(posado)pintarObjeto(posado,reposo);
 const extra=dibujablesSector(),orden=extra.length?lista.concat(extra):lista,base=o=>o.yOrden??o.y;
 for(let o of orden.sort((a,b)=>base(a)-base(b))){
  if(o===posado)continue;
  if(base(o)>py+4&&tapir&&!esPlano(o.k)){tapir();tapir=null}
  if(o.pintar){if(o.x>-o.w-60*S&&o.x<W+o.w+60*S)o.pintar();continue}
  const c=o.oclusion||{cx:o.cx??o.x,w:o.w,h:o.h,y:o.y},tapa=c.y>py+4&&Math.abs(px-c.cx)<c.w*.45&&py>c.y-c.h-20*S;
  ctx.save();if(tapa&&!esPlano(o.k))ctx.globalAlpha=.53;
  pintarObjeto(o,o.k==='quetzal'?reposo:t,viento);ctx.restore()
 }
 if(tapir)tapir();
 capasDinamicas(100,210);
 if(esNoche()&&!enCerro()){
  nocturno(t)
 }
 if(premioT>0){
  let progress=1-premioT/1.2;
  ctx.save();ctx.globalAlpha=1-progress;
  if(!datos.reducir)brillos(px,py-S*(52+42*progress),S*(28+28*progress),t);
  ctx.restore()
 }
}
function esNoche(){return libre&&datos.ciclo&&tiempoLibre%CICLO_LIBRE>CICLO_LIBRE/2}
function nocturno(t){
 const avance=tiempoLibre%CICLO_LIBRE,suave=smoothstep(42,50,avance)*(1-smoothstep(76,84,avance));
 const rng=semillaAzar(37);ctx.save();ctx.globalAlpha=suave;
 ctx.fillStyle=degradado(ctx,0,H,'#181f4fe6','#32326c7d','#0d2d4645');
 ctx.fillRect(0,0,W,H);
 oval(ctx,W*.74,H*.19,Math.min(W,H)*.055,Math.min(W,H)*.055,'#fff7cd');
 for(let i=0;i<41;i++){const x=rng()*W,y=rng()*H*.187;oval(ctx,x,y,1.45,1.45,'#fffeda')}
 for(let i=0;i<13;i++){
  let x=rng()*W+S*4*Math.sin(t+i),y=H*(.32+rng()*.56)+S*9*Math.cos(t*.8+i);
  ctx.globalAlpha=suave*(.64+.35*Math.sin(i+2*t));oval(ctx,x,y,6*S,6*S,'#edff8933');oval(ctx,x,y,2*S,2*S,'#fff5a7')
 }
 ctx.restore()
}
// El Cerro comparte el reloj de la partida. Los fundidos se cierran a ambos lados de cero.
function luzDelCerro(segundos){
 const t=((segundos%CICLO_LIBRE)+CICLO_LIBRE)%CICLO_LIBRE;
 const alba=1-smoothstep(1,15,t)+smoothstep(73,84,t);
 const tarde=smoothstep(24,38,t)*(1-smoothstep(38,49,t));
 const noche=smoothstep(39,51,t)*(1-smoothstep(71,84,t));
 const sol=1-smoothstep(37,43,t)+smoothstep(78,84,t);
 return {t,alba,tarde,noche,sol}
}
// Los tres días tienen horas e intensidades distintas. Se usa el reloj de Vida libre,
// sin temporizadores. El frente tarda unos segundos en atravesar el paisaje.
function climaDelCerro(t,dia,x){
 const u=t-1.7*Math.sin((x-80)*.021);
 const a=dia===0?9:dia===1?43:4;
 const v=u-a,breve=u-(dia===0?61:dia===1?16:46);
 if((v<0||v>33)&&(breve<0||breve>17))return null;
 // La nube llega antes. Una pausa separa la llovizna del aguacero. Al final quedan
 // gotas en las hojas mientras vuelve la luz.
 const tramo=(s,i,j,k,m)=>smoothstep(i,j,s)*(1-smoothstep(k,m,s));
 const nube=Math.max(.57*tramo(v,0,5,20,26)+.43*tramo(v,8,13,18,24),.54*tramo(breve,0,4,8,13));
 const gotas=.34*tramo(v,3,5,7,8.5)+tramo(v,10,13,17,22)*(1-.4*tramo(v,13,15,15,16.5))+.38*tramo(breve,2,4,7,10);
 const hojas=tramo(v,3,8,24,33)+.6*tramo(breve,2,6,11,17);
 if(!nube&&!gotas&&!hojas)return null;
 return {t,nube,gotas,hojas}
}
// Una distribución reproducible, dos planos de lluvia y un máximo de dos trazos
// agrupados por cuadro. Los impactos nacen dentro del agua que se usa para el baño.
const lluviaCerro=(()=>{
 const azar=semillaAzar(691);
 let gotas,puntos;
 function preparar(){
  if(gotas)return;
  gotas=Array.from({length:192},()=>({x:azar(),y:azar(),v:.75+.5*azar(),l:.6+.7*azar()}));
  puntos=Array.from({length:41},(_,i)=>{
   const a=i*2.4,r=.75*Math.sqrt((i*17%41+.5)/41);
   return {x:r*Math.cos(a),y:r*Math.sin(a),f:azar()}
  })
 }
 function ondas(a,c){
  if(a.cx+a.a<0||a.cx-a.a>W||a.cy+a.b<0||a.cy-a.b>H)return;
  const k=Math.min(1.55*S,a.a/83,a.b/32);
  if(!(k>0))return;
  for(let i=0;i<11;i++){
   const fase=c.t*(.91+i*.046)+puntos[i].f,n=Math.floor(fase),p=(fase-n)*1.3;
   const f=clamp(c.gotas*11-i,0,1);
   if(!f||p>=1)continue;
   const q=puntos[(i*13+n*7)%41],x=a.cx+q.x*a.a,y=a.cy+q.y*a.b;
   const r=(1.7+10.5*(1-(1-p)*(1-p)))*k;
   ctx.globalAlpha=f*(1-p)*.86;
   if(p<.19)oval(ctx,x,y-k*3*Math.sin(p*16.5),1.35*k,1.9*k,'#f1fffd');
   anillo(x,y,r,r*.34,'#eaffff',1.22*k);
   if(p>.18){
    ctx.globalAlpha*=.61*smoothstep(.18,.35,p);
    anillo(x,y,r*.57,r*.18,'#e1faff',.85*k)
   }
  }
 }
 function caer(c){
  if(!c.gotas)return;
  preparar();ctx.save();ctx.lineCap='round';
  const k=clamp(S,.78,1.65),f=c.gotas,t=c.t;
  const w=W+36*k,h=H+36*k,viento=.153+.038*Math.sin(t*.85);
  const cantidad=clamp(W*H/(k*k*3300),62,96);
  for(let plano=0;plano<2;plano++){
   const factor=plano?.85:.43,vel=(plano?472:298)*k;
   const n=Math.ceil(cantidad*(.25+.75*f)*(plano?.83:1));
   ctx.lineWidth=(plano?1.36:.91)*k;ctx.strokeStyle=plano?'#edffff':'#cae8f0';
   ctx.globalAlpha=Math.min(1,f*2.4)*(plano?.62:.43);
   ctx.beginPath();
   for(let i=0;i<n;i++){
    const q=gotas[i+96*plano],z=q.v*vel*t;
    const y=((q.y*h+z-cam.y*factor)%h+h)%h-18*k;
    const x=((q.x*w-z*.153-cam.x*factor)%w+w)%w-18*k;
    const largo=q.l*k*(plano?14:8)*(.56+.44*f);
    ctx.moveTo(x,y);ctx.lineTo(x-viento*largo,y+largo)
   }
   ctx.stroke()
  }
  ondas(zonaCharcaCerro(),c);ctx.restore()
 }
 // Las puntas pertenecen a los dos helechos originales del marco. Sus coordenadas
 // se fijan cuando se compone el primer plano, también al girar el teléfono.
 const hojas=[];
 function fijarHoja(i,x,y,h){
  const a=i%2===1;
  hojas[i]={x:x+h*(a?.46:i===4?.38:-.4),y:y-h*(a?.852:i===4?.77:.84)}
 }
 function rocio(c){
  if(!c.hojas)return;
  const k=clamp(S,.73,1.65);
  ctx.save();
  for(let i=0;i<hojas.length;i++){
   const q=hojas[i];if(!q)continue;
   const u=(c.t*(.31+.027*i)+i*.373)%1;
   const punta=brisaCerro.punta(i,q,u);
   const x=punta.px??q.x,y=(punta.py??q.y)+19*k*smoothstep(.89,1,u);
   const r=k*(1.32+1.55*smoothstep(.03,.87,u));
   ctx.globalAlpha=c.hojas*smoothstep(0,.13,u)*(1-smoothstep(.92,1,u));
   oval(ctx,x,y,r,r*1.13,'#94d7cc','#235d58',.76*k);
   oval(ctx,x-.29*r,y-.39*r,.43*r,.41*r,'#fcfff5')
  }
  ctx.restore()
 }
 return {caer,fijarHoja,rocio}
})();

// Los astros quedan detrás de las montañas. La neblina va entre el paisaje y los
// personajes. Ningún cambio de hora exige volver a componer el terreno o las poses.
const luzCerro=(()=>{
 let colores,banco;
 // Mezclar los tonos del terreno en una miniatura evita dos o tres degradados
 // superpuestos del tamaño de la pantalla durante el crepúsculo.
 let luzSuelo;
 function suelo(c,l,nube){
  // En la mañana se usa un color plano. Las otras horas ya mezclan la luz
  // en la miniatura, donde se incorpora el mismo tono, sin otra pasada.
  if(!l.alba&&!l.tarde&&!l.noche){
   if(nube)velo(c.lluvioso,nube*.36);
   return
  }
  if(!luzSuelo){
   luzSuelo=document.createElement('canvas');luzSuelo.width=48;luzSuelo.height=64
  }
  const g=luzSuelo.getContext('2d'),k=64/H;
  g.setTransform(48/W,0,0,k,0,0);g.clearRect(0,0,W,H);
  if(l.alba){g.globalAlpha=l.alba;g.fillStyle=c.este;g.fillRect(0,0,W,H)}
  if(l.tarde){g.globalAlpha=l.tarde;g.fillStyle=c.oeste;g.fillRect(0,0,W,H)}
  if(nube){g.globalAlpha=nube*.36;g.fillStyle=c.lluvioso;g.fillRect(0,0,W,H)}
  if(l.noche){
   const giro=Math.min(H*.4,cam.y*.68);
   g.globalAlpha=l.noche;g.fillStyle=c.sombra;g.translate(0,-giro);g.fillRect(0,0,W,H+giro)
  }
  ctx.drawImage(luzSuelo,0,0,W,H)
 }
 const azar=semillaAzar(37);
 const estrellas=Array.from({length:45},()=>[azar(),azar()*.195,.6+azar()*.98]);
 const bichitos=Array.from({length:9},()=>[azar(),.35+azar()*.51]);
 function preparar(){
  if(colores&&colores.w===W&&colores.h===H&&colores.d===dpr)return colores;
  const alto=H*.285,r=Math.min(W,H)*.075;
  const cielo=(...c)=>degradado(ctx,0,alto,...c);
  const halo=(a,b)=>{
   const g=ctx.createRadialGradient(0,0,r*.4,0,0,r*3.1);
   g.addColorStop(0,a);g.addColorStop(1,b);return g
  };
  const rasante=(derecha,a,b,c)=>{
   const g=ctx.createLinearGradient(derecha?W:0,H*.02,derecha?0:W,H*.82);
   g.addColorStop(0,a);g.addColorStop(.43,b);g.addColorStop(1,c);return g
  };
  colores={w:W,h:H,d:dpr,r,alto,
   nublado:'#7198a8',lluvioso:'#164761',
   amanecer:cielo('#8a7ba8','#ffb081','#ffefa0'),
   atardecer:cielo('#574475','#fe8064','#ffce72'),
   azul:cielo('#112140','#234766','#83a9b4'),
   claro:halo('#fbe2aada','#eaa44900'),luna:halo('#c1e8f674','#86d6ff00'),
   este:rasante(true,'#ffdb7661','#ffbe713d','#59568247'),
   oeste:rasante(false,'#ff995e68','#f06e3b56','#4f316c86'),
   sombra:degradado(ctx,0,H*.84,'#10234600','#10234618','#18366098','#203b5e90','#10305681','#0f254b9c'),
   horizonte:degradado(ctx,0,H*.11,'#132e5200','#132e52'),
   penumbra:degradado(ctx,H*.83,H,'#162e5300','#0f234a70')
  };
  return colores
 }
 // Una sola franja de vapor de 512 × 80. Los bordes se funden al superponer
 // la franja en el valle y también en los extremos de la charca. Las pinceladas se calculan una única vez.
 function niebla(){
  if(banco)return banco;
  const cv=document.createElement('canvas');cv.width=512;cv.height=80;
  const g=cv.getContext('2d'),rng=semillaAzar(848);
  const nube=g.createRadialGradient(0,0,0,0,0,1);
  nube.addColorStop(0,'#fffcf4b0');nube.addColorStop(.57,'#e1f4fc60');nube.addColorStop(1,'#d8eef900');
  g.fillStyle=nube;
  for(let i=0;i<34;i++){
   const x=rng()*512,y=26+24*rng(),u=29+rng()*102,v=4+21*rng();
   g.globalAlpha=.25+rng()*.46;
   for(let j=-1;j<=1;j++){
    const px=x+512*j;if(px+u<0||px-u>512)continue;
    g.setTransform(u,0,0,v,px,y);g.fillRect(-1,-1,2,2)
   }
  }
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  const borde=g.createLinearGradient(0,0,512,0);
  borde.addColorStop(0,'#fff0');borde.addColorStop(.14,'#fff');
  borde.addColorStop(.86,'#fff');borde.addColorStop(1,'#fff0');
  g.globalCompositeOperation='destination-in';g.fillStyle=borde;g.fillRect(0,0,512,80);
  return banco=cv
 }
 function velo(color,opacidad,h=H){
  if(opacidad<=0)return;
  ctx.globalAlpha=opacidad;ctx.fillStyle=color;ctx.fillRect(0,0,W,h)
 }
 function astro(x,y,r,halo,luna){
  ctx.save();ctx.translate(x,y);ctx.fillStyle=halo;
  const a=Math.min(W,H)*.234;
  ctx.fillRect(-a,-a,2*a,2*a);
  oval(ctx,0,0,r,r,luna?'#fff7d7':'#fff6bd');
  if(luna){
   oval(ctx,r*.37,-r*.33,r*.19,r*.18,'#ebdfa6');
   oval(ctx,r*.51,r*.1,r*.09,r*.09,'#ebdfa6');
   oval(ctx,-r*.32,r*.49,r*.14,r*.12,'#f3e9bf')
  }
  ctx.restore()
 }
 function cielo(l,visible,nube){
  const c=preparar();
  if(!visible)return;
  if(!l){
   ctx.save();ctx.globalAlpha=1-nube;astro(W*.74,H*.19,c.r,c.claro,false);ctx.restore();
   nublar(c,nube,0,visible);return
  }
  ctx.save();
  velo(c.amanecer,l.alba*.79,Math.min(c.alto,visible));
  velo(c.atardecer,l.tarde*.91,Math.min(c.alto,visible));
  velo(c.azul,l.noche*.98,Math.min(c.alto,visible));
  const quieto=datos.reducir;
  if(l.noche>0){
   ctx.globalAlpha=l.noche*(1-.91*nube);
   for(const [x,y,r] of estrellas)oval(ctx,x*W,H*y,r,r,'#fff8d4');
   const u=quieto?.25:smoothstep(42,82,l.t);
   astro(W*(.78-.56*u),H*(.142-.068*Math.sin(Math.PI*u))-cam.y*.12,c.r*.72,c.luna,true)
  }
  if(l.sol>0&&nube<1){
   ctx.globalAlpha=l.sol*(1-nube);
   const u=quieto?.12:l.t>=78?0:smoothstep(0,42,l.t);
   astro(W*(.76-.54*u),H*(.152-.079*Math.sin(Math.PI*u))-cam.y*.14,c.r,c.claro,false)
  }
  ctx.restore();
  nublar(c,nube,l.noche,visible)
 }
 function nublar(c,nube,noche,visible){
  if(!nube)return;
  ctx.save();velo(c.nublado,nube*.61*(1-.79*noche),Math.min(c.alto,visible));ctx.restore()
 }
 const diaFijo={alba:0,noche:0,tarde:0};
 function aire(l,nube,t){
  const c=colores;
  l=l||diaFijo;
  ctx.save();
  suelo(c,l,nube);
  // Más humedad junto al robledal y en la turbera, sin saltos en sus límites.
  const x=estado.x,bosque=1-smoothstep(20,48,x);
  const turbera=smoothstep(94,110,x)*(1-smoothstep(132,148,x));
  const humedad=.32+.35*bosque+.68*turbera;
  const viento=datos.reducir?0:Math.sin(TAU*t/CICLO_LIBRE)*H*.062;
  const fuerza=Math.min(1,(l.alba*.84+l.tarde*.35+l.noche*.17+(l===diaFijo?0:.048))*humedad+nube*.46);
  if(fuerza>.01){
   const f=niebla(),w=Math.max(W*.94,H*.91),h=Math.min(.18*H,w*.18);
   for(let i=0;i<2;i++){
    const y=i?H*.41-cam.y*.21:H*.222-cam.y*.48;
    if(y+h/2<0)continue;
    const dx=i?cam.x*.57+viento*.52+w*.46:cam.x*.36+viento;
    ctx.globalAlpha=fuerza*(i?.48:1);
    const paso=w*.86;
    for(let b=-((dx%paso+paso)%paso)-paso;b<W;b+=paso)if(b+w>0)ctx.drawImage(f,b,y-h/2,w,h)
   }
   if(turbera>0){
    const a=zonaCharcaCerro();
    if(a.cy-a.b<H+a.h&&a.cy>0&&a.cx>-a.w&&a.cx<W+a.w){
     ctx.globalAlpha=fuerza*.56*turbera;
     ctx.drawImage(f,a.cx-a.w*.64+viento*.28,a.cy-a.b-a.h*.16,a.w*1.25,a.h*.45)
    }
   }
  }
  ctx.restore()
 }
 function noche(l){
  // Segundo plano más oscuro, una luz suave sobre las figuras del primer plano.
  ctx.save();
  const y=Math.round((H*.145-cam.y*.68)*dpr)/dpr,h=Math.ceil(H*.11*dpr)/dpr;
  ctx.globalAlpha=l.noche*.245;
  if(y+h>0){
   ctx.save();ctx.translate(0,y);ctx.fillStyle=colores.horizonte;
   ctx.fillRect(0,0,W,h);ctx.restore()
  }
  ctx.fillStyle='#132e52';ctx.fillRect(0,y+h,W,H-y-h);
  ctx.globalAlpha=l.noche;ctx.fillStyle=colores.penumbra;ctx.fillRect(0,H*.83,W,H*.17);
  if(!datos.reducir){
   const t=l.t;
   for(let i=0;i<bichitos.length;i++){
    const [u,v]=bichitos[i],x=u*W+S*4*Math.sin(t+i),y=v*H+S*8*Math.cos(t*.8+i);
    if(y<Y(12)||Math.abs(x-X(estado.x))<42*S&&Math.abs(y-Y(estado.y)+28*S)<42*S)continue;
    ctx.globalAlpha=l.noche*(.55+.33*Math.sin(i+1.35*t));
    oval(ctx,x,y,5*S,5*S,'#edff8933');oval(ctx,x,y,1.65*S,1.65*S,'#fff5a7')
   }
  }
  ctx.restore()
 }
 return {cielo,aire,noche}
})();

function pintar(){
 if(!listo)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const cerro=juega&&libre&&enCerro();
 // El suelo del Cerro cubre desde la primera fila de la pradera. Se dejan
 // cuatro píxeles de margen para el filtrado de las teselas en sus bordes.
 // La última fila del terreno queda a medio cubrir en su tesela: con la cámara al fondo del mundo el fondo sigue
 // entero debajo, como antes, para no dejar ver por esa fila lo que quedó del cuadro anterior.
 const suelo=mosaico.grupos.find(gr=>gr.f===1);
 const base=cerro&&suelo&&suelo.alto-cam.y>=H+4&&mosaico.base;
 const visible=base?clamp(inicioSuelo(base)-cam.y+4,0,H):H;
 if(visible===H)ctx.drawImage(fondo,0,0,W,H);
 // Un recorte en píxeles enteros del lienzo, no un rectángulo de origen: el fondo se muestrea y se funde en su borde
 // derecho igual que entero, también con densidades no enteras.
 else if(visible>0){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(0,0,canvas.width,Math.ceil(visible*dpr));ctx.clip();
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.drawImage(fondo,0,0,W,H);ctx.restore()
 }
 const luz=cerro&&datos.ciclo?luzDelCerro(tiempoLibre):null;
 const clima=cerro&&datos.lluvia&&!datos.reducir?climaDelCerro(tiempoLibre%CICLO_LIBRE,diaDelCerro(),estado.x):null;
 const viento=cerro&&datos.viento&&!datos.reducir?brisaCerro.actualizar(tiempoLibre,clima):null;
 const nube=clima?.nube||0;
 if(cerro)luzCerro.cielo(luz,visible,nube);
 if(mundoGrande()&&mosaico.grupos.length)dibujarMosaico(ctx,visible);
 if(cerro)pintarMatas(viento);
 if(luz||nube)luzCerro.aire(luz,nube,luz?.t??clima.t);
 if(clima)lluviaCerro.caer(clima);
 capasDinamicas(0,100);
 if(juega)partida(viento);else{portada();capasDinamicas(100,210)}
 if(!clima?.gotas)capasDinamicas(210,220);
 else if(clima.gotas<.35){
  ctx.save();ctx.globalAlpha=1-smoothstep(0,.35,clima.gotas);
  capasDinamicas(210,220);ctx.restore()
 }
 // El marco de helechos ocupa solo el extremo inferior de esta escena.
 if(cerro)ctx.drawImage(borde,0,borde.height*.80,borde.width,borde.height*.20,0,H*.80,W,H*.20);
 else ctx.drawImage(borde,0,0,W,H);
 if(cerro)brisaCerro.frente(viento);
 capasDinamicas(220,Infinity);
 if(clima)lluviaCerro.rocio(clima);
 if(luz&&luz.noche>0)luzCerro.noche(luz)
}

