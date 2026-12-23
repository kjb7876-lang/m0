'use strict';
// R1722: 영웅이 벽에 바짝(0.27~0.29칸) 붙어 서면 적·보스가 영웅을 못 보고 공격을 영영 멈추던 버그.
//  실플레이(헤드리스): hando03 보스 'EGO 강탈 악몽왕'이 게임 시간 357초 동안 공격 0회. 멈춘 순간 보스→영웅 clearLine=false, 영웅→보스=true.
//  원인: 영웅은 반지름 .27 로 벽에 붙을 수 있는데 clearLine 은 끝점까지 .29 로 물어, 영웅이 선 자리 자체를 벽으로 보았다.
//  실제 빌드(site)의 blocked·clearLine·tick 을 Node VM 에서 돌린다. 브라우저 실플레이는 따로 확인.
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');
const {createHarness}=require('../harness.cjs');const flush=()=>new Promise(r=>setImmediate(r));
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
(async()=>{
 const f='perf-r141.js',src=fs.readFileSync(path.join(root,'client-source',f),'utf8');
 check('원본·실행본·빌드가 같음',['runtime-text','hospital-three-pc/site'].every(d=>src===fs.readFileSync(path.join(root,d,f),'utf8')));
 check('pages.yml 이 이 검사를 돌림',/r96\/qa\/r1722\/r1722-cpu-check\.cjs/.test(fs.readFileSync(path.join(root,'../.github/workflows/pages.yml'),'utf8')));
 const h=createHarness({timeoutMs:120000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");
 const skip='for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';run(skip);
 await run("enterRegion('dist00',null,{restore:true,noStory:true})");await flush();run(skip);
 check('시험 지역에 들어감',run("zone")==='dist00',run('zone'));
 // 벽에 붙은 자리(벽 면에서 gap 칸)와 그 안쪽 1.6칸의 적 자리를 벽마다 찾는다. 벽 반대편도 함께.
 run(`globalThis.SPOTS=gap=>{const out=[];for(const w of room.exploration.walls){const b=w.analyticBounds12;if(!b)continue;const [x0,y0,x1,y1]=b,cx=(x0+x1)/2,cy=(y0+y1)/2;
  for(const [px,py,nx,ny] of [[x1+gap,cy,1,0],[x0-gap,cy,-1,0],[cx,y1+gap,0,1],[cx,y0-gap,0,-1]]){const p={x:px,y:py},e={x:px+nx*1.6,y:py+ny*1.6};let far=null;for(let k=.4;k<6&&!far;k+=.2){const t=(nx?x1-x0:y1-y0)+gap*2+k,q={x:px-nx*t,y:py-ny*t};if(!blocked(q.x,q.y,.29))far=q;}
   if(blocked(px,py,.27)||!blocked(px,py,.29)||blocked(e.x,e.y,.6))continue;out.push({p,e,far,wall:[nx,ny]});}}return out;};0`);
 const n=run('SPOTS(.28).length');check('벽에 붙은 시험 자리가 있음',n>=5,n);
 const r=run("(()=>{const s=SPOTS(.28);return {bad:s.filter(q=>!clearLine(q.e,q.p)).length,back:s.filter(q=>!clearLine(q.p,q.e)).length,n:s.length};})()");
 check('① 벽에 붙은 영웅이 앞의 적에게 보인다',r.bad===0,r);check('② 벽에 붙은 영웅도 앞의 적을 본다',r.back===0,r);
 const along=run(`(()=>{let n=0,bad=0;for(const q of SPOTS(.28)){const t={x:-q.wall[1],y:q.wall[0]},e={x:q.p.x+t.x*1.4+q.wall[0]*.3,y:q.p.y+t.y*1.4+q.wall[1]*.3};if(blocked(e.x,e.y,.5))continue;let ok=true;for(let i=0;i<=20;i++)if(blocked(q.p.x+(e.x-q.p.x)*i/20,q.p.y+(e.y-q.p.y)*i/20,.27))ok=false;if(!ok)continue;n++;if(!clearLine(q.p,e))bad++;}return {n,bad};})()`);
 check('③ 벽을 따라 선 적도 서로 보인다',along.n>0&&along.bad===0,along);
 const thru=run("(()=>{const s=SPOTS(.28).filter(q=>q.far);return {n:s.length,seen:s.filter(q=>clearLine(q.far,q.p)||clearLine(q.p,q.far)).length};})()");
 check('④ 벽 너머는 여전히 안 보인다',thru.n>0&&thru.seen===0,thru);
 const inside=run("(()=>{const s=SPOTS(.28).map(q=>({p:{x:q.p.x-q.wall[0]*.2,y:q.p.y-q.wall[1]*.2},e:q.e})).filter(q=>blocked(q.p.x,q.p.y,.26));return {n:s.length,seen:s.filter(q=>clearLine(q.e,q.p)).length};})()");
 check('⑤ 벽 속에 파묻힌 자리는 여전히 막힌 것으로 본다',inside.n>0&&inside.seen===0,inside);
 const same=run("(()=>{let n=0,d=0;const o=[];for(const w of room.exploration.walls.slice(0,40)){for(let k=0;k<12;k++){const a={x:w.x+Math.cos(k)*3,y:w.y+Math.sin(k)*3},b={x:w.x+Math.cos(k*2.3+1)*2.5,y:w.y+Math.sin(k*2.3+1)*2.5};if(blocked(a.x,a.y,.29)||blocked(b.x,b.y,.29))continue;const m=Math.max(1,Math.ceil(distance(a,b)/.24));let v=true;for(let i=1;i<=m&&v;i++)if(blocked(a.x+(b.x-a.x)*i/m,a.y+(b.y-a.y)*i/m,.29,room))v=false;n++;if(v!==clearLine(a,b))d++;}}return {n,d};})()");
 check('⑥ 벽에서 떨어진 자리끼리는 예전 판정과 같다',same.n>50&&same.d===0,same);
 // 실제 전투: 벽에 붙어 선 영웅을 근처 몹이 공격한다. VM 에는 그림이 없어 '공격 그림 준비됨'(R53 canPrepare·canStrike)만 참으로 둔다.
 run("window.__STORYWORLD_HOSPITAL_MOTION_R53__={...window.__STORYWORLD_HOSPITAL_MOTION_R53__,canPrepare:()=>true,canStrike:()=>true};0");
 const fight=run(`(()=>{const q=SPOTS(.28)[0],e=room.enemies.find(v=>v.hp>0&&!v.boss&&v.combatProfile);for(const v of room.enemies)if(v!==e){v.hp=0;v.deadRecorded=true;v.spawnState='dead';}
  guide=false;auto=false;route=[];command=null;e.spawnState='active';e.graceUntil=0;e.hp=e.maxHp=1e6;let atk=0,was=false,lost=0;
  for(let i=0;i<600;i++){player.x=q.p.x;player.y=q.p.y;player.hp=maxHP();player.invincible=0;player.moving=false;e.x=q.e.x;e.y=q.e.y;e.homeX=q.e.x;e.homeY=q.e.y;tick(1/30);lost+=Math.max(0,maxHP()-player.hp);const a=!!e.attack||e.rangedWindup>0;if(a&&!was)atk++;was=a;}return {atk,lost:Math.round(lost),name:e.name};})()`);
 check('⑦ 벽에 붙어 선 영웅을 앞의 몹이 20초 안에 여러 번 공격한다',fight.atk>=2,fight);
 check('⑧ 그 공격이 실제로 닿는다',fight.lost>0,fight);
 console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
