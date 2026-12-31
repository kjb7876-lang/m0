// R1439 — 사용자 2026-12-07 "보스-순찰자 이동할 때 모션을 안 해, 이러한 버그 전수조사".
//  전수조사(qa/r1439, 모든 모드 자연 추격 측정)에서 걷는 동안 몸 그림이 한 장(같은 그림·같은 칸)으로 고정돼 미끄러지는 몹이 나왔다
//  (예: 병원 백의 구속자·복도 비명잔영·초자아 잠식체 중간보스 — 원래 시트가 공격·자세 그림뿐이라 걷기 칸이 없다).
//  지도·표마다 따로 고치면 새 그림이 들어올 때마다 다시 빠지므로, 그리는 순간에 판정한다:
//   · R974 맨 바깥 감싸기가 모든 덧씌우기(R1029 떠서 이동·R1377 방향 그림 등) 뒤에 이 post 를 부른다.
//   · 몹이 실제로 움직이는데(게임 시간 기준 초당 .25칸 넘게, 공격·시전·피격·사망 아님) 몸 그림 열쇠(경로+칸)가 .6초(가장 느린 걷기 시트 한 칸의 두 배 넘게) 넘게 그대로면
//     '한 장 미끄러짐'으로 보고, 그 몹의 몸 그림 명령(그림자·이펙트 제외)에만 걷기 흔들림을 준다:
//     걸음마다 발 기준으로 살짝 들썩(키의 3.5%), 눌림·늘어남(세로 ±3.5%, 가로 ∓2.5%), 좌우로 흔들리는 기울기(키의 5%).
//     걸음 박자는 실제로 간 거리로 잰다(보폭 .95칸) — 멈추면 .12초 안에 잦아든다.
//   · 걷기 시트가 이미 있어 그림 열쇠가 바뀌는 몹(순찰자 사몽 8칸 시트 등)은 건드리지 않는다.
//   · 같은 그림이라도 이미 몸 모양이 움직이는 몹(R613 코드 걸음·R52 자세 기울기 등 — 가로세로비 3% 또는 기울기 .04 넘게 변함)은 건드리지 않는다
//     (R613 은 보스·중간보스·병원 ep1a08 을 빼므로, 실제로는 주로 그 빈자리를 채운다).
//   · 맘몬 구역 예외는 R2183(사용자 12-24)에서 없앴다(ep1b06·ep1b06b 도 켜짐).
//  새 그림이 필요한 몹(옆 걷기 칸 자체가 없는 것)은 이 보정으로 미끄러짐만 막고, Dots 요청 목록(qa/r1439/dots-request.md)에 올린다.
//  끄기: localStorage storyworld.r1439.sway = {"on":false} · 주소 ?sway1439=0
(()=>{'use strict';
if(window.__STORYWORLD_MOVE_SWAY_R1439__)return;
const REV='R1439-move-sway-3',KEY='storyworld.r1439.sway';
const FX=/r251\/atlas|pixelfx|\/fx[\/-]|effect|vfx|\bring\b|circle|sigil|shadow|aura|blood|flame|r572|r571|dissol|burn|smoke|ink-bleed|r106fx/i;
const SPEED=.25,HOLD=.6,STRIDE=.95,BOB=.035,SQ=.035,SX=.025,TILT=.05;
const stats={posts:0,swayDraws:0,enemies:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const prefs={on:true};
try{const q=new URLSearchParams(location.search).get('sway1439');if(q==='0')prefs.on=false;else if(q==='1')prefs.on=true;else{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&typeof v.on==='boolean')prefs.on=v.on;}}catch(_){}
const T=()=>{try{return typeof time==='number'?time:performance.now()/1000;}catch(_){return performance.now()/1000;}};
const S=new WeakMap();
function busy(e){const st=String(e.state||'');return !!e.attack||st==='attack'||st==='cast'||st==='windup'||!(e.hp>0)||e.hitTimer>0||e.deadRecorded;}
function srcOf(k){return String(k.sourcePath||k.image?.src||k.path||'');}
function bodyOf(cm,st0){let best=null,ba=0;for(let i=st0;i<cm.length;i++){const k=cm[i];if(!k||k.kind!=='image'||!Array.isArray(k.points)||k.points.length<4)continue;if(FX.test(srcOf(k)))continue;const P=k.points,ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1]));if(ar>ba){ba=ar;best=k;}}return best;}
function wants(e){return prefs.on&&!!e&&!e.hero&&typeof e==='object';}
// 걷는 중인지만 잰다(3D 몸이 e.r1439Moving 을 읽는다). R4070: 2D 명령을 옮겨 싣는 장면에도 index.html 이 mark 로 부른다.
function mark(e){const t=T();let s=S.get(e);if(!s){s={key:null,same:0,t,x:e.x,y:e.y,amp:0,ph:Math.random()*Math.PI,aMin:9,aMax:-9,kMin:9,kMax:-9};S.set(e,s);stats.enemies++;}
 const dt=Math.max(0,Math.min(.1,t-s.t)),moved=Math.hypot((+e.x||0)-s.x,(+e.y||0)-s.y);s.t=t;s.x=+e.x||0;s.y=+e.y||0;
 const step=window.__STORYWORLD_COMBAT_FLOW_R425__?.ownStep?.(e);
 const speed=step&&t>=step.t&&t-step.t<.12?step.sp:moved/dt;
 const moving=dt>0&&moved<2&&speed>SPEED&&!busy(e);
 // 3D 몹 오버레이(R1312~R1410)는 e.moving·moveDX 와 state!=='idle' 로 걷기 클립을 고른다 — 실제로 움직이는데 상태가 idle 로 남는 몹(쫓기 AI 덧씌우기)이
 // 3D 대기 클립으로 미끄러지지 않게 표시를 남긴다(멈춘 뒤 .15초까지 유지해 한 프레임 끊김에 클립이 튀지 않게).
 if(moving)s.mvT=t;e.r1439Moving=moving||(t-(s.mvT??-9)<.15&&!busy(e));return {s,t,dt,speed,moving};}
function post(e,cm,st0){
 if(!prefs.on||!e||!Array.isArray(cm)||!(st0>=0))return;stats.posts++;
 const {s,t,dt,speed,moving}=mark(e);
 const body=bodyOf(cm,st0);if(!body){s.amp=0;e.r1439Sway=0;return;}
 const key=srcOf(body).replace(/^.*\/m0\//,'')+'#'+(body.sourceRect||[]).map(Math.round).join(',');
 const B=body.points,bh=Math.abs(B[3][1]-B[0][1]),asp=bh>0?Math.abs(B[1][0]-B[0][0])/bh:0,skw=bh>0?(B[0][0]-B[3][0])/bh:0;
 const path0=key.slice(0,key.lastIndexOf('#'));if(key!==s.key&&moving&&s.key&&s.key.slice(0,s.key.lastIndexOf('#'))===path0)s.sheetT=t;/* 걷는 중 같은 시트의 다른 칸으로 넘어감 = 칸 애니메이션(아주 느린 몹도) */
 if(key!==s.key){s.key=key;s.same=0;s.aMin=s.kMin=9;s.aMax=s.kMax=-9;}else if(moving)s.same+=dt;else if(dt>0)s.same=Math.max(0,s.same-dt*.5);
 if(moving&&Number.isFinite(asp)&&Number.isFinite(skw)){s.aMin=Math.min(s.aMin,asp);s.aMax=Math.max(s.aMax,asp);s.kMin=Math.min(s.kMin,skw);s.kMax=Math.max(s.kMax,skw);}
 const already=s.aMax>s.aMin&&((s.aMax-s.aMin)/Math.max(.05,(s.aMax+s.aMin)/2)>.03||s.kMax-s.kMin>.04);/* 다른 덧씌우기가 이미 몸을 움직임 */
 if(already)stats.already=(stats.already||0)+1;
 const sheet=t-(s.sheetT??-99)<4;if(sheet)stats.sheet=(stats.sheet||0)+1;
 const want=moving&&s.same>=HOLD&&!already&&!sheet?1:0;s.amp+=(want-s.amp)*Math.min(1,dt*(want?6:12));if(s.amp<.01){s.amp=0;e.r1439Sway=0;return;}
 if(moving)s.ph+=speed*dt*(Math.PI*2/STRIDE);
 const P0=body.points,h=Math.abs(P0[3][1]-P0[0][1]);if(!(h>2)||!Number.isFinite(h)){e.r1439Sway=0;return;}
 const fx=(P0[2][0]+P0[3][0])/2,fy=(P0[2][1]+P0[3][1])/2,a=s.amp,si=Math.sin(s.ph),c2=Math.cos(2*s.ph);
 const bob=0,sy=1+a*SQ*c2+a*BOB*Math.abs(si),sx=1-a*SX*c2,sk=a*TILT*si;/* 7분야 심사: 발은 땅에 — 들썩임은 발 기준 키 늘이기로만 */
 if(![bob,sy,sx,sk,fx,fy].every(Number.isFinite))return;
 for(let i=st0;i<cm.length;i++){const k=cm[i];if(!k||k.kind!=='image'||!Array.isArray(k.points)||k.points.length<4||FX.test(srcOf(k)))continue;
  k.points=k.points.map(p=>{const dy=p[1]-fy;const q=[fx+(p[0]-fx)*sx-sk*dy,fy+dy*sy-bob];for(let j=2;j<p.length;j++)q.push(p[j]);return q;});k.r1439=1;}
 e.r1439Sway=+a.toFixed(3);stats.swayDraws++;
}
window.__STORYWORLD_MOVE_SWAY_R1439__=Object.freeze({rev:REV,wants,post,mark:e=>{if(wants(e))mark(e);},
 inspect:()=>({rev:REV,prefs:{...prefs},stats:{...stats},lastError}),
 set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}});
})();
