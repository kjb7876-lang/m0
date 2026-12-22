// R1565 — 사몽 광장(B)·정화의 코어(D) 자동 진행이 끝나지 않던 것(2026-12-22 실플레이: 사몽 P-2 '가장 굵은 뿌리').
//  처치 666 을 채워도 이끄는 적(41칸 밖)·보스격이 살아 있으면 문이 열리지 않는데, B·D 에서는 몹이 끝없이 생겨
//  길잡이(R426)가 영웅 둘레의 몹만 쫓았다(실플레이에서 처치 666 뒤 1,600마리를 더 잡고도 같은 자리).
//  고침: B·D 에서 처치 수를 채웠고 문을 막는 적(이끄는 적·보스격)이 살아 있으면 그 적을 거리와 상관없이 먼저 고른다.
// CPU 에서 가짜 엔진에 붙여 본다. GPU·실기기·사람 손 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const checks=[];const ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const GC=C('guide-clear-r426.js');ok('runtime copy matches client-source',RT('guide-clear-r426.js')===GC);
const ZONES={F:{id:'zf',kind:'combat',mode:'F',goal:{kills:66,clues:true}},lead:{id:'zl',kind:'combat',lead:{name:'L'},goal:{kills:66,clues:true}},
 BL:{id:'zbl',kind:'combat',mode:'B',lead:{name:'L'},goal:{kills:666,clues:true}},D:{id:'zd',kind:'combat',mode:'D',goal:{kills:666}},G:{id:'zg',kind:'combat',mode:'G',goal:{escort:true}},
 B:{id:'zb',kind:'combat',mode:'B',goal:{kills:666}},kill:{id:'zk',kind:'combat',goal:{kills:66,clues:true}}};
function gc({zone=null,kills=0,lead=false,boss=null,portal=null}={}){const sb={localStorage:{getItem:()=>null,setItem(){}},Math,JSON,String,Array,Set,Map,Object,Number};sb.window=sb;
 const byId=Object.fromEntries(Object.values(ZONES).map(z=>[z.id,z]));
 sb.__STORYWORLD_SAMONG_ZONES_R115__={zone:id=>byId[id]||null};sb.__STORYWORLD_SAMONG_R103__={state:()=>({kills})};vm.createContext(sb);
 vm.runInContext(`var guide=true,modal=false,loading=false,time=0,command=null,target=null,route=[],player={x:0,y:0,hp:100},layer='DREAM',
  room={id:'z',engaged:false,enemies:[]},__base=0;
  function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}function clearLine(){return true;}
  function liveEnemies(){return room.enemies.filter(e=>e.hp>0);}
  function guideStep(dt){__base++;}`,sb);
 if(zone)vm.runInContext(`room.samongR103=${JSON.stringify({zone:zone.id,portal,r170Boss:boss,leadId:lead?'L':null,leadAlive:lead==='dead'?0:lead?1:0})};`,sb);
 vm.runInContext(GC,sb);
 return{ev:s=>vm.runInContext(s,sb),step:(n=1,dt=.3)=>{for(let i=0;i<n;i++)vm.runInContext(`time+=${dt};guideStep(${dt})`,sb);}};}
const add={boss:"room.enemies.push({id:'bb',x:-18,y:0,hp:6e4,boss:true,samongBossR170:true})",stray:"room.enemies.push({id:'x',x:30,y:0,hp:6e4,boss:true})",far:"room.enemies.push({id:'m',x:9,y:0,hp:20})",near:"room.enemies.push({id:'n',x:2,y:0,hp:20})",
 tower:"room.enemies.push({id:'t',x:30,y:0,hp:900,r170Tower:{}})",lead:"room.enemies.push({id:'L',x:0,y:40,hp:9e4,boss:true})"};
const tgt=(o,...adds)=>{const F=gc(o);for(const a of adds)F.ev(add[a]);F.step();const c=F.ev('command');return c===null?null:(c.id??c);};
const L=o=>({zone:ZONES.BL,kills:666,lead:true,...o});
ok('B, kills met, lead alive: lead 40 tiles away is the target even inside the swarm',tgt(L(),'near','far','lead')==='L');
ok('B, kills over the goal (667): same',tgt(L({kills:667}),'near','lead')==='L');
ok('B, one kill short (665): unchanged, swarm first',tgt(L({kills:665}),'near','lead')==='n');
ok('B, boss grade alive 18 tiles away: the target',tgt({zone:ZONES.B,kills:666,boss:'bb'},'near','boss')==='bb');
ok('B, lead and boss both alive: the nearer one',tgt(L({boss:'bb'}),'near','lead','boss')==='bb');
ok('D, kills met, boss grade alive: the target',tgt({zone:ZONES.D,kills:666,boss:'bb'},'near','boss')==='bb');
ok('D, kills not met: unchanged',tgt({zone:ZONES.D,kills:600,boss:'bb'},'near','boss')==='n');
ok('B, lead dead: unchanged (fights in sight)',tgt(L({lead:'dead'}),'far')==='m');
ok('B, a boss that does not hold the door is not chased',tgt(L({lead:'dead'}),'stray')===null);
ok('B, no lead (R803 case): unchanged',tgt({zone:ZONES.B,kills:700},'far')==='m');
ok('B, portal open: walk to it, lead not chased',tgt(L({portal:{x:1,y:1}}),'far','lead')===null);
ok('G escort: unchanged',tgt({zone:ZONES.G,kills:700},'far')==='m');
{const F=gc(L());F.ev(add.lead);F.ev(add.near);F.step(3);ok('stays on the lead on later turns',F.ev('command')==='L',F.ev('command'));
 F.step(40);ok('an unreachable lead is dropped after the stall limit',F.ev('command')==='n',F.ev('command'));
 F.step(60);ok('and tried again after the rest',F.ev('__STORYWORLD_GUIDE_CLEAR_R426__.inspect().stats.gaveUp')>=2);}
{const F=gc(L());F.ev(add.lead);F.ev(add.near);F.step();F.ev("room.enemies[0].hp=0");F.step(2);ok('after the lead falls the swarm is fought again',F.ev('command')==='n',F.ev('command'));}
let failed=0;for(const c of checks){if(!c.pass)failed++;console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail??'').slice(0,400)));}
console.log(JSON.stringify({total:checks.length,failed}));if(failed)process.exitCode=1;
