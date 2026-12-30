/* R3741 사몽 각성: 튼튼한 몹은 한 방에 지워지지 않는다
 * 사용자 2026-12-30 "그러면 사몽각성시 몹한방에 죽는것도 너프해야겠네?" → 약한 몹은 지금처럼 한 방, 정예 두 방, 우두머리·준보스 세 방(횟수는 제안값).
 *   까닭: 각성 중에는 1.4초마다 9칸 안의 보통 몹이 모두 즉사했고(R139 파동·R425 십자가), 정예와 준보스도 보통 몹으로 쳐서 함께 지워졌다.
 *   방법: 한순간(BEAT 초)에 잃는 체력에 상한을 둔다. 엔진 바로 바깥에 서서 다른 배수(R1225·R1520·R2100)가 다 곱해진 마지막 값에만 걸린다.
 *   보스·중간보스·지역 지킴이는 원래 즉사하지 않으므로 그대로. 무한생존·탑·함께하기도 그대로. R139·R425 파일은 고치지 않는다.
 *  끄기: localStorage storyworld.r3741.cap {"on":false}. 검사 qa/r3740. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SAMONG_CAP_R3741__)return;
const REV='R3741-samong-cap-1',KEY='storyworld.r3741.cap',BEAT=.3,CAP=Object.freeze({elite:.51,chief:.34}),LEAK=.02;
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={capped:0,errors:0};let lastError=null;const fin=Number.isFinite,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const major=e=>!!(e.boss||e.midboss||e.persona||e.cosmic||e.trial||e.wardChampionR81);
const capOf=e=>!e||major(e)?0:e.samongSubR170||e.squadLeaderR373?CAP.chief:e.samongElite?CAP.elite:0;
const here=()=>{if(!(G(()=>player.samong,0)>0))return false;const r=G(()=>room,null);if(!r||r.survivalR600||r.towerR1431||G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)===true)return false;const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off');return !m||m==='off';};
const W=new WeakMap();
function limit(e,value){const c=capOf(e);if(!prefs.on||!c||!fin(value)||!(value>0)||!(e.maxHp>0)||!here())return value;const t=G(()=>time,0);let w=W.get(e);if(!w||t-w.at>=BEAT||t<w.at)W.set(e,w={at:t,hp:e.hp});
 const left=e.maxHp*c-(w.hp-e.hp);if(value<=left)return value;stats.capped++;return left>0?left:Math.min(value,e.hp*LEAK);}
if(typeof hitEnemy==='function'){const base=hitEnemy;const w=function(e,value,...a){try{value=limit(e,value);}catch(err){stats.errors++;lastError=String(err?.stack||err).slice(0,300);}return base.call(this,e,value,...a);};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;}
function set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_SAMONG_CAP_R3741__=Object.freeze({revision:REV,KEY,CAP,BEAT,set,capOf,inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
