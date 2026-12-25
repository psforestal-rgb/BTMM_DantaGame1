// La palanca usa distancias en píxeles CSS. La física de caminar permanece en juego.js.
const disco=$('palanca'),perilla=$('perilla');
const mando={dedo:null,x:0,y:0,cx:0,cy:0,radio:0};
function vectorPalanca(dx,dy,radio){
 const distancia=Math.hypot(dx,dy),zona=radio*.15;
 if(!(radio>0)||distancia<=zona)return {x:0,y:0,px:0,py:0};
 const avance=Math.min(distancia,radio);
 const fuerza=(avance-zona)/(radio-zona);
 return {x:dx/distancia*fuerza,y:dy/distancia*fuerza,px:dx/distancia*avance,py:dy/distancia*avance}
}
function centrarPalanca(){
 const id=mando.dedo;
 if(id===null)return;
 mando.dedo=null;mando.x=mando.y=0;
 player.vx=player.vy=0;
 disco.classList.remove('moviendo');
 perilla.style.transform='';
 if(disco.hasPointerCapture?.(id))disco.releasePointerCapture(id)
}
function posicionMando(){
 const tactil=datos.mando==='tocar';
 $('hud').setAttribute('data-mando',datos.mando);
 disco.hidden=tactil;
 if(!tactil)disco.setAttribute('aria-label','Palanca virtual de movimiento, abajo a la '+datos.mando);
 canvas.setAttribute('aria-label','Bosque del Cerro de la Muerte. '+(tactil?'Tocá el paisaje':'Usá la palanca')+' o usá las flechas para caminar. Espacio para observar.')
}
function elegirMando(lado){
 if(!['derecha','izquierda','tocar'].includes(lado))return;
 dejarControl();datos.mando=lado;posicionMando();
 if(juega){enfocar=false;$('observar').classList.remove('activo');aviso();reajustar()}
 guardar()
}
function dirigirPalanca(e){
 if(e.pointerId!==mando.dedo)return;
 const v=vectorPalanca(e.clientX-mando.cx,e.clientY-mando.cy,mando.radio);
 mando.x=v.x;mando.y=v.y;
 perilla.style.transform='translate3d('+v.px+'px,'+v.py+'px,0)'
}
function tomarPalanca(e){
 if(!juega||panel.open||cruzando||datos.mando==='tocar'||mando.dedo!==null||e.button!==0)return;
 if(!libre&&estado.paso===3)return;
 e.preventDefault();
 const r=disco.getBoundingClientRect();
 if(!r.width||!r.height)return;
 prepararSonido();dejarControl();
 if(enfocar){
  enfocar=false;$('observar').classList.remove('activo');aviso()
 }
 if(estado.ruta===0&&!estado.paso&&!pistaT&&!libre)aviso();
 mando.dedo=e.pointerId;mando.cx=r.left+r.width/2;mando.cy=r.top+r.height/2;
 mando.radio=Math.min(r.width,r.height)*.255;
 disco.setPointerCapture(e.pointerId);
 disco.classList.add('moviendo');dirigirPalanca(e)
}
function soltarPalanca(e){if(e.pointerId===mando.dedo)centrarPalanca()}
disco.addEventListener('pointerdown',tomarPalanca);
disco.addEventListener('pointermove',dirigirPalanca);
for(const evento of ['pointerup','pointercancel','lostpointercapture'])disco.addEventListener(evento,soltarPalanca);
disco.addEventListener('contextmenu',e=>e.preventDefault());
posicionMando();
