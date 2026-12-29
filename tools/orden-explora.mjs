// Orden de las versiones en cada ronda de una comparación. Con dos versiones alterna A-B y B-A.
export function ordenRonda(versiones,i){
 const n=versiones.length,fila=versiones.map((_,j)=>versiones[(i+j)%n]);
 return Math.floor(i/n)%2?fila.reverse():fila
}

// Comprueba que en cada modo de caché cada versión empiece la misma cantidad de rondas.
export function revisarOrden(orden,nombres){
 const errores=[],cuenta={};
 for(const o of orden){
  const c=cuenta[o.modo]??=Object.fromEntries(nombres.map(n=>[n,0]));
  if(o.versiones.length!==nombres.length||new Set(o.versiones).size!==nombres.length||!o.versiones.every(v=>nombres.includes(v)))errores.push(`ronda ${o.corrida} de ${o.modo} incompleta`);
  c[o.versiones[0]]++
 }
 if(!orden.length)errores.push('no hay rondas');
 for(const [modo,c] of Object.entries(cuenta)){
  const v=Object.values(c);
  if(Math.max(...v)-Math.min(...v)>1)errores.push(`${modo}: orden desparejo ${JSON.stringify(c)}`)
 }
 return {errores,cuenta}
}

if(process.argv[1]?.endsWith('orden-explora.mjs')){
 const {readFileSync}=await import('node:fs');
 const d=JSON.parse(readFileSync(process.argv[2],'utf8'));
 const nombres=d.orden?.[0]?.versiones||[];
 const r=revisarOrden(d.orden||[],nombres);
 console.log(JSON.stringify(r));
 process.exitCode=r.errores.length?1:0
}
