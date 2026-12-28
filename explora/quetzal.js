/* Quetzal en reposo. El origen es el punto de agarre de las patas en la rama.
   La misma figura mira hacia el claro desde ambos lados del bosque.
   Medidas en unidades de la figura (h = 172 unidades; en el parque h = 89 S): la cabeza llega a 88 unidades
   sobre el agarre y el pico a 44 hacia adelante; con el balanceo, la cola baja hasta 87 unidades y ocupa de 10 a
   80 unidades hacia atrás. Las patas apoyan entre −15 y +15. Ver docs/contrato-arte.md, sección 18. */
const quetzal=(()=>{
 const tinta='#392f42',madera='#574039',verde='#245347';
 const formas=new Map();
 function pintar(g,d,relleno,borde=tinta,grosor=3.6){
  if(!formas.has(d))formas.set(d,new Path2D(d));
  const p=formas.get(d);
  if(relleno){g.fillStyle=relleno;g.fill(p)}
  if(borde){g.strokeStyle=borde;g.lineWidth=grosor;g.stroke(p)}
 }
 function gesto(t){
  const fase=t%8.4;
  const mover=(a,b,c,d)=>smoothstep(a,b,fase)*(1-smoothstep(c,d,fase));
  return {
   giro:.18*mover(1.35,1.73,2.27,2.65)-.125*mover(4.05,4.39,5.71,6.15),
   ojo:1-.96*Math.max(mover(2.8,2.89,2.93,3.02),mover(6.8,6.88,6.92,7)),
   brisa:.045*Math.sin(1.9*t)+.021*Math.sin(3.4*t)
  }
 }
 function plumas(g,brisa){
  // Las dos cobertoras nacen en el dorso. Las puntas ceden al viento con distinto recorrido.
  g.save();g.translate(-21,-15);
  pintar(g,'M-1 -8 Q-10 7 -12 44 L2 39 L11 -9Z','#fdf7da');
  pintar(g,'M-2 -6 Q-7 18 -8 32 L-1 28 L7 -4Z','#213e4b',null);
  g.rotate(brisa);
  pintar(g,'M3 -7 C-34 18 -9 63 -41 94 C-9 82 -15 42 0 24 L9 -3Z','#139f89');
  pintar(g,'M1 3 C-21 27 -10 61 -31 82',null,'#70e5ab',3);
  g.rotate(brisa*.64);
  pintar(g,'M-4 -8 C-33 20 -24 60 -51 77 C-15 68 -23 36 9 3Z','#4fbe69');
  pintar(g,'M-7 3 C-24 25 -23 55 -41 70',null,'#b7ee74',3);
  g.restore()
 }
 function rama(g,largo){
  if(largo){
   // En la portada, la rama entra por el borde del árbol de la derecha.
   g.save();g.translate(-56,0);g.scale((largo-56)/104,1);
   pintar(g,'M-104 21 C-65 14 -49 -4 0 -2 L0 13 C-42 10 -62 35 -104 44','#a57450',madera,3.5);
   pintar(g,'M-104 37 C-66 26 -52 11 -5 8 Q-50 7 -104 26Z','#795444',null);
   pintar(g,'M-100 18 Q-89 5 -76 11 Q-59 0 -47 5 Q-47 12 -59 16 L-76 20 Q-89 30 -100 18Z','#a5bf52','#556133',3);
   g.restore()
  }else{
   // En los senderos, la horqueta tiene su propio apoyo. La punta de las
   // cobertoras queda por encima del suelo aun en una pantalla apaisada.
   oval(g,-129,107,49,9,'#29594348');
   pintar(g,'M-56 -2 Q-92 -4 -122 14 L-141 -12 L-149 -9 L-137 28 Q-152 49 -143 74 Q-139 91 -158 104 Q-146 110 -127 103 Q-120 110 -100 106 C-141 81 -97 63 -118 35 Q-103 14 -56 13','#a57450',madera,3.5);
   pintar(g,'M-138 96 Q-128 80 -136 66 Q-145 47 -127 32 Q-134 46 -125 60 Q-138 82 -126 90Z','#7b533e',null);
   pintar(g,'M-149 -7 Q-172 -8 -181 6 Q-157 11 -149 -7Z M-145 -8 Q-157 -29 -141 -42 Q-130 -27 -145 -8Z','#66a15e',verde,3);
   pintar(g,'M-139 16 Q-141 1 -121 -13 Q-118 4 -139 16Z M-142 -5 Q-164 -2 -174 -28 Q-149 -24 -142 -5Z','#95bc52',verde,3);
   pintar(g,'M-147 -8 L-163 -20 M-136 9 L-126 -5',null,'#577944',2);
   pintar(g,'M-142 40 Q-137 19 -124 22 Q-110 2 -95 8 Q-80 -2 -73 4 Q-68 11 -91 13 L-91 28 Q-96 39 -99 16 Q-107 24 -116 24 Q-136 43 -142 40Z','#b1c95a','#556133',3);
   pintar(g,'M-157 104 Q-169 93 -161 87 Q-150 90 -145 99 Q-144 81 -135 84 L-134 104Z M-116 106 Q-109 83 -100 86 Q-97 94 -107 101 Q-87 95 -92 105Z','#95bd58',verde,2.8)
  }
  pintar(g,'M-56 -2 C-24 -1 0 -3 21 -1 L50 -12 L55 -8 L32 5 Q48 6 59 13 Q49 12 25 11 Q-3 9 -26 14 L-56 13','#a57450',madera,3.5);
  pintar(g,'M-40 5 Q-23 1 -14 4 M15 3 L29 2',null,'#e6b77c',3);
  pintar(g,'M41 -6 Q38 -23 53 -28 Q59 -13 41 -6Z','#96c85e',verde,3);
  pintar(g,'M47 -8 Q63 -24 76 -14 Q68 0 47 -8Z','#70ac5a',verde,3);
  pintar(g,'M48 9 Q64 10 66 26 Q49 28 48 9Z','#b4d867',verde,3);
 }
 function cuerpo(g,recoge=0,flex=0,abre=0){
  for(const x of [-9,8]){
   g.save();g.translate(x,-11*recoge);g.rotate(-.8*recoge);
   pintar(g,'M-2 -12 L0 -2 M-5 4 Q-4 -7 1 -2 L3 3 M0 -2 Q6 -5 8 2',null,tinta,6);
   pintar(g,'M-5 3 Q-4 -6 0 -2 M2 -2 Q6 -4 7 1',null,'#d99c6c',2.1);
   g.restore()
  }
  g.save();g.translate(0,5*flex);
  pintar(g,'M-19 -48 C-35 -33 -27 -7 -5 -6 C16 -4 28 -20 23 -48Z','#e94250');
  pintar(g,'M-5 -8 Q13 -9 18 -23 Q22 -17 12 -12 Q4 -6 -5 -8Z','#ff8361',null);
  pintar(g,'M-23 -48 Q-18 -61 5 -58 L24 -47 Q28 -31 12 -28 L5 -30 L-2 -25 Q-28 -27 -23 -48Z','#159b79',null);
  pintar(g,'M24 -48 Q27 -39 23 -29',null,tinta,3.6);
  g.globalAlpha*=1-abre;
  // Ala cerrada, con las primarias oscuras debajo de las cobertoras verdes.
  pintar(g,'M-10 -49 C-32 -50 -32 -24 -36 -6 Q-9 -8 2 -30 Q5 -46 -10 -49Z','#263850');
  pintar(g,'M-31 -12 L-18 -26 M-24 -13 L-10 -29',null,'#497396',2.5);
  pintar(g,'M-9 -48 C-30 -51 -31 -31 -32 -19 Q-25 -19 -21 -25 L-22 -19 Q-14 -20 -10 -27 L-11 -22 Q-3 -24 -1 -35 Q0 -46 -9 -48Z','#23b584',verde,2.5);
  pintar(g,'M-27 -31 Q-24 -45 -13 -44 L-16 -39 Q-20 -39 -27 -31Z','#a9e76f',null);
  g.restore()
 }
 function cabeza(g,giro,ojo,perfil=1){
  g.save();g.translate(5,-47);g.rotate(giro);
  pintar(g,'M-19 1 Q-28 -4 -25 -15 L-30 -20 L-22 -21 Q-27 -27 -24 -31 L-15 -29 Q-18 -37 -15 -39 L-6 -34 Q-4 -42 0 -41 L6 -35 Q19 -35 24 -24 Q31 -7 19 2','#55c767');
  pintar(g,'M-22 -12 Q-12 4 5 -4 Q14 -1 23 -10 Q25 5 8 11 L5 8 L-1 12 L-2 7 Q-21 6 -22 -12Z','#13a782',null);
  pintar(g,'M-18 -25 Q-1 -36 15 -26 Q-1 -30 -18 -19Z','#afe975',null);
  // Hacia el frente, el pico se centra y asoma el segundo ojo.
  const frente=1-perfil;
  if(frente>0){
   g.save();g.globalAlpha*=smoothstep(.12,.9,frente);
   oval(g,13,-12,7,8.8*ojo,tinta);oval(g,15,-15,2.6,2.6,'#fffeed');g.restore()
  }
  g.save();g.translate(-27*frente,5*frente);
  pintar(g,'M22 -14 Q34 -15 39 -6 Q31 -6 21 -3 Q18 -8 22 -14Z','#ffcf42',tinta,3.1);
  pintar(g,'M23 -12 Q29 -13 33 -9 L23 -8Z','#fff193',null);
  g.restore();g.translate(-16*frente,0);
  if(ojo<.21)pintar(g,'M-3 -12 Q4 -6 11 -12',null,tinta,3.8);
  else{
   oval(g,4,-12,8,9.4*ojo,tinta);
   oval(g,6,-12-3*ojo,2.9,3*ojo,'#fffeed');
   oval(g,1,-12+4*ojo,1.3,1.3*ojo,'#99e4d6')
  }
  g.restore()
 }
 // Con el aguacatillo registrado: sinRama omite la rama propia, porque el árbol ya la trae bajo las patas, y parte
 // dibuja solo las plumas largas ('atras', antes del árbol) o solo el cuerpo y la cabeza ('adelante', después).
 function posar(g,x,y,h,t,bordeDerecho=0,{sinRama=false,parte}={}){
  const escala=h/172,{giro,brisa,ojo}=gesto(t);
  g.save();g.translate(x,y);g.scale(bordeDerecho?-escala:escala,escala);
  g.lineCap=g.lineJoin='round';
  if(parte!=='adelante')plumas(g,brisa);
  if(!sinRama&&!parte)rama(g,bordeDerecho?(bordeDerecho-x)/escala+2:0);
  if(parte!=='atras'){cuerpo(g);cabeza(g,giro,ojo)}
  g.restore()
 }
 // El origen de cada vuelta es el punto entre los dedos. Antes de despegar y
 // después de tocar madera, la flexión se absorbe por encima de ese punto.
 function viaje(t){
  const s=t%14-2.5;
  if(s<=-.34||s>=3.5)return null;
  const u=clamp(s/2.5,0,1),aire=s>0&&s<2.5;
  const p=u+u*(1-u)*(.68*u-.15),a=TAU*p,v=Math.sin(a);
  const abre=smoothstep(-.14,.13,s)*(1-smoothstep(2.48,2.79,s));
  const batir=Math.cos(TAU*(4.5*s+.10*Math.sin(4*s)));
  const arco=Math.sin(a/2),z=Math.cos(a);
  const lado=2*smoothstep(-.42,.42,z)-1;
  const r=s-2.5;
  const cede=(i,j,k)=>smoothstep(i,j,s)*(1-smoothstep(j,k,s));
  const flex=cede(-.34,-.1,.05)+.84*cede(2.5,2.59,2.83);
  const planeo=smoothstep(.65,.9,s)*(1-smoothstep(1.15,1.36,s));
  const avance=smoothstep(0,.35,s)*(1-smoothstep(2.08,2.5,s));
  const balance=r>0?Math.sin(r*11)*Math.exp(-4.65*r)*(1-smoothstep(.7,1,r)):0;
  return {s,aire,abre,lado,flex,batir:batir*(1-planeo)+.22*planeo,
   x:aire?v*(151+54*v):0,
   y:aire?arco*(-136-78*z-49*Math.cos(a/2)+3.8*batir*(1-planeo)):0,
   angulo:avance*(.83-.25*z),recoge:smoothstep(0,.19,s)*(1-smoothstep(2.12,2.47,s)),
   cola:avance*(.26+.1*Math.sin(8*s))+.52*cede(2.28,2.5,2.86)-.45*balance,
   rezago:avance*.32*Math.sin(a),fondo:s<.22||s>2.37}
 }
 // Dos alas articuladas en los hombros. Al virar se ve también el ala lejana.
 function ala(g,q,lado,lejos){
  const esc=q.abre;
  if(!esc)return;
  const perfil=Math.abs(q.lado),b=q.batir;
  g.save();g.translate(lado*9,-10);
  g.scale(-lado*esc,esc);
  if(lejos){const z=1-1.66*perfil;g.scale(z,1);g.globalAlpha*=smoothstep(.08,.39,Math.abs(z))}
  g.rotate(.15+.8*b+(lejos?.28*perfil:0));
  g.scale((1-.17*perfil)*(1+.06*b),.88+.12*b);
  pintar(g,'M0 -6 C-18 -29 -53 -27 -92 -13 Q-87 0 -71 0 Q-66 11 -51 8 Q-45 18 -30 12 Q-15 19 -2 6Z',lejos?'#214358':'#263850');
  pintar(g,'M-71 0L-46 -5 M-51 8L-31 -2 M-30 12L-16 2',null,'#567495',2.9);
  pintar(g,'M1 -6 Q-19 -25 -70 -16 Q-59 -3 -43 -8 Q-38 2 -24 -2 Q-22 10 -3 8 Q6 6 1 -6Z',lejos?'#128777':'#24b586',verde,2.6);
  pintar(g,'M-57 -15 Q-29 -21 -10 -9 Q-18 -6 -27 -10 Q-39 -8 -42 -13Z',lejos?'#5cb978':'#aeeb73',null);
  g.restore()
 }
 function inclinacion(q){return (q.angulo+q.cola)*q.lado+q.rezago+.47*(q.lado-1)}
 function contiene(q,x,y,e){
  if(Math.hypot(x,y+36)<Math.max(48,22/e))return true;
  // Segmento desde la rabadilla hasta las cobertoras. No se agranda la
  // elipse fija de la escena hasta abarcar todo el recorrido.
  const a=inclinacion(q)+.44,c=Math.cos(a),s=Math.sin(a);
  x+=21*q.lado;y+=15;
  const u=clamp(y*c-x*s,0,98);
  return Math.hypot(x+u*s,y-u*c)<Math.max(19,12/e)
 }
 function volar(g,x,y,h,t,q,parte){
  if(parte==='atras'&&!q.fondo)return;
  const cara=q.lado<0?-1:1,d=Math.abs(q.lado),e=h/172;
  const {giro,brisa,ojo}=gesto(t),a=q.angulo*d;
  g.save();g.translate(x+e*q.x,y+e*q.y);g.scale(e*cara,e);
  g.lineCap=g.lineJoin='round';
  if((parte==='atras')===q.fondo){
   // La cola gira en la rabadilla y sigue la curva con retraso. Cerca del
   // apoyo pasa detrás de la rama, igual que en el dibujo en reposo.
   g.save();g.translate(-21*d,-15+q.flex*3);
   g.scale(cara,1);g.rotate(inclinacion(q));
   g.scale(.72+.28*d,1);g.translate(21,15);plumas(g,brisa);g.restore()
  }
  if(parte!=='atras'){
   g.save();g.translate(0,-30+5*q.flex);
   ala(g,q,1,true);
   g.save();g.rotate(a);g.translate(0,30-5*q.flex);
   cuerpo(g,q.recoge,q.flex,q.abre);g.restore();
   ala(g,q,-1,false);
   g.rotate(a);g.translate(5*d, -17);g.rotate(-a*.83+q.flex*.14);g.translate(-5,47);
   cabeza(g,giro*(1-q.abre),ojo+(1-ojo)*q.abre,d);g.restore()
  }
  g.restore()
 }
 return {posar,gesto,viaje,volar,rama,contiene}
})();

// Una visita entre la hoja y la flor superior de la segunda dalia.
// Coordenadas de plantas.js después de reflejar la dalia. La misma pequeña
// rotación se aplica a las flores, a los apoyos y a la zona de toque del ave.
const colibriCerro=(()=>{
 const k=.24,px=115,py=137,dx=(236-px)*k,dy=(65-py)*k;
 function visita(t){
  const s=t%8.4;
  const tramo=(a,b,c,d)=>smoothstep(a,b,s)*(1-smoothstep(c,d,s));
  const aire=tramo(.9,1.95,6.29,7.4),alas=tramo(.78,1.02,7.38,7.59);
  const toma=tramo(2.02,2.67,3.46,3.88)+tramo(4.31,4.92,5.62,6.13);
  const fuera=1-toma;
  const angulo=lerp(-.68,.19+.4*toma,aire);
  const c=Math.cos(angulo),b=Math.sin(angulo);
  const x=-4-(dx*c-dy*b)-fuera*(15+3*Math.cos(s*6));
  const y=-89-(dx*b+dy*c)-fuera*(18+3*Math.sin(s*5));
  const vuelta=Math.sin(aire*Math.PI);
  return {s,alas,toma,angulo,aire,x:lerp(-35.4,x,aire)-vuelta*14,y:lerp(-65.65,y,aire)-vuelta*(s<4?13:5),
   giro:.032*Math.sin(t*TAU*19/CICLO_LIBRE),batir:alas?Math.sin(s*TAU*7.5+.25*Math.sin(s*5)):0}
 }
 let cortes;
 function pintar(g,x,y,h,q){
  g.save();g.translate(x,y);g.rotate(q.giro);g.scale(h/108,h/108);g.translate(q.x,q.y);
  g.scale(k,k);
  if(q.aire<.18){
   g.save();g.lineCap='round';g.scale(1,1-smoothstep(0,.18,q.aire));
   for(const a of [-7,7]){
    const y=-.37*a;
    linea(g,a,-23,a,y,'#382e41',5);
    linea(g,a-3,y+1,a+4,y-1,'#392f42',6);
    linea(g,a-2,y,a+3,y-2,'#f7b359',2.6)
   }
   g.restore()
  }
  g.rotate(q.angulo);g.translate(-px,-py);
  const [sx,sy,w,v]=atlas.hum2;
  if(typeof Path2D==='undefined'||w!==238||v!==147||recursos.imagen('hum2')){
   g.save();g.translate(w/2,v);arte(g,'hum2',0,0,v);g.restore();g.restore();return
  }
  if(!cortes)cortes=[
   new Path2D('M0 137L58 104L79 100Q110 96 127 82L118 69Q125 47 134 40L155 18H240V149H0Z'),
   new Path2D('M28 -1H99L126 46L118 72Q93 51 61 47L44 41L30 35L26 20Z'),
   new Path2D('M0 42H46C79 42 115 60 130 81Q120 100 77 102L54 101L34 96H0Z')
  ];
  function pieza(i,a,f){
   g.save();g.translate(119,80);g.rotate(a);g.scale(f,f);g.translate(-119,-80);
   g.clip(cortes[i]);g.drawImage(bitmap,sx,sy,w,v,0,0,w,v);g.restore()
  }
  // La cabeza, el pico, el pecho y la cola pertenecen al mismo recorte.
  // La espalda verde queda cubierta por el ala al plegarla.
  const r=q.alas,b=q.batir;
  if(r)pieza(1,.25+.59*b,r);
  oval(g,101,89,33,18,'#50b779','#392f42',5,-.55);
  oval(g,118,79,12,10,'#50b779');
  pieza(0,0,1);
  pieza(2,lerp(-.62,.12+.78*b,r),.69+r*.31);
  g.restore()
 }
 return {visita,pintar}
})();
