export default async function(page,shot){
  const ev=(f,a)=>page.evaluate(f,a);
  await page.emulateMedia({reducedMotion:'reduce'}); await page.waitForTimeout(200);
  await page.click('#resumeGame'); await page.waitForTimeout(600);
  await ev(()=>{tut.step=-1;preview.active=false;});
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(700);
  console.log(JSON.stringify(await ev(()=>({reducedMotion,w:+dantaGait.weight.toFixed(2),frame:!!getGaitFrame()}))));
}
