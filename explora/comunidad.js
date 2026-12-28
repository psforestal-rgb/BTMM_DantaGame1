/* Una comunidad amiga de las dantas: microjuego del capítulo 7, El poblado.
   Después del roble, Gorro presenta desde la libreta tres situaciones del mismo poblado: dónde se quedan el perro y el
   gato de la vecina, qué hace la visita con su merienda frente a la soda y desde dónde mira a la danta que vuelve al
   bosque. Cada opción cambia la ilustración: se ve a la persona hacer lo que se eligió y cómo responde la danta. La
   última situación es la pregunta final del capítulo, que ya no se repite: al terminar se cierra la aventura.
   La despedida depende de la última conducta observable de cada persona (comunidadPoblado.conductas), que se guarda en
   el avance por encuentro (trato) y cambia si la persona cambia: con una conducta amable la danta la mira y le manda
   desde lejos un solo beso, un corazón de bellota que sale de la trompa, sube hacia esa persona y se desvanece antes de
   alcanzarla; con las demás vuelve la mirada al bosque, mueve una oreja y sigue. El ofrecimiento de pan se ve siempre
   como ejemplo en la soda, aunque se acierte todo, y la danta nunca toma el pan ni come cultivos o comida de mascotas.
   El beso no nace de la cercanía ni de tocar a la danta: solo de la conducta. Se anima una sola vez por persona
   (despedidas): un doble toque, un giro, volver a abrir el panel o reanudar la partida muestran la composición fija.
   Con Reducir el movimiento las dos despedidas son composiciones fijas bien distintas, con un texto breve.
   El estado, las vistas, Vida libre y la insignia Amigo de las dantas son los de momentosLibreta (explora/libreta.js).
   Las piezas de la escena (casaPoblado, sodaPoblado, huertaPoblado, mascotasPoblado, vecinaPoblado, visitanteCamara,
   robleAdulto) ya están cargadas mientras se juega el poblado; corazonBellota, comidaVisitante y mochilaCarretera se piden
   en la situación que los muestra y se sueltan al dejarla; iconoFoto se pide en la foto; la insignia, al pintarla. Sin
   un WebP se usa el respaldo dibujado por código y la actividad siempre se puede terminar. */
const comunidad=(()=>{
 const P=comunidadPoblado,TINTA='#322e3f',ACENTO='#eaa449',CORAL='#f07c6b';
 const momento=m=>P.momentos[m?.paso]||null;
 const anillo=anilloLibreta;
 const amable=c=>P.amables.includes(c);
 const img=k=>!!recursos.imagen(k);
 function cieloOcaso(g,w,h,hasta){
  g.fillStyle=degradado(g,0,h*hasta,'#f2a98a','#fcd7ad');g.fillRect(0,0,w,h*hasta);
  g.fillStyle='#8e98ad';g.beginPath();g.moveTo(0,h*hasta);
  for(let x=0;x<=w;x+=w/24)g.lineTo(x,h*hasta-h*(.05+.03*Math.sin(x/w*6)+.02*Math.cos(x/w*13)));
  g.lineTo(w,h*hasta);g.closePath();g.fill()
 }
 function suelo(g,w,h,desde){g.fillStyle=degradado(g,h*desde,h,'#c9c27a','#98b668','#4f7d55');g.fillRect(0,h*desde,w,h*(1-desde))}
 // Sendero peatonal de tierra que sale hacia la derecha, donde espera el roble.
 function sendero(g,w,h){
  g.save();g.fillStyle='#e6c990';g.beginPath();g.moveTo(w*.05,h);g.quadraticCurveTo(w*.42,h*.62,w,h*.66);
  g.lineTo(w,h*.8);g.quadraticCurveTo(w*.5,h*.76,w*.32,h);g.closePath();g.fill();g.restore()
 }
 function bosqueBorde(g,x,y,hh,semilla=5){const r=semillaAzar(semilla);for(let i=0;i<5;i++)arte(g,i%2?'shrub1':'fern1',x+(r()-.5)*hh*1.4,y+r()*hh*.1,hh*(.4+.3*r()),i%2===0)}
 function roble(g,x,y,hh){sombra(g,x,y,hh*.25,.8);arte(g,img('robleAdulto')?'robleAdulto':'oak1',x,y,hh)}
 function casa(g,x,y,hh,{mascotas=false}={}){
  sombra(g,x,y,hh*.55,.7);
  if(img('casaPoblado')){
   arte(g,'casaPoblado',x,y,hh);const w=hh*(recursos.proporcion('casaPoblado')||1.46);
   if(mascotas){if(img('mascotasPoblado'))arte(g,'mascotasPoblado',x-w*.253,y-hh*.262,w*.227/recursos.proporcion('mascotasPoblado'));else ventanaMascotas(g,x-w*.253,y-hh*.36,w*.12)}
   return {x:x-w*.253,y:y-hh*.36,r:w*.15}
  }
  const w=hh*1.3;
  g.fillStyle='#e9d6b4';g.fillRect(x-w/2,y-hh*.62,w,hh*.62);g.strokeStyle=TINTA;g.lineWidth=1.5;g.strokeRect(x-w/2,y-hh*.62,w,hh*.62);
  trazo(g,`M${x-w*.6} ${y-hh*.6} L${x} ${y-hh} L${x+w*.6} ${y-hh*.6}Z`,'#b9503a',TINTA,1.5);
  g.fillStyle='#7a5134';g.fillRect(x+w*.15,y-hh*.38,w*.18,hh*.38);
  const vx=x-w*.22,vy=y-hh*.36,vr=w*.14;
  g.fillStyle=mascotas?'#fff3d6':'#a9c7d8';g.fillRect(vx-vr,vy-vr*.8,vr*2,vr*1.6);g.strokeRect(vx-vr,vy-vr*.8,vr*2,vr*1.6);
  // Alero sobre la ventana: la «ventana con techo» de la pista.
  trazo(g,`M${vx-vr*1.25} ${vy-vr*.8} L${vx} ${vy-vr*1.35} L${vx+vr*1.25} ${vy-vr*.8}Z`,'#8a3d2c',TINTA,1.2);
  if(mascotas)ventanaMascotas(g,vx,vy,vr*.9);
  return {x:vx,y:vy,r:vr*1.6}
 }
 // Perro y gato, dibujados por código (asomados en la ventana o afuera).
 function perro(g,x,y,s){oval(g,x,y,s*.55,s*.42,'#b07a4a',TINTA,1.2);oval(g,x-s*.38,y-s*.2,s*.16,s*.26,'#7a5134',TINTA,1);oval(g,x+s*.38,y-s*.2,s*.16,s*.26,'#7a5134',TINTA,1);oval(g,x-s*.18,y-s*.05,s*.06,s*.06,TINTA);oval(g,x+s*.18,y-s*.05,s*.06,s*.06,TINTA);oval(g,x,y+s*.15,s*.12,s*.09,TINTA)}
 function gato(g,x,y,s){oval(g,x,y,s*.5,s*.4,'#9a9aa3',TINTA,1.2);trazo(g,`M${x-s*.45} ${y-s*.15} L${x-s*.35} ${y-s*.6} L${x-s*.12} ${y-s*.32}Z`,'#9a9aa3',TINTA,1);trazo(g,`M${x+s*.45} ${y-s*.15} L${x+s*.35} ${y-s*.6} L${x+s*.12} ${y-s*.32}Z`,'#9a9aa3',TINTA,1);oval(g,x-s*.16,y-s*.02,s*.06,s*.08,'#7fbf6a');oval(g,x+s*.16,y-s*.02,s*.06,s*.08,'#7fbf6a')}
 function ventanaMascotas(g,x,y,s){perro(g,x-s*.45,y+s*.1,s*.8);gato(g,x+s*.5,y+s*.12,s*.7)}
 function mascotasAfuera(g,x,y,s){sombra(g,x,y+s*.4,s*.9,.6);perro(g,x-s*.5,y,s);gato(g,x+s*.55,y+s*.05,s*.85)}
 function huerta(g,x,y,hh){if(img('huertaPoblado'))arte(g,'huertaPoblado',x,y,hh);else for(const dx of [-1,0,1])arte(g,'roseta',x+dx*hh*.9,y,hh*.8)}
 function soda(g,x,y,hh){
  sombra(g,x,y,hh*.6,.7);
  if(img('sodaPoblado')){arte(g,'sodaPoblado',x,y,hh);return}
  const w=hh*1.45;g.fillStyle='#c8955f';g.fillRect(x-w/2,y-hh*.7,w,hh*.7);g.strokeStyle=TINTA;g.lineWidth=1.5;g.strokeRect(x-w/2,y-hh*.7,w,hh*.7);
  g.fillStyle='#3f7d5a';g.fillRect(x-w*.6,y-hh*.86,w*1.2,hh*.2);g.strokeRect(x-w*.6,y-hh*.86,w*1.2,hh*.2);
  g.fillStyle='#fff3d6';g.fillRect(x-w*.35,y-hh*.52,w*.7,hh*.22)
 }
 function vecina(g,x,y,hh,flip=false){sombra(g,x,y,hh*.28,.8);if(img('vecinaPoblado'))arte(g,'vecinaPoblado',x,y,hh,flip);else arte(g,'tour_wave',x,y,hh,flip)}
 function visita(g,x,y,hh,flip=false){sombra(g,x,y,hh*.28,.8);if(img('visitanteCamara'))arte(g,'visitanteCamara',x,y,hh,flip,0,'reposo');else arte(g,'tour_cam',x,y,hh,flip)}
 function pan(g,x,y,s){if(img('comidaVisitante')){arte(g,'comidaVisitante',x,y+s*.9,s*2.6);return}oval(g,x,y,s,s*.6,'#e0a552',TINTA,1.2);for(const d of [-.4,0,.4])linea(g,x+s*d-s*.12,y-s*.35,x+s*d+s*.12,y+s*.1,'#b97a32',1.4)}
 function mochila(g,x,y,hh){
  sombra(g,x,y,hh*.3,.7);
  if(img('mochilaCarretera')){arte(g,'mochilaCarretera',x,y,hh);return}
  trazo(g,`M${x-hh*.32} ${y} L${x-hh*.36} ${y-hh*.7} Q${x} ${y-hh*1.02} ${x+hh*.36} ${y-hh*.7} L${x+hh*.32} ${y}Z`,'#d9733f',TINTA,1.6);
  trazo(g,`M${x-hh*.35} ${y-hh*.66} Q${x} ${y-hh*.42} ${x+hh*.35} ${y-hh*.66}`,'',TINTA,1.6)
 }
 // Corazón de bellota: el WebP corazonBellota o un corazón coral con la cúpula y el rabito de una bellota.
 function corazon(g,x,y,s,alfa=1){
  g.save();g.globalAlpha*=alfa;
  if(img('corazonBellota')){g.translate(x,y);recursos.dibujar(g,'corazonBellota',s*2,0,true);g.restore();return}
  g.fillStyle=CORAL;g.strokeStyle=TINTA;g.lineWidth=Math.max(1,s*.12);g.beginPath();
  g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.3,y+s*.1,x-s*.8,y-s*.9,x,y-s*.35);g.bezierCurveTo(x+s*.8,y-s*.9,x+s*1.3,y+s*.1,x,y+s*.9);
  g.closePath();g.fill();g.stroke();
  // Cúpula y rabito de la bellota sobre el corazón.
  oval(g,x,y-s*.5,s*.62,s*.26,'#9b6a3c',TINTA,Math.max(1,s*.1));linea(g,x,y-s*.75,x+s*.12,y-s*1.05,'#6b4a2a',Math.max(1.2,s*.14));
  g.restore()
 }
 const ALTO_DANTA=.3;
 // La trompa de la danta del atlas, en el lado hacia donde mira.
 const trompa=(x,y,hh,dir)=>[x+dir*hh*.52,y-hh*.37];
 /* La despedida de la danta a una persona en (px, py). Con una conducta amable mira a la persona y el corazón va desde la
    trompa hacia ella (avance de 0 a 1; sin avance, la composición fija con el corazón a medio camino). Con las demás
    conductas mira hacia el bosque y mueve una oreja. Devuelve la trompa y, si hay beso, dónde quedó el corazón. */
 function despedida(g,w,h,x,y,px,py,conducta,avance){
  const hh=h*ALTO_DANTA,beso=amable(conducta),dir=beso?(px<x?-1:1):(px<x?1:-1);
  sombra(g,x,y,hh*.6,.9);arte(g,'danta',x,y,hh,dir<0);
  const [tx,ty]=trompa(x,y,hh,dir);
  let c=null;
  if(beso){
   const u=avance==null?.55:avance,alfa=avance==null?1:Math.max(0,1-Math.max(0,u-.6)/.4);
   // Sube en curva hacia la persona y se desvanece antes de llegar: queda a un 78 % del camino.
   const cx=lerp(tx,px,u*.78),cy=lerp(ty,py-h*.25,u*.78)-Math.sin(u*Math.PI)*h*.12;
   if(alfa>0){corazon(g,cx,cy,h*.06,alfa);c=[cx,cy]}
  }else{
   // Indiferencia: dos trazos junto a la oreja, sin regaño ni susto.
   const ox=x-dir*hh*.08,oy=y-hh*.95;
   for(const k of [0,1])linea(g,ox-dir*hh*(.05+.08*k),oy-hh*(.05+.06*k),ox-dir*hh*(.12+.08*k),oy-hh*(.1+.06*k),'#fffbed',2)
  }
  leyenda(g,w,h,beso?'Un beso desde lejos':'Sigue su camino');
  return {trompa:[tx,ty],dir,corazon:c,beso}
 }
 function leyenda(g,w,h,t){
  g.save();const f=Math.round(Math.max(11,h*.06));g.font='600 '+f+'px system-ui,sans-serif';
  const tw=g.measureText(t)?.width||t.length*f*.55;g.fillStyle='#fffbedee';g.strokeStyle=TINTA;g.lineWidth=1.4;
  g.beginPath();g.roundRect?.(8,8,tw+14,f+10,8);g.fill();g.stroke();g.fillStyle=TINTA;g.textBaseline='middle';g.fillText(t,15,13+f/2);g.restore()
 }
 const conductaDe=(mo,id)=>mo.conductas[id];
 // Persona y conducta que muestra la lámina: la última elección del momento o, al abrirlo, la del ejemplo.
 function pintarLamina(g,w,h,m,pista,avance){
  const mo=momento(m),id=mo?.id,e=m.eleccion??null,bien=m.resuelto;
  if(id==='casa'){
   cieloOcaso(g,w,h,.3);suelo(g,w,h,.29);bosqueBorde(g,w*.08,h*.5,h*.4,9);sendero(g,w,h);
   huerta(g,w*.42,h*.46,h*.16);vecina(g,w*.52,h*.5,h*.26,true);
   const dentro=e==='adentro'||bien,v=casa(g,w*.8,h*.62,h*.44,{mascotas:dentro});
   if(e==='huerto')mascotasAfuera(g,w*.36,h*.52,h*.08);if(e==='bosque')mascotasAfuera(g,w*.14,h*.62,h*.08);
   const conducta=e?conductaDe(mo,e):null;
   if(conducta&&!amable(conducta))despedida(g,w,h,w*.5,h*.94,w*.52,h*.5,conducta);
   else if(bien)despedida(g,w,h,w*.24,h*.95,w*.52,h*.5,P.momentos[0].conductas.adentro,avance);
   else{sombra(g,w*.3,h*.95,h*.18,.9);arte(g,'danta',w*.3,h*.95,h*ALTO_DANTA)}
   if(pista&&!bien)anillo(g,v.x,v.y,v.r,v.r*.9);
   return {ventana:v}
  }
  if(id==='soda'){
   cieloOcaso(g,w,h,.3);suelo(g,w,h,.29);soda(g,w*.2,h*.6,h*.42);bosqueBorde(g,w*.9,h*.62,h*.4,4);sendero(g,w,h);
   const vx=w*.4,vy=h*.66;visita(g,vx,vy,h*.3);
   // El ejemplo del pan se ve al abrir la situación, aunque luego se acierte: la danta se desentiende.
   const conducta=bien?'espacio':e?conductaDe(mo,e):'comida';
   if(bien)mochila(g,vx+h*.13,vy,h*.15);else if(e==='suelo')pan(g,w*.5,h*.86,h*.035);else pan(g,vx+h*.12,vy-h*.16,h*.03);
   // Con la merienda guardada la danta sigue tranquila hacia el bosque; la despedida de la visita llega en la foto.
   let r;
   if(bien){sombra(g,w*.66,h*.95,h*.18,.9);arte(g,'danta',w*.66,h*.95,h*ALTO_DANTA);leyenda(g,w,h,'Sigue hacia el bosque');r={beso:false,dir:1}}
   else r=despedida(g,w,h,w*.66,h*.95,vx,vy,conducta);
   if(pista&&!bien)anillo(g,w*.9,h*.5,h*.22,h*.18);
   return {persona:[vx,vy],...r}
  }
  if(id==='foto'){
   cieloOcaso(g,w,h,.3);suelo(g,w,h,.29);sendero(g,w,h);roble(g,w*.93,h*.78,h*.62);
   const dx=w*.6,dy=h*.86;
   const lugar=bien?'lejos':e||'lejos',pos={lejos:[w*.12,h*.66],seguir:[w*.42,h*.84],delante:[w*.8,h*.84]}[lugar];
   visita(g,pos[0],pos[1],h*.28,lugar==='delante');
   if(!bien&&!e){sombra(g,dx,dy,h*.18,.9);arte(g,'danta',dx,dy,h*ALTO_DANTA)}
   const r=(bien||e)?despedida(g,w,h,dx,dy,pos[0],pos[1],bien?'foto':conductaDe(mo,e),bien?avance:undefined):null;
   if(pista&&!bien)anillo(g,w*.86,h*.76,h*.2,h*.14);
   return {persona:pos,salida:[w*.93,h*.78],...(r||{})}
  }
  return null
 }
 function pintarOpcion(g,w,h,id){
  cieloOcaso(g,w,h,.3);suelo(g,w,h,.29);
  if(id==='adentro'){casa(g,w*.5,h*.98,h*.8,{mascotas:true});return}
  if(id==='huerto'){huerta(g,w*.5,h*.62,h*.3);mascotasAfuera(g,w*.5,h*.8,h*.17);return}
  if(id==='bosque'){bosqueBorde(g,w*.32,h*.8,h*.7,3);mascotasAfuera(g,w*.66,h*.82,h*.17);return}
  if(id==='mochila'){mochila(g,w*.5,h*.96,h*.62);pan(g,w*.5,h*.16,h*.07);trazo(g,`M${w*.46} ${h*.25} L${w*.54} ${h*.25} L${w*.54} ${h*.33} L${w*.6} ${h*.33} L${w*.5} ${h*.42} L${w*.4} ${h*.33} L${w*.46} ${h*.33}Z`,'#fffbed',TINTA,1);return}
  if(id==='ofrecer'){visita(g,w*.36,h*.96,h*.72);pan(g,w*.62,h*.5,h*.08);return}
  if(id==='suelo'){sendero(g,w,h);pan(g,w*.5,h*.8,h*.1);return}
  // La foto: dónde queda la persona respecto del camino de la danta hacia el roble.
  sendero(g,w,h);roble(g,w*.9,h*.8,h*.6);
  const dx=w*.58,dy=h*.92;arte(g,'danta',dx,dy,h*.34);
  const pos={lejos:[w*.12,h*.62,.42],seguir:[w*.34,h*.92,.6],delante:[w*.78,h*.92,.6]}[id];
  visita(g,pos[0],pos[1],h*pos[2],id==='delante')
 }
 function pintarResumen(g,w,h,id,mo,m){
  if(mo.id==='soda'){cieloOcaso(g,w,h,.3);suelo(g,w,h,.29);mochila(g,w*.5,h*.96,h*.66);return}
  // Despedida fija de cada persona según su última conducta.
  cieloOcaso(g,w,h,.3);suelo(g,w,h,.29);
  const quien=mo.persona,conducta=m?.trato?.[quien]??mo.conductas[id],px=w*.2,py=h*.7;
  (quien==='vecina'?vecina:visita)(g,px,py,h*.42);
  despedida(g,w,h,w*.66,h*.97,px,py,conducta)
 }
 async function pintarInsignia(cv,id,D){
  const g=lienzoLibreta(cv,D,D),k='insigniaAmigoDantas';
  if(img(k)){g.translate(D/2,D/2);recursos.dibujar(g,k,D,0,true);return}
  g.fillStyle=ACENTO;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.fill();
  g.fillStyle='#fde3c4';g.beginPath();g.arc(D/2,D/2,D/2-6,0,TAU);g.fill();
  corazon(g,D/2,D*.55,D*.2);
  g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.stroke();
  if(!recursos.entrada(k))return;
  try{
   const [im]=await recursos.pedir([k]);
   if(!im||cv.isConnected===false)return;
   const destino=lienzoLibreta(cv,D,D);destino.translate(D/2,D/2);recursos.dibujar(destino,k,D,0,true)
  }finally{recursos.soltar([k])}
 }
 // Se anima una sola vez la despedida de cada persona; luego se muestra fija.
 let animando=null;
 function animarAcierto(m,t){
  const mo=momento(m);
  if(!mo||!['casa','foto'].includes(mo.id))return null;
  const quien=mo.persona;
  if(t<.06){
   if(m.despedidas?.[quien])return null;
   m.despedidas={...(m.despedidas||{}),[quien]:true};guardar();animando=quien
  }
  if(animando!==quien)return null;
  if(t>3.2){animando=null;return null}
  return Math.min(1,t/3)
 }
 const api=momentosLibreta({datos:P,titulo:'Una comunidad amiga de las dantas',tipo:'comunidad',claveLibre:'comunidadLibre',contador:'Situación',
  clavesVista:m=>{const id=momento(m)?.id;return id==='casa'?['corazonBellota']:id==='soda'?['comidaVisitante','mochilaCarretera']:id==='foto'?['corazonBellota','iconoFoto']:['corazonBellota','mochilaCarretera']},
  pintarOpcion,pintarLamina,pintarResumen,pintarInsignia,
  resumen:{casa:'La vecina',soda:'La merienda',foto:'La visita'},
  // Cada elección es la conducta que se observó: la despedida sigue a la última de cada persona.
  alElegir:(m,mo,id)=>{m.trato={...(m.trato||{}),[mo.persona]:mo.conductas[id]}},
  animarAcierto,
  // La foto ya fue la pregunta final: el capítulo se cierra sin repetirla.
  alTerminar:()=>completar()});
 return Object.assign(api,{pintarInsignia,pintarOpcion,pintarLamina,despedida,trompa,animarAcierto})
})();
