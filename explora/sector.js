/* Sector del puesto: Interamericana, camino de lastre a Providencia, claro del puesto, red de senderos,
   vehículos y visitantes. Los valores son provisionales y están en docs/arquitectura-capitulos.md. */
const SECTOR=Object.freeze({
 interamericana:[2,8],       // franja de la carretera (ordenadas del mundo, que mide dos zonas de alto)
 limiteDanta:10.5,             // la danta no sube más allá: no entra a la Interamericana
 providencia:[66,72],        // franja del camino de lastre (abscisas del mundo)
 orilla:[65.5,72.5],         // centro de la danta dentro de esta franja = está en el camino
 cadaVehiculo:[25,40],       // segundos entre vehículos por el camino a Providencia
 velocidadVehiculo:9,        // porcentaje del alto del mundo por segundo
 alimentaSeAcerca:180,       // unidades S: el visitante que da comida camina hacia la danta
 alimentaContacto:70,        // unidades S: ofrece comida y resta puntos
 alimentaSalida:120,         // unidades S que se aparta de su sendero como máximo
 fotoMin:150,fotoMax:350,    // unidades S: distancia de una foto respetuosa
 fotoEspera:1.5,             // segundos dentro de esa distancia antes de la foto
 restaComida:10,sumaFoto:5,
 enfriarComida:10,enfriarFoto:20,
 pasoVisitante:26,           // unidades S por segundo al caminar
 acercarse:45,retroceso:70   // unidades S por segundo al acercarse o al retroceder
});
const enCamino=x=>x>SECTOR.orilla[0]&&x<SECTOR.orilla[1];
let vehiculoCamino=null,esperaCamino=12,avisoCaminoT=0;
let visitantes=[];
const caminoOcupado=()=>!!vehiculoCamino;
const azarEntre=(a,b)=>a+(b-a)*Math.random();
// Longitud de un tramo de sendero en píxeles, con las proporciones actuales del mundo.
function largoTramo(a,b){return Math.hypot((b[0]-a[0])*mundoW()/100,(b[1]-a[1])*mundoH()/100)}
function puntoSendero(linea,s){
 for(let i=0;i<linea.length-1;i++){
  const l=largoTramo(linea[i],linea[i+1]);
  if(s<=l||i===linea.length-2){const q=l?clamp(s/l,0,1):0;return [lerp(linea[i][0],linea[i+1][0],q),lerp(linea[i][1],linea[i+1][1],q),Math.sign(linea[i+1][0]-linea[i][0])||1]}
  s-=l
 }
 return [...linea[0],1]
}
function largoSendero(linea){let l=0;for(let i=0;i<linea.length-1;i++)l+=largoTramo(linea[i],linea[i+1]);return l}
function reiniciarSector(){
 vehiculoCamino=null;esperaCamino=12;avisoCaminoT=0;visitantes=[];
 if(!rasgo('visitantes'))return;
 const r=fase();
 for(const v of r.visitantes||[]){
  const linea=r.red[v.sendero],largo=largoSendero(linea);
  visitantes.push({tipo:v.tipo,linea,s:largo*v.inicio,dir:v.inicio<.5?1:-1,pausa:0,estado:'camina',t:0,enfriar:0,cerca:0,ox:0,oy:0,mirada:1,x:0,y:0})
 }
 for(const v of visitantes)v.mirada=ubicar(v)*v.dir
}
function ubicar(v){
 const [x,y,sentido]=puntoSendero(v.linea,v.s);
 v.x=clamp(x+v.ox*100/mundoW(),1,99);v.y=clamp(y+v.oy*100/mundoH(),SECTOR.limiteDanta,99);
 return sentido
}
function sumarPuntos(n,texto){
 const antes=datos.puntos;datos.puntos=Math.max(0,datos.puntos+n);
 aviso(texto,3.2);efecto(n>0?'foto':'resta');actualizarMeta();guardar();
 return datos.puntos-antes
}
function avanzarVehiculo(dt){
 if(vehiculoCamino){
  vehiculoCamino.y+=vehiculoCamino.dir*SECTOR.velocidadVehiculo*dt;
  if(vehiculoCamino.y<SECTOR.interamericana[1]-2||vehiculoCamino.y>110)vehiculoCamino=null;
  return
 }
 // Un vehículo solo aparece con el camino libre: nunca sobre la danta.
 if((esperaCamino-=dt)>0||enCamino(estado.x))return;
 const dir=Math.random()<.5?1:-1;
 vehiculoCamino={dir,y:dir>0?SECTOR.interamericana[1]:108,tipo:Math.floor(Math.random()*3)};
 esperaCamino=azarEntre(...SECTOR.cadaVehiculo)
}
function avanzarVisitante(v,dt){
 const px=X(estado.x),py=Y(estado.y),dx=(px-X(v.x))/S,dy=(py-Y(v.y))/S,d=Math.hypot(dx,dy);
 v.enfriar=Math.max(0,v.enfriar-dt);
 if(v.estado!=='camina'&&(v.t-=dt)<=0)v.estado='camina';
 const ocupado=v.estado==='ofrece'||v.estado==='foto';
 if(v.tipo==='alimenta'){
  // Con la danta exactamente encima no hay dirección hacia donde acercarse.
  const persigue=d<SECTOR.alimentaSeAcerca&&d>1e-6&&!ocupado&&v.enfriar<=0;
  if(persigue){
   // Sale del sendero hacia la danta, más despacio que ella.
   const paso=Math.min(SECTOR.acercarse*S*dt,Math.max(0,d-SECTOR.alimentaContacto*.6)*S);
   v.ox+=dx/d*paso;v.oy+=dy/d*paso;v.mirada=dx>=0?1:-1;
   const lejos=Math.hypot(v.ox,v.oy),tope=SECTOR.alimentaSalida*S;
   if(lejos>tope){v.ox*=tope/lejos;v.oy*=tope/lejos}
  }else if(!ocupado)volverAlSendero(v,dt);
  if(d<SECTOR.alimentaContacto&&v.enfriar<=0){
   v.estado='ofrece';v.t=1.6;v.enfriar=SECTOR.enfriarComida;v.mirada=dx>=0?1:-1;
   sumarPuntos(-SECTOR.restaComida,'Le ofrecieron comida. La comida humana le hace daño a la danta. −'+SECTOR.restaComida+' puntos')
  }
 }else{
  if(d<SECTOR.fotoMin&&v.estado==='camina'){v.estado='retrocede';v.t=1.2;v.cerca=0}
  if(v.estado==='retrocede'){
   // Retrocede por su sendero, alejándose de la danta.
   const [ax]=puntoSendero(v.linea,v.s),[bx]=puntoSendero(v.linea,v.s+1);
   v.dir=Math.sign(bx-ax)===Math.sign(X(v.x)-px)?1:-1;
   avanzarPorSendero(v,SECTOR.retroceso*S*dt);v.mirada=dx>=0?1:-1
  }else if(v.estado==='camina'){
   if(d<=SECTOR.fotoMax&&v.enfriar<=0){
    // Se detiene a mirarla y, si sigue a buena distancia, le toma la foto.
    v.mirada=dx>=0?1:-1;
    if((v.cerca+=dt)>=SECTOR.fotoEspera){
     v.estado='foto';v.t=1;v.cerca=0;v.enfriar=SECTOR.enfriarFoto;
     sumarPuntos(SECTOR.sumaFoto,'¡Te tomaron una foto de lejos! +'+SECTOR.sumaFoto+' puntos')
    }
   }else{v.cerca=0;caminarVisitante(v,dt)}
  }
 }
 if(v.tipo==='alimenta'&&v.estado==='camina'&&!v.ox&&!v.oy&&d>=SECTOR.alimentaSeAcerca)caminarVisitante(v,dt);
 ubicar(v)
}
function volverAlSendero(v,dt){
 const lejos=Math.hypot(v.ox,v.oy),paso=SECTOR.pasoVisitante*S*dt;
 if(lejos<=paso){v.ox=v.oy=0}else{v.ox-=v.ox/lejos*paso;v.oy-=v.oy/lejos*paso;v.mirada=v.ox>0?-1:1}
}
function avanzarPorSendero(v,paso){
 const largo=largoSendero(v.linea);
 v.s+=v.dir*paso;
 if(v.s<=0||v.s>=largo){v.s=clamp(v.s,0,largo);v.dir=-v.dir;return true}
 return false
}
function caminarVisitante(v,dt){
 if(v.pausa>0){v.pausa-=dt;return}
 if(avanzarPorSendero(v,SECTOR.pasoVisitante*S*dt))v.pausa=2;
 v.mirada=puntoSendero(v.linea,v.s)[2]*v.dir
}
function avanzarSector(dt){
 avisoCaminoT=Math.max(0,avisoCaminoT-dt);
 if(rasgo('providencia'))avanzarVehiculo(dt);
 if(rasgo('visitantes'))for(const v of visitantes)avanzarVisitante(v,dt)
}
// La danta no entra al camino mientras pasa un vehículo: espera en la orilla.
function frenarEnCamino(xAntes){
 if(!rasgo('providencia')||!caminoOcupado()||!enCamino(estado.x)||enCamino(xAntes))return false;
 estado.x=xAntes;destino=null;
 if(avisoCaminoT<=0){aviso('Viene un carro por el camino. Esperá en la orilla.',3);avisoCaminoT=4}
 return true
}

// Dibujos provisionales del sector. Se reemplazan con arte según docs/contrato-arte.md, sección 13.
function cocheFrontal(g,x,y,h,dir,tipo){
 const w=h*1.15,c=['#e9c64a','#e2584d','#79b6d9'][tipo%3];
 g.save();g.translate(x,y);
 oval(g,0,0,w*.55,h*.12,'#29594355');
 trazo(g,`M${-w/2} ${-h*.18} Q${-w/2} ${-h*.62} ${-w*.36} ${-h*.66} L${w*.36} ${-h*.66} Q${w/2} ${-h*.62} ${w/2} ${-h*.18} Z`,c,ART.ink,2);
 trazo(g,`M${-w*.34} ${-h*.66} L${-w*.26} ${-h} L${w*.26} ${-h} L${w*.34} ${-h*.66} Z`,c,ART.ink,2);
 trazo(g,`M${-w*.27} ${-h*.69} L${-w*.21} ${-h*.94} L${w*.21} ${-h*.94} L${w*.27} ${-h*.69} Z`,dir>0?'#bfe6f2':'#9cc7d6',ART.ink,1.5);
 for(const s of [-1,1]){
  oval(g,s*w*.36,-h*.1,w*.09,h*.11,'#3d3a46');
  oval(g,s*w*.32,-h*.36,w*.07,h*.05,dir>0?'#fff6c2':'#e8574a',ART.ink,1)
 }
 g.restore()
}
function interamericana(g){
 const [a,b]=SECTOR.interamericana.map(Y),m=(a+b)/2;
 g.fillStyle='#817d86';g.fillRect(0,a,W,b-a);g.fillStyle='#dedbbd';
 for(let y of [a,b]){g.fillRect(0,y-S*2,W,4*S);linea(g,0,y+(m-y)*.25,W,y+(m-y)*.25,'#ffffec',1.9*S)}
 g.setLineDash([14*S,13*S]);linea(g,0,m,W,m,'#ffdf7a',2.7*S);g.setLineDash([])
}
function caminoProvidencia(g){
 const x0=X(SECTOR.providencia[0]),x1=X(SECTOR.providencia[1]),y0=Y(SECTOR.interamericana[1])-S;
 const rng=semillaAzar(611);
 g.save();g.beginPath();g.moveTo(x0-6*S,y0);g.lineTo(x1+6*S,y0);g.lineTo(x1+18*S,H);g.lineTo(x0-18*S,H);g.closePath();
 g.fillStyle=degradado(g,y0,H,'#d8c59b','#c9b083','#b99a6c');g.fill();g.strokeStyle='#8f7752';g.lineWidth=2*S;g.stroke();g.clip();
 for(let i=0;i<260;i++){const x=lerp(x0-18*S,x1+18*S,rng()),y=lerp(y0,H,rng());oval(g,x,y,(1+rng()*2.4)*S,(.8+rng())*S,rng()<.6?'#8e75533d':'#fff3d466')}
 g.restore()
}
function claroPuesto(g){
 // Pasto cortado alrededor del puesto y estacionamiento de lastre con vehículos detenidos.
 g.save();g.globalAlpha=.55;oval(g,X(86),Y(20),X(99)-X(86),Y(34)-Y(20),'#c8e08f');g.restore();
 const a=X(76),b=X(97),c=Y(30),d=Y(44);
 g.save();g.fillStyle='#ddd0a8';g.strokeStyle='#a68e63';g.lineWidth=2*S;
 g.beginPath();g.roundRect?g.roundRect(a,c,b-a,d-c,10*S):g.rect(a,c,b-a,d-c);g.fill();g.stroke();
 for(let i=1;i<5;i++){const x=lerp(a,b,i/5);linea(g,x,c+6*S,x,c+(d-c)*.45,'#fffbe8',2*S);linea(g,x,d-6*S,x,d-(d-c)*.45,'#fffbe8',2*S)}
 g.restore();
 const h=Math.min(40*S,rect.h*.16);
 arte(g,'veh_suv',lerp(a,b,.3),lerp(c,d,.44),h);arte(g,'veh_car_red',lerp(a,b,.7),lerp(c,d,.44),h,true);
 arte(g,'veh_sinac_r',lerp(a,b,.5),d-4*S,h)
}
function redSenderos(g){
 g.save();g.lineCap=g.lineJoin='round';
 for(const [ancho,color] of [[19,'#c9a96e'],[15,'#efd8a2']]){
  g.lineWidth=ancho*S;g.strokeStyle=color;
  for(const l of fase().red||[]){g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()}
 }
 g.restore()
}
// Bosque entre los senderos: árboles y arbustos que no tapan los senderos ni los objetos del capítulo.
function distanciaTramo(px,py,a,b){
 const ax=X(a[0]),ay=Y(a[1]),bx=X(b[0]),by=Y(b[1]),dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
 const q=l?clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;return Math.hypot(px-ax-q*dx,py-ay-q*dy)
}
function bosqueSenderos(g){
 const rng=semillaAzar(733),r=fase(),puestos=[];
 for(let n=0;n<400&&puestos.length<46;n++){
  const u=2+rng()*60,v=12+rng()*86,x=X(u),y=Y(v),grande=puestos.length<16,h=(grande?95+rng()*60:34+rng()*26)*S;
  // La copa también debe quedar fuera de los senderos, no solo la base del tronco.
  const alturas=grande?[0,.35,.7]:[0,.5];
  const libre=r.red.every(l=>l.slice(1).every((p,i)=>alturas.every(k=>distanciaTramo(x,y-h*k,l[i],p)>(grande?h*.3:16*S))))&&
   r.objetos.every(o=>Math.hypot(X(o[2])-x,Y(o[3])-y)>(grande?70:36)*S)&&puestos.every(p=>Math.hypot(p[0]-x,p[1]-y)>(grande?60:24)*S);
  if(libre)puestos.push([x,y,h,grande,rng()<.5])
 }
 for(const [x,y,h,grande,flip] of puestos.sort((a,b)=>a[1]-b[1])){
  if(grande)arbol(g,flip?'oak1':'oak2',x,y,h,flip);else arte(g,flip?'shrub1':'fern2',x,y,h,flip)
 }
}
Object.assign(capasProvisionales,{interamericana,providencia:caminoProvidencia,claro:claroPuesto,senderos:redSenderos,bosque:bosqueSenderos});
// Tránsito de la Interamericana de lado a lado del mundo, por los dos carriles.
function traficoSector(t){
 const v=datos.reducir?5:t,ancho=mundoW()+200*S,h=Math.min(36*S,rect.h*.15);
 for(let k=0;k<4;k++){
  const ida=k%2,x=((v*(ida?110:90)*S+k*ancho/4)%ancho)-100*S;
  const name=['veh_car_blue','veh_car_yellow','veh_suv','veh_car_red'][k];
  arte(ctx,name,ida?X(0)+x:X(100)-x,Y(ida?14.5:9.5),h,!ida)
 }
}
function pintarVisitante(v){
 const x=X(v.x),y=Y(v.y),h=90*S;
 if(x<-h||x>W+h)return;
 sombra(ctx,x,y,h*.3,.6);
 arte(ctx,v.tipo==='respeta'?'tour_cam':'visitor',x,y,h,v.mirada<0);
 if(v.estado==='foto'){
  // La foto se indica con un ícono, sin destello.
  const cx=x,cy=y-h*1.12;
  oval(ctx,cx,cy,13*S,11*S,'#fffbed',ART.ink,1.6*S);
  trazo(ctx,`M${cx-7*S} ${cy-3*S} h${4*S} l${2*S} ${-2.5*S} h${3*S} l${2*S} ${2.5*S} h${3*S} v${8*S} h${-14*S}Z`,'#4b5563',ART.ink,1);
  oval(ctx,cx+S,cy+1.4*S,2.6*S,2.6*S,'#bfe6f2',ART.ink,1)
 }else if(v.estado==='ofrece'){
  oval(ctx,x+v.mirada*h*.34,y-h*.5,7*S,5*S,'#e7b56b',ART.ink,1.4*S)
 }
}
function pintarVehiculoCamino(){
 const v=vehiculoCamino,x=X((SECTOR.providencia[0]+SECTOR.providencia[1])/2),y=Y(v.y),h=Math.min(38*S,rect.h*.17)*(.85+v.y*.002);
 if(x<-60*S||x>W+60*S)return;
 cocheFrontal(ctx,x,y,h,v.dir,v.tipo)
}
// Elementos que se ordenan por profundidad junto con los objetos y la danta.
function dibujablesSector(){
 const lista=[];
 if(rasgo('visitantes'))for(const v of visitantes)lista.push({y:Y(v.y),x:X(v.x),w:40*S,h:90*S,pintar:()=>pintarVisitante(v)});
 if(rasgo('providencia')&&vehiculoCamino)lista.push({y:Y(vehiculoCamino.y),x:X(69),w:50*S,h:40*S,pintar:pintarVehiculoCamino});
 return lista
}
