'use strict';
// Reuse the unmodified R3050 simulation through the fixture boundary.
const assert = require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const dir=path.resolve(__dirname,'../r3050');
const src=fs.readFileSync(path.join(dir,'r3050-cpu-check.cjs'),'utf8');
const stop=src.indexOf("const w0=world('u202')");
assert(stop>0);
const world=Function('require','__dirname',src.slice(0,stop)+'\nreturn world;')(require,dir);
for(const answer of ['parried','ignored','invulnerable','hit']){
  const w=world('u202');
  w.e.hp=550;
  w.e.r1640Quiet=100;
  w.run(2);
  w.c.answer=answer;
  assert(w.N.cast('내리누르는 손'));
  const tell=w.A().hits[0];
  assert(tell>=.8);
  w.run(tell-.05);
  assert.equal(w.hits.length,0);
  w.run(.12);
  assert(w.hits.length>0,answer);
  const stats=w.N.inspect().stats;
  assert.equal(stats.breaks,Number(answer==='parried'));
  assert.equal(stats.hits,Number(answer==='hit'));
  if(answer==='parried'){
    assert.equal(w.A(),null);
    assert(!w.N.cast('감싸 쥐는 손'));
    w.run(.5);
    assert(w.N.cast('감싸 쥐는 손'));
  }
  assert.equal(w.N.inspect().stats.errors,0);
}
console.log('PASS SW713 parry break, immunity, rejection, hit and recast');
// Exercise the actual scene sheets and collision callbacks at the second phase.
for(const [n,zone,name] of [
  [3052,'u201','멈추지 않는 행진'], [3052,'ep1b08','일곱 갈래 신호'],
  [3063,'sz115-RG-3','낙엽처럼 덮치는 책장'], [3063,'sz115-M-1','해일처럼 밀려오는 성벽']
]){
  const base=path.resolve(__dirname,'../r'+n);
  const file=fs.readFileSync(path.join(base,'r'+n+'-cpu-check.cjs'),'utf8');
  const end=file.indexOf('const calm=');
  assert(end>0);
  const create=Function('require','__dirname',file.slice(0,end)+'\nreturn {world,rise:typeof rise==="function"?rise:null};')(require,base);
  for(const lowFx of [false,true]){
    const w=create.world(zone);
    w.c.settings.lowFx=lowFx;
    w.e.r1640Quiet=100;
    w.run(5);
    if(create.rise)create.rise(w,1);else w.e.hp=640;
    w.run(4);
    assert.equal(w.F.inspect().stage,1);
    assert(w.N.cast(name),name);
    const A=w.N.kit.now(), first=A.hits[0];
    assert(first.t>=.8&&first.t<=1.2);
    const count=kind=>w.F.kit.strands.filter(q=>q.kind===kind&&q.a>0).length;
    if(zone==='ep1b08'){
      w.run(first.t-.1);
      assert.equal(count('r3052-rake'),7);
      w.run(.44);
      assert.equal(count('r3052-rake'),7);
    }else{
      w.run(first.until-.05);
      assert(count('r3051-wave')>0,'visible until final hit');
      assert(w.F.kit.things.some(q=>q.kind==='r3051-rider'&&q.a>0));
    }
    w.run(1.4);
    assert.equal(w.A(),null);
    assert.equal(count('r3051-wave')+count('r3052-rake'),0);
    assert.equal(w.N.inspect().stats.errors,0);
  }
  console.log('PASS SW713',zone,name);
}
