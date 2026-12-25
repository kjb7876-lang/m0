// R2380 걸음 재기 — 몹·보스가 '스스로 걷는 중인가, 얼마나 빨리 걷는가'를 한 곳에서 잰다.
//  (사용자 2026-12-25 "맨처음 뿌리보스등 모든몹과 보스들이 이동시에 이동모션이 제대로 나가지 않는문제 꼭 개선디버깅해줘")
//  3D 몸 열두 덧씌우기(R1312~R1410)와 새 보스 3D(R1590)가 이 값을 쓴다:
//   · keep   : 걷는 중에 맞으면 피격 동작으로 굳지 않고 걷기를 잇는다(그 전에는 몸이 피격 자세로 멈춘 채 자리만 미끄러졌다).
//   · flinch : 대신 맞은 순간 .3초 동안 피격 동작을 걷기 위에 옅게 얹는다(다리는 계속 걷는다). 번쩍임·밀림·판정은 그대로.
//   · rate   : 걷기 동작의 빠르기 = 실제 걸은 빠르기 ÷ 걷기 동작의 보통 걸음(1.04칸/초). 그 전에는 몹 표의 speed 만 봤다.
//  걸음은 R425 가 적는 '적이 스스로 걸은 걸음'(밀려남·넉백 제외)을 먼저 보고, 없으면(협동·제외 적) 자리 변화로 잰다.
//  판정·AI·이동 속도는 읽기만 한다. 이 파일이 없으면 3D 몸은 예전 식으로 돈다. 검사 qa/r2380.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_WALK_PACE_R2380__)return;
// NATURAL 걷기 동작 한 배속의 빠르기(칸/초), STEP 이보다 빨라야 걸음, ON·OFF 걷기로·아님으로 바꾸기까지(초), JUMP 순간 이동으로 볼 한 번의 거리(칸), FLINCH 얹는 시간(초)과 세기
const C=Object.freeze({NATURAL:1.04,LO:.5,HI:2.4,STEP:.18,ON:.06,OFF:.1,TAU:.07,JUMP:.9,GAP:.25,FLINCH:.3,FLINCH_W:.4});
const S=new WeakMap(),fin=v=>typeof v==='number'&&Number.isFinite(v),T=()=>{try{return typeof time==='number'&&Number.isFinite(time)?time:0;}catch(_){return 0;}};
/** 스스로 걸은 빠르기. 기록이 없으면 null */
function own(e,t){try{const F=window.__STORYWORLD_COMBAT_FLOW_R425__,o=F?.ownOn?.()?F.ownStep?.(e):null;return o&&fin(o.t)&&fin(o.sp)&&t-o.t>=-1e-6&&t-o.t<.12?o.sp:null;}catch(_){return null;}}
function see(e){if(!e||typeof e!=='object')return null;const t=T();let s=S.get(e);if(!s||t<s.t){S.set(e,s={t,x:e.x,y:e.y,v:0,on:false,flip:t});return s;}
 const dt=t-s.t;if(dt<=0)return s;const d=Math.hypot(e.x-s.x,e.y-s.y);s.t=t;s.x=e.x;s.y=e.y;
 if(dt>C.GAP){s.v=0;s.on=false;s.flip=t;return s;}
 const o=own(e,t),v=o!==null?o:fin(d)&&d<C.JUMP&&!(e.hitTimer>0)?d/dt:0;
 s.v+=(v-s.v)*(1-Math.exp(-dt/C.TAU));const go=v>C.STEP;if(go===s.on)s.flip=t;else if(t-s.flip>=(go?C.ON:C.OFF)-1e-6){s.on=go;s.flip=t;}return s;}
const speed=e=>see(e)?.v||0,walking=e=>see(e)?.on===true,rate=e=>Math.max(C.LO,Math.min(C.HI,speed(e)/C.NATURAL));
/** 지금 피격 동작 대신 걷기를 이을까. 한 번 걷기로 넘긴 피격은 멈춘 뒤에도 다시 꺼내지 않는다.
 *  tele = 공격 준비·타격 중(어차피 공격 동작이 먼저): 걷기로 넘긴 것이 아니므로 적지 않는다. 적으면 공격이 끝나 설 때 남은 피격 동작이 사라진다 */
function keep(i,e,tele){if(!i||!e||tele)return false;if(walking(e))i.r2380=i.hitAt;return fin(i.hitAt)&&i.r2380===i.hitAt;}
/** 동작 무게를 다 정한 뒤 부른다: 걷는 몸에 피격 동작을 옅게 얹는다 */
function flinch(i,pose,t){const H=i?.actions?.hit;if(pose!=='walk'||i.card||!H?.a||!fin(i.hitAt)||i.r2380!==i.hitAt)return 0;const age=t-i.hitAt;if(!(age>=0&&age<C.FLINCH))return 0;
 const w=C.FLINCH_W*Math.sin(Math.PI*Math.sqrt(age/C.FLINCH));if(!(w>.01))return 0;for(const A of Object.values(i.actions))if(A!==H&&A.a.enabled)A.a.setEffectiveWeight(A.a.weight*(1-w));
 H.a.enabled=true;H.a.setEffectiveWeight(w);H.a.time=Math.min(H.clip.duration*.6,age);return w;}
window.__STORYWORLD_WALK_PACE_R2380__=Object.freeze({revision:'R2380-walk-pace-1',C,speed,walking,rate,keep,flinch});
})();
