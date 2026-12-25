'use strict';
// R2093 CPU 검사: 새로 배포된 뒤 첫 접속의 무한생존에서 싸우는 동안 0.1~0.3초씩 튀던 멈춤.
//  원인: 탑 명단용 지역 방 56개를 쉬는 틈마다 하나씩 만드는데(R1502), 무거운 싸움엔 쉬는 틈이 없어 시간 초과(3초)로 불려 3초마다 한 번씩 멈춘다.
//  고침: 무한생존에서는 싸움이 멈춘 때(강화·메뉴 창)나 살아 있는 적이 없을 때만 잰다. 첫 화면·탑 입장은 예전 그대로.
//  가짜 엔진은 r1502 검사의 것과 같다(modal 만 더함).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/',F='tower-3d-r1431.js';
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패:',m);}};
const src=fs.readFileSync(CS+F,'utf8');ok(fs.readFileSync(RT+F,'utf8')===src,'runtime-text 사본 같음');
const NREG=56;
function world(){const regions=[{id:'hub',safe:true,index:0}];for(let i=1;i<=NREG;i++)regions.push({id:'z'+i,index:i,layer:i===50?'DREAM':'STORY'});
 const boss={3:'발록',17:'뿌리의 문지기',40:'중간보스 · 검은 기둥 2'};const calls=[];let task=0;
 const makeRoom=(id,layer)=>{calls.push({id,layer,task});const i=+String(id).slice(1);if(i===9)throw Error('깨진 지역');
  const en=[{name:'잡몹',profile:{}}];if(boss[i])en.push({name:boss[i],profile:{},boss:i!==40,midboss:i===40,nativeId:'n'+i});return {id,enemies:en};};
 return {regions,makeRoom,calls,nextTask:()=>++task};}
function load({started=false,room=null,loading=false,modal=false,store={}}={}){const W=world(),win={};win.window=win;
 class ThreeRenderer{render(){return 'base';}}ThreeRenderer.prototype.render.__r1410=true;ThreeRenderer.prototype.render.__r1312=true;win.StoryPhase1={ThreeRenderer};
 win.__STORYWORLD_MOB3D_MASTER_R1396__={table:()=>({'r1338:balrog':'3d','r1322c:root':'3d','r1410:pillar':'3d'}),towerTable:()=>({})};
 win.__STORYWORLD_BALROG3D_R1338__={names:{balrog:'발록'}};win.__STORYWORLD_BOSS3D_R1322C__={names:{root:'뿌리의 문지기'}};win.__STORYWORLD_MOB3D_R1410__={names:{pillar:'검은 기둥'}};
 const idle=[],raf=[],intervals=[];
 const ctx=Object.assign({window:win,navigator:{webdriver:false},location:{search:''},localStorage:{getItem:k=>k in store?store[k]:null,setItem(k,v){store[k]=String(v);}},console,performance:{now:()=>0},
  modal,requestAnimationFrame:f=>{raf.push(f);return raf.length;},requestIdleCallback:(f,o)=>{idle.push({f,o});return idle.length;},cancelIdleCallback(){},setInterval:f=>{intervals.push(f);return intervals.length;},clearInterval(){},setTimeout:()=>0,clearTimeout(){},
  document:{getElementById:()=>null,createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){}}),addEventListener(){},baseURI:'http://x/',head:null,documentElement:null,body:{appendChild(){}}},
  regions:W.regions,regionById:Object.fromEntries(W.regions.map(r=>[r.id,r])),makeRoom:W.makeRoom,enterRegion(){},getRoom(){},tick(){},started,room,loading,toast(){}},{});
 vm.runInNewContext(src,ctx);
 const A=win.__STORYWORLD_TOWER_R1431__;
 const frame=()=>{const f=raf.shift();if(f)f();};frame();/* 첫 화면 갱신 = 엔진 연결 */
 const runIdle=(ms=50)=>{const q=idle.splice(0);let k=0;for(const it of q){W.nextTask();it.f({didTimeout:false,timeRemaining:()=>ms});k++;}return k;};
 return {A,W,ctx,idle,runIdle,intervals,frame};}
const want=[{zone:'z3',name:'발록',key:'r1338:balrog',mid:false,nativeId:'n3'},{zone:'z17',name:'뿌리의 문지기',key:'r1322c:root',mid:false,nativeId:'n17'},{zone:'z40',name:'검은 기둥 2',key:'r1410:pillar',mid:true,nativeId:'n40'}];
const rosterOf=A=>A.inspect().roster;
const hub=(...hp)=>({id:'hub',survivalR600:true,enemies:hp.map(v=>({hp:v}))});
const beat=(t,k=1,late=false)=>{while(k--){t.frame();for(const f of t.intervals)f();if(late){const q=t.idle.splice(0);for(const it of q)it.f({didTimeout:true,timeRemaining:()=>0});}else t.runIdle(50);}};
// ① 싸우는 동안: 쉬는 틈이 있어도, 시간 초과로 불려도 재지 않는다
for(const late of [false,true]){const t=load({started:true,room:hub(100,0,30)});beat(t,60,late);ok(t.W.calls.length===0,'싸우는 동안 지역 방을 만들지 않음 (시간 초과 '+late+', 만든 수 '+t.W.calls.length+')');}
// ② 강화 창이 열리면 재고, 닫히면 바로 멈춘다
{const t=load({started:true,room:hub(100)});beat(t,5);t.ctx.modal=true;beat(t,10);const a=t.W.calls.length;ok(a>=9&&a<=10,'창이 열린 동안 한 번에 하나씩 잼 ('+a+')');
 t.frame();for(const f of t.intervals)f();t.ctx.modal=false;t.runIdle(50);ok(t.W.calls.length===a,'창이 열려 있을 때 걸어 둔 일도 닫힌 뒤엔 안 함');beat(t,20);ok(t.W.calls.length===a,'닫힌 뒤엔 멈춤');
 t.ctx.modal=true;let k=0;while(!rosterOf(t.A).ready&&k++<200)beat(t);ok(rosterOf(t.A).ready&&rosterOf(t.A).syncRows===0,'다시 열리면 이어서 끝까지 채움');ok(new Set(t.W.calls.map(c=>c.id)).size===t.W.calls.length,'지역마다 한 번씩만');}
// ③ 적이 없거나 모두 쓰러진 때(물결 사이)는 잰다
for(const [nm,r] of [['적 없음',hub()],['모두 쓰러짐',hub(0,-5)],['적 목록 없음',{id:'hub',survivalR600:true}]]){const t=load({started:true,room:r});beat(t,4);ok(t.W.calls.length>=3,nm+': 잼 ('+t.W.calls.length+')');}
// ④ 예전 규칙 그대로: 첫 화면은 재고, 스토리 방·로딩 중은 창이 열려 있어도 안 잰다
{const t=load();beat(t,4);ok(t.W.calls.length>=3,'첫 화면은 예전처럼 잼');}
{const t=load({started:true,modal:true,room:{id:'z5',enemies:[]}});beat(t,20);ok(t.W.calls.length===0,'스토리 방은 창이 열려도 안 잼');}
{const t=load({started:true,modal:true,loading:true,room:hub()});beat(t,20);ok(t.W.calls.length===0,'로딩 중은 안 잼');}
// ⑤ 하나도 못 잰 채 탑에 들어가도 명단은 같다
{const t=load({started:true,room:hub(100)});beat(t,10);const r=JSON.parse(JSON.stringify(t.A.qaRoster()));ok(JSON.stringify(r)===JSON.stringify(want),'탑 명단 같음');ok(rosterOf(t.A).syncRows===NREG-1,'남은 지역을 그 자리에서 잼');}
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1700/r2093-rows-quiet-cpu-check.cjs'),'CI 검사 줄');
console.log((bad?'R2093 실패 '+bad+' / ':'R2093 통과 ')+n);process.exit(bad?1:0);
