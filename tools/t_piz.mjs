export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#modeKids'); await page.waitForTimeout(300);
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  await ev(()=>{tut.step=-1;chapter=3;startChapter(false);preview.active=false;player.x=700;player.y=700;updateCamera(0,true);encounter.nextAt=0;
    window.__fast=setInterval(()=>{if(!paused&&!gameOver&&!cine.active){healthState.sinceMeal=0;for(let i=0;i<4;i++)update(1/60);}},16);});
  let log=[];
  for(let i=0;i<80;i++){await page.waitForTimeout(250);const s=await ev(()=>({p:encounter.phase,piz:!!encounter.pizote,got:encounter.pizote?!!encounter.pizote.got:false,hint:encounterHint.textContent}));log.push(`${s.p}/${s.piz?'pizote':'-'}${s.got?'(robó)':''}`);if(i===16)await shot('piz');if(s.p==='idle'&&i>10)break;}
  console.log('pizote',[...new Set(log)].join(' → '));
  console.log(JSON.stringify(await ev(()=>({gameOver,hearts:healthState.value,album:album.includes('pizote'),foods:edibleFlowers.length}))));
}
