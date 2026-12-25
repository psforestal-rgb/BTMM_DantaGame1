export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#resumeGame'); await page.waitForTimeout(500);
  await ev(()=>{tut.step=-1;});
  // 1. golpe de vehículo real: la danta parada en la calzada, sin escudo
  await ev(()=>{chapter=4;startChapter(false);preview.active=false;const r=roadNear(700);player.x=700;player.y=r.y+8;player.shield=0;updateCamera(0,true);
    window.__fast=setInterval(()=>{if(!paused&&!gameOver&&!cine.active){for(let i=0;i<5;i++){const r=roadNear(700);player.x=700;player.y=r.y+8;update(1/60);}}},16);});
  let hits=[];
  for(let i=0;i<40;i++){await page.waitForTimeout(300);const s=await ev(()=>({h:healthState.value,over:gameOver,y:cars.filter(c=>c.yielding).length,n:cars.length}));hits.push(s.h);if(s.over)break;}
  console.log('salud en calzada',[...new Set(hits)].join(' > '),'| fin:',await ev(()=>gameOver+' '+healthState.reason));
  await ev(()=>clearInterval(window.__fast));
  await shot('1hit');
  await ev(()=>{healthState.value=100;syncHealth();});
  // 2. susto del perro: cazador activo, danta quieta en claro
  await ev(()=>{preview.active=false;chapter=3;player.x=900;player.y=700;updateCamera(0,true);encounter.nextAt=0;
    window.__fast=setInterval(()=>{if(!paused&&!gameOver&&!cine.active){healthState.sinceMeal=0;for(let i=0;i<4;i++)update(1/60);}},16);});
  let log=[];
  for(let i=0;i<60;i++){await page.waitForTimeout(250);const s=await ev(()=>({p:encounter.phase,h:healthState.value,d:encounter.dog?encounter.dog.state:'-',a:encounter.hunter?+(encounter.hunter.alert||0).toFixed(1):0,stun:healthState.stun>0}));log.push(`${s.p}/${s.d}/${s.h}${s.stun?'*':''}`);if(s.p==='idle'&&i>10)break;}
  console.log('encuentro',[...new Set(log)].join(' → '));
  await ev(()=>clearInterval(window.__fast));
  console.log(JSON.stringify(await ev(()=>({gameOver,health:healthState.value,clean:runStats.cleanEscapes}))));
}
