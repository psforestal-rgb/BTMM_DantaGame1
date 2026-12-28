function smoothstep(a,b,v){const n=Math.max(0,Math.min(1,(v-a)/(b-a)));return n*n*(3-2*n)}
function oval(g,x,y,rx,ry,c,s,w=1,r=0){
 g.beginPath();g.ellipse(x,y,rx,ry,r,0,2*Math.PI);g.fillStyle=c;g.fill();if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}
}
function viaje(cv,A,M){
 const g=cv.getContext('2d'), red=corredorLibre(),{plano,hitos}=red;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+t*(b-a),tau=Math.PI*2;
 const crear=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const sp=crear(A.danta.width,A.danta.height);sp.getContext('2d').drawImage(A.danta,0,0);
 const actor=protagonista(cv,sp);
 const p=red.restaurar(),cam={x:79,y:36},px=21.5,py=6.55;
 let ancho,alto,z,base,origen,cuadro,quieto=false,destino=null,espera=false,vehiculo=null,omitido=false,anim=0;
 let aviso=()=>{},cambio=()=>{};
 const X=x=>(x-origen)*px,Y=y=>base+y*py;
 function tam(){
  z=Math.min(cv.width/386,cv.height/(cv.width>cv.height?605:755));
  ancho=cv.width/z;alto=cv.height/z;
  if(ancho>1680){ancho=1680;z=cv.width/ancho;alto=cv.height/z}
  proyectar()
 }
 function proyectar(){
  origen=clamp(cam.x-ancho/px*.5,-3.4,263.4-ancho/px);
  base=Math.min(alto*.355,alto*.74-py*cam.y);
  cuadro=[origen-15,origen+ancho/px+15]
 }
 function restaurar(r){
  Object.assign(p,red.restaurar(r));cam.x=p.x;cam.y=p.y;destino=null;espera=false;anim=quieto?1.8:p.t;
  vehiculo=red.vehiculo(p.t);omitido=!!vehiculo&&p.x>87.9&&p.x<92.5;if(omitido)vehiculo=null;
  proyectar()
 }
 function ir(x,y){destino={x:clamp(x,0,260),y:clamp(y,10.5,100)}}
 function tocar(u,v){ir(origen+u*ancho/px,(v*alto-base)/py)}
 function paso(dt,jx=0,jy=0){
  if(dt<=0)return;
  p.t+=dt;p.reloj=(p.reloj+dt/15)%24;anim=quieto?1.8:p.t;
  const carro=red.vehiculo(p.t);
  if(!carro){vehiculo=null;omitido=false}
  else if(!omitido){if(p.x>87.9&&p.x<92.5)omitido=true;else vehiculo=carro}
  let metros=dt*147,a=jx,b=jy;
  if(a||b)destino=null;
  if(destino){
   a=(destino.x-p.x)*px;b=(destino.y-p.y)*py;
   const largo=Math.hypot(a,b);
   if(largo<.01){destino=null;a=b=0}
   else{a/=largo;b/=largo;metros=Math.min(metros,largo)}
  }else{const r=Math.max(1,Math.hypot(a,b));a/=r;b/=r}
  const r=red.mover(p,a*metros/px,b*metros/py,!!vehiculo);
  if(r.esperar&&!espera)aviso('Viene un carro por el camino. Esperá en la orilla.');
  espera=r.esperar;
  if(r.entra)aviso('¡Un baño en la charca!');
  if(r.cambio)cambio(red.indice(p.x));

  actor.mover(dt,r.paso[0]*px,r.paso[1]*py,quieto,r.sacudir);
  if(quieto){
   if(Math.abs(p.x-cam.x)*px>ancho*.32)cam.x=p.x;
   if(Math.abs(p.y-cam.y)*py>alto*.13)cam.y=p.y
  }else{
   cam.x=lerp(cam.x,p.x,1-Math.exp(-dt*6.5));cam.y=lerp(cam.y,p.y,1-Math.exp(-dt*7))
  }
  proyectar()
 }
 function grad(y,y2,...cs){let f=g.createLinearGradient(0,y,0,y2);cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));return f}
 function imagen(k,x,y,h,flip=false,frame=4,ancla){
  const im=A[k],ref=M[k];if(!im)return;
  const col=ref.hoja?.columnas||1,fil=ref.hoja?2:1,w=im.width/col,H=im.height/fil,W=w*h/H;
  if(x+W<0||x-W>ancho||y+h<0||y-h>alto)return;
  const [ax,ay]=ancla||ref.ancla||[.5,1];
  g.save();g.translate(x,y);if(flip)g.scale(-1,1);
  g.drawImage(im,ref.hoja?(frame%col)*w:0,ref.hoja?Math.floor(frame/col)*H:0,w,H,-W*ax,-h*ay,W,h);g.restore()
 }
 function sombra(x,y,w){oval(g,x,y,w,w*.18,'#1c432647')}
 function tira(k,x,y,w,h,alfa=1){
  if(alfa<.002||!A[k])return;
  g.save();g.globalAlpha*=alfa;
  for(let i=(x%w+w)%w-w;i<ancho;i+=w)g.drawImage(A[k],i,y,w+.7,h);
  g.restore()
 }
 let semilla=63181;
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
 const puntos=Array.from({length:79},()=>[azar(),azar(),azar()]);

 const texturas=['pastoParque','pastoParque','pastoParque','sueloTurbera','sueloParamo','sueloCarretera','pastoParque'];
 const gruposArboles=['arboledaParque','arboledaParque','arboledaParque','arboledaTurbera','matorralParamo','arboledaCarretera','arboledaPoblado'];
 function cielo(){
  const h=p.reloj,atardecer=Math.max(0,1-Math.min(Math.abs(6-h),Math.abs(18-h))/3);
  const {a,b,q}=red.mezclar(cam.x),altoSol=clamp(Math.sin((h-6)*Math.PI/12),0,1);
  g.fillStyle='#a8c7b8';g.fillRect(0,0,ancho,alto);
  if(base< -70)return;
  const horizonte=base+8;
  g.drawImage(A.cieloParque,0,horizonte-393,ancho,420);
  g.fillStyle=grad(0,Math.max(20,horizonte),'#6dafdb35','#fff3bb44');g.fillRect(0,0,ancho,Math.max(0,horizonte+10));
  if(atardecer){
   g.fillStyle='rgba(247,126,76,'+atardecer*.29+')';g.fillRect(0,0,ancho,Math.max(0,horizonte+10))
  }
  const fx=ancho*(.23+.55*((h+6)%12)/12),fy=horizonte-63-86*altoSol;
  const luz=g.createRadialGradient(fx,fy,18,fx,fy,145);luz.addColorStop(0,'#fff9d2d1');luz.addColorStop(.47,'#fff1b35e');luz.addColorStop(1,'#ffd26900');
  oval(g,fx,fy,145,145,luz);oval(g,fx,fy,32,32,'#fffbe0');
  const d=-origen*px;
  const nubes=(d*.12+anim*1.1)%890;
  g.save();g.globalAlpha=.12;
  for(let u=-890;u<ancho+895;u+=890)for(let j=0;j<4;j++){
   oval(g,nubes+u+j*46,horizonte-167+Math.sin(j*2)*9,59+j*12,7+j*2,'#fff6e2')
  }
  g.restore();
  tira('lejaniaParque',d*.27,horizonte-132,1068,206);
  g.fillStyle=grad(horizonte-134,horizonte,'#e8fcff00','#fff4dabe');g.fillRect(0,horizonte-134,ancho,151);
  tira('cerrosParque',d*.34,horizonte-73,982,126);
  g.fillStyle=grad(horizonte-70,horizonte+10,'#e6f3cb00','#e6f3cb70');g.fillRect(0,horizonte-70,ancho,92);
  const linea=(i,op)=>{
   const altoArb=i===4?62:108;
   tira(gruposArboles[i],d*.6,horizonte-altoArb*.78,864,altoArb,op)
  };
  linea(a,1-q);if(a!==b)linea(b,q);
  g.fillStyle=grad(horizonte-60,horizonte+16,'#f7ffea00','#d1e4c03a','#b1be66a6');g.fillRect(0,horizonte-60,ancho,76)
 }
 function llenarSuelo(){
  // Las texturas comparten origen de mundo. Se atenúa el borde en franjas de 12 unidades.
  const ini=Math.max(0,base-6),lado=240;
  if(ini>=alto)return;
  g.save();g.beginPath();g.rect(0,ini,ancho,alto-ini);g.clip();
  for(let i=2;i<=6;i++){
   const h=hitos[i],lo=i===2?-99:h.desde-6,hi=i===6?359:h.hasta+6;
   if(hi<origen||lo>origen+ancho/px)continue;
   const img=A[texturas[i]];
   const desde=Math.max(lo,origen),hasta=Math.min(hi,origen+ancho/px);
   const f=g.createPattern(img,'repeat');
   function pintar(a,b,alfa){
    if(b<=a||alfa<=.001)return;
    g.save();g.globalAlpha=alfa;g.translate(X(0),base);g.scale(lado/img.width,lado/img.height);g.fillStyle=f;
    g.fillRect(a*px*img.width/lado,(ini-base)*img.height/lado,(b-a)*px*img.width/lado+.95,(alto-ini)*img.height/lado+2);g.restore()
   }
   if(i>2&&desde<lo+12)for(let j=0;j<24;j++){
    const u=lo+j*.5;pintar(Math.max(desde,u),Math.min(hasta,u+.5),smoothstep(lo,lo+12,u+.25))
   }
   pintar(i===2?desde:Math.max(lo+12,desde),hasta,1)
  }
  g.fillStyle=grad(ini,alto,'#f4f6b671','#e9f6bc22','#093d281b');g.fillRect(0,ini,ancho,alto-ini);
  g.restore()
 }
 function cinta(puntos,grosor,color){
  g.lineWidth=grosor;g.strokeStyle=color;g.beginPath();
  puntos.forEach(([x,y],j)=>j?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()
 }
 function terreno(){
  if(cuadro[0]<100){
   oval(g,X(79),Y(34),9*px,22*py,'#c3ca78af');
   const tierra=g.createPattern(A.senderoTierra,'repeat');

   for(const l of [...plano.senderos,plano.claro,[[71,30],[71,64]],[[72,31],[79,40],[85,43],[89.2,43]]]){
    cinta(l,35,'#77623683');cinta(l,30,tierra)
   }
   g.drawImage(A.estacionamientoParque,X(76),Y(40),11.5*px,12*py);
   for(let i=0;i<3;i++)imagen('vehiculo'+(i===1?'Espalda':'Frente')+'1',X(77.7+i*3.8),Y(i===1?50:46),34);
   g.fillStyle='#916b48';g.fillRect(X(88.4)-3,Y(6),3.6*px+6,alto+160);
   const pat=g.createPattern(A.lastreProvidencia,'repeat');
   g.save();g.translate(X(88.4),base);g.fillStyle=pat;g.fillRect(0,6*py,3.6*px,alto+220);g.restore()
  }
  if(cuadro[1]>=100&&cuadro[0]<140){
   imagen('lagunaTurbera',X(111.5),Y(29),102);
   imagen('lagunaTurbera',X(123.7),Y(51),54,true);
   imagen('barroTurbera',X(113.2),Y(66),91);
   for(let i=0;i<4;i++)imagen('huellaDanta',X(111+i*1.2),Y(66+(i%2?2:-2)),18);
   // La elipse coincide con el agua del WebP, a partir de sus 223,94 y sus radios 135,53.
   const [cx,cy,rx,ry]=plano.agua[4],kx=rx*px/135,ky=ry*py/53;
   g.drawImage(A.charcaTurbera,X(cx)-223*kx,Y(cy)-94*ky,404*kx,178*ky)
  }
  if(cuadro[1]>=220){
   const l=[[222,28],[228,42],[239,37],[247,44],[253,39],[255,27]];
   cinta(l,28,'#a37b4f');cinta(l,24,g.createPattern(A.senderoTierra,'repeat'))
  }
 }
 function carretera(){
  const a=Math.floor(origen)-2,b=origen+ancho/px+2;
  if(base<-120)return;
  if(cuadro[1]>140&&cuadro[0]<180){
   for(const [u,v,m,n] of plano.bahias){
    g.beginPath();g.roundRect(X(u),Y(m-4),px*(v-u),py*(n-m+4),13);g.fillStyle='#baa986';g.fill();g.strokeStyle='#716e55';g.lineWidth=3;g.stroke()
   }
   const t=plano.torre;imagen('torreTelecomunicaciones',X(t[0]),Y(t[1]),151)
  }
  const camino=[];for(let x=a;x<b;x+=.5)camino.push([x,5+red.transversal(x)]);
  cinta(camino,50,'#c4b28e');cinta(camino,44,'#585e58');
  for(const s of [-1,1])cinta(camino.map(([x,y])=>[x,y+s*2.86]),1.8,'#f2edcb');
  g.setLineDash([19,17]);g.lineDashOffset=a*px;cinta(camino,1.9,'#f7c842');g.setLineDash([]);
  for(let x=Math.floor(a/2.5)*2.5;x<b;x+=2.5){
   if((x>=87.5&&x<=93)||plano.bahias.some(([r,t])=>x>r-.5&&x<t+.5))continue;
   const u=X(x),v=Y(9.1+red.transversal(x));g.fillStyle='#685a47';g.fillRect(u-1.3,v-10,2.6,12);
   g.fillStyle='#fff8d5';g.fillRect(u-2.1,v-11,4.2,6)
  }
  if(vehiculo)imagen('vehiculo'+(vehiculo.dir>0?'Frente':'Espalda')+'1',X(vehiculo.x),Y(vehiculo.y),51);
  const modelos=['veh_car_red','veh_suv','veh_sinac_r','veh_car_blue','veh_car_yellow'];
  for(let j=0;j<2;j++)for(let i=0;i<18;i++){
   const dir=j?-1:1,x=((i*15.5+dir*anim*(j?5.8:6.9)+j*7)%279+279)%279-8;
   if(x<a-3||x>b+3)continue;
   imagen(modelos[(i+2*j)%5],X(x),Y(5+dir*1.46+red.transversal(x))+1,23,j===1)
  }
 }
 const cosas=[];
 function poner(k,x,y,h,f=false,tipo='mata',sombra=true){cosas.push({k,x,y,h,f,tipo,sombra})}
 function libre(x,y){
  if(x>=87&&x<=93.2)return false;
  if(x>=70&&x<90&&y<62)return false;
  if(x>=100&&x<=140){
   if(plano.agua.some(([a,b,w,h])=>((x-a)/(w+1.8))**2+((y-b)/(h+3.8))**2<1))return false;
   if(Math.abs(x-113)<6&&Math.abs(y-66)<8)return false
  }
  if(x>=220&&y<76&&x<257)return false;
  if(x>=140&&x<180&&y<19)return false;
  if(x<75)for(let l of plano.senderos)for(let i=1;i<l.length;i++){
   const [u,v]=l[i-1],[s,t]=l[i],a=(s-u)*px,b=(t-v)*py,m=(x-u)*px,n=(y-v)*py,r=clamp((m*a+n*b)/(a*a+b*b),0,1);
   if(Math.hypot(m-r*a,n-r*b)<30)return false
  }
  return true
 }
 function sembrar(){
  for(let i=0;i<870;i++){
   const x=azar()*267-3,y=13+azar()*99;
   if(!libre(x,y))continue;
   const k=x<97?['grass1','fern1','shrub2','fern2']:x<139?['cojinTurbera','cojinTurbera','helechoTurbera','arbustoTurbera']:x<183?['pajonalParamo','hojasParamo','rocaParamo','pajonalParamo']:x<220?['orillaCarretera','grass1','fern1','fern2']:['shrub2','fern2','grass1'];
   poner(k[Math.floor(azar()*k.length)],x,y,15+azar()*35,azar()>.5)
  }
  for(let i=0;i<165;i++){
   let x=135+azar()*51,y=15+azar()*86;
   if(libre(x,y))poner(azar()<.78?'pajonalParamo':'puyaParamo',x,y,22+azar()*29,azar()>.5)
  }
  for(let i=0;i<110;i++){
   let x=azar()*98,y=14+azar()*92;
   if(Math.abs(x-49)<6&&y>42&&y<80||x>32&&azar()<.49||!libre(x,y)||x>8&&x<25&&y<61||x>75&&x<97&&y<62)continue;
   if(cosas.some(o=>o.tipo==='arbol'&&Math.hypot((o.x-x)*px,(o.y-y)*py)<114))continue;
   poner(['robleAdulto','robleVeterano','robleJoven'][i%3],x,y,122+azar()*98,azar()>.5,'arbol')
  }
  for(let [x,y,h] of [[3,37,242],[12,30,192],[25,26,211],[19,83,228],[30,86,222],[43,21,159],[51,40,127],[58,28,201],[68,18,177],[70,82,211],[85,22,165],[95,37,224],[97,66,194],[102,23,128],[185,32,151],[192,50,170],[212,43,227],[215,82,210],[219,28,156],[253,82,180],[258,39,224],[256,89,217]]){
   poner(x===12||x===212?'robleVeterano':'robleAdulto',x,y,h,x%2===0,'arbol')
  }
  poner('aguacatillo',16.5,36,196,false,'aguacatillo');
  poner('coati',76,72,60,true,'animal');
  poner('chusqueaTurbera',49,46,78);
  poner('frutosCarretera',59,88,72);
  poner('cabin',79,22,134,false,'casa');
  poner('visera',81.9,30,87,false,'persona');
  poner('daliaPoblado',71,44,97);poner('daliaPoblado',74,60,92,true,'flor');
  poner('cojinTurbera',109.6,22,64);poner('puyaTurbera',130.8,20,91);
  poner('chusqueaTurbera',105.6,79,79);poner('arbustoTurbera',132,48,63);
  poner('helechoTurbera',116.8,50,55);poner('puyaTurbera',105,55,76);
  for(const x of [145,175])poner('accesoRestringido',x,19,50,false,'senal');
  poner('tour_bino',148.3,13.2,58,false,'persona');poner('tour_cam',150.6,14,44,false,'persona');
  poner('tour_cam',173.8,13.7,56,true,'persona');
  poner('puyaParamo',155.2,43,83);
  poner('arbustoParamo',170.4,84,71);poner('chusqueaParamo',172.4,44,87);
  poner('rocaParamo',155.9,25,50);poner('puyaParamo',167,29,70);
  poner('hojasParamo',148.4,69,60);poner('rocaParamo',177,63,72);
  poner('avisoDanta',196,19,70,false,'senal');poner('avisoDanta',217,15,51,false,'senal');
  poner('puyaParamo',186.4,35,70);poner('chusqueaTurbera',192,36,94);
  poner('frutosCarretera',184,44,65);
  poner('orillaCarretera',202,35,61);poner('orillaCarretera',206.5,39,58);
  poner('sodaPoblado',226.8,32,142,false,'casa');
  poner('casaPoblado',251.2,30,145,false,'vivienda');
  poner('casaPoblado',238,24,106,false,'casa');
  poner('huertaPoblado',240,42,69);
  poner('huertaPoblado',244.9,39,49,true);
  poner('cercaPoblado',231,55,49);poner('cercaPoblado',235,55,49);
  poner('cercaPoblado',250,54,51);poner('cercaPoblado',254.4,54,51);
  poner('vecinaPoblado',239,45,79,false,'persona');
  poner('visitanteCamara',226.8,46,75,false,'persona');
  poner('daliaPoblado',247.2,54,93);poner('daliaPoblado',235.7,31,64);poner('frutosCarretera',229.2,72,67);
  for(let i=0;i<225;i++){
   const x=azar()*262,y=79+azar()*34;
   if(!libre(x,y))continue;
   const k=x<98?['fern1','fern2','helechoTurbera']:x<139?['chusqueaTurbera','cojinTurbera','helechoTurbera']:x<183?['pajonalParamo','puyaParamo','arbustoParamo']:['orillaCarretera','helechoTurbera','arbustoTurbera'];
   poner(k[i%3],x,y,34+azar()*59,!!(i%2))
  }
  for(const x of [101,103,116,126,135,137,143,152,168,170,182,188,192,201,205,210,213,220,223,234,246,255,260]){
   const k=x<140?'arbustoTurbera':x<180?'pajonalParamo':'orillaCarretera';
   const y=(x>=140&&x<180)?22:14;
   poner(k,x,y,32+azar()*20,x%2===0)
  }
  cosas.sort((a,b)=>a.y-b.y)
 }
 sembrar();
 function dibujar(o){
  const x=X(o.x),y=Y(o.y),h=o.h*(.865+Math.min(o.y,100)*.0023);
  if(x<-h*1.75||x>ancho+h*1.75||y< -12||y-h>alto)return;
  g.save();
  if(o.y>p.y&&o.y-p.y<h/py+2&&Math.abs(x-X(p.x))<h*.54+26)g.globalAlpha*=.36;
  if(o.sombra)sombra(x,y,(o.tipo==='persona'?.18:o.tipo==='arbol'?.33:.29)*h);
  if(o.tipo==='aguacatillo'){
   const qx=x+(338/480-.29)*h, qy=y+(298/480-1)*h;
   quetzal.posar(g,qx,qy,h*.39,anim,0,{sinRama:true,parte:'atras'});
   imagen(o.k,x,y,h);
   quetzal.posar(g,qx,qy,h*.39,anim,0,{sinRama:true,parte:'adelante'})
  }else{
   imagen(o.k,x,y,h,o.f,o.frame??4);
   if(o.tipo==='vivienda')imagen('mascotasPoblado',x-h*.34,y-h*.29,h*.28);
   if(o.tipo==='flor'){
    const ala=quieto||Math.sin(anim*33)>0;
    imagen(ala?'hum1':'hum2',x+31+Math.sin(anim*2)*6,y-h*.59+Math.sin(anim*3)*3,ala?28:23,true)
   }
  }
  g.restore()
 }
 function animales(){
  const lista=cosas.filter(o=>o.x>=cuadro[0]&&o.x<=cuadro[1]);
  if(cuadro[0]<100)for(const [i,l] of [...plano.senderos,plano.claro].entries()){
   const u=.5+.47*Math.sin(anim*.086+i*2.14),[x,y]=red.visita(l,u);
   lista.push({x,y,k:i===3?'visitanteSaluda':'visitanteCamara',tipo:'persona',h:65,frame:quieto?4:Math.floor(anim*6)%4,f:Math.cos(anim*.086+i*2.14)<0,sombra:true})
  }
  if(cuadro[1]>180&&cuadro[0]<220){
   const u=188+17*(1+Math.sin(anim*.08))*.5;
   lista.push({x:u,y:12.3,k:'visitanteCamara',tipo:'persona',h:51,frame:quieto?4:Math.floor(anim*6)%4,sombra:true,f:Math.cos(anim*.08)<0})
  }
  lista.push({tipo:'danta',y:p.y,x:p.x});lista.sort((a,b)=>a.y-b.y);
  for(const o of lista){
   if(o.tipo!=='danta'){dibujar(o);continue}
   const x=X(p.x),y=Y(p.y),k=(.919+p.y*.0033),dentro=red.enAgua(p.x,p.y);
   if(destino&&!espera){
    const rx=X(destino.x),ry=Y(destino.y);
    oval(g,rx,ry,21,8,'#effca785','#234637',4);oval(g,rx,ry,19,7,'#ffffff00','#fdf599',2.2)
   }
   g.save();if(dentro){
    g.beginPath();g.rect(x-104,y-117,208,101);g.clip()
   }
   actor.pintar(x,y,k,p.dir);g.restore();
   if(dentro){
    for(let i=0;i<3;i++){
     g.beginPath();g.ellipse(x,y-16,37+9*i+Math.sin(anim*6+i)*4,4+i*3,0,0,Math.PI);
     g.strokeStyle=i===1?'#2d7a87':'#e4fff2';g.lineWidth=2.4;g.stroke()
    }
   }
  }
 }
 function noche(){
  const luz=1-smoothstep(5.3,7.6,p.reloj)+smoothstep(17.3,19.7,p.reloj);
  if(luz>.01){
   g.fillStyle='rgba(17,31,68,'+luz*.59+')';g.fillRect(0,0,ancho,alto);
   g.save();g.globalAlpha=luz;
   for(const [x,y,f] of puntos)if(y*166<base-98)oval(g,x*ancho,y*166,1.1*f+.4,1.1*f+.4,'#fff6d5');
   if(base>115){
    const u=ancho*.71,v=base-136;
    oval(g,u,v,24,24,'#fff4be')
   }
   for(const [u,v] of [[79,22],[251.2,30],[226.8,32],[238,24]]){
    const x=X(u),y=Y(v)-49,gradiente=g.createRadialGradient(x,y,0,x,y,108);gradiente.addColorStop(0,'#ffb953af');gradiente.addColorStop(1,'#ff9f2e00');
    oval(g,x,y,108,108,gradiente)
   }
   g.restore()
  }
  g.fillStyle=grad(alto*.8,alto,'#0d312500','#0d31257a');g.fillRect(0,alto*.8,ancho,alto*.2)
 }
 function pintar(){
  g.save();g.setTransform(z,0,0,z,0,0);g.imageSmoothingEnabled=true;g.lineJoin=g.lineCap='round';
  cielo();llenarSuelo();terreno();carretera();animales();noche();g.restore()
 }
 tam();
 return {red,p,cam,tam,paso,pintar,restaurar,ir,tocar,detener:()=>{destino=null},reducir:b=>{quieto=!!b},
  eventos:(a,b)=>{aviso=a;cambio=b},info:()=>({base,origen,ancho,alto,espera,destino,vehiculo,quieto,camx:cam.x,camy:cam.y})}
}
