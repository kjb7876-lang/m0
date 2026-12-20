'use strict';
// R1502 CPU 검사(12-20, 죠죠 "무한생존및 무한의탑 렉 특히초반 개선"):
//  헤드리스 측정(main a6160959): 무한생존을 시작하고 약 4초 뒤 한 번에 7.4초(헤드리스) 멈춤 — 탑 R1431 이 다음 층 미리 받기(warmFloor)에서
//  보스 명단(roster)을 만들려고 56개 지역 방을 한 태스크 안에서 모두 makeRoom 했다. 탑 입장 때도 같은 일이 로딩 안에서 8초(헤드리스).
//  고침: 지역 방 한 개씩 쉬는 틈(requestIdleCallback)에 미리 재 두고(첫 화면·무한생존에서만, 스토리·로딩·탑 안에서는 안 함),
//  다 재기 전에는 미리 받기가 명단을 억지로 만들지 않는다. 탑 입장은 남은 지역만 그 자리에서 잰다(결과는 예전과 같아야 함).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/',F='tower-3d-r1431.js';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const eq=(a,b,m)=>{assert.deepEqual(a,b,m);n++;};
const src=fs.readFileSync(CS+F,'utf8');
ok(fs.readFileSync(RT+F,'utf8')===src,'runtime-text 사본 같음');
// 가짜 엔진: 56 지역(3·17·40 번째에 3D 보스, 9 번째는 makeRoom 이 던짐)
const NREG=56;
function world(){const regions=[{id:'hub',safe:true,index:0}];for(let i=1;i<=NREG;i++)regions.push({id:'z'+i,index:i,layer:i===50?'DREAM':'STORY'});
 const boss={3:'발록',17:'뿌리의 문지기',40:'중간보스 · 검은 기둥 2'};const calls=[];let task=0;
 const makeRoom=(id,layer)=>{calls.push({id,layer,task});const i=+String(id).slice(1);if(i===9)throw Error('깨진 지역');
  const en=[{name:'잡몹',profile:{}}];if(boss[i])en.push({name:boss[i],profile:{},boss:i!==40,midboss:i===40,nativeId:'n'+i});return {id,enemies:en};};
 return {regions,makeRoom,calls,nextTask:()=>++task};}
function load({started=false,room=null,loading=false,store={}}={}){const W=world(),win={};win.window=win;
 class ThreeRenderer{render(){return 'base';}}ThreeRenderer.prototype.render.__r1410=true;ThreeRenderer.prototype.render.__r1312=true;win.StoryPhase1={ThreeRenderer};
 win.__STORYWORLD_MOB3D_MASTER_R1396__={table:()=>({'r1338:balrog':'3d','r1322c:root':'3d','r1410:pillar':'3d'}),towerTable:()=>({})};
 win.__STORYWORLD_BALROG3D_R1338__={names:{balrog:'발록'}};win.__STORYWORLD_BOSS3D_R1322C__={names:{root:'뿌리의 문지기'}};win.__STORYWORLD_MOB3D_R1410__={names:{pillar:'검은 기둥'}};
 const idle=[],raf=[],intervals=[];
 const ctx=Object.assign({window:win,navigator:{webdriver:false},location:{search:''},localStorage:{getItem:k=>k in store?store[k]:null,setItem(k,v){store[k]=String(v);}},console,performance:{now:()=>0},
  requestAnimationFrame:f=>{raf.push(f);return raf.length;},requestIdleCallback:(f,o)=>{idle.push({f,o});return idle.length;},cancelIdleCallback(){},setInterval:f=>{intervals.push(f);return intervals.length;},clearInterval(){},setTimeout:()=>0,clearTimeout(){},
  document:{getElementById:()=>null,createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){}}),addEventListener(){},baseURI:'http://x/',head:null,documentElement:null,body:{appendChild(){}}},
  regions:W.regions,regionById:Object.fromEntries(W.regions.map(r=>[r.id,r])),makeRoom:W.makeRoom,enterRegion(){},getRoom(){},tick(){},started,room,loading,toast(){}},{});
 vm.runInNewContext(src,ctx);
 const A=win.__STORYWORLD_TOWER_R1431__;
 const frame=()=>{const f=raf.shift();if(f)f();};frame();/* 첫 화면 갱신 = 엔진 연결 */
 const runIdle=(ms=50)=>{const q=idle.splice(0);let k=0;for(const it of q){W.nextTask();it.f({didTimeout:false,timeRemaining:()=>ms});k++;}return k;};
 return {A,W,ctx,idle,runIdle,intervals,frame};}
const want=[{zone:'z3',name:'발록',key:'r1338:balrog',mid:false,nativeId:'n3'},{zone:'z17',name:'뿌리의 문지기',key:'r1322c:root',mid:false,nativeId:'n17'},{zone:'z40',name:'검은 기둥 2',key:'r1410:pillar',mid:true,nativeId:'n40'}];
const rosterOf=A=>A.inspect().roster;
// ① 읽을 때·연결할 때 makeRoom 을 부르지 않는다
{const t=load();eq(t.W.calls.length,0,'읽고 연결해도 지역 방을 만들지 않음');
 const R0=rosterOf(t.A);ok(R0&&typeof R0==='object','inspect().roster 있음');eq(R0.ready,false,'처음엔 명단 준비 안 됨');eq(R0.total,NREG-1,'대상 지역 수(쉼터·꿈 층 뺌)');
// ② 첫 화면(started=false): 쉬는 틈마다 한 지역씩
 let maxPer=0,rounds=0;while(!rosterOf(t.A).ready&&rounds<400){t.frame();for(const f of t.intervals)f();const before=t.W.calls.length;t.runIdle(50);maxPer=Math.max(maxPer,t.W.calls.length-before);rounds++;}
 ok(rosterOf(t.A).ready,'첫 화면 쉬는 틈만으로 명단 준비 끝 ('+rounds+'번)');
 const per=new Map();for(const c of t.W.calls)per.set(c.task,(per.get(c.task)||0)+1);ok(Math.max(...per.values())<=1,'한 쉬는 틈에 지역 방 1개까지 (최대 '+Math.max(...per.values())+')');
 eq(new Set(t.W.calls.map(c=>c.id)).size,NREG-1,'지역마다 한 번씩만');ok(t.W.calls.every(c=>c.layer==='STORY'),'STORY 층으로 잼');
 eq(rosterOf(t.A).syncRows,0,'억지로(한꺼번에) 잰 지역 0');
 eq(JSON.parse(JSON.stringify(t.A.qaRoster())),want,'명단 = 3D 보스 3명(던진 지역은 건너뜀, 꿈 층 제외)');
 const c0=t.W.calls.length;t.A.qaRoster();eq(t.W.calls.length,c0,'명단 다시 물어도 지역 방 안 만듦');
 // 남은 시간이 거의 없는 쉬는 틈(시간 초과 아님)에는 재지 않는다
 const u=load();u.frame();for(const f of u.intervals)f();u.runIdle(1);eq(u.W.calls.length,0,'남은 시간 1ms 쉬는 틈엔 안 잼');
 const q=u.idle.splice(0);for(const it of q)it.f({didTimeout:true,timeRemaining:()=>0});ok(u.W.calls.length<=1,'시간 초과로 불리면 1개까지는 잼');}
// ③ 스토리 진행 중·로딩 중에는 미리 재지 않는다
for(const [nm,o] of [['스토리 방',{started:true,room:{id:'z5'}}],['로딩 중',{started:true,loading:true,room:{id:'hub',survivalR600:true}}]]){
 const t=load(o);for(let k=0;k<30;k++){t.frame();for(const f of t.intervals)f();t.runIdle(50);}eq(t.W.calls.length,0,nm+': 지역 방 만들지 않음');}
// ④ 무한생존 본진: 미리 받기(warmTick, 2.5초 간격)가 명단을 한꺼번에 만들지 않고, 쉬는 틈 재기로 채운다
{const t=load({started:true,room:{id:'hub',survivalR600:true},store:{'storyworld.r1431.tower.unlock':'1'}});
 for(let k=0;k<3;k++){const before=t.W.calls.length;for(const f of t.intervals)f();ok(t.W.calls.length-before<=0,'미리 받기 틱이 지역 방을 만들지 않음');}
 let rounds=0;const per=new Map();while(!rosterOf(t.A).ready&&rounds<400){t.frame();for(const f of t.intervals)f();t.runIdle(50);rounds++;}
 for(const c of t.W.calls)per.set(c.task,(per.get(c.task)||0)+1);
 ok(rosterOf(t.A).ready&&Math.max(...per.values())<=1,'무한생존에서도 한 번에 1개씩 채움');eq(rosterOf(t.A).syncRows,0,'억지로 잰 지역 0');}
// ⑤ 다 재기 전에 탑에 들어가면 남은 지역만 그 자리에서 잰다(결과는 같음)
{const t=load();for(let k=0;k<10;k++){t.frame();for(const f of t.intervals)f();t.runIdle(50);}const pre=t.W.calls.length;ok(pre>=5&&pre<NREG-1,'일부만 잰 상태 ('+pre+')');
 const r=JSON.parse(JSON.stringify(t.A.qaRoster(true)));eq(r,want,'남은 것 채운 명단 같음');eq(t.W.calls.length,NREG-1,'남은 지역만 더 잼(중복 없음)');eq(rosterOf(t.A).syncRows,NREG-1-pre,'그 자리에서 잰 수 기록');}
// ⑥ 빌드 연결
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1502/r1502-cpu-check.cjs'),'CI 검사 줄');
console.log('R1502 CPU check OK',n,'assertions');
