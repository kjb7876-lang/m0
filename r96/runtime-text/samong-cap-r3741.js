/* R3741 사몽 각성: 튼튼한 몹은 한 방에 지워지지 않는다
 * 사용자 2026-12-30 "그러면 사몽각성시 몹한방에 죽는것도 너프해야겠네?" → 약한 몹은 지금처럼 한 방, 정예 두 방, 우두머리·준보스 세 방(횟수는 제안값).
 * 사용자 2026-12-30(전후 영상 뒤) "사몽각성 데미지 자체를 너프 해줘" → 각성 공격력을 6할로(평소의 7배 → 4.2배, 다 올리면 9배 → 5.4배). 보스전에도 똑같이 걸린다. 상한도 그만큼 낮춰 정예 세 방, 우두머리·준보스 네 방.
 *   각성 버프를 뺀 공격력으로 몹을 만드는 네 곳(R103·R170·R600·R1462)은 power() 로 함께 나눠야 각성 중에 생긴 몹이 약해지지 않는다.
 *   까닭: 각성 중에는 1.4초마다 9칸 안의 보통 몹이 모두 즉사했고(R139 파동·R425 십자가), 정예와 준보스도 보통 몹으로 쳐서 함께 지워졌다.
 *   방법: 한순간(BEAT 초)에 잃는 체력에 상한을 둔다. 엔진 바로 바깥에 서서 다른 배수(R1225·R1520·R2100)가 다 곱해진 마지막 값에만 걸린다.
 *   보스·중간보스·지역 지킴이는 원래 즉사하지 않으므로 그대로. 무한생존·탑·함께하기에는 상한을 걸지 않는다(공격력은 어디서나 같이 낮아진다). R139·R425 파일은 고치지 않는다.
 *  끄기: localStorage storyworld.r3741.cap {"on":false}. 검사 qa/r3740. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SAMONG_CAP_R3741__)return;
const REV='R3741-samong-cap-2',KEY='storyworld.r3741.cap',BEAT=.3,CAP=Object.freeze({elite:.34,chief:.26}),POWER=.6,LEAK=.02;
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={capped:0,errors:0};let lastError=null;const fin=Number.isFinite,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const major=e=>!!(e.boss||e.midboss||e.persona||e.cosmic||e.trial||e.wardChampionR81);
const capOf=e=>!e||major(e)?0:e.samongSubR170||e.squadLeaderR373?CAP.chief:e.samongElite?CAP.elite:0;
const here=()=>{if(!(G(()=>player.samong,0)>0))return false;const r=G(()=>room,null);if(!r||r.survivalR600||r.towerR1431||G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)===true)return false;const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off');return !m||m==='off';};
const W=new WeakMap();
function limit(e,value){const c=capOf(e);if(!prefs.on||!c||!fin(value)||!(value>0)||!(e.maxHp>0)||!here())return value;const t=G(()=>time,0);let w=W.get(e);if(!w||t-w.at>=BEAT||t<w.at)W.set(e,w={at:t,used:0});/* 잃은 몫을 직접 센다: 그 사이 회복하거나 체력이 다시 매겨져도 상한이 늘지 않게 */
 const left=e.maxHp*c-w.used;if(value<=left)return value;stats.capped++;return left>0?left:Math.min(value,e.hp*LEAK);}
if(typeof hitEnemy==='function'){const base=hitEnemy;const w=function(e,value,...a){try{value=limit(e,value);}catch(err){stats.errors++;lastError=String(err?.stack||err).slice(0,300);}const hp=e?.hp,out=base.call(this,e,value,...a),m=e&&typeof e==='object'?W.get(e):null;if(m&&e.hp<hp)m.used+=hp-e.hp;return out;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;}
/* 각성 공격력 */
const power=()=>prefs.on?POWER:1;
if(typeof attackPower==='function'){const base=attackPower;attackPower=function(...a){const v=base.apply(this,a);return G(()=>player.samong,0)>0&&fin(v)?v*power():v;};}
function label(){const u=G(()=>UPGRADES.find(u=>u.id==='samongPower'),null),n=v=>+(v*power()).toFixed(2);if(u)try{u.text=`사몽 공격배율에 +${n(.4)}. 기본 ${n(7)}배, 최대 ${n(9)}배.`;}catch(_){}}
label();
function set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;label();try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_SAMONG_CAP_R3741__=Object.freeze({revision:REV,KEY,CAP,BEAT,POWER,power,set,capOf,inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
