// ===== Sonido v9: efectos nuevos, ambiente por ecosistema y percusión que crece con los capítulos =====
function sfxSplash(){noiseBurst(.22,'lowpass',1400,.7,.11);sweep(520,180,.2,'sine',.04,.02);noiseBurst(.12,'bandpass',2600,1.2,.05,.08);}
// Susto: ladrido cercano y un quejido corto (no hay mordida).
function sfxScare(){noiseBurst(.09,'bandpass',950,2.5,.17);sweep(540,250,.1,'sawtooth',.08);voice('a',400,250,.11,.2);sweep(700,420,.16,'triangle',.05,.14);}
function sfxYuck(){sweep(300,140,.22,'sawtooth',.045);sweep(200,110,.26,'triangle',.05,.12);}
function sfxSticker(){[1047,1319,1568,2093].forEach((f,i)=>marimbaSfx(f,i*.07,.3,.06));}
// Ranita de la turbera y jilguero del robledal (notas aflautadas y lentas), solo como ambiente.
function sfxFrog(){const f=rand(1500,1900);for(let i=0;i<2;i++){sweep(f,f*1.28,.05,'sine',.012,i*.11,ambGain);}}
function sfxJilguero(){const base=rand(1900,2300);[1,1.335,1.189,1.498].forEach((k,i)=>{note(base*k,i*.34,.26,'sine',.011,ambGain);note(base*k*2.01,i*.34,.12,'sine',.003,ambGain);});}
let frogT=2,jilgueroT=7;
function tickBiomeAmbience(dt){
 if(!audioCtx||!soundOn||!sfxOn||!gameReady||paused||gameOver||cine.active||!overlay.hidden||document.hidden)return;
 const night=musicNight();
 if(place.biome==='turba'){frogT-=dt;if(frogT<=0){frogT=rand(1.1,3.2)*(night>.4?.6:1);sfxFrog();}}
 if(place.biome==='roble'&&night<.3){jilgueroT-=dt;if(jilgueroT<=0){jilgueroT=rand(9,17);sfxJilguero();}}
}
// Percusión sobre la pista grabada (120 pulsos por minuto, compás de 3/4): se suma al avanzar los capítulos.
// Capítulos 1–2: solo la pista; 3–4: maraca en los tiempos 2 y 3; 5–6 y vida libre: además bombo suave en el 1.
let trackT0=0,trackBeat=0;
function drum(t,vol,high=false){
 try{
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type='sine';o.frequency.setValueAtTime(high?150:104,t);o.frequency.exponentialRampToValueAtTime(high?92:52,t+.12);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.24);
  o.connect(g).connect(musicGain);o.start(t);o.stop(t+.28);
 }catch{/* audio opcional */}
}
function scheduleTrackLayers(mode,audible){
 if(!trackSrc)return;
 const beat=(trackLoop[1]-trackLoop[0])/144,now=audioCtx.currentTime,t0=trackT0+.015;
 let n=Math.max(trackBeat,Math.ceil((now+.03-t0)/beat));
 for(;t0+n*beat<now+.5;n++){
  if(!audible||mode==='menu'||cine.active)continue;
  const t=t0+n*beat,pos=((n%3)+3)%3,bar=Math.floor(n/3),lvl=freeRoam?6:chapter,soft=1-.4*musicNight();
  if(mode==='tense'){bassNote(pos===0?110:98,t,.16,.05);continue;} // pulso grave mientras anda cerca el cazador
  if(lvl>=3&&pos!==0)shaker(t,(pos===1?.012:.008)*soft);
  if(lvl>=5&&pos===0)drum(t,.085*soft);
  if(lvl>=6&&pos===2&&bar%2===1)drum(t,.05*soft,true);
 }
 trackBeat=n;
}
