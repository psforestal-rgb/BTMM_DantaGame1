export default async function(page){console.log(JSON.stringify(await page.evaluate(()=>FOOD_SITES.reduce((a,s)=>(a[s.kind]=(a[s.kind]||0)+1,a),{}))));}
