// R1491 — 사용자 2026-12-17 "히든에고영웅등 영웅들이 길잡이등으로 플레이할때 뒤나이상한곳을보고 움직이는버그 조사개선".
//  원인: 몸 방향(3D R1302·R1314, 2D 규칙 등)은 player.moveVX150/VY150 을 '이동 방향' 으로 쓴다. 그런데 이 값은 본 인라인
//   tick 감싸기(tick150)가 tick 앞뒤 자리 차이로 잰 '실제 변위' 라서, 걷기 한 걸음 뒤에 붙는 밀림이 함께 들어간다.
//   · separate3(몸 겹침 풀기): 겹친 적 하나마다 tick 마다 최대 0.08칸씩 영웅을 밀어낸다(60fps 걷기 한 걸음 ≈ 0.11칸).
//     적 두셋이 앞·옆에서 붙으면 그 tick 의 실제 변위가 옆·뒤를 가리킨다 → 걷는 동작 그대로 몸이 뒤나 엉뚱한 쪽을 본다.
//   · 마법형 적 맞았을 때 0.55칸 밀림, 벽에 비스듬히 막힌 미끄러짐도 같은 길로 들어온다.
//   길잡이·오토처럼 적 사이를 지나 다니는 플레이에서 자주 보이고, 손으로 걸을 때도 같은 일이 생긴다(모든 영웅·형태 공통).
//  고침: 엔진이 그 tick 에 실제로 걸린 '걷기 한 걸음'(moveActor(player, …) 가운데 걷기 크기 이하)을 모아 둔다. tick 이 끝난 뒤
//   영웅이 걷는 중(player.moving)이고 실제 변위가 그 걷기 방향과 50° 넘게 어긋나거나 걷기 속도의 40% 아래로 줄었으면,
//   그 걷기 방향·걷기 속도를 '그릴 때 쓸 몸 방향' 으로 모아 둔다. 어긋남이 작으면(보통 걷기·얕은 벽 미끄러짐) 손대지 않는다.
//   자리·충돌·피해·길찾기는 그대로다. 걷지 않을 때(넉백만 받는 중 등)도 그대로다.
//  R1493(2026-12-18, 제미나이 69번 지적 확인): moveVX150 은 게임 판정에도 쓰인다(사몽 잠입 방 숨기·뛰기 판정 2.2, 메테오 예고
//   앞당김 등). 2판은 tick 이 끝날 때 값을 바꿔 써서, 벽·적에 막혀 제자리 걸음이면 실제로는 멈췄는데 걷기 속도로 보여
//   숨기가 풀리고 순찰이 깰 수 있었다. 3판: tick 안(모든 게임 판정)에서는 실제 변위를 그대로 두고, 프레임의 tick 이 다
//   끝난 뒤 카메라·그리기 동안에만 몸 방향 값을 잠깐 끼우고 그 프레임이 끝나면(마이크로태스크) 실제 값으로 되돌린다.
//  끄기: localStorage['storyworld.r1491.walkFace']='off'. 점검: window.__STORYWORLD_WALK_FACE_R1491__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_WALK_FACE_R1491__)return;
const REV='R1491-walk-face-3',KNOCK=.55,KEY='storyworld.r1491.walkFace',TURN=50*Math.PI/180,SLOW=.4;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={ticks:0,walks:0,fixed:0,slowFixed:0,shown:0,restored:0,errors:0};let lastError=null,lastDev=null;
const fin=Number.isFinite;
let rec=null,installed=false,face=null,swap=null;
function speed(){try{return typeof SPEED==='number'&&SPEED>0?SPEED:6.5;}catch(_){return 6.5;}}
function fix(r,dt){
 let p=null;try{p=player;}catch(_){return;}
 if(!on||!p||p!==r.p||!(dt>0)||dt>.25||p.moving!==true)return;
 stats.ticks++;
 // 걷기 한 걸음: 엔진은 정확히 속도×dt(느려짐이면 ×.62)만큼 moveActor 를 부른다. 그 크기와 딱 맞는 부름이 있으면 그것만 쓴다.
 //  없으면(노드 도착 맞춤 한 걸음: 남은 거리 < 속도×dt+.04, 또는 다른 덧입힘이 걸음 크기를 바꾼 경우) 속도×dt 근처 이하의
 //  부름을 쓰되, 마법 넉백(정확히 .55칸)은 뺀다. 낮은 fps(12fps 쯤)에서는 .55칸이 걸음 크기 안에 들어오기 때문(닷츠 검수 29번).
 //  블링크·대시(3.8칸)·자동 회피(1.7칸)는 크기로 빠진다.
 const base=speed()*dt,lim=base*1.06+.05,c=r.calls,tol=1e-6*Math.max(1,base);
 let sx=0,sy=0,ex=0,ey=0,exact=false;
 for(let i=0;i<c.length;i+=2){const dx=c[i],dy=c[i+1],d=Math.hypot(dx,dy);if(!(d>1e-6&&d<=lim))continue;
  if(Math.abs(d-base)<=tol||Math.abs(d-base*.62)<=tol){ex+=dx;ey+=dy;exact=true;}
  else if(Math.abs(d-KNOCK)>1e-7){sx+=dx;sy+=dy;}}
 if(exact){sx=ex;sy=ey;}
 const w=Math.hypot(sx,sy);if(!(w>1e-6))return;
 stats.walks++;
 const vx=+p.moveVX150||0,vy=+p.moveVY150||0,v=Math.hypot(vx,vy),want=w/dt;
 const dev=v>1e-6?Math.acos(Math.max(-1,Math.min(1,(vx*sx+vy*sy)/(v*w)))):Math.PI;lastDev=dev;
 if(dev<=TURN&&v>=SLOW*want)return;
 if(dev<=TURN)stats.slowFixed++;else stats.fixed++;
 face={p,x:sx/dt,y:sy/dt};
}
// 그릴 때만 몸 방향을 끼운다. 다음 마이크로태스크(이 프레임 콜백이 끝난 뒤)나 다음 tick 시작에서 실제 값으로 되돌린다.
function restore(){const w=swap;swap=null;if(!w)return;
 if(w.p.moveVX150===w.fx&&w.p.moveVY150===w.fy){w.p.moveVX150=w.vx;w.p.moveVY150=w.vy;stats.restored++;}}
function show(){
 if(!on||!face||swap)return;let p=null;try{p=player;}catch(_){return;}
 if(!p||face.p!==p||p.moving!==true)return;
 swap={p,vx:p.moveVX150,vy:p.moveVY150,fx:face.x,fy:face.y};p.moveVX150=face.x;p.moveVY150=face.y;stats.shown++;
 try{queueMicrotask(restore);}catch(_){Promise.resolve().then(restore);}
}
function install(){
 if(installed)return true;
 let mv,tk;try{mv=moveActor;tk=tick;}catch(_){return false;}
 if(typeof mv!=='function'||typeof tk!=='function')return false;
 moveActor=function(actor,dx,dy){if(rec&&actor&&actor===rec.p){const x=+dx,y=+dy;if(fin(x)&&fin(y))rec.calls.push(x,y);}return mv.apply(this,arguments);};
 tick=function(dt){
  if(rec)return tk.apply(this,arguments);                 // 안쪽에서 다시 부른 tick 은 바깥 기록에 합친다
  restore();face=null;                                    // 게임 판정은 늘 실제 변위로
  let p=null;try{p=player;}catch(_){}
  rec={p,calls:[]};
  try{return tk.apply(this,arguments);}
  finally{const r=rec;rec=null;try{fix(r,+dt);}catch(e){stats.errors++;lastError=String(e&&e.stack||e).slice(0,240);}}
 };
 // 프레임 순서: tick ×n → cameraTick → draw(3D 그리기 포함). 카메라와 그리기 앞에서 몸 방향을 끼운다.
 const wrapShow=name=>{let f;try{f=name==='cameraTick'?cameraTick:draw;}catch(_){return;}if(typeof f!=='function')return;
  const w=function(){try{show();}catch(e){stats.errors++;lastError=String(e&&e.stack||e).slice(0,240);}return f.apply(this,arguments);};
  if(name==='cameraTick')cameraTick=w;else draw=w;};
 wrapShow('cameraTick');wrapShow('draw');
 installed=true;return true;
}
install();
window.__STORYWORLD_WALK_FACE_R1491__=Object.freeze({REV,
 inspect:()=>({REV,on,installed,...stats,showing:!!swap,face:face?{x:+face.x.toFixed(3),y:+face.y.toFixed(3)}:null,lastDev:lastDev==null?null:+(lastDev*180/Math.PI).toFixed(1),lastError}),
 set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},
 _fix:fix,_show:show,_restore:restore,_face:()=>face});
})();
