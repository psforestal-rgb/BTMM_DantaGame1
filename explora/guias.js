// Guardaparques para el terreno y las actividades. La lámina del álbum vive en equipo.js.
// Cuatro celdas de 330 × 444. Las articulaciones se miden en el dibujo de 550 × 740
// previo a la exportación. La escala parte de las botas y comparte la unidad de los visitantes.
const guiasCerro=(()=>{
 const fichas={
  gp_1_visera:{i:0,pie:263,base:712,alto:703,escala:1},
  gp_2_rubia:{i:1,pie:268,base:721,alto:712,escala:1.07},
  gp_3_rizada:{i:2,pie:307,base:697,alto:688,escala:.91},
  gp_4_gorro:{i:3,pie:250,base:703,alto:693,escala:1}
 };
 const tinta='#2f1c2a',hoja=new Image(),espera=new Set();
 let carga='sin pedir';
 function preparar(alCargar){
  if(carga==='lista'||carga==='error'){alCargar?.(carga==='lista');return}
  if(alCargar)espera.add(alCargar);
  if(carga==='cargando')return;
  carga='cargando';
  function terminar(ok){
   carga=ok?'lista':'error';
   for(const avisar of espera)avisar(ok);
   espera.clear()
  }
  hoja.onload=()=>terminar(true);hoja.onerror=()=>terminar(false);
  hoja.src='equipo-campo.webp?v=1'
 }
 window.addEventListener('online',()=>{if(carga==='error')carga='sin pedir'});

 function giro(g,x,y,a){g.translate(x,y);g.rotate(a);g.translate(-x,-y)}
 function linea(g,d,w,c){
  g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))
 }
 function forma(g,d,c,w=0){
  const p=new Path2D(d);g.fillStyle=c;g.fill(p);
  if(w){g.strokeStyle=tinta;g.lineWidth=w;g.stroke(p)}
 }
 function ovalo(g,x,y,rx,ry,c,w=0){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
  if(w){g.strokeStyle=tinta;g.lineWidth=w;g.stroke()}
 }
 function parte(g,f,d,inversa=false){
  g.save();
  if(d){
   const p=new Path2D(d);
   if(inversa)p.rect(0,0,550,740);
   g.clip(p,'evenodd')
  }
  g.drawImage(hoja,330*f.i,0,330,444,0,0,550,740);g.restore()
 }
 // Los dos brazos siguen el instrumento. Las lentes se ven de frente al llegar a la cara.
 function binoculares(g,f,u){
  const piel='#ffddbd',arco=Math.sin(Math.PI*u);
  const x=309+11*u+30*arco,y=461-223*u;
  const centro=31+18*u,frente=43-32*u;
  // Pelo, camisa y hebilla que en reposo quedan detrás de las manos.
  forma(g,'M91 417L157 411L203 481L156 514Q115 531 94 488Z','#2d202b');
  forma(g,'M172 509H347V550H165Z','#44567b',11);
  parte(g,f,'M115 429L174 370L224 431L267 398L303 395L319 413L344 399L359 412L381 402L449 421V536H338L323 546H246L234 524L115 512Z',true);
  forma(g,'M169 445L195 388L222 429L256 403L294 400L310 432L344 409L354 438L349 506L168 505Z','#ada975',9);
  linea(g,'M286 410L296 495',6,'#847953');
  forma(g,'M170 489Q259 506 348 490L349 524Q274 546 165 519Z','#57383a',11);
  forma(g,'M258 501H312V531H258Z','#988175',9);
  forma(g,'M273 509H298V523H273Z','#39222c');
  forma(g,'M294 407L311 379L341 398L318 429Z','#e8c338',6);
  forma(g,'M302 405L313 387L333 399L318 420Z','#296932');
  for(const lado of [-1,1])linea(g,'M'+(lado<0?194:327)+' 354L'+(x+lado*centro)+' '+(y+29),10,'#422834');
  // Hombro, codo y puño. La manga queda siempre detrás del antebrazo.
  for(const lado of [1,-1]){
   const izq=lado===-1;
   const hx=x+lado*(centro+36),hy=y+(izq?1:-6)+16*u;
   const ex=izq?174-18*arco-6*u:367+35*arco+36*u,ey=457-75*u+(izq?0:-11);
   const manga=izq?'M183 396L'+ex+' '+(ey-29):'M344 387L'+ex+' '+(ey-27);
   linea(g,manga,izq?84:60,tinta);linea(g,manga,izq?63:42,'#b8b57c');
   const trazo='M'+ex+' '+ey+'Q'+(ex+(hx-ex)*.32)+' '+(hy+(ey-hy)*.53+10)+' '+hx+' '+hy;
   linea(g,trazo,izq?79:63,tinta);linea(g,trazo,izq?59:44,piel)
  }
  g.save();g.translate(x,y);g.rotate(-.087*u);
  forma(g,'M-55-25H55V17H-55Z','#596781',10);
  for(const lado of [-1,1]){
   const cx=lado*centro;
   ovalo(g,cx,-33,25,13,'#758baa',9);
   forma(g,'M'+(cx-23)+' -33q23 -8 46 0l8 '+(frente+33)+'h-61Z','#405474',10);
   ovalo(g,cx,frente,29+7*u,13+22*u,'#788aa1',10);
   ovalo(g,cx,frente,21+6*u,7+18*u,'#223049');
   ovalo(g,cx+7,frente-9*u,6+2*u,3+6*u,'#b2e4f0');
   ovalo(g,lado*(centro+37),u*16-4,31,35,piel,10)
  }
  g.restore()
 }
 function lentes(g,f,u){
  // Acomoda la patilla con el índice y la montura devuelve un reflejo.
  const brazo='M390 185L390 222L384 250L391 276L375 334Q369 364 396 394L480 391V182Z';
  forma(g,'M362 213L384 190Q410 191 415 230L390 268L400 341L399 386L374 343Z',tinta);
  ovalo(g,392,365,23,26,'#ffdcbd',11);
  parte(g,f,brazo,true);
  g.save();giro(g,394,376,.052*Math.sin(u*Math.PI)-.031*u);g.translate(0,-13*u);parte(g,f,brazo);g.restore();
  g.save();g.globalAlpha*=u;
  linea(g,'M204 234L225 208M211 245L228 224M323 206L336 190',6,'#fffde1');g.restore()
 }
 function saludo(g,f,ola){
  const mano='M420 295Q419 277 442 280L468 255L498 249L534 289V342L489 368L463 398L431 418Q402 404 404 359L427 327Z';
  // El fondo de rizos continúa detrás de la mano cuando se abre el saludo.
  ovalo(g,412,282,52,64,'#241b26');
  ovalo(g,444,299,32,39,'#241b26');
  ovalo(g,424,350,31,40,tinta);
  parte(g,f,mano,true);
  ovalo(g,434,379,26,26,'#e69c60',10);
  g.save();giro(g,434,379,ola*.85);parte(g,f,mano);g.restore()
 }
 function brote(g,f,u){
  const brazo='M325 427L362 397L418 363L480 363V500H338L322 459Z';
  parte(g,f,brazo,true);
  ovalo(g,346,448,29,28,'#ffdcba',12);
  g.save();giro(g,346,448,u*.56);parte(g,f,brazo);g.restore()
 }
 function dibujar(g,clave,x,y,alto,t){
  const f=fichas[clave],q=alto*f.escala/f.alto;
  g.save();g.translate(x,y);g.scale(q,q);g.translate(-f.pie,-f.base);
  const p=patrulla.pose(clave,t);
  g.lineCap=g.lineJoin='round';
  if(!p.sube)parte(g,f);
  else if(f.i===0)binoculares(g,f,p.sube);
  else if(f.i===1)lentes(g,f,p.sube);
  else if(f.i===2)saludo(g,f,p.ola);
  else brote(g,f,p.sube);
  g.restore()
 }
 function panel(g,clave,t){
  const f=fichas[clave];
  dibujar(g,clave,[173,174,180,169][f.i],440,380,t)
 }
 // Una pose por figura a la vez. El juego conserva su tasa de dibujo y los pies siempre pisan la sombra.
 function campo(g,clave,x,y,t){
  const f=fichas[clave];
  if(carga==='sin pedir')preparar();
  if(carga!=='lista'){
   if(carga==='error')patrulla.respaldo(g,clave,x,y,90*S*f.escala);
   return
  }
  const tiempoGesto=datos.reducir?0:(t+f.i*2.1)%10;
  const paso=tiempoGesto>=2.7?0:Math.floor(tiempoGesto*16);
  if(!f.cv){f.cv=document.createElement('canvas');f.cv.width=320;f.cv.height=452}
  if(paso!==f.paso){
   const p=f.cv.getContext('2d');p.clearRect(0,0,320,452);
   dibujar(p,clave,165,440,380,paso/16);f.paso=paso
  }
  const q=90*S/380;
  sombra(g,x,y,25*S*f.escala,.74);
  g.drawImage(f.cv,x-165*q,y-440*q,320*q,452*q)
 }
 return {preparar,campo,panel}
})();
