// Run the production R91 hooks with real family manifests and controlled native cache timing.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const script = fs.readFileSync(path.join(root, 'client-source/visual-r91.js'), 'utf8');

async function game(mobile, layer = 'STORY') {
  const calls = [], painted = [], cache = new Map();
  let ms = 3000;
  const g = {
    StoryPhase1: {ThreeRenderer: class {}}, localStorage: {getItem(){}, setItem(){}},
    zone: 'test-zone', layer, room: {enemies: []}, player: null, time: 0, W: 800, H: 375,
    matchMedia: () => ({matches: mobile}), performance: {now: () => ms}, imageCache: cache,
    async fetch(url) {
      const json = JSON.parse(fs.readFileSync(path.join(root, 'runtime-text', url)));
      return {ok:true, json:async () => json};
    },
    addImage(p) {
      calls.push(p);
      if (!cache.has(p)) cache.set(p, {ready:false});
    },
    readyImage(p) {return cache.get(p)?.ready ? cache.get(p) : null;},
    ctx: {save(){}, restore(){}, drawImage(image){painted.push(image.path);}},
    groundImage(){}, drawHero(){}, killEnemy(e){e.deadRecorded=true; e.hp=0;},
    project:() => ({x:80,y:80}), __STORYWORLD_MOB_DEATH_R462__: {owns: e => !!e.owned}
  };
  g.window=g;
  vm.runInNewContext(script, g);
  const frame=() => {g.groundImage(); g.drawHero();};
  const advance=delay => {ms+=delay; g.time+=delay/1000;frame();};
  frame();
  await new Promise(resolve => setImmediate(resolve));
  return {g, calls, painted, cache, frame, advance};
}
const enemy = (name, extra = {}) => ({id:name, name, hp:10,x:1,y:1,...extra});

(async () => {
  const p = await game(true);
  p.frame();
  assert.equal(p.calls.length,0,'empty mobile room loads no floor or death sheets');
  const spider=enemy('spider');
  p.g.room.enemies=[spider,enemy('bone',{boss:true}),enemy('drone',{owned:true})];
  p.advance(2100);
  assert.equal(p.calls.length,9);
  assert(p.calls.every(p=>p.includes('insect-spider')));
  for (let i=0;i<120;i++) p.frame();
  p.advance(2100);
  assert.equal(p.calls.length,9,'pending native loads are not duplicated');

  const later=enemy('slime');
  p.g.room.enemies.push(later);
  p.g.killEnemy(later);
  const first=p.calls.filter(p=>p.includes('slime-rot'));
  assert.equal(first.length,3,'new family killed before next scan requests the death sheet and both chosen marks');
  for (const key of first) p.cache.set(key,{ready:true,image:{path:key,width:96,height:96}});
  p.advance(120);
  assert(first.every(key=>p.painted.includes(key)),'all three original images are drawn during first use');
  p.cache.clear();
  p.calls.length=0;
  p.g.room.enemies=[];
  p.frame();
  assert.deepEqual(new Set(p.calls),new Set(first),'active effects immediately reacquire evicted visible sheets');
  p.advance(2200);
  assert(p.calls.every(key=>key.includes('slime-rot')),'active marks keep only the recorded family warm');
  const gone=enemy('drone');
  p.g.room={enemies:[gone]};
  p.g.zone='next';
  p.calls.length=0;
  p.frame();
  assert.equal(p.calls.length,9,'new room preloads immediately');
  assert(p.calls.every(key=>key.includes('machine-cyborg')));
  assert.equal(p.g.__STORYWORLD_VISUAL_R91__.inspect().lastError,null);

  const dream=await game(true,'DREAM');
  dream.g.room.enemies=[enemy('spider')];
  dream.advance(2400);
  assert.equal(dream.calls.length,0,'DREAM requests no R91 death or floor graphics');

  const desktop=await game(false);
  desktop.advance(2100);
  assert.equal(new Set(desktop.calls).size,72,'desktop still preloads all eight families');
  console.log('PASS R91 mobile room, late spawn, death, drawing, pending and evicted sheets, DREAM, desktop');
})().catch(error => {console.error(error);process.exitCode=1;});
