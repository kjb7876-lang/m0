'use strict';
// R1721: 길잡이가 멀쩡히 걸어서 포탈에 왔는데도 '순간이동으로 놓였다'고 읽혀 쉼터에서 영영 건너지 않던 버그.
//  원인: R1131 의 걸은 거리(track)를 guideStep 때만 쟀다. 걷는 동안 guideStep 이 안 불리면 다음 호출 때 12.6칸을 한 번에 뛴 것으로 보여 0 이 됐다.
//  실제 빌드(site)의 tick·guideStep·travel 을 Node VM 에서 돌린다. 브라우저 실플레이는 따로 확인.
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');
const {createHarness}=require('../harness.cjs');const flush=()=>new Promise(r=>setImmediate(r));
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
async function hub(){const h=createHarness({timeoutMs:60000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");run('for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);');
 run('guide=false;auto=false;player.invincible=99999;transitionCD=0;route=[];command=null;player.x=15;player.y=19;guide=true;guideTimer=0;');return run;}
const crosses="__STORYWORLD_PORTAL_INTERACTION_R83__.inspect().events.filter(e=>e.kind==='guide-auto-crosses').length",moved="zone!=='hub'||loading||__STORYWORLD_PROGRESSION_R71__.difficultyState().open";
// 걷는 동안(길이 남은 동안) guideStep 이 안 불리는 상황: 다른 덧씌우기가 먼저 돌아가거나 다음 계획 시각이 안 됨
const skip='{const g=guideStep;guideStep=function(...a){if(route.length)return;return g.apply(this,a);};}';
async function walk(run,dt,secs){for(let i=0;i<secs/dt;i++){run(`tick(${dt})`);await flush();if(run(moved))return true;}return false;}
(async()=>{
 const f='portal-interaction-r83.js',src=fs.readFileSync(path.join(root,'client-source',f),'utf8');
 check('원본·실행본·빌드가 같음',['runtime-text','hospital-three-pc/site'].every(d=>src===fs.readFileSync(path.join(root,d,f),'utf8')));
 check('pages.yml 이 이 검사를 돌림',/r96\/qa\/r1721\/r1721-cpu-check\.cjs/.test(fs.readFileSync(path.join(root,'../.github/workflows/pages.yml'),'utf8')));
 for(const dt of [1/60,.05,.1]){const run=await hub();run(skip);check(`① 걷는 동안 guideStep 이 안 불려도 도착하면 건넌다(한 장면 ${dt.toFixed(3)}초)`,await walk(run,dt,40),run('({zone,x:player.x,y:player.y})'));}
 {const run=await hub();check('② 늘 불릴 때도 건넌다',await walk(run,.1,40),run('zone'));}
 // 5초만 본다: 6초부터는 R222 끼임 풀기가 영웅을 실제로 걸어 나갔다 오게 하므로 그 뒤에 건너는 것은 '걸어서 온' 것이다.
 {const run=await hub();run(skip+'const p=__STORYWORLD_ROUTES_R72__.points().next;player.x=p.x;player.y=p.y;for(let i=0;i<50;i++)tick(.1);');await flush();check('③ 포탈 위에 놓였을 뿐이면 예전처럼 C 를 기다린다',run("zone==='hub'")&&run(crosses)===0,run(crosses));}
 {const run=await hub();run(skip+'for(let i=0;i<4;i++)tick(.1);const p=__STORYWORLD_ROUTES_R72__.points().next;player.x=p.x;player.y=p.y;for(let i=0;i<50;i++)tick(.1);');await flush();check('④ 걷다가 포탈 위로 옮겨져도 C 를 기다린다',run("zone==='hub'")&&run(crosses)===0,run(crosses));}
 {const run=await hub();run('guide=false;const p=__STORYWORLD_ROUTES_R72__.points().next;route=findPath(player,p);for(let i=0;i<100;i++)tick(.1);');await flush();check('⑤ 손으로 걸어온 뒤에는 저절로 건너지 않는다',run("zone==='hub'")&&run(crosses)===0,run(crosses));}
 console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
