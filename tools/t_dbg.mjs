export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#resumeGame'); await page.waitForTimeout(400);
  await ev(()=>{tut.step=-1;chapter=3;startChapter(false);chapStep=1;newChapStats();preview.active=false;
    window.__bot=setInterval(()=>{if(paused||gameOver)return;for(let i=0;i<8;i++){if(!cine.active&&!preview.active){player.shield=Math.max(player.shield,.5);healthState.sinceMeal=0;const t=missionTarget();if(t){const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy)||1;stick.active=true;if(d>6){stick.ax=dx/d;stick.ay=dy/d;}else{stick.ax=stick.ay=0;}}}update(1/60);}},16);});
  for(let i=0;i<8;i++){await page.waitForTimeout(700);
    console.log(JSON.stringify(await ev(()=>{const t=missionTarget();return {step:chapStep,x:Math.round(player.x),y:Math.round(player.y),t:t&&[Math.round(t.x),Math.round(t.y),t.icon],rush:chapStats.rush,prev:preview.active,pool:!!bath.pool,vx:Math.round(player.vx),stun:healthState.stun,bathS:chapStats.bath,bt:+bath.t.toFixed(1),counted:bath.counted,last:bath.last?Math.round(bath.last.x):null,inp:[+stick.ax.toFixed(2),+stick.ay.toFixed(2)]};})));}
  await shot('dbg');
}
