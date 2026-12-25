/* Pruebas de reglas sin dependencias externas. Se ejecutan con node --test tools/explora.test.mjs. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import vm from 'node:vm';
const dir=process.env.EXPLORA_DIR||fileURLToPath(new URL('../explora/',import.meta.url));
function mundo(W,H,datos={}){
 const listeners={},nodemap={};
 function el(id){
  return {id,clientWidth:W,clientHeight:H,style:{},classList:{add(){},remove(){}},getContext:()=>({setTransform(){}}),setAttribute(){},addEventListener(k,v){listeners[k]=v},appendChild(){},focus(){},open:false}
 }
 const ctx=vm.createContext({document:{getElementById:id=>nodemap[id]??=el(id),createElement:el,addEventListener(){}},
  window:{addEventListener(){},matchMedia:()=>({matches:false})},localStorage:{getItem:key=>datos[key],setItem:(k,v)=>{datos[k]=v}},
  performance:{now:()=>0},Image:class{},devicePixelRatio:1,console,assert});
 const run=s=>vm.runInContext(s,ctx);
 for(const n of ['atlas','paso','plantas','senderos','paisaje','juego','paneles']) {
  let codigo=readFileSync(join(dir,n+'.js'),'utf8');
  if(n==='paneles')codigo=codigo.split('for(const b of document.querySelectorAll')[0];
  vm.runInContext(codigo,ctx,{filename:n+'.js'})
 }
 run(`
  function silenciar(){}
  let preguntas=0,detalles=0;
  escenario=pintar=abrir=galeria=parrafo=boton=nodo=menuInicio=silenciar;
  cercaDe=()=>detalles++;
  pregunta=()=>{preguntas++;panel.open=true};cerrar=()=>panel.open=false;
  function sim(seconds){for(let i=0;i<seconds*60;i++)avanzar(1/60)}
  function visita(id){
   let obj=objetos().find(o=>o.id===id);
   if(!obj)throw Error('Falta '+id);
   const cx=obj.x,cy=obj.y-obj.h*.45;
   assert.equal(encontrar(cx,cy)?.id,id,'zona táctil '+id+' en '+fase().nombre);
   ir(cx,cy,true);sim(10)
  }
  reajustar();
 `);
 return {run,listeners,datos}
}
for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]])for(const peq of [true,false]){
 test((peq?'Peques':'Grandes')+' '+w+' × '+h+' · 18 pasos, 6 decisiones, 21 láminas',()=>{
 const env=mundo(w,h);
 env.run(`datos.peques=${peq};datos.encuentro=true;
 for(let i=0;i<6;i++){
  iniciar(i);
  for(const id of [['pizote'],['ave'],[],[],['animal'],[]][i])visita(id);
  for(let j=0;j<3;j++){
   assert.equal(estado.paso,j);
   if(i===3&&j===0){ir(X(78),Y(12),false);sim(3);assert.ok(estado.y>=62);assert.equal(estado.cruzo,false)}
   visita(fase().pasos[j][0]);
   assert.equal(estado.paso,j+1,fase().nombre+' paso '+j);
   if(i===3&&j===1){assert.ok(estado.cruzo);assert.ok(estado.y<34)}
  }
  assert.equal(preguntas,i+1);
  completar();assert.equal(datos.hechas.length,i+1)
 }
 assert.equal(datos.album.length,21, Object.keys(fichas).filter(id=>!datos.album.includes(id)).join(','));
 assert.equal(datos.partida,null);
 `)
 })
}
test('Continuar y explorar sin reemplazar la aventura',()=>{
 const datos={'danta.run.v1':'partida anterior'};let ses=mundo(390,844,datos);
 ses.run("iniciar(0);visita('flor');guardar()");
 const env=mundo(844,390,datos);
 env.run("iniciar(0,false,true);assert.equal(estado.paso,1);visita('otra');assert.equal(estado.paso,2);iniciar(4,true);sim(12);guardar();assert.equal(datos.partida.ruta,0);assert.equal(datos.partida.paso,2)");
 assert.equal(datos['danta.run.v1'],'partida anterior')
})
test('Movilidad reducida, paso de fauna y visita libre',()=>{
 const env=mundo(320,568);
 env.run(`datos.reducir=true;iniciar(3,true);visita('tunel');assert.ok(estado.cruzo);visita('canas');assert.ok(datos.album.includes('bambu'));visita('tunel');assert.ok(!estado.cruzo)`)
})
test('Fotos con archivo y crédito y persistencia restringida',()=>{
 const env=mundo(412,892);
 env.run(`localStorage.setItem=()=>{throw Error('quota')};iniciar();visita('flor');assert.ok(sinGuardar);assert.ok(datos.album.includes('dalia'))`);
 for(let n of env.run('ensayos.flatMap(e=>e.slice(1,3))')){
  assert.ok(readFileSync(join(dir,'fotos',n)).length>2048);
  assert.ok(env.run('creditos['+JSON.stringify(n)+']'))
 }
})

