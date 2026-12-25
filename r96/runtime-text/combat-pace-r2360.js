// R2360 싸움의 박자 — 사용자 2026-12-25 "보스와 영웅들 스킬쿨타임늘려서 영웅과보스가 조금더 잘보이게 하고 대신 모션이 개선되었으니
//  일반공격 데미지자체를 늘려서 밸런스 맞추는건 어떻게 생각해 aaa급 게임시스템 참고해서" · "응 밸런스맞춰서 알아서 개선해줘".
//  참고한 짜임새(값·자산을 옮긴 것은 없다): 평타가 싸움의 중심이고 큰 기술은 가끔 무겁게, 보스는 큰 기술 뒤에 빈틈을 보인다.
//  · 영웅: Q·W·E·R 재사용 시간 ×cool. 그만큼 줄어든 몫을 평타 피해로 돌려준다. 영웅마다 기술에 기대는 정도가 달라 배율도 따로다(qa/r2360/meter.cjs 로 잰 값).
//  · 보스·중간보스: 고유 스킬과 패턴 간격 ×boss, 몸으로 치는 평타 피해 ×bossHit, 큰 기술 뒤 open 초 동안 제자리에 멈춰 선다(엔진의 e.rest).
//  · 하는 곳: 혼자 하는 스토리 모드(스토리 사몽 세계 포함)와 사몽 에피소드의 보스전.
//  · 그대로인 곳: 무한생존·무한의 탑·영화 모드·함께하기, 사몽 에피소드의 몹 떼, 소환·배치 영웅의 평타, 실검무(원래 20초), 확률 패시브, 각성.
//  · W·E·R 은 R663(skill-growth) 이 cool() 을 물어 한 번만 곱한다. 미카엘라·기억사수의 자기 W·E·R 도 R663 scale() 을 거친다.
//  새 키·저장 필드·자산 없음. 끄기: localStorage['storyworld.r2360.pace']='{"on":false}'. 점검: window.__STORYWORLD_COMBAT_PACE_R2360__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_COMBAT_PACE_R2360__)return;
const REV='R2360-combat-pace-1',KEY='storyworld.r2360.pace';
const TUNE=Object.freeze({cool:1.3,boss:1.22,bossHit:1.12,open:1.2,openAfter:1.5,openWait:4.5,openGap:5,
 basic:Object.freeze({hwando:1.21,seoha:1.08,neon:1.12,michaela:1.17,lauren:1.25,hunter:1.13,slayer:1.31,gunner:1.05,ego:1.18,persona:1.28})});
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={q:0,basics:0,patterns:0,skills:0,opens:0,bossHits:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>Number.isFinite(time)?time:0,0),P=()=>G(()=>player,null),R=()=>G(()=>room,null);
const major=e=>!!(e&&(e.boss||e.midboss)),alive=e=>e.hp>0&&!e.deadRecorded&&(!e.spawnState||e.spawnState==='active');
const summoned=p=>!!(p&&(p.r1157Summon||p.r949Summon||p.r720Ally||p.r952Body||p.r952Unit));
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';};
function active(){const r=R();if(!prefs.on||!r||!solo())return false;
 if(G(()=>window.__STORYWORLD_STORY_HALF_DMG_R1225__.storyMode(),false))return !G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false);
 if(!(r.samongR103||r.samongR115)||r.survivalR600||G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)||G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)||G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on,false))return false;
 return (r.enemies||[]).some(e=>major(e)&&alive(e));}
const form=p=>p.hero==='hwando'&&G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.active(),false)?'ego':p.hero==='lauren'&&G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive(),false)?'persona':p.hero;
const cool=()=>active()?TUNE.cool:1;
const basic=()=>{const p=P();return p&&!summoned(p)&&active()&&TUNE.basic[form(p)]||1;};
const boss=e=>major(e)&&active()?TUNE.boss:1;
// ── 영웅 ──
const isBasic=s=>G(()=>window.__STORYWORLD_COMBAT_R160__.isBasic(s),false);
/* Q: 영웅 파일들이 special 을 저마다 감싸고 그 안에서 재사용 시간을 정한다. 모두 읽힌 뒤(첫 틱)에 맨 바깥을 감싸 마지막 값에 한 번 곱한다.
 *  감싸기를 거치지 않는 길(처음 함수를 잡아 둔 단추)로 쓴 것은 틱에서 새로 걸린 값을 보고 곱한다 */
let hooked=false,qSeen=null,qLast=0;
function longer(p){const k=cool();if(k!==1){p.specialCD*=k;stats.q++;}}
function hookQ(){hooked=true;if(typeof special!=='function')return;const base=special;special=function(...a){const p=P(),before=Number(p?.specialCD)||0,out=base.apply(this,a);
 try{if(p&&p===P()&&!(before>0)&&p.specialCD>0&&!summoned(p)){longer(p);if(p===qSeen)qLast=p.specialCD;}}catch(e){fail(e);}return out;};}
/* 틱 앞: 그 사이 줄어든 만큼(시계 부품·되감기) 맞춰 둔다. 틱 뒤: 거의 다 찬 상태에서 새로 걸렸으면 연계(R561·R1311)가 틱 안에서 바로 쓴 것 */
function qBefore(){const p=P();if(p&&p===qSeen)qLast=Math.min(qLast,Number(p.specialCD)||0);}
function qAfter(dt){const p=P();if(!p||summoned(p))return;const v=Number(p.specialCD)||0;if(p===qSeen&&qLast<=(dt>0?dt:0)+.02&&v>.5)longer(p);qSeen=p;qLast=Number(p.specialCD)||0;}
if(typeof makeShot==='function'){const base=makeShot;makeShot=function(x,y,ang,sp,dmg,opt,...r){if(opt&&typeof opt==='object'&&opt.friendly&&summoned(P()))opt={...opt,r2360Skip:true};return base.call(this,x,y,ang,sp,dmg,opt,...r);};}
if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,value,source,...a){try{if(value>0&&Number.isFinite(value)&&!source?.r2360Skip&&isBasic(source)){const k=basic();if(k!==1){value*=k;stats.basics++;}}}catch(err){fail(err);}return base.call(this,e,value,source,...a);};}
// ── 보스 ── 몸으로 친 것(엔진 strike3 가 적 자신을 넘긴다)만 평타다. 스킬·투사체·장판은 kind 나 owner 가 붙은 다른 물건을 넘긴다
function incoming(d,src){if(!(d>0)||!major(src)||src.kind||!(src.hp>0)||!active())return d;stats.bossHits++;return d*TUNE.bossHit;}
if(typeof hurt==='function'){const base=hurt;hurt=function(d,src,...a){try{d=incoming(d,src);}catch(e){fail(e);}return base.call(this,d,src,...a);};}
/* 새로 걸린 몫만 한 번 늘린다: 지난번에 본 마감보다 뒤로 갔을 때 */
const seen=new WeakMap(),rec=o=>{let s=seen.get(o);if(!s)seen.set(o,s={cue:Object.create(null),pat:0,open:null,last:-99});return s;};
const stretch=(at,k,t)=>t+(at-t)*k;
/* 큰 기술 뒤 빈틈을 맡겨 둔다. 가까이 붙은 빈틈은 하나로 */
function opening(e,wait){if(!major(e)||!active())return;const s=rec(e),t=T();if(t<s.last)s.last=-99;if(s.open&&s.open.at<=t+TUNE.openWait||t-s.last<TUNE.openGap)return;s.open={at:t+wait,until:t+wait+TUNE.openWait};}
const busy=e=>!!(e.attack||e.rangedWindup>0||e.rest>0||e.r61BusyUntil>T()||e.r1210?.mode||e.r1640Open>T());
function bossTick(){const t=T(),r=R();if(!r||!active())return;
 for(const e of r.enemies||[]){if(!major(e)||!alive(e))continue;const s=rec(e),v=Number(e.storyPatternCooldownUntil5)||0;
  if(v>s.pat+1e-6&&v>t){e.storyPatternCooldownUntil5=stretch(v,TUNE.boss,t);stats.patterns++;}s.pat=Number(e.storyPatternCooldownUntil5)||0;
  const o=s.open;if(!o)continue;if(t>o.until||t<o.at-TUNE.openWait-1){s.open=null;continue;}
  if(t>=o.at&&!busy(e)){e.rest=TUNE.open;e.r2360Open=t+TUNE.open;/* 지친 자세(R620) */e.moving=false;e.r1640Quiet=Math.max(+e.r1640Quiet||0,t+TUNE.open);s.open=null;s.last=t;stats.opens++;}}
 const x=r.samongR103;if(x&&typeof x==='object'&&Number.isFinite(x.patAt)){const s=rec(x);/* 빈틈 때문에 미뤄진 것은 새 간격이 아니다 */if(x.patAt>s.pat+1e-6&&x.patAt>t&&!(r.enemies||[]).some(e=>Math.abs(x.patAt-(+e.r1640Quiet||0)-.7)<.05)){x.patAt=stretch(x.patAt,TUNE.boss,t);stats.patterns++;}s.pat=x.patAt;}}
if(typeof tick==='function'){const base=tick;tick=function(...a){if(!hooked)hookQ();qBefore();const out=base.apply(this,a);try{qAfter(+a[0]);bossTick();}catch(e){fail(e);}return out;};}
const MIX=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__,STAGE=window.__STORYWORLD_BOSS_STAGE_R1641__;
if(MIX)window.__STORYWORLD_BOSS_SKILL_MIX_R1465__=Object.freeze({...MIX,cd:(e,base)=>MIX.cd(e,base)*boss(e),
 note(kind,e,...a){try{if(kind==='unique')opening(e,TUNE.openAfter);}catch(x){fail(x);}return MIX.note(kind,e,...a);}});
/* 보스마다 제 파일에 있는 스킬은 모두 이 문에 다음 시각을 묻는다. 다음 시각이 멀리 다시 잡힌 순간 = 방금 스킬을 썼다 */
if(STAGE)window.__STORYWORLD_BOSS_STAGE_R1641__=Object.freeze({...STAGE,cue(e,name,next){
 try{if(major(e)&&name&&Number.isFinite(next)&&active()){const s=rec(e).cue,t=T(),was=s[name];if(was!==undefined&&next>was+.5&&next-t>2.5){next=stretch(next,TUNE.boss,t);stats.skills++;opening(e,.2);}const out=STAGE.cue(e,name,next);s[name]=out;return out;}}catch(x){fail(x);}
 return STAGE.cue(e,name,next);}});
function set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}
window.__STORYWORLD_COMBAT_PACE_R2360__=Object.freeze({revision:REV,TUNE,active,cool,basic,boss,incoming,set,inspect:()=>({revision:REV,prefs:{...prefs},active:active(),stats:{...stats},lastError})});
})();
