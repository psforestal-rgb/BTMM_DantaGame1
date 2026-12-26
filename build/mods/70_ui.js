// ===== Interfaz v9: palanca táctil, mapa, menú, álbum y avisos =====
const mapOverlay=document.querySelector('#mapOverlay'),mapCanvas=document.querySelector('#mapCanvas'),miniCanvas=document.querySelector('#miniMap');
const stickEl=document.querySelector('#stick'),knobEl=document.querySelector('#stickKnob'),rotateTipEl=document.querySelector('#rotateTip');
const continueButton=document.querySelector('#continueGame'),restartFreshButton=document.querySelector('#restartFresh'),overlaySub=document.querySelector('#overlaySub');
const savedButton=document.querySelector('#resumeSaved'),freeButton=document.querySelector('#freeGame'),sexNoteEl=document.querySelector('#sexNote');
const controlButton=document.querySelector('#toggleControl'),fullButton=document.querySelector('#toggleFull');
let pauseKind='pause';

// ----- Palanca analógica flotante: aparece donde se apoya el dedo, en cualquier parte del paisaje -----
const STICK_R=52;
const stick={active:false,ax:0,ay:0,id:null,ox:0,oy:0,restX:90,restY:300};
let controlMode=(()=>{try{return localStorage.getItem('danta.control.v1')==='pad'?'pad':'stick'}catch{return 'stick'}})();
function placeStick(x,y,kx,ky,on){
 stickEl.style.transform=`translate(${Math.round(x-60)}px,${Math.round(y-60)}px)`;
 knobEl.style.transform=`translate(${kx.toFixed(1)}px,${ky.toFixed(1)}px)`;
 stickEl.dataset.on=on?'true':'false';
}
function layoutStick(){
 const portrait=viewportH>viewportW;
 stick.restX=portrait?viewportW/2:Math.max(92,viewportW*.12);stick.restY=viewportH-(portrait?100:86);
 stickEl.hidden=controlMode==='pad';pad.hidden=controlMode!=='pad';
 if(!stick.active)placeStick(stick.restX,stick.restY,0,0,false);
}
function releaseStick(ev){
 if(ev&&ev.pointerId!==stick.id)return;
 stick.id=null;stick.active=false;stick.ax=stick.ay=0;
 placeStick(stick.restX,stick.restY,0,0,false);
}
scene.addEventListener('pointerdown',ev=>{
 if(preview.active){skipPreview();return;}
 if(gameOver||paused||cine.active||stick.id!==null)return;
 if(ev.pointerType==='mouse'&&ev.button!==0)return;
 stick.id=ev.pointerId;stick.ox=ev.clientX;stick.oy=ev.clientY;stick.active=true;stick.ax=stick.ay=0;
 scene.setPointerCapture?.(ev.pointerId);
 placeStick(stick.ox,stick.oy,0,0,true);
});
scene.addEventListener('pointermove',ev=>{
 if(ev.pointerId!==stick.id)return;
 let dx=ev.clientX-stick.ox,dy=ev.clientY-stick.oy,d=Math.hypot(dx,dy);
 if(d>STICK_R){ // la base acompaña al dedo: nunca se «pierde» la palanca
  const k=1-STICK_R/d;stick.ox+=dx*k;stick.oy+=dy*k;dx-=dx*k;dy-=dy*k;d=STICK_R;
 }
 const m=d/STICK_R;
 if(m<.16)stick.ax=stick.ay=0;
 else{const mag=lerp(.42,1,clamp((m-.16)/.7,0,1));stick.ax=dx/d*mag;stick.ay=dy/d*mag;}
 placeStick(stick.ox,stick.oy,dx,dy,true);
});
scene.addEventListener('pointerup',releaseStick);
scene.addEventListener('pointercancel',releaseStick);
scene.addEventListener('lostpointercapture',releaseStick);
function syncInputs(){for(const d of directions){input[d]=Boolean(keyHeld[d]||padHeld[d]);const btn=pad.querySelector(`[data-dir="${d}"]`);if(btn)btn.classList.toggle('active',input[d]);}}
function clearAllInputs(){
 clearSource(keyHeld);clearSource(padHeld);
 const padId=padPointerId,sceneId=stick.id;padPointerId=null;
 releaseStick();
 try{if(padId!==null&&pad.hasPointerCapture?.(padId))pad.releasePointerCapture(padId);}catch{}
 try{if(sceneId!==null&&scene.hasPointerCapture?.(sceneId))scene.releasePointerCapture(sceneId);}catch{}
}
function syncControlButton(){
 controlButton.textContent=controlMode==='pad'?'Control: cruceta':'Control: palanca';
 controlButton.setAttribute('aria-pressed',String(controlMode==='pad'));
}
controlButton.addEventListener('click',()=>{
 controlMode=controlMode==='pad'?'stick':'pad';
 try{localStorage.setItem('danta.control.v1',controlMode)}catch{}
 syncControlButton();layoutStick();document.body.classList.toggle('padmode',controlMode==='pad');sfxClick();
 announce(controlMode==='pad'?'Control con cruceta de cuatro flechas.':'Control con palanca: toca y arrastra en cualquier parte.');
});
// Pantalla completa y, donde el teléfono lo permite, bloqueo en horizontal.
const fullRoot=document.documentElement;
function syncFullButton(){
 const can=!!(fullRoot.requestFullscreen||fullRoot.webkitRequestFullscreen);
 fullButton.hidden=!can;
 const on=!!(document.fullscreenElement||document.webkitFullscreenElement);
 fullButton.textContent=`Pantalla completa: ${on?'sí':'no'}`;fullButton.setAttribute('aria-pressed',String(on));
}
fullButton.addEventListener('click',async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement){await (document.exitFullscreen||document.webkitExitFullscreen).call(document);}
  else{
   await (fullRoot.requestFullscreen||fullRoot.webkitRequestFullscreen).call(fullRoot);
   try{await screen.orientation?.lock?.('landscape');}catch{/* no todos los teléfonos lo permiten */}
  }
 }catch{/* el navegador no dio permiso */}
 syncFullButton();
});
document.addEventListener('fullscreenchange',syncFullButton);
document.addEventListener('webkitfullscreenchange',syncFullButton);
function updateRotateTip(){rotateTipEl.hidden=!(viewportH>viewportW&&matchMedia('(pointer:coarse)').matches);}

// ----- Avisos: bajo el marcador; si ahí taparían a la danta, abajo -----
// El texto de algunas misiones es más ancho que la pantalla en vertical.
// Calcular los renglones solo cuando cambia la cinta, la fuente o el ancho.
function bannerLayout(b,big,mascot){
 const fontReady=document.fonts?.status;
 if(b.layout&&b.layout.width===viewportW&&b.layout.fontReady===fontReady)return b.layout;
 const titleSize=big?24:20;
 ctx.font=`600 ${titleSize}px ${FONT}`;
 const tw=ctx.measureText(b.title).width;
 ctx.font=`500 15px ${FONT}`;
 const sw=b.sub?ctx.measureText(b.sub).width:0;
 const W=Math.min(viewportW-72,Math.max(tw,sw)+44+mascot);
 const textWidth=Math.max(1,W-24-mascot);
 const lines=[];
 if(b.sub){
  let row='';
  for(const word of b.sub.split(' ')){
   const next=row?row+' '+word:word;
   if(row&&ctx.measureText(next).width>textWidth){lines.push(row);row=word;}
   else row=next;
  }
  lines.push(row);
 }
 const H=(big?58:46)+Math.max(0,lines.length*18-2);
 return b.layout={width:viewportW,fontReady,W,H,lines,textWidth,titleSize};
}
function placeToast(){
 if(info.dataset.active!=='true'||!viewportW)return;
 const portrait=viewportH>viewportW;
 info.style.maxWidth=Math.round(Math.min(portrait?viewportW-24:Math.max(280,viewportW*.52),440))+'px';
 const h=info.offsetHeight,w=info.offsetWidth;
 let high=hudBottomPx+10;
 if(!encounterHint.hidden){const r=encounterHint.getBoundingClientRect();if(r.height)high=Math.max(high,r.bottom+8);}
 if(bannerRect)high=Math.max(high,bannerRect.bottom+10); // nunca encima de la cinta de celebración
 const low=viewportH-h-(portrait&&controlMode!=='pad'?172:18);
 const k=imageScale*(player.scale||1),cx=imageLeft+player.x*imageScale,cy=imageTop+player.y*imageScale;
 const d={left:cx-62*k,right:cx+62*k,top:cy-76*k,bottom:cy+26*k},x=viewportW/2;
 const hits=t=>!(x+w/2<d.left||x-w/2>d.right||t+h<d.top||t>d.bottom);
 const top=!hits(high)||hits(low)?high:low;
 info.style.left=Math.round(x)+'px';info.style.top=Math.round(top)+'px';info.style.bottom='auto';
}

// ----- Mapa pequeño (siempre visible) y mapa completo (al tocarlo) -----
const miniCtx=miniCanvas.getContext('2d');let miniT=0;
const mapX=(x,W)=>(x-MAP_VIEW.x0)/(MAP_VIEW.x1-MAP_VIEW.x0)*W,mapY=(y,H)=>(y-MAP_VIEW.y0)/(MAP_VIEW.y1-MAP_VIEW.y0)*H;
function drawMapMarkers(g,W,H,u){
 // u: tamaño base de los marcadores en píxeles del lienzo
 g.lineJoin='round';
 if(compass.target){const x=mapX(compass.target.x,W),y=mapY(compass.target.y,H);iconStarPath(g,x,y,u*1.5,u*.7);g.fillStyle=ART.yellow;g.fill();g.strokeStyle=ART.ink;g.lineWidth=u*.3;g.stroke();}
 if(encounter.hunter&&encounter.phase==='active'){const x=mapX(encounter.hunter.x,W),y=mapY(encounter.hunter.y,H);g.beginPath();g.moveTo(x,y-u*1.3);g.lineTo(x+u*1.2,y+u);g.lineTo(x-u*1.2,y+u);g.closePath();g.fillStyle='#C2405A';g.fill();g.strokeStyle='#fff';g.lineWidth=u*.3;g.stroke();}
 const px=mapX(cine.active?cine.saved.x:player.x,W),py=mapY((cine.active?cine.saved.y:player.y)-20,H);
 g.beginPath();g.arc(px,py,u*1.15,0,ART_TAU);g.fillStyle=ART.lav;g.fill();g.strokeStyle='#fff';g.lineWidth=u*.5;g.stroke();g.strokeStyle=ART.ink;g.lineWidth=u*.22;g.beginPath();g.arc(px,py,u*1.4,0,ART_TAU);g.stroke();
}
function drawMiniMap(){
 const m=mapArt||buildMapArt(),W=miniCanvas.width,H=miniCanvas.height,g=miniCtx;
 g.clearRect(0,0,W,H);g.drawImage(m.canvas,0,0,W,H);
 // recuadro de la parte del mapa que se ve en pantalla
 g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=3;
 g.strokeRect(mapX(-imageLeft/imageScale,W),mapY(-imageTop/imageScale,H),viewportW/imageScale/(MAP_VIEW.x1-MAP_VIEW.x0)*W,viewportH/imageScale/(MAP_VIEW.y1-MAP_VIEW.y0)*H);
 drawMapMarkers(g,W,H,6.5);
}
function tickMiniMap(dt){miniT-=dt;if(miniT<=0){miniT=.2;drawMiniMap();}}
const MAP_LABELS=[['Robledal',-420,830],['Áreas arboladas',430,880],['Turbera',930,1075],['Arbustal de altura',1250,600],['Páramo',1930,760],['Mirador',MIRADOR.x,MIRADOR.y-108],['Guardaparques',445,476],['Restaurante',95,244],['Carretera Interamericana',760,404]];
function renderBigMap(){
 const m=mapArt||buildMapArt(),g=mapCanvas.getContext('2d');
 if(mapCanvas.width!==m.W){mapCanvas.width=m.W;mapCanvas.height=m.H;}
 g.clearRect(0,0,m.W,m.H);g.drawImage(m.canvas,0,0);
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 for(const [text,x,y] of MAP_LABELS){
  const small=text==='Guardaparques'||text==='Restaurante'||text==='Mirador'||text.startsWith('Carretera');
  g.font=`600 ${small?15:21}px ${FONT}`;g.lineWidth=small?4.5:6;g.strokeStyle='rgba(251,248,242,.92)';g.strokeText(text,mapX(x,m.W),mapY(y,m.H));
  g.fillStyle=small?'#4d4055':ART.ink;g.fillText(text,mapX(x,m.W),mapY(y,m.H));
 }
 drawMapMarkers(g,m.W,m.H,8);
 // etiqueta «Tú» sobre la danta
 const px=mapX(player.x,m.W),py=mapY(player.y-20,m.H);
 g.font=`600 15px ${FONT}`;g.lineWidth=4.5;g.strokeStyle='rgba(251,248,242,.95)';g.strokeText('Tú',px,py-22);g.fillStyle='#6b4a7a';g.fillText('Tú',px,py-22);
}
{const ul=document.querySelector('#mapLegend');
 for(const key of BIOMES){const li=document.createElement('li'),b=document.createElement('strong');b.textContent=BIOME_INFO[key].name+'. ';li.append(b,document.createTextNode(BIOME_INFO[key].tip));ul.appendChild(li);}
 const li=document.createElement('li');li.textContent='La estrella amarilla marca hacia dónde te lleva la misión. El círculo lila eres tú.';ul.appendChild(li);}
function openMap(){
 if(gameOver||paused||cine.active||!gameReady)return;
 clearAllInputs();paused=true;mapOverlay.hidden=false;
 compass.target=missionTarget();
 renderBigMap();
 const sc=document.querySelector('#mapScroll');sc.scrollLeft=Math.max(0,mapX(player.x,sc.scrollWidth)-sc.clientWidth/2);
 for(const el of [document.querySelector('.topbar'),pad,scene])el.inert=true;
 document.querySelector('#mapClose').focus();sfxClick();
 announce(`Mapa del Cerro. Estás en: ${BIOME_INFO[biomeAt(player.x,player.y)].name}.`);
}
function closeMap(){
 if(mapOverlay.hidden)return;
 mapOverlay.hidden=true;paused=false;lastTime=0;
 for(const el of [document.querySelector('.topbar'),pad,scene])el.inert=false;
 document.activeElement?.blur?.(); // así Espacio vuelve a ser «pausa» y no reabre el mapa
}
document.querySelector('#mapBtn').addEventListener('click',openMap);
document.querySelector('#mapClose').addEventListener('click',closeMap);
mapOverlay.addEventListener('click',ev=>{if(ev.target===mapOverlay)closeMap();});

// ----- Pausa, menú y tarjetas de fin -----
function setPaused(value){
 if(gameOver)return;
 if(value&&!mapOverlay.hidden)mapOverlay.hidden=true; // el menú de pausa reemplaza al mapa
 paused=value;lastTime=0;idleT=0;
 motionButton.setAttribute('aria-pressed',String(paused));
 if(paused){bankRun();saveRun();refreshModal(intro?'intro':pauseKind);}else{intro=false;pauseKind='pause';closeModal();}
 if(gameReady)updateMission();
}
function showWinCard(){pauseKind='win';setPaused(true);}
function startFrom(ch){
 if(!gameReady)return;
 clearAllInputs();intro=false;gameOver=false;pauseKind='pause';
 if(!overlay.hidden||paused)setPaused(false);
 resetRound(true,ch);
}
function handleRestart(){chapterStartScore=0;startFrom(1);}
continueButton.addEventListener('click',()=>{chapterStartScore=0;if(bestChapter>CHAPTERS.length)freeDone=10;startFrom(bestChapter);});
// Con una partida guardada, empezar de cero la reemplaza: se pide un segundo toque para que no ocurra por accidente.
let overwriteArmed=null;
function guardOverwrite(button){
 if(!intro||!savedRun||overwriteArmed===button)return false;
 if(overwriteArmed)refreshStartLabels();
 overwriteArmed=button;button.textContent='¿Empezar de cero? Toca otra vez';
 announce('Hay una partida guardada. Si empiezas de cero, se reemplaza. Toca otra vez para confirmar, o elige Continuar partida.');
 return true;
}
function refreshStartLabels(){
 overwriteArmed=null;freeButton.textContent='Vida libre';
 if(intro)resumeButton.textContent=savedRun||bestChapter>1?'Aventura desde el inicio':'Aventura';
}
freeButton.addEventListener('click',()=>{if(guardOverwrite(freeButton))return;chapterStartScore=0;startFrom(0);}); // vida libre desde el inicio
savedButton.addEventListener('click',restoreRun);
// ----- Guardar y salir -----
// Una página web no puede cerrar el navegador: «salir» guarda la partida, vuelve a la portada y avisa de que ya se puede cerrar.
const exitButton=document.querySelector('#exitGame'),savedNoteEl=document.querySelector('#savedNote');
let exitNote=''; // aviso que se muestra en la portada justo después de salir
const memoryOnlyNote='No se pudo guardar la partida en el dispositivo. Puedes continuarla aquí mientras no cierres ni recargues esta pestaña.';
async function leaveFullscreen(){
 try{if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch{/* el navegador decide */}
 syncFullButton();
}
function exitToCover(){
 if(!gameReady||intro)return;
 const wasOver=gameOver;
 clearAllInputs();bankRun();
 if(wasOver)exitNote=saveFailed?'El navegador no pudo actualizar los datos de la partida terminada.':'Partida terminada. Puedes volver a jugar desde la portada.';
 else exitNote=saveRun()
  ?`Partida guardada en este dispositivo (${savedRunLabel().replace(/^Continuar partida\s*·?\s*/,'')||'lista para continuar'}). Ya puedes cerrar el navegador o la pestaña. Al volver, toca «Continuar partida».`
  :memoryOnlyNote;
 // Debajo de la portada queda lista una partida nueva, igual que al abrir el juego.
 intro=true;pauseKind='pause';chapterStartScore=0;paused=true;
 const fx=sfxOn;sfxOn=false; // sin la fanfarria de capítulo al volver a la portada
 try{resetRound(true,1);}finally{sfxOn=fx;}
 setPaused(true);
 leaveFullscreen(); // fuera de pantalla completa vuelven a verse los botones del navegador para cerrar
 overlay.querySelector('.card')?.scrollTo?.(0,0);
 announce(exitNote);
}
exitButton.addEventListener('click',exitToCover);
// Sexo de la danta: macho y hembra se ven casi iguales, por eso el dibujo no cambia; cambian los textos y la visita del páramo.
const SEX_NOTE={f:'Hembra: suele ser un poco más grande que el macho. Tiene una sola cría por parto, tras unos 13 meses de gestación.',m:'Macho: por fuera se ve casi igual que la hembra; suele ser un poco más pequeño.'};
function setSex(s){
 dantaSex=s==='m'?'m':'f';
 try{localStorage.setItem('danta.sex.v1',dantaSex)}catch{}
 document.querySelector('#sexF').setAttribute('aria-pressed',String(dantaSex==='f'));
 document.querySelector('#sexM').setAttribute('aria-pressed',String(dantaSex==='m'));
 sexNoteEl.textContent=SEX_NOTE[dantaSex];
 lastMissionKey='';
}
for(const [id,s] of [['#sexF','f'],['#sexM','m']])document.querySelector(id).addEventListener('click',()=>{
 setSex(s);sfxClick();announce(SEX_NOTE[s]);
 if(gameReady&&intro){lastMissionKey='';updateMission();refreshModal('intro');document.querySelector(id).focus();}
});
restartFreshButton.addEventListener('click',handleRestart);
function syncKidsButton(){
 kidsToggle.textContent=`Nivel peques: ${kidsMode?'sí':'no'}`;kidsToggle.setAttribute('aria-pressed',String(kidsMode));
 document.querySelector('#modeKids').setAttribute('aria-pressed',String(kidsMode));
 document.querySelector('#modeAdv').setAttribute('aria-pressed',String(!kidsMode));
}
document.querySelector('#modeKids').addEventListener('click',()=>{if(!kidsMode)kidsToggle.click();});
document.querySelector('#modeAdv').addEventListener('click',()=>{if(kidsMode)kidsToggle.click();});
// Portada: el escenario del mirador con la cordillera al amanecer (el mismo pintor de las escenas).
function renderHero(){
 const cv=document.querySelector('#heroArt'),g=cv.getContext('2d'),W=cv.width,H=cv.height;
 const real=ctx,saved=[imageScale,imageLeft,imageTop,viewportW];
 ctx=g;imageScale=W/860;imageLeft=W/2;imageTop=H*.63;viewportW=W;
 try{
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.save();g.translate(imageLeft,imageTop);g.scale(imageScale,imageScale);
  const c={win:{x:0,y:0,w:W,h:H},scene:{set:'mirador',road:false},skyK:.45,sun:{x:150,y:-150},t:0};
  drawStage(c);
  for(const [name,x,y,h] of [['scn_oak1',330,6,168],['scn_oak2',-392,-4,150],['scn_chus1',214,34,46],['scn_chus3',40,44,32],['scn_rock1',128,52,20],['scn_chus2',-250,40,40]]){const sp=charSprite(name),w=sp.w*h/sp.h;g.drawImage(sp.canvas,x-w/2,y-h*.965,w,h);}
  g.restore();
 }finally{ctx=real;[imageScale,imageLeft,imageTop,viewportW]=saved;}
}
function renderAlbum(){
 const grid=document.querySelector('#albumGrid'),factEl=document.querySelector('#albumFact');
 document.querySelector('#albumSummary').textContent=`Álbum de naturaleza · ${album.length}/${ALBUM.length}`;
 grid.innerHTML='';factEl.hidden=true;
 for(const st of ALBUM){
  const has=album.includes(st.key),b=document.createElement('button');b.type='button';b.classList.toggle('locked',!has);b.setAttribute('aria-pressed','false');
  if(has){const im=document.createElement('img');im.alt='';im.src=iconURL(st.icon);b.appendChild(im);b.appendChild(document.createTextNode(st.name));b.setAttribute('aria-label',`Lámina: ${st.name}`);}
  else{const q=document.createElement('span');q.className='q';q.textContent='?';b.appendChild(q);b.appendChild(document.createTextNode(st.how));b.setAttribute('aria-label',`Lámina por descubrir. Pista: ${st.how}`);}
  b.addEventListener('click',()=>{
   for(const o of grid.children)o.setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');
   factEl.hidden=false;factEl.textContent=has?`${st.name}. ${st.fact}`:`Para ganarla: ${st.how.toLowerCase()}.`;sfxClick();
  });
  grid.appendChild(b);
 }
}
function refreshModal(kind){
 overlay.hidden=false;clearAllInputs();
 document.querySelector('.topbar').inert=true;pad.inert=true;scene.inert=true;
 const ended=kind==='end',win=kind==='win',first=kind==='intro';
 resumeButton.hidden=ended;restartGameButton.hidden=!ended;
 restartFreshButton.hidden=!(ended&&(chapter>1||freeRoam));
 overwriteArmed=null;freeButton.textContent='Vida libre';
 exitButton.hidden=first;exitButton.textContent=ended?'Salir a la portada':'Guardar y salir';
 savedNoteEl.textContent=first?exitNote:!ended&&saveFailed?memoryOnlyNote:'';
 savedNoteEl.hidden=!savedNoteEl.textContent;
 savedButton.hidden=!(first&&savedRun);savedButton.textContent=savedRunLabel();
 continueButton.hidden=!(first&&bestChapter>1&&!savedRun);freeButton.hidden=!first;
 document.querySelector('#setupRow').hidden=!first;sexNoteEl.hidden=!first;sexNoteEl.textContent=SEX_NOTE[dantaSex];
 document.querySelector('#restart').hidden=first;
 overlaySub.hidden=!first;
 endStarsEl.hidden=!(ended||win);endStatsEl.hidden=!(ended||win);
 mascotEl.classList.remove('dance');
 const stats=`Alimentos: ${foodsEaten} · Cruces: ${runStats.crossings} · Semillas: ${runStats.seedsPlanted} · Baños: ${runStats.baths||0}${runStats.cleanEscapes?` · Escapes sin susto: ${runStats.cleanEscapes}`:''}`;
 if(ended){
  const rec=score>runStartBest&&score>0,st=calcStars();
  if(rec)overlayTitle.innerHTML=`¡Nuevo récord! ${ICON_SVG.trophy}`;else overlayTitle.textContent='¡Vamos otra vez!';
  overlayText.textContent=gx(`${healthState.reason} Sumaste ${score} puntos y llegaste ${freeRoam?'a la vida libre':`al capítulo ${chapter}: ${CHAPTERS[chapter-1].name}`}.`);
  restartGameButton.textContent=freeRoam?'Seguir en vida libre':chapter>1?`Seguir en el capítulo ${chapter}`:'Jugar de nuevo';
  endStarsEl.innerHTML=starMarkup(st);endStatsEl.textContent=stats;
  mascotEl.classList.toggle('dance',rec&&!reducedMotion);
  if(rec){htmlConfetti(40);sfxRecord();}
 }else if(win){
  overlayTitle.innerHTML=`${gx('{¡Guardiana del Cerro!|¡Guardián del Cerro!}')} ${ICON_SVG.trophy}`;
  overlayText.textContent=`Completaste los seis capítulos con ${score} puntos. Ahora empieza la vida libre: misiones sin fin por todo el Cerro, con el álbum de naturaleza por completar.`;
  resumeButton.textContent='Seguir en vida libre';
  endStarsEl.innerHTML=starMarkup(3);endStatsEl.textContent=stats;
  mascotEl.classList.toggle('dance',!reducedMotion);htmlConfetti(40);sfxRecord();
 }else if(first){
  overlayTitle.textContent='Huellas de Danta';
  overlayText.textContent=gx(kidsMode?'Acompaña {a la danta|al danto} por el Cerro de la Muerte. Tienes cinco corazones y el tráfico va más despacio. Come en cada ecosistema y llega al mirador.':'Acompaña {a la danta|al danto} por el Cerro de la Muerte: come lo que da cada ecosistema, cruza la carretera con cuidado y llega al mirador.');
  resumeButton.textContent=savedRun||bestChapter>1?'Aventura desde el inicio':'Aventura';
  continueButton.textContent=bestChapter>CHAPTERS.length?'Seguir en vida libre':`Seguir en el capítulo ${bestChapter}`;
 }else{
  overlayTitle.textContent='Partida en pausa';
  overlayText.textContent=gx(`${kind==='idle'?`Pausamos porque nadie jugó en ${IDLE_PAUSE_S} segundos. `:''}${freeRoam?'Vida libre':`Capítulo ${chapter} · ${CHAPTERS[chapter-1].name}, paso ${chapStep+1} de ${CHAPTERS[chapter-1].steps.length}`}. Misión: ${currentMission()?currentMission().text:''}. ${saveFailed?'Toca «Guardar y salir» para intentarlo de nuevo.':'La partida se guarda sola. Para terminar por hoy, toca «Guardar y salir».'}`);
  resumeButton.textContent='Continuar';
 }
 factCard.textContent='¿Sabías que…? '+FACTS[factIdx%FACTS.length];
 difficultyHint.textContent=gx(freeRoam?'Vida libre · misiones sin fin':`Capítulo ${chapter} de ${CHAPTERS.length}: ${CHAPTERS[chapter-1].name}`);
 previewAccKey=null;buildAccessoryRow();renderAlbum();renderHero();updateRotateTip();if(ended||win)rotateTipEl.hidden=true;syncFullButton(); // la alcancía, los accesorios y el álbum se refrescan en cada apertura
 (ended?restartGameButton:first&&savedRun?savedButton:resumeButton).focus();
}
function closeModal(){exitNote='';overlay.hidden=true;for(const el of [document.querySelector('.topbar'),pad,scene])el.inert=false;motionButton.focus();scheduleUiMeasure();}

// Teclas propias de la versión 9 (antes que las del juego): escena, mapa y tecla M.
window.addEventListener('keydown',ev=>{
 const key=ev.key.toLowerCase();
 if(!mapOverlay.hidden){
  if(key==='escape'||key===' '||key==='m'){ev.preventDefault();if(!ev.repeat)closeMap();}
  ev.stopImmediatePropagation();return;
 }
 if(cine.active&&overlay.hidden){
  if(key===' '||key==='enter'||key==='escape'){ev.preventDefault();ev.stopImmediatePropagation();skipCine();}
  else if(key.startsWith('arrow')||(key.length===1&&'wasd'.includes(key))){ev.preventDefault();ev.stopImmediatePropagation();}
  return;
 }
 if(preview.active&&overlay.hidden&&(key===' '||key==='enter'||key.startsWith('arrow')||(key.length===1&&'wasd'.includes(key)))){ev.preventDefault();ev.stopImmediatePropagation();skipPreview();return;}
 if(key==='m'&&overlay.hidden&&!ev.target.closest?.('input,textarea')){ev.preventDefault();ev.stopImmediatePropagation();if(!ev.repeat)openMap();}
},true);
syncControlButton();setSex(dantaSex);
