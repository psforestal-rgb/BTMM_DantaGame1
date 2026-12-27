/* El bosque escondido y El jardín del roble: microjuego del capítulo 3, El robledal.
   Al descansar bajo el roble, la guardaparque muestra un helecho con la lupa y pregunta en cuál de los tres robles se
   esconde. Se toca el árbol completo. Si se elige otro, ella invita a mirar donde se juntan las ramas. Al acertar se
   abre El jardín del roble: el roble veterano con sus cuatro epífitas, que se descubren en cualquier orden tocando la
   planta o su dibujo en el cuaderno. Cada una abre su ficha y deja una marca. Con las cuatro, la guardaparque explica
   que son epífitas y se otorga una sola vez la insignia Guardián de los robles. Sin cronómetro ni castigos.
   El avance vive en la partida de Aventura (estado.micro). En Vida libre el roble veterano del parque abre el jardín
   con sus propias marcas (datos.jardinLibre), sin tocar la partida ni dar premios, y al cerrar se vuelve a la misma
   posición y cámara.
   Las imágenes se piden al abrir cada vista con recursos.pedir y se sueltan al cerrarla. Mientras cargan, o si una
   falla, se dibuja el respaldo provisional y el nombre de la planta queda visible: el microjuego siempre se puede
   terminar. Los textos y las claves están en bosqueEscondido (senderos.js). */
const bosque=(()=>{
 const B=bosqueEscondido,IDS=B.plantas.map(p=>p[0]),ROBLES=B.robles.map(r=>r[0]);
 const ZONA=44,TINTA='#322e3f',SOMBRA='#143e32',ACENTO='#eaa449';
 let modo='',regreso=null,pedidas=[],ficha=null,vista=null,pistaJardin=false,resultado='';
 const enLibre=()=>modo==='libre';
 const planta=k=>B.plantas.find(p=>p[0]===k);
 // En Aventura el avance es parte de la partida; en Vida libre son marcas aparte.
 function micro(){
  if(enLibre())return {fase:'jardin',intentos:0,hallados:datos.jardinLibre};
  return estado.micro||null
 }
 const completo=()=>{const m=micro();return !!m&&IDS.every(k=>m.hallados.includes(k))};

 /* Medidas. El roble veterano se mide en sus propios píxeles: con el WebP cargado salen del registro
    (robleVeterano.epifitas); si falta, del dibujo provisional oak1 del atlas, con lugares aproximados para cada
    planta. Todo se transforma junto, con la misma escala, y las plantas se apoyan con su propia ancla. */
 const PROVISIONAL={helechoEpifito:[175,206,62],bromeliaTanque:[150,92,56],orquideaEpifita:[335,160,42],musgoRama:[62,214,44]};
 const RESPALDO={helechoEpifito:'fern1',bromeliaTanque:'roseta',musgoRama:'musgo'};
 function veterano(){
  const e=recursos.entrada('robleVeterano');
  if(e&&e.epifitas&&recursos.imagen('robleVeterano'))return {clave:'robleVeterano',real:true,ancho:e.ancho,alto:e.alto,ancla:e.ancla||[.5,1],plantas:e.epifitas};
  const [, ,w,h]=atlas.oak1;return {clave:'oak1',real:false,ancho:w,alto:h,ancla:[.5,1],plantas:PROVISIONAL}
 }
 // Proporción y ancla de lo que de verdad se dibuja: el WebP si está listo, si no su respaldo del atlas.
 function forma(k){
  const e=recursos.imagen(k)&&recursos.entrada(k);
  if(e){const [, ,w,h]=recursos.celda(e,0,true);return {r:w/h,ancla:e.ancla||[.5,1]}}
  const a=atlas[provisionalDe(k)];
  return {r:a?a[2]/a[3]:1.2,ancla:[.5,1]}
 }
 // Caja de una planta en píxeles del roble: [x, y, ancho, alto]. Usa el tamaño y el ancla de su entrada.
 function cajaPlanta(k,[x,y,h]){
  const e=recursos.entrada(k);
  if(e){const w=h*e.ancho/e.alto,[ax,ay]=e.ancla||[.5,1];return [x-w*ax,y-h*ay,w,h]}
  return [x-h*.6,y-h*.62,h*1.2,h*1.2]
 }
 // Agranda una caja hasta 44 × 44 píxeles CSS como mínimo, sin mover su centro.
 function tocable([x,y,w,h]){
  const W2=Math.max(ZONA,w),H2=Math.max(ZONA,h);return [x-(W2-w)/2,y-(H2-h)/2,W2,H2]
 }
 // Lámina de los tres robles en píxeles CSS. Las alturas guardan la relación 112, 153 y 180 de la guía.
 function disposicionLamina(ancho,altoMax){
  const datosR=B.robles.map(([k,nombre,alto])=>({k,nombre,alto,...forma(k)}));
  const margen=12,hueco=18,suelo=24,arriba=10;
  const anchoU=datosR.reduce((a,d)=>a+d.alto*d.r,0)+2*hueco+2*margen,altoU=180+suelo+arriba;
  const u=Math.max(.1,Math.min(ancho/anchoU,altoMax/altoU));
  let x=(ancho-anchoU*u)/2+margen*u;
  const raizY=(arriba+180)*u;
  const robles=datosR.map(d=>{
   const h=d.alto*u,w=h*d.r,rx=x+w*d.ancla[0],caja=[x,raizY-h*d.ancla[1],w,h];
   x+=w+hueco*u;
   return {...d,raiz:[rx,raizY],h,caja,zona:tocable(caja)}
  });
  // El helecho y el centro de la horqueta del veterano, para dibujarlo y para la pista visual de Peques.
  const v=robles[robles.length-1],g=veterano(),s=v.h/g.alto,izq=v.raiz[0]-g.ancho*s*g.ancla[0],arr=v.raiz[1]-g.alto*s*g.ancla[1];
  const [hx,hy,hh]=g.plantas.helechoEpifito,[cx,cy,cw]=g.real?B.recorte:[hx-hh,hy-hh,hh*2];
  return {ancho,alto:altoU*u,u,robles,veterano:{g,s,izq,arr},helecho:[izq+hx*s,arr+hy*s,hh*s],horqueta:[izq+(cx+cw/2)*s,arr+(cy+cw/2)*s,cw*s*.55]}
 }
 // Jardín: el roble veterano tan grande como entre, con la caja tocable de cada planta en píxeles CSS.
 function disposicionJardin(ancho,altoMax){
  const g=veterano(),arriba=8,abajo=16;
  const h=Math.max(40,Math.min(altoMax-arriba-abajo,(ancho*.97)*g.alto/g.ancho)),s=h/g.alto,w=g.ancho*s;
  const izq=(ancho-w)/2,arr=arriba,raiz=[izq+w*g.ancla[0],arr+h*g.ancla[1]];
  const plantas=IDS.map(k=>{
   const p=g.plantas[k];
   if(!p)return null;
   const [x,y,bw,bh]=cajaPlanta(k,p),caja=[izq+x*s,arr+y*s,bw*s,bh*s];
   return {k,punto:[izq+p[0]*s,arr+p[1]*s],alto:p[2]*s,caja,zona:tocable(caja)}
  }).filter(Boolean);
  return {ancho,alto:arriba+h+abajo,g,s,izq,arr,raiz,h,plantas}
 }

 // Lienzo nítido: tamaño CSS y píxeles del dispositivo.
 function lienzo(cv,w,h){
  const r=Math.min(devicePixelRatio||1,2);
  cv.width=Math.max(1,Math.round(w*r));cv.height=Math.max(1,Math.round(h*r));
  cv.style.width=w+'px';cv.style.height=h+'px';
  const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return g
 }
 function fondoLamina(g,w,h,suelo){
  g.fillStyle=degradado(g,0,suelo,'#8dbdcf','#f7d8ab');g.fillRect(0,0,w,h);
  g.fillStyle='#a1bc56';g.beginPath();g.ellipse(w/2,suelo+h*.32,w*.78,h*.36,0,0,TAU);g.fill();
  g.fillStyle='#74a165';g.fillRect(0,suelo+h*.1,w,h)
 }
 // Anillo de pista: trazo ámbar discontinuo sobre un borde fino oscuro, sin relleno y sin animación.
 function anilloPista(g,x,y,r){
  g.save();g.lineWidth=4.5;g.strokeStyle='#143e32b0';g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();
  g.setLineDash([8,7]);g.lineWidth=2.6;g.strokeStyle=ACENTO;g.stroke();g.restore()
 }
 function marca(g,x,y){
  g.save();g.fillStyle='#2f8f5b';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,10,0,TAU);g.fill();g.stroke();
  g.lineWidth=3;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-4.5,y);g.lineTo(x-1,y+3.6);g.lineTo(x+5,y-3.8);g.stroke();g.restore()
 }
 function etiqueta(g,txt,x,y){
  g.save();g.font='600 13px Fredoka, system-ui, sans-serif';
  const w=(g.measureText?.(txt).width||txt.length*7)+14;
  g.fillStyle='#fffbedee';g.strokeStyle=TINTA;g.lineWidth=1.5;g.beginPath();
  if(g.roundRect)g.roundRect(x-w/2,y-11,w,22,11);else g.rect(x-w/2,y-11,w,22);
  g.fill();g.stroke();g.fillStyle=SOMBRA;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y);g.restore()
 }
 // Una epífita apoyada en (x, y) con su alto. Sin el WebP: el dibujo provisional si lo hay y siempre el nombre.
 function dibujarPlanta(g,k,x,y,h,nombre=true){
  if(recursos.imagen(k)){arte(g,k,x,y,h);return true}
  const r=RESPALDO[k];
  if(r)arte(g,r,x,y+h*.4,h*.9);
  else{g.save();g.fillStyle='#fffbed99';g.beginPath();g.arc(x,y-h*.2,h*.42,0,TAU);g.fill();g.restore()}
  if(nombre)etiqueta(g,planta(k)[1],x,y-h*.2);
  return false
 }

 // Imágenes bajo demanda: se piden las de la vista y se sueltan las que ya no hacen falta.
 function pedir(lista){
  lista=[...new Set(lista)];
  const quitar=pedidas.filter(k=>!lista.includes(k)),nuevas=lista.filter(k=>!pedidas.includes(k));
  pedidas=[...lista];
  if(quitar.length)recursos.soltar(quitar);
  return recursos.pedir(nuevas).then(()=>{vista?.dibujar?.()})
 }
 function soltarTodo(){if(pedidas.length)recursos.soltar(pedidas);pedidas=[]}
 function clavesVista(){
  const m=micro();
  if(!m)return [];
  if(m.fase==='robles')return [...ROBLES,'helechoEpifito'];
  return ['robleVeterano',...IDS,...(ficha===B.plantas[2][0]?[B.detalle]:[])]
 }

 /* Estado. Estas funciones no dibujan: las vistas las llaman y las pruebas también. */
 function empezar(m='aventura'){
  if(m==='libre'){
   modo='libre';
   regreso={x:estado.x,y:estado.y,dir:estado.dir,cx:cam.x,cy:cam.y,W,H};
  }else{
   modo='aventura';
   estado.micro??={fase:'robles',intentos:0,hallados:[]};
   if(estado.micro.fase==='hecho'){modo='';pregunta();return}
   guardar()
  }
  ficha=null;pistaJardin=false;resultado='';
  pedir(clavesVista());
  api.mostrar();
  if(datos.voz)voz(micro().fase==='robles'?B.pregunta:B.invitacion)
 }
 // Elegir un roble. Devuelve 'bien', 'pista' o '' si no corresponde. Un error solo suma un intento y da la pista.
 function elegir(k){
  const m=micro();
  if(enLibre()||!m||m.fase!=='robles'||!ROBLES.includes(k))return '';
  if(k===B.respuesta){
   m.fase='jardin';resultado='bien';guardar();efecto('acierto');voz(B.acierto);
   // La lámina sigue a la vista con su mensaje: los robles se sueltan recién al abrir el jardín.
   pedir([...ROBLES,'helechoEpifito',...clavesVista()]);return 'bien'
  }
  m.intentos=Math.min(99,(m.intentos|0)+1);resultado='pista';guardar();efecto('pista');voz(B.pista);return 'pista'
 }
 // Descubrir una planta. Devuelve true si es nueva. La misma planta nunca cuenta dos veces.
 function hallar(k){
  const m=micro();
  if(!m||m.fase!=='jardin'||!IDS.includes(k))return false;
  const nueva=!m.hallados.includes(k);
  if(nueva)m.hallados.push(k);
  ficha=k;
  // La insignia es del capítulo: una sola vez, aunque se juegue otra vez el capítulo.
  if(nueva&&!enLibre()&&completo()&&!datos.insignias.includes(B.insignia))datos.insignias.push(B.insignia);
  guardar();
  // Un solo sonido por toque: hojas al volver a una planta vista, acierto con una nueva y el ave con la cuarta.
  efecto(!nueva?'hojas':completo()?'ave':'acierto');
  pedir(clavesVista());
  return nueva
 }
 // Del mensaje de acierto al jardín: recién aquí se sueltan el joven y el adulto.
 function irAlJardin(){pedir(clavesVista());api.mostrar()}
 function volverAlJardin(){const k=ficha;ficha=null;pedir(clavesVista());api.mostrar(k)}
 // Terminar el jardín. En Aventura sigue la decisión final; en Vida libre se vuelve a caminar.
 function seguir(){
  if(enLibre()){cerrarLibre();return true}
  const m=micro();
  if(!m||!completo())return false;
  m.fase='hecho';guardar();soltarTodo();modo='';vista=null;ficha=null;
  pregunta();return true
 }
 function cerrarLibre(){
  const r=regreso;soltarTodo();modo='';vista=null;ficha=null;regreso=null;
  if(r){
   estado.x=r.x;estado.y=r.y;estado.dir=r.dir;
   // Misma pantalla: la cámara vuelve exacta. Si giró, se centra en la danta como al cambiar de tamaño.
   if(r.W===W&&r.H===H){cam.x=r.cx;cam.y=r.cy}else centrarCamara()
  }
  cerrar();guardar();pintar()
 }
 function salir(){soltarTodo();modo='';vista=null;ficha=null;casa()}

 /* Vistas. Cada una se arma una vez y vista.dibujar() rehace lienzos y zonas al cargar una imagen o girar. */
 const anchoDe=el=>el.clientWidth||Math.min(innerWidth*.9,480)||320;
 const vertical=()=>!(innerWidth>innerHeight&&innerHeight<560);
 function conversacion(padre,texto){
  const habla=nodo('div','habla','',padre);
  personaje(B.guarda,habla);
  const globo=nodo('p','globo',texto,habla);globo.setAttribute('aria-live','polite');
  return {habla,globo}
 }
 function colocar(b,[x,y,w,h]){Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}
 function vistaLamina(){
  abrir2('El bosque escondido',null);
  const raiz=nodo('div','bosque');
  const {habla,globo}=conversacion(raiz,B.pregunta);
  const lupa=nodo('canvas','lupa','',habla);lupa.setAttribute('role','img');lupa.setAttribute('aria-label','Lupa con el helecho de cerca');
  const lam=nodo('div','lamina','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('aria-hidden','true');
  const zonas=B.robles.map(([k,nombre])=>{
   const b=boton('',()=>{
    const r=elegir(k);
    if(r==='bien'){
     for(const z of zonas)z.disabled=true;
     b.classList.add('bien');globo.textContent=B.acierto;aviso.hidden=true;
     const sigue=boton('Mirar el roble de cerca',irAlJardin,'principal',raiz,'play');raiz.insertBefore?.(sigue,salida);sigue.focus?.()
    }else if(r==='pista'){
     b.classList.add('mira');aviso.textContent=B.pista;aviso.hidden=false;vista.dibujar()
    }
   },'zona',lam);
   b.setAttribute('aria-label',nombre);b.dataset.roble=k;return b
  });
  const aviso=nodo('p','pista',B.pista,raiz);aviso.setAttribute('role','status');aviso.hidden=!(micro().intentos>0);
  const salida=boton('Guardar y salir',salir,'texto',raiz,'home');
  vista={dibujar(){
   const L=disposicionLamina(anchoDe(lam),vertical()?Math.min(320,innerHeight*.36):innerHeight*.66);
   const g=lienzo(cv,L.ancho,L.alto);
   fondoLamina(g,L.ancho,L.alto,L.robles[0].raiz[1]);
   for(const r of L.robles){
    // El veterano se dibuja con su helecho en la horqueta. Una sola sombra en la raíz de cada roble.
    if(r.k===B.respuesta){
     arbol(g,L.veterano.g.clave,r.raiz[0],r.raiz[1],r.h,false,SOMBRA);
     const [hx,hy,hh]=L.helecho;dibujarPlanta(g,'helechoEpifito',hx,hy,hh,false)
    }else arbol(g,r.k,r.raiz[0],r.raiz[1],r.h,false,SOMBRA)
   }
   // Pista visual de Peques después de un intento: un anillo donde se juntan las ramas.
   if(datos.peques&&micro()?.intentos>0&&micro().fase==='robles')anilloPista(g,...L.horqueta);
   L.robles.forEach((r,i)=>colocar(zonas[i],r.zona));
   lupaHelecho(lupa)
  }};
  vista.dibujar()
 }
 // La lupa de la pregunta: el recorte del veterano con el helecho, o el helecho provisional si falta el roble.
 function lupaHelecho(cv){
  const D=84,g=lienzo(cv,D,D);
  g.fillStyle='#cfe3d5';g.fillRect(0,0,D,D);
  const v=veterano(),img=v.real&&recursos.imagen('robleVeterano');
  if(img){
   const [sx,sy,sw]=B.recorte,s=D/sw;
   g.drawImage(img,sx,sy,sw,sw,0,0,D,D);
   const [x,y,h]=v.plantas.helechoEpifito;dibujarPlanta(g,'helechoEpifito',(x-sx)*s,(y-sy)*s,h*s,false)
  }else dibujarPlanta(g,'helechoEpifito',D/2,D*.62,D*.66,false)
 }
 function vistaJardin(foco){
  const m=micro(),libreAhora=enLibre();
  abrir2('El jardín del roble',libreAhora?cerrarLibre:null);
  const raiz=nodo('div','bosque jardin');
  const listo=completo(),{globo}=conversacion(raiz,listo?B.cierre:B.invitacion);
  const lam=nodo('div','lamina','',raiz);
  const cv=nodo('canvas','','',lam);cv.setAttribute('aria-hidden','true');
  const zonas={};
  for(const k of IDS){
   const b=boton('',()=>{hallar(k);api.mostrar()},'zona',lam);
   b.setAttribute('aria-label',planta(k)[1]+(m.hallados.includes(k)?' · vista':''));zonas[k]=b
  }
  const lado=nodo('div','lado','',raiz);
  nodo('h3','titulo-guardas','Cuaderno',lado);
  const cuenta=nodo('p','meta',m.hallados.length+' de 4 plantas',lado);cuenta.setAttribute('role','status');
  const cuaderno=nodo('div','cuaderno','',lado),dibujos={};
  for(const [k,nombre] of B.plantas){
   const visto=m.hallados.includes(k);
   const b=boton('',()=>{hallar(k);api.mostrar()},visto?'visto':'',cuaderno);
   const c=nodo('canvas','','',b);c.setAttribute('aria-hidden','true');dibujos[k]=c;
   nodo('span','',nombre,b);
   const e=nodo('small','','',b);e.innerHTML=svg(visto?'good':'search');e.append(visto?'Vista':'Mirar');
   b.dataset.planta=k;if(k===foco)setTimeout(()=>b.focus?.(),0)
  }
  if(!listo&&!datos.peques)boton('Ver una pista',()=>{pistaJardin=true;vista.dibujar();globo.textContent=B.invitacion},'texto',lado,'search');
  if(listo){
   // Con las cuatro, la insignia y el botón para seguir quedan arriba, junto a la guardaparque.
   const fin=nodo('div','lado final','',raiz);raiz.insertBefore?.(fin,lam);
   if(datos.insignias.includes(B.insignia)){
    const ins=nodo('div','insignia','',fin);
    const c=nodo('canvas','','',ins);c.setAttribute('aria-hidden','true');pintarInsignia(c,B.insignia,64);
    nodo('p','',(libreAhora?'Tu insignia: ':'¡Insignia! ')+insignias[B.insignia],ins)
   }
   const sigue=boton(libreAhora?'Volver a caminar':'Seguir',seguir,'principal',fin,'play');
   if(!foco)setTimeout(()=>sigue.focus?.(),0)
  }else boton(libreAhora?'Volver a caminar':'Guardar y salir',libreAhora?cerrarLibre:salir,'texto',lado,libreAhora?'play':'home');
  vista={dibujar(){
   const J=disposicionJardin(anchoDe(lam),vertical()?Math.min(400,innerHeight*.38):innerHeight*.62);
   const g=lienzo(cv,J.ancho,J.alto);
   fondoLamina(g,J.ancho,J.alto,J.raiz[1]);
   arbol(g,J.g.clave,J.raiz[0],J.raiz[1],J.h,false,SOMBRA);
   for(const p of J.plantas){
    dibujarPlanta(g,p.k,p.punto[0],p.punto[1],p.alto);
    const visto=m.hallados.includes(p.k),[x,y,w,h]=p.caja;
    if(visto)marca(g,x+w,y+4);
    else if(datos.peques||pistaJardin)anilloPista(g,x+w/2,y+h/2,Math.max(w,h)*.5);
    colocar(zonas[p.k],p.zona)
   }
   for(const [k] of B.plantas){
    // En horizontal el cuaderno va en filas más bajas, con el dibujo a la izquierda del nombre.
    const [cw,ch]=vertical()?[72,50]:[48,34],c=dibujos[k],gc=lienzo(c,cw,ch),e=recursos.entrada(k),r=e?e.ancho/e.alto:1.2,h=Math.min(ch*.92,cw*.94/r);
    const ay=e?.ancla?.[1]??.6;
    dibujarPlanta(gc,k,cw/2,ch/2-h/2+h*ay,h,false)
   }
  }};
  vista.dibujar()
 }
 function vistaFicha(k){
  const [,nombre,pista,cientifico]=planta(k),orquidea=k===B.plantas[2][0];
  abrir2(nombre,volverAlJardin);
  const raiz=nodo('div','bosque ficha-planta');
  const marco=nodo('div','marco','',raiz);
  const cv=nodo('canvas','','',marco);cv.setAttribute('role','img');cv.setAttribute('aria-label',nombre);
  let lupa=null;
  if(orquidea){lupa=nodo('canvas','lupa','',marco);lupa.setAttribute('role','img');lupa.setAttribute('aria-label','Lupa: el centro de la flor superior');lupa.hidden=true}
  if(cientifico){const p=nodo('p','meta','',raiz);nodo('i','',cientifico,p)}
  nodo('p','leccion',pista,raiz);
  const pendiente=nodo('p','meta','El dibujo de esta planta todavía está en preparación.',raiz);pendiente.hidden=true;
  if(completo())nodo('p','pista',B.cierre,raiz);
  const vuelta=boton('Volver al roble',volverAlJardin,'principal',raiz,'play');
  setTimeout(()=>vuelta.focus?.(),0);
  if(datos.voz)voz(nombre+'. '+pista);
  vista={dibujar(){
   const w=anchoDe(marco),h=Math.min(230,Math.max(140,innerHeight*(vertical()?.3:.5)));
   const g=lienzo(cv,w,h),e=recursos.entrada(k),r=e?e.ancho/e.alto:1.2,ay=e?.ancla?.[1]??.6;
   g.fillStyle=degradado(g,0,h,'#e8f1d9','#cfe3c2');g.fillRect(0,0,w,h);
   const ph=Math.min(h*.86,w*.62/r),pw=ph*r,x=w/2,top=(h-ph)/2;
   const hay=dibujarPlanta(g,k,x,top+ph*ay,ph,false);
   pendiente.hidden=hay;
   if(!hay)etiqueta(g,nombre,x,h-16);
   // La lupa apunta al centro de la flor superior. Solo se pide su recorte al abrir esta ficha.
   if(lupa){
    const img=recursos.imagen(B.detalle),[fx,fy,D]=B.lupa;
    lupa.hidden=!img||!hay;
    if(img&&hay){
     const px=x-pw/2+pw*fx,py=top+ph*fy,lx=w-D/2-8,ly=D/2+8;
     g.save();g.strokeStyle=TINTA;g.lineWidth=2.5;g.beginPath();g.moveTo(px,py);g.lineTo(lx,ly);g.stroke();
     g.fillStyle='#fffbed';g.beginPath();g.arc(px,py,5,0,TAU);g.fill();g.stroke();g.restore();
     const gl=lienzo(lupa,D,D);gl.translate(D/2,D/2);recursos.dibujar(gl,B.detalle,D,0,true)
    }
   }
  }};
  vista.dibujar()
 }
 // Insignia: el WebP insigniaGuardianRobles cuando exista; mientras tanto, una bellota en un círculo de la paleta C.
 async function pintarInsignia(cv,id,D){
  const g=lienzo(cv,D,D),k='insigniaGuardianRobles';
  if(id==='guardianRobles'&&recursos.imagen(k)){g.translate(D/2,D/2);recursos.dibujar(g,k,D,0,true);return}
  g.fillStyle=ACENTO;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.fill();
  g.fillStyle='#347b7a';g.beginPath();g.arc(D/2,D/2,D/2-6,0,TAU);g.fill();
  g.strokeStyle=TINTA;g.lineWidth=2;g.beginPath();g.arc(D/2,D/2,D/2-1,0,TAU);g.stroke();
  arte(g,'bellota',D/2,D*.8,D*.6);
  // El premio y el álbum usan el mismo lienzo estático. Al terminar la copia
  // se puede liberar el WebP, incluso si se cerró la vista mientras cargaba.
  if(id!=='guardianRobles'||!recursos.entrada(k))return;
  try{
   const [img]=await recursos.pedir([k]);
   if(!img||cv.isConnected===false)return;
   const destino=lienzo(cv,D,D);
   destino.translate(D/2,D/2);recursos.dibujar(destino,k,D,0,true)
  }finally{recursos.soltar([k])}
 }
 function abrir2(titulo,volver){abrir(titulo,volver,'bosque')}
 const api={
  abrir:empezar,elegir,hallar,seguir,salir,cerrarLibre,irAlJardin,volverAlJardin,micro,completo,disposicionLamina,disposicionJardin,veterano,pintarInsignia,
  get modo(){return modo},get ficha(){return ficha},get pedidas(){return [...pedidas]},get resultado(){return resultado},
  // Arma la vista que corresponde al estado. Las pruebas la reemplazan para no tocar el documento.
  mostrar(foco){
   const m=micro();
   if(!m){vista=null;return}
   if(m.fase==='robles')vistaLamina();else if(ficha)vistaFicha(ficha);else vistaJardin(foco)
  },
  reajustar(){if(modo&&panel.open)vista?.dibujar?.()}
 };
 return api
})();
