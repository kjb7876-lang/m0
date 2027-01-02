// R4096 환도의 마무리 베기: 이어 베기 여덟 가운데 정수리 내려치기 하나를 묵직하게.
//  까닭: 누르고 있으면 .36초마다 베어, 닿은 자세가 .06초(네 장면)밖에 안 보인다. 자세를 더 크게 꺾어도 전투 화면에서 달라 보이지 않았다(영웅 동작 스레드 R4155 실측). 다크소울·하데스 쪽 느낌(사용자 2026-12-31)은 빠르기의 높낮이에서 난다.
//  · 내려치기 차례면 칼을 드는 시간 +.10초, 벤 뒤 버팀 +.10초. 늘어난 시간만큼 그 한 대의 피해를 올린다: 1 + .20 / 간격 → 끊지 않고 이어 치면 초당 피해가 전과 같다.
//  · 둘만의 보스 싸움(R4093 표에 있는 보스)에서만. 다른 적·다른 영웅·2D·협동은 그대로다. 걷거나 피해서 일찍 벤 때에도 늘어난 시간은 그대로 치른다(끊어서 이득 보지 않게).
//  읽는 자리: __STORYWORLD_HIT_SYNC_R1552__.swing().heavy = {lead, rest, power} 또는 null(동작·소리·이펙트가 마무리인지 묻는다).
//  사용자가 전후를 보고 '넣기'를 고름(2026-12-31). 끄기: localStorage storyworld.r4096.finisher='off'. 미검증: 실제 그래픽카드·휴대폰·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FINISHER_R4096__)return;
const REV='R4096-finisher-1',KEY='storyworld.r4096.finisher',RULE=Object.freeze({move:'chop',lead:.10,rest:.10,max:2});
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=v=>typeof v==='number'&&Number.isFinite(v);
let on=G(()=>localStorage.getItem(KEY),null)!=='off',live=0,inside=0,installed=false;const stats={planned:0,hits:0};
const powerFor=cd=>fin(cd)&&cd>0?Math.min(RULE.max,1+(RULE.lead+RULE.rest)/cd):1;
/** 다음에 나올 이어 베기의 이름(3D 몸이 고르는 것과 같은 셈) */
function next(key){const C=window.__STORYWORLD_SWORD_COMBO_R1347__;if(!C?.on?.())return null;const t=time,k=C.current(key),o=key==='hwando'?G(()=>window.__STORYWORLD_HWANDO_ACTS_R1585__.opener(t,k?.at),null):null,n=C.pure.nextMove(k,t,key,o||null);return C.pure.MOVES[n.idx]?.id||null;}
/** 누른 순간 한 번 묻는다. cd = 지금 공격 간격(초) */
function plan(key,e,cd){if(!on||key!=='hwando'&&key!=='ego'||!e||!G(()=>window.__STORYWORLD_BOSS_DUEL_R4093__.owns(e),false)||G(()=>next(key),null)!==RULE.move)return null;const power=powerFor(cd);if(!(power>1))return null;stats.planned++;return Object.freeze({lead:RULE.lead,rest:RULE.rest,power});}
/** 그 한 번의 기본 공격 동안만 피해를 올린다 */
function strike(h,f){const was=live;live=h?.power>1?h.power:0;try{return f();}finally{live=was;}}
function install(){if(installed||typeof hitEnemy!=='function')return installed;installed=true;const b=hitEnemy,w=function(e,v,...a){if(!live||inside||!fin(v))return b.call(this,e,v,...a);/* 그 한 대가 부른 다른 피해는 이미 오른 값에서 나오므로 두 번 올리지 않는다 */inside++;stats.hits++;try{return b.call(this,e,v*live,...a);}finally{inside--;}};for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}hitEnemy=w;return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',install,{once:true});
window.__STORYWORLD_FINISHER_R4096__=Object.freeze({revision:REV,RULE,plan,strike,install,pure:Object.freeze({powerFor}),set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},inspect:()=>({revision:REV,on,installed,stats:{...stats}})});
})();
