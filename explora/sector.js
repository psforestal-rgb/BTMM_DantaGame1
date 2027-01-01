/* El parque: Interamericana, camino de lastre a Providencia, claro del puesto, red de senderos, robledal,
   vehículos y visitantes. El terreno (franjas, trazados, visitantes) está en escenas.parque; aquí quedan las
   reglas de comportamiento. Los valores son provisionales y están en docs/arquitectura-capitulos.md. */
const SECTOR=Object.freeze({
 cadaVehiculo:[25,40],       // segundos entre vehículos por el camino a Providencia
 velocidadVehiculo:9,        // porcentaje del alto del mundo por segundo
 alimentaSeAcerca:180,       // unidades S: quien da comida camina por su sendero hacia la danta
 alimentaJunto:110,          // unidades S: solo si la danta está así de cerca del trazado (si se interna en el bosque, nadie la sigue)
 alimentaContacto:70,        // unidades S: ofrece comida y resta puntos
 fotoMin:150,fotoMax:350,    // unidades S: distancia de una foto respetuosa
 fotoEspera:1.5,             // segundos dentro de esa distancia antes de la foto
 restaComida:10,sumaFoto:5,
 enfriarComida:10,enfriarFoto:20,
 pasoVisitante:26,           // unidades S por segundo al caminar
 acercarse:45,retroceso:70   // unidades S por segundo al acercarse o al retroceder, siempre sobre el trazado
});
// Terreno de la escena actual. Solo el parque tiene carreteras y visitantes. Vida libre usa el terreno completo del
// Cerro (corredor.js): el del parque más los cuatro ambientes del este.
// En Grandes, Vida libre usa terrenoGrandes: el mismo Cerro, tres veces más largo (ver corredor.js).
function terreno(){const r=juega&&rutas[estado.ruta];return (r?.terreno&&(!datos.peques&&r.terrenoGrandes||r.terreno))||escenas[idEscena()]||{}}
// Cuántas veces más ancha es cada unidad de abscisa que en el Cerro de Peques. Las medidas que deben conservar su tamaño
// en S (el lastre, el claro, la charca, las bahías) se dividen por este número; las posiciones no cambian.
const estira=()=>terreno().estira||1;
const orillaCamino=()=>{const [a,b]=terreno().providencia||[0,0],m=.5/estira();return [a-m,b+m]};
const enCamino=x=>{const [a,b]=orillaCamino();return x>a&&x<b};
let vehiculoCamino=null,esperaCamino=12,avisoCaminoT=0;
let visitantes=[];
const caminoOcupado=()=>!!vehiculoCamino;
const azarEntre=(a,b)=>a+(b-a)*Math.random();
// Longitud de un tramo de sendero en píxeles, con las proporciones actuales del mundo.
function largoTramo(a,b){return Math.hypot((b[0]-a[0])*uX(),(b[1]-a[1])*uY())}
// Punto del trazado a una distancia s del inicio: abscisa, ordenada, sentido, tramo y fracción del tramo.
function puntoSendero(linea,s){
 for(let i=0;i<linea.length-1;i++){
  const l=largoTramo(linea[i],linea[i+1]);
  if(s<=l||i===linea.length-2){const q=l?clamp(s/l,0,1):0;return [lerp(linea[i][0],linea[i+1][0],q),lerp(linea[i][1],linea[i+1][1],q),Math.sign(linea[i+1][0]-linea[i][0])||1,i,q]}
  s-=l
 }
 return [...linea[0],1,0,0]
}
function largoSendero(linea){let l=0;for(let i=0;i<linea.length-1;i++)l+=largoTramo(linea[i],linea[i+1]);return l}
// Punto del trazado más cercano a (px,py) en píxeles de pantalla: recorrido hasta ese punto y distancia.
function proyectarEnSendero(linea,px,py){
 let mejor={s:0,d:Infinity},acum=0;
 for(let i=0;i<linea.length-1;i++){
  const ax=X(linea[i][0]),ay=Y(linea[i][1]),bx=X(linea[i+1][0]),by=Y(linea[i+1][1]),dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;
  const q=l2?clamp(((px-ax)*dx+(py-ay)*dy)/l2,0,1):0,d=Math.hypot(px-ax-q*dx,py-ay-q*dy);
  if(d<mejor.d)mejor={s:acum+q*Math.sqrt(l2),d};
  acum+=Math.sqrt(l2)
 }
 return mejor
}
function reiniciarSector(){
 vehiculoCamino=null;esperaCamino=12;avisoCaminoT=0;visitantes=[];
 if(!rasgo('visitantes'))return;
 const t=terreno();
 for(const v of t.visitantes||[]){
  const linea=t.trazados[v.trazado][v.n],largo=largoSendero(linea);
  visitantes.push({tipo:v.tipo,trazado:v.trazado,figura:v.figura||(v.tipo==='respeta'?'visitanteCamara':'visitanteComida'),linea,tramo:0,q:0,s:largo*v.inicio,
   dir:v.inicio<.5?1:-1,pausa:0,estado:'camina',t:0,enfriar:0,cerca:0,mirada:1,x:0,y:0})
 }
 for(const v of visitantes)v.mirada=ubicar(v)*v.dir
}
// La posición de cada visitante sale siempre de su recorrido sobre el trazado: sus pies no salen de él.
function ubicar(v){
 const [x,y,sentido,tramo,q]=puntoSendero(v.linea,v.s);
 v.x=x;v.y=y;v.tramo=tramo;v.q=q;return sentido
}
// Al girar la pantalla cambia el largo en píxeles de cada tramo: se conserva el tramo y la fracción, es decir, el mismo punto del mundo.
function reubicarVisitantes(){
 for(const v of visitantes){
  let s=0;for(let i=0;i<v.tramo;i++)s+=largoTramo(v.linea[i],v.linea[i+1]);
  v.s=s+v.q*largoTramo(v.linea[v.tramo],v.linea[v.tramo+1]);ubicar(v)
 }
}
function sumarPuntos(n,texto){
 const antes=datos.puntos;datos.puntos=Math.max(0,datos.puntos+n);
 aviso(texto,3.2);efecto(n>0?'foto':'resta');actualizarMeta();guardar();
 return datos.puntos-antes
}
function avanzarVehiculo(dt){
 const via=terreno().interamericana;
 if(vehiculoCamino){
  vehiculoCamino.y+=vehiculoCamino.dir*SECTOR.velocidadVehiculo*dt;
  if(vehiculoCamino.y<via[1]-2||vehiculoCamino.y>110)vehiculoCamino=null;
  return
 }
 // Un vehículo solo aparece con el camino libre: nunca sobre la danta.
 if((esperaCamino-=dt)>0||enCamino(estado.x))return;
 const dir=Math.random()<.5?1:-1;
 vehiculoCamino={dir,y:dir>0?via[1]:108,tipo:Math.floor(Math.random()*3)};
 esperaCamino=azarEntre(...SECTOR.cadaVehiculo)
}
function avanzarVisitante(v,dt){
 const px=X(estado.x),py=Y(estado.y),dx=(px-X(v.x))/S,dy=(py-Y(v.y))/S,d=Math.hypot(dx,dy);
 v.enfriar=Math.max(0,v.enfriar-dt);
 if(v.estado!=='camina'&&v.estado!=='acerca'&&(v.t-=dt)<=0)v.estado='camina';
 const ocupado=v.estado==='ofrece'||v.estado==='foto';
 if(v.tipo==='alimenta'){
  // Se acerca solo por su sendero y solo si la danta pasa junto al trazado. Si se interna en el bosque, nadie la sigue.
  const junto=proyectarEnSendero(v.linea,px,py);
  if(!ocupado&&v.enfriar<=0&&d<SECTOR.alimentaSeAcerca&&junto.d<SECTOR.alimentaJunto*S){
   v.estado='acerca';
   const falta=junto.s-v.s,paso=SECTOR.acercarse*S*dt;
   v.vel=Math.abs(falta)>1?1:0;
   if(v.vel){v.dir=Math.sign(falta);avanzarPorSendero(v,Math.min(paso,Math.abs(falta)))}
   v.mirada=dx>=0?1:-1
  }else if(v.estado==='acerca')v.estado='camina';
  if(d<SECTOR.alimentaContacto&&v.enfriar<=0&&!ocupado){
   v.estado='ofrece';v.t=1.6;v.enfriar=SECTOR.enfriarComida;v.mirada=dx>=0?1:-1;
   sumarPuntos(-SECTOR.restaComida,'Le ofrecieron comida. La comida humana le hace daño a la danta. −'+SECTOR.restaComida+' puntos')
  }
  if(v.estado==='camina')caminarVisitante(v,dt)
 }else{
  if(d<SECTOR.fotoMin&&v.estado==='camina'){v.estado='retrocede';v.t=1.2;v.cerca=0}
  if(v.estado==='retrocede'){
   // Retrocede por su trazado hacia el lado que lo aleja de la danta.
   const [ax,ay]=puntoSendero(v.linea,Math.max(0,v.s-4)),[bx,by]=puntoSendero(v.linea,v.s+4);
   v.dir=Math.hypot(X(bx)-px,Y(by)-py)>=Math.hypot(X(ax)-px,Y(ay)-py)?1:-1;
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
 ubicar(v)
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

// Dibujos provisionales del sector. Se reemplazan con arte según docs/contrato-arte.md, sección 14.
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
// Patrón de un recurso cargado, diseñado para densidad 2 (256 píxeles del archivo ocupan 128 píxeles CSS).
function patron(g,k){
 const img=recursos.imagen(k);if(!img)return null;
 const p=g.createPattern(img,'repeat');
 if(p?.setTransform&&typeof DOMMatrix!=='undefined')p.setTransform(new DOMMatrix().scale(.5));
 return p
}
function interamericana(g){
 const [a,b]=terreno().interamericana.map(Y),m=(a+b)/2;
 // En Vida libre la calzada se curva hacia el norte después del parque: se dibuja por franjas angostas desplazadas.
 const curva=terreno().curva;
 if(curva){
  const u0=Math.max(0,(-rect.x)/uX()-2),u1=(W-rect.x)/uX()+2,paso=.5;
  // Hasta el final del parque, recta como en el capítulo 2.
  g.save();g.beginPath();g.rect(0,a-20*S,Math.max(0,X(100)),b-a+40*S);g.clip();viaRecta(g,a,b,m);g.restore();
  for(let u=Math.max(100,Math.floor(u0/paso)*paso);u<u1;u+=paso){
   const x0=X(u),x1=X(u+paso),dy=curva(u+paso/2)*uY();
   if(zonaTesela&&(x1<zonaTesela[0]||x0>zonaTesela[2]))continue;
   g.save();g.beginPath();g.rect(x0,a+dy-20*S,x1-x0+.6,b-a+40*S);g.clip();g.translate(0,dy);viaRecta(g,a,b,m);g.restore()
  }
  return
 }
 viaRecta(g,a,b,m)
}
function viaRecta(g,a,b,m){
 // Con arte: un tramo horizontal que se repite, escalado al alto de la vía (sección 14 del contrato).
 const tramo=recursos.imagen('interamericanaTramo');
 if(tramo){
  // Una sola pasada para que no asome el pasto entre dos tramos a escala fraccionaria.
  const e=recursos.entrada('interamericanaTramo'),escala=(b-a)/e.alto;
  g.save();g.translate(0,a);g.scale(escala,escala);
  g.fillStyle=g.createPattern(tramo,'repeat-x');g.fillRect(0,0,W/escala,e.alto);
  g.restore();return
 }
 g.fillStyle='#817d86';g.fillRect(0,a,W,b-a);g.fillStyle='#dedbbd';
 for(let y of [a,b]){g.fillRect(0,y-S*2,W,4*S);linea(g,0,y+(m-y)*.25,W,y+(m-y)*.25,'#ffffec',1.9*S)}
 g.setLineDash([14*S,13*S]);linea(g,0,m,W,m,'#ffdf7a',2.7*S);g.setLineDash([])
}
function caminoProvidencia(g){
 const t=terreno(),x0=X(t.providencia[0]),x1=X(t.providencia[1]),y0=Y(t.interamericana[1])-S;
 const rng=semillaAzar(611);
 // Bordes de lastre suelto: se abren hacia el sur y se mueven unos 2,5 S, siempre igual en el mundo (no en la tesela).
 const yw=y=>y-Y(0),borde=(lado,y)=>(lado<0?x0-6*S:x1+6*S)+lado*12*S*(y-y0)/(H-y0||1)+2.5*S*Math.sin(yw(y)/(9*S)+lado*2)*Math.sin(yw(y)/(23*S));
 g.save();g.beginPath();g.moveTo(borde(-1,y0),y0);
 for(let y=y0;y<H+24*S;y+=24*S)g.lineTo(borde(1,y),y);
 for(let y=y0+Math.ceil((H-y0)/(24*S))*24*S;y>=y0;y-=24*S)g.lineTo(borde(-1,y),y);g.closePath();
 const lastre=patron(g,'lastreProvidencia');
 g.fillStyle=lastre||degradado(g,y0,H,'#d8c59b','#c9b083','#b99a6c');g.fill();g.strokeStyle='#8f7752';g.lineWidth=2*S;g.stroke();g.clip();
 // Dos huellas de llantas, más oscuras, y un lomo central con algo de hierba.
 const m=(x0+x1)/2;for(const [dx,a,c] of [[-.26,5,'#6f5a3e4d'],[.26,5,'#6f5a3e4d'],[0,3.5,'#7f9a5a47']])linea(g,m+dx*(x1-x0),y0,m+dx*(x1-x0),H,c,a*S);
 if(lastre){g.restore();return}
 for(let i=0;i<260;i++){const x=lerp(x0-18*S,x1+18*S,rng()),y=lerp(y0,H,rng());oval(g,x,y,(1+rng()*2.4)*S,(.8+rng())*S,rng()<.6?'#8e75533d':'#fff3d466')}
 g.restore()
}
// Alto del dibujo del estacionamiento en píxeles. Los carros estacionados miden 0,29 de ese alto.
const altoParqueo=()=>(terreno().claro.altoParqueo??84)*S;
// Vehículo del camino a Providencia: a escala de los estacionados y, de frente, nunca más ancho que el 85 % del lastre.
function altoVehiculoCamino(v){
 const [p0,p1]=terreno().providencia;
 return Math.min(62*S,(X(p1)-X(p0))*.85*224/256)*(.85+v.y*.002)
}
function claroPuesto(g){
 // Pasto cortado alrededor del puesto, paseo del claro y estacionamiento de lastre junto al camino a Providencia.
 const {cesped:[cx,cy,rx,ry],parqueo:[a0,b0,c0,d0]}=terreno().claro;
 g.save();g.globalAlpha=.55;oval(g,X(cx),Y(cy),X(cx+rx)-X(cx),Y(cy+ry)-Y(cy),'#c8e08f');g.restore();
 g.save();g.lineCap=g.lineJoin='round';
 const tierra=patron(g,'senderoTierra');
 for(const [ancho,color] of [[15,terreno().colores?.borde||'#c9b48a'],[11,tierra||'#ecdcb2']]){
  g.lineWidth=ancho*S;g.strokeStyle=color;
  for(const l of terreno().trazados.claro){g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()}
 }
 g.restore();
 const a=X(a0),b=X(b0),c=Y(c0),d=Y(d0);
 // El rectángulo del mundo cambia de proporción al girar. Las plazas pertenecen al dibujo de
 // 2·altoParqueo × altoParqueo S, así que los autos conservan sus posiciones dentro de él.
 const alto=altoParqueo();
 if(recursos.imagen('estacionamientoParque')){
  const x=(a+b)/2,y=(c+d)/2,ancho=alto*2,h=alto*.29;
  // Acceso de lastre por el lado derecho, en la misma capa estática del suelo.
  const inicio=x+ancho*.45,fin=X(terreno().providencia[0]);
  if(fin>inicio){
   // Acceso en embudo: 40 S junto a las plazas y 64 S en la boca del lastre, con las esquinas curvas.
   g.save();g.fillStyle=patron(g,'lastreProvidencia')||'#c9b083';g.beginPath();
   g.moveTo(inicio,y-20*S);g.quadraticCurveTo(fin-12*S,y-20*S,fin+2*S,y-32*S);g.lineTo(fin+2*S,y+32*S);
   g.quadraticCurveTo(fin-12*S,y+20*S,inicio,y+20*S);g.fill();g.restore()
  }
  arte(g,'estacionamientoParque',x,y,alto);
  // Carros de frente y de espalda, como entran a las plazas, con las vistas del camino a Providencia si ya llegaron.
  if(recursos.imagen('vehiculoFrente1')&&recursos.imagen('vehiculoEspalda2')&&recursos.imagen('vehiculoFrente3')){
   const hf=alto*.344;
   arte(g,'vehiculoFrente1',x-ancho*.2,y-alto*.04,hf);arte(g,'vehiculoEspalda2',x+ancho*.2,y-alto*.04,hf);
   arte(g,'vehiculoFrente3',x,y+alto*.38,hf);return
  }
  arte(g,'veh_suv',x-ancho*.2,y-alto*.06,h);
  arte(g,'veh_car_red',x+ancho*.2,y-alto*.06,h,true);
  arte(g,'veh_sinac_r',x,y+alto*.34,h);
  return
 }
 g.save();g.fillStyle='#ddd0a8';g.strokeStyle='#a68e63';g.lineWidth=2*S;
 g.beginPath();g.roundRect?g.roundRect(a,c,b-a,d-c,10*S):g.rect(a,c,b-a,d-c);g.fill();g.stroke();
 for(let i=1;i<5;i++){const x=lerp(a,b,i/5);linea(g,x,c+6*S,x,c+(d-c)*.45,'#fffbe8',2*S);linea(g,x,d-6*S,x,d-(d-c)*.45,'#fffbe8',2*S)}
 g.restore()
 const h=Math.min(alto*.29,(d-c)*.8);
 arte(g,'veh_suv',lerp(a,b,.3),lerp(c,d,.44),h);arte(g,'veh_car_red',lerp(a,b,.7),lerp(c,d,.44),h,true);
 arte(g,'veh_sinac_r',lerp(a,b,.5),d-4*S,h)
}
// Una lista por sendero y por tramo. Cada motivo indica la fracción del tramo,
// la celda, el ancho en S (negativo para la orilla de arriba) y la separación extra.
// Las bellotas y las raíces se concentran al entrar al robledal.
const orillasParque=[
 [
  [[.29,3,-21],[.67,6,26,4]],
  [[.14,0,21],[.46,10,-31],[.79,1,19,2]],
  [[.22,7,-29,1],[.59,11,33],[.71,3,-18,5]],
  [[.14,2,24],[.33,6,-26,3],[.78,9,39],[.88,3,16,7]],
  [[.13,1,-19],[.38,8,-42],[.47,10,-20,5],[.56,4,22,1],[.86,0,23,5]],
  [[.11,10,30],[.29,5,-24,2],[.47,2,22],[.66,0,-18,7],[.74,9,-38]]
 ],
 [
  [[.18,10,-28,2],[.6,1,21],[.84,3,-18]],
  [[.26,7,27],[.44,11,-31,1],[.78,2,22,5]],
  [[.19,6,-24],[.51,0,22],[.68,3,17,3]],
  [[.24,11,32],[.56,1,-22],[.85,10,27,1]],
  [[.13,8,37],[.22,6,18,4],[.28,5,-22],[.63,2,25,3],[.88,4,-19]],
  [[.13,7,27,1],[.35,9,-38],[.51,0,-20,4],[.79,4,22]]
 ],
 [
  [[.27,3,-20],[.56,6,26],[.79,1,-19,3]]
 ]
];
// El ángulo y la distancia a la línea cambian al girar el teléfono. Las posiciones
// a lo largo del sendero se conservan y las teselas comparten el mismo cálculo.
let ultimoPlanOrillas;
// Media anchura del sendero n a una fracción del largo, del lado de arriba (normal positiva) o del de abajo.
function mediaSendero(n,f,arriba){
 const red=terreno().trazados.senderos,pts=muestrasSendero(red[n],n),s=f*pts.at(-1).s;
 let j=0;while(j<pts.length-1&&pts[j+1].s<s)j++;
 const p=pts[j],q=pts[Math.min(j+1,pts.length-1)];
 // La orilla de arriba en pantalla es la de normal con ordenada negativa.
 const lado=k=>(p.ny<0)===arriba?k.izq:k.der;return (lado(p)+lado(q))/2
}
function planOrillas(e){
 const red=terreno().trazados.senderos,w=uX()*100,h=mundoH(),p=ultimoPlanOrillas;
 if(p&&p.red===red&&p.entrada===e&&p.w===w&&p.h===h&&p.escala===S)return p.lista;
 const lista=[],cw=e.ancho/e.columnas,ch=e.alto/e.filas;
 red.forEach((linea,n)=>{
  // Cada motivo se reparte por los tramos de control y se coloca a la misma fracción del largo de la línea curva.
  // Los motivos siguen el largo del sendero original; en Grandes se repiten tantas veces como se estiró el Cerro.
  const c=(linea.original||linea).control||linea,largo=l=>{const r=[0];for(let i=1;i<l.length;i++)r.push(r[i-1]+Math.hypot((l[i][0]-l[i-1][0])*w,(l[i][1]-l[i-1][1])*h));return r};
  const lc=largo(c),ll=largo(linea);
  for(let i=0;i<c.length-1;i++){
   for(const [q,celda,tam,extra=0] of orillasParque[n]?.[i]||[])for(let vez=0,veces=estira();vez<veces;vez++){
    const s=(vez+(lc[i]+q*(lc[i+1]-lc[i]))/lc.at(-1))/veces*ll.at(-1);let j=0;while(j<linea.length-2&&ll[j+1]<s)j++;
    const a=linea[j],b=linea[j+1],dx=(b[0]-a[0])*w,dy=(b[1]-a[1])*h,f=ll[j+1]>ll[j]?(s-ll[j])/(ll[j+1]-ll[j]):0;
    const angulo=dx<0?Math.atan2(-dy,-dx):Math.atan2(dy,dx);
    // Centrado en la orilla del sendero en ese punto: la mitad de adentro queda bajo la tierra y fuera de los 70 S libres.
    const ancho=Math.abs(tam)*S,alto=ancho*ch/cw,borde=mediaSendero(n,s/ll.at(-1),tam<0),d=Math.sign(tam)*Math.max(borde+(extra-2)*S,(SENDERO.minimo/2+2)*S+alto*.55);
    // Junto a un cruce, un motivo que caería dentro de otro sendero quedaría tapado por su tierra: se omite.
    const u=lerp(a[0],b[0],f),v=lerp(a[1],b[1],f),ox=-Math.sin(angulo)*d,oy=Math.cos(angulo)*d;
    if(red.some((otra,k)=>k!==n&&proyectarEnSendero(otra,X(u)+ox,Y(v)+oy).d<(SENDERO.minimo/2*S+alto/2)))continue;
    lista.push({u,v,n,angulo,ancho,alto,
     sx:celda%e.columnas*cw,sy:Math.floor(celda/e.columnas)*ch,radio:Math.hypot(ancho,alto)/2,ox,oy})
   }
  }
 });
 ultimoPlanOrillas={red,entrada:e,w,h,escala:S,lista};return lista
}
function pintarOrillas(g){
 if(g===lienzoNulo)return;
 const k='orillasSenderos',img=recursos.imagen(k);
 if(!img)return;
 const e=recursos.entrada(k),cw=e.ancho/e.columnas,ch=e.alto/e.filas,z=zonaTesela;
 for(const p of planOrillas(e)){
  const x=X(p.u)+p.ox,y=Y(p.v)+p.oy,r=p.radio;
  if(z&&(x+r<z[0]||x-r>z[2]||y+r<z[1]||y-r>z[3]))continue;
  g.save();g.translate(x,y);g.rotate(p.angulo);
  g.drawImage(img,p.sx,p.sy,cw,ch,-p.ancho*e.ancla[0],-p.alto*e.ancla[1],p.ancho,p.alto);
  g.restore()
 }
}
/* Senderos anchos para la danta, un tercio más angostos que la primera versión a pedido de Pablo: la tierra del parque
   mide de 71 a 97 S de ancho (84 S de media) y nunca deja menos de 70 S libres. Cada orilla entra y sale unos S por su
   cuenta, como un sendero pisado, y el ancho cambia con la distancia recorrida, no con la pantalla: es el mismo al ir,
   al volver, al girar el teléfono y en cada tesela. Las visitas siguen caminando por el eje. */
const SENDERO=Object.freeze({tierra:84,vaiven:8,orilla:3,borde:5,minimo:70,paso:10});
const muestrasSenderos=new WeakMap();
// Puntos del eje cada 10 S, en píxeles del mundo (cámara en el origen), con su normal y la media anchura de cada orilla.
function muestrasSendero(linea,n=0){
 const clave=[S,uX(),uY(),rect.x,rect.y].join(','),c=muestrasSenderos.get(linea);
 if(c?.clave===clave)return c.puntos;
 const P=linea.map(([u,v])=>[X(u)+cam.x,Y(v)+cam.y]),puntos=[];let s=0;
 for(let i=0;i<P.length-1;i++){
  const [ax,ay]=P[i],[bx,by]=P[i+1],L=Math.hypot(bx-ax,by-ay),k=Math.max(1,Math.ceil(L/(SENDERO.paso*S)));
  for(let j=0;j<k;j++){const t=j/k;puntos.push({x:ax+(bx-ax)*t,y:ay+(by-ay)*t,s:(s+L*t)/S})}
  s+=L
 }
 puntos.push({x:P.at(-1)[0],y:P.at(-1)[1],s:s/S});
 puntos.forEach((p,j)=>{
  const a=puntos[Math.max(0,j-1)],b=puntos[Math.min(puntos.length-1,j+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
  p.nx=-dy/d;p.ny=dx/d;
  const base=SENDERO.tierra+SENDERO.vaiven*(.6*Math.sin(p.s/97+n*1.7)+.4*Math.sin(p.s/41+n*2.9));
  p.izq=(base/2+SENDERO.orilla*Math.sin(p.s/23+n))*S;p.der=(base/2+SENDERO.orilla*Math.sin(p.s/29+n*1.3+1))*S
 });
 muestrasSenderos.set(linea,{clave,puntos});return puntos
}
// Contorno del sendero, desplazado por la cámara. extra agranda cada orilla (el borde oscuro).
function contornoSendero(g,puntos,extra){
 const dx=-cam.x,dy=-cam.y;g.beginPath();
 for(const p of puntos)g.lineTo(p.x+dx+p.nx*(p.izq+extra),p.y+dy+p.ny*(p.izq+extra));
 for(let j=puntos.length-1;j>=0;j--){const p=puntos[j];g.lineTo(p.x+dx-p.nx*(p.der+extra),p.y+dy-p.ny*(p.der+extra))}
 g.closePath()
}
// Extremos redondos, cada uno con su propio relleno: dentro del mismo trazo, el giro opuesto del círculo abriría un hueco.
function extremosSendero(g,puntos,extra){
 for(const p of [puntos[0],puntos.at(-1)]){g.beginPath();g.arc(p.x-cam.x,p.y-cam.y,(p.izq+p.der)/2+extra,0,TAU);g.fill()}
}
// Vegetación sobre el borde, después de la tierra. Solo se calcula al cambiar la red o la escala.
// Cada punto del eje está a lo sumo a medio paso de una muestra. Si el rectángulo toca la franja
// protegida, alguna muestra está a distancia <= hypot(semiancho, paso/2) de él (incluidos los extremos).
// Se deja además 1 S para el suavizado. Así también quedan libres los cruces y el interior de las curvas.
function invadePaso(muestras,x,y,a,b,cos,sin){
 const r=Math.hypot(SENDERO.minimo/2+1,SENDERO.paso/2)*S,tope=r+Math.hypot(a,b);
 for(const p of muestras){
  const dx=p.x-x,dy=p.y-y;
  if(Math.abs(dx)>tope||Math.abs(dy)>tope)continue;
  const u=Math.max(0,Math.abs(dx*cos+dy*sin)-a),v=Math.max(0,Math.abs(dy*cos-dx*sin)-b);
  if(u*u+v*v<=r*r)return true
 }
 return false
}
let ultimoBordeBosque;
function planBordeBosque(e){
 const red=terreno().trazados.senderos,lineas=red.map(muestrasSendero),previo=ultimoBordeBosque;
 if(previo?.e===e&&previo.lineas.length===lineas.length&&lineas.every((l,i)=>l===previo.lineas[i]))return previo.lista;
 const lista=[],muestras=lineas.flat(),cw=e.ancho/e.columnas,ch=e.alto/e.filas;
 // Sotobosque frecuente. Al oeste se suman más raíces, hojas y bellotas del robledal.
 const verdes=[0,1,2,3,4,5,6,7,16,17,18,19,20,21,22],robles=[8,9,10,11,12,13,14,15,23];
 lineas.forEach((l,n)=>{
  for(const lado of [-1,1]){
   const azar=semillaAzar(2603+301*n+lado*67),ultimas=[];
   let s=36+azar()*30;
   for(const p of l){
    if(p.s<s||p.s>l.at(-1).s-30)continue;
    const oeste=p.x<rect.x+36*uX(),grupo=azar()<(oeste ? .46 : .25)?robles:verdes;
    let i=Math.floor(azar()*grupo.length);
    while(ultimas.includes(grupo[i]))i=(i+1)%grupo.length;
    const celda=grupo[i],ancho=e.anchosS[celda]*S,alto=ancho*ch/cw;
    ultimas.push(celda);if(ultimas.length>4)ultimas.shift();
    // Grupos de matas alternan con claros, sin repetir un bloque en el Cerro largo.
    s=p.s+ancho/(2*S)+11+(azar()<.66?azar()*8:16+azar()*46);
    const angulo=clamp(Math.atan2(-p.nx*Math.sign(p.ny||1),Math.abs(p.ny)),-.42,.42);
    const cos=Math.cos(angulo),sin=Math.sin(angulo),radio=Math.hypot(ancho,alto)/2;
    const fondo=(Math.abs(p.nx*cos+p.ny*sin)*ancho+Math.abs(p.ny*cos-p.nx*sin)*alto)/2;
    const orilla=lado>0?p.izq:p.der,reflejo=azar()<.5;
    const d=Math.max(orilla-(2+azar()*6)*S,(SENDERO.minimo/2+1.5)*S)+fondo;
    const x=p.x+lado*p.nx*d,y=p.y+lado*p.ny*d;
    if(x+radio>rect.x+71*uX()||y-radio<rect.y+terreno().interamericana[1]*uY())continue;
    if(invadePaso(muestras,x,y,ancho/2,alto/2,cos,sin))continue;
    lista.push({x,y,angulo,reflejo,ancho,alto,radio,celda,sx:celda%e.columnas*cw,sy:Math.floor(celda/e.columnas)*ch})
   }
  }
 });
 ultimoBordeBosque={e,lineas,lista};return lista
}
function pintarBordeBosque(g){
 if(g===lienzoNulo)return;
 const k='orillasBosque',img=recursos.imagen(k),e=recursos.entrada(k);
 if(!img||!e?.anchosS)return;
 const z=zonaTesela,cw=e.ancho/e.columnas,ch=e.alto/e.filas;
 for(const p of planBordeBosque(e)){
  const x=p.x-cam.x,y=p.y-cam.y,r=p.radio;
  if(z&&(x+r<z[0]||x-r>z[2]||y+r<z[1]||y-r>z[3]))continue;
  g.save();g.translate(x,y);g.rotate(p.angulo);if(p.reflejo)g.scale(-1,1);
  g.drawImage(img,p.sx,p.sy,cw,ch,-p.ancho*e.ancla[0],-p.alto*e.ancla[1],p.ancho,p.alto);
  g.restore()
 }
}
function redSenderos(g){
 // Raíces, piedras, hojarasca y bellotas van debajo: la tierra las tapa del lado de adentro y el paso queda libre,
 // incluso en los cruces.
 pintarOrillas(g);
 const red=terreno().trazados.senderos,tierra=patron(g,'senderoTierra');
 // Con la paleta C el borde es ámbar oscuro: el sendero se lee sobre el pasto claro y sobre la penumbra.
 g.save();
 g.fillStyle=terreno().colores?.borde||'#c9a96e';
 red.forEach((l,n)=>{const m=muestrasSendero(l,n);contornoSendero(g,m,SENDERO.borde*S);g.fill('nonzero');extremosSendero(g,m,SENDERO.borde*S)});
 g.fillStyle=tierra||'#efd8a2';
 red.forEach((l,n)=>{const m=muestrasSendero(l,n);contornoSendero(g,m,0);g.fill('nonzero');extremosSendero(g,m,0)});
 g.restore();pintarBordeBosque(g)
}
// Marco de referencia de un teléfono (mismas proporciones que reajustar en paisaje.js), en píxeles CSS.
function marcoReferencia(w,h,m){
 const an=w/h>=1.2,s=an?Math.min(h/477,w/740):Math.min(w/421,h/730),rw=Math.min(.954*w,h*1.76),rh=h*(an?.461:.516);
 return {S:s,X:u=>rw*m.ancho*u/(m.escala||100),Y:v=>rh*m.alto*v/100}
}
function tramoEn(f,px,py,a,b){
 const ax=f.X(a[0]),ay=f.Y(a[1]),dx=f.X(b[0])-ax,dy=f.Y(b[1])-ay,l=dx*dx+dy*dy;
 const q=l?clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;return Math.hypot(px-ax-q*dx,py-ay-q*dy)
}
/* Plan del bosque: posición en porcentajes del mundo, alto en unidades S, sentido y clave de cada árbol.
   Se calcula una sola vez por escena y ruta, con un teléfono en horizontal y otro en vertical: cada árbol debe dejar
   libres los senderos, los objetos y la Interamericana en las dos orientaciones. Así el bosque es el mismo al girar
   el teléfono o al volver por el mismo sendero, y no depende de que el arte ya esté cargado. */
const planesBosque=new Map();
function planBosque(){
 const t=terreno(),clave=idEscena()+'|'+fase().id+'|'+estira();
 if(planesBosque.has(clave))return planesBosque.get(clave);
 const m=t.mundo||{ancho:1,alto:1},marcos=[marcoReferencia(873,393,m),marcoReferencia(393,873,m)];
 const red=t.trazados.senderos,objs=fase().objetos,[c0,c1]=[t.claro.cesped[0]-t.claro.cesped[2],t.providencia[1]];
 const plan=[];
 for(const franja of t.bosque){
  const rng=semillaAzar(franja.semilla),[x0,x1]=franja.x;
  // Primero los árboles grandes y después arbustos y helechos entre ellos.
  for(const [grande,cuantos] of [[true,franja.grandes],[false,franja.chicos]]){
   for(let k=0,n=0;k<cuantos*14&&n<cuantos;k++){
    const u=x0+rng()*(x1-x0),v=14+rng()*84,azar=rng(),flip=rng()<.5;
    if(u>c0&&u<c1)continue;
    // Robles aprobados: el joven al entrar al bosque y el adulto dentro del robledal, con su alto de referencia;
    // hacia el norte quedan algo más lejos y bajan hasta un 18 %.
    const roble=!grande?null:franja.joven&&u>=franja.joven[0]&&u<franja.joven[1]?'robleJoven':franja.roble||null;
    const lejos=.82+.18*clamp((v-14)/60,0,1);
    let hS=roble==='robleJoven'?112*lejos:roble==='robleAdulto'?153*lejos:grande?95+azar*60:34+azar*26;
    // Ninguna copa tapa la Interamericana.
    for(const f of marcos)hS=Math.min(hS,(f.Y(v)-f.Y(t.interamericana[1]+1))/.95/f.S);
    if(hS<(grande?60:22))continue;
    // La copa también debe quedar fuera de los senderos, no solo la base del tronco. Alrededor del quetzal queda
    // lugar para el aguacatillo y su raíz (unos 69 S al suroeste del quetzal), y alrededor de los objetos grandes,
    // para su copa.
    const alturas=grande?[0,.35,.7]:[0,.5];
    const libre=marcos.every(f=>{
     const x=f.X(u),y=f.Y(v),h=hS*f.S;
     // Fuera del sendero ancho: el tronco y la copa de los grandes, y las matas bajas, no entran a la tierra ni a su borde.
     const fuera=(SENDERO.tierra+SENDERO.vaiven)/2+SENDERO.orilla+SENDERO.borde;
     return red.every(l=>l.slice(1).every((p,i)=>alturas.every(q=>tramoEn(f,x,y-h*q,l[i],p)>(grande?Math.max(h*.3,(fuera+6)*f.S):(fuera+4)*f.S))))&&
      objs.every(o=>Math.hypot(f.X(o[2])-x,f.Y(o[3])-y)>(grande?Math.max(70,o[4]*.62,o[1]==='quetzal'?120:0):o[1]==='quetzal'?90:36)*f.S&&
      (o[1]!=='quetzal'||Math.hypot(f.X(o[2])-66*f.S-x,f.Y(o[3])+18*f.S-y)>70*f.S))&&
      plan.every(p=>Math.hypot(f.X(p.u)-x,f.Y(p.v)-y)>(p.grande&&grande?60:24)*f.S)
    });
    if(libre){plan.push({u,v,hS,grande,flip,roble});n++}
   }
  }
 }
 plan.sort((a,b)=>a.v-b.v);
 planesBosque.set(clave,plan);return plan
}
// Bosque entre los senderos: arbustos y helechos en la capa estática; los árboles grandes se ordenan en cada cuadro
// con la danta y las visitas (ver dibujablesSector), para que la danta pase por delante y por detrás.
function bosqueSenderos(g){
 for(const p of planBosque()){
  if(p.grande)continue;
  const x=X(p.u),y=Y(p.v),h=p.hS*S;
  if(x<-h*1.2||x>W+h*1.2||fueraDeZona(x,y,h*1.2))continue;
  arte(g,p.flip?'shrub1':'fern2',x,y,h,p.flip)
 }
}
// Un roble sin arte registrado, o cuya carga falló, se dibuja con oak1 u oak2 en el mismo lugar, tamaño y sentido.
const claveArbol=p=>p.roble&&recursos.imagen(p.roble)?p.roble:p.flip?'oak1':'oak2';
function pintarArbolBosque(g,p,x,y,h){
 const k=claveArbol(p),r=recursos.proporcion(k)??(atlas[k][2]/atlas[k][3]);
 // La sombra no es más ancha que la copa: los robles aprobados son más angostos que oak1 y oak2.
 sombra(g,x+(.5-(recursos.imagen(k)?recursos.entrada(k).ancla?.[0]??.5:.5))*h*r*(p.flip?-1:1),y,h*Math.min(.43,r*.5),1,terreno().colores?.sombra);
 arte(g,k,x,y,h,p.flip)
}
// Todos los árboles grandes, para el mapa de la pausa.
function arbolesBosque(g){
 if(!terreno().bosque)return;
 for(const p of planBosque())if(p.grande)pintarArbolBosque(g,p,X(p.u),Y(p.v),p.hS*S)
}
Object.assign(capasProvisionales,{interamericana,providencia:caminoProvidencia,claro:claroPuesto,senderos:redSenderos,bosque:bosqueSenderos});
// Tránsito de la Interamericana de lado a lado del mundo, por los dos carriles. En Vida libre hay cuatro vehículos cada
// cinco pantallas, con la misma velocidad, y cada uno sigue la curva de la calzada sin salir de su carril.
function traficoSector(t){
 // Más lejos que el parqueo, así que nunca más altos que sus carros; la calzada sigue poniendo el límite.
 const v=datos.reducir?5:t,ancho=mundoW()+200*S,[a,b]=terreno().interamericana,h=Math.min(46*S,(Y(b)-Y(a))*1.6);
 const curva=terreno().curva,n=curva?4*Math.ceil(anchoMundo()/5):4;
 for(let k=0;k<n;k++){
  const ida=k%2,x=((v*(ida?110:90)*S+k*ancho/n)%ancho)-100*S;
  const name=['veh_car_blue','veh_car_yellow','veh_suv','veh_car_red'][k%4];
  // Las ruedas sobre cada carril: el de ida en la mitad cercana y el de vuelta en la lejana.
  const px=ida?X(0)+x:X(escalaX())-x;
  if(px<-120*S||px>W+120*S)continue;
  let y=Y(lerp(a,b,ida?.92:.5)),giro=0;
  if(curva){const u=(px-X(0))/uX();y+=curva(u)*uY();giro=Math.atan((curva(u+.5)-curva(u-.5))*uY()/uX())*(ida?1:-1)}
  arte(ctx,name,px,y,h,!ida,giro)
 }
}
function pintarVisitante(v){
 const x=X(v.x),y=Y(v.y),h=90*S;
 if(x<-h||x>W+h)return;
 sombra(ctx,x,y,h*.3,.6);
 // Estado de la hoja de fotogramas: reposo cuando espera o mira a la danta sin moverse.
 const accion=v.estado==='foto'||v.estado==='ofrece';
 const quieto=!accion&&(datos.reducir||v.pausa>0||(v.estado==='camina'&&v.cerca>0)||(v.estado==='acerca'&&!v.vel));
 const pose=quieto?'reposo':v.estado==='acerca'?'camina':v.estado;
 arte(ctx,v.figura,x,y,h,v.mirada<0,0,pose);
 if(v.estado==='foto'){
  // La foto se indica con un ícono, sin destello.
  const cx=x,cy=y-h*1.12;
  if(recursos.imagen('iconoFoto')){arte(ctx,'iconoFoto',cx,cy,26*S);return}
  oval(ctx,cx,cy,13*S,11*S,'#fffbed',ART.ink,1.6*S);
  trazo(ctx,`M${cx-7*S} ${cy-3*S} h${4*S} l${2*S} ${-2.5*S} h${3*S} l${2*S} ${2.5*S} h${3*S} v${8*S} h${-14*S}Z`,'#4b5563',ART.ink,1);
  oval(ctx,cx+S,cy+1.4*S,2.6*S,2.6*S,'#bfe6f2',ART.ink,1)
 }else if(v.estado==='ofrece'){
  if(recursos.imagen('comidaVisitante'))arte(ctx,'comidaVisitante',x+v.mirada*h*.34,y-h*.5,12*S);
  else oval(ctx,x+v.mirada*h*.34,y-h*.5,7*S,5*S,'#e7b56b',ART.ink,1.4*S)
 }
}
function pintarVehiculoCamino(){
 const v=vehiculoCamino,[p0,p1]=terreno().providencia,x=X((p0+p1)/2),y=Y(v.y),h=altoVehiculoCamino(v);
 if(x<-h*1.2||x>W+h*1.2)return;
 // Con arte: vista de frente cuando baja hacia la cámara y de espaldas cuando sube hacia la Interamericana.
 const clave=(v.dir>0?'vehiculoFrente':'vehiculoEspalda')+(v.tipo+1);
 if(recursos.imagen(clave)){sombra(ctx,x,y,h*.6,.7);arte(ctx,clave,x,y,h)}else cocheFrontal(ctx,x,y,h,v.dir,v.tipo)
}
// Elementos que se ordenan por profundidad junto con los objetos y la danta.
/* Plantas parecidas junto a lo que se busca en los capítulos 1 y 2 y en el parque de Vida libre. La dalia con botón
   tiene cerca matas de dalia sin flores, y la chusquea, pasto alto sin cañas ni nudos: se reconocen por el rasgo que
   nombra la tarea. Peques ve dos y Grandes, cuatro. No son objetos: no se tocan ni cuentan, y nunca quedan en la
   tierra de un sendero ni encima de otro objeto. Una mata baja tapa el pie de lo buscado, sin tapar el rasgo. */
const ESCONDITES={otra:{k:'dalia2',parecidas:['hojas','hojas','hojas','hojas']},macolla:{k:'bambu',parecidas:['macollaPasto','macollaPasto','macollaPasto','macollaPasto']}};
const LUGARES_PARECIDAS=[[-150,12],[158,-20],[-104,-64],[118,58]];
const RUTAS_ESCONDITE=['despertar','senderos','parque'];
function plantasParecidas(objs=objetos()){
 const lista=[];
 if(!juega||!RUTAS_ESCONDITE.includes(fase().id))return lista;
 const red=terreno().trazados?.senderos||[],fuera=((SENDERO.tierra+SENDERO.vaiven)/2+SENDERO.orilla+SENDERO.borde+6)*S;
 for(const o of objs){
  const e=ESCONDITES[o.id];
  if(!e||o.k!==e.k||o.imagen)continue;
  LUGARES_PARECIDAS.slice(0,datos.peques?2:4).forEach(([dx,dy],i)=>{
   const x=o.x+dx*S,y=o.y+dy*S,h=o.h*(.86+.04*i),k=e.parecidas[i],flip=i%2===1;
   if(red.some(l=>proyectarEnSendero(l,x,y).d<fuera))return;
   if(objs.some(q=>q!==o&&Math.hypot(q.x-x,q.y-y)<Math.max(q.w,q.h)*.5+h*.45))return;
   lista.push({x,y,w:h*.8,h,parecida:k,de:o.id,pintar:()=>{sombra(ctx,x,y,h*.33,.65,terreno().colores?.sombra);arte(ctx,k,x,y,h,flip,Math.sin(tiempo*1.4+x)*.032*!datos.reducir)}})
  });
  const hm=o.h*(datos.peques?.3:.42),mx=o.x+o.w*.17;
  lista.push({x:mx,y:o.y+2*S,w:hm,h:hm,tapa:o.id,pintar:()=>arte(ctx,'fern1',mx,o.y+2*S,hm,true)})
 }
 return lista
}
function dibujablesSector(){
 const lista=plantasParecidas();
 if(terreno().bosque){
  const px=X(estado.x),py=Y(estado.y);
  for(const p of planBosque()){
   if(!p.grande)continue;
   const x=X(p.u),y=Y(p.v),h=p.hS*S,k=claveArbol(p),w=h*(recursos.proporcion(k)??atlas[k][2]/atlas[k][3]);
   if(x<-w||x>W+w||y<-20*S||y-h>H)continue;
   const cx=x+(.5-(recursos.imagen(k)?recursos.entrada(k).ancla?.[0]??.5:.5))*w*(p.flip?-1:1);
   lista.push({y,x,w,h,pintar:()=>{
    // Igual que los objetos: si la danta queda detrás de la copa, el árbol se aclara para no perderla.
    const tapa=y>py+4&&Math.abs(px-cx)<w*.45&&py>y-h-20*S;
    ctx.save();if(tapa)ctx.globalAlpha=.53;pintarArbolBosque(ctx,p,x,y,h);ctx.restore()
   }})
  }
 }
 if(rasgo('visitantes'))for(const v of visitantes)lista.push({y:Y(v.y),x:X(v.x),w:40*S,h:90*S,pintar:()=>pintarVisitante(v)});
 if(terreno().cerro)lista.push(...dibujablesCerro());
 if(rasgo('providencia')&&vehiculoCamino){const h=altoVehiculoCamino(vehiculoCamino);lista.push({y:Y(vehiculoCamino.y),x:X((terreno().providencia[0]+terreno().providencia[1])/2),w:h*1.15,h,pintar:pintarVehiculoCamino})}
 return lista
}
