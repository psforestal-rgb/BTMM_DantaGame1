// Al activar el juego, las demás aplicaciones del mismo origen deben quedar intactas.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const root = 'https://ejemplo.test/BTMM_DantaGame1/';
const archive = 'versions/v1-cruce-del-bosque/';
const other = 'https://ejemplo.test/senderos/';

function worker(dir, entries, urls = []) {
  const events = {}, navigated = [], state = {unregistered:false};
  const caches = {
    keys: async () => Object.keys(entries),
    delete: async key => delete entries[key],
    open: async key => ({
      keys: async () => entries[key].map(url => ({url})),
      delete: async req => { entries[key] = entries[key].filter(url => url !== req.url); }
    })
  };
  const self = {
    registration: {scope:root+dir, unregister:async () => { state.unregistered=true; }},
    clients: {
      claim: async () => {},
      matchAll: async opts => {
        assert.ok(!opts.includeUncontrolled);
        return urls.map(url => ({url, navigate:async u => navigated.push(u)}));
      }
    },
    addEventListener: (name, fn) => { events[name]=fn; }
  };
  const source = readFileSync(new URL('../'+dir+'sw.js',import.meta.url),'utf8');
  vm.runInNewContext(source,{self,caches,URL});
  const activate = () => {
    let done;
    events.activate({waitUntil:promise => { done=promise; }});
    return done;
  };
  return {activate,events,navigated,state};
}

test('la transición solo limpia recursos viejos del juego y recarga sus ventanas', async () => {
  const old='danta-cruce-2026.07.06.6', mixed='danta-cruce-2026.07.03.1';
  const entries={
    senderos:[other], [old]:[root+'index.html'], [mixed]:[root+'assets/icon.svg',root+archive,other],
    'danta-cruce-otra':[other]
  };
  const windows=[root,root+'index.html?v=1#arte',root+archive,other,root+'docs/'];
  const w=worker('',entries,windows);
  await w.activate();
  assert.ok(w.state.unregistered);
  assert.deepEqual(w.navigated, windows.slice(0,2));
  assert.deepEqual(entries,{senderos:[other],[mixed]:[root+archive,other],'danta-cruce-otra':[other]});
});

test('la copia de julio solo renueva su caché propia e ignora peticiones ajenas', async () => {
  const prefix='danta-v1:'+root+archive+':';
  const entries={senderos:[other], [prefix+'old']:[], 'danta-cruce-2026.07.06.6':[root]};
  const w=worker(archive,entries);
  await w.activate();
  assert.deepEqual(entries,{senderos:[other], 'danta-cruce-2026.07.06.6':[root]});
  for(const url of [other,root+'index.html']){
    w.events.fetch({request:{url,method:'GET',mode:'navigate'},respondWith:()=>assert.fail('Interceptó '+url)});
  }
});
