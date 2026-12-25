'use strict';
// R1729: 길잡이가 '목표까지 길이 있는가'를 알려고 매 순간 미로를 새로 뒤지던 것(path-reuse-r1729.js).
//  실플레이(헤드리스, main 3150e5b3): 성문 수비 hando01·hando02 에서 findPath 가 틱마다 약 두 번, 틱 시간의 대부분을 썼다.
//  ①② 는 덧씌우기만 가짜 세계에서(경계값), ③④ 는 빌드된 진짜 게임(site)의 엔진을 Node 에서 돌린다. 브라우저·GPU 검증은 아니다.
const fs=require('fs'),path=require('path'),vm=require('vm');const root=path.resolve(__dirname,'../..'),F='path-reuse-r1729.js';
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
const read=f=>{try{return fs.readFileSync(path.join(root,f),'utf8');}catch(_){return'';}};
const src=read('client-source/'+F);
check('원본·실행본·빌드가 같음',!!src&&['runtime-text','hospital-three-pc/site'].every(d=>src===read(d+'/'+F)));
const html=read('runtime-text/index.html');check('index.html 에 한 번, 엔진 길 찾기 감싸기(R1301 까지) 뒤',html.split('"./'+F+'"').length===2&&html.indexOf('"./perf-r1301.js"')>0&&html.indexOf('"./perf-r1301.js"')<html.indexOf('"./'+F+'"'));
check('공개 확인 목록·runtime-inputs·pages.yml',read('../scripts/verify-r96-public.py').includes("'"+F+"'")&&read('runtime-inputs.json').includes(F)&&read('../.github/workflows/pages.yml').includes('r96/qa/r1729/r1729-cpu-check.cjs'));

// ①② 가짜 세계: 벽 하나(x=5, y<4)가 있는 빈 방
function world(){const ctx={console,localStorage:{v:{},getItem(k){return this.v[k]??null;},setItem(k,v){this.v[k]=v;}}};ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(`var time=10,player={x:1,y:1},room={id:'a',engaged:false,exploration:{}},n=0,gen=1,phase='field',empty=false;
  var __STORYWORLD_WORLD_R74__={generation:()=>gen},__STORYWORLD_WORLD_COMBAT_R78__={state:()=>({phase})};
  var clearPath3=(a,b)=>{for(let i=0;i<=60;i++){const x=a.x+(b.x-a.x)*i/60,y=a.y+(b.y-a.y)*i/60;if(Math.abs(x-5)<.4&&y<4)return false;}return true;};
  var findPath=function(from,to){n++;return empty?[]:[{x:3,y:3},{x:4,y:5},{x:6,y:5},{x:to.x,y:to.y}];};`,ctx);
 if(src)vm.runInContext(src,ctx);const G={x:9,y:1};return{ctx,G,ask:(o={})=>{const b=ctx.n;const r=ctx.findPath(o.from||ctx.player,o.to||G,o.room||ctx.room,o.rad??.31);return{fresh:ctx.n-b,r};},set:c=>vm.runInContext(c,ctx)};}
{const W=world();let fresh=0;for(let i=0;i<30;i++){fresh+=W.ask().fresh;W.set('time+=1/60');}check('① 0.5초 안에 30번 물어도 실제 탐색은 한 번',fresh===1,fresh);}
{const W=world();W.ask();W.set('time+=.49');const a=W.ask().fresh;W.set('time+=.02');const b=W.ask().fresh;check('① 경계: 0.49초는 기억, 0.51초는 새로',a===0&&b===1,[a,b]);}
{const W=world();W.ask();W.set('player.x=4;player.y=4.8;time+=.1');const q=W.ask();const l=[{x:4,y:4.8},...q.r];check('① 걸어온 만큼 지난 마디를 떼고, 모든 마디가 곧게 이어지며 끝은 같은 목표',q.fresh===0&&q.r.length===2&&l.slice(1).every((v,i)=>W.ctx.clearPath3(l[i],v))&&q.r.at(-1).x===9&&q.r.at(-1).y===1,q);}
{const W=world();const a=W.ask();a.r.length=0;const b=W.ask();b.r.shift();const c=W.ask();check('① 받은 쪽이 길을 줄여도 기억은 그대로(따로 만든 배열)',b.fresh===0&&c.fresh===0&&c.r.length>=2&&c.r.at(-1).x===9,c);}
{const W=world();W.ask();W.set('player.x=9;player.y=9;time+=.1');const near=W.ask();W.set('player.x=5.6;player.y=.5;room.exploration={}');W.ask();const X=world();X.ask();X.set('var c0=clearPath3;clearPath3=()=>false');check('② 지금 자리에서 곧게 못 가면(밀림·순간이동·새 벽) 새로 찾는다',X.ask().fresh===1,near);}
for(const[name,c]of[['문 세대','gen++'],['지역 단계',"phase='rally'"],['싸움 시작','room.engaged=true'],['레이아웃 교체','room.exploration={}'],['다른 방',"room={id:'b',exploration:{}}"],['시간 되돌아감','time-=5']]){const W=world();W.ask();W.set(c);check('② 바뀌면 곧바로 새로 찾는다: '+name,W.ask().fresh===1);}
{const W=world();W.ask();check('② 다른 반지름·다른 목표는 따로',W.ask({rad:.29}).fresh===1&&W.ask({to:{x:9,y:1.2}}).fresh===1&&W.ask().fresh===0);}
{const W=world();const e={x:2,y:2};check('② 몹의 길 찾기는 기억하지 않는다',W.ask({from:e}).fresh===1&&W.ask({from:e}).fresh===1);}
{const W=world();W.set('empty=true');W.ask();W.set('empty=false');const q=W.ask();check("② '길 없음'은 여기서 기억하지 않는다",q.fresh===1&&q.r.length===4,q);}
{const W=world();W.ctx.__STORYWORLD_PATH_REUSE_R1729__?.set(false);check('② 끄면 예전 그대로',!!src&&W.ask().fresh===1&&W.ask().fresh===1);}
{const W=world();let ok=true;try{W.ctx.findPath(null,null);W.ctx.findPath(W.ctx.player,{x:NaN,y:1});}catch(e){ok=/reading 'x'/.test(e.message);}check('② 이상한 인자에도 이 파일이 던지지 않는다',ok&&!!src&&W.ctx.__STORYWORLD_PATH_REUSE_R1729__.inspect().stats.errors===0);}

// ③④ 진짜 엔진
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{const {createHarness}=require('../harness.cjs');const h=createHarness({timeoutMs:240000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");const skip=()=>run('for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);');skip();
 run('var __n=0,__c=0;{const b=clearPath3;clearPath3=function(...a){__n++;return b.apply(this,a);};}');
 const load=async z=>{h.context.__z=z;await run("(async()=>{const all=regions.map(r=>r.id),i=all.indexOf(__z),raw=JSON.parse(JSON.stringify(serializeSave()));for(const q of all.slice(0,i))raw.progress.STORY[q]=true;raw.visited=all.slice(0,i+1).map(q=>'STORY:'+q);raw.zone=__z;raw.rooms={};raw.player.level=40;await restoreSave(raw);})()");await flush();skip();};
 const step=async(sec,each)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){run('player.hp=maxHP();tick(1/60)');skip();if(i%10===9)await flush();if(each&&each(i)===false)return i/60;}return sec;};
 await load('hando01');check('③ 성문 수비 지역에 들어감',run('zone')==='hando01',run('zone'));run('auto=true;guide=true;');
 // 기준: 0.5초(30틱)에 한 번만 찾으면 이론값은 14512/30 ≈ 484번이다. 밀림 등으로 다시 찾을 여유를 두어 1/10 로 잡는다.
 // 성문 수비를 시작해 '목표 준비됨 + 싸움 전' 상태로 둔다
 run('{const D=__STORYWORLD_DEFENSE_R75__,g=D.goal();if(g?.kind==="objective"){player.x=room.objective.x+1;player.y=room.objective.y+1;interact();}}');skip();
 const D=()=>run('__STORYWORLD_DEFENSE_R75__.inspect().state?.phase'),far=run('(()=>{const e=room.exploration.entry;return{x:e.x,y:e.y};})()');run(`player.x=${far.x};player.y=${far.y};route=[]`);
 const ready=run('storyReady(regionById[zone])');run('__n=0');const p0=run('({x:player.x,y:player.y})');await step(2);const per=run('__n')/120,p1=run('({x:player.x,y:player.y})');
 console.log('hando01 단계',D(),'목표 준비',ready,'틱마다 곧은길 검사',per.toFixed(0),'걸은 거리',Math.hypot(p1.x-p0.x,p1.y-p0.y).toFixed(1));
 check('③ 성문 수비로 걸어가는 동안 틱마다 곧은길 검사 1450번 아래(고치기 전 14512번의 1/10)',ready===true&&D()!==undefined&&per<1450,per);
 check('③ 길잡이는 여전히 걷는다',Math.hypot(p1.x-p0.x,p1.y-p0.y)>5,[p0,p1]);
 // 같은 길: 켜고 끈 두 번의 도착 시간이 같아야 한다
 const arrive=async on=>{run(`globalThis.__STORYWORLD_PATH_REUSE_R1729__?.set(${on});player.x=${far.x};player.y=${far.y};route=[];player.nav=[]`);const g=run('(()=>{const g=__STORYWORLD_GUIDE_R75__.currentGoal();return g&&g.point?{x:g.point.x,y:g.point.y,k:g.kind}:null;})()');if(!g)return null;return{g,t:await step(30,()=>run(`Math.hypot(player.x-${g.x},player.y-${g.y})>3`))};};
 const a=await arrive(true),b=await arrive(false);console.log('도착',JSON.stringify([a,b]));check('④ 켜도 끌 때와 같은 시간에 도착한다(차이 1초 아래)',a&&b&&a.t<30&&b.t<30&&Math.abs(a.t-b.t)<1,[a,b]);
 const I=run('globalThis.__STORYWORLD_PATH_REUSE_R1729__?.inspect()');check('④ 이 파일의 오류 0',I&&I.stats.errors===0,I);
 console.log(`R1729 ${passed}/${passed+failed} 통과`);process.exit(failed?1:0);})().catch(e=>{console.error(e);process.exit(1);});
