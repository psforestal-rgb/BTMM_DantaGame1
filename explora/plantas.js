/* Dibujos originales de campo. El mismo trazo se usa en el mundo y en las fichas. */
const formas=new Map();
const TAU=2*Math.PI;
function oval(g,x,y,w,h,c,line='',lw=1,angle=0){
 g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=c;g.fill();
 if(line){g.strokeStyle=line;g.lineWidth=lw;g.stroke()}
}
function linea(g,x,y,a,b,c,n){
 g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=n;g.stroke()
}
function trazo(g,d,c,line='',lw=1){
 const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}
 if(line){g.strokeStyle=line;g.lineWidth=lw;g.stroke(p)}
}
function semillaAzar(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function dibujo(k){
 if(formas.has(k))return formas.get(k);
 const c=document.createElement('canvas');c.width=480;c.height=360;
 const g=c.getContext('2d');g.setTransform(3,0,0,3,240,338);g.lineJoin=g.lineCap='round';
 const rnd=semillaAzar(871),tinta='#294c3b',verde='#55944e',luz='#98bd56',fondo='#4a7755';
 function rama(x,y,a,b,w=3,t='#87b451',l=tinta){
  linea(g,x,y,a,b,l,w+2);linea(g,x,y,a,b,t,w)
 }
 function hoja(x,y,dx,dy,w,color,borde=tinta,veta=true,diente=false){
  g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
  const d=Math.hypot(dx,dy);
  const p=new Path2D();p.moveTo(0,0);
  if(diente){
   for(const j of [1,-1])for(let i=1;i<=8;i++){
    const q=j===1?i/8:1-i/8;
    p.lineTo(d*q,j*Math.sin(q*Math.PI)*w);
    if(i<8)p.lineTo(d*(q-j*.06),j*w*Math.sin(q*Math.PI)*.77)
   }
  }else{
   p.bezierCurveTo(d*.18,-w*1.15,d*.6,-w*1.2,d,0);
   p.bezierCurveTo(d*.58,w*.92,d*.22,w*.95,0,0)
  }
  p.closePath();g.fillStyle=color;g.fill(p);g.strokeStyle=borde;g.lineWidth=Math.min(w*.125,1.2);g.stroke(p);
  if(veta)linea(g,0,0,d*.81,0,'#dae68c',Math.min(w*.18,1.35));g.restore()
 }
 function cabezuela(x,y,r,tilt){
  g.save();g.translate(x,y);g.rotate(tilt);g.scale(r,r*.82);
  for(let i=0;i<8;i++){
   g.rotate(TAU/8);
   trazo(g,'M-2 0 Q-9 -7 -4 -14 Q0 -17 4 -14 Q9 -7 2 0Z',i%2?'#f5bbec':'#e6a1dd','#673e65',1.3);
   linea(g,0,-3,0,-10,'#bf6fac',.88);
  }
  oval(g,0,0,5,5,'#ffbd48','#91543e',1.2);oval(g,-1,-1,2.8,2.3,'#ffe59b');g.restore()
 }
 if(k==='dalia'||k==='dalia2'||k==='hojas'){
  const f=k==='dalia2'?-1:1;g.scale(f,1);
  rama(-3,0,1,-64,5,'#93b651');rama(1,-64,4,-87);
  rama(1,-56,-21,-78);rama(0,-53,25,-69);
  for(const al of [0,1])for(const dir of [-1,1]){
   const ox=-2+al,oy=-15-al*26,bx=dir*(28-al*7),by=oy-16;
   rama(ox,oy,bx,by,1.8);
   for(let j=0;j<2;j++){
    const a=.36+j*.42,x=ox+(bx-ox)*a,y=oy-16*a;
    hoja(x,y,dir*(6+j*1.6),-17+al*4,5.7,j?luz:verde,tinta,true,true);
    hoja(x,y,dir*15,6,6.4,j?verde:fondo,tinta,true,true)
   }
   hoja(bx,by,dir*17,-7,7.6,luz,tinta,true,true)
  }
  if(k!=='hojas'){
   cabezuela(-21,-77,.91,.18);cabezuela(4,-89,1.18,-.1);
   if(k==='dalia')cabezuela(26,-69,.86,.46);else oval(g,25,-69,5,8,'#c174aa',tinta,1.6,.48)
  }
 }else if(k==='bambu'||k==='mordido'){
  for(let i=-3;i<=3;i++){
   const x=i*5.5,top=-40-rnd()*27+Math.abs(i)*4,ax=x*1.82,ay=top+(k==='mordido'&&i===0?24:0);
   rama(x,-1,ax,ay,2.4,'#deb556','#565038');
   for(const t of [.27,.56,.84]){const a=x+(ax-x)*t;linea(g,a-2.2,t*ay,a+2.2,t*ay,'#76583c',1.5)}
   for(let j=0;j<5;j++){
    const angle=(j-2)*.31+i*.115,len=24+rnd()*17;
    hoja(ax+(x-ax)*.1,ay+j*2,Math.sin(angle)*len,-Math.cos(angle)*len,3.7+rnd()*1.7,['#76a264','#498c71','#91b76d','#92bd83','#5b9368'][(i+3+j)%5],'#284d46')
   }
   if(i%2===0)for(let j=-1;j<=1;j++)hoja(x*1.2,-12,j*16+i*3,-28+rnd()*9,4.3,'#9abc62')
  }
 }else if(k==='puya'||k==='roseta'){
  if(k==='puya'){
   rama(0,-18,2,-92,4,'#a08c4c');
   for(let j=0;j<10;j++){
    const x=j%2?1:-1;hoja(2,-60-j*4,x*(11-j*.52),-8,4.3,'#74945d');
    oval(g,2+x*(10-j*.53),-67-j*4,3,5,'#7399d8','#384966',1.2,x*.6)
   }
  }
  for(let j=0;j<3;j++){
   for(let i=-4;i<=4;i++){
    const angle=i*(.34+j*.063),len=46+rnd()*12-j*10;
    const dx=Math.sin(angle)*len,dy=-Math.cos(angle)*len;
    const y=-12+j*2;
    hoja(i*1.8,y,dx,dy,6.8,['#3a806d','#68a784','#9fbe70'][j],'#214e45',true,true)
   }
  }
 }else if(k==='bayas'||k==='arbusto'){
  for(const i of [-1,1,0]){
   const x=i*8,dx=i*27,dy=-82+Math.abs(i)*14;
   rama(x,-2,x+dx,dy,3,'#966440','#593d35');
   for(let j=1;j<=8;j++){
    const t=j/8,a=x+dx*t,b=t*dy,s=j%2?1:-1;
    hoja(a,b,s*(14+rnd()*9),-10,8,rnd()>.42?verde:'#8bb74d',tinta,true,true);
    if(k==='bayas'&&[3,6].includes(j)){
     for(let l=0;l<3;l++){
      const u=a+s*10+l*5-5,v=b+4+(l%2)*6;
      linea(g,a,b-1,u,v,'#71402f',1.5);
      oval(g,u,v,5.1,5.6,l===0?'#db5a53':'#4c477c','#412d4d',1.2);
      oval(g,u-1.7,v-2,1.5,1,'#fce2c3')
     }
    }
   }
  }
 }else if(k==='musgo'){
  for(let j=0;j<3;j++){
   const x=[0,-24,25][j],y=[-35,-19,-15][j];
   oval(g,x,y+6,31,18,'#74974d',tinta,2);
   for(let i=0;i<40;i++){
    const a=rnd()*TAU,r=Math.sqrt(rnd());
    const u=x+r*Math.cos(a)*25,v=y+r*Math.sin(a)*12;
    oval(g,u,v,6,5,['#dbcf67','#a4bb4f','#90b44e','#b9ca65'][i%4]);
    linea(g,u-2,v-2,u+1,v+1,'#e8da8c',1)
   }
  }
 }else if(k==='bellota'||k==='hoja'){
  g.save();g.translate(k==='hoja'?-31:-1,k==='hoja'?-14:-39);g.scale(k==='hoja'?1.4:.86,k==='hoja'?1.4:.86);
  hoja(0,0,53,-54,22,'#789e46',tinta,true);
  for(let i=1;i<6;i++)for(let j of [-1,1]){
   let a=i*7.3,b=Math.sin(i/6*Math.PI)*11;linea(g,a,-a,a+b*j+5,-a+b*j-5,'#ced872',1.1)
  }g.restore();
  if(k==='bellota'){
   g.save();g.translate(-6,-29);g.rotate(.52);
   trazo(g,'M-18 -11 Q-23 15 0 29 Q21 18 18 -11Z','#ce8545','#593e34',2.6);
   oval(g,-9,4,4,10,'#efb777','','',.17);rama(0,-19,-3,-34,4,'#c79154','#543531');
   trazo(g,'M-23 -6 C-24 -33 24 -33 23 -6 Q1 -1 -23 -6Z','#855037','#553630',2.8);
   for(let j=0;j<2;j++)for(let i=-2;i<=2;i++)oval(g,i*7+j*2,-10-j*6,2.6,2,'#c18a58');
   g.restore()
  }
 }else if(k==='brote'){
  rama(0,0,1,-39,4);hoja(1,-32,-34,-22,14,luz);hoja(1,-36,26,-32,14,verde);oval(g,1,-2,20,4,'#866445')
 }else if(k==='semilla'){
  for(let j=0;j<3;j++)oval(g,(j-1)*19,-14-(j%2)*12,10,16,'#c69455','#5a432f',2.3,.65-j*.5)
 }else if(k==='agua'){
  oval(g,0,-28,61,28,'#428b97','#386865',2);oval(g,1,-24,53,21,'#7bcdd0');
  for(let i=0;i<3;i++){linea(g,-23+i*13,-36+i*10,1+i*13,-36+i*10,'#e2f6ec',2)}
 }else if(k==='paso'){
  trazo(g,'M-63 -3 L-59 -53 Q-47 -80 0 -80 Q47 -80 59 -53 L63 -3Z','#92aa7e','#254b46',3);
  trazo(g,'M-39 -3 L-39 -34 A39 39 0 0 1 39 -34 L39 -3Z','#214b49','#ded9ae',6);
  trazo(g,'M-31 -2 L-11 -24 Q0 -33 11 -24 L31 -2Z','#dab278');
  for(let i=-1;i<=1;i++)hoja(i*28,-73,i*16,-18,7,luz)
 }else if(k==='torreTelecomunicaciones'){
  // Provisional hasta integrar el WebP del PR de arte (misma clave): torre de celosía roja y blanca con antenas.
  for(const [y0,y1,c] of [[0,-25,'#e2584d'],[-25,-50,'#fbf6ea'],[-50,-75,'#e2584d'],[-75,-100,'#fbf6ea']]){
   const w0=15-(-y0)*.1,w1=15-(-y1)*.1;
   trazo(g,`M${-w0} ${y0} L${-w1} ${y1} L${w1} ${y1} L${w0} ${y0}Z`,'',tinta,1.6);
   linea(g,-w0,y0,w1,y1,c==='#e2584d'?'#c2453c':'#d8d2c0',2.4);linea(g,w0,y0,-w1,y1,c==='#e2584d'?'#c2453c':'#d8d2c0',2.4);
   linea(g,-w0,y0,-w1,y1,c,3.2);linea(g,w0,y0,w1,y1,c,3.2);linea(g,-w1,y1,w1,y1,tinta,1.4)
  }
  linea(g,0,-100,0,-110,tinta,2.2);oval(g,0,-111,2,2,'#e2584d');
  for(const s of [-1,1]){oval(g,s*9,-86,4.5,6,'#f2efe6',tinta,1.3);linea(g,s*5,-86,s*3,-86,tinta,1.4)}
  for(const s of [-1,1])trazo(g,`M${s*5} -68 h${s*3} v-9 h${-s*3}Z`,'#d8d2c0',tinta,1.2)
 }else if(k==='casaPoblado'){
  // Provisional hasta integrar el WebP del PR de arte (misma clave): casa de techo rojo con jardineras.
  trazo(g,'M-58 0 L-58 -50 L58 -50 L58 0Z','#f6ecd0',tinta,2.4);
  trazo(g,'M-68 -48 L0 -92 L68 -48Z','#d4554a',tinta,2.6);
  linea(g,-50,-56,50,-56,'#b8443b',2);linea(g,-30,-70,30,-70,'#b8443b',2);
  trazo(g,'M-10 0 L-10 -32 L10 -32 L10 0Z','#8b5e3c',tinta,2);oval(g,6,-16,1.4,1.4,'#f6d36b');
  for(const s of [-1,1]){
   trazo(g,`M${s*24-11} -24 h22 v-16 h-22Z`,'#a9dcef',tinta,2);linea(g,s*24,-24,s*24,-40,tinta,1.4);
   trazo(g,`M${s*24-13} -22 h26 v6 h-26Z`,'#9b6b45',tinta,1.6);
   for(let j=0;j<3;j++)oval(g,s*24-8+j*8,-24,3.2,3.2,['#f5bbec','#ffde8a','#f87868'][j],tinta,.8)
  }
 }else if(k==='barro'){
  // Barro limpio de la turbera, sin huellas dibujadas: las de Detectives del barro van en su propia capa.
  oval(g,0,-24,62,25,'#7e6142','#4f3d2c',2.4);oval(g,-6,-27,47,16,'#957352');
  oval(g,14,-31,20,6,'#b39673');oval(g,-26,-19,6,3.2,'#6b5139');oval(g,31,-17,4.4,2.6,'#6b5139');
  for(const s of [-1,1])for(let i=0;i<4;i++)oval(g,s*(56+i*3),-30+i*6,7,5,['#90b44e','#a4bb4f','#74974d','#b9ca65'][i])
 }else if(k==='huella'){
  oval(g,0,-26,23,16,'#996240','#65382d',2);
  for(let i=-1;i<=1;i++)oval(g,i*23,-53+Math.abs(i)*9,8,14,'#996240','#633e2c',2,i*.57)
 }
 formas.set(k,c);return c
}
