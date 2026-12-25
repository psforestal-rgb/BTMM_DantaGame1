export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#resumeGame'); await page.waitForTimeout(600);
  await ev(()=>{tut.step=-1;preview.active=false;});
  console.log(JSON.stringify(await ev(()=>({gestureMode,reducedMotion,en:dantaMotionEnabled(),alive:player.alive,stun:healthState.stun}))));
  // palanca táctil
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:300,y:300,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:360,y:300,id:1}]});
  for(let i=0;i<5;i++){await page.waitForTimeout(250);console.log('stick',JSON.stringify(await ev(()=>({a:stick.active,ax:stick.ax,vx:Math.round(player.vx),w:+dantaGait.weight.toFixed(2),ph:+dantaGait.phase.toFixed(2),frame:!!getGaitFrame(),prev:preview.active,paused}))));}
  await shot('gait');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.keyboard.down('ArrowRight');
  for(let i=0;i<3;i++){await page.waitForTimeout(250);console.log('key',JSON.stringify(await ev(()=>({vx:Math.round(player.vx),w:+dantaGait.weight.toFixed(2),frame:!!getGaitFrame()}))));}
}
