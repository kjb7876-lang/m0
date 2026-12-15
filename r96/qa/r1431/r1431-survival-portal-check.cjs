'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const read = (layer,s)=>fs.readFileSync(path.join(root,'r96',layer,s),'utf8');
const survival=read('client-source','survival-r600.js'),tower=read('client-source','tower-3d-r1431.js');
assert.equal(survival,read('runtime-text','survival-r600.js'));
assert.equal(tower,read('runtime-text','tower-3d-r1431.js'));
const block=survival.match(/const enterBase=enterRegion;enterRegion=async function\(\.\.\.a\)\{([\s\S]*?)return enterBase\.apply\(this,a\);\};/);
assert.ok(block,'extracts the real R600 transition guard');
const owns=tower.match(/function ownsWingTransition\(id,options\)\{[\s\S]*?\n\}/);
const wing=tower.match(/async function wingEnter\(api\)\{[\s\S]*?\n(?=function tryWing\()/);
assert.ok(wing,'extracts the real R1431 registered wing callback');
const copyGuard=block[0].replace('const enterBase=enterRegion;','');
const fakeTimeout=cb=>{ /* delayed title reinforcement is not an independent route */ };
const G=(f,d)=>{try{return f()??d;}catch{return d;}};
const supplied=(layer='STORY',extra={})=>({layer,restore:true,noStory:true,...extra});
const zone='last305';
function fixture({active=true,enteringSurvival=0,towerActive=true,enteringTower=1,hasMarker=true,baseOK=true}={}){
 const stats={base:0,deactivate:0,title:0,suspend:0,resume:0,toast:0};
 const state={active},T={active:towerActive},stage={id:zone,towerR1431:hasMarker};
 const authorize=owns ? new Function('S','entering','stage',owns[0]+';return ownsWingTransition;')(T,enteringTower,stage) : undefined;
 const window={__STORYWORLD_TOWER_R1431__:{ownsWingTransition:authorize}};
 const enterBase=async()=>{stats.base++;return baseOK;};
 const guard=new Function('S','entering','window','enterBase','deactivate','showTitle','setTimeout','G','fail',
   'let enterRegion=enterBase;'+copyGuard+'return enterRegion;')(state,enteringSurvival,window,enterBase,()=>{stats.deactivate++;state.active=false;},()=>stats.title++,fakeTimeout,G,()=>{});
 const throughWing=new Function('enter','toast','fail','let wingApi=null;'+wing[0]+'return wingEnter;')(async()=>guard(zone,null,supplied()),()=>stats.toast++,()=>{});
 return {stats,guard,run:()=>throughWing({suspend:()=>{stats.suspend++;},resume:()=>{stats.resume++;}})};
}
(async()=>{
 let n=0;
 function check(label,fn){n++;return Promise.resolve(fn()).then(()=>console.log('PASS',label));}
 await check('real wing callback reaches the real transition guard without leaving Survival',async()=>{
  const f=fixture();assert.equal(await f.run(),true);
  assert.deepEqual(f.stats,{base:1,deactivate:0,title:0,suspend:1,resume:0,toast:0});
 });
 for(const [label,params,id,opt] of [
  ['regular story navigation still protected',{},zone,{layer:'STORY'}],
  ['neighboring region cannot borrow tower scope',{},'other',supplied()],
  ['DREAM route cannot borrow tower scope',{},zone,supplied('DREAM')],
  ['a non-tower room cannot borrow tower scope',{hasMarker:false},zone,supplied()],
  ['an inactive tower cannot open a normal route',{towerActive:false},zone,supplied()],
  ['an idle tower cannot open a normal route',{enteringTower:0},zone,supplied()],
  ['a route starting a story scene stays blocked',{},zone,supplied('STORY',{noStory:false})],
  ['a non-restore transition stays blocked',{},zone,supplied('STORY',{restore:false})],
 ]){
  await check(label,async()=>{const f=fixture(params);assert.equal(await f.guard(id,null,opt),false);assert.equal(f.stats.base,0);assert.equal(f.stats.deactivate,1);});
 }
 await check('own Survival transitions still work',async()=>{const f=fixture({enteringSurvival:1});assert.equal(await f.guard('another',null,supplied()),true);assert.equal(f.stats.deactivate,0);});
 await check('ordinary story transitions outside Survival still work',async()=>{const f=fixture({active:false});assert.equal(await f.guard('another',null,{layer:'STORY'}),true);assert.equal(f.stats.base,1);});
 await check('real entry failure resumes Survival and shows visible feedback',async()=>{
  const f=fixture({baseOK:false});assert.equal(await f.run(),false);
  assert.deepEqual(f.stats,{base:1,deactivate:0,title:0,suspend:1,resume:1,toast:1});
 });
 assert.match(tower,/entering\+\+;let ok=false;\s*try\{ok=await enterRegion\(id,null,\{layer:'STORY',restore:true,noStory:true/);
 assert.match(tower,/finally\{entering--;def\.paths=old;/);
 assert.match(tower,/restore:true,noStory:true/);
 console.log(n+' checks passed; staged ownership lifecycle and duplicated sources verified.');
})().catch(e=>{console.error(e);process.exitCode=1;});
