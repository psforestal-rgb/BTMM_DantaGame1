export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.click('#resumeGame'); await page.waitForTimeout(600);
  await ev(()=>{tut.step=-1;preview.active=false;});
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  for(let i=0;i<6;i++){
    const p=await ev(()=>({x:player.x*imageScale+imageLeft,y:player.y*imageScale+imageTop,s:imageScale*player.scale}));
    await page.screenshot({path:`shots/gait_${i}.png`,clip:{x:p.x-70,y:p.y-90,width:140,height:120}});
    await page.waitForTimeout(90);
  }
  console.log(JSON.stringify(await ev(()=>({imageScale,ps:player.scale,sprite:[dantaSprite.canvas.width,dantaSprite.canvas.height]}))));
}
