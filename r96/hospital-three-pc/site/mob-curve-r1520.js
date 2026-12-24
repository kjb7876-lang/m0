// R1520 일반 몹 체력 곡선 완화(스토리) — 사용자 2026-12-21 "초반몹체력 상향 후반몹체력하향해서 어느정도 완만하게".
//  측정(Node VM, 보통, 정예 제외 일반 몹 중앙값): 처음 지역 1,140 → 마지막 지역 4,623(약 4.05배, 한 지역에 약 2.6%씩 오름).
//  곡선 m(t)=1.5-0.8t(t=0 처음 지역, 1 마지막 지역) — 처음 1.5배·마지막 0.7배, 중간(t=.625, 약 34번째 지역)에서 1배. 첫→끝 체력 비 약 4.05배 → 약 1.9배.
//  R179 처럼 체력 값은 건드리지 않고(R61/R63/R71 정규화·저장이 다시 계산) 일반 몹이 받는 피해를 1/m 로 바꾼다 — 체력 ×m 과 같은 처치 타수. 체력 막대는 비율대로 준다.
//  본편(STORY) 일반 몹만. 보스·중간보스·페르소나·우주·시련·사몽·함께하기(호스트)는 그대로. storyworld.r1520.mobcurve {on:false} 로 끈다.
//  무한생존은 survival-r600.js 의 mobCurve(같은 식)가 swarm 몹 체력에 곱한다.
(()=>{'use strict';
if(window.__STORYWORLD_MOB_CURVE_R1520__)return;
const REV='R1520-mob-curve-1',KEY='storyworld.r1520.mobcurve',TOP=1.5,BOTTOM=.7;
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
// 지역 진행 순서(일반 몹 기본 체력이 오르는 순서, 실측). last301 은 보스 결투뿐이라 뺀다.
const ORDER=Object.freeze(['dist00','dist01','dist02','dist03','dist04','dist05','dist06','ep1a09','ep1a09b','ep1a10','ep1a11','ep1b01','ep1b02','ep1b03','ep1b04','ep1b05','ep1b06','ep1b06b','ep1b07','ep1b08','ep1b09','u201','u202','u204','u205','u206','u203','last304','last305','last302','last303','kair01','kair04','kair05','kair06','kair07','kair08','kair09','kair10','kair02','kair03','hando01','hando02','hando03','murder01','murder02','murder04','murder03','cult01','cult02','cult05','cult06','cult03','cult04']);
const RANK=new Map(ORDER.map((id,i)=>[id,i]));
const mult=t=>{t=Number.isFinite(+t)?Math.min(1,Math.max(0,+t)):0;return TOP+(BOTTOM-TOP)*t;};
const factor=id=>RANK.has(id)?mult(RANK.get(id)/(ORDER.length-1)):1;
const stats={adjusted:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const normal=e=>!!e&&!(e.boss||e.midboss||e.persona||e.cosmic||e.trial||e.cosmicGuardianR63||e.combatProfile?.major);
function k(r){try{if(!prefs.on||typeof layer==='undefined'||layer!=='STORY'||r?.samongR103||r?.survivalR600)return 1;const m=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();if(m&&m!=='off')return 1;return factor(r?.id);}catch(_){return 1;}}
try{
 if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,value,...a){try{if(normal(e)&&Number.isFinite(value)&&value>0){const f=k(typeof room!=='undefined'?room:null);if(f!==1){value=value/f;stats.adjusted++;}}}catch(err){fail(err);}return base.apply(this,[e,value,...a]);};}
}catch(e){fail(e);}
function set(p){prefs={...prefs,...p};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
window.__STORYWORLD_MOB_CURVE_R1520__=Object.freeze({revision:REV,ORDER,TOP,BOTTOM,mult,factor,set,inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
