'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
function part(file, first, end) {
  const text = fs.readFileSync(path.join(__dirname, '../../runtime-text', file),'utf8');
  const a = text.indexOf(first), b = text.indexOf(end,a);
  assert(a>=0 && b>a, first);
  return text.slice(a,b);
}
const room = {enemies:[]}, e = {maxHp:100,phase:0};
const noop = ()=>{};
const world = {
  time:1, room, living:q=>q.hp>0, clamp:(x,a,b)=>Math.min(b,Math.max(x,a)),
  limits:{activeRegional:10, activeCombat:20, activeClones:2, lifetimePerOwner:10, cloneRatio:.25},
  enabled:()=>true, frameFor:()=>true, state:()=>({used:0,waves:0}), safePoint:()=>true,
  metrics:{clones:0,waves:0}, fx:noop, note:noop, holdLegacyPair:noop, sound:noop, saveGame:noop
};
vm.runInNewContext(part('index.html','const cloneGates=', '/* R2175:')+
  part('index.html','function spawnWave(e,rows,r)', 'function request(e)'),world);
const spawn = owner=>world.spawnWave(owner,[{kind:'clone',unit:{r61Clone:true},point:{x:0,y:0}}],room);
assert(spawn(e));
assert(!spawn({...e}), 'simultaneous releases');
world.time=13;
assert(spawn(e));
world.time=25;
assert(!spawn({...e,phase:1}), 'global live cap');
room.enemies[0].hp=0;
assert(!spawn(e),'phase quota');
assert(spawn({...e,phase:1}));
world.time=1;
room.enemies.length=0;
assert(spawn(e),'new timeline');
const v = {time:0, window:{}, THEMES:{hero:{}}, stats:{dropped:0,sparks:0},
  heldR1682:()=>false,leftR1684:()=>false,lowFx:()=>false};
vm.runInNewContext('let serial=0, rootStain=null;'+part('vfx-r98.js','const list=[],MAX=56','const age=e=>')+
  'Object.assign(this,{levels,list})', v);
for(let i=0;i<8;i++)v.add({kind:'gather',major:true});
for(let i=0;i<100;i++)v.spark({hp:1,x:i});
const check=(ms,l,m)=>{
  v.frameBudget(ms);
  assert.equal(v.levels.large,l);
  assert.equal(v.levels.medium,m);
  assert.equal(v.list.filter(x=>x.kind==='gather'&&x.accent>0).length,8);
};
check(1,2,4);
assert.equal(v.list.length,56);
assert(v.levels.reused>0);
check(22,1,3);
for(let i=1;i<12;i++)check(22+16*i,1,3);
check(214,2,4);
const ac={}, events=[], gain={value:1,cancelScheduledValues:noop,
  setValueAtTime:(...a)=>events.push(a),linearRampToValueAtTime:(...a)=>events.push(a)};
const voice={kind:'low',r993:{trim:{gain},lin:1}};
const m={DUCK_DB:-6,DUCK_HOLD:.25,live:()=>[voice],category:cls=>({cls}),stats:{ducked:0,errors:0}};
vm.runInNewContext(part('sfx-mix-r993.js','const quietUntil=', 'function onStart')+'this.until=quietUntil;',m);
m.duck(1,{source:{context:ac}});
assert.equal(m.until.get(ac),1.25);
assert.equal(m.until.get({}),undefined);
assert.equal(events[1][1],1.02);
m.soften(voice,1.1,1.25,true);
assert(Math.abs(events.at(-3)[0]-.5012)<.001);
assert.deepEqual(events.at(-1),[1,1.5]);
m.soften({...voice,kind:'high'},1.2,1.25,true);
assert.deepEqual(m.stats,{ducked:2,errors:0});
console.log('PASS SW713 clone release, frame pressure and recovery, cue visibility, pooling, mixer');
