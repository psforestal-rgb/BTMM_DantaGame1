// Partida completa con un «robot» que camina hacia el objetivo de la misión, a velocidad acelerada.
export default async function(page,shot){
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  await page.evaluate(()=>{
    window.__log=[];window.__chap=0;
    const SPEED=+(new URLSearchParams(location.search).get('speed')||8);
    window.__bot=setInterval(()=>{
      if(paused||gameOver)return;
      for(let i=0;i<SPEED;i++){
        if(!cine.active){
          player.shield=Math.max(player.shield,.5);healthState.sinceMeal=0; // prueba de flujo: sin daño
          const t=missionTarget();
          if(t){const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy)||1;stick.active=true;stick.ax=dx/d;stick.ay=dy/d;}
          else{stick.active=true;stick.ax=Math.cos(playTime*.7);stick.ay=Math.sin(playTime*.9)*.6;}
        }
        update(1/60);
      }
      const tag=(freeRoam?'libre':'cap'+chapter)+(cine.active?'+cine:'+cine.key:'');
      if(tag!==window.__chap){window.__chap=tag;window.__log.push([playTime.toFixed(1),tag,Math.round(player.x),Math.round(player.y),score]);}
    },16);
  });
  const seen=new Set();let lastLog=0;
  for(let i=0;i<220;i++){
    await page.waitForTimeout(400);
    const st=await page.evaluate(()=>({tag:window.__chap,log:window.__log,paused,gameOver,free:freeRoam,over:!overlay.hidden,title:overlayTitle.textContent,biome:place.biome,album:album.length}));
    if(st.log.length>lastLog){for(const l of st.log.slice(lastLog))console.log('EV',JSON.stringify(l));lastLog=st.log.length;}
    const key=st.tag+'|'+st.biome;
    if(!seen.has(st.tag)&&!String(st.tag).includes('cine')){seen.add(st.tag);await shot('f_'+st.tag);}
    if(st.over){console.log('OVERLAY',st.title,'album',st.album);await shot('f_overlay');break;}
  }
  await page.evaluate(()=>clearInterval(window.__bot));
}
