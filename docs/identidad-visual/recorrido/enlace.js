/* Referencia del recorrido de Vida libre. Coordenadas propias del juego.
   El parque conserva sus 100 unidades. El nombre del ambiente depende de x.
   Ni la cámara ni el reloj forman parte del cambio de ambiente. */
function corredorLibre(){
 const hitos=[
  ['robledal','El robledal',0,30,15,43,'Buscá el quetzal en la rama del aguacatillo.'],
  ['senderos','Los senderos',30,71,49,54,'Las visitas permanecen sobre los senderos.'],
  ['puesto','El puesto',71,100,79,36,'El camino de lastre va a Providencia.'],
  ['turbera','La turbera',100,140,131.6,76,'Metete en la charca del este para darte un baño.'],
  ['paramo','El páramo',140,180,162,27,'Solo la danta entra al páramo. Las visitas se quedan en las bahías.'],
  ['carretera','La carretera',180,220,199,27,'La danta encuentra refugio de este lado de la vía.'],
  ['poblado','El poblado',220,260,242,48,'Junto a las casas hay una huerta y una soda.']
 ].map(([id,nombre,desde,hasta,x,y,pista])=>({id,nombre,desde,hasta,x,y,pista}));
 const plano={
  ancho:260,alto:100,camino:[88.4,92],asfalto:[2,8],limiteNorte:10.5,
  senderos:[[[71,30],[63,26],[54,32],[45,27],[36,33],[27,38],[16,44]],
   [[71,64],[63,70],[54,64],[45,74],[36,66],[27,58],[16,44]],[[45,74],[49,95]]],
  claro:[[86,36],[80,30],[74,31],[71,30]],bahias:[[146,153,8,15],[170,177,8,15]],
  torre:[163.2,-.75],casa:[251.2,30],soda:[226.8,32],
  // Las figuras de la laguna son decorativas. Solo la última elipse permite el baño.
  agua:[[107,28,5.4,4.8],[112,32,5.6,4.8],[117.4,29,3.4,4.2],[123.7,51,3.5,4.1],[131.6,76,5.18,5.34]],
  barro:[113.2,66]
 };
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const indice=x=>{const i=hitos.findIndex(h=>x<h.hasta);return i<0?hitos.length-1:i};
 const ubicar=x=>hitos[indice(x)];
 const finito=(x,otro)=>Number.isFinite(x)?x:otro;
 function restaurar(p={}){
  p=p||{};
  const antiguo=p.version!==2;
  return {version:2,x:clamp(finito(p.x,79),antiguo?2:0,antiguo?98:260),y:clamp(finito(p.y,36),10.5,antiguo?98:100),
   dir:p.dir===-1?-1:1,t:Math.max(0,finito(p.t,0)),reloj:((finito(p.reloj,8)%24)+24)%24}
 }
 function mezclar(x){
  for(let i=2;i<6;i++){
   const u=(x-hitos[i].hasta+6)/12;
   if(u>=0&&u<=1)return {a:i,b:i+1,q:u*u*(3-2*u)}
  }
  const i=Math.max(2,indice(x));return {a:i,b:i,q:0}
 }
 function transversal(x){
  // La calzada se curva hacia el norte fuera del parque. Su borde sur nunca baja de 8.
  if(x<=100)return 0;
  const r=clamp((x-100)/16,0,1);
  return -r*r*(3-2*r)*(1.3+1.15*Math.sin((x-102)*.135))
 }
 function vehiculo(t){
  const vuelta=Math.floor(t/32), s=t-vuelta*32;
  return s<15||s>=27?null:{x:vuelta%2?91.05:89.35,y:vuelta%2?110-(s-15)*9:7+(s-15)*9,dir:vuelta%2?-1:1}
 }
 function enAgua(x,y){
  const [cx,cy,a,b]=plano.agua[4];return ((x-cx)/a)**2+((y-cy)/b)**2<1
 }
 function mover(p,dx,dy,ocupado=false){
  const antes=indice(p.x), mojada=enAgua(p.x,p.y), [a,b]=plano.camino;
  let x=clamp(p.x+dx,0,260), y=clamp(p.y+dy,plano.limiteNorte,100),esperar=false;
  if(ocupado){
   if(p.x<=a-.5&&x>a-.5){x=a-.5;esperar=true}
   if(p.x>=b+.5&&x<b+.5){x=b+.5;esperar=true}
  }
  if(Math.abs(x-p.x)>.0001)p.dir=Math.sign(x-p.x);
  const paso=[x-p.x,y-p.y];p.x=x;p.y=y;
  const ahora=enAgua(x,y);
  return {paso,esperar,entra:!mojada&&ahora,sacudir:mojada&&!ahora,cambio:antes!==indice(x)}
 }
 function visita(linea,u){
  const n=linea.length-1, a=clamp(u,0,1)*n, i=Math.min(n-1,Math.floor(a)), f=a-i;
  return [0,1].map(j=>linea[i][j]*(1-f)+linea[i+1][j]*f)
 }
 function enBahia(x,y){
  return plano.bahias.some(([a,b,c,d])=>x>=a&&x<=b&&y>=c&&y<=d)
 }
 // Trasladar a un lienzo de 13 anchos del juego sin reinterpretar el x de una partida previa.
 const aPorcentaje=x=>x*100/plano.ancho;
 const dePorcentaje=u=>u*plano.ancho/100;
 return {hitos,plano,indice,ubicar,restaurar,mezclar,transversal,vehiculo,enAgua,mover,visita,enBahia,aPorcentaje,dePorcentaje}
}
