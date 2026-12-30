// R3790 한 번에 한 방 — 이펙트는 많이보다 정확하게 (사용자 2026-12-30 "너가 추천한것중 개선작업안한거나 안하고 있는거 개선작업해줘": 추천 2번)
//  재 보니(qa/r3790, 헤드리스): 다 큰 환도가 몹 여덟과 싸우면 넉 초에 '센 반동'이 101번 나와 화면이 41% 동안 떨렸다. 늘 떨리니 정작 센 한 방이 묻혔고,
//  보통 몹을 쓰러뜨리는 마지막 한 대는 안 죽은 한 대와 반동이 같았다. 여럿을 한꺼번에 베면 몸마다 큰 타격 그림이 한 장씩 붙어 떼 전체를 덮었다.
//  ① 센 반동은 GAP(.5초)에 한 번. 그 사이의 센 타격은 보통 타격의 미세 진동으로 센다. 피해·소리·멈칫·밀림(R1553)은 그대로.
//  ② 영웅이 보통 몹을 쓰러뜨리면 그 순간이 센 한 방이 된다(때린 쪽으로 튀는 반동·큰 그림). 묵직한 울림(RUMBLE)도 조금 얹는다. 센 타격 뒤에는 AGAIN(.25초)이면 나오고, 잇단 처치끼리는 GAP 을 지킨다.
//  ③ 한 묶음(.12초)에 다섯 넘게 맞으면 큰 타격 그림(R2400)은 셋에게만: 쓰러진 적 → 겨눈 적 → 영웅에게 가까운 적. 나머지는 절반 크기(아홉부터 .4배)로 짧게. 넷까지는 예전 그대로.
//     튀는 조각(R1561)도 한 묶음에 넷까지 → 그리는 양이 준다.
//  ④ 순간이동(E) 도착에 겹치던 옛 흰 번짐(R106·R108)은 .55배로 작고 옅게(몹의 몸이 하얗게 지워졌다). 전용 돌진 그림(R2401)은 그대로.
//  우두머리·중간 우두머리(R2950·R2460 몫), 소환수·동행의 타격, 협동은 건드리지 않는다. 설정 '화면 반동 세기'·움직임 줄이기는 R1560 이 그대로 지킨다.
//  끄기: localStorage['storyworld.r3790.focus']='{"on":false}'. 점검: window.__STORYWORLD_STRIKE_FOCUS_R3790__.inspect(). 미검증: 실제 PC·휴대폰·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STRIKE_FOCUS_R3790__)return;
const REV='R3790-strike-focus-1',KEY='storyworld.r3790.focus',GAP=.5,AGAIN=.25,BATCH=.12,FREE=4,MAIN=3,BIG=.92,SMALL=.5,TINY=.4,RUMBLE=.32,QUICK=1.7,DASH=.55,SAME=.034;
const fin=v=>typeof v==='number'&&Number.isFinite(v),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={hits:0,strikes:0,kills:0,softened:0,small:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const now=()=>G(()=>fin(time)?time:0,0),major=e=>!!(e.boss||e.midboss||e.miniBoss);
let last={at:-9,kill:false,room:null},batch={at:-9,n:0,room:null},main=[];
/* 이 센 타격을 센 반동으로 낼까 */
function strike(kill){const t=now(),age=t-last.at,fresh=last.room!==G(()=>room,null)||age<0;if(!fresh&&age<(kill&&!last.kill?AGAIN:GAP)-1e-6)return false;last={at:t,kill,room:G(()=>room,null)};return true;}
/* R1553 이 실제 피해가 들어간 적마다 부르는 길 */
function onHit(base,e,h){if(!on||!e||!h||h.own!==true||major(e))return base(e,h);stats.hits++;
 const kill=h.killed===true,want=h.heavy===true||kill,big=want&&strike(kill);if(big){stats.strikes++;if(kill){stats.kills++;G(()=>window.__STORYWORLD_HIT_JUICE_R1560__.boss(RUMBLE),0);}}else if(want)stats.softened++;
 const t=now(),r=G(()=>room,null);if(batch.room!==r||t<batch.at||t-batch.at>=BATCH)batch={at:t,n:0,room:r};batch.n++;
 const q=h.heavy===big?h:{...h,heavy:big};
 /* 한 묶음의 다섯째부터는 타격 그림만(조각·미세 진동은 앞의 넷이 이미 냈다) */
 if(batch.n>FREE&&!big&&G(()=>window.__STORYWORLD_HERO_HIT_R2400__.hit(e,q),false)===true)return;
 return base(e,q);}
/* R2400 이 타격 그림을 하나 놓을 때마다: 같은 묶음의 그림들 크기를 다시 나눈다 */
function focus(pool,t){if(!on)return;let L=null,n=0;for(const q of pool)if(q.on&&t>=q.at&&t-q.at<BATCH)n++;if(n<=FREE)return;
 L=pool.filter(q=>q.on&&t>=q.at&&t-q.at<BATCH);const aim=G(()=>target,null),px=player.x,py=player.y;
 const rank=q=>q.e&&!(q.e.hp>0)?-2:q.e&&aim!=null&&(q.e===aim||q.e.id===aim)?-1:Math.hypot(q.x-px,q.y-py);L.sort((a,b)=>rank(a)-rank(b));
 main=L.slice(0,MAIN).map(q=>q.e?.id);const hunter=q=>q.hero==='hunter';
 for(let i=0;i<L.length;i++){const q=L[i],k=i<MAIN?(hunter(q)?.7:BIG):(hunter(q)||n>8?TINY:SMALL);if(t-q.at<SAME)q.size=q.base*k;/* 이미 보이던 그림은 줄이기만 한다 */else if(i>=MAIN)q.size=Math.min(q.size,q.base*k);
  const quick=i<MAIN?1:QUICK;if(t-q.at<SAME&&q.quick!==quick){if(quick>1)stats.small++;q.quick=quick;}}}
/* 순간이동(E) 도착 그림의 배율: 전용 돌진 그림(R2401 dash-*)이 있는 영웅의 e 칸에 겹쳐 나오던 옛 그림(R106·R108)만 */
function dash(e){if(!on||e?.slot!=='e'||e.kind==='wingdash')return 1;const K=window.__STORYWORLD_SKILL_SIG_R2401__;return K?.TABLE?.['dash-'+e.hero]&&K.inspect?.().on!==false?DASH:1;}
let installed=false;
function install(){if(installed)return true;const J=window.__STORYWORLD_HIT_JUICE_R1560__;if(!J)return false;installed=true;
 const base=J.onHit;window.__STORYWORLD_HIT_JUICE_R1560__=Object.freeze({...J,onHit:(e,h)=>{let r;try{r=onHit(base,e,h);}catch(err){fail(err);}return r;}});return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_STRIKE_FOCUS_R3790__=Object.freeze({revision:REV,RULE:Object.freeze({GAP,AGAIN,BATCH,FREE,MAIN,BIG,SMALL,TINY,RUMBLE,QUICK,DASH}),dash:e=>G(()=>dash(e),1),focus:(p,t)=>{try{focus(p,t);}catch(e){fail(e);}},
 set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},inspect:()=>({revision:REV,on,installed,main:[...main],last:{at:last.at,kill:last.kill},stats:{...stats},lastError,GPU:false})});
})();
