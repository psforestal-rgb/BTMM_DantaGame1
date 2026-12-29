// Compara dos capturas de un recorrido. Los fallos de la prueba se separan de las diferencias de píxeles.
// Cada lado es {fotos:[[etiqueta,huella]],errores:[],sinRed:n}.
// secundaria(etiqueta) marca capturas cuyo conjunto depende del estado, como las teselas. En el control solo se
// comparan las comunes; fuera del control deben coincidir.
export function compararCuadros(A,B,{control=false,requeridas=[],secundaria=()=>false}={}){
 const fallas=[],diferencias=[];
 const leer=(lado,nombre)=>{
  const m=new Map();
  if(!lado||!Array.isArray(lado.fotos)){fallas.push(nombre+': falta la captura');return m}
  if(!Array.isArray(lado.errores))fallas.push(nombre+': no se registraron los errores');
  else for(const e of lado.errores)fallas.push(nombre+': error de página '+e);
  if(!(lado.sinRed>0))fallas.push(nombre+': no se reprodujo la pérdida de red');
  if(!lado.fotos.length)fallas.push(nombre+': captura vacía');
  for(const f of lado.fotos){
   const [n,h]=Array.isArray(f)?f:[];
   if(typeof n!=='string'||!n||typeof h!=='string'||!h){fallas.push(nombre+': cuadro inválido');continue}
   if(m.has(n))fallas.push(nombre+': etiqueta repetida '+n);
   m.set(n,h)
  }
  for(const n of requeridas)if(!m.has(n))fallas.push(nombre+': falta '+n);
  return m
 };
 const a=leer(A,'base'),b=leer(B,'candidata');
 for(const [n,h] of a){
  if(!b.has(n)){if(!(control&&secundaria(n)))fallas.push('candidata: falta '+n)}
  else if(b.get(n)!==h)diferencias.push(n)
 }
 for(const n of b.keys())if(!a.has(n)&&!(control&&secundaria(n)))fallas.push('base: falta '+n);
 const ok=!fallas.length&&(control?diferencias.length>0:diferencias.length===0);
 return {ok,fallas,diferencias,total:a.size}
}
