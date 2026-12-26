// R1484 보스 생동감(12-17, 죠죠 실제 플레이 의견 "탑 보스 모션이 매우 부자연스럽다")
//  보스 3D 오버레이 12종(R1312·R1315·R1316·R1317·R1322·R1322C·R1329·R1330·R1338·R1343·R1382·R1410)이 같은 동작 코드를 쓴다.
//  그 코드에서 고칠 수 있는 것만 여기서 고친다. 새 리깅·새 동작 클립이 필요한 것은 Dots 요청(편지 08).
//  1) 피격 굳음: 맞을 때마다 hit 클립을 처음부터 다시 틀어 연속 피격이면 hit 마지막 프레임에 멈춰 있었다
//     → hit 클립이 끝난 뒤 .9초 동안은 새로 틀지 않는다(그동안의 피격은 아래 4)의 몸 젖힘으로만).
//  2) 걷기·서기 깜빡임: 움직임 판정이 한 프레임씩 바뀌면 걷기·서기 클립이 번갈아 섞였다 → .22초 이상 바뀐 채일 때만 바꾼다.
//  3) 죽음이 잘림: 사망 클립(1.8~2.0초)보다 짧은 1.7초에 모델을 숨겼다 → 사망 클립 길이 + .35초(최대 3초).
//  4) 탑 보스방 안에서만: 숨쉬기(키 ±1.2%)·좌우 흔들림(±1.4°)·걸을 때 앞으로 기울기(4°)·공격 들어갈 때 숙이기·맞을 때 뒤로 젖힘(5°, .22초).
//     모델의 뼈는 건드리지 않고 모델 묶음(group)의 기울기·크기만 바꾼다. 오버레이가 매 장면 자리·크기를 다시 정하므로 값이 쌓이지 않는다.
//  끄기: localStorage storyworld.r1484.bossLife = '0'(1~4 모두), '2'(1~3 만, 4 끔).
(()=>{'use strict';
if(window.__STORYWORLD_BOSS_LIFE_R1484__)return;
const REV='R1484-boss-life-1',KEY='storyworld.r1484.bossLife';
const C=Object.freeze({HIT_GAP:.9,WALK_HOLD:.22,DEATH_PAD:.35,DEATH_MAX:3,BREATH_HZ:.32,BREATH_Y:.012,BREATH_XZ:.006,SWAY_X:.018,SWAY_Z:.024,LEAN_WALK:.07,LEAN_ATTACK:.06,ATTACK_DIP:.35,RECOIL:.09,RECOIL_T:.22,EASE:6});
const stats={retrigger:0,skipped:0,walkHeld:0,deathLong:0,applied:0,recoils:0};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const fin=v=>Number.isFinite(v);
function mode(){const v=G(()=>localStorage.getItem(KEY),null);return v==='0'?0:v==='2'?2:3;}
let modeCache=3,modeAt=-1e9;
function m(){const t=G(()=>performance.now(),0);if(t-modeAt>1000){modeAt=t;modeCache=mode();}return modeCache;}
const fixOn=()=>m()>=2,lifeOn=()=>m()>=3;
function inTower(){return !!G(()=>room&&room.towerR1431===true,false);}
function st(i){let s=i.r1484;if(!s){s=i.r1484={ph:Math.random()*Math.PI*2,kick:-1e9,lean:0,lt:NaN,walk:undefined,flip:NaN,applied:false};}return s;}
// 1) 피격: 새로 틀어도 되면 true. 반동(4)은 틀지 않아도 남긴다.
function retrigger(i,t){if(!i)return true;const s=st(i);s.kick=t;stats.recoils++;if(!fixOn())return true;
 const h=G(()=>i.actions.hit.clip.duration,.4);if(fin(i.hitAt)&&fin(t)&&t-i.hitAt>=0&&t-i.hitAt<h+C.HIT_GAP){stats.skipped++;return false;}stats.retrigger++;return true;}
// 2) 걷기 판정 늦추기
function walk(i,mv,t,sure){mv=!!mv;if(!i||!fixOn()||!fin(t))return mv;const s=st(i);if(mv&&sure===true){s.walk=true;s.flip=NaN;return true;}/* R2380: 스스로 걷는 것이 확실하면 기다리지 않는다(.22초 선 채로 미끄러졌다) */if(s.walk===undefined){s.walk=mv;return mv;}
 if(mv===s.walk){s.flip=NaN;return mv;}if(!fin(s.flip))s.flip=t;if(t-s.flip>=C.WALK_HOLD||t<s.flip){s.walk=mv;s.flip=NaN;return mv;}stats.walkHeld++;return s.walk;}
// 3) 사망 연출 길이
function deathHold(i,base){const d=G(()=>i.actions.death.clip.duration,NaN);if(!fixOn()||!fin(d)||d<=0)return base;const v=Math.min(C.DEATH_MAX,Math.max(base,d+C.DEATH_PAD));if(v>base)stats.deathLong++;return v;}
// 4) 탑 보스방 안 몸짓(오버레이가 자리·크기를 정한 뒤 부른다)
function reset(g,s){if(s.applied){g.rotation.x=0;g.rotation.z=0;s.applied=false;s.lean=0;}}
function apply(i,e,dead,t){const g=i&&i.g;if(!g||!g.rotation||!g.scale)return;const s=st(i);const dt=fin(s.lt)&&fin(t)?Math.max(0,Math.min(.1,t-s.lt)):0;s.lt=t;
 if(!lifeOn()||dead||!inTower()||!fin(t)){reset(g,s);return;}
 if(g.rotation.order!=='YXZ')g.rotation.order='YXZ';
 const pose=i.pose,pt=fin(i.poseT)?i.poseT:0;
 const leanT=pose==='walk'?C.LEAN_WALK:pose==='attack'?C.LEAN_ATTACK*Math.sin(Math.min(1,pt/C.ATTACK_DIP)*Math.PI*.5):0;
 s.lean+=(leanT-s.lean)*Math.min(1,dt*C.EASE);
 const ph=s.ph+t*C.BREATH_HZ*Math.PI*2,amt=pose==='idle'?1:pose==='walk'?.35:pose==='attack'?.5:.25,b=Math.sin(ph);
 let rx=s.lean+b*C.SWAY_X*amt;const rz=Math.sin(ph*.5+1.3)*C.SWAY_Z*amt;
 const k=t-s.kick;if(k>=0&&k<C.RECOIL_T)rx-=C.RECOIL*Math.sin(k/C.RECOIL_T*Math.PI);
 g.rotation.x=rx;g.rotation.z=rz;
 const sy=1+b*C.BREATH_Y*amt,sxz=1-b*C.BREATH_XZ*amt;g.scale.set(g.scale.x*sxz,g.scale.y*sy,g.scale.z*sxz);
 s.applied=true;stats.applied++;}
window.__STORYWORLD_BOSS_LIFE_R1484__=Object.freeze({revision:REV,C,retrigger,walk,deathHold,apply,mode:m,inTower,stats:()=>({...stats})});
})();
