import flow from './t_flow3.mjs';
export default async function(page,shot){ await page.click('#modeKids'); await page.waitForTimeout(300); await page.click('#sexM'); await page.waitForTimeout(200); await flow(page,shot);
 console.log(JSON.stringify(await page.evaluate(()=>({kidsMode,sex:dantaSex,title:overlayTitle.textContent,saved:JSON.parse(localStorage.getItem('danta.run.v1')||'{}').free})))); }
