/* Esquema del paisaje, con las mismas coordenadas que la vista de juego. */
function croquis(c,red,p,A){
 const g=c.getContext('2d'),{plano,hitos}=red;
 const w=1300,h=322,X=x=>x*5,Y=y=>y*2.62+27;g.save();g.scale(c.width/w,c.height/h);
 const grad=g.createLinearGradient(0,0,w,0);
 for(const [a,m] of [[0,'#548c5d'],[.17,'#90b96c'],[.31,'#cacd74'],[.44,'#87a567'],[.63,'#cebe78'],[.78,'#a8c675'],[1,'#95bc66']])grad.addColorStop(a,m);
 g.fillStyle=grad;g.fillRect(0,0,w,h);g.lineJoin=g.lineCap='round';
 function trazar(l,t,w){g.beginPath();l.forEach(([x,y],j)=>j?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.strokeStyle=t;g.lineWidth=w;g.stroke()}
 function poner(k,x,y,alto){const i=A[k];if(i){const ancho=alto*i.width/i.height;g.drawImage(i,X(x)-ancho/2,Y(y)-alto,ancho,alto)}}
 for(let j=0;j<138;j++){
  const x=(j*89.3)%261,y=24+(j*71.27)%84;
  if(x<=69||x>92&&x<103||x>182&&x<=218&&y>50||x>220&&y>84)poner('robleAdulto',x,y,29+12*Math.sin(j*2));
  else if(x>139&&x<180)poner('pajonalParamo',x,y,18)
 }
 for(const linea of [...plano.senderos,plano.claro,[[71,30],[71,64]]]){
  trazar(linea,'#7b6740',12);trazar(linea,'#ffdfa1',8)
 }
 trazar([[90.2,5],[90.2,116]],'#866842',20);trazar([[90.2,5],[90.2,116]],'#dbc695',14);
 for(const [a,b,c,d] of plano.bahias){g.fillStyle='#766348';g.fillRect(X(a),Y(c),X(b-a),(d-c)*2.62+4)}
 const via=Array.from({length:261},(_,x)=>[x,5+red.transversal(x)]);
 trazar(via,'#ffdb82',23);trazar(via,'#414e45',17);g.setLineDash([10,9]);trazar(via,'#fff4b0',2);g.setLineDash([]);
 for(const [u,v,rx,ry] of plano.agua)oval(g,X(u),Y(v),rx*5,ry*2.62,'#5395a3','#e8db91',3);
 poner('cabin',79,29,55);poner('robleVeterano',12,40,77);poner('torreTelecomunicaciones',163.2,31,89);poner('avisoDanta',196,28,54);poner('casaPoblado',251.2,33,47);poner('sodaPoblado',226.8,31,50);poner('huertaPoblado',241,50,34);
 for(const [i,o] of hitos.entries()){
  const x=X(o.x),y=Y(o.y);oval(g,x,y,19,19,'#fffbed','#174134',4);g.fillStyle='#174134';g.textAlign='center';g.textBaseline='middle';g.font='600 26px Fredoka, sans-serif';g.fillText(String(i+1),x,y-1)
 }
 const x=clampMapa(X(p.x),24,w-24),y=Y(p.y);
 oval(g,x,y,24,24,'#e96543','#fff8e1',6);oval(g,x,y,9,9,'#fffce9');
 function clampMapa(x,a,b){return Math.max(a,Math.min(b,x))}
 g.restore()
}
