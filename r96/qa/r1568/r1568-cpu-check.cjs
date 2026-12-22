'use strict';
// R1568: 길잡이가 포탈을 건너려는 순간 이동이 거절되면(자동 저장 중·이동 대기 시간) 포탈 위에 선 채 영영 다시 시도하지 않던 버그.
//  실플레이(헤드리스): dreamRest·restEp1b 에서 게임 시간 700초 넘게 제자리. R1131 의 뜻은 '거절되면 4초 뒤 다시 시도'인데 걸은 거리를 0 으로 지워 막혔다.
//  실제 빌드(site)의 tick·guideStep·travel 을 Node VM 에서 돌린다. 브라우저·자연 플레이는 따로 확인.
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..'),site=path.join(root,'hospital-three-pc/site');
const {createHarness}=require('../harness.cjs');const flush=()=>new Promise(r=>setImmediate(r));
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
async function hub(){const h=createHarness({timeoutMs:60000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");run('for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);');
 run('guide=false;auto=false;player.invincible=99999;transitionCD=0;route=[];command=null;player.x=15;player.y=19;guide=true;guideTimer=0;');return run;}
const crosses="__STORYWORLD_PORTAL_INTERACTION_R83__.inspect().events.filter(e=>e.kind==='guide-auto-crosses').length",diff='__STORYWORLD_PROGRESSION_R71__.difficultyState().open',moved=`zone!=='hub'||loading||${diff}`;
// 포탈 앞에서 이동이 n 번 거절되게(이동 대기 시간) 하고, 그 뒤 풀어 준다
async function reject(run,times,secs){let go=false;for(let i=0;i<secs*10&&!go;i++){run(`if(${crosses}<${times})transitionCD=1;else transitionCD=0;tick(.1)`);await flush();go=run(moved);}return go;}
(async()=>{
 const f='portal-interaction-r83.js',src=fs.readFileSync(path.join(root,'client-source',f),'utf8');
 check('원본·실행본·빌드가 같음',src===fs.readFileSync(path.join(root,'runtime-text',f),'utf8'));
 check('pages.yml 이 이 검사를 돌림',/r96\/qa\/r1568\/r1568-cpu-check\.cjs/.test(fs.readFileSync(path.join(root,'../.github/workflows/pages.yml'),'utf8')));
 {const run=await hub();const go=await reject(run,1,90);check('① 첫 이동이 거절돼도 다시 시도해 건넌다',go,run(`({zone,n:${crosses}})`));check('① 두 번째 시도에서 건넘',run(crosses)===2,run(crosses));}
 {const run=await hub();const go=await reject(run,4,120);check('② 네 번 이어 거절돼도 결국 건넌다',go,run(`({zone,n:${crosses}})`));}
 {const run=await hub();let at=[];let prev=0;for(let i=0;i<900&&at.length<4;i++){run('transitionCD=1;tick(.1)');await flush();const n=run(crosses);if(n>prev){at.push(run('time'));prev=n;}}
  const gaps=at.slice(1).map((t,i)=>t-at[i]);check('③ 거절되는 동안 4초보다 잦게 시도하지 않는다',gaps.length>=2&&gaps.every(g=>g>=3.95),{at,gaps});}
 {const run=await hub();let open=false;for(let i=0;i<600&&!open;i++){run('tick(.1)');await flush();open=run(diff);}
  if(open){run('closePanel(true)');await flush();await flush();const n=run(crosses);for(let i=0;i<300;i++){run('tick(.1)');await flush();}check('④ 난이도 창을 사람이 닫았으면 창을 되풀이해 띄우지 않는다',run(crosses)===n&&!run(diff),{n,now:run(crosses),open:run(diff)});}
  else check('④ 난이도 창이 뜸',false,run('zone'));}
 {const run=await hub();run('const p=__STORYWORLD_ROUTES_R72__.points().next;player.x=p.x;player.y=p.y;for(let i=0;i<300;i++)tick(.1);');await flush();check('⑤ 포탈 위에 놓였을 뿐이면 예전처럼 C 를 기다린다',run("zone==='hub'")&&run(crosses)===0,run(crosses));}
 console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
