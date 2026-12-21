/* R1476 영웅 효과음 교체(사용자 2026-12-11 업로드 wav 7개 "이거 영웅들 효과음 특히 기본공격 스킬에 개선적용").
 *  소리 7개: sword_sfx_light_slash·heavy_slash·soul_slash·hit·parry, bow_sfx_shoot·hit. 원본은 r96/source-sfx-r1476/, 게임용 ogg 는 scripts/build-sfx-r1476.py 가
 *  assets/r1476/sfx/ 에 만든다(끝 침묵 자르기·기존 영웅 소리 평균 음량에 맞춤·피크 -6dB·피치 변주 사본).
 *  배정:
 *   환도·슬레이어(검): 기본 공격 = light · Q = heavy · W·E·R = soul · 적중 = hit(스킬 적중 = 낮춘 hit 사본 hitbig) · 패링(sound('parry')) = parry.
 *   헌터(활): 기본 공격·스킬 = bowshoot · 적중 = bowhit.
 *   기억사수·네온·미카엘라·라우렌·윤서하(총·마법·태엽)는 그대로. EGO·페르소나 형상은 R1155 전용 소리 그대로(형상일 때 이 오버레이는 스킬·패링을 건드리지 않음).
 *  방법: 기본 공격·적중·헌터 소리는 프로필 줄(r546Atk_<영웅>·r785Hit(Big)_<영웅>·r542Bow·r546Sp_hunter)을 다시 써 넣는다 — R993 믹스 범주(r546Atk_·r785…)가 그대로 적용된다.
 *  Q 와 W·E·R 은 같은 'special' 하나라 R1155 와 같은 방식(player.specialCD 가 막 걸림=Q, storyWER.ready 가 막 걸림=W·E·R)으로 가려, 그 한 번 동안만 줄을 바꿔 끼웠다 되돌린다.
 *  다른 오버레이가 프로필을 다시 쓰면(setupAudio·R785 apply) 다시 써 넣는다. 끄기: localStorage storyworld.r1476.sfx = '0'. 귀로 듣는 검증은 하지 못했다. */
(function(){'use strict';
if(window.__STORYWORLD_HERO_SFX_R1476__)return;
const REV='R1476-hero-sfx-1',KEY='storyworld.r1476.sfx',DIR='assets/r1476/sfx/';
let on=true;try{on=localStorage.getItem(KEY)!=='0';}catch(_){}
const rows=(n,c,gain)=>Array.from({length:c},(_,i)=>({key:'r1476-'+n+'-'+(i+1),path:DIR+n+'-'+(i+1)+'.ogg',gain,r541:true,r1476:true}));
const SET={light:rows('light',2,.7),heavy:rows('heavy',2,.72),soul:rows('soul',2,.75),hit:rows('hit',3,.85),hitbig:rows('hitbig',2,1),parry:rows('parry',2,.7),bowshoot:rows('bowshoot',2,.65),bowhit:rows('bowhit',2,.85)};
const SWORD=['hwando','slayer'];
const stats={applied:0,heavy:0,soul:0,parry:0,swapped:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const P=()=>G(()=>player,null),NOW=()=>{const t=G(()=>time,0);return Number.isFinite(t)?t:0;};
const form=()=>G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive()===true,false)||G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive()===true,false);
function table(){const t={r542Bow:SET.bowshoot,r546Sp_hunter:SET.bowshoot,r785Hit_hunter:SET.bowhit,r785HitBig_hunter:SET.bowhit};
 for(const h of SWORD){t['r546Atk_'+h]=SET.light;t['r785Hit_'+h]=SET.hit;t['r785HitBig_'+h]=SET.hitbig;}return t;}
const TABLE=table();
function mine(){const sp=G(()=>soundProfiles,null);if(!sp)return true;for(const k in TABLE){const r=sp[k];if(!r||!r.length||!r[0].r1476)return false;}return true;}
function apply(){if(!on)return;try{if(typeof soundProfiles==='undefined'||!soundProfiles)return;for(const[k,list]of Object.entries(TABLE))soundProfiles[k]=list.map(r=>({...r}));stats.applied++;}catch(e){fail(e);}}
// ── Q / W·E·R 판별(R1155 와 같은 기준) ──
const snap={cd:0,ready:{}};let hooked=false;
function take(){try{const p=P();if(!p)return;snap.cd=Number(p.specialCD)||0;const rd=p.storyWER&&p.storyWER.ready;snap.ready={};if(rd&&typeof rd==='object')for(const k in rd)snap.ready[k]=Number(rd[k]);if(on&&!mine())apply();}catch(e){fail(e);}}
function slotOf(p){const t=NOW(),cd=Number(p.specialCD)||0;if(cd-snap.cd>.3){snap.cd=cd;return 'q';}
 const rd=p.storyWER&&p.storyWER.ready;if(rd&&typeof rd==='object')for(const s of ['w','e','r']){const k=p.hero+':'+s,v=Number(rd[k]);if(Number.isFinite(v)&&v!==snap.ready[k]&&v-t>=.4&&v-t<=60){snap.ready[k]=v;return s;}}
 return null;}
function wrapSound(){if(typeof sound!=='function'||sound.__r1476)return;const base=sound;
 const w=function(kind,...rest){if(!on)return base.call(this,kind,...rest);let keys=null,list=null;
  try{const p=P();if(p&&SWORD.includes(p.hero)&&!form()&&typeof soundProfiles!=='undefined'&&soundProfiles){
    if(kind==='special'){const s=slotOf(p);if(s){list=s==='q'?SET.heavy:SET.soul;stats[s==='q'?'heavy':'soul']++;keys=['special','r546Sp_'+p.hero];}}
    else if(kind==='parry'||kind==='r546Parry'){list=SET.parry;stats.parry++;keys=['parry','r546Parry'];}}
   if(!hooked)take();}catch(e){fail(e);keys=null;}
  if(!keys)return base.call(this,kind,...rest);
  const keep=keys.map(k=>[k,soundProfiles[k]]);
  try{for(const k of keys)soundProfiles[k]=list.map(r=>({...r}));stats.swapped++;return base.call(this,kind,...rest);}
  finally{try{for(const[k,v]of keep){if(v===undefined)delete soundProfiles[k];else soundProfiles[k]=v;}}catch(e){fail(e);}}};
 w.__r1476=true;sound=w;}
function outermost(){try{wrapSound();apply();}catch(e){fail(e);}}
if(on){apply();wrapSound();
 if(typeof setupAudio==='function'){const base=setupAudio;setupAudio=function(){const r=base.apply(this,arguments);apply();return r;};}
 try{const H=window.__STORYWORLD_POST_HOOKS__;if(H&&typeof H.register==='function'){H.register('r1476-hero-sfx',{tick:take},fail);hooked=true;}}catch(_){}
 try{if(typeof document!=='undefined'&&document.readyState!=='complete'&&typeof window.addEventListener==='function')window.addEventListener('load',()=>setTimeout(outermost,0));}catch(_){}}
window.__STORYWORLD_HERO_SFX_R1476__=Object.freeze({revision:REV,table:TABLE,on:()=>on,apply,
 inspect:()=>({revision:REV,on,hooked,stats:{...stats},lastError,outermost:G(()=>!!sound.__r1476,false),directListeningVerified:false})});
})();
