export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  await ev(()=>{tut.step=-1;chapter=3;startChapter(false);preview.active=false;player.x=900;player.y=700;updateCamera(0,true);encounter.nextAt=0;
    window.__fast=setInterval(()=>{if(!paused&&!gameOver&&!cine.active){healthState.sinceMeal=0;for(let i=0;i<4;i++)update(1/60);}},16);});
  let log=[];
  for(let i=0;i<80;i++){await page.waitForTimeout(250);const s=await ev(()=>({p:encounter.phase,h:healthState.value,d:encounter.dog?encounter.dog.state:'-',stun:healthState.stun>0}));log.push(`${s.p}/${s.d}/${s.h}${s.stun?'*':''}`);if(i===14)await shot('enc');if(s.p==='idle'&&i>10)break;}
  console.log('encuentro',[...new Set(log)].join(' → '));
  await ev(()=>clearInterval(window.__fast));
  console.log(JSON.stringify(await ev(()=>({gameOver,health:healthState.value,clean:runStats.cleanEscapes,next:Math.round(encounter.nextAt)}))));
}
