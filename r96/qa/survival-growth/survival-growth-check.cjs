'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
function load(name, window, globals={}) {
  return vm.runInNewContext(fs.readFileSync(path.join(R,'runtime-text',name),'utf8'), {window,...globals});
}
const H={hunter:{},slayer:{},hwando:{},gunner:{},seoha:{}}, env={centre:{x:0,y:0},range:10};
const w={};load('hero-defense-r720.js',w);const h=w.__STORYWORLD_HERO_DEFENSE_R720__.pure;
let n=0;function ok(name){n++;console.log('PASS',name);}
const ids=Object.keys(H), policy={pure:{COST:45},randomPool:(ids,main)=>ids.filter(x=>x!==main)};
const draw=(st,at)=>h.stageRandom1477(st,ids,at,env,policy,()=>0);
let base=h.fresh('hunter');base.crystals=10000;
const first=draw(base,{x:2,y:0});assert.equal(first.kind,'place');assert.equal(base.slots.length,0);ok('new hero placed, old state unchanged');
const a=first.out;a.slots[0].lv=9;const dupe=draw(a,null);
assert.equal(dupe.level,10);assert.equal(dupe.out.crystals,a.crystals-45);assert.equal(a.slots[0].lv,9);ok('duplicate upgrades without placement point');
const x=draw(dupe.out,null);assert.equal(x.asc,1);assert.equal(x.out.slots.length,1);assert.equal(x.out.slots[0].ox,2);ok('cap becomes ascension and retains position');
const state=x.out;const s=state.slots[0];const before=h.upgradeRefund(s);assert.equal(before,h.upgradeRefund({...s,asc:0}));assert.equal(before,h.upgradeRefund({...s,lv:9,drawDeduction:0}));const m=h.doUpgrade(state,0,'level',true);
assert.equal(m.asc,2);assert.equal(h.upgradeRefund(s),before+m.paid);assert.equal(h.doRemove(state,0).refund,before+m.paid);ok('only manual spend refunded');
const co={slots:[{hero:'slayer',lv:10}],crystals:1000};assert.equal(h.doUpgrade(co,0,'level').why,'max');ok('legacy multiplayer cap unchanged');
const st=(asc)=>h.slotStats({hero:'slayer',lv:10,asc},H);
const rows=[0,1,10,100,10000000].map(st);assert.ok(rows.every((q,i)=>q.interval===rows[0].interval&&(!i||q.dmgMul>rows[i-1].dmgMul)));assert.ok(rows.at(-1).dmgMul/rows[0].dmgMul<1.24);ok('monotonic capped-power curve without faster attacks');
const full={crystals:1000,main:'hunter',owned:{},slots:ids.slice(1).map((hero,i)=>({hero,ox:i+2,oy:0,lv:10}))};assert.equal(draw(full,{x:0,y:8}).out.slots.length,4);ok('full grid still draws upgrade');
base.crystals=10;assert.equal(draw(base,{x:2,y:0}).why,'poor');assert.equal(draw(base,null).ok,false);assert.equal(base.crystals,10);ok('invalid or unaffordable draw keeps wallet');
let wallet=250, S={active:true,ready:true}, rnd=.01;
const gl={layer:'STORY',room:{survivalR600:{}},Math:Object.assign(Object.create(Math),{random:()=>rnd}),setTimeout(){},localStorage:{getItem:()=>null}};
const rw={addEventListener(){},__STORYWORLD_SURVIVAL_R600__:{here:()=>true,wings:{S:()=>S,on:()=>true},coop:{multi:()=>false}},__STORYWORLD_HERO_DEFENSE_R720__:{state:()=>({crystals:wallet}),give:d=>{wallet+=d;return true;}}};
load('survival-relic-r1482.js',rw,gl);
const v=rw.__STORYWORLD_SURVIVAL_RELIC_R1482__, p=v.pure;
assert.equal(p.RELICS.length,34);assert.equal(new Set(p.RELICS.map(x=>x.id)).size,34);assert.equal(p.RECIPES.length,23);assert.equal(p.T1.length,16);
for(const [i,[a,b,c]] of p.RECIPES.entries()) {assert.equal(p.recipeFor([b,a],i).out,c);assert.equal(p.BY[a].tier,p.BY[b].tier);assert.equal(p.BY[c].tier,p.BY[a].tier+1);}
assert.ok(p.T1.every(id=>p.partners([id]).length));ok('34 valid relics and 23 unordered recipes; all shards have pity partner');
const pull=id=>{rnd=(p.T1.indexOf(id)+.2)/p.T1.length;const d=v.draw();assert.equal(d.id,id);};
pull('edge4');pull('shade2');assert.equal(v.combine(13).id,'edgeC');
pull('shade4');pull('shade3');assert.equal(v.combine(15).id,'shadeC');
assert.equal(v.combine(21).id,'edgeN');assert.equal(wallet,80);
assert.equal(v.sell(0).back,80);assert.equal(wallet,160);ok('actual draw/recipe/mythic/sell charges 4×25+2×15+40 then refund 80');
assert.equal(v.combine(21).ok,false);assert.equal(wallet,160);
wallet=10;assert.equal(v.draw().ok,false);assert.equal(wallet,10);ok('rejected recipes/draw cannot deduct');
let capped=p.sumStats(Array(20).fill('wardN'),true);assert.equal(capped.regen,p.CAP.regen);assert.equal(capped.hp,p.CAP.hp);assert.equal(capped.dr,p.CAP.dr);ok('existing relic stat caps enforced');
wallet=250;pull('edge4');S.multi=true;assert.equal(v.draw().why,'off');S={active:true,ready:true};assert.equal(v.state().ids.length,0);gl.room.towerR1431=true;assert.equal(v.draw().why,'off');ok('fresh run clears relics; coop/tower isolated');
console.log(n+' tests passed');
