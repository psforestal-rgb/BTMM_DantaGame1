import flow from './t_flow.mjs';
export default async function(page,shot){
  await page.click('#modeKids'); await page.waitForTimeout(300);
  await page.evaluate(()=>{window.__enc=[];setInterval(()=>{if(typeof encounter!=='undefined'&&encounter.pizote&&!window.__enc.length)window.__enc.push('pizote '+encounter.phase);},200);});
  await flow(page,shot);
  console.log('kids',JSON.stringify(await page.evaluate(()=>({kidsMode,enc:window.__enc,hearts:healthState.value,encounters:encounter.encounters}))));
}
