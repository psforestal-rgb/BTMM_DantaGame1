/* ¡Ahora conducís vos!: microjuego del capítulo 6, La carretera.
   Después de los tres hallazgos, Chaleco, la guardaparque de la orilla limpia, presenta desde la libreta un viaje
   imaginario: quien juega ayuda a la persona adulta que maneja a tomar tres decisiones. Antes de la curva, qué avisa la
   señal de la danta (que puede haber dantas cerca; nunca un lugar para cruzar). Desde el vehículo, qué hacer al ver una
   danta junto al bosque (bajar la velocidad y prestar atención); esta decisión es la pregunta final del capítulo, que ya
   no se repite. Al terminar la merienda, dónde va la envoltura (en la mochila, para llevarla). Nadie conduce un vehículo
   real ni baja a la carretera, la danta nunca come residuos ni comida de personas, y no hay carreras, frenazos, choques,
   bocinas ni premios por velocidad. Los carros van por la derecha de su sentido.
   El estado, las vistas, Vida libre y la insignia Protector de los caminos son los de momentosLibreta (explora/libreta.js).
   En Peques un error también resalta la opción útil. Al acertar la segunda decisión el carro avanza despacio por su
   carril durante unos segundos; con Reducir el movimiento la lámina queda quieta con el carro a mitad de camino.
   La señal usa la pieza avisoDanta de la escena (ya cargada mientras se juega la carretera); la mochila,
   mochilaCarretera, se pide en la merienda y en el final y se suelta al dejarlos; la insignia, al pintarla. Sin WebP se
   usa el respaldo dibujado por código y la actividad siempre se puede terminar. */
const conducir=(()=>{
 const C=conducirCarretera,TINTA='#322e3f',ACENTO='#eaa449';
 const momento=m=>C.momentos[m?.paso]||null;
 const anillo=anilloLibreta;
 function cieloTarde(g,w,h,hasta){
  g.fillStyle=degradado(g,0,h*hasta,'#f5bd88','#fde4b5');g.fillRect(0,0,w,h*hasta);
  g.fillStyle='#8fa3a6';g.beginPath();g.moveTo(0,h*hasta);
  for(let x=0;x<=w;x+=w/24)g.lineTo(x,h*hasta-h*(.06+.03*Math.sin(x/w*6+1)+.02*Math.cos(x/w*11)));
  g.lineTo(w,h*hasta);g.closePath();g.fill()
 }
 // Una franja de bosque montano: copas redondeadas con su sombra.
 function bosque(g,w,h,y,alto,semilla=19){
  const rng=semillaAzar(semilla);
  g.fillStyle='#3f6f57';g.fillRect(0,y,w,alto);
  for(let i=0;i<Math.ceil(w/12)+2;i++){const x=i*12+rng()*6,r=alto*(.45+.35*rng());oval(g,x,y+alto*.15,r*.9,r*.7,i%3?'#4f8460':'#2f5c48')}
 }
 function pasto(g,w,h,desde){g.fillStyle=degradado(g,h*desde,h,'#a9b85f','#6f9a5c','#3f7356');g.fillRect(0,h*desde,w,h*(1-desde))}
 // La vía en una franja horizontal: márgenes claros y la raya amarilla del centro.
 function via(g,w,y0,y1){
  g.fillStyle='#c8b183';g.fillRect(0,y0-2,w,y1-y0+4);g.fillStyle='#727377';g.fillRect(0,y0,w,y1-y0);
  g.save();g.strokeStyle='#fff8d1';g.lineWidth=1.3;for(const v of [y0+2,y1-2]){g.beginPath();g.moveTo(0,v);g.lineTo(w,v);g.stroke()}
  g.strokeStyle='#ffd56b';g.lineWidth=1.8;g.setLineDash([w*.07,w*.05]);g.beginPath();g.moveTo(0,(y0+y1)/2);g.lineTo(w,(y0+y1)/2);g.stroke();g.restore()
 }
 // La señal: el WebP avisoDanta o un rombo amarillo con la silueta de la danta del atlas.
 function senal(g,x,y,hh){
  sombra(g,x,y,hh*.2,.6);
  if(recursos.imagen('avisoDanta')){arte(g,'avisoDanta',x,y,hh);return {x,y:y-hh*.62,r:hh*.36}}
  linea(g,x,y,x,y-hh*.55,'#644d38',Math.max(2,hh*.05));
  g.save();g.translate(x,y-hh*.72);g.rotate(Math.PI/4);
  g.fillStyle='#ffcf46';g.strokeStyle='#383733';g.lineWidth=Math.max(1.4,hh*.03);
  g.fillRect(-hh*.2,-hh*.2,hh*.4,hh*.4);g.strokeRect(-hh*.2,-hh*.2,hh*.4,hh*.4);g.restore();
  arte(g,'danta',x,y-hh*.6,hh*.22);
  return {x,y:y-hh*.72,r:hh*.36}
 }
 function mochila(g,x,y,hh,cerrada=true){
  if(cerrada&&recursos.imagen('mochilaCarretera')){sombra(g,x,y,hh*.3,.7);arte(g,'mochilaCarretera',x,y,hh);return}
  sombra(g,x,y,hh*.3,.7);
  trazo(g,`M${x-hh*.32} ${y} L${x-hh*.36} ${y-hh*.7} Q${x} ${y-hh*1.02} ${x+hh*.36} ${y-hh*.7} L${x+hh*.32} ${y}Z`,'#d9733f',TINTA,1.6);
  oval(g,x,y-hh*.32,hh*.2,hh*.13,'#c45f31',TINTA,1.2);
  if(cerrada){trazo(g,`M${x-hh*.35} ${y-hh*.66} Q${x} ${y-hh*.42} ${x+hh*.35} ${y-hh*.66}`,'',TINTA,1.6);linea(g,x,y-hh*.56,x,y-hh*.46,'#f2d16b',2)}
  else oval(g,x,y-hh*.74,hh*.28,hh*.08,'#5a2f1d',TINTA,1.2)
 }
 function envoltura(g,x,y,s,giro=0){
  g.save();g.translate(x,y);g.rotate(giro);
  trazo(g,`M${-s} ${-s*.4} L${-s*.6} ${-s*.6} L${s*.7} ${-s*.5} L${s} ${-s*.25} L${s*.8} ${s*.45} L${-s*.7} ${s*.5} Z`,'#5fb6d9',TINTA,1.2);
  linea(g,-s*.3,-s*.2,s*.4,s*.2,'#f6f1e1',Math.max(1,s*.18));g.restore()
 }
 function carro(g,x,y,hh,k='veh_suv'){sombra(g,x,y,hh*.7,.6);arte(g,k,x,y,hh)}
 // Escena de la vía vista desde el bosque: la danta queda en el borde del bosque cercano, nunca en el asfalto.
 function escenaVia(g,w,h,{x=.5,k='veh_suv',lineas=false,quieto=false,camara=false,danta=true}={}){
  cieloTarde(g,w,h,.24);bosque(g,w,h,h*.2,h*.2,7);pasto(g,w,h,.4);
  const y0=h*.42,y1=h*.66;via(g,w,y0,y1);
  // Carril cercano: el que va hacia la derecha, por la derecha de su sentido.
  const yc=y0+(y1-y0)*.86,hc=h*.26,xc=w*x;
  if(lineas)for(let i=0;i<3;i++)linea(g,xc-hc*.9-i*hc*.25,yc-hc*(.25+.15*i),xc-hc*1.6-i*hc*.25,yc-hc*(.25+.15*i),'#fffbed',2.2);
  carro(g,xc,yc,hc);
  if(camara){const cx=xc+hc*.1,cy=yc-hc*1.15;oval(g,cx,cy,hc*.32,hc*.24,'#fffbed',TINTA,1.4);g.fillStyle=TINTA;g.fillRect(cx-hc*.16,cy-hc*.08,hc*.32,hc*.18);oval(g,cx,cy+hc*.01,hc*.06,hc*.06,'#fffbed')}
  if(quieto){const gx=w*.12,gy=h*.14,r=h*.1;oval(g,gx,gy,r,r,'#fffbed',TINTA,1.4);linea(g,gx,gy,gx-r*.7,gy+r*.2,'#2f8f5b',2.2);oval(g,gx,gy,r*.12,r*.12,TINTA)}
  const rng=semillaAzar(23);
  for(let i=0;i<7;i++)mataParamo(g,'pajonal',w*rng(),h*(.78+.2*rng()),h*.1,rng()<.5);
  const d=[w*.2,h*.96,h*.34];
  if(danta){sombra(g,d[0],d[1],d[2]*.6,.9);arte(g,'danto',d[0],d[1],d[2],true);mataParamo(g,'chusquea',d[0]-d[2]*.75,d[1]+1,d[2]*.9)}
  return {danta:d,carro:[xc,yc,hc],via:[y0,y1]}
 }
 function pintarLamina(g,w,h,m,pista,avance){
  const id=momento(m)?.id,bien=m.resuelto;
  if(id==='senal'){
   cieloTarde(g,w,h,.3);bosque(g,w,h,h*.26,h*.18,11);pasto(g,w,h,.42);
   // Una curva hacia la derecha, más angosta a lo lejos.
   g.save();g.lineCap='butt';
   for(const [color,ancho] of [['#c8b183',.36],['#727377',.32]]){g.strokeStyle=color;g.lineWidth=h*ancho;g.beginPath();g.moveTo(w*.18,h*1.1);g.quadraticCurveTo(w*.3,h*.55,w*.82,h*.46);g.stroke()}
   g.strokeStyle='#ffd56b';g.lineWidth=2;g.setLineDash([10,8]);g.beginPath();g.moveTo(w*.18,h*1.1);g.quadraticCurveTo(w*.3,h*.55,w*.82,h*.46);g.stroke();g.restore();
   const s=senal(g,w*.74,h*.92,h*.62);
   if(pista&&!bien)anillo(g,s.x,s.y,s.r,s.r);
   return {senal:s}
  }
  if(id==='velocidad'){
   const r=escenaVia(g,w,h,{x:bien?(avance==null?.55:.3+.5*avance):.5});
   if(pista&&!bien)anillo(g,r.danta[0],r.danta[1]-r.danta[2]*.45,r.danta[2]*.75,r.danta[2]*.55);
   return r
  }
  if(id==='merienda'){
   // Dentro del carro: la ventana muestra la orilla y en el asiento están la mochila y la envoltura.
   g.fillStyle='#e9dcc6';g.fillRect(0,0,w,h);
   g.save();g.beginPath();g.roundRect?.(w*.08,h*.08,w*.84,h*.42,14);g.clip();
   cieloTarde(g,w,h,.26);bosque(g,w,h,h*.2,h*.12,5);pasto(g,w,h,.32);via(g,w,h*.4,h*.5);g.restore();
   g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.roundRect?.(w*.08,h*.08,w*.84,h*.42,14);g.stroke();
   g.fillStyle='#5a6b8c';g.beginPath();g.roundRect?.(w*.04,h*.56,w*.92,h*.4,18);g.fill();
   const mx=w*.36,my=h*.92,mh=h*.38;
   mochila(g,mx,my,mh,bien);
   if(!bien)envoltura(g,w*.64,h*.8,h*.07,.3);
   if(pista&&!bien)anillo(g,mx,my-mh*.5,mh*.45,mh*.58);
   return {mochila:[mx,my,mh]}
  }
  return null
 }
 function pintarOpcion(g,w,h,id){
  if(id==='dantas'){cieloTarde(g,w,h,.3);bosque(g,w,h,h*.26,h*.22,3);pasto(g,w,h,.48);sombra(g,w*.5,h*.94,h*.3);arte(g,'danto',w*.5,h*.94,h*.5,true);mataParamo(g,'chusquea',w*.22,h*.96,h*.42);return}
  if(id==='curva'){
   cieloTarde(g,w,h,.3);pasto(g,w,h,.3);
   g.save();g.lineCap='butt';for(const [c,a] of [['#c8b183',.3],['#727377',.26]]){g.strokeStyle=c;g.lineWidth=h*a;g.beginPath();g.moveTo(w*.3,h*1.1);g.quadraticCurveTo(w*.3,h*.4,w*.95,h*.38);g.stroke()}g.restore();
   // Flecha curva.
   g.save();g.strokeStyle='#fffbed';g.lineWidth=3;g.beginPath();g.moveTo(w*.34,h*.92);g.quadraticCurveTo(w*.35,h*.5,w*.7,h*.43);g.stroke();
   trazo(g,`M${w*.7} ${h*.34} L${w*.82} ${h*.43} L${w*.7} ${h*.52}Z`,'#fffbed');g.restore();return
  }
  if(id==='parqueo'){
   cieloTarde(g,w,h,.3);pasto(g,w,h,.3);
   g.fillStyle='#b9aa8a';g.fillRect(w*.08,h*.5,w*.84,h*.4);g.strokeStyle='#fffbed';g.lineWidth=1.5;
   for(let i=1;i<4;i++){g.beginPath();g.moveTo(w*(.08+.21*i),h*.52);g.lineTo(w*(.08+.21*i),h*.88);g.stroke()}
   carro(g,w*.4,h*.86,h*.3,'veh_car_blue');
   linea(g,w*.8,h*.86,w*.8,h*.38,'#644d38',2.4);g.fillStyle='#2f6db3';g.fillRect(w*.7,h*.14,w*.2,h*.26);
   g.fillStyle='#fffbed';g.font='700 '+Math.round(h*.22)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('P',w*.8,h*.28);return
  }
  if(id==='despacio'){escenaVia(g,w,h,{quieto:true});return}
  if(id==='rapido'){escenaVia(g,w,h,{x:.62,lineas:true});return}
  if(id==='foto'){escenaVia(g,w,h,{x:.48,camara:true});return}
  if(id==='mochila'){cieloTarde(g,w,h,.2);pasto(g,w,h,.2);mochila(g,w*.5,h*.95,h*.66,false);envoltura(g,w*.5,h*.16,h*.08,.4);
   trazo(g,`M${w*.46} ${h*.27} L${w*.54} ${h*.27} L${w*.54} ${h*.36} L${w*.6} ${h*.36} L${w*.5} ${h*.45} L${w*.4} ${h*.36} L${w*.46} ${h*.36}Z`,'#fffbed',TINTA,1);return}
  if(id==='orilla'){cieloTarde(g,w,h,.22);via(g,w,h*.24,h*.46);pasto(g,w,h,.5);for(let i=0;i<4;i++)mataParamo(g,'pajonal',w*(.12+.26*i),h*.98,h*.2,i%2);envoltura(g,w*.52,h*.78,h*.11,-.4);return}
  if(id==='ventana'){cieloTarde(g,w,h,.3);pasto(g,w,h,.3);via(g,w,h*.52,h*.86);carro(g,w*.42,h*.84,h*.5);
   envoltura(g,w*.78,h*.34,h*.09,.9);for(let i=0;i<3;i++)linea(g,w*(.62+.03*i),h*(.46-.04*i),w*(.7+.03*i),h*(.4-.04*i),'#fffbed',1.6);return}
 }
 function pintarResumen(g,w,h,id){
  if(id==='dantas'){cieloTarde(g,w,h,.3);pasto(g,w,h,.3);senal(g,w*.5,h*.96,h*.86);return}
  if(id==='despacio'){pintarOpcion(g,w,h,'despacio');return}
  cieloTarde(g,w,h,.2);pasto(g,w,h,.2);mochila(g,w*.5,h*.95,h*.7,true)
 }
 // Insignia: el WebP insigniaProtectorCaminos o, sin él, la vía y la señal de la danta en un círculo de la paleta C.
 async function pintarInsignia(cv,id,D){
  const g=lienzoLibreta(cv,D,D),k='insigniaProtectorCaminos';
  if(recursos.imagen(k)){g.translate(D/2,D/2);recursos.dibujar(g,k,D,0,true);return}
  g.fillStyle=ACENTO;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(D/2,D/2,D/2-6,0,TAU);g.clip();
  cieloTarde(g,D,D,.45);pasto(g,D,D,.45);via(g,D,D*.62,D*.78);senal(g,D*.5,D*.98,D*.62);g.restore();
  g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.stroke();
  if(!recursos.entrada(k))return;
  try{
   const [img]=await recursos.pedir([k]);
   if(!img||cv.isConnected===false)return;
   const destino=lienzoLibreta(cv,D,D);destino.translate(D/2,D/2);recursos.dibujar(destino,k,D,0,true)
  }finally{recursos.soltar([k])}
 }
 const api=momentosLibreta({datos:C,titulo:'¡Ahora conducís vos!',tipo:'conducir',claveLibre:'conducirLibre',contador:'Decisión',
  // La mochila se pide en la merienda y en el final; se suelta al dejarlos.
  clavesVista:m=>m.paso>=2?['mochilaCarretera']:[],
  pintarOpcion,pintarLamina,pintarResumen,pintarInsignia,resaltarEnPeques:true,
  resumen:{senal:'La señal',velocidad:'Despacio',merienda:'La mochila'},
  // Al acertar la segunda decisión, el carro avanza despacio unos cuatro segundos y se detiene.
  animarAcierto:(m,t)=>momento(m)?.id==='velocidad'&&t<=4.2?Math.min(1,t/4):null,
  // La decisión de la velocidad ya fue la pregunta final: el capítulo se cierra sin repetirla.
  alTerminar:()=>completar()});
 return Object.assign(api,{pintarInsignia,pintarOpcion,pintarLamina})
})();
