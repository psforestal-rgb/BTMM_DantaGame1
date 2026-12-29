// Huellas de Danta · La lámina original es el atlas de texturas de las cuatro figuras.
// El origen de cada articulación se expresa en las coordenadas de la hoja de 1536 × 845.
const patrulla=(()=>{
 const figuras={
  gp_1_visera:{x:222,pie:401,color:'#ffeddd',ojos:[[211,275,12,13],[256,269,10,13]],gesto:'binoculares'},
  gp_2_rubia:{x:582,pie:381,color:'#ffdeca',ojos:[[573,240,12,12],[613,238,10,12]],gesto:'lentes'},
  gp_3_rizada:{x:958,pie:432,color:'#ce8c56',ojos:[[941,315,14,15],[984,308,12,15]],gesto:'saludo'},
  gp_4_gorro:{x:1329,pie:398,color:'#ffe5d1',ojos:[[1316,274,13,13],[1358,270,10,13]],gesto:'brote'}
 };
 const ancho=320,alto=452,arriba=126,linea='#392d3f',lamina=new Image();
 let cargada=false,iniciada=false;
 const pendientes=new Set();
 function cargar(){
  if(iniciada)return;
  iniciada=true;
  lamina.onload=()=>{cargada=true;for(const fn of pendientes)fn();pendientes.clear()};
  lamina.onerror=()=>{iniciada=false;pendientes.clear()};
  lamina.src='equipo.webp'
 }
 // Clave de color únicamente en las áreas conectadas al exterior de la figura.
 // Se calcula una vez al cargar la textura y conserva las zonas claras del rostro.
 function textura(f){
  if(f.textura)return f.textura;
  const c=document.createElement('canvas');c.width=ancho;c.height=alto;
  const g=c.getContext('2d'),x=f.x-ancho/2;
  g.drawImage(lamina,x,arriba,ancho,alto,0,0,ancho,alto);
  const pix=g.getImageData(0,0,ancho,alto),d=pix.data;
  const cola=new Int32Array(ancho*alto),vistos=new Uint8Array(cola.length);
  let i=0,j=0;
  function visitar(pos){
   if(pos<0||pos>=cola.length||vistos[pos])return;
   vistos[pos]=1;
   const a=pos*4,limite=pos>=ancho*(545-arriba)?149:183;
   if(d[a+1]<limite||d[a+2]<limite-22||d[a]<limite-7)return;
   d[a+3]=0;cola[j++]=pos
  }
  visitar(0);
  while(i<j){
   const a=cola[i++];visitar(a+ancho);visitar(a-ancho);
   if(a%ancho)visitar(a-1);
   if(a%ancho<ancho-1)visitar(a+1)
  }
  g.putImageData(pix,0,0);
  if(f.gesto==='brote')g.clearRect(1405-x,0,ancho,102);
  f.textura=c;return c
 }
 const sat=x=>Math.max(0,Math.min(x,1));
 function curva(x){const v=sat(x);return v*v*(3-2*v)}
 function fase(t,a,b,c,d){return curva((t-a)/(b-a))*(1-curva((t-c)/(d-c)))}
 function pose(clave,t){
  const f=figuras[clave],sube=fase(t,.14,.82,2.02,2.64),fin=fase(t,2.53,2.78,2.8,3.08);
  const ola=sube&&clave==='gp_3_rizada'?sube*(.115+.28*Math.sin(9.4*t)):0;
  return {sube,ola,giro:sube*({binoculares:.026,lentes:-.026,saludo:.046,brote:.035}[f.gesto])-fin*.027||0,
   cerrar:(t>.04&&t<.143)||(t>2.44&&t<2.565)}
 }
 function dibujar(g,clave,t){
  const f=figuras[clave],base=textura(f),ox=f.x-ancho/2;
  const {sube:u,ola,giro,cerrar}=pose(clave,t);
  const parte=(trazo,resto=false)=>{
   g.save();
   if(trazo){
    const p=new Path2D(trazo);
    if(resto)p.rect(ox,arriba,ancho,alto);
    g.clip(p,'evenodd')
   }
   g.drawImage(base,ox,arriba);g.restore()
  };
  function lineaP(d,color,w){
   g.lineWidth=w;g.strokeStyle=color;g.stroke(new Path2D(d))
  }
  function contorno(d,color,borde=linea,w=2){
   const p=new Path2D(d);g.fillStyle=color;g.fill(p);
   if(borde){g.lineWidth=w;g.strokeStyle=borde;g.stroke(p)}
  }
  function disco(x,y,rx,ry,color,borde=null,w=2){
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();
   if(borde){g.lineWidth=w;g.strokeStyle=borde;g.stroke()}
  }
  function brazo(d,w=14){
   lineaP(d,linea,w+4);lineaP(d,f.color,w)
  }
  function mano(x,y,ang){
   g.save();g.translate(x,y);g.rotate(ang);
   contorno('M-8 3 Q-11-6-2-10 L15-10 Q21-9 18-5 L7-2 Q13 0 10 4 Q11 8 6 10 Q4 13-3 11 Q-10 9-8 3Z',f.color);
   g.restore()
  }
  function parpado(){
   for(const [x,y,rx,ry] of f.ojos){
    disco(x,y,rx,ry,f.color);
    lineaP('M'+(x-rx*.76)+' '+y+'q'+rx*.72+' 7 '+rx*1.5+' -1',linea,2.5)
   }
  }
  function manga(x,y,cx,cy,largo,radio,color){
   g.save();g.translate(x,y);g.rotate(Math.atan2(cy-y,cx-x));
   const d=largo,r=radio;
   contorno('M0 '+(-r)+'Q-16 0 0 '+r+'L'+d+' '+(r-2)+'V'+(-r+2)+'Z',color,linea,1.7);
   lineaP('M'+(d-4)+' '+(r-2)+'v'+(-2*r+4),'#817f58',1.25);
   g.restore()
  }
  function binoculares(){
   const x=244-12*u+Math.sin(Math.PI*u)*7,y=382-112*u;
   const ax=182-7*u-12*Math.sin(u*Math.PI),ay=384-60*u;
   const bx=268+26*u,by=379-59*u;
   // El brazo lejano queda detrás del tronco y del pelo.
   brazo('M255 337 L'+bx+' '+by+' L'+(x+28)+' '+(y-3),15);
   manga(250,336,bx,by,26,14,'#a7ac7d');
   parte('M165 367L188 366L207 376L216 357L263 354L270 358L277 368L286 389L268 401L263 410L181 409L162 396Z',true);
   contorno('M154 329 Q167 382 149 384 Q173 387 166 394 Q191 402 200 371 L207 333 Z','#302d39',null);
   contorno('M187 360Q190 348 199 344L223 351L244 349L256 352Q264 357 261 371L263 400L190 400Z','#abb486','#474137',1.8);
   contorno('M190 395L263 395L263 409L190 410Z','#524845');
   contorno('M229 397H245V408H229Z','#898478');
   lineaP('M230 347L233 395M202 354V369Q211 375 219 368V354Z','#777556',1.5);
   parte('M243 326L258 329L265 348L255 355L244 353Z');
   lineaP('M216 331L'+(x-9)+' '+(y+2)+'M243 331L'+(x+7)+' '+y,'#494443',4);
   brazo('M191 339L'+ax+' '+ay+'L'+(x-26)+' '+(y-1),17);
   manga(190,338,ax,ay,29,16,'#b2b987');
   brazo('M'+ax+' '+ay+'L'+(x-26)+' '+(y-1),16);
   brazo('M'+bx+' '+by+' L'+(x+28)+' '+(y-3),14);
   g.save();g.translate(x,y);g.rotate(-.095);
   contorno('M-26-15 Q-24-22-11-21L-7-10H7L10-21Q22-22 26-15L29 13H-29Z','#39404c');
   for(const lado of [-1,1]){
    const cx=lado*(14+7*u);
    contorno('M'+(cx-11)+' -17h22l2 32h-26Z','#3f4a59');
    disco(cx+u*3,16-14*u,13+u,5+9*u,'#283343',linea,2.2);
    disco(cx+u*3,16-14*u,9,3+6*u,'#719aba','#283245',1);
    disco(cx+u*3-3,15-16*u,3.2,1.6+u,'#d6f0fe')
   }
   for(const lado of [-1,1]){
    g.save();g.scale(lado,1);g.translate(2+8*u,0);
    contorno('M34 4 Q40-10 24-15 Q18-16 19-11 Q14-9 17-5 Q13-1 17 2 Q14 9 27 11 Q33 11 34 4Z',f.color);
    lineaP('M19-10l7 2M17-4l8 2M18 2l6 2','#ae8070',1.2);g.restore()
   }
   g.restore()
  }
  function lentes(){
   parte('M518 339L537 299L548 310L551 344L539 359L534 405L539 421L538 440L507 440Z',true);
   contorno('M535 363L547 366L545 380L535 376Z','#53484a');
   const ax=530-27*u-24*Math.sin(u*Math.PI),ay=367-64*u;
   const hx=528+11*u-54*Math.sin(u*Math.PI),hy=418-169*u;
   brazo('M549 310L'+ax+' '+ay+'L'+hx+' '+hy,15);
   manga(551,309,ax,ay,32,16,'#afb487');
   mano(hx,hy,1.91+u*3.99);
   if(u>.85){
    const brillo=(u-.85)/.15;
    g.globalAlpha=brillo*.78;lineaP('M559 237L568 227M565 239L576 228','#fff9e8',2.3);g.globalAlpha=1
   }
  }
  function saludo(){
   const antebrazo='M1007 392L1007 371L1018 355L1021 349L1018 338L1017 331L1023 329L1026 333L1031 319L1040 316L1059 321L1062 357L1034 390L1027 399Z';
   parte(antebrazo,true);
   for(const [x,y,r] of [[1019,331,4],[1016,339,5],[1014,348,5],[1011,355,4],[1008,359,3]])disco(x,y,r,r,'#19171c');
   disco(1014,382,10.4,9.3,f.color,linea,1.6);
   g.save();g.translate(1014,382);g.rotate(ola);g.translate(-1014,-382);parte(antebrazo);g.restore();
   parte('M985 363L1009 363L1005 395L988 394Z')
  }
  function senalar(){
   const ang=u*1.61;
   const codoX=1361+36*u,codoY=402-37*u;
   const hx=1367+73*Math.sin(ang),hy=434-65*u-14*Math.sin(ang*.95);
   brazo('M1358 351L'+codoX+' '+codoY+'L'+hx+' '+hy,15);
   mano(hx,hy,1.62-ang+.47*u);
   parte('M1356 367L1374 360L1399 443L1375 456L1366 445L1365 421L1360 396Z',true);
   lineaP('M1361 395Q1367 418 1365 451','#453a37',2);
  }
  g.save();g.translate(-ox,-arriba);g.lineCap='round';g.lineJoin='round';
  if(t===0){parte();g.restore();return}
  // Apoyo fijo de ambos pies. El torso pivota a la altura del cinturón.
  const cadera=f.pie+6;
  const limite=f.gesto==='lentes'?'M'+ox+' 437 H540 L538 386 H'+(ox+ancho):f.gesto==='brote'?'M'+ox+' 456H1289L1293 431L1297 405H1363L1365 451H'+(ox+ancho):f.gesto==='saludo'?'M'+ox+' 469H911L918 438H'+(ox+ancho):'M'+ox+' '+cadera+' h'+ancho;
  const corte=new Path2D(limite+'V578H'+ox+'Z');
  g.save();g.clip(corte);parte();g.restore();
  g.save();g.translate(f.x,f.pie);g.rotate(giro);g.translate(-f.x,-f.pie);
  const torso=new Path2D(limite+'V126H'+ox+'Z');
  g.save();g.translate(0,2);g.clip(torso);g.translate(0,-2);
  if(u<.01)parte();
  else if(f.gesto==='binoculares')binoculares();
  else if(f.gesto==='lentes')lentes();
  else if(f.gesto==='saludo')saludo();
  else senalar();
  if(cerrar&&!(f.gesto==='binoculares'&&u>.6))parpado();
  g.restore();g.restore();g.restore()
 }

 function animar(cv,clave,demora=0,tarjeta=false,campo=false){
  const g=cv.getContext('2d');cv.width=ancho;cv.height=alto;
  let inicio=0,ultimo=-1000,estado=-1,cuadro=0,esperar=0;
  function pintar(t){
   g.clearRect(0,0,ancho,alto);
   if(campo)guiasCerro.panel(g,clave,t);else dibujar(g,clave,t)
  }
  function avanzar(ms){
   cuadro=0;
   if(!cv.isConnected||!panel.open)return;
   const edad=(ms-inicio)/1000;
   if(datos.reducir||(tarjeta&&edad>3.16)){
    if(estado!==0)pintar(0);estado=0;return
   }
   const t=edad<0?0:edad%7.8;
   if(t>0&&t<3.13){
    if(ms-ultimo>(campo?62:32)){pintar(t);estado=1;ultimo=ms}
   }else if(estado!==0){pintar(0);estado=0}
   if(tarjeta&&t>=3.13)return;
   if(t>=3.13||edad<0){
    esperar=setTimeout(()=>{esperar=0;if(cv.isConnected&&panel.open)cuadro=requestAnimationFrame(avanzar)},Math.max(1,1000*(edad<0?-edad:7.8-t)));
   }else cuadro=requestAnimationFrame(avanzar)
  }
  function repetir(d=0){
   if(!cv.isConnected||!panel.open)return;
   clearTimeout(esperar);inicio=performance.now()+d;
   if(!cuadro)cuadro=requestAnimationFrame(avanzar)
  }
  const empezar=()=>{if(cv.isConnected){pintar(0);estado=0;if(!datos.reducir)repetir(demora)}};
  function original(){
   campo=false;
   if(cargada)empezar();else{pendientes.add(empezar);cargar()}
  }
  if(campo)guiasCerro.preparar(ok=>ok?empezar():original());else original();
  return ()=>{if(estado!==-1&&!datos.reducir)repetir()}
 }
 // Si la conexión falla, cada puesto conserva su personaje con la textura del álbum.
 function respaldo(g,clave,x,y,h){
  if(!cargada){cargar();return}
  sombra(g,x,y,h*.18,.6);
  g.drawImage(textura(figuras[clave]),x-h*ancho/alto/2,y-h+2*S,h*ancho/alto,h)
 }
 function cabana(g,x,y,t){guiasCerro.campo(g,'gp_2_rubia',x,y,t)}
 return {animar,cabana,pose,respaldo}
})();
