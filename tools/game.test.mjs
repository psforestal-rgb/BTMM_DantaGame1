// Pruebas de lógica sobre la versión archivada de Huellas de Danta v9.
// El DOM mínimo solo recibe eventos y texto. Las pruebas de dibujo se hacen con Playwright.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('../versions/v9-huellas-de-danta/index.html', import.meta.url), 'utf8');
const script = new vm.Script(html.match(/<script>\n([\s\S]*)<\/script>/)[1], {filename: 'index.html'});
const noop = () => {};
function game(seed = {}) {
  const db = new Map(Object.entries(seed)), nodes = new Map();
  function node() {
    const events = {};
    return {
      dataset: {}, style: {setProperty: noop}, classList: {add: noop, remove: noop, toggle: noop},
      append: noop, appendChild: noop, setAttribute: noop, focus: noop, blur: noop,
      querySelector: find, getBoundingClientRect: () => ({}), getContext: () => ({}),
      addEventListener(event, fn) { events[event] = fn; },
      click() { events.click?.(); }
    };
  }
  function find(selector) {
    if (!nodes.has(selector)) nodes.set(selector, node());
    return nodes.get(selector);
  }
  const localStorage = {
    getItem: k => db.get(k) ?? null,
    setItem: (k, v) => db.set(k, String(v)),
    removeItem: k => db.delete(k)
  };
  const document = {...node(), body: node(), documentElement: node(), createElement: node, createTextNode: String};
  const context = vm.createContext({
    document, localStorage, Image: class {}, navigator: {}, requestAnimationFrame: noop,
    window: {...node(), matchMedia: () => ({matches: false}), innerWidth: 892, innerHeight: 412},
    matchMedia: () => ({matches: false}), setTimeout: noop
  });
  const run = expr => vm.runInContext(expr, context);
  run('let rngState=1729; Math.random=()=>((rngState=Math.imul(1664525,rngState)+1013904223>>>0)/4294967296); Date.now=()=>1700000000000');
  script.runInContext(context);
  run(`
    getSprite=buildPropSprites=iconURL=drawMiniMap=renderHero=buildAccessoryRow=renderAlbum=()=>{};
    gameReady=true; resize(); resetRound(true); setPaused(true);
  `);
  return { run, db };
}

test('el plano de Vida libre ubica a las personas según el terreno y las bahías de la Interamericana', () => {
  const plano = JSON.parse(readFileSync(new URL('../docs/identidad-visual/vida-libre.json', import.meta.url), 'utf8'));
  const {biomeAt, roadNear} = game().run('({biomeAt, roadNear})');
  const {torre, personas, senderos, bahias, lugares} = plano;
  assert.equal(torre.recurso, 'torreTelecomunicaciones');
  assert.equal(biomeAt(torre.x, torre.y), 'paramo');
  // El boceto fija a cada visitante de sendero en un extremo de una curva.
  // La red pública se queda en el sector del puesto, lejos del páramo y el humedal.
  for (const trazo of senderos) {
    for (const tramo of trazo) {
      const [x,y] = tramo.slice(-2);
      assert.ok(!['turba','paramo'].includes(biomeAt(x,y)));
      assert.ok(y > roadNear(x).y);
    }
  }
  for (const p of personas) {
    const {x,y,lugar,rol} = p, bioma = biomeAt(x,y), via = roadNear(x);
    assert.ok(lugares[lugar].presencia.includes(rol), lugar);
    assert.notEqual(bioma, 'turba');
    assert.ok(Math.abs(y-via.y)*via.c > via.w*.56, 'Persona en la calzada');
    if (bioma === 'roble') assert.equal(lugar, 'senderos');
    if (lugar === 'senderos') {
      assert.ok(senderos[p.sendero].some(t => t.at(-2) === x && t.at(-1) === y));
    }
    if (bioma === 'paramo') assert.equal(lugar, 'bahias');
    if (lugar === 'bahias') {
      const b = bahias.find(b => b.id === p.bahia);
      assert.equal(bioma, 'paramo');
      assert.ok(b && Math.abs(x-b.x) < b.ancho/2-42, 'Fuera del centro de la bahía');
      assert.ok(via.y-y > 30 && via.y-y < 30+b.fondo, 'Fuera de la bahía');
    }
    if (lugar === 'poblado') assert.ok(y < via.y && x > 33 && x < 505);
    if (lugar === 'puesto') assert.ok(Math.hypot(x-445,y-648) < 275);
    if (lugar === 'interamericana') assert.ok(Math.abs(y-via.y)*via.c < via.w*.56+42);
  }
  for (const b of bahias) assert.ok(personas.some(p => p.bahia === b.id));
  for (const rol of ['habitante','turista']) {
    assert.ok(personas.some(p => p.lugar === 'poblado' && p.rol === rol));
  }
});

test('la familia observa desde la misma bahía y la danta sigue en el páramo', () => {
  const {avistamiento,personas,bahias} = JSON.parse(readFileSync(new URL('../docs/identidad-visual/vida-libre.json', import.meta.url), 'utf8'));
  const {biomeAt,roadNear} = game().run('({biomeAt,roadNear})');
  const b = bahias.find(z => z.id === avistamiento.bahia);
  const familia = personas.filter(p => p.familia);
  const d = avistamiento.dantaEnLaLamina;
  assert.deepEqual(familia.map(p => p.familia).sort(), ['adulto','peque']);
  assert.equal(biomeAt(d.x,d.y), 'paramo');
  assert.ok(roadNear(d.x).y - d.y > 30 + b.fondo);
  for (const p of familia) {
    assert.equal(p.bahia,b.id);
    assert.equal(p.lugar,'bahias');
    assert.ok(['tour_bino','tour_cam'].includes(p.figura));
    assert.equal(p.reflejar,d.x < p.x);
    assert.ok(p.y - p.alto > d.y, 'La familia y la danta deben distinguirse a distancia');
  }
});

test('las curvas cúbicas de las ilustraciones tienen tres pares de coordenadas por tramo', () => {
  const art = game().run('CHAR_ART');
  for (const [name, sprite] of Object.entries(art)) {
    for (const [, path] of sprite.p) {
      for (const [, coords] of path.matchAll(/C([^A-Za-z]*)/g)) {
        const values = coords.match(/-?(?:\d*\.)?\d+/g) ?? [];
        assert.ok(values.length > 0 && values.length % 6 === 0, name + ' C' + coords);
      }
    }
  }
});

test('un saldo cero sigue en cero y un perfil antiguo sin saldo migra una sola vez', () => {
  const {run, db} = game({'danta.flowers.v2.best':'251', 'danta.bank.v1':'0'});
  assert.equal(run('bank'), 0);
  assert.equal(db.get('danta.bank.v1'), '0');
  assert.equal(game({'danta.flowers.v2.best':'251'}).run('bank'), 251);
});

test('una recarga sobre una dalia conserva puntos, racha y avance sin volver a comerla', () => {
  const {run, db} = game();
  run('startFrom(1); player.x=660; player.y=736; comboCount=2; updateFood(1/60)');
  assert.equal(run('score'), 4);
  assert.match(run('liveEl.textContent'), /más 4 puntos/);
  run('saveRun()');
  const restored = game(Object.fromEntries(db)).run;
  restored('restoreRun(); updateFood(1/60)');
  assert.equal(restored('score'), 4);
  assert.equal(restored('foodsEaten'), 1);
  assert.equal(restored('comboCount'), 3);
  assert.equal(restored('chapStats.eat'), 1);
  assert.equal(restored('!!compass.target'), true);
  restored('setPaused(true); setPaused(true)');
  assert.equal(restored('bank'), 4);
});

test('el segundo baño debe hacerse en otra charca incluso al continuar', () => {
  const {run} = game();
  run(`
    startFrom(3); preview.active=false; chapStep=1;
    player.x=POOLS[1].x; player.y=POOLS[1].y;
    updateBath(1.2,POOLS[1],0); exitToCover(); restoreRun(); updateBath(1.2,POOLS[1],0);
  `);
  assert.equal(run('runStats.baths'), 1);
  assert.equal(run('chapStep'), 1);
  run('updateBath(1.2,POOLS[2],0)');
  assert.equal(run('runStats.baths'), 2);
  assert.equal(run('chapStep'), 2);
});

test('vida libre empieza con su propio tráfico y no repite el bono al continuar', () => {
  const {run} = game();
  run('startFrom(0)');
  assert.ok(run('cars.length>0&&cars.every(c=>c.speed===c.baseCruise*difficulty().speed)'));
  run('freeMission=FREE_MISSIONS[0]; chapStats.eat=6; checkGoal()');
  assert.equal(run('savedRun.score'), 15);
  run('exitToCover(); restoreRun(); checkGoal()');
  assert.equal(run('score'), 15);
  assert.equal(run('freeDone'), 1);
  assert.ok(run('freeMission!==FREE_MISSIONS[0]'));
});

test('cerrar antes de la escena mantiene la lámina y desbloquea el capítulo siguiente', () => {
  const {run, db} = game();
  run(`
    startFrom(2); preview.active=false; chapStep=2;
    chapStats.oak=1; chapStats.seed_roble=2; checkGoal();
    healthState.sinceMeal=99; healthState.value=.01; tickHealth(1/60);
  `);
  assert.equal(run('gameOver'), false);
  assert.equal(db.get('danta.chapter.v1'), '3');
  assert.ok(JSON.parse(db.get('danta.album.v1')).includes('visitante'));
  assert.equal(JSON.parse(db.get('danta.run.v1')).chapter, 3);
  run('exitToCover(); restoreRun()');
  assert.equal(run('chapter'), 3);
  assert.equal(run('chapStep'), 0);
});

test('el roble protege durante el salto y el hambre en curso espera al final del encuentro', () => {
  const {run} = game();
  run(`
    startFrom(3); preview.active=false;
    const oak=SCENERY.find(s=>s.oak&&s.x>-600&&s.y>570&&s.y<1050);
    player.x=oak.x; player.y=oak.y; player.shield=0;
    Object.assign(encounter,{phase:'active',clock:0,side:sideOfRoad(oak.x,oak.y),
      hunter:{x:oak.x+1,y:oak.y,roam:1,shoutT:0,alert:0},
      dog:{x:oak.x,y:oak.y,state:'lunge',target:oak,clock:.1,track:0,cooldown:1}});
    healthState.sinceMeal=90; tickHealth(1/60); updateEncounter(1/60);
  `);
  assert.ok(run('encounter.hidden'));
  assert.equal(run('healthState.value'), 100);
  run("encounter.phase='idle'; tickHealth(1/60)");
  assert.ok(run('healthState.value<100'));
});

test('si falla solo la escritura de la partida, se informa y se conserva en la pestaña', () => {
  const {run, db} = game();
  run(`
    startFrom(1); score=55; saveRun(); score=72;
    const write=localStorage.setItem;
    localStorage.setItem=(key,val)=>{if(key===RUN_KEY)throw Error('cuota');write(key,val);};
    setPaused(true); exitToCover();
  `);
  assert.match(run('savedNoteEl.textContent'), /No se pudo guardar/);
  assert.equal(JSON.parse(db.get('danta.run.v1')).score, 55);
  run('restoreRun()');
  assert.equal(run('score'), 72);
  run('localStorage.setItem=write; saveRun()');
  assert.equal(JSON.parse(db.get('danta.run.v1')).score, 72);
});

test('las partidas v1 anteriores siguen abriendo y una partida ilegible no bloquea la portada', () => {
  const legacy = {v:1, chapter:2, step:1, score:137, stats:{acorn:3}, kids:true, sex:'m', x:-180, y:880};
  const {run} = game({'danta.run.v1':JSON.stringify(legacy)});
  run('restoreRun()');
  assert.ok(run("chapter===2&&chapStep===1&&chapStats.acorn===3&&score===137&&kidsMode&&dantaSex==='m'"));
  assert.equal(game({'danta.run.v1':'{'}).run('savedRun'), null);
});

test('en ambos niveles se puede recorrer la aventura, ver las escenas y pasar a vida libre', () => {
  for (const kids of [false,true]) {
    const {run} = game();
    run(`kidsMode=${kids}; setSex(kidsMode?'m':'f'); startFrom(1)`);
    // Mover la palanca hacia cada objetivo con el daño y el hambre normales.
    const steps = run(`(()=>{
      const seen=new Set(), movies=new Set();
      for(let i=0;i<60*400&&!paused&&!gameOver;i++){
        if(cine.active) movies.add(cine.key);
        else if(!preview.active){
          seen.add(chapter+'.'+chapStep);
          const t=missionTarget();
          stick.active=true;
          if(t){
            const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy);
            stick.ax=d>6?dx/d:0; stick.ay=d>6?dy/d:0;
          }else{stick.ax=Math.cos(playTime*.7);stick.ay=Math.sin(playTime*.9)*.6;}
        }
        update(1/60);
      }
      return [seen.size,movies.size,paused,freeRoam,savedRun?.free,bestChapter];
    })()`);
    assert.deepEqual([...steps], [18,6,true,true,true,7]);
  }
});

test('en Peques se respetan la protección entre golpes, el fin y el reinicio del capítulo', () => {
  const {run} = game();
  run(`
    kidsMode=true; startFrom(3); preview.active=false; player.shield=0;
    playTime=120; popScore(2); saveRun();
    damagePlayer(35,'vehicle'); damagePlayer(35,'vehicle');
  `);
  assert.equal(run('healthState.value'), 4);
  run("healthState.vehicleGrace=0; damagePlayer(60,'heavy')");
  assert.equal(run('healthState.value'), 2);
  run("healthState.vehicleGrace=0; damagePlayer(60,'heavy')");
  assert.ok(run('gameOver&&!savedRun&&!overlay.hidden'));
  run('restartGameButton.click(); refreshTransientUi()');
  assert.ok(run("chapter===3&&!gameOver&&healthState.value===5&&document.querySelector('#scorePop').hidden"));
});

test('sin tocar nada la partida se pausa y se guarda antes de que la danta muera de hambre', () => {
  for (const kids of [false,true]) {
    const {run, db} = game();
    run(`kidsMode=${kids}; startFrom(1); healthState.sinceMeal=99`); // ya con hambre: el peor caso
    const r = run(`(()=>{
      let frames=0;
      for(;frames<60*200&&!paused&&!gameOver;frames++)update(1/60); // como el bucle real: en pausa no se simula
      return [frames,paused,gameOver,pauseKind,healthState.value>0,overlayText.textContent];
    })()`);
    const [frames, paused, over, kind, alive, text] = r;
    assert.equal(over, false);
    assert.equal(paused, true);
    assert.equal(kind, 'idle');
    assert.ok(alive);
    // 30 s de juego más los segundos de la vista previa del objetivo, que no cuentan
    assert.ok(frames >= 60*30 && frames < 60*45, String(frames));
    assert.match(text, /nadie jugó en 30 segundos/);
    const saved = JSON.parse(db.get('danta.run.v1'));
    assert.equal(saved.chapter, 1);
    assert.ok(saved.health > 0);
    // al continuar se vuelve a la pausa normal y el reloj empieza de cero
    run('setPaused(false)');
    assert.equal(run('pauseKind'), 'pause');
    assert.equal(run('idleT'), 0);
  }
});

test('la palanca sostenida, una flecha o un toque cuentan como juego activo', () => {
  const {run} = game();
  run('startFrom(1); preview.active=false');
  // palanca apoyada aunque el dedo no se mueva
  run('stick.active=true; stick.ax=stick.ay=0; for(let i=0;i<60*40;i++)update(1/60)');
  assert.equal(run('paused'), false);
  run('stick.active=false; setSource(keyHeld,"right",true); for(let i=0;i<60*40;i++)update(1/60)');
  assert.equal(run('paused'), false);
  run('setSource(keyHeld,"right",false); for(let i=0;i<60*25;i++)update(1/60); markActive(); for(let i=0;i<60*25;i++)update(1/60)');
  assert.equal(run('paused'), false);
  run('for(let i=0;i<60*6;i++)update(1/60)');
  assert.equal(run('paused'), true);
  assert.equal(run('gameOver'), false);
});

test('mirar la escena de capítulo no cuenta como inactividad', () => {
  const {run} = game();
  run('startFrom(1); preview.active=false; for(let i=0;i<60*25;i++)update(1/60)');
  run(`startCine('turistas',()=>{}); for(let i=0;i<60*20&&cine.active;i++)update(1/60)`);
  assert.equal(run('paused'), false);
  assert.ok(run('idleT<1'));
});
