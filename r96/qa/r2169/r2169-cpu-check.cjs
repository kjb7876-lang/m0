'use strict';
// R2169: 길잡이가 걷다가 포탈 위로 옮겨지면, 옮겨지기 전에 짜 둔 옛 길을 따라 되돌아갔다가 포탈로 다시 와서 저절로 건너던 것.
//  예전 쉼터는 길이 곧아 안 보였고, 새 쉼터(R1740)처럼 길이 꺾이면 드러난다(r1721 ④). 꺾인 옛 길을 직접 넣어 배치와 상관없이 본다. 빌드(site)를 Node VM 에서 돌린다.
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');const {createHarness}=require('../harness.cjs');const flush=()=>new Promise(r=>setImmediate(r));
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
async function hub(){const h=createHarness({timeoutMs:60000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");run('for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);');
 run('guide=false;auto=false;player.invincible=99999;transitionCD=0;route=[];command=null;player.x=15;player.y=19;guide=true;guideTimer=0;{const g=guideStep;guideStep=function(...a){if(route.length)return;return g.apply(this,a);};}for(let i=0;i<4;i++)tick(.1);');return run;}
const crosses="__STORYWORLD_PORTAL_INTERACTION_R83__.inspect().events.filter(e=>e.kind==='guide-auto-crosses').length",P='const p=__STORYWORLD_ROUTES_R72__.points().next;',old='route=[{x:p.x-9.5,y:p.y-.5},{x:p.x-.5,y:p.y-.5},{x:p.x,y:p.y}];';
(async()=>{
 const f='portal-interaction-r83.js',src=fs.readFileSync(path.join(root,'client-source',f),'utf8');
 check('원본·실행본·빌드가 같음',['runtime-text','hospital-three-pc/site'].every(d=>src===fs.readFileSync(path.join(root,d,f),'utf8')));
 check('pages.yml 이 이 검사를 돌림',/r96\/qa\/r2169\/r2169-cpu-check\.cjs/.test(fs.readFileSync(path.join(root,'../.github/workflows/pages.yml'),'utf8')));
 {const run=await hub();run(P+old+'player.x=p.x;player.y=p.y;window.__far=0;for(let i=0;i<50;i++){tick(.1);__far=Math.max(__far,Math.hypot(player.x-p.x,player.y-p.y));}');await flush();
  check('① 포탈 위로 옮겨지면 옛 길을 따라 되돌아가지 않는다',run('__far')<1.5,run('__far'));check('② 그 자리에서 C 를 기다린다',run("zone==='hub'")&&run(crosses)===0,run(crosses));}
 {const run=await hub();run(P+'route=[{x:p.x-3,y:p.y}];player.x=p.x-7;player.y=p.y;tick(.1);');check('③ 경계: 포탈에서 먼 곳으로 옮겨지면 길을 그대로 둔다',run('route.length')===1,run('route.length'));}
 {const run=await hub();run('guide=false;'+P+'route=[{x:p.x-3,y:p.y}];player.x=p.x;player.y=p.y;tick(.1);');check('④ 회귀: 길잡이가 꺼져 있으면 손으로 찍은 길을 지우지 않는다',run('route.length')===1,run('route.length'));}
 {const run=await hub();run(P+'player.x=p.x-3;player.y=p.y;route=[{x:p.x,y:p.y}];tick(.1);route=[{x:p.x,y:p.y}];for(let i=0;i<30;i++)tick(.1);');await flush();check('⑤ 회귀: 걸어서 오면 저절로 건넌다',run(crosses)>=1||run("zone!=='hub'||loading"),run(crosses));}
 console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
