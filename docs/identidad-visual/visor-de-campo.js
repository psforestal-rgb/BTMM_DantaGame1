/* Maqueta de composición. Lienzo lógico de 960 × 600. Pasar los dibujos originales
   y quetzal.posar. La foto se obtiene al repetir la toma sin dibujar el visor. */
function cuadernoDeCampo(A, ave) {
 const objetivos = [
  {id:'colibri', nombre:'Colibrí', lugar:'En la flor', x:303,y:263,w:220,h:166, z:1.75,
   espera:'El colibrí está buscando la flor.', listo:'¡Está tomando néctar!'},
  {id:'quetzal', nombre:'Quetzal', lugar:'Entre los robles',x:650,y:266,w:190,h:214,z:1.5,
   espera:'Esperá a que gire la cabeza.', listo:'¡Se ve de perfil, con las plumas enteras!'},
  {id:'danta', nombre:'Danta', lugar:'Un baño en la poza',x:377,y:342,w:296,h:218,z:1.5,
   espera:'Esperá el chapuzón.', listo:'¡Está salpicando agua!'}
 ];
 const limite=(n,a,b)=>Math.max(a,Math.min(n,b));
 const fase=t=>(t%6+6)%6;
 const momento=t=>fase(t)>=2.25 && fase(t)<=5.75;
 const curva=t=>(1-Math.cos(Math.PI*limite(t,0,1)))/2;
 function encuadre(v){
  const o=objetivos[v.i], z=limite(v.z,1,2.5);
  const x=limite(v.x,480/z-18,978-480/z),y=limite(v.y,300/z-18,618-300/z);
  return {i:v.i,x,y,z,t:v.t};
 }
 function evaluar(v,peques){
  const o=objetivos[v.i], dx=Math.abs(o.x-v.x)*v.z, dy=Math.abs(o.y-v.y)*v.z;
  if(v.z<(peques?1.25:o.z))return {guia:'Usá el zoom para ver mejor.'};
  if(dx+o.w*v.z/2>455 || dy+o.h*v.z/2>284)
   return {guia:'Dejá espacio alrededor. Centrá o alejá el zoom.'};
  if(dx>(peques?188:116) || dy>(peques?123:78))
   return {guia:'Tocá al animal para centrarlo.'};
  if(!momento(v.t))return {guia:o.espera,espera:true};
  return {guia:o.listo,lista:true}
 }
 function elipse(g,x,y,rx,ry,c,rot=0){
  g.beginPath();g.ellipse(x,y,rx,ry,rot,0,2*Math.PI);g.fillStyle=c;g.fill()
 }
 function trazo(g,d,color,grosor,relleno){
  const p=new Path2D(d);
  if(relleno){g.fillStyle=relleno;g.fill(p)}
  if(color){g.lineWidth=grosor;g.strokeStyle=color;g.stroke(p)}
 }
 function vertical(g,a,b,colores){
  const f=g.createLinearGradient(0,a,0,b);
  colores.forEach((c,i)=>f.addColorStop(i/(colores.length-1),c));return f
 }
 function hoja(g,x,y,r,s,c='#70a843'){
  g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);
  trazo(g,'M0 0 Q-9 -22 22 -36 Q28 -2 0 0Z','#204e35',2.6,c);
  trazo(g,'M0 0 Q8 -12 17 -27','#e1ed83',1.7);g.restore()
 }
 function helecho(g,x,y,s,r){
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(r);
  trazo(g,'M0 0 Q-7 -95 33 -147','#275739',6);
  trazo(g,'M0 0 Q-7 -95 33 -147','#bacc56',2.5);
  for(let i=1;i<11;i++){
   const q=i/11,c=i>7?'#a4c650':(i>4?'#6aab50':'#438859');
   for(const signo of [-1,1]){
    g.save();g.translate(47*q*q-14*q,43*q*q-190*q);g.rotate(.52*q);g.scale(signo,1);
    hoja(g,0,0,.65-.36*q,1-.62*q,c);g.restore()
   }
  }
  g.restore()
 }
 function fondo(g,i){
  const esCanto=i===-1,offset=[235,0,420,210][i+1],sol=esCanto?473:i===0?632:i===1?318:580;
  g.save();g.lineJoin=g.lineCap='round';
  g.fillStyle='#cadaad';g.fillRect(-30,-30,1020,660);
  g.drawImage(A.cielo,-80,-240,1120,670);
  g.fillStyle=vertical(g,-10,375,esCanto?['#3654813d','#f99f6266','#ffe097bd']:['#6fcbe130','#ffecbb33','#fff4c9ac']);
  g.fillRect(-30,-30,1020,480);
  const y=esCanto?150:120;
  const luz=g.createRadialGradient(sol,y,36,sol,y,242);
  luz.addColorStop(0,'#fffadaed');luz.addColorStop(.42,'#ffeab16b');luz.addColorStop(1,'#ffdd7300');
  elipse(g,sol,y,242,242,luz);elipse(g,sol,y,esCanto?49:36,esCanto?49:36,'#fffce8');
  g.drawImage(A.lejania,-80-offset,117,1540,372);
  g.fillStyle=vertical(g,140,435,['#fff7d700',esCanto?'#ffe5b7ad':'#ffffe67d','#9dcbb8']);g.fillRect(-30,130,1020,365);
  g.drawImage(A.cerros,-490+offset,234,1536,288);
  g.fillStyle=vertical(g,225,473,['#ffe8bd00','#ddebcc77','#b6d8bf']);g.fillRect(-30,225,1020,282);
  g.drawImage(A.arboleda,-55-offset,284,1520,190);
  g.fillStyle=vertical(g,344,471,['#fffcd400','#d8edb333','#96ad50']);g.fillRect(-30,344,1020,142);
  g.drawImage(A.pasto,-30,441,522,360);g.drawImage(A.pasto,492,441,522,360);
  g.drawImage(A.sotobosque,-40-offset,387,1475,114);
  g.drawImage(A['roble-adulto'],i===0?650:10,98,294,415);
  g.drawImage(A['roble-veterano'],-599,-185,884,713);
  g.save();g.translate(960,0);g.scale(-1,1);
  g.drawImage(A['roble-veterano'],-586,-128,828,668);g.restore();
  g.fillStyle=vertical(g,400,640,['#1a532d00','#163f2b4a','#113633ca']);g.fillRect(-30,400,1020,250);
  for(const [x,s] of [[-10,1],[104,1],[912,-1],[1010,-1]]){
   g.save();g.translate(x,615);g.scale(s,1);
   helecho(g,0,0,1.25,.4);helecho(g,15,-10,1.46,-.57);helecho(g,20,0,1.07,.94);g.restore()
  }
  if(i===2){
   elipse(g,462,525,348,145,'#5d7136');
   elipse(g,462,532,337,145,'#c2b976');
   elipse(g,462,541,333,146,vertical(g,390,640,['#5c9d82','#7ac4bb','#377a7f']));
   for(let a=0;a<31;a++){
    const x=231+(a*211)%447,y=431+(a*77)%198;
    elipse(g,x,y,8+(a*13)%26,1.5,a%3?'#e5ffe690':'#175d6740')
   }
   for(const [x,y,w] of [[685,437,38],[731,461,29],[182,474,41],[212,490,18],[827,499,51]]){
    elipse(g,x,y+5,w+4,w*.38,'#315c53');elipse(g,x,y,w,w*.54,'#6c7968');
    elipse(g,x-3,y-w*.24,w*.79,w*.27,'#a4aa75')
   }
  }
  g.restore()
 }
 function flor(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(.28);
  trazo(g,'M2 -41 Q-13 -35 -9 -17 Q-16 5 -3 9 Q14 8 14 -10 Q10 -31 2 -41Z','#713054',3,'#9b2f72');
  for(let j=-1;j<=1;j++){
   trazo(g,'M0 -16 Q'+(j*13)+' 12 '+(j*10-5)+' '+(20-4*j*j),'#c42c58',2.8);
   elipse(g,j*10-5,20-4*j*j,3.2,4,'#ffcb42')
  }
  trazo(g,'M-2 -62 Q-11 -30 -37 -25 Q-17 -19 -4 -31 Q-12 -9 1 0 Q10 -13 7 -33 Q18 -16 38 -19 Q18 -32 4 -62Z','#9f2943',3,'#ed464e');
  trazo(g,'M-3 -52 Q-8 -35 -25 -29 M1 -40 Q-1 -21 1 -13','#ff9f72',3.8);
  elipse(g,2,-67,7,9,'#487841');g.restore()
 }
 function fucsia(g){
  trazo(g,'M446 122 Q578 43 776 145 Q810 146 996 40','#254e35',13);
  trazo(g,'M446 119 Q578 40 776 142 Q810 143 996 37','#6c923d',6);
  for(const [x,y,a,s] of [[467,109,-1.6,1.58],[482,98,-.4,1.6],[526,93,.87,1.36],[586,88,-.8,1.74],[630,94,.2,2.02],[693,111,1.52,1.89],[741,134,-1,1.75],[804,134,.47,2],[837,123,-.72,1.8]])hoja(g,x,y,a,s);
  for(const [x,y,s,px,py] of [[405,230,1.02,458,116],[508,207,.76,508,95],[775,264,1.25,804,134],[847,198,.64,854,120]]){
   trazo(g,'M'+px+' '+py+' Q'+(x+26*s)+' '+(py+3)+' '+(x+20*s)+' '+(y-64*s),'#416e35',4);flor(g,x,y,s)
  }
 }
 function fauna(g,i,t,quieto){
  const p=fase(t), cerca=curva((p-.7)/1.55)*(1-curva((p-5.75)/.95));
  const toma=p<.7?1-curva((p+.25)/.95):cerca;
  if(i===0){
   fucsia(g);
   const baja=!quieto && Math.sin(33*t)<-.18, im=baja?A.hum2:A.hum1;
   const x=397-(1-toma)*(85+17*Math.sin(t*2.4)), y=244+(1-toma)*(45+15*Math.sin(4*t))+(quieto?0:1.6*Math.sin(7*t));
   g.drawImage(im,x-230*.84,y-(baja?60:44)*.84,im.width*.84,im.height*.84)
  }else if(i===1){
   const q=quieto?5:3.52+toma*1.36+.19*Math.sin(t*2.5);
   ave.posar(g,640,265,196,q,1000);
  }else if(i===2){
   const u=quieto?3.1:t;
   elipse(g,375,445,147,16,'#2c66658a');
   g.save();g.beginPath();g.rect(164,172,445,266);g.clip();
   g.drawImage(A.danta,224,227+8*toma+2*Math.sin(3*u),302,302*320/416);g.restore();
   for(let j=0;j<3;j++){
    g.beginPath();g.ellipse(380,436+j*3,130+15*j+6*Math.sin(5*u-j),6+5*j,0,-.13,Math.PI+.14);
    g.strokeStyle=j%2?'#51a699':'#e2ffea';g.lineWidth=3;g.stroke()
   }
   if(toma>.02)for(let j=0;j<19;j++){
    const q=(u*1.25+j*.373)%1, dir=j%4?1:-1;
    const x=(dir>0?476:265)+dir*(15+q*(37+(j*19)%49)),y=438-4*q*(1-q)*(45+(j*47)%67)*toma;
    elipse(g,x,y,3+j%3,7+j%4,'#e2fffa',dir*(1-q*2));elipse(g,x+1,y,2.3,4.3,'#8bcfcd')
   }
  }else{
   trazo(g,'M-30 308 Q99 287 181 285 Q220 286 243 285','#493827',19);
   trazo(g,'M-30 305 Q99 284 181 282 Q220 283 243 282','#a57746',10);
   hoja(g,99,285,-1.38,1.25);hoja(g,111,284,.03,.86);
   g.drawImage(A.jilguero,136,128,236,215);
   ave.posar(g,684,290,264,quieto?4.8:t,1000)
  }
 }
 function pintar(g,v,base,quieto=false){
  g.save();g.scale(g.canvas.width/960,g.canvas.height/600);
  g.translate(480,300);g.scale(v.z,v.z);g.translate(-v.x,-v.y);
  g.lineJoin='round';g.lineCap='round';
  if(base) g.drawImage(base,-30,-30,1020,660);else fondo(g,v.i);
  fauna(g,v.i,v.t,quieto);
  g.restore()
 }
 function visor(g,ok){
  g.save();g.scale(g.canvas.width/960,g.canvas.height/600);g.lineCap='round';
  g.strokeStyle=ok?'#daf853':'#fffdf0';g.lineWidth=6;g.shadowColor='#002916';g.shadowBlur=5;
  for(const x of [-1,1])for(const y of [-1,1]){
   g.save();g.translate(480,300);g.scale(x,y);
   g.beginPath();g.moveTo(302,243);g.lineTo(386,243);g.lineTo(386,165);g.stroke();
   g.lineWidth=4;g.beginPath();g.moveTo(39,72);g.lineTo(72,72);g.lineTo(72,39);g.stroke();g.restore()
  }
  g.restore()
 }
 return {objetivos,encuadre,evaluar,fondo,pintar,visor,momento}
}
