# ---------------------------------------------------------------- cabecera, CSS y cuerpo
replace('<title>Huellas de Danta · El bosque florece</title>',
        '<title>Huellas de Danta · Aventura en el Cerro de la Muerte</title>\n<meta name="mobile-web-app-capable" content="yes" />\n<meta name="apple-mobile-web-app-capable" content="yes" />')
replace('<meta name="theme-color" content="#dcebd0" />', '<meta name="theme-color" content="#392D3F" />')
replace('\n</style>', '\nhtml,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n' + mod('style.css') + '</style>')
body_old = between('<body>\n', '<script>\n')
replace(body_old, '<body>\n' + mod('body.html'))

# ---------------------------------------------------------------- tramos del original que se reutilizan tal cual
ORIG = {
 'sky': between('  // Cielo frío de alta montaña', '  // Laderas de páramo superpuestas.'),
 'road': between('  // Taludes redondos a ambos lados de la carretera.', '  function flower(x,y,s,c){'),
 'traffic': between('  // Decidir adelantamientos en el sentido de ascenso.', '    if(cars[i].d< -80 || cars[i].d>totalDistance+80)cars.splice(i,1);\n  }\n', True),
}
def sub1(text, old, new):
    assert text.count(old) == 1, old[:70]
    return text.replace(old, new)
t = ORIG['traffic']
t = sub1(t, "  const nearRoad=Math.abs(player.y-pr.y)*pr.c<pr.w*.95;\n",
            "  const nearRoad=Math.abs(player.y-pr.y)*pr.c<pr.w*.95;\n  frameRoad.near=nearRoad;if(nearRoad)frameRoad.d=roadClosest(player.x,player.y).d;\n")
t = sub1(t, "        if(patrolShouldBrake(car))target=0;\n",
            "        if(patrolShouldBrake(car))target=0;\n        {const g=carefulGap(car);if(g!==null)target=Math.min(target,Math.sqrt(2*60*Math.max(0,g)));} // conductor atento: frena antes de la danta\n")
t = sub1(t, "spawnFloatText(p.x,p.y-56,'¡Turbo!','warn');", "spawnFloatText(p.x,p.y-56,'¡Va con prisa!','warn');")
t = sub1(t, "      const want=!halted&&nearRoad&&ahead>0&&Math.hypot(dx,dy)<330;", "      const want=!halted&&!pendingScene&&nearRoad&&ahead>0&&Math.hypot(dx,dy)<330;")
ORIG['traffic'] = t

# ---------------------------------------------------------------- funciones que se reemplazan por las de los módulos
for name in '''difficulty cacheUiRects underUi flowerPositionValid updateMission plantSeed drawGarden tickTutorial visibleXRange visibleYRange
 syncHud respawnPlayer damagePlayer tickHealth updateEncounterHint beginEncounter beginRetreat updateEncounter drawEncounterActor drawAlertBalloon
 drawEncounterWarnings drawSinacPatrol resetRound celebrateLevelUp onScore endGame updatePlayer hunterPose dogPose drawTurista guides placeToast
 actorBox uiPenetration canMoveActor movePlayerAxis actorUnderUi updateCamera refreshModal closeModal resize pruneHiddenFlowers resetFriendly
 friendlySpot updateFriendly launchFriendly stepFriendly drawTourBus drawFriendlyActors friendlyVisitors update spawnFlower updateFlowers chooseFood
 drawEdibleFlowers createLandscapeArt drawKawaiiSparkles drawProp draw setPaused pickMission tickMission calcStars syncKidsButton syncInputs
 clearAllInputs handleRestart sfxBite pathClear roadSteepIn cameraRoadY'''.split():
    remove_fn(name)

# ---------------------------------------------------------------- sustituciones exactas
replace("const WALK_MARGIN_L = 140, WALK_MARGIN_R = 340;", "const WALK_MARGIN_L = 140, WALK_MARGIN_R = 130;")
replace("// La danta no llega hasta el borde del mapa: así nunca queda bajo la cruceta ni pegada al canto.", "// La danta no llega hasta el borde del mapa: así nunca queda pegada al canto.")
remove_between('// Zonas marcadas en el mapa por celdas', 'const scene = document.querySelector')
replace("const guideButton = document.querySelector('#toggleRoad');\n", "")
replace("const HINT = 'Tres alimentos por orilla · cruza con cuidado';\n", "")
replace("let damageInEncounter=false,lastBank=1,bloomsThisRun=0;", "let damageInEncounter=false,lastBank=1;")
replace("const COMBO_WINDOW=11;", "const COMBO_WINDOW=16;")
# Los dos trazados estáticos se comparten entre el mapa y el paisaje.
remove_fn('drawPathFromSampler')
replace(between('  // Separación entre sentidos\n', '  // Flechas en el carril adicional\n'),
        '  drawLaneLines();\n')
# Solo se migra el récord al abrir una alcancía antigua sin saldo registrado.
replace("try{storedBank=Number(localStorage.getItem('danta.bank.v1'))}catch{}",
        "try{const raw=localStorage.getItem('danta.bank.v1');if(raw!==null&&raw.trim())storedBank=Number(raw)}catch{}")
replace('Number.isFinite(storedBank)&&storedBank>0', 'Number.isFinite(storedBank)&&storedBank>=0')
# No avanzar un paso extra si se abre la tarjeta final a mitad de un cuadro lento.
replace('while(frameAccumulator>=1/60){update(1/60);',
        'while(frameAccumulator>=1/60&&!paused&&!gameOver){update(1/60);')
# Cintas de capítulo y misión en teléfonos verticales.
replace(between(" const hudEl=document.querySelector('.hud');\n const top=hudEl?", " for(const b of banners){"),
        ' const top=hudBottomPx+12;\n')
replace(between('  const H=big?(b.sub?74:58)', '  const cx=viewportW/2,cy=top+H/2-'),
        '''  const mascot=big&&dantaSprite?62:0;
  const {W,H,lines,textWidth,titleSize}=bannerLayout(b,big,mascot);
''')
replace(between('  ctx.font=`600 ${big?24:20}px ${FONT}`;ctx.fillText(b.title', '  if(mascot){ // la mascota'),
        '''  ctx.font=`600 ${titleSize}px ${FONT}`;ctx.fillText(b.title,tx,b.sub?-H/2+(big?24:21):1,textWidth);
  ctx.font=`500 15px ${FONT}`;
  for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],tx,H/2-(big?17:15)-(lines.length-1-i)*18,textWidth);
''')
# sonido: más volumen general con limitador, pista más presente, percusión por capítulos, viento del páramo
replace("masterGain=audioCtx.createGain();masterGain.gain.value=.9;masterGain.connect(audioCtx.destination);",
        "masterGain=audioCtx.createGain();masterGain.gain.value=1.7;\n  // limitador: permite subir el volumen general (antes muy bajo en teléfonos) sin que sature\n  {const lim=audioCtx.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=8;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.18;masterGain.connect(lim);lim.connect(audioCtx.destination);}")
replace("const TRACK_LEN=72,TRACK_BASE=.17; // TRACK_BASE iguala su volumen al de la música anterior (−21 dBFS RMS de origen)",
        "const TRACK_LEN=72,TRACK_BASE=.3; // la pista viene a −21 LUFS: con este nivel queda presente sin tapar los efectos")
replace(" if(trackSrc){if(mode==='tense'&&slot%2===0)bassNote(slot%4===0?110:98,t,.16,.045);return;}\n", " if(trackSrc)return; // con la pista grabada, las capas van en scheduleTrackLayers\n")
replace(" if(trackSrc)mixTrack(mode,audible);\n", " if(trackSrc){mixTrack(mode,audible);scheduleTrackLayers(mode,audible);}\n")
replace("trackSrc.connect(trackFilter).connect(trackGain).connect(musicGain);trackSrc.start(audioCtx.currentTime+.05,trackLoop[0]);",
        "trackSrc.connect(trackFilter).connect(trackGain).connect(musicGain);trackT0=audioCtx.currentTime+.05;trackBeat=0;trackSrc.start(trackT0,trackLoop[0]);")
replace("windGain.gain.setTargetAtTime(rand(.012,.034),audioCtx.currentTime,1.2);", "windGain.gain.setTargetAtTime(rand(.012,.034)*(place.biome==='paramo'?2.4:1),audioCtx.currentTime,1.2);")
stages_old = between('const STAGES=[', '];\n', True)
replace(stages_old, '''const STAGES=[
 {speed:.90,traffic:[3,4.5],cap:8},
 {speed:1,traffic:[2.8,4],cap:9},
 {speed:1.08,traffic:[2.6,3.8],cap:10},
 {speed:1.16,traffic:[2.4,3.6],cap:11},
 {speed:1.24,traffic:[2.2,3.4],cap:12},
 {speed:1.32,traffic:[2.1,3.3],cap:12}
];
''')
replace("// Etapas de diseño: separan disponibilidad de alimento y presión del tráfico.", "// Presión del tráfico: una etapa por capítulo.")
replace("const progressEl=document.querySelector('#flowerProgress');\nconst sideEl=document.querySelector('#sideHint');\nconst gardenEl=document.querySelector('#gardenHint');\n", "")
replace("const HEALTH_RULES={max:100,food:5,bite:10,shot:20,stun:.6,escape:2,vehicleGrace:1.5,mealGrace:14,mealGraceKids:20,hunger:1.15,hungerKids:.09};",
        "const HEALTH_RULES={max:100,food:6,bite:10,stun:.6,escape:2.4,vehicleGrace:1.5,mealGrace:34,mealGraceKids:48,hunger:.9,hungerKids:.05}; // bite: susto del perro (ya no hay mordida ni disparo)")
replace("Object.assign(healthState,{value:kidsMode?5:100,vehicleGrace:0,threatGrace:0,stun:0,flash:0,reason:'',", "Object.assign(healthState,{value:kidsMode?5:100,vehicleGrace:0,threatGrace:0,stun:0,flash:0,yuck:0,reason:'',")
replace(" tickTutorial(dt);\n tickMission();\n", " tickTutorial(dt);\n")
# vida del bosque repartida por todo el mapa
replace("if(!butterflies.length)for(let i=0;i<3;i++){\n   let ox=rand(120,1050),oy=rand(240,720),tries=0;\n   while(tries++<24&&Math.abs(oy-roadNear(ox).y)<roadNear(ox).w*1.3+46)oy=rand(240,720);",
        "if(!butterflies.length)for(let i=0;i<9;i++){\n   let ox=rand(WALK.x0,WALK.x1),oy=rand(WALK.y0+20,WALK.y1),tries=0;\n   while(tries++<24&&Math.abs(oy-roadNear(ox).y)<roadNear(ox).w*1.3+46)oy=rand(WALK.y0+20,WALK.y1);")
replace("if(!fireflies.length)for(let i=0;i<9;i++){", "if(!fireflies.length)for(let i=0;i<24;i++){")
replace("birds.push({x:dir>0?vl-70:vr+70,y:rand(70,185),vx:dir*rand(55,90),t:0});", "birds.push({x:dir>0?vl-70:vr+70,y:(hudBottomPx+rand(26,120)-imageTop)/imageScale,vx:dir*rand(55,90),t:0});")
# la danta olfatea la comida más cercana (antes, solo la de «su» orilla). Su dibujo no cambia.
replace(" const closest=edibleFlowers.filter(f=>!f.eaten&&f.side===flowerSide).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];\n const sniff=!moving&&closest&&Math.hypot(closest.x-player.x,closest.y-player.y)<175;",
        " const sniff=!moving&&!cine.active&&!!nearestFood();")
replace("let flowerTimer=0,flowerSide=1,flowersOnSide=0,protectNextFlower=true;\nconst bankRemaining={'-1':3,'1':3};\nconst FLOWERS_PER_SIDE=3;\n", "")
food_old = between('const FOOD_TYPES=[', '];\n', True)
replace(food_old, '''const FOOD_TYPES=[
 {key:'rush',name:'Junco',points:1},
 {key:'dahlia',name:'Dalia imperial',scientific:'Dahlia imperialis',points:2},
 {key:'acorn',name:'Bellota de roble',points:4},
 {key:'chusquea',name:'Chusquea',points:5}
];
''')
replace("const txt='+'+points,big=points>=8;", "const txt='+'+points,big=points>=4;")
replace(" {name:'restaurant',x:95,y:313,s:.68,w:250,h:150,smoke:{x:63,y:-134}}\n];",
        " {name:'restaurant',x:95,y:313,s:.68,w:250,h:150,smoke:{x:63,y:-134}},\n // mirador del páramo (mismas coordenadas que MIRADOR): meta del último capítulo\n {name:'mirador',x:2046,y:452,s:1,w:150,h:112,smoke:null}\n];")
replace("tickAmbience(elapsed);tickEngines(elapsed);", "tickAmbience(elapsed);tickEngines(elapsed);tickBiomeAmbience(elapsed);")
replace("guideButton.addEventListener('click',()=>{\n  showGuides=!showGuides;\n  guideButton.setAttribute('aria-pressed',String(showGuides));guideButton.textContent=showGuides?'Trazado: sí':'Trazado: no';\n});\n", "")
replace("let nextId=1, paused=false, showGuides=false;", "let nextId=1, paused=false;")
remove_between('const MISSIONS=[', 'let mission=null,missionDone=false;\n', True)
facts_old = between('const FACTS=[', '];\n', True)
replace(facts_old, '''const FACTS=[
 'La danta es la «jardinera del bosque»: camina mucho cada día y las semillas que come brotan lejos, donde las deja.',
 'La danta centroamericana, o danta de Baird, vive desde el sur de México hasta el noroeste de Colombia y está en peligro de extinción.',
 'Las dantas son excelentes nadadoras y les encanta bañarse.',
 'Las personas guardaparques cuidan los bosques y la vida silvestre de Costa Rica; por eso su patrulla aparece en el juego.',
 'La danta tiene muy buen olfato y una trompa pequeña y flexible con la que agarra hojas y frutos.',
 'Aunque es grande, la danta corre rápido y se mete entre el monte cuando se siente amenazada.',
 'El territorio de una danta puede medir más de 100 hectáreas: más de 100 canchas de fútbol.',
 'Las crías de danta nacen con rayas y manchas claras que las esconden entre las hojas.',
 'En San Gerardo de Dota las dantas se dejan ver entre los árboles: míralas con calma, de lejos, sin tocarlas y sin darles comida.',
 'En el Cerro de la Muerte la carretera Interamericana sube a más de 3 300 metros: es su punto más alto en Costa Rica.',
 'La turbera guarda el agua de la lluvia como una esponja y la suelta poco a poco: de estas montañas nacen muchos ríos.',
 'Los robles del Cerro viven cientos de años; en sus ramas crecen musgos, bromelias y orquídeas.',
 'En la Ruta 2 no hay pasos de fauna: por eso quienes manejan deben ir despacio y con mucha atención.'
];
''')
# accesorios: chonete en lugar del sombrerito (se conserva lo comprado)
replace(" {key:'coffee',name:'Sombrerito',need:400},", " {key:'chonete',name:'Chonete',need:400},")
replace(" coffee:{cx:15,cy:-42,w:38,rot:-.05,mirror:false},", " chonete:{cx:16,cy:-41.5,w:44,rot:-.06,mirror:false},")
replace(" try{storedOwned=JSON.parse(localStorage.getItem('danta.owned.v1')||'null')}catch{}\n",
        " try{storedOwned=JSON.parse(localStorage.getItem('danta.owned.v1')||'null')}catch{}\n if(Array.isArray(storedOwned))storedOwned=storedOwned.map(k=>k==='coffee'?'chonete':k); // el sombrerito comprado pasa a ser el chonete\n")
replace(" try{const a=localStorage.getItem('danta.accessory.v1');if(ACCESSORIES.some(x=>x.key===a)&&isOwned(a))accessory=a;}catch{}",
        " try{let a=localStorage.getItem('danta.accessory.v1');if(a==='coffee')a='chonete';if(ACCESSORIES.some(x=>x.key===a)&&isOwned(a))accessory=a;}catch{}")
replace(" if(gameReady){if(intro){resetRound(true);setPaused(true);}else{handleRestart();setPaused(true);}} // al cambiar de modo, la nueva partida espera en el menú de pausa",
        " if(gameReady){if(intro){resetRound(true);setPaused(true);}else{startFrom(freeRoam?7:chapter);setPaused(true);}} // al cambiar de modo, el capítulo empieza de nuevo y espera en el menú de pausa")
replace("announce(kidsMode?'Modo peques activado: corazones, tráfico más lento y un pizote amable en lugar de cazador.':'Modo peques desactivado.');",
        "announce(kidsMode?'Modo peques activado: corazones, tráfico más lento y un pizote curioso en lugar del cazador.':'Modo aventura activado.');")
replace("restartGameButton.addEventListener('click',handleRestart);", "restartGameButton.addEventListener('click',()=>startFrom(freeRoam?7:chapter)); // sigue desde el capítulo donde iba")
replace("const gestureHeld={up:false,down:false,left:false,right:false};\n", "")
remove_between('// Gestos sobre el paisaje: arrastrar para caminar. Al soltar se detiene.', '// ===== Vista de revisión #arte')
replace("window.visualViewport?.addEventListener('resize',resize,{passive:true});\nresize();\n", "window.visualViewport?.addEventListener('resize',resize,{passive:true});\n")
replace("const TOUR_DOOR_T=.35,TOUR_STAGGER=.3,TOUR_FADE=.25;\n", "")
remove_between('// Escenas de celebración por cambio de nivel:', 'function drawParkedCar(c){')
remove_between(' aim(g){', ' alert(g){')
replace("  car.turbo=!sinac&&Math.random()<(type.key==='moto'?.45:.22);",
        "  car.careful=!sinac&&Math.random()<(kidsMode?.5:.26); // conductor atento: frena si ve a la danta en la calzada\n  car.turbo=!sinac&&!car.careful&&Math.random()<(type.key==='moto'?.4:.18);")
replace("  // Vehículo \"turbo\": si ve a la danta sobre la calzada, acelera en picado.", "  // Vehículo con prisa: si la danta está en la calzada no frena, acelera y toca la bocina.")
# lámina de revisión del arte: sin la pose de apuntar ni los globos de mira y mordida
replace("['alert','alerta'],['aim','apunta'],['startled','asustado']", "['alert','alerta'],['startled','asustado']")
replace("[['alert','aviso'],['bite','mordida'],['aim','mira'],['hunger','hambre']]", "[['alert','aviso'],['bark','ladrido'],['hunger','hambre'],['hide','escondite']]")
replace(".then(()=>{textSprites.clear();", ".then(()=>{textSprites.clear();mapArt=null;")
replace("drawIcon(n,x,y-10,30);label(n,x,y+8);x+=58;}", "drawIcon(n,x,y-10,28);label(n,x,y+8);x+=47;}")
replace("{drawIcon(n,x,y-10,34);label(n.replace(/^[a-z]+_/,''),x,y+8);x+=62;}", "{drawIcon(n,x,y-10,30);label(n.replace(/^[a-z]+_/,''),x,y+8);x+=50;}")
replace("// ===== Encuentros amistosos: bus de turistas fotógrafos y visitante con sándwich =====\n// Escenas educativas inspiradas en San Gerardo de Dota: mirar de lejos y nunca dar comida humana.\n// Tiempos de la bajada/subida de turistas: puerta, intervalo entre personas y fundido.\n",
        "// ===== Personajes amistosos: los usan las escenas de capítulo (ver «Escenas de capítulo») =====\n")

replace("y=side>0?Math.max(y,edge):Math.min(y,edge);y=clamp(y,185,IMAGE_H-38);", "y=side>0?Math.max(y,edge):Math.min(y,edge);y=clamp(y,WALK.y0,IMAGE_H-38);")
replace("'use strict';\n", """'use strict';
// Huellas de Danta · versión 9 (aventura de exploración por el Cerro de la Muerte).
// La base (danta, tráfico, sonido, arte) viene de la versión 8. Lo nuevo está al final, en los bloques «v9»:
// mundo explorable y ecosistemas, capítulos y misiones, escenas de capítulo, encuentro sin violencia,
// actividades (charcas, basura, neblina, álbum), palanca táctil, mapa y menú.
""")
# textos según el sexo elegido: {femenino|masculino} se resuelve en los puntos por donde pasa todo texto visible
replace("function announce(message){ liveEl.textContent = message; }",
        """// Sexo de la danta ('f' hembra, 'm' macho). No cambia el dibujo (macho y hembra se ven casi iguales): cambia el texto.
let dantaSex=(()=>{try{return localStorage.getItem('danta.sex.v1')==='m'?'m':'f'}catch{return 'f'}})();
// «{la danta|el danto}» → la primera forma si es hembra, la segunda si es macho.
function gx(text){return typeof text==='string'&&text.includes('{')?text.replace(/\\{([^{}|]*)\\|([^{}|]*)\\}/g,(m,f,ma)=>dantaSex==='m'?ma:f):text;}
function announce(message){ liveEl.textContent = gx(message); }""")
replace("function setText(el,value){if(el.textContent!==value)el.textContent=value;}", "function setText(el,value){value=gx(value);if(el.textContent!==value)el.textContent=value;}")
replace(" const tx=document.createElement('span');tx.textContent=message;info.appendChild(tx);", " const tx=document.createElement('span');tx.textContent=gx(message);info.appendChild(tx);")
replace("function spawnFloatText(x,y,text,tone='info'){particles.push({x,y,vx:0,vy:reducedMotion?0:-26,life:0,max:1.25,kind:'text',text,color:", "function spawnFloatText(x,y,text,tone='info'){particles.push({x,y,vx:0,vy:reducedMotion?0:-26,life:0,max:1.25,kind:'text',text:gx(text),color:")
replace("'La patrulla de guardaparques detiene el tránsito en ambos sentidos para que la danta cruce.'", "'La patrulla de guardaparques detiene el tránsito en ambos sentidos para que {la danta|el danto} cruce.'")
replace("'La patrulla de guardaparques detiene el tránsito en ambos sentidos. La danta puede cruzar.'", "'La patrulla de guardaparques detiene el tránsito en ambos sentidos. {La danta|El danto} puede cruzar.'")
replace("'Modo peques activado: corazones, tráfico más lento y un pizote curioso en lugar del cazador.':'Modo aventura activado.'", "'Nivel peques activado: corazones, tráfico más lento y un pizote curioso en lugar del cazador.':'Nivel para grandes activado.'")
replace("startFrom(freeRoam?7:chapter);setPaused(true);}} // al cambiar de modo", "startFrom(freeRoam?7:chapter);setPaused(true);}} // al cambiar de nivel")
for name in ['laneAt', 'lighten']:
    remove_fn(name)
replace("const IMAGE_W = 2336, BASE_H = 784, IMAGE_H = BASE_H + 373, HALF_W = 1168;", "const IMAGE_W = 2336, BASE_H = 784, IMAGE_H = BASE_H + 373;")
replace("// Cazador: «¡Ey!» al aparecer y al apuntar, «¡Uy!» cuando llega la patrulla.", "// Cazador: «¡Ey!» al aparecer y al ver a la danta, «¡Uy!» cuando llega la patrulla.")
replace("patrolRetry:0,retreatTime:0,shot:null,encounters:0,pendingPatrol:false", "patrolRetry:0,retreatTime:0,encounters:0,pendingPatrol:false", 2)
replace("// Aviso con icono dibujado (sin emoji). Se coloca encima de la cruceta (vertical) o entre los botones\n// inferiores (horizontal); si ahí taparía a la danta, sube bajo el marcador.\n",
        "// Aviso con icono dibujado (sin emoji). Su lugar lo decide placeToast: bajo el marcador o, si taparía a la danta, abajo.\n")
# ---------------------------------------------------------------- arte: fuera la pose de apuntar; chonete nuevo
lines = src.split('\n')
ci = [i for i, l in enumerate(lines) if l.startswith('const CHAR_ART={')]
assert len(ci) == 1
art = json.loads(lines[ci[0]][len('const CHAR_ART='):].rstrip(';'))
del art['hunter_aim']
del art['acc_coffee']
# En nueve curvas del original se perdió el espacio antes de una coordenada cero.
# Algunos motores de Canvas rechazan el trazado entero si falta un valor.
for sprite, index, old, new in [
    ('danto', 0, 'C2900 298-1 307 3', 'C290 0 298-1 307 3'),
    ('dog_alert', 0, 'C1520 162 2 171 7', 'C152 0 162 2 171 7'),
    ('dog_alert', 9, 'C1530 162 2 171 7', 'C153 0 162 2 171 7'),
    ('dog_alert', 28, 'C1530 162 2 171 7', 'C153 0 162 2 171 7'),
    ('dog_sit', 34, 'C1140 123 0 131 4', 'C114 0 123 0 131 4'),
    ('veh_sedan', 17, 'C1160 1320 143 4', 'C116 0 132 0 143 4'),
    ('veh_car_red', 24, 'C63 3 720 81 2', 'C63 3 72 0 81 2'),
    ('veh_car_purple', 12, 'C2 820 73 2 63', 'C2 82 0 73 2 63'),
    ('food_dahlia', 0, 'C144 6 1560 169 2', 'C144 6 156 0 169 2'),
]:
    path = art[sprite]['p'][index]
    path[1] = sub1(path[1], old, new)
INK, CREAM, SHADE, STITCH, BAND = '#392D3F', '#F8F1E2', '#E4D9C3', '#CDBFA2', '#E2CDA6'
art['acc_chonete'] = {'w': 210, 'h': 130, 'ax': 105, 'ay': 65, 'p': [
 [INK, 'M6 91C6 68 58 55 105 55C152 55 204 68 204 91C204 96 201 101 196 105C190 115 150 124 105 124C60 124 20 115 14 105C9 101 6 96 6 91Z'],
 [CREAM, 'M11 91C11 72 61 60 105 60C149 60 199 72 199 91C199 95 196 99 192 102C184 111 146 119 105 119C64 119 26 111 18 102C14 99 11 95 11 91Z'],
 [SHADE, 'M12 95C26 108 66 114 105 114C144 114 184 108 198 95C196 99 194 101 192 102C184 111 146 119 105 119C64 119 26 111 18 102C16 101 14 99 12 95Z'],
 [STITCH, 'M26 92C34 76 72 68 105 68C138 68 176 76 184 92C172 80 138 72 105 72C72 72 38 80 26 92Z'],
 [STITCH, 'M40 102C58 108 82 110 105 110C128 110 152 108 170 102C152 106 128 107.5 105 107.5C82 107.5 58 106 40 102Z'],
 [INK, 'M50 86C46 44 68 10 105 10C142 10 164 44 160 86C142 96 68 96 50 86Z'],
 [CREAM, 'M55 83C52 46 72 15 105 15C138 15 158 46 155 83C138 91 72 91 55 83Z'],
 [SHADE, 'M128 20C147 33 157 58 155 83C148 86 140 88 131 89C140 66 140 40 128 20Z'],
 [BAND, 'M55 71C74 80 136 80 155 71C155 75 155 79 155 83C138 91 72 91 55 83C55 79 55 75 55 71Z'],
 [INK, 'M54 69C74 78 136 78 156 69L156 73C136 82 74 82 54 73Z'],
 [INK, 'M90 27C98 22 112 22 121 28C112 25.5 99 25.5 90 30Z'],
 ['rgba(255,255,255,.75)', 'M69 38C72 30 78 24 86 21C82 27 78 34 77 42Z'],
]}
lines[ci[0]] = 'const CHAR_ART=' + json.dumps(art, ensure_ascii=False, separators=(',', ':')) + ';'
src = '\n'.join(lines)

# ---------------------------------------------------------------- módulos nuevos
def fill(text):
    for k, v in ORIG.items():
        tag = f'/*@@ORIG:{k}@@*/\n'
        if tag in text:
            text = text.replace(tag, v)
    assert '@@ORIG' not in text
    return text
modules = '\n'.join(fill(mod(n)) for n in ['10_world.js', '20_landscape.js', '30_game.js', '40_cine.js', '50_encounter.js', '60_extras.js', '70_ui.js', '80_audio.js', '90_loop.js'])
marker = '// Audio de «Pasitos entre el bosque» (MP3 mono 112 kbps, 72 s), incrustado para que el juego funcione sin conexión.'
replace(marker, modules + '\n' + marker)

# v9.2: empezar de cero desde la portada pide un segundo toque cuando hay una partida guardada
replace("resumeButton.addEventListener('click',()=>setPaused(false));","resumeButton.addEventListener('click',()=>{if(guardOverwrite(resumeButton))return;setPaused(false);});")

# v9.2: las patas caminan aunque el teléfono tenga «reducir animaciones»; solo se apagan con Gestos: desactivados
replace("const enabled=dantaMotionEnabled()&&player.alive&&healthState.stun<=0;","const enabled=gestureMode!=='off'&&player.alive&&healthState.stun<=0;")
replace("const target=enabled?clamp(speed/110,0,1):0;","const target=enabled?clamp(speed/80,0,1):0;")
replace("if(!dantaMotionEnabled()||!player.alive)return;\n const frame=getGaitFrame();","if(gestureMode==='off'||!player.alive)return;\n const frame=getGaitFrame();")
replace("if(gaitFrames.size>32)","if(gaitFrames.size>96)")
