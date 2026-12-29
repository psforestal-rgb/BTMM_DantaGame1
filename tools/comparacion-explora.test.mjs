// Pruebas del orden de las mediciones y del comparador de cuadros.
import test from 'node:test';
import assert from 'node:assert/strict';
import {ordenRonda,revisarOrden} from './orden-explora.mjs';
import {compararCuadros} from './comparar-cuadros.mjs';

test('Orden · con dos versiones cinco de diez rondas empiezan por cada una en cada caché',()=>{
 const orden=[];
 for(let i=0;i<10;i++)for(const modo of ['fria','caliente'])orden.push({corrida:i+1,modo,versiones:ordenRonda(['A','B'],i)});
 assert.deepEqual(orden.slice(0,4).map(o=>o.versiones.join('')),['AB','AB','BA','BA']);
 const r=revisarOrden(orden,['A','B']);
 assert.deepEqual(r.errores,[]);assert.deepEqual(r.cuenta,{fria:{A:5,B:5},caliente:{A:5,B:5}});
 const fijo=orden.map(o=>({...o,versiones:['A','B']}));
 assert.equal(revisarOrden(fijo,['A','B']).errores.length,2);
 assert.ok(revisarOrden([],['A','B']).errores.length);
});
test('Orden · con tres versiones cada una empieza la misma cantidad de veces',()=>{
 const orden=Array.from({length:12},(_,i)=>({corrida:i+1,modo:'fria',versiones:ordenRonda(['A','B','C'],i)}));
 assert.deepEqual(revisarOrden(orden,['A','B','C']).cuenta,{fria:{A:4,B:4,C:4}});
});

const lado=(fotos=[['a','1'],['b','2']],extra={})=>({fotos,errores:[],sinRed:3,...extra});
test('Comparador · sin control exige cero diferencias',()=>{
 assert.equal(compararCuadros(lado(),lado()).ok,true);
 const r=compararCuadros(lado(),lado([['a','1'],['b','9']]));
 assert.equal(r.ok,false);assert.deepEqual(r.diferencias,['b']);assert.deepEqual(r.fallas,[]);
});
test('Comparador · el control exige al menos una diferencia de píxeles',()=>{
 assert.equal(compararCuadros(lado(),lado(),{control:true}).ok,false);
 assert.equal(compararCuadros(lado(),lado([['a','1'],['b','9']]),{control:true}).ok,true);
});
test('Comparador · los fallos de la prueba no cuentan como diferencias',()=>{
 const otra=[['a','1'],['b','9']];
 const malos=[lado(otra,{errores:['x']}),lado(otra,{sinRed:0}),lado(otra,{errores:undefined}),lado([['a','9']]),
  lado([...otra,['c','3']]),lado([...otra,['a','1']]),lado([]),lado([['a',''],['b','9']]),null,{}];
 for(const m of malos)for(const control of [false,true])for(const [A,B] of [[lado(),m],[m,lado()]]){
  const r=compararCuadros(A,B,{control});
  assert.equal(r.ok,false,JSON.stringify(m));assert.ok(r.fallas.length)
 }
 assert.equal(compararCuadros(lado(),lado(),{requeridas:['z']}).ok,false);
});
test('Comparador · las teselas solo pueden faltar en el control',()=>{
 const secundaria=n=>n.startsWith('t/'),A=lado([['a','1'],['t/1','1']]),B=lado([['a','2'],['t/2','1']]);
 assert.equal(compararCuadros(A,B,{control:true,secundaria}).ok,true);
 assert.equal(compararCuadros(A,lado([['a','1'],['t/2','1']]),{secundaria}).ok,false);
});
