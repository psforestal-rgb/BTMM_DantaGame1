// Aventura completa con el robot (pasos incluidos): mide el tiempo de juego por capítulo, sin contar escenas.
export default async function(page,shot){
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  await page.evaluate(()=>{
    window.__log=[];window.__tag='';window.__t={};
    window.__bot=setInterval(()=>{
      if(paused||gameOver)return;
      for(let i=0;i<8;i++){
        if(!cine.active&&!preview.active){
          player.shield=Math.max(player.shield,.5);healthState.sinceMeal=0;
          const t=missionTarget();
          if(t){const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy)||1;stick.active=true;if(d>6){stick.ax=dx/d;stick.ay=dy/d;}else{stick.ax=stick.ay=0;}}
          else{stick.active=true;stick.ax=Math.cos(playTime*.7);stick.ay=Math.sin(playTime*.9)*.6;}
          const key=freeRoam?'libre':'cap'+chapter;window.__t[key]=(window.__t[key]||0)+1/60;
        }else if(cine.active){skipCine();}
        update(1/60);
      }
      const tag=(freeRoam?'libre':'cap'+chapter+'.'+(chapStep+1));
      if(tag!==window.__tag){window.__tag=tag;window.__log.push([playTime.toFixed(1),tag,score]);}
    },16);
  });
  let last=0;
  for(let i=0;i<400;i++){
    await page.waitForTimeout(400);
    const st=await page.evaluate(()=>({log:window.__log,over:!overlay.hidden,title:overlayTitle.textContent,t:window.__t}));
    if(st.log.length>last){for(const l of st.log.slice(last))console.log('EV',JSON.stringify(l));last=st.log.length;}
    if(st.over){console.log('OVERLAY',st.title);console.log('segundos de juego por capítulo (robot):',JSON.stringify(Object.fromEntries(Object.entries(st.t).map(([k,v])=>[k,Math.round(v)]))));break;}
  }
  await page.evaluate(()=>clearInterval(window.__bot));
}
