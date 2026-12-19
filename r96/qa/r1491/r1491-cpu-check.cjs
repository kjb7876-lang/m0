// R1491 CPU 검사: 걷는 중 몸 방향 값(moveVX150/VY150)이 몸 겹침 밀림·넉백·벽 미끄러짐에 끌려 뒤를 보지 않는다.
//  엔진 순서 그대로 흉내: 본 tick(걷기 moveActor → 겹침 풀기 separate3 가 영웅을 직접 밂) → tick150 감싸기(앞뒤 자리 차이 = moveVX150)
//  → 그 뒤에 R1491 를 싣는다(실제 index.html 에서도 본 인라인 스크립트 바로 뒤).
//  R1493: tick 이 끝난 뒤 moveVX150 은 실제 변위 그대로(게임 판정용). 몸 방향 값은 cameraTick/draw 앞에서만 끼우고
//   그 프레임이 끝나면(마이크로태스크) 또는 다음 tick 시작에서 되돌린다. run() 은 {실제 값(r.rx…), 그릴 때 값(r.vx…)} 을 함께 돌려준다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const DEG=180/Math.PI,ang=(ax,ay,bx,by)=>Math.acos(Math.max(-1,Math.min(1,(ax*bx+ay*by)/(Math.hypot(ax,ay)*Math.hypot(bx,by)))))*DEG;
const engine=`
var store={};var localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}};
let player={x:0,y:0,moving:false,direction:'front',moveVX150:0,moveVY150:0};
const SPEED=6.47;let wall=null;let scene=null;let calls=0;
function blocked(x,y){return wall?wall(x,y):false;}
function moveActor(actor,dx,dy){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.17));for(let i=0;i<steps;i++){if(!blocked(actor.x+dx/steps,actor.y))actor.x+=dx/steps;if(!blocked(actor.x,actor.y+dy/steps))actor.y+=dy/steps;}}
let camSeen=null,drawSeen=null;function cameraTick(){camSeen={vx:player.moveVX150,vy:player.moveVY150};}function draw(){drawSeen={vx:player.moveVX150,vy:player.moveVY150};}
function tick(dt){calls++;const s=scene;player.moving=!!s.walk;
 if(s.walk){const n=Math.hypot(s.walk.x,s.walk.y),k=s.slow?.62:1;moveActor(player,s.walk.x/n*SPEED*dt*k,s.walk.y/n*SPEED*dt*k);}
 if(s.snap)moveActor(player,s.snap.x,s.snap.y);
 if(s.knock)moveActor(player,s.knock.x,s.knock.y);
 if(s.blink)moveActor(player,s.blink.x,s.blink.y);
 if(s.push){player.x+=s.push.x;player.y+=s.push.y;}           // separate3: a.x+=v.x*push (moveActor 아님)
 if(s.inner){const keep=s.inner;s.inner=null;tick(dt);s.inner=keep;}
}
const tickBase150=tick;tick=function(dt){const before={x:player.x,y:player.y},r=tickBase150(dt);player.moveVX150=(player.x-before.x)/dt;player.moveVY150=(player.y-before.y)/dt;return r;};
`;
function make(){const sb={window:{},Math,Number,String,Object,Array,JSON,Promise,queueMicrotask};vm.createContext(sb);vm.runInContext(engine,sb);vm.runInContext(C('walk-face-r1491.js'),sb);return sb;}
const sb=make(),A=sb.window.__STORYWORLD_WALK_FACE_R1491__;
ok('overlay installs (wraps tick and moveActor)',A&&A.inspect().installed===true);
const run=(scene,dt=1/60,x=0,y=0)=>{vm.runInContext(`player.x=${x};player.y=${y};player.moveVX150=0;player.moveVY150=0;calls=0;`,sb);sb.scene=scene;vm.runInContext(`scene=globalThis.scene;tick(${dt});`,sb);
 const real=vm.runInContext('({rx:player.moveVX150,ry:player.moveVY150,x:player.x,y:player.y,calls})',sb);
 vm.runInContext('cameraTick();draw();',sb);const seen=vm.runInContext('({vx:camSeen.vx,vy:camSeen.vy,dvx:drawSeen.vx,dvy:drawSeen.vy})',sb);
 sb.window.__STORYWORLD_WALK_FACE_R1491__._restore();const back=vm.runInContext('({bx:player.moveVX150,by:player.moveVY150})',sb);
 return {...real,...seen,...back};};
// 1. 보통 걷기: 값이 그대로(실제 변위)
{const r=run({walk:{x:1,y:0}});ok('plain walk keeps the measured velocity',Math.abs(r.vx-6.47)<1e-6&&Math.abs(r.vy)<1e-9,r);}
// 2. 앞에서 두 적이 밀어 뒤로 밀림(겹침 풀기 0.08×2) — 고치기 전에는 몸이 뒤(180°)를 봄
{const r=run({walk:{x:1,y:0},push:{x:-.16,y:0}});
 ok('pushed back by two overlapping enemies: actually moved backward',r.x<0,r);
 ok('…but the facing velocity points where the hero walks (within 1°) at walk speed',ang(r.vx,r.vy,1,0)<1&&Math.abs(Math.hypot(r.vx,r.vy)-6.47)<1e-6,r);}
// 3. 옆·앞에서 미는 적 둘: 변위가 60° 넘게 꺾임 → 걷는 쪽
{const r=run({walk:{x:1,y:1},push:{x:-.12,y:.06}});ok('side push bending motion >50° is replaced by the walk direction',ang(r.vx,r.vy,1,1)<1,r);}
// 4. 대각선으로 벽에 비스듬히 막혀 한 축으로 미끄러짐(45°): 그대로 둔다
{sb.wallOn=true;vm.runInContext('wall=(x,y)=>y>0.0001;',sb);const r=run({walk:{x:1,y:1}});vm.runInContext('wall=null;',sb);
 ok('shallow wall slide (45°) keeps the real sliding direction',Math.abs(r.vy)<1e-9&&r.vx>0,r);}
// 5. 걷지 않고 넉백만: 손대지 않는다
{const r=run({knock:{x:-.55,y:0}});ok('knockback while standing is untouched',Math.abs(r.vx+.55*60)<1e-6,r);}
// 6. 걷는 중 마법 넉백(.55칸)은 걷기로 세지 않는다 → 걷는 방향으로 고침
{const r=run({walk:{x:0,y:1},knock:{x:0,y:-.55}});ok('caster knockback while walking does not count as the walk; facing stays on the walk',ang(r.vx,r.vy,0,1)<1,r);}
// 7. 블링크(3.8칸)는 걷기 아님. 걷기와 같은 쪽이면 손대지 않는다(순간이동 방향이 곧 걷는 방향)
{const r=run({walk:{x:1,y:0},blink:{x:3.8,y:0}});ok('a same-direction blink in a walking tick is left alone',Math.abs(r.vx-(3.8+6.47/60)*60)<1e-6,r);}
// 8. 벽에 정면으로 막혀 제자리: 걷는 쪽을 본다(벽을 보고 달림)
{vm.runInContext('wall=(x,y)=>x>0.0001;',sb);const r=run({walk:{x:1,y:0}});vm.runInContext('wall=null;',sb);
 ok('fully blocked by a wall: facing velocity is the walk direction',ang(r.vx,r.vy,1,0)<1,r);}
// 9. 안쪽에서 tick 을 한 번 더 부르는 감싸기(분할 tick)도 한 번만 고치고 두 걸음을 합친다
{const before=A.inspect().fixed;const r=run({walk:{x:1,y:0},push:{x:-.3,y:0},inner:true});
 ok('nested tick: both walk steps are merged and fixed once',r.calls===2&&A.inspect().fixed===before+1&&ang(r.vx,r.vy,1,0)<1,r);}
// 10. 낮은 fps(12fps)에서도 걷기 한 걸음(≈0.54칸)을 걷기로 센다
{const r=run({walk:{x:-1,y:0},push:{x:.7,y:0}},1/12);ok('12 fps: the long walk step still counts as the walk',ang(r.vx,r.vy,-1,0)<1,r);}
// 10b. 닷츠 검수(29번): 12fps 에서 앞으로 걷다 반대쪽 마법 넉백(.55칸, 걸음 크기 안) → 그래도 걷는 쪽
{const r=run({walk:{x:1,y:0},knock:{x:-.55,y:0}},1/12);ok('12 fps walk + opposite caster knockback (.55 inside the walk size): facing stays on the walk',ang(r.vx,r.vy,1,0)<1,r);}
{const r=run({walk:{x:1,y:0},slow:true,knock:{x:-.55,y:0}},1/12);ok('12 fps slowed walk (×.62) + opposite caster knockback: facing stays on the walk',ang(r.vx,r.vy,1,0)<1&&Math.abs(Math.hypot(r.vx,r.vy)-6.47*.62)<1e-6,r);}
// 10c. 길 노드 도착 맞춤 짧은 걸음(걸음 크기와 다름)도 걷기로 센다, 마법 넉백(.55)은 뺀다
{const r=vm.runInContext(`player.moving=true;player.moveVX150=0;player.moveVY150=(.3-.55)*12;window.__STORYWORLD_WALK_FACE_R1491__._fix({p:player,calls:[0,.3,0,-.55]},1/12);(window.__STORYWORLD_WALK_FACE_R1491__._face()||{x:0,y:0})`,sb);r.vx=r.x;r.vy=r.y;
 ok('12 fps route-snap step counts as the walk and the .55 knockback does not',ang(r.vx,r.vy,0,1)<1&&Math.abs(r.vy-3.6)<1e-6,r);}
// R1493: 게임 판정(tick 안·tick 뒤)은 실제 변위, 그리기만 몸 방향. 그리기 뒤에는 실제 값으로 돌아온다.
{const r=run({walk:{x:1,y:0},push:{x:-.16,y:0}});
 ok('R1493 after the tick, gameplay still sees the real (backward) displacement',r.rx<0&&Math.abs(r.rx-(6.47/60-.16)*60)<1e-6,r);
 ok('R1493 camera and draw see the walk direction',ang(r.vx,r.vy,1,0)<1&&ang(r.dvx,r.dvy,1,0)<1,r);
 ok('R1493 the real value comes back after the frame',Math.abs(r.bx-r.rx)<1e-9&&Math.abs(r.by-r.ry)<1e-9,r);}
{vm.runInContext('wall=(x,y)=>x>0.0001;',sb);const r=run({walk:{x:1,y:0}});vm.runInContext('wall=null;',sb);
 ok('R1493 stealth: walking into a wall stays below the run/hide speed (2.2) for gameplay',Math.hypot(r.rx,r.ry)<2.2,r);}
{vm.runInContext('player.x=0;player.y=0;player.moveVX150=0;player.moveVY150=0;wall=(x,y)=>x>0.0001;scene={walk:{x:1,y:0}};tick(1/60);cameraTick();',sb);
 const during=vm.runInContext('player.moveVX150',sb);vm.runInContext('tick(1/60);',sb);
 const inNext=vm.runInContext('player.moveVX150',sb);vm.runInContext('wall=null;',sb);sb.window.__STORYWORLD_WALK_FACE_R1491__._restore();
 ok('R1493 a new tick starts from the real value even if no microtask ran',during>6&&Math.abs(inNext)<1e-9,{during,inNext});}
// 11. 끄면 예전과 같다
{A.set(false);const r=run({walk:{x:1,y:0},push:{x:-.16,y:0}});A.set(true);ok('switch off restores the old behavior',r.vx<0&&r.rx<0,r);}
ok('no runtime errors',A.inspect().errors===0,A.inspect());
// 배선
const html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');
const at=html.indexOf('<script src="./walk-face-r1491.js"></script>');
ok('index.html loads R1491 right after the inline engine (before every overlay)',at>0&&html.indexOf('<script src="./wrap-census-r1249.js"></script>')<at&&html.indexOf('<script src="./wrap-census-r1249.js"></script>')>html.indexOf('const tickBase150=tick')&&at<html.indexOf('<script src="./face-3d-r1314.js"></script>')&&at<html.indexOf('<script src="./hwando-3d-r1302.js"></script>')&&at<html.indexOf('<script src="./auto-move-r1022.js"></script>'));
ok('engine still measures moveVX150 from the tick displacement (what R1491 corrects)',/const tickBase150=tick;tick=function\(dt\)\{const before=player\?\{x:player\.x,y:player\.y\}:null,result=tickBase150\(dt\);if\(player&&before&&dt>0\)\{player\.moveVX150=\(player\.x-before\.x\)\/dt;/.test(html));
ok('engine separation still pushes the hero directly (a.x+=v.x*push)',/function separate3\(\)\{[^}]*a\.x\+=v\.x\*push/.test(html));
const rt=path.join(R,'runtime-text','walk-face-r1491.js');
ok('runtime copy matches client-source',fs.existsSync(rt)&&fs.readFileSync(rt,'utf8')===C('walk-face-r1491.js'));
(async()=>{
{run({walk:{x:1,y:0},push:{x:-.16,y:0}});vm.runInContext('scene={walk:{x:1,y:0},push:{x:-.16,y:0}};player.x=0;player.y=0;tick(1/60);cameraTick();',sb);
 const during=vm.runInContext('player.moveVX150',sb);await Promise.resolve();await Promise.resolve();const after=vm.runInContext('player.moveVX150',sb);
 ok('R1493 the frame-end microtask puts the real value back',during>0&&after<0,{during,after});}
ok('R1493 no runtime errors',A.inspect().errors===0,A.inspect());
const fail=checks.filter(c=>!c.pass);
for(const c of checks)console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':'  '+JSON.stringify(c.detail)));
console.log(`R1491 CPU ${checks.length-fail.length}/${checks.length}`);
if(fail.length)process.exit(1);
})();
