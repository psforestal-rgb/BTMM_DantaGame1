/* Vida libre de punta a punta del Cerro: los siete ambientes en una sola caminata.
   Un solo terreno, un solo reloj y una sola cámara. El parque conserva sus cinco pantallas de ancho y sus
   coordenadas: de 0 a 100 unidades del terreno, las mismas que ya usaban sus senderos, objetos y visitas. Al este
   del camino de lastre a Providencia siguen otras ocho pantallas, dos por ambiente: la turbera (100 a 140), el
   páramo (140 a 180), la carretera (180 a 220) y el poblado (220 a 260). El mundo de Vida libre mide 13 pantallas
   de ancho y tres zonas de juego de alto, y su eje horizontal va de 0 a 260 unidades (una unidad es la vigésima
   parte del ancho de la zona de juego, igual que en el parque). El motor convierte con escalaX() una sola vez:
   X(u) = rect.x + ancho del mundo × u / 260 − cámara. Las ordenadas siguen de 0 a 100 sobre las tres alturas.
   La referencia es la propuesta «Vida libre · De punta a punta del Cerro» del PR 4 (commit 7da4188,
   docs/identidad-visual/recorrido): la geometría, las transiciones del suelo, la curva de la Interamericana y las
   posiciones vienen de ahí. El capítulo 2 sigue usando el parque de cinco pantallas, con sus límites. */

// Cada ambiente incluye su extremo izquierdo; el último incluye 260. x, y es su referencia en el mapa y el destino al
// elegirlo. La pista se muestra una vez por visita al llegar caminando desde el mapa o en el paseo guiado.
const ambientesCerro=[
 {id:'robledal',nombre:'El robledal',desde:0,hasta:30,x:15,y:43,pista:'Buscá el quetzal en la rama del aguacatillo.'},
 {id:'senderos',nombre:'Los senderos',desde:30,hasta:71,x:49,y:54,pista:'Las visitas caminan solo por los senderos.'},
 {id:'puesto',nombre:'El puesto',desde:71,hasta:100,x:79,y:30.5,pista:'El camino de lastre va a Providencia. Si viene un carro, esperá en la orilla.'},
 {id:'turbera',nombre:'La turbera',desde:100,hasta:140,x:131.6,y:76,pista:'Solo la charca del este moja a la danta. El barro guarda huellas.'},
 {id:'paramo',nombre:'El páramo',desde:140,hasta:180,x:162,y:27,pista:'Las visitas miran desde las bahías. La torre queda lejos y no tiene camino.'},
 {id:'carretera',nombre:'La carretera',desde:180,hasta:220,x:199,y:27,pista:'La danta se queda del lado del bosque. La Interamericana no se cruza.'},
 {id:'poblado',nombre:'El poblado',desde:220,hasta:260,x:242,y:48,pista:'Junto a las casas hay una huerta y una soda.'}
];
const CERRO=Object.freeze({ancho:260,pantallas:13,mezcla:6});
// En Grandes, Vida libre es tres veces más larga (ver terrenoGrandes, más abajo).
const ESTIRA_GRANDES=3,estiraCerro=()=>datos.peques?1:ESTIRA_GRANDES;
// Geometría en unidades del terreno. Las bahías ocupan x de 146 a 153 y de 170 a 177, y de 8 a 15. La torre queda al
// otro lado de la vía, sin camino. Las cuatro figuras del agua son espejos del humedal que no mojan; solo la charca
// del este moja a la danta. El barro queda limpio para las huellas de Detectives del barro.
const planoCerro={
 camino:[88.4,92],asfalto:[2,8],limiteNorte:10.5,
 bahias:[[146,153,8,15],[170,177,8,15]],torre:[163.2,.95,84],
 lagunas:[[111.5,29,102,false],[123.7,51,54,true]],
 agua:[[107,28,5.4,4.8],[112,32,5.6,4.8],[117.4,29,3.4,4.2],[123.7,51,3.5,4.1]],
 charca:[131.6,76,5.18],barro:[113.2,66,91],
 senales:[[145,19,'restringido'],[175,19,'restringido'],[196,19,'danta'],[217,15,'danta']],
 // El sendero del poblado pasa al sur de la huerta y al norte de las cercas, entre la soda y las casas.
 sendaPoblado:[[222,30],[228,46],[238,49.5],[247,47.5],[253,40],[255,28]]
};
// La calzada se curva hacia el norte fuera del parque: su borde sur nunca baja de la ordenada 8.
function transversalCerro(u){
 if(u<=100)return 0;
 const r=Math.min(1,(u-100)/16);
 return -r*r*(3-2*r)*(1.3+1.15*Math.sin((u-102)*.135))
}
// Mezcla del suelo entre dos ambientes vecinos: seis unidades antes y seis después del límite, con u²(3−2u).
function pesoAmbiente(u,desde){
 if(!(desde>0))return 1;
 const q=Math.min(1,Math.max(0,(u-desde+CERRO.mezcla)/(2*CERRO.mezcla)));
 return q*q*(3-2*q)
}
// Objetos del este. Identidad, dibujo provisional, abscisa, ordenada, altura, lámina y, al final, el arte que lo
// reemplaza ([clave, alto en S]) o la zona del suelo que ocupa (charca o barro, que ya están en el fondo).
// Las identidades no repiten las del parque. Ningún objeto queda en la calzada, en el lastre ni en las bahías.
const lugaresCerro=[
 // La turbera: sin visitas, senderos, pasarelas ni construcciones.
 ['cojin','musgo',109.6,22,64,'musgo',['cojinTurbera',46]],['puya','puya',130.8,20,91,'puya',['puyaTurbera',120]],
 ['poza','agua',131.6,76,105,'agua',{zona:'charca'}],['barro','barro',113.2,66,62,null,{zona:'barro'}],
 ['juncal','bambu',105.6,79,79,null,['chusqueaTurbera',80]],['orilla','arbusto',132,48,63,null,['arbustoTurbera',58]],
 ['helechal','fern1',116.8,50,55,null,['helechoTurbera',46]],
 // El páramo: la danta recorre la vegetación. La torre no es un objeto: queda lejos y no se toca.
 ['puyaParamo','puya',155.2,43,83,'puya',['puyaParamo',96]],['chusqueaParamo','bambu',172.4,44,87,'bambu',['chusqueaParamo',87]],
 ['pasado','hojas',148.4,69,60,null,['hojasParamo',70]],['matorral2','arbusto',170.4,84,71,null,['arbustoParamo',60]],
 // La carretera: el refugio queda al sur del asfalto y abre ¡Ahora conducís vos!
 ['refugioVia','oak2',212,43,140,null,['robleVeterano',176]],['canas','bambu',192,36,94,'bambu',['chusqueaTurbera',85]],
 ['fruta','bayas',184,44,65,'frutos',['frutosCarretera',62]],['rosetaVia','roseta',186.4,35,70,null,['puyaParamo',76]],
 // El poblado: la vivienda, la soda y los cultivos son parte del terreno. Las personas se quedan en su lugar.
 ['soda','casaPoblado',226.8,32,112,null,['sodaPoblado',112]],['casaCerro','casaPoblado',251.2,30,116,null,['casaPoblado',116]],
 ['vecina','tour_wave',239,45,70,null,['vecinaPoblado',77]],['turista','tour_cam',226.8,46,70,null,['visitanteCamara',70]],
 ['jardin','dalia',247.2,54,88,'dalia',['daliaPoblado',91]],['cerco','bayas',229.2,72,64,'frutos',['frutosCarretera',62]],
 ['robleSalida','oak1',253,82,150,null,['robleAdulto',154]]
];
// Visitas del este: solo en las dos bahías del páramo y en la orilla del lado del bosque de la carretera, nunca
// sobre la calzada. Sus pies no salen del trazado (ver sector.js).
const trazadosCerro={
 bahias:[[[147.4,12.8],[151.6,13.6]],[[171.4,12.8],[175.6,13.6]]],
 orilla:[[[188,12.3],[205,12.3]]]
};
const visitantesCerro=[
 {tipo:'respeta',trazado:'bahias',n:0,inicio:.2,figura:'visitanteSaluda'},{tipo:'respeta',trazado:'bahias',n:0,inicio:.85},
 {tipo:'respeta',trazado:'bahias',n:1,inicio:.6},{tipo:'respeta',trazado:'orilla',n:0,inicio:.4}
];
// Árboles, señales, huertas y cercas del este: se ordenan con la danta para que pase por delante y por detrás.
// [clave, abscisa, ordenada, alto en S, espejo]
const altosCerro=[
 ['robleAdulto',102,23,128,0],['robleAdulto',185,32,151,1],['robleAdulto',192,50,170,0],['robleAdulto',215,82,210,1],
 ['robleAdulto',219,28,156,0],['robleAdulto',258,39,224,0],['robleAdulto',256,89,217,1],
 ['puyaTurbera',105,55,76,0],['puyaParamo',167,29,70,0],['rocaParamo',155.9,25,50,0],['rocaParamo',177,63,72,1],
 ['orillaCarretera',202,35,61,0],['orillaCarretera',206.5,39,58,1],
 ['casaPoblado',238,24,96,0],['huertaPoblado',240,42,69,0],['huertaPoblado',244.9,39,49,1],
 ['cercaPoblado',231,55,49,0],['cercaPoblado',235,55,49,0],['cercaPoblado',250,54,51,0],['cercaPoblado',254.4,54,51,0],
 ['daliaPoblado',235.7,31,64,0]
];
// Respaldo provisional de cada pieza del este, mientras no está registrada o si su carga falla: una pieza del atlas
// o una forma simple dibujada en el mismo lienzo (sin lienzos auxiliares, para que las teselas no dependan de ellos).
const atlasCerro={helechoTurbera:'fern2',arbustoTurbera:'shrub1',pajonalParamo:'grass2',hojasParamo:'fern1',rocaParamo:'rock1',
 arbustoParamo:'shrub1',orillaCarretera:'fern1',frutosCarretera:'shrub2',robleAdulto:'oak2',robleVeterano:'oak1',
 vecinaPoblado:'tour_wave',visitanteCamara:'tour_cam',grass1:'grass1',grass2:'grass2',fern1:'fern1',fern2:'fern2',shrub2:'shrub2'};
/* Arte por tramo. Cada clave se pide solo mientras su intervalo de abscisas (con el margen de su ancho) está a la vista
   o en la pantalla siguiente en el sentido de la marcha; al dar media vuelta se conserva lo que sigue a la vista. Las
   claves del parque que no figuran aquí se usan entre 0 y 100. Los cuatro fondos del cielo y la vía cubren todo el
   mundo. Nunca se piden juntos los siete fondos, todas las libretas ni todo el arte de los capítulos. */
const tramosCerro={
 todo:[[-20,280]],
 parque:[[-20,112]],
 turbera:[[88,152]],paramo:[[128,192]],carretera:[[168,232]],poblado:[[208,280]]
};
const alcanceCerro={
 cieloParque:'todo',lejaniaParque:'todo',cerrosParque:'todo',interamericanaTramo:'todo',
 // Lo que se dibuja en un punto o sobre un trazado, con medio ancho de pieza de margen.
 robleAdulto:[[-20,42],[92,112],[172,280]],robleVeterano:[[-20,42],[200,224]],robleJoven:[[24,42]],aguacatillo:[[10,28]],
 cabin:[[72,86]],estacionamientoParque:[[72,92]],lastreProvidencia:[[78,94]],
 vehiculoFrente1:[[72,94]],vehiculoEspalda1:[[72,94]],vehiculoFrente2:[[72,94]],vehiculoEspalda2:[[72,94]],
 vehiculoFrente3:[[72,94]],vehiculoEspalda3:[[72,94]],
 orillasSenderos:[[12,74]],orillasBosque:[[12,74]],visitanteComida:[[12,74]],comidaVisitante:[[12,74]],
 visitanteCamara:[[12,74],[136,216],[214,240]],visitanteSaluda:[[68,90],[136,164]],iconoFoto:[[12,90],[136,216]],
 pastoParque:[[-20,112],[208,280]],senderoTierra:[[-20,92],[208,280]],
 sueloTurbera:'turbera',arboledaTurbera:'turbera',lagunaTurbera:'turbera',charcaTurbera:'turbera',barroTurbera:'turbera',
 cojinTurbera:'turbera',helechoTurbera:'turbera',arbustoTurbera:'turbera',puyaTurbera:'turbera',
 chusqueaTurbera:[[88,152],[180,204]],
 sueloParamo:'paramo',matorralParamo:'paramo',torreTelecomunicaciones:'paramo',accesoRestringido:'paramo',
 pajonalParamo:'paramo',hojasParamo:'paramo',rocaParamo:'paramo',arbustoParamo:'paramo',chusqueaParamo:'paramo',
 puyaParamo:[[128,200]],
 sueloCarretera:'carretera',arboledaCarretera:'carretera',avisoDanta:'carretera',orillaCarretera:'carretera',
 frutosCarretera:[[168,240]],
 arboledaPoblado:'poblado',sodaPoblado:'poblado',casaPoblado:'poblado',huertaPoblado:'poblado',cercaPoblado:'poblado',
 vecinaPoblado:'poblado',mascotasPoblado:'poblado',daliaPoblado:'poblado'
};
// Piezas de cada ambiente del este. Son las mismas claves registradas para su capítulo (500 KB como máximo cada uno).
const piezasCerro={
 turbera:['sueloTurbera','arboledaTurbera','lagunaTurbera','charcaTurbera','barroTurbera','cojinTurbera','puyaTurbera',
  'helechoTurbera','chusqueaTurbera','arbustoTurbera'],
 paramo:['sueloParamo','matorralParamo','torreTelecomunicaciones','accesoRestringido','pajonalParamo','hojasParamo','rocaParamo',
  'puyaParamo','arbustoParamo','chusqueaParamo'],
 carretera:['sueloCarretera','arboledaCarretera','avisoDanta','orillaCarretera','frutosCarretera','chusqueaTurbera','puyaParamo','robleAdulto'],
 poblado:['arboledaPoblado','sodaPoblado','casaPoblado','huertaPoblado','cercaPoblado','vecinaPoblado','mascotasPoblado','daliaPoblado',
  'frutosCarretera','visitanteCamara','robleAdulto','senderoTierra','pastoParque']
};
const intervalosDe=k=>{const a=alcanceCerro[k];return typeof a==='string'?tramosCerro[a]:a||tramosCerro.parque};
// Claves registradas que necesita el tramo de abscisas [u0, u1].
function clavesCerro(u0,u1){
 const set=new Set(),posibles=new Set([...recursos.clavesDe('parque'),...Object.values(piezasCerro).flat()]);
 for(const k of posibles){
  if(!recursos.entrada(k))continue;
  if(intervalosDe(k).some(([a,b])=>b>=u0&&a<=u1))set.add(k)
 }
 return set
}
/* Paseo guardado. La versión 2 guarda la posición del mundo de 13 pantallas (0 a 260), el sentido y el reloj de Vida
   libre. Un paseo sin versión es del parque de cinco pantallas: se conservan su x, su y y su sentido dentro de los
   límites de entonces, de modo que un guardado en el puesto (x 79) sigue en el puesto. Lo que no es un número finito
   se descarta. La partida de Aventura se guarda aparte y no se toca. */
const PASEO_VERSION=2,CICLO_LIBRE=84;
function restaurarPaseo(q){
 if(!q||typeof q!=='object'||!Number.isFinite(q.x)||!Number.isFinite(q.y))return null;
 const nuevo=q.v===PASEO_VERSION,lim=(v,a,b)=>Math.min(b,Math.max(a,v));
 const dia=nuevo&&(q.dia===1||q.dia===2)?q.dia:0;
 return {v:PASEO_VERSION,...(dia?{dia}:{}),...(nuevo?tramoGuardado(recuperarViaje(q.tramo)):{}),x:lim(q.x,2,nuevo?CERRO.ancho-2:98),y:lim(q.y,planoCerro.limiteNorte,98),dir:q.dir===-1?-1:1,
  reloj:nuevo&&Number.isFinite(q.reloj)?((q.reloj%CICLO_LIBRE)+CICLO_LIBRE)%CICLO_LIBRE:0}
}
// Paseo guiado: desde el puesto hacia el este hasta el poblado, de vuelta hacia el oeste por el parque hasta el robledal
// y regreso al puesto. Si la danta no está en el puesto, primero va hasta él.
function etapasPaseo(x,previa,horizontal=ancho){
 const a=id=>ambientesCerro.find(h=>h.id===id);
 // Durante el paseo la cámara sigue a la danta. Desde cada lado se ve la torre junto a la bahía
 // opuesta, con la danta en la vegetación. El mapa conserva sus destinos de siempre.
 const paramo=a('paramo');
 // Con la medida fija del mundo, cada parada queda a 3,5 unidades de la torre y la cámara baja a la danta lo justo
 // para que la torre (mira) quepa entera bajo la cabecera también en horizontal.
 const t=planoCerro.torre[0],d=3.5/estiraCerro();
 const ida=[a('turbera'),{...paramo,x:t-d,y:16,mira:planoCerro.torre},a('carretera'),a('poblado')];
 // En el robledal hay un claro distinto en cada encuadre por el tamaño de las copas en pantalla.
 // En Grandes la parada guarda la misma distancia en S al quetzal, para que siga en el encuadre.
 const qx=lugaresParque.find(o=>o[1]==='quetzal')[2];
 const roble={...a('robledal'),x:qx+((horizontal?23.8:21.3)-qx)/estiraCerro(),y:horizontal?25:20};
 const vuelta=[a('carretera'),{...paramo,x:t+d,y:16,mira:planoCerro.torre},a('turbera'),a('puesto'),a('senderos'),roble,a('puesto')];
 const lejos=previa??(Math.abs(x-a('puesto').x)>4);
 return [...(lejos?[a('puesto')]:[]),...ida,...vuelta]
}
// Solo se guardan referencias. El mapa y las paradas se reconstruyen con los datos del juego.
function tramoGuardado(v){
 if(!v)return {};
 const id=v.etapas[v.i].id;
 return {tramo:v.guiado?{id,i:v.i,horizontal:v.horizontal,previa:v.etapas[0].id==='puesto',espera:Math.max(0,v.parada)}:{id}}
}
function recuperarViaje(t){
 if(!t||typeof t.id!=='string')return null;
 const a=ambientesCerro.find(h=>h.id===t.id);
 if(!a)return null;
 if(t.i===undefined)return {etapas:[a],i:0,guiado:false,parada:0};
 if(!Number.isInteger(t.i)||typeof t.previa!=='boolean'||typeof t.horizontal!=='boolean'||!Number.isFinite(t.espera)||t.espera<0||t.espera>2)return null;
 const etapas=etapasPaseo(null,t.previa,t.horizontal);
 if(etapas[t.i]?.id!==t.id)return null;
 return {etapas,i:t.i,guiado:true,horizontal:t.horizontal,parada:t.espera}
}
/* Integración con el motor: la ruta de Vida libre (id parque) se vuelve el mundo completo. Comparte la escena parque
   (sus capas, su paleta y su arte, hasta 800 KB) y agrega el este. Aventura, el capítulo 2 y su encuadre no cambian. */
(()=>{
 const ruta=rutas.find(r=>r.id==='parque'),p=escenas.parque;
 ruta.nombre='El Cerro';
 ruta.objetos=[...lugaresParque,...lugaresCerro];
 ruta.limites=[2,CERRO.ancho-2];ruta.toque=[3,CERRO.ancho-3];
 ruta.terreno={...p,cerro:true,mundo:{ancho:CERRO.pantallas,alto:3,escala:CERRO.ancho,sx:30,sy:14},
  ambientes:ambientesCerro.map((a,i,l)=>({...a,hasta:i===l.length-1?Infinity:a.hasta})),
  trazados:{...p.trazados,...trazadosCerro},visitantes:[...p.visitantes,...visitantesCerro],curva:transversalCerro};
 /* Grandes 8+: el mismo Cerro, tres veces más largo. Cada unidad de abscisa mide 90 S en vez de 30 (39 pantallas de
    ancho) y todas las posiciones siguen de 0 a 260: los ambientes, las paradas del paseo, el mapa y el paseo guardado
    valen en los dos niveles. Lo que debe conservar su tamaño en S se angosta alrededor de su centro (el lastre, el claro
    del puesto, el estacionamiento y las bahías del páramo con sus visitas) y el bosque crece en proporción, para que
    cada pantalla tenga la misma densidad que en Peques. */
 const e=ESTIRA_GRANDES,t=ruta.terreno,angosto=([a,b])=>{const c=(a+b)/2,m=(b-a)/2/e;return [c-m,c+m]};
 const bahia=l=>{const c=planoCerro.bahias.map(b=>(b[0]+b[1])/2).reduce((a,b)=>Math.abs(b-l[0][0])<Math.abs(a-l[0][0])?b:a);return l.map(([u,v])=>[c+(u-c)/e,v])};
 // Al estirar, las curvas de los senderos se abren tres veces: en Grandes cada tramo suma una vuelta más, hacia
 // arriba y hacia abajo por turnos, menos el último, que llega al cruce del oeste como antes. Los extremos y el cruce
 // quedan donde estaban, y el ramal del sur nace otra vez del sendero bajo. Las orillas se reparten por el largo
 // del sendero original (original).
 const serpentear=([alta,baja,sur])=>{
  const vuelta=l=>{const c=l.control,r=[c[0]];for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];r.push(...i<c.length-1?[[(a[0]+b[0])/2,(a[1]+b[1])/2+(i%2?7:-7)]]:[],b)}return Object.assign(curvar(r),{original:l})};
  const b=vuelta(baja);return [vuelta(alta),b,Object.assign(ramal(b,sur.control.slice(1)),{original:sur})]
 };
 ruta.terrenoGrandes={...t,estira:e,mundo:{...t.mundo,ancho:CERRO.pantallas*e,sx:t.mundo.sx*e},
  providencia:angosto(t.providencia),
  claro:{...t.claro,cesped:[t.claro.cesped[0],t.claro.cesped[1],t.claro.cesped[2]/e,t.claro.cesped[3]],
   parqueo:[...angosto(t.claro.parqueo.slice(0,2)),...t.claro.parqueo.slice(2)]},
  trazados:{...t.trazados,senderos:serpentear(t.trazados.senderos),bahias:t.trazados.bahias.map(bahia)},
  bosque:t.bosque.map(b=>({...b,grandes:b.grandes*e,chicos:b.chicos*e}))}
})();
const enCerro=()=>!!terreno().cerro;

// Dibujo del este en la capa estática del suelo (z 87). Las piezas del atlas o del registro se apoyan en su base.
function piezaCerro(g,k,x,y,h,flip=false){
 if(recursos.imagen(k)){arte(g,k,x,y,h,flip);return}
 if(atlasCerro[k]){arte(g,atlasCerro[k],x,y,h,flip);return}
 const w=Math.max(1,h*.06);
 if(k==='cojinTurbera'){
  oval(g,x,y-h*.28,h*.62,h*.3,'#6f9a45','#3c5e36',w*.6);oval(g,x-h*.24,y-h*.38,h*.3,h*.2,'#8db456');oval(g,x+h*.2,y-h*.4,h*.24,h*.17,'#9fc35e')
 }else if(k==='puyaTurbera'||k==='puyaParamo'){
  for(let i=-4;i<=4;i++)linea(g,x,y,x+i*h*.11,y-h*(.42-Math.abs(i)*.04),i%2?'#4f7f52':'#6b9a5a',w);
  if(k==='puyaTurbera'){linea(g,x,y-h*.3,x,y-h*.98,'#7d6c44',w*.9);for(let j=0;j<4;j++)oval(g,x,y-h*(.62+j*.09),h*.05,h*.035,'#5c74b8')}
 }else if(k==='chusqueaTurbera'||k==='chusqueaParamo'){
  for(let i=-2;i<=2;i++){const a=x+i*h*.08,b=x+i*h*.2;linea(g,a,y,b,y-h*.9,'#6c8a3d',w*.8);oval(g,b,y-h*.88,h*.12,h*.04,'#86a84b','',1,i*.4)}
 }else if(k==='casaPoblado'||k==='sodaPoblado'){
  const a=h*.62;g.fillStyle=k==='sodaPoblado'?'#e8c78f':'#f1e2c4';g.fillRect(x-a,y-h*.62,2*a,h*.62);
  g.beginPath();g.moveTo(x-a*1.12,y-h*.6);g.lineTo(x,y-h);g.lineTo(x+a*1.12,y-h*.6);g.closePath();g.fillStyle='#b4553f';g.fill();
  g.fillStyle='#6b4a36';g.fillRect(x-h*.1,y-h*.34,h*.2,h*.34)
 }else if(k==='huertaPoblado'){
  for(let i=-2;i<=2;i++)oval(g,x+i*h*.3,y-h*.18,h*.14,h*.16,i%2?'#74a24d':'#92b85a','#4d6b38',w*.5)
 }else if(k==='cercaPoblado'){
  for(const u of [-.45,0,.45])linea(g,x+u*h*1.3,y,x+u*h*1.3,y-h*.62,'#845a41',w*1.4);
  for(const v of [.22,.45])linea(g,x-h*.6,y-h*v,x+h*.6,y-h*v,'#ae764b',w*1.2)
 }else if(k==='daliaPoblado'){
  linea(g,x,y,x,y-h*.85,'#5a8a48',w);for(let j=0;j<3;j++)oval(g,x+(j-1)*h*.1,y-h*(.86+(j%2)*.05),h*.07,h*.07,'#c58ad6','#7a4f8c',w*.4)
 }else if(k==='torreTelecomunicaciones'){
  const a=h*.12;linea(g,x-a,y,x,y-h,'#7f8590',w);linea(g,x+a,y,x,y-h,'#7f8590',w);
  for(let j=1;j<5;j++){const q=j/5;linea(g,x-a*(1-q),y-h*q,x+a*(1-q),y-h*q,'#9aa0aa',w*.7)}
  oval(g,x,y-h,h*.03,h*.03,'#e2584d')
 }
}
function senalCerro(g,x,y,h,tipo){
 const k=tipo==='danta'?'avisoDanta':'accesoRestringido';
 sombra(g,x,y,h*.24,.6);
 if(recursos.imagen(k)){arte(g,k,x,y,h);return}
 linea(g,x,y,x,y-h*.72,'#644d38',Math.max(2,h*.055));
 if(tipo==='danta'){
  g.save();g.translate(x,y-.78*h);g.rotate(Math.PI/4);
  g.fillStyle='#ffcf46';g.strokeStyle='#383733';g.lineWidth=Math.max(1,h*.028);
  g.fillRect(-h*.2,-h*.2,h*.4,h*.4);g.strokeRect(-h*.2,-h*.2,h*.4,h*.4);
  g.restore();arte(g,'danta',x,y-h*.66,h*.22)
 }else{
  oval(g,x,y-h*.78,h*.17,h*.17,'#fff4dc','#b6452b',Math.max(1,h*.05));
  linea(g,x-h*.11,y-h*.89,x+h*.11,y-h*.67,'#b6452b',Math.max(1,h*.05))
 }
}
// Zonas del agua y del barro en píxeles. La charca usa una sola escala, la de su radio horizontal, para no estirar el
// dibujo: el agua visible es la elipse que moja a la danta.
function zonaCharcaCerro(){
 const [u,v,rx]=planoCerro.charca,e=recursos.imagen('charcaTurbera')&&recursos.entrada('charcaTurbera');
 const k=rx*uX()/estira()/135,w=404*k,h=178*k,cx=X(u),cy=Y(v);
 const agua=Array.isArray(e?.agua)?e.agua:[223,94,135,53];
 return {cx,cy,w,h,izq:cx-agua[0]*k,arr:cy-agua[1]*k,a:agua[2]*k,b:agua[3]*k}
}
function zonaBarroCerro(){
 const [u,v,alto]=planoCerro.barro,h=S*alto,w=h*480/190;
 return {cx:X(u),cy:Y(v),w,h}
}
// Las distancias en abscisas se dividen por estira(): el agua, el barro y los objetos miden lo mismo en S en los dos niveles.
function libreCerro(u,v){
 if(u<100||v<13)return false;
 const e=estira();
 if(u<=140){
  if(planoCerro.agua.some(([a,b,w,h])=>((u-a)*e/(w+1.8))**2+((v-b)/(h+3.8))**2<1))return false;
  const [cx,cy,rx]=planoCerro.charca;if(((u-cx)*e/(rx+2.2))**2+((v-cy)/(rx*1.25))**2<1)return false;
  if(Math.abs(u-planoCerro.barro[0])*e<7&&Math.abs(v-planoCerro.barro[1])<9)return false
 }
 if(u>=140&&u<180&&v<19)return false;
 if(u>=180&&u<220&&v<16)return false;
 if(u>=220&&v<76&&u<257)return false;
 return !lugaresCerro.some(o=>Math.abs(o[2]-u)*e<3.2&&Math.abs(o[3]-v)<5)
}
// Las matas móviles conservan las coordenadas del plan original y la sombra
// en el suelo. Se elige una de las grandes por sector, priorizando las de
// delante. Las demás se pintan en las teselas como siempre.
const matasMoviles=new Set();
function seleccionarMatas(lista){
 const sectores=new Set(),e=estira();
 for(let i=lista.length-1;i>=0;i--){
  const p=lista[i],[k,x,y,h]=p;
  if(k==='pajonalParamo'?h<36:k!=='helechoTurbera'||h<31)continue;
  const id=Math.floor(x*e/4.5)*100+Math.floor(y/13);
  if(sectores.has(id))continue;
  let tapa=false;
  for(let j=i+1;j<lista.length&&lista[j][2]-y<3.2;j++)if(Math.abs(lista[j][1]-x)*e<1.9){tapa=true;break}
  if(!tapa){matasMoviles.add(p);sectores.add(id)}
 }
}
function pintarMatas(v){
 if(X(98)>W||X(182)<0)return;
 for(const p of matasMoviles){
  const u=p[1],x=X(u);
  if(x< -70*S||x>W+70*S)continue;
  const y=Y(p[2]),h=S*p[3]*(.865+Math.min(p[2],100)*.0023);
  if(y< -h*.25||y>H+1.3*h)continue;
  const k=p[0],f=p[4],pasto=k==='pajonalParamo';
  const giro=(pasto?.157:.089)*brisaCerro.soplo(v,u,p[2]*.004);
  // El espejo cambia la orientación de la planta, no la del viento.
  if(recursos.imagen(k))arte(ctx,k,x,y,h,f,f?-giro:giro);
  else piezaCerro(ctx,k,x,y,h,f)
 }
}

let plantasEste=null,plantasEstira=0;
// Vegetación baja del este, con semilla fija: la misma en cada abscisa al ir, al volver y al girar la pantalla. En Grandes
// el este es tres veces más largo y lleva tres veces más plantas: la misma densidad por pantalla.
function plantasCerro(){
 const e=estira();
 if(plantasEste&&plantasEstira===e)return plantasEste;
 matasMoviles.clear();plantasEstira=e;
 const rng=semillaAzar(63181),lista=[];
 for(let i=0;i<620*e;i++){
  const u=100+rng()*160,v=13+rng()*99,h=15+rng()*35,f=rng()>.5,c=rng();
  if(!libreCerro(u,v))continue;
  const k=u<140?['cojinTurbera','cojinTurbera','helechoTurbera','arbustoTurbera']:u<180?['pajonalParamo','hojasParamo','rocaParamo','pajonalParamo']:u<220?['orillaCarretera','grass1','fern1','fern2']:['shrub2','fern2','grass1'];
  lista.push([k[Math.floor(c*k.length)],u,v,h,f])
 }
 for(let i=0;i<165*e;i++){
  const u=140+rng()*40,v=15+rng()*86,h=22+rng()*29,f=rng()>.5,c=rng();
  if(libreCerro(u,v))lista.push([c<.78?'pajonalParamo':'puyaParamo',u,v,h,f])
 }
 lista.sort((a,b)=>a[2]-b[2]);
 seleccionarMatas(lista);
 return plantasEste=lista
}
function cintaCerro(g,linea,ancho,color){
 g.lineWidth=ancho;g.strokeStyle=color;g.beginPath();
 linea.forEach(([u,v],i)=>i?g.lineTo(X(u),Y(v)):g.moveTo(X(u),Y(v)));g.stroke()
}
function ambientesEste(g){
 if(!enCerro()||!(S>0))return;
 const p=planoCerro;
 // La turbera: espejos del humedal, el barro limpio y la charca de baño.
 for(const [u,v,h,f] of p.lagunas){
  const alto=S*h,x=X(u),y=Y(v);
  if(fueraDeZona(x,y+alto*.5,alto*3.6))continue;
  if(recursos.imagen('lagunaTurbera')){
   const w=alto*716/208;g.save();g.translate(x,y);if(f)g.scale(-1,1);g.drawImage(recursos.imagen('lagunaTurbera'),-w*.5,-alto*.56,w,alto);g.restore()
  }else{oval(g,x,y,alto*1.55,alto*.42,'#5f8c61');oval(g,x,y,alto*1.45,alto*.34,terreno().colores?.agua||'#26494f')}
 }
 const b=zonaBarroCerro();
 if(!fueraDeZona(b.cx,b.cy+b.h*.5,b.w)){
  if(recursos.imagen('barroTurbera'))g.drawImage(recursos.imagen('barroTurbera'),b.cx-b.w*.5,b.cy-b.h*.5,b.w,b.h);
  else oval(g,b.cx,b.cy,b.w*.44,b.h*.4,'#936249')
 }
 const c=zonaCharcaCerro();
 if(!fueraDeZona(c.cx,c.cy+c.h*.5,c.w)){
  if(recursos.imagen('charcaTurbera'))g.drawImage(recursos.imagen('charcaTurbera'),c.izq,c.arr,c.w,c.h);
  else charca(g,c.cx,c.cy,c.a,c.b)
 }
 // El páramo: dos bahías junto a la vía. La torre queda al otro lado, como referencia lejana.
 for(const [a,bb,m,n] of p.bahias){
  // La bahía nace en la orilla sur de la calzada, que se curva hacia el norte: su borde de arriba queda bajo el asfalto.
  // En Grandes la bahía conserva su largo en S, centrada en el mismo punto.
  const c=(a+bb)/2,r=(bb-a)/2/estira(),x=X(c-r),y=Y(Math.min(m,planoCerro.asfalto[1]+transversalCerro(c))-1.2),w=X(c+r)-x,h=Y(n)-y;
  if(fueraDeZona(x+w/2,y+h,w))continue;
  g.save();g.beginPath();g.roundRect?g.roundRect(x,y,w,h,[2*S,2*S,14*S,14*S]):g.rect(x,y,w,h);
  g.fillStyle='#baa986';g.fill();g.strokeStyle='#716e55';g.lineWidth=2.2*S;g.stroke();g.restore()
 }
 const [tu,tv,th]=p.torre,tx=X(tu),ty=Y(tv+transversalCerro(tu));
 if(!fueraDeZona(tx,ty,S*th))piezaCerro(g,'torreTelecomunicaciones',tx,ty,S*th);
 // El poblado: el sendero de tierra entre la soda, la huerta y las casas.
 if(!fueraDeZona(X(238),Y(36),X(256)-X(220))){
  g.save();g.lineCap=g.lineJoin='round';
  const tierra=patron(g,'senderoTierra');
  cintaCerro(g,p.sendaPoblado,19*S,'#a37b4f');cintaCerro(g,p.sendaPoblado,15*S,tierra||'#ecdcb2');g.restore()
 }
 // Vegetación baja con su sombra, ordenada de norte a sur.
 for(const p of plantasCerro()){
  const [k,u,v,h,f]=p;
  // Las matas del atlas, más grandes de por sí, se achican para no tapar el suelo.
  const alto=S*h*(.865+Math.min(v,100)*.0023)*(/^(grass|fern|shrub)/.test(k)?.6:1),x=X(u),y=Y(v);
  if(fueraDeZona(x,y,alto*1.2))continue;
  if(k!=='grass1'&&k!=='rocaParamo')sombra(g,x,y,alto*.3,.6,terreno().colores?.sombra);
  if(!matasMoviles.has(p))piezaCerro(g,k,x,y,alto,f)
 }
}
// En Grandes el este es tres veces más largo: cada roble, puya o roca suma dos vecinos de la misma clave, a 2,5 unidades
// a cada lado, si caen en suelo libre del mismo ambiente. Así cada pantalla conserva sus árboles, como en Peques.
let altosEstira=0,altosLista=altosCerro;
function altosDelCerro(){
 const e=estira();
 if(e===altosEstira)return altosLista;
 altosEstira=e;altosLista=altosCerro;
 if(e>1){
  const ambiente=u=>ambientesCerro.findIndex(a=>u>=a.desde&&u<a.hasta),extra=[];
  for(const [k,u,v,h,f] of altosCerro){
   if(!/^(roble|puya|roca)/.test(k))continue;
   for(const d of [-2.5,2.5]){
    const x=u+d;
    if(ambiente(x)===ambiente(u)&&libreCerro(x,v)&&!altosCerro.some(o=>Math.abs(o[1]-x)*e<60/30*1.5&&Math.abs(o[2]-v)<6))extra.push([k,x,v,h*(d<0?.92:.96),!f])
   }
  }
  altosLista=[...altosCerro,...extra]
 }
 return altosLista
}
// Piezas altas del este que se ordenan con la danta y las visitas, como los árboles del bosque.
// Permanecen fuera de los recorridos de las visitas. No son objetivos ni obstáculos.
// Lentes acompaña a la cabaña, también en los capítulos de Aventura.
const guardasDelCerro=[
 ['gp_1_visera',44.8,63],['gp_3_rizada',73.8,42.6],['gp_4_gorro',244.1,56.3]
];
function dibujablesCerro(){
 if(!enCerro())return [];
 const lista=[],px=X(estado.x),py=Y(estado.y);
 const poner=(k,u,v,hS,f,senal)=>{
  const x=X(u),y=Y(v),r=recursos.proporcion(k)??.9;
  let h=S*hS*(.865+Math.min(v,100)*.0023);
  // Como en el bosque del parque, ninguna copa tapa la Interamericana.
  if(/^roble/.test(k))h=Math.min(h,(y-Y(planoCerro.asfalto[1]+transversalCerro(u)+1))/.95);
  if(!(h>0))return;
  const w=h*r;
  if(x<-w-60*S||x>W+w+60*S||y<-20*S||y-h>H)return;
  lista.push({y,x,w,h,pintar:()=>{
   const tapa=y>py+4&&Math.abs(px-x)<w*.45&&py>y-h-20*S;
   ctx.save();if(tapa)ctx.globalAlpha=.53;
   if(senal)senalCerro(ctx,x,y,h,senal);
   else{if(!/^(cerca|huerta)/.test(k))sombra(ctx,x,y,Math.min(h*.43,w*.5),.9,terreno().colores?.sombra);piezaCerro(ctx,k,x,y,h,!!f)}
   ctx.restore()
  }})
 };
 for(const [k,u,v,h,f] of altosDelCerro())poner(k,u,v,h,f);
 for(const [u,v,tipo] of planoCerro.senales)poner(tipo==='danta'?'avisoDanta':'accesoRestringido',u,v,tipo==='danta'?62:50,0,tipo);
 for(const [clave,u,v] of guardasDelCerro){
  const x=X(u),y=Y(v),w=80*S,h=100*S;
  if(x<-w/2||x>W+w/2||y<-8*S||y-h>H)continue;
  lista.push({x,y,w,h,pintar:()=>{
   ctx.save();
   if(y>py+4&&Math.abs(px-x)<w/2&&py>y-h-18*S)ctx.globalAlpha=.53;
   guiasCerro.campo(ctx,clave,x,y,tiempo);ctx.restore()
  }})
 }
 return lista
}
// Arboleda del horizonte por ambiente (profundidad 0,6). Cada ambiente usa su banda; si la suya todavía no llegó, sigue
// la del ambiente anterior. Entre dos bandas distintas hay un fundido de doce unidades, centrado en el límite.
const bandasCerro={turbera:'arboledaTurbera',paramo:'matorralParamo',carretera:'arboledaCarretera',poblado:'arboledaPoblado'};
function arboledaCerro(g,c,e,t,base){
 base();
 if(g===lienzoNulo||!enCerro())return;
 const f=grupoDe(c),ws=W-camMax()*f,gx=u=>ws/2+f*clamp(rect.x+uX()*u-ws/2,0,camMax());
 const tramos=[];
 for(const a of ambientesCerro.slice(3)){
  const k=bandasCerro[a.id];
  if(recursos.imagen(k)&&tramos.at(-1)?.k!==k)tramos.push({k,desde:a.desde,ref:escenas[a.id]?.capas?.find(x=>x.id==='arboleda')})
 }
 if(!tramos.length)return;
 // Fundido de salida de la banda del parque, con una curva suave en el lienzo del grupo.
 const a0=gx(tramos[0].desde-CERRO.mezcla),a1=gx(tramos[0].desde+CERRO.mezcla);
 g.save();g.globalCompositeOperation='destination-out';
 const v=g.createLinearGradient(a0,0,Math.max(a0+1,a1),0);
 for(let i=0;i<=6;i++){const q=i/6;v.addColorStop(q,'rgba(0,0,0,'+(q*q*(3-2*q)).toFixed(3)+')')}
 g.fillStyle=v;g.fillRect(a0,0,W-a0,H);g.restore();
 tramos.forEach((b,i)=>{
  // Fundidos de entrada y de salida en franjas de una unidad; entre ellos, una sola pasada.
  const fin=tramos[i+1]?.desde??Infinity,m=CERRO.mezcla,partes=[];
  for(let u=b.desde-m;u<b.desde+m;u++)partes.push([u,u+1,pesoAmbiente(u+.5,b.desde)]);
  partes.push([b.desde+m,Math.min(fin-m,CERRO.ancho+40),1]);
  if(fin<Infinity)for(let u=fin-m;u<fin+m;u++)partes.push([u,u+1,1-pesoAmbiente(u+.5,fin)]);
  for(const [u0,u1,alfa] of partes){
   if(alfa<=.002||u1<=u0)continue;
   const x0=gx(u0),x1=gx(u1);
   if(zonaTesela&&(x1<zonaTesela[0]||x0>zonaTesela[2]))continue;
   g.save();g.beginPath();g.rect(x0,0,x1-x0+.5,H);g.clip();g.globalAlpha*=alfa;
   bandaCerro(g,b.k,b.ref,e,x0,x1+.5);g.restore()
  }
 })
}
function bandaCerro(g,k,ref,e,x0,x1){
 const r=recursos.entrada(k),img=recursos.imagen(k),[sx,sy,sw,sh]=recursos.celda(r,0,true);
 const h=Math.max(H*(ref?.alto??.1),S*(ref?.altoMinS??44)),s=h/sh,w=sw*s;
 const arriba=H*e.horizonte+H*(ref?.dy??.05)-(r.lineaHorizonte??sh)*s;
 for(let x=Math.floor(x0/w)*w;x<x1;x+=w)g.drawImage(img,sx,sy,sw,sh,x,arriba,w,h)
}
// Suelo del este sobre el del parque. Cada ambiente pinta el degradado de su capítulo y su textura, con la misma
// opacidad que en Aventura, y entra con un fundido de doce unidades; el siguiente lo cubre del mismo modo.
function sueloCerro(g,y){
 if(g===lienzoNulo||!enCerro())return;
 for(const a of ambientesCerro.slice(3)){
  const c=escenas[a.id]?.capas?.find(x=>x.id==='suelo');
  if(!c)continue;
  const img=c.src&&recursos.imagen(c.src),r=img&&recursos.entrada(c.src),lado=r?r.ancho/2:0;
  const fondo=c.degradado?degradado(g,y,H,...c.degradado):a.id==='poblado'?'#b5aa52':'#9cae5e';
  for(let u=a.desde-CERRO.mezcla;u<CERRO.ancho+40;){
   const borde=u<a.desde+CERRO.mezcla,paso=borde?.5:CERRO.ancho+60-u;
   const x0=X(u),x1=X(u+paso);
   if(!zonaTesela||!(x1<zonaTesela[0]||x0>zonaTesela[2])){
    g.save();g.beginPath();g.rect(x0,y,x1-x0+.5,H-y);g.clip();
    g.globalAlpha*=borde?pesoAmbiente(u+.25,a.desde):1;
    g.fillStyle=fondo;g.fillRect(x0,y,x1-x0+.5,H-y);
    if(img){
     g.globalAlpha*=c.opacidad??.5;
     // Mismo origen de mundo para la textura en cada tesela: 512 píxeles ocupan 256 píxeles CSS.
     const p=g.createPattern(img,'repeat');
     if(p?.setTransform&&typeof DOMMatrix!=='undefined')p.setTransform(new DOMMatrix().scale(lado/r.ancho));
     g.fillStyle=p;g.fillRect(x0,y,x1-x0+.5,H-y)
    }
    g.restore()
   }
   u+=paso
  }
 }
}
Object.assign(capasProvisionales,{ambientesCerro:ambientesEste});

// Abscisas del terreno a la vista, con la pantalla siguiente en el sentido de la marcha y un margen detrás.
function ventanaCerro(){
 const u=uX(),a=(cam.x-rect.x)/u,b=(cam.x+W-rect.x)/u,ancho=b-a,ida=estado.dir>=0;
 return [a-(ida?.3:1)*ancho,b+(ida?1:.3)*ancho]
}
let ultimaVentana='',clavesEnUso=null;
// Pide el arte del tramo a la vista y suelta el que quedó lejos. Solo vuelve a pedir si cambia el conjunto.
function prepararCerro(forzar=false){
 if(!enCerro()||!(uX()>0))return;
 const [a,b]=ventanaCerro(),marca=Math.floor(a/4)+','+Math.ceil(b/4);
 if(!forzar&&marca===ultimaVentana&&clavesEnUso)return;
 ultimaVentana=marca;
 const set=clavesCerro(a,b);
 if(!forzar&&clavesEnUso&&set.size===clavesEnUso.size&&[...set].every(k=>clavesEnUso.has(k)))return;
 clavesEnUso=set;recursos.usar(set)
}
function soltarCerro(){ultimaVentana='';clavesEnUso=null}

// Croquis del mapa de la pausa: el terreno completo de 260 unidades, con los siete ambientes numerados de oeste a este
// y la danta en su posición real. Se dibuja con formas simples y el arte que ya está en memoria, sin pedir nada nuevo.
function croquisCerro(c,w,h,dens,posicion){
 const g=c.getContext('2d');
 if(!g?.drawImage)return;
 g.setTransform(dens,0,0,dens,0,0);g.lineJoin=g.lineCap='round';
 const kx=w/CERRO.ancho,ky=(h-34)/100,U=u=>u*kx,V=v=>v*ky+24;
 const tonos=[[0,'#548c5d'],[.17,'#90b96c'],[.31,'#cacd74'],[.44,'#87a567'],[.63,'#cebe78'],[.78,'#a8c675'],[1,'#95bc66']];
 const fondo=g.createLinearGradient(0,0,w,0);for(const [a,m] of tonos)fondo.addColorStop(a,m);
 g.fillStyle=fondo;g.fillRect(0,0,w,h);
 const trazar=(l,t,ancho)=>{g.beginPath();l.forEach(([u,v],j)=>j?g.lineTo(U(u),V(v)):g.moveTo(U(u),V(v)));g.strokeStyle=t;g.lineWidth=ancho;g.stroke()};
 // El croquis muestra los senderos del nivel que se juega: en Grandes tienen más vueltas.
 const red=(juega&&enCerro()?terreno():escenas.parque).trazados;
 for(const l of [...red.senderos,...red.claro]){trazar(l,'#7b6740',4.5);trazar(l,'#ffdfa1',2.6)}
 trazar([[90.2,6],[90.2,104]],'#866842',7);trazar([[90.2,6],[90.2,104]],'#dbc695',4.5);
 trazar(planoCerro.sendaPoblado,'#866842',4);trazar(planoCerro.sendaPoblado,'#e9cd91',2.4);
 for(const [a,b,m,n] of planoCerro.bahias){g.fillStyle='#766348';g.fillRect(U(a),V(m),U(b-a),V(n)-V(m)+2)}
 const via=Array.from({length:131},(_,i)=>[i*2,5+transversalCerro(i*2)]);
 trazar(via,'#ffdb82',9);trazar(via,'#414e45',6.5);
 for(const [u,v,rx,ry] of planoCerro.agua)oval(g,U(u),V(v),rx*kx,ry*ky*.62,'#5395a3','#e8db91',1.6);
 oval(g,U(planoCerro.charca[0]),V(planoCerro.charca[1]),planoCerro.charca[2]*kx,planoCerro.charca[2]*ky*.62,'#6fc3cf','#fff3b5',2);
 oval(g,U(planoCerro.barro[0]),V(planoCerro.barro[1]),5*kx,3.5*ky,'#936249');
 for(const [k,u,v,a] of [['cabin',79,26,22],['robleVeterano',12,36,30],['torreTelecomunicaciones',163.2,7,34],['casaPoblado',251.2,31,20],['sodaPoblado',226.8,33,18]])
  k==='cabin'?arte(g,k,U(u),V(v),a):piezaCerro(g,k,U(u),V(v),a);
 g.font='600 15px Fredoka, sans-serif';g.textAlign='center';g.textBaseline='middle';
 ambientesCerro.forEach((a,i)=>{
  const x=U((a.desde+a.hasta)/2),y=h-11;
  oval(g,x,y,9,9,'#fffbed','#174134',2.2);g.fillStyle='#174134';g.fillText(String(i+1),x,y+.5)
 });
 const x=clamp(U(posicion.x),10,w-10),y=V(posicion.y);
 oval(g,x,y,10,10,'#e96543','#fff8e1',3);oval(g,x,y,3.6,3.6,'#fffce9')
}
