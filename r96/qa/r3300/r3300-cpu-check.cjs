// R3300 지형에 막히지 않는 길 찾기 — 정적·CPU 검사(작은 가짜 방). 진짜 엔진 검사는 r3300-play-check.cjs, 전 지역 전후 재기는 nav-census.cjs. 그림·GPU·손맛 검증은 아니다.
//  사용자 2026-12-27 "보스및 일반몹 ai, 플레이어 길찾기 ai 특히 지형에 막혀서 움직임제한되는거 이거 개선상향해줘".
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});const rd=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return'';}},rt=p=>{try{return fs.readFileSync(path.join(ROOT,p),'utf8');}catch(_){return'';}};
const FILE='terrain-nav-r3300.js',src=rd('client-source/'+FILE),html=rd('runtime-text/index.html');
ok('① 원본이 있고 실행 사본과 같다',src&&rd('runtime-text/'+FILE)===src);ok('① 태그는 mob-rules-r2680 바로 뒤',html.includes('<script src="./mob-rules-r2680.js"></script>\n<script src="./'+FILE+'"></script>'));
ok('① runtime-inputs 에 있다',rd('runtime-inputs.json').includes('"'+FILE+'"'));ok('① 공개 검사 목록에 있다',rt('scripts/verify-r96-public.py').includes("'"+FILE+"'"));ok('① CI 가 두 검사를 돌린다',rt('.github/workflows/pages.yml').includes('r3300/r3300-cpu-check.cjs')&&rt('.github/workflows/pages.yml').includes('r3300/r3300-play-check.cjs'));
const NAV="window.__STORYWORLD_NAV_R3300__?.",ai=(html.match(/^function moveAI3\(e,goal,dt\)\{[\s\S]*?\n [\s\S]*?\n [^\n]*\n/m)||[''])[0];
ok('② 엔진 걸음이 다음 디딜 곳을 먼저 묻는다',ai.includes(NAV+'next(e,goal)'));ok('② 벽 너머의 쏘는 몹은 맴돌지도, 물러서지도, 뒷자리에 굳지도 않는다',(html.match(/NAV_R3300__\?\.sees\(e\)!==false/g)||[]).length===3);
for(const f of['duel-r1685.js','press-pattern-r1672.js','enemy-rules-r1053.js'])ok('② '+f+' 도 보이는지 묻는다',rd('client-source/'+f).includes(NAV+'sees(e)'));ok('② 끼임 풀기(R1424)가 진짜 반지름을 쓴다',rd('client-source/mob-unstick-r1424.js').includes(NAV+'radius(e)'));

for(const [f,k,n] of[['combat-flow-r425.js','way','허락된 방향으로 꺾어 걷기'],['play-r113.js','way','무리 벌리기'],['play-r115.js','way','몹 간격'],['dys-ranged-r1210.js','sees','벽 너머에서 물러서지 않기'],['dys-ranged-r1210.js','steady','모서리와 좁은 목에서 서지 않기']])ok('② '+f+' '+n,rd('client-source/'+f).includes('NAV_R3300__?.'+k+'?.(e)')||rd('client-source/'+f).includes('N?.'+k+'?.(e)'));

/* 가짜 방: 벽은 사각형 [x0,y0,x1,y1]. 문은 열기 전까지 벽이다 */
function world(walls,o={}){const store=new Map(Object.entries(o.store||{})),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let asks=0,toasts=0;
 const sb={console,Math,JSON,Number,String,Object,Array,Map,Set,WeakMap,Uint8Array,Uint16Array,Infinity,isFinite,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},time:1,N:30,started:true,modal:null,loading:false,document:{readyState:'complete'},
  distance:dist,norm:(x,y)=>{const l=Math.hypot(x,y)||1;return{x:x/l,y:y/l};},facing:()=>'right',route:[],moves:[]};sb.window=sb;
 sb.player={x:o.hero?.[0]??20,y:o.hero?.[1]??10,hp:100};sb.room={id:'t',enemies:[],exploration:{bounds:[0,0,30,30],expanded:true},engaged:false};sb.walls=walls;sb.doors=o.doors||[];sb.gen=0;
 sb.__STORYWORLD_WORLD_R74__={generation:()=>sb.gen};sb.__STORYWORLD_STORY_COMBAT_R54__={extended:()=>true,radius:e=>e.combatProfile.bodyBlock.r+.14};
 const hit=(w,x,y,r)=>x>w[0]-r&&x<w[2]+r&&y>w[1]-r&&y<w[3]+r;sb.blocked=(x,y,r=.27)=>{asks++;return x-r<0||y-r<0||x+r>30||y+r>30||sb.walls.some(w=>hit(w,x,y,r))||sb.doors.some(w=>hit(w,x,y,r));};
 sb.clearPath3=(a,b,r=.29)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.18));for(let i=1;i<=n;i++)if(sb.blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,r))return false;return true;};sb.clearLine=(a,b)=>sb.clearPath3(a,b,.12);
 sb.moveActor=(e,dx,dy,r)=>{r=e===sb.player?.27:e.combatProfile.bodyBlock.r+.14;const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.17));for(let i=0;i<n;i++){if(!sb.blocked(e.x+dx/n,e.y,r))e.x+=dx/n;if(!sb.blocked(e.x,e.y+dy/n,r))e.y+=dy/n;}};
 sb.enginePaths=0;sb.findPath=(a,b,r,rad=.29)=>{sb.enginePaths++;return sb.clearPath3(a,b,rad)?[{x:b.x,y:b.y}]:[];};sb.commandMove=p=>{const f=sb.findPath(sb.player,p);sb.moves.push(p);if(f.length)sb.route=f;else toasts++;};sb.tick=()=>{};
 vm.createContext(sb);vm.runInContext(ai,sb);vm.runInContext(src,sb,{filename:FILE});sb.api=sb.__STORYWORLD_NAV_R3300__;sb.count=()=>asks;sb.toasts=()=>toasts;
 sb.mob=(x,y,r=.28,sp=1.5)=>{const e={x,y,hp:10,speed:sp,stuck:0,nav:[],navAt:-9,combatProfile:{bodyBlock:{r},attackShape:{range:1.3}}};sb.room.enemies.push(e);return e;};
 sb.chase=(e,sec,goal)=>{let far=0,t=0;for(;t<sec;t+=1/30){sb.time+=1/30;const x=e.x,y=e.y;sb.moveAI3(e,goal||sb.player,1/30);far=Math.max(far,Math.hypot(e.x-x,e.y-y));sb.tick(1/30);if(dist(e,goal||sb.player)<1.35&&(goal||sb.clearLine(e,sb.player)))break;}return{t,far,d:dist(e,goal||sb.player)};};return sb;}
if(src&&ai){
 /* ③ 벽을 돌아 닿는다 */
 {const w=world([[14.8,4,15.2,16]]),e=w.mob(12,10),r=w.chase(e,14);ok('③ 세로 벽을 돌아 영웅에게 닿는다',r.d<1.4,r);ok('③ 한 장면 걸음은 속도만큼뿐(순간이동 없음)',r.far<=1.5/30+1e-6,r.far);}
 {const w=world([[10,8,18,8.3],[10,12,18,12.3],[17.7,8,18,12.3]]),e=w.mob(16,10),r=w.chase(e,20);ok('③ ㄷ자 막다른 곳에서도 뒤로 돌아 나온다',r.d<1.4,r);}
 /* ④ 진짜 걸음 반지름: .6칸 틈은 몸(.28)으로는 들어가 보이지만 걸음(.42)은 못 지난다 → 먼 문으로 */
 {const w=world([[14.8,0,15.2,9.7],[14.8,10.3,15.2,20],[14.8,22,15.2,30]]),e=w.mob(12,10),r=w.chase(e,30);ok('④ 못 지나는 틈 대신 지날 수 있는 길로 간다',r.d<1.4,r);}
 /* ⑤ 벽에 붙은 영웅에게 큰 몸도 다가온다 */
 {const w=world([[14.8,4,15.2,16],[19.5,9.7,24,24]],{hero:[19.22,10.4]}),e=w.mob(12,10,.52),r=w.chase(e,16);ok('⑤ 벽에 붙은 영웅에게 보스 몸도 다가온다',r.d<1.9,r);}
 /* ⑥ 문 */
 {const w=world([[14.8,0,15.2,9],[14.8,11,15.2,30]],{doors:[[14.8,9,15.2,11]]}),e=w.mob(12,10),r=w.chase(e,3);ok('⑥ 닫힌 문 너머로는 길을 내지 않는다',w.api.next(e,w.player)===null&&e.x<14.5,e.x);w.doors.length=0;w.gen++;const q=w.chase(e,12);ok('⑥ 문이 열리면 곧 지나간다',q.d<1.4,q);}
 {const w=world([[14.8,0,15.2,9],[14.8,11,15.2,30]],{doors:[[14.8,9,15.2,11]]}),e=w.mob(12,10);w.chase(e,2);w.doors.length=0;const q=w.chase(e,20);ok('⑥ 알림 없이 치워진 장애물도 몇 초 안에 알아챈다',q.d<1.4,q);}
 /* ⑦ 여럿이 흐름 하나를 함께 쓴다 */
 {const w=world([[14.8,4,15.2,16]]),L=[];for(let i=0;i<40;i++)L.push(w.mob(6+i%8,6+Math.floor(i/8)*1.6));for(let k=0;k<30;k++){w.time+=1/30;for(const e of L)w.moveAI3(e,w.player,1/30);}const s=w.api.inspect().stats;ok('⑦ 마흔 마리가 흐름 하나로 모두 길을 받는다',s.fields===1&&L.every(e=>e.x>6||e.y>6)&&s.unreachable===0,s);ok('⑦ 오류 없음',s.errors===0,w.api.inspect().lastError);}
 {const w=world([[14.8,4,15.2,16]]),e=w.mob(12,10);for(let i=0;i<30;i++){w.time+=1/30;w.moveAI3(e,w.player,1/30);}w.time+=.4;w.api.next(e,w.player);const c0=w.count();for(let i=0;i<20;i++){w.time+=.005;w.api.next(e,w.player);}ok('⑦ 거듭 물어도 벽을 다시 재지 않는다(.1초에 한 번만)',w.count()-c0<160,w.count()-c0);}
 /* ⑧ 영웅이 아닌 곳으로 갈 때 */
 {const w=world([[14.8,4,15.2,16]],{hero:[3,27]}),e=w.mob(18,10),r=w.chase(e,16,{x:12,y:10});ok('⑧ 제자리로 돌아갈 때도 벽을 돈다',r.d<1.4,r);const p=w.findPath(e,{x:18,y:10},w.room,.28);ok('⑧ 몹이 묻는 findPath 도 예산 없이 진짜 길을 준다',p.length>1&&w.enginePaths===0,p.length);}
 /* R3313: 달리는 영웅이 벽에 잠깐 가려질 때마다 반대쪽으로 도는 길을 곧바로 내, 몹이 반 걸음 갔다 되돌아섰다(r2440 calm, cult04) */
 {/* 위로 쫓던 몹: 영웅이 벽 뒤로 숨는 순간 가까운 길은 아래쪽이다. run = 영웅이 쉬지 않고 달린 시간(R2440 이 잰다) */const up=run=>{const w=world([[14.8,4,15.2,16]],{hero:[14.2,6]}),e=w.mob(14.3,13.2);if(run!==undefined)w.__STORYWORLD_MOB_AI_R2440__={flow:()=>({run})};for(let i=0;i<20;i++){w.time+=1/30;w.player.y=6-i*.01;w.moveAI3(e,w.player,1/30);}const y0=e.y;let first=null;for(let i=0;i<60;i++){w.time+=1/30;w.player.x=17+(i%2)*.6;w.player.y=11;w.moveAI3(e,w.player,1/30);if(first===null&&e.y>y0+.05)first=i/30;}return{first,go:e.y-y0};},u=up(3),v=up(.6),n=up();
  ok('R3313 계속 달리는 영웅이 막 가려졌을 때 방금 걸어온 쪽으로 곧바로 되돌아서지 않는다(.3초 넘게 더 지켜본다)',u.first!==null&&u.first-v.first>=.3,[u,v]);ok('R3313 그래도 1초 안에는 돌아서 쫓는다',u.first!==null&&u.first<=1&&u.go>.5,u);
  ok('R3313 달리다 멈추거나 막 달리기 시작한 영웅, 달리기를 재지 못하는 곳에서는 예전처럼 바로 돈다',v.first<.45&&n.first===v.first,[v,n]);}
 /* ⑨ 보이는가 */
 {const w=world([[14.8,4,15.2,16]]),e=w.mob(12,10),f=w.mob(20,14);ok('⑨ sees: 벽 너머 거짓, 트인 곳 참',w.api.sees(e)===false&&w.api.sees(f)===true);}
 /* 쏘는 적이 설 자리와 뒤로 밀지 않기 */
 {const w=world([[14.8,4,15.2,16]]),e=w.mob(12,10);ok('⑨ steady: 영웅이 막 달려온 때는 간섭하지 않는다',w.api.steady(e)===true);w.time+=1;ok('⑨ steady: 벽 너머에서는 서지 않는다',w.api.steady(e)===false);e.x=14.2;e.y=19;w.time+=1;const a=w.api.steady(e);w.time+=.6;ok('⑨ steady: 막 보이기 시작하면 조금 더 들어오고, 그 뒤에는 선다',a===false&&w.api.steady(e)===true);
  const f=w.mob(13,18.8);w.time+=1;w.moveAI3(f,w.player,1/30);const wf=w.api.way(f);w.time+=.02;ok('⑨ steady: 벽을 도는 적이 뒤에 있으면 자리를 내준다',wf?w.api.steady(e)===false:w.api.steady(e)===true,wf);ok('⑨ way: 트인 곳의 적에게는 없다',w.api.way(e)===null);}
 /* ⑩ 영웅 */
 {const w=world([[22,8,26,12]]);w.commandMove({x:22.4,y:10});const p=w.moves[0];ok('⑩ 벽을 누르면 가장 가까운 설 자리로 간다',w.toasts()===0&&w.route.length&&!w.blocked(p.x,p.y,.29)&&Math.hypot(p.x-22.4,p.y-10)<1.2,p);w.commandMove({x:20,y:12});ok('⑩ 걸을 수 있는 곳을 누르면 그 점 그대로',w.moves[1].x===20&&w.moves[1].y===12);w.commandMove({x:24,y:-9});ok('⑩ 맵 밖 먼 곳은 예전처럼 알린다',w.toasts()===1);}
 {const w=world([[18,8,24,8.4],[18,11.6,24,12],[18,8,18.4,12]],{doors:[[23.6,8,24,12]],hero:[21,10]});ok('⑩ 닫힌 방에서는 여전히 길이 없다',w.findPath(w.player,{x:10,y:10}).length===0);}
 {const w=world([[21.36,9.2,21.64,30]],{hero:[21.05,10.3]});const p=w.findPath(w.player,{x:23,y:12},w.room,.29);ok('⑩ 선 칸 가운데가 막혀 엔진이 포기한 길을 다시 찾는다',p.length>1,p);let q=w.player,good=true;for(const v of p){good=good&&w.clearPath3(q,v,.25);q=v;}ok('⑩ 그 길은 걸을 수 있다',good);}
 /* ⑪ 끄기 */
 {const w=world([[14.8,4,15.2,16],[22,8,26,12]],{store:{'storyworld.r3300.nav':'{"on":false}'}}),e=w.mob(12,10);ok('⑪ 끄면 예전 그대로',w.api.next(e,w.player)===null&&w.api.sees(e)===true);w.commandMove({x:22.4,y:10});ok('⑪ 끄면 벽 누르기도 예전처럼 거절',w.toasts()===1);}
}
let bad=0;for(const c of checks){if(!c.pass){bad++;console.log('FAIL',c.name,JSON.stringify(c.detail??null));}}console.log(`R3300 cpu ${checks.length-bad}/${checks.length}`);process.exitCode=bad?1:0;
