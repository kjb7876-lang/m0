// R2440 판단 함수와 배선 — 게임을 켜지 않고 도는 빠른 검사(정상·경계·회귀). 실제 움직임은 r2440-play-check.cjs 가 잰다.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const R=path.join(__dirname,'../../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log(`${c?'PASS':'FAIL'} ${m}${c||d===undefined?'':' '+JSON.stringify(d).slice(0,300)}`);};
const FILE='mob-ai-r2440.js',src=rd('r96/client-source/'+FILE),near=(a,b,e=1e-6)=>Math.abs(a-b)<e;
/* 가짜 전역 위에 파일을 올린다 */
function world(o={}){const calls=[],w={console,Math,Number,JSON,Object,WeakMap,Array,String,time:0,player:{x:0,y:0,hp:100,direction:'right'},room:{enemies:[]},blocked:()=>false,clearLine:()=>true,localStorage:{v:o.saved||null,getItem(){return this.v;},setItem(k,v){this.v=v;}},document:{readyState:'complete'},addEventListener(){}};
 w.tick=dt=>{w.time+=dt;};w.moveAI3=(e,g)=>{calls.push({...g});};w.window=w;w.__STORYWORLD_COOP_SIM_R62__={mode:()=>o.coop||null};
 w.__STORYWORLD_CAST5__={prepare(e){const L=o.list||[];const i=(e.boss?e.beat:e.storyPatternBeat5||0)%L.length;if(!e.boss)e.storyPatternBeat5=(e.storyPatternBeat5||0)+1;const c={picked:{pattern:L[i],eligibleIndex:i,phase:0,eligible:L.map(pattern=>({pattern}))}};e.storyPreparedCast150=c;return c;}};
 vm.createContext(w);vm.runInContext(src,w);return{w,calls,A:w.__STORYWORLD_MOB_AI_R2440__};}
const {A}=world(),P=A.pure;
// ── bend ──
{const a=P.bend(1,0,10);ok('bend: 작은 어긋남은 그대로 둔다',a.x===1&&a.y===0);const b=P.bend(3,4,2);ok('bend: 큰 어긋남은 방향을 지키며 거리의 45%로 줄인다',near(Math.hypot(b.x,b.y),.9)&&near(b.x/b.y,.75),b);const c=P.bend(.9,0,2);ok('bend: 딱 45%면 그대로(경계)',near(c.x,.9));const z=P.bend(2,2,0);ok('bend: 거리 0에서도 숫자가 깨지지 않는다',z.x===0&&z.y===0,z);}
// ── ahead ──
{const f={vx:5,vy:0,sp:5,run:.5};const a=P.ahead(f,6);ok('ahead: 달리는 영웅의 앞을 본다',a.x>1&&a.y===0,a);ok('ahead: 어긋남은 거리의 45%를 넘지 않는다',a.x<=6*.45+1e-9);
 ok('ahead: 0.3초가 안 되면 앞지르지 않는다(경계)',P.ahead({...f,run:.299},6).x===0&&P.ahead({...f,run:.3},6).x>0);ok('ahead: 2.2칸 안에서는 곧장 간다(경계)',P.ahead(f,2.2).x===0&&P.ahead(f,2.3).x>0);ok('ahead: 자료가 없으면 0',P.ahead(null,6).x===0);}
// ── turn ──
{const f={vx:5,vy:0,sp:5,run:.5};ok('turn: 앞길의 적이 뒤처진 적보다 먼저다',P.turn(f,null,false,3,0)>P.turn(f,null,false,0,3)&&P.turn(f,null,false,0,3)>P.turn(f,null,false,-3,0));
 ok('turn: 영웅이 치는 동안에는 등 뒤의 적이 유리하다',P.turn(null,[1,0],true,-2,0)>P.turn(null,[1,0],true,2,0));ok('turn: 치지 않을 때는 등 뒤라고 더 주지 않는다',P.turn(null,[1,0],false,-2,0)===0);ok('turn: 영웅과 겹쳐도 숫자다',Number.isFinite(P.turn(f,[1,0],true,0,0)));
 ok('turn: 유리함을 다 더해도 3을 넘지 않는다(오래 기다린 적이 밀리지 않게)',P.turn(f,[-1,0],true,3,0)<=3);}
// ── fit·choose ──
const near1={anchor:'boss',shape:'circle',radius:2},far={anchor:'player',shape:'circle',radius:1.5},rain={anchor:'player',shape:'circle',radius:1.5,repeats:3};
{const s={n:3,since:6,run:false,away:false};ok('fit: 제 몸에서 뻗는 기술은 닿지 않으면 버린다(경계 +0.2칸)',P.fit(near1,{...s,d:2.21})===-100&&P.fit(near1,{...s,d:2.2})>0);
 ok('fit: 붙어 있으면 몸에서 뻗는 기술, 멀면 자리에 떨어지는 기술',P.fit(near1,{...s,d:1.1})>P.fit(far,{...s,d:1.1})&&P.fit(far,{...s,d:6})>P.fit(near1,{...s,d:6}));ok('fit: 달리는 영웅에게는 여러 번 떨어지는 기술이 낫다',P.fit(rain,{...s,d:3,run:true})>P.fit(far,{...s,d:3,run:true}));ok('fit: 반지름이 없는 기술에도 숫자를 낸다',Number.isFinite(P.fit({anchor:'boss'},{...s,d:1})));
 const L=[near1,far,rain];ok('choose: 멀리 있으면 닿지 않는 기술을 고르지 않는다',P.choose(L,[],{d:7,run:false,away:false})!==0);ok('choose: 직전 기술은 거푸 쓰지 않는다',[0,1,2].every(i=>P.choose(L,[i],{d:1.5,run:false,away:false})!==i));
 ok('choose: 닿는 것이 하나도 없으면 -1(원래 순서에 맡긴다)',P.choose([near1,near1],[],{d:9})===-1);ok('choose: 기술이 하나뿐이면 그것을 쓴다',P.choose([far],[0],{d:3})===0);ok('choose: 목록이 비면 -1',P.choose([],[],{d:3})===-1);
 const used=[];for(let i=0;i<12;i++)used.push(P.choose(L,used,{d:1.6,run:false,away:false}));ok('choose: 한자리에 붙어 있어도 가진 기술을 모두 돌려 쓴다',new Set(used).size===3&&used.every((v,i)=>!i||v!==used[i-1]),used);}
// ── 달리기 읽기 ──
const go=(W,v,sec,dt=1/30)=>{for(let t=0;t<sec-1e-9;t+=dt){W.w.player.x+=v*dt;W.w.tick(dt);}};
{const W=world();go(W,0,.5);ok('flow: 서 있으면 달리기가 아니다',!W.A.running());go(W,5,.4);ok('flow: 달리면 0.4초 안에 안다',W.A.running());go(W,0,.35);ok('flow: 막 멈춘 순간은 아직 달리는 것으로 본다',W.A.running());go(W,0,.6);ok('flow: 곧 멈춘 것으로 본다',!W.A.running());}
{const W=world();go(W,0,.5);let any=false;for(let k=0;k<12;k++){W.w.player.x+=k<3?.13:0;W.w.tick(1/30);any=any||W.A.running();}ok('flow: 치면서 내딛는 반 칸은 달리기로 읽지 않는다(회귀: 기다리는 적이 영웅 곁에 멎어 섰다)',!any);}
{const W=world();go(W,0,.5);W.w.player.x+=3;W.w.tick(1/30);go(W,0,.1);ok('flow: 순간이동은 달리기가 아니다',!W.A.running());}
{const W=world();go(W,5,.5);W.w.room={enemies:[]};W.w.tick(1/30);ok('flow: 지역이 바뀌면 자취를 지운다',!W.A.running());W.w.player=null;let threw=false;try{W.w.tick(1/30);}catch(_){threw=true;}ok('flow: 영웅이 없어도 멈추지 않는다',!threw&&W.A.inspect().stats.errors===0,W.A.inspect());}
// ── 보스 걸음 ──
{const W=world();go(W,5,.6);const b={boss:true,x:W.w.player.x+6,y:6},h={x:W.w.player.x,y:W.w.player.y};W.w.moveAI3(b,h);W.w.moveAI3({x:b.x,y:b.y},h);W.w.moveAI3(b,{x:h.x+3,y:h.y});ok('보스는 달리는 영웅의 앞으로 질러간다',W.calls[0].x>h.x+.5,W.calls);ok('일반 몹의 목표는 바꾸지 않는다',W.calls[1].x===h.x);ok('영웅이 아닌 곳으로 가는 걸음(물러섬·기믹)은 그대로',W.calls[2].x===h.x+3);
 W.w.blocked=()=>true;W.w.moveAI3(b,h);ok('앞이 벽이면 곧장 간다',W.calls[3].x===h.x);W.w.blocked=()=>false;W.A.set({on:false});W.w.moveAI3(b,h);ok('끄면 예전 그대로',W.calls[4].x===h.x&&W.A.flow()===null&&W.A.running()===false&&W.A.edge(b)===0);}
{const W=world();go(W,5,.6);const h={x:W.w.player.x,y:0},b={boss:true,x:h.x+6,y:6};let live={spots:[{x:h.x+3,y:0}]};W.w.__STORYWORLD_BOSS_GIMMICK_R1640__={active:()=>live};W.w.moveAI3(b,h);live=null;W.w.moveAI3(b,h);ok('기믹 물건이 나와 있는 동안에는 길을 막지 않는다, 끝나면 다시 질러간다',W.calls[0].x===h.x&&W.calls[1].x>h.x+.5,W.calls);}
{const W=world({coop:'host'});go(W,5,.6);const h={x:W.w.player.x,y:0};W.w.moveAI3({boss:true,x:h.x+6,y:6},h);ok('협동에서는 쉰다',W.calls[0].x===h.x);}
{const W=world({saved:'{"on":false}'});ok('저장된 끄기를 지킨다',W.A.flow()===null);const V=world({saved:'{깨짐'});ok('저장값이 깨져도 켜진 채로 돈다',V.A.flow()!==null);}
// ── 보스 기술 문 ──
{const list=[near1,far,rain],W=world({list}),b={boss:true,x:7,y:0,beat:0,phase:0};const seq=[];for(let i=0;i<8;i++){b.storyPreparedCast150=null;const was=b.beat,c=W.w.__STORYWORLD_CAST5__.prepare(b);seq.push(c.picked.eligibleIndex);if(b.beat!==was){ok('보스 박자는 엔진 것 그대로 돌려놓는다',false,[was,b.beat]);break;}b.beat++;}
 ok('문: 멀리 있는 영웅에게 닿지 않는 기술을 쓰지 않는다(첫 번은 목록을 배우는 차례)',seq.slice(1).every(i=>i!==0),seq);ok('문: 보스 박자를 건드리지 않는다',b.beat===8,b.beat);
 const m={midboss:true,x:7,y:0,phase:0};const s2=[];for(let i=0;i<6;i++){m.storyPreparedCast150=null;s2.push(W.w.__STORYWORLD_CAST5__.prepare(m).picked.eligibleIndex);}ok('문: 중간보스도 고르고 박자는 한 번에 하나씩 는다',s2.slice(1).every(i=>i!==0)&&m.storyPatternBeat5===6,[s2,m.storyPatternBeat5]);
 const e={x:7,y:0},a=[];for(let i=0;i<4;i++){e.storyPreparedCast150=null;a.push(W.w.__STORYWORLD_CAST5__.prepare(e).picked.eligibleIndex);}ok('문: 일반 몹의 순서는 그대로',a.join()==='0,1,2,0',a);ok('오류 없음',W.A.inspect().stats.errors===0,W.A.inspect());}
// ── 배선 ──
{const html=rd('r96/runtime-text/index.html'),t=f=>html.indexOf(`<script src="./${f}"></script>`);ok('스크립트가 한 번, 일기토(R1685)·대형(R1672) 뒤에 실린다',html.split(FILE).length===2&&t(FILE)>t('duel-r1685.js')&&t(FILE)>t('press-pattern-r1672.js')&&t('press-pattern-r1672.js')>0);
 ok('공개판 확인 목록에 있다',rd('scripts/verify-r96-public.py').includes(`'${FILE}'`));ok('CI 가 두 검사를 돌린다',/r2440-cpu-check\.cjs/.test(rd('.github/workflows/pages.yml'))&&/r2440-play-check\.cjs/.test(rd('.github/workflows/pages.yml')));
 const man=rd('r96/runtime-manifest.json');for(const f of[FILE,'duel-r1685.js','press-pattern-r1672.js','combat-flow-r425.js']){const a=rd('r96/client-source/'+f),h=crypto.createHash('sha256').update(a).digest('hex');ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,rd('r96/runtime-text/'+f)===a&&man.includes(h));}
 ok('쓰는 쪽이 이 파일 없이도 돈다(있을 때만 묻는다)',['duel-r1685.js','press-pattern-r1672.js','combat-flow-r425.js'].every(f=>/__STORYWORLD_MOB_AI_R2440__/.test(rd('r96/client-source/'+f))));ok('돌진을 넣지 않았다: 빠르기 값을 바꾸지 않는다',!/\.speed\s*=|dash/i.test(src));}
console.log(`R2440 CPU ${n-bad}/${n}`);process.exit(bad?1:0);
