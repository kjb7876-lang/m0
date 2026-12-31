// R4231 버티는 힘 — 사용자 2026-12-31 "헬모드로 플레이했는데 적이 환도영웅공격에 계속당해서 접근과 공격을 못하던데", 방향 "다크소울이나 하데스쪽느낌으로".
//  까닭(헤드리스로 잰 값): 몹이 시작한 공격의 절반이 R3740 의 '휘청'에 끊겼고(하드 직접 조작 46번 중 23번), 맞을 때마다 뒤로 밀려 사거리 밖에 머물렀다.
//  ① 공격 준비가 gate 를 넘으면 평타로는 안 끊긴다(기술은 skill 까지 끊는다). ② 한 번 끊기면 again 초 동안 또 끊기지 않고, 끊는 데 드는 몫(share)이 커진다. ③ after 번 이어 맞으면 hold 초 동안 덜 밀린다.
//  난이도가 높을수록 크다. 쉬움은 그대로. 멈칫·번쩍임·피격 그림·숫자는 건드리지 않는다. 블링크로 흘리거나 받아쳐서 얻는 빈틈(R2130)도 그대로다.
//  본편 일반 몹만(보스·중간보스·사몽·무한생존·탑·함께하기 제외). R3740 shake·R113 knock·R1553 onHit 이 물어 간다. 끄기: localStorage['storyworld.r4231.poise']='{"on":false}'.
(()=>{'use strict';
if(window.__STORYWORLD_POISE_R4231__)return;
const REV='R4231-poise-1',KEY='storyworld.r4231.poise',fz=Object.freeze;
const TIER=fz({normal:fz({gate:.8,skill:.9,again:3.6,share:.22,after:6,hold:.9,push:.5}),hard:fz({gate:.4,skill:.65,again:16,share:.34,after:3,hold:1.6,push:.2}),hell:fz({gate:.2,skill:.45,again:24,share:.45,after:2,hold:2.2,push:.1})}),RUN=1.2;
const prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={held:0,cut:0,braced:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>Number.isFinite(time)?time:0,0);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off');return !m||m==='off';};
const plain=e=>!!e&&!(e.boss||e.midboss||e.wardChampionR81||e.persona||e.trial||e.cosmic);
const tierOf=e=>{const r=G(()=>room,null);return prefs.on&&plain(e)&&r&&r.layer!=='DREAM'&&G(()=>layer,'STORY')!=='DREAM'&&!r.samongR103&&!r.survivalR600&&!r.towerR1431&&solo()?TIER[r.difficultyR63]||null:null;};
const S=new WeakMap(),of=e=>{let s=S.get(e);if(!s)S.set(e,s={n:0,at:-99,until:-99});return s;};
/* R3740 이 끊으려는 순간에 묻는다. m = 그 몹의 기록(sum 짧은 사이 잃은 체력, last 마지막으로 끊긴 때), u = 준비가 지난 몫 0~1 */
function holds(e,m,u){const z=tierOf(e);if(!z)return false;const t=T(),since=t-m.last,skill=G(()=>player.skillAnim>0||player.ultimateAnim>0,false);
 const hold=since>=0&&since<z.again||m.sum<e.maxHp*z.share||u>=(skill?z.skill:z.gate);stats[hold?'held':'cut']++;return hold;}
/* 싸우는 보스 곁(8칸)의 분신·부하는 전처럼 밀린다: 버티고 서 있으면 보스가 걸을 자리를 잃고 자꾸 되돌아선다(r2440 boss 분당 8.8 → 15.1) */
const nearBoss=e=>G(()=>room.enemies.some(o=>o!==e&&(o.boss||o.midboss)&&o.hp>0&&(!o.spawnState||o.spawnState==='active')&&Math.hypot(o.x-e.x,o.y-e.y)<8),false);
function push(e){const z=tierOf(e),s=z&&S.get(e),t=T();return s&&t<s.until&&s.until-t<=z.hold&&!nearBoss(e)?z.push:1;}
if(typeof hitEnemy==='function'){const b=hitEnemy,w=function(e,...a){const r=b.call(this,e,...a);try{const z=e&&e.hp>0&&r!==false?tierOf(e):null;if(z){const s=of(e),t=T();if(t-s.at>RUN||t<s.at)s.n=0;s.at=t;if(++s.n>=z.after){if(!(t<s.until))stats.braced++;s.until=t+z.hold;}}}catch(x){fail(x);}return r;};for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}hitEnemy=w;}
window.__STORYWORLD_POISE_R4231__=fz({revision:REV,TIER,holds,push,set:v=>{prefs.on=typeof v==='boolean'?v:v?.on!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};},inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
