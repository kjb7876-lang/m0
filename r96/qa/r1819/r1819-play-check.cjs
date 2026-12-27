// R1819 따라붙기 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 도는 검사. 그림·GPU·손맛 검증은 아니다.
//  길찾기(길잡이)·적 고르기로 적을 쫓을 때, 엔진은 사거리의 82% 안에 들면 서고 그 선을 벗어나면 곧바로 다시 걷는다. 적이 천천히 물러나면 0.1초에 한 틱(.017초)씩만 걸어
//  몸은 미끄러지는데 다리는 움직일 새가 없었다. 스타2(Range Slop)·도타2(Motion Buffer)·워3처럼 '때릴 수 있으면 서서 치고, 벗어나면 그때 달려가 붙는다'.
//  적이 물러나는 만큼 둘을 함께 되돌려(러닝머신) 좁은 바닥에서도 오래 잰다. 고치기 전 결과는 fail-first.txt
//  먼저 python3 scripts/build-r96.py 로 site 를 만든 뒤: node r96/qa/r1819/r1819-play-check.cjs   (한 영웅만: R1819_ONLY=환도, 통과한 줄의 숫자도 보기: R1819_SHOW=1)
'use strict';
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const ALL=[['환도','hwando'],['EGO','hwando','egoSovereignR1046'],['슬레이어','slayer'],['네온','neon'],['라우렌','lauren'],['페르소나','lauren','personaHeroR1113'],['미카엘라','michaela'],['윤서하','seoha'],['헌터','hunter'],['기억사수','gunner']],ONLY=(process.env.R1819_ONLY||'').split(',').filter(Boolean),HEROES=ALL.filter(h=>ONLY.includes(h[0]));
// 게임을 켜는 데만 12초라 영웅을 네 묶음으로 나눠 한꺼번에 돈다(한 줄로 이으면 4분)
if(!ONLY.length){const {spawn}=require('node:child_process'),K=4;let n=0,bad=0,left=K;
 for(let k=0;k<K;k++){const ids=ALL.filter((_,i)=>i%K===k).map(h=>h[0]).join(','),c=spawn(process.execPath,[__filename],{env:{...process.env,R1819_ONLY:ids}});let t='';c.stdout.on('data',d=>{t+=d;});c.stderr.on('data',d=>{t+=d;});
  c.on('close',()=>{const L=t.trim().split('\n');let r=null;try{r=JSON.parse(L[L.length-1]);}catch(_){}if(r&&r.n>0){console.log(L.slice(0,-1).join('\n'));n+=r.n;bad+=r.fail;}else{console.log(t+'\nFAIL '+ids+' 끝까지 돌지 못함');n++;bad++;}if(!--left){console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;}});}
 return;}
const DT=1/60,SHOW=!!process.env.R1819_SHOW,checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p&&!SHOW||d===undefined?'':' :: '+JSON.stringify(d)));};
(async()=>{
 const G=await openGame(),{run,go,warp,pump,skip,rest}=G;await G.settle();await go('dist01');
 const quiet='player.specialCD=999;player.blinkCD=999;player.egoCD=999;player.resonance=0;if(player.storyWER)player.storyWER.nextAuto=1e9;';/* 스스로 나가는 기술(돌진 등)은 자리를 옮긴다 → 끄고 걷기와 기본 공격만 본다 */
 const frame=async i=>{run(`${quiet}player.hp=maxHP();tick(${DT})`);pump(DT);skip();if(i%10===9)await rest();};
 run('auto=false');for(let i=0;i<120;i++)await frame(i);
 run(`(()=>{settings.autoSkill=false;window.__STORYWORLD_PLAY_R115__?.set?.({assist:false});const rnd=Math.random;Math.random=()=>.999;const q=window.__q={rnd,hits:0,line:clearLine};const b=hitEnemy;hitEnemy=function(e,a,...r){const h=b.call(this,e,1e-6,...r);if(h!==false&&e===q.e)q.hits++;return h;};
  q.e=room.enemies.find(e=>e.hp>0&&!e.boss&&!e.midboss&&!(e.radius>.45));
  const F=(x,y,m)=>!blocked(x,y,m,room),free=(x,y)=>{for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++)if(!F(x+i*.5,y+j*.5,.4))return false;return true;},lane=(x,y,a)=>{for(let d=0;d<=14.4;d+=.4)if(!F(x+Math.cos(a)*d,y+Math.sin(a)*d,.9))return false;return true;};/* 네 칸 둘레가 비고 한쪽으로 열네 칸 곧게 트인 곳(쏘는 영웅은 사거리 9.3칸의 135%에서 달려온다) */
  const C=room.exploration.floorCells;for(let c=0;c<C.length&&!q.at;c+=3){const x=C[c][0]+.5,y=C[c][1]+.5;if(!free(x,y))continue;for(let k=0;k<32&&!q.at;k++)if(lane(x,y,k*Math.PI/16))q.at={x,y,a:k*Math.PI/16};}})()`);
 const at=run('window.__q.at');ok('넓은 빈 바닥을 찾았다',!!at,at);if(!at)process.exit(1);
 // 적을 d 칸에 세우고 sec 초. o.away(t) = 이 순간 적이 영웅에게서 멀어지는 빠르기(칸/초). 멀어진 만큼 적·영웅·남은 길을 함께 되돌린다
 const play=async o=>{const [,hero,form]=o.h,a=at.a,ux=Math.cos(a),uy=Math.sin(a);
  run(`(()=>{const q=window.__q,e=q.e;clearLine=${o.wall?'()=>false':'q.line'};room.enemies=[e];Object.assign(e,{speed:0,damage:0,attack:null,spawnState:'active',graceUntil:0,hidden:false,radius:${o.rad||.3},hp:1e9,maxHp:1e9});
   player.hero='${hero}';player.egoSovereignR1046=${form==='egoSovereignR1046'};player.personaHeroR1113=${form==='personaHeroR1113'};player.x=${at.x};player.y=${at.y};player.attackCD=0;player.guard=false;player.combo=0;player.moving=false;target=null;command=null;route=[];guide=false;auto=${o.auto!==false};keys.clear();projectiles.length=0;e.x=${at.x}+${ux}*20;e.y=${at.y}+${uy}*20;})()`);
  for(let i=0;i<30;i++)await frame(i);/* 사거리 표(R1815)와 자세가 새 영웅에 맞춰지게 */
  const R=run('window.__STORYWORLD_MELEE_REACH_R1815__?.reach?.(player.hero)??HEROES[player.hero].range')/* 무기가 닿는 거리. R3205 로 라우렌·네온도 근접이라, 옆으로 옮겨진 적이 칼끝에 걸치면 그 순간 사거리가 몸집만큼 늘어 있다(R1815 fit) → 늘기 전 값을 잰다 */,d0=typeof o.d==='function'?o.d(R):o.d;run(`(()=>{const e=window.__q.e;player.x=${at.x};player.y=${at.y};e.x=${at.x}+${ux}*${d0};e.y=${at.y}+${uy}*${d0};player.attackCD=0;player.combo=0;window.__q.hits=0;${o.pick===false?'':'command=e.id;target=e.id;'}${o.more||''}})()`);
  const rows=[];let ex=run('window.__q.e.x'),ey=run('window.__q.e.y');
  for(let i=0;i<Math.round((o.sec||4)/DT);i++){const p0=run('({x:player.x,y:player.y})');await frame(i);
   const s=run('({x:player.x,y:player.y,m:!!player.moving,a:player.attackAnim>0,k:player.combo})');
   const v=(o.away?o.away(i*DT,R):0)*DT;rows.push({d:hyp(s,p0),m:s.m,a:s.a,k:s.k,gap:Math.hypot(s.x-ex,s.y-ey)});/* 적은 틱 안에서 밀려도 제자리로 */
   const dx=(ex-s.x)/(rows.at(-1).gap||1)*v,dy=(ey-s.y)/(rows.at(-1).gap||1)*v;
   run(`(()=>{const e=window.__q.e;e.hp=e.maxHp=1e9;e.attack=null;e.cd=9;e.x=${ex};e.y=${ey};player.x-=(${dx});player.y-=(${dy});for(const q of route){q.x-=(${dx});q.y-=(${dy});}${o.each?o.each(i):''}})()`);/* 적이 (dx,dy) 물러난 것 = 나머지가 그만큼 뒤로 */}
  // 걷기 토막: 몸이 실제로 간 틱이 이어진 길이
  const segs=[],rests=[];let n=0,z=0,seen=false;for(const r of rows){if(r.d>.02){if(z&&seen)rests.push(z);z=0;n++;seen=true;}else{if(n)segs.push(n);n=0;z++;}}if(n)segs.push(n);
  const whole=n?segs.slice(0,-1):segs;/* 재는 시간이 끝나 잘린 마지막 걸음은 길이를 따지지 않는다 */
  const out={R:+R.toFixed(2),토막:segs.length,짧은걸음:whole.filter(s=>s<4).length,짧은쉼:rests.filter(s=>s<4).length,걸은틱:rows.filter(r=>r.d>.02).length,신호빠짐:rows.filter(r=>r.d>.02&&!r.m).length,헛신호:rows.filter(r=>r.d<=.02&&r.m).length,휘두름:rows.at(-1).k,맞음:run('window.__q.hits'),끝거리:+rows.at(-1).gap.toFixed(2),가장멀리:+Math.max(...rows.slice(30).map(r=>r.gap)).toFixed(2),가장가까이:+Math.min(...rows.map(r=>r.gap)).toFixed(2)};
  out.segs=segs.slice(0,12).join(' ');run('keys.clear();command=null;route=[];clearLine=window.__q.line');return out;};
 // 화면에 3D 영웅이 보일 때(공개판 기본)만 도는 길: 때리기는 칼이 닿는 순간까지 미뤄진다(R1552). 그림이 없는 여기서는 '보인다'는 대답만 흉내 낸다
 run(`(()=>{const o=window.__STORYWORLD_HWANDO3D_R1302__,q=window.__q;q.body3d=false;window.__STORYWORLD_HWANDO3D_R1302__=new Proxy({},{get:(_,k)=>k==='inspect'?()=>({...o.inspect(),...(q.body3d?{shown:true,hero:player.personaHeroR1113?'persona':player.egoSovereignR1046?'ego':player.hero}:{})}):o[k]});})()`);
 const in3d=async o=>{run('window.__q.body3d=true');try{return await play(o);}finally{run('window.__q.body3d=false');}};
 for(const h of HEROES){const k=h[0];let r;
  // ① 물러나는 적 따라가기: 걸을 땐 제대로 걷고, 설 땐 서서 친다
  const still=(await play({h,d:R=>R*.6,sec:5})).휘두름;
  for(const u of [.5,1.1,2,3]){r=await play({h,d:R=>R*.6,away:()=>u,sec:5});ok(`${k}: ${u}칸/초로 물러나는 적 — 0.06초도 안 되는 걸음·쉼이 없다`,r.짧은걸음===0&&r.짧은쉼===0,r);ok(`${k}: ${u}칸/초로 물러나는 적 — 놓치지 않고, 선 적만큼 자주 때린다`,r.가장멀리<=r.R+.75&&r.휘두름>=still-1&&r.맞음>=still-1,{still,...r});}
  r=await play({h,d:R=>R*.6,away:()=>1.1,rad:.8,sec:4});ok(`${k}: 1.1칸/초로 물러나는 몸집 큰 적(반지름 .8)도 걸음이 끊기지 않고 계속 때린다`,r.짧은걸음===0&&r.짧은쉼===0&&r.휘두름>=still*.8-1,{still,...r});
  // ①-2 3D 몸: 막 휘두르기 시작한 뒤 움직이면 다리만 헛돌지 않고 몸이 바로 가고, 휘두른 한 방은 그대로 맞는다
  for(const n of [1,3,8])for(const [name,js] of [['길 따라',`route=[{x:player.x-(${6*Math.cos(at.a)}),y:player.y-(${6*Math.sin(at.a)})}];command=null;auto=false;`],['방향키로',"command=null;auto=false;keys.add('ArrowLeft');"]]){r=await in3d({h,d:R=>R*.6,sec:.5,each:i=>i===n?js:''});
   ok(`${k}(3D): 휘두르기 시작하고 ${n+1}틱 뒤 ${name} 이동 — 첫 틱부터 몸이 가고 그 한 방은 맞는다`,r.걸은틱===30-n-1&&r.헛신호===0&&r.신호빠짐===0&&r.맞음>=1,r);}
  const s3=await in3d({h,d:R=>R*.6,sec:7});
  for(const u of [1.1,2,3]){r=await in3d({h,d:R=>R*.7,away:()=>u,sec:7});ok(`${k}(3D): ${u}칸/초로 오래(7초) 물러나는 적 — 토막 걸음도 제자리 달리기도 없고, 선 적만큼 때린다`,r.짧은걸음===0&&r.짧은쉼===0&&r.헛신호===0&&r.휘두름>=s3.휘두름-1&&r.맞음>=s3.맞음-1,{still:s3.휘두름,stillHits:s3.맞음,...r});}
  // ② 82% 선에서 어른거리는 적: 서서 친다
  r=await play({h,d:R=>R*.82-.05,away:t=>.9*Math.cos(t*2*Math.PI),sec:4});ok(`${k}: 멈추는 선에서 앞뒤로 어른거리는 적(±.14칸) — 걷지 않고 서서 친다`,r.걸은틱===0&&r.맞음>=3,r);
  // ③ 때릴 수 있는 적을 고르면 그 자리에서, 벗어난 적이면 곧바로 달려가 예전과 같은 선에서 선다
  r=await play({h,d:R=>R*.9,sec:3});ok(`${k}: 때릴 수 있는 거리(90%)의 적을 고르면 그 자리에서 친다`,r.걸은틱===0&&r.맞음>=3,r);
  r=await play({h,d:R=>R*1.35,sec:4});ok(`${k}: 먼 적(135%)은 한 번에 달려가 사거리의 82% 선에서 선다`,r.토막===1&&r.끝거리<=r.R*.82+1e-3&&r.끝거리>=r.R*.82-.13&&r.맞음>=3,r);
  r=await play({h,d:R=>R*1.35,sec:.1});ok(`${k}: 벗어난 적에게는 첫 틱부터 걷는다`,r.걸은틱===6&&r.신호빠짐===0,r);
  // ④ 벽 너머라 칠 수 없으면 예전처럼 82% 선까지 걸어간다
  r=await play({h,d:R=>R*.95,wall:true,sec:2});ok(`${k}: 벽 너머(칠 수 없음)면 때릴 거리라도 걸어간다`,r.걸은틱>=1&&r.끝거리<=r.R*.82+1e-3&&r.휘두름===0,r);
  // ⑤ 손으로 움직이면 언제나 바로 걷는다
  r=await play({h,d:R=>R*.93,sec:1,more:"keys.add('ArrowLeft');"});ok(`${k}: 때릴 수 있는 적이 있어도 방향키가 먼저`,r.걸은틱>=55&&r.신호빠짐===0,r);
 }
 // ⑥ 고른 길: 길 점마다 끊기지 않는다
 for(const h of HEROES.slice(0,3)){const r=await play({h,d:18,pick:false,auto:false,sec:1.2,more:`route=[[1,0],[2,.4],[3,0],[3.6,.9]].map(([x,y])=>({x:player.x+x,y:player.y+y}));`});ok(`${h[0]}: 고른 길을 걸어 끝점까지 — 끝점에 닿아 멈추는 틱(R1818) 말고는 몸이 간 틱은 모두 걷는 중`,r.토막===1&&r.신호빠짐<=1&&r.걸은틱>=30,r);}
 console.log(JSON.stringify({n:checks.length,fail:checks.filter(c=>!c).length}));process.exit(checks.every(Boolean)?0:1);
})().catch(e=>{console.error(e);process.exit(1);});
