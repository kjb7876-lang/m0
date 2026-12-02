// R1424 추격 몹 끼임 풀기 — 정적·CPU 검사(가짜 엔진). 실제 엔진 전수는 qa/r1424/stuck-census.mjs(헤드리스, 그래픽 검증 아님).
//  사용자 2026-12-02 "안전하게 다 개선적용"(game-ai 스킬: 2초쯤 못 나아가면 다시 길 찾기, 그래도 안 되면 다른 수).
//  엔진은 e.stuck(움직이려 했는데 못 움직인 게임 시간)이 .4초 넘으면 .55초마다 길을 다시 찾지만, 전수에서 길이 있는데도 2~9초 멈춘 몹이 나왔다.
//  완료 조건:
//  ① 연결: 원본 = runtime-text 사본, feel-input-r1421 바로 뒤 태그, runtime-inputs·공개 verify·CI 줄.
//  ② 쫓는(R390 engaged) 몹이 e.stuck ≥ 1.5초 + 공격·준비·쉼 아님 + 영웅까지 길 있음 → 길의 다음 지점 쪽으로 .6칸 이하 한 걸음(몸 반지름으로 막히지 않고 가는 선도 막히지 않은 곳).
//     곧장 막혔으면(벽 모서리) 옆으로 .4칸 비켜섬 중 다음 지점에 가장 가까운 곳. 지점보다 더 가지 않음. e.stuck 0, e.nav 비움.
//     (처음 판: '다음 칸 가운데 1.5칸 이내'로 옮겼으나 실제 엔진 findPath 는 지점이 성겨서 6~18칸 떨어져 거의 안 옮겼음 — qa/r1424/probe.mjs dist04.)
//  ③ 하지 않음: 속도 .3 미만(묶임·크게 느려짐 — 엔진은 못 움직인 것을 stuck 으로 셈), stuck 1.4초(경계 아래), 쫓지 않는 몹, 공격 중·원거리 준비·쉼, 길 없음(닫힌 문 너머), 사방이 막힘, 보스(크기·연출), 죽은 몹, 숨은 몹, 창·로딩 중. 어떤 경우도 .6칸 넘게 옮기지 않음.
//  ④ 같은 몹은 2초(게임)에 한 번만(길 없음이면 .5초 뒤 다시 봄 — 실제 엔진 findPath 가 가끔 빈 길을 냄). 끄기 storyworld.r1424.unstick=off. 엔진 tickEnemies 결과·예외는 그대로 전달.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const rd=p=>{try{return fs.readFileSync(path.join(R,p),'utf8');}catch(_){return '';}};
const FILE='mob-unstick-r1424.js',src=rd('client-source/'+FILE);
ok('① overlay exists',src.length>0);ok('① runtime copy matches',src.length>0&&rd('runtime-text/'+FILE)===src);
ok('① tag right after feel-input-r1421',rd('runtime-text/index.html').includes('<script src="./feel-input-r1421.js"></script><script src="./'+FILE+'"></script>'));
ok('① runtime-inputs lists it',rd('runtime-inputs.json').includes(FILE));
ok('① public verify expects it',(()=>{try{return fs.readFileSync(path.join(ROOT,'scripts','verify-r96-public.py'),'utf8').includes("'feel-input-r1421.js','"+FILE+"'");}catch(_){return false;}})());
ok('① CI runs this check',(()=>{try{return fs.readFileSync(path.join(ROOT,'.github','workflows','pages.yml'),'utf8').includes('node r96/qa/r1424/r1424-cpu-check.cjs');}catch(_){return false;}})());
function engine(o={}){const store=new Map(Object.entries(o.store||{}));
 const sb={console,Math,JSON,Number,String,Object,Array,Map,WeakMap,Set,Error,isFinite,localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},
  started:true,modal:null,loading:false,time:10,player:{x:20,y:10,hp:100},room:{enemies:[]},paths:0,ticks:0};
 sb.window=sb;
 const wall=o.wall||(()=>false);
 sb.blocked=(x,y,r)=>wall(x,y,r);
 sb.findPath=(from,to,rm,r)=>{sb.paths++;if(o.noPath)return [];return o.path?o.path.map(q=>({...q})):[{x:Math.floor(from.x)+1.5,y:Math.floor(from.y)+.5},{x:to.x,y:to.y}];};
 sb.tickEnemies=function(dt){sb.ticks++;if(o.throws)throw new Error('inner');for(const e of sb.room.enemies)if(e.stuckGrow)e.stuck+=dt;return 'r';};
 sb.__STORYWORLD_AGGRO_CHASE_R390__={engaged:e=>!e.calm};
 vm.createContext(sb);vm.runInContext(src,sb,{filename:FILE});return sb;}
const mob=(o={})=>({id:'m',x:10.5,y:10.5,hp:50,speed:1.5,ai:'melee',stuck:2,nav:[],spawnState:'active',combatProfile:{bodyBlock:{r:.28}},...o});
const moved=e=>!(e.x===10.5&&e.y===10.5);
if(src){
 {const sb=engine();const e=mob();sb.room.enemies.push(e);const r=sb.tickEnemies(1/60);
  ok('② stuck chaser steps toward the next path point (.6 tile)',Math.abs(e.x-11.1)<1e-9&&e.y===10.5,{x:e.x,y:e.y});ok('② stuck reset, nav cleared',e.stuck===0&&Array.isArray(e.nav)&&e.nav.length===0);
  ok('② engine result passed through',r==='r'&&sb.ticks===1);}
 for(const [label,eo,oo] of [['stuck 1.4 s (below 1.5)',{stuck:1.4},{}],['not chasing',{calm:true},{}],['attacking',{attack:{}},{}],['ranged windup',{rangedWindup:.3},{}],['resting',{rest:.2},{}],
  ['no path (sealed door)',{},{noPath:true}],['walled in on every side',{},{wall:(x,y,r)=>Math.hypot(x-10.5,y-10.5)>.05}],['boss',{boss:true},{}],['speed 0 (held in place, CI SW-0027 fixture / rooted)',{speed:0},{}],['heavily slowed (speed .2)',{speed:.2},{}],['speed missing',{speed:undefined},{}],['dead',{hp:0},{}],['hidden',{spawnState:'hidden'},{}]]){
  const sb=engine(oo);const e=mob(eo);sb.room.enemies.push(e);sb.tickEnemies(1/60);ok(`③ no hop: ${label}`,!moved(e),{x:e.x,y:e.y});}
 const far=[{x:16.5,y:10.5},{x:20,y:12}];
 {const sb=engine({path:far});const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);ok('② far path point (6 tiles, real engine case): one .6 step toward it',Math.abs(e.x-11.1)<1e-9&&e.y===10.5,{x:e.x,y:e.y});}
 {const sb=engine({path:[{x:10.9,y:10.5},{x:20,y:10.5}]});const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);ok('② near point (.4): stops at the point, no overshoot',Math.abs(e.x-10.9)<1e-9&&e.y===10.5,{x:e.x,y:e.y});}
 {// 벽 모서리: 오른쪽 곧장(x>10.65, y 10.2~10.8)이 막힘 → 옆으로 비켜섬
  const wall=(x,y,r)=>x+r>10.95&&y+r>10.3&&y-r<10.7;const sb=engine({path:far,wall});const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);
  const d=Math.hypot(e.x-10.5,e.y-10.5);ok('② corner: straight blocked → sidestep (moved, ≤.6, free spot)',moved(e)&&d<=.6+1e-9&&!wall(e.x,e.y,.28),{x:e.x,y:e.y,d});
  let clear=true;for(let i=1;i<=10;i++)if(wall(10.5+(e.x-10.5)*i/10,10.5+(e.y-10.5)*i/10,.28))clear=false;ok('② corner: the line to the new spot is not through a wall',clear);}
 {let maxD=0;for(const path of [far,[{x:10.5,y:30}],[{x:2,y:2}],[{x:11,y:11}]])for(const wall of [()=>false,(x,y,r)=>x+r>10.95&&y+r>10.3&&y-r<10.7,(x,y,r)=>y-r<10.1]){const sb=engine({path,wall});const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);maxD=Math.max(maxD,Math.hypot(e.x-10.5,e.y-10.5));}
  ok('③ never moves more than .6 tile (12 path×wall cases)',maxD<=.6+1e-9,{maxD});}
 {const sb=engine({noPath:true});const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);const p0=sb.paths;sb.time+=.3;sb.tickEnemies(1/60);const p1=sb.paths;sb.time+=.3;sb.tickEnemies(1/60);ok('④ no path: asks again after .5 s (not every frame)',p0===1&&p1===1&&sb.paths===2,{p0,p1,p2:sb.paths});}
 // 실제 엔진: perf-r272·r360·r979·r1301 이 실패한 길을 목적지 기준으로 잠깐 기억해 다른 몹 질의에도 빈 길을 줌 → 몹이 이미 가진 엔진 길(e.nav)을 먼저 쓴다.
 {const sb=engine({noPath:true});const e=mob({nav:[{x:10.5,y:12.5}]});sb.room.enemies.push(e);sb.tickEnemies(1/60);ok('② uses the mob\'s own engine path (e.nav) first: steps toward it without a new path query',Math.abs(e.y-11.1)<1e-9&&e.x===10.5&&sb.paths===0,{x:e.x,y:e.y,paths:sb.paths});}
 {const sb=engine();const e=mob({midboss:true,combatProfile:{bodyBlock:{r:.56}}});sb.room.enemies.push(e);sb.tickEnemies(1/60);ok('② mid-boss (midboss flag, not boss) IS helped on purpose — census: mid-bosses stuck 2~9 s with a path',moved(e),{x:e.x,y:e.y});}
 {const sb=engine();sb.modal={};const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);ok('③ no hop while a window is open',!moved(e));}
 {const sb=engine();sb.loading=true;const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);ok('③ no hop while loading',!moved(e));}
 {const sb=engine();const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);const x1=e.x;e.stuck=2;sb.time+=1;sb.tickEnemies(1/60);ok('④ same mob not again within 2 s',e.x===x1,{x1,x:e.x});
  e.stuck=2;sb.time+=1.1;sb.tickEnemies(1/60);ok('④ again after 2 s',e.x!==x1,{x:e.x});}
 {const sb=engine({store:{'storyworld.r1424.unstick':'off'}});const e=mob();sb.room.enemies.push(e);sb.tickEnemies(1/60);ok('④ off switch',!moved(e));}
 {const sb=engine({throws:true});let threw=false;try{sb.tickEnemies(1/60);}catch(_){threw=true;}ok('④ engine exception propagates',threw);}
 {const sb=engine();for(let i=0;i<40;i++)sb.room.enemies.push(mob({id:'c'+i,stuck:0}));sb.tickEnemies(1/60);ok('④ cheap: no path queries when nobody is stuck',sb.paths===0);}
}
// ⑤ 근본 원인(실제 엔진 전수): perf-r272 '길 실패 기억'이 목적지만 키로 써서, 한 몹(닫힌 문 너머 등)의 실패가 같은 영웅을 쫓는 다른 몹에도 1.5초 빈 길을 줌.
//    → 출발 칸도 키에 넣는다. 같은 출발 칸·목적지 실패는 그대로 기억(값싼 그대로), 다른 출발 칸은 다시 찾음.
{const ps=rd('client-source/perf-r272.js');let calls=0;const roomA={id:'x'};const sb={window:{},performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},setInterval(){},room:roomA,console,
  findPath:(f,t)=>{calls++;return f.x>50?[]:[t];}};sb.window=sb;vm.createContext(sb);vm.runInContext(ps,sb,{filename:'perf-r272.js'});
 const fp=sb.findPath,H={x:20.4,y:20.6};
 fp({x:60.5,y:10.5},H,roomA,.28);const a=fp({x:12.5,y:10.5},H,roomA,.28);ok('⑤ R272: one mob\'s failed path does not blank another mob\'s path to the same hero',a.length===1&&calls===2,{calls,len:a.length});
 fp({x:60.7,y:10.2},H,roomA,.28);ok('⑤ R272: same start cell + same goal failure still remembered (no re-search)',calls===2,{calls});
 ok('⑤ R272 runtime copy matches',rd('runtime-text/perf-r272.js')===ps);}
const fail=checks.filter(x=>!x.pass);for(const x of checks)console.log((x.pass?'PASS ':'FAIL ')+x.name+(x.pass?'':' '+JSON.stringify(x.detail||'')));
console.log(`R1424 ${checks.length-fail.length}/${checks.length}`);if(fail.length)process.exit(1);
