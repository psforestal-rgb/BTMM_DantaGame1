export default async function(page,shot){
  await page.click('#resumeGame'); await page.waitForTimeout(600);
  console.log(JSON.stringify(await page.evaluate(()=>({kinds:FOOD_SITES.reduce((a,s)=>(a[s.kind]=(a[s.kind]||0)+1,a),{}),oaks:SCENERY.filter(s=>s.oak).length}))));
  const key=process.env.SCENE||'turistas', times=(process.env.TIMES||'2.2,5,9').split(',').map(Number);
  await page.evaluate(k=>startCine(k,()=>{window.__done=true;}),key);
  let last=0;
  for(const t of times){ await page.waitForTimeout((t-last)*1000); last=t; await shot(key+'_'+String(t).replace('.','_')); }
  await page.waitForTimeout(600);
}
