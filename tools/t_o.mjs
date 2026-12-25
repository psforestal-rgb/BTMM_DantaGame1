export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  const b=await page.$('#resumeGame')||await page.$('#startGame'); 
  console.log(await ev(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+':'+b.textContent.trim()).join(' | ')));
  await ev(()=>{try{setPaused(false)}catch(e){console.log(e)}});
  await page.waitForTimeout(600);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  for(let i=0;i<6;i++){
    const p=await ev(()=>({x:player.x*imageScale+imageLeft,y:player.y*imageScale+imageTop}));
    await page.screenshot({path:`shots/gaito_${i}.png`,clip:{x:Math.max(0,p.x-70),y:Math.max(0,p.y-90),width:140,height:120}});
    await page.waitForTimeout(90);
  }
  console.log(JSON.stringify(await ev(()=>({imageScale,ps:player.scale,w:dantaGait.weight}))));
}
