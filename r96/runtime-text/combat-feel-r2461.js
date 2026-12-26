// R2461 평타 선입력 — 사용자 2026-12-25 "타격감이랑조작감 전투연출등! … 꼭 aaa급으로 도달시켜줘". 새 키 없음.
//  잰 것(qa/r2461, 진짜 엔진을 Node 에서): A 를 0.27초마다 톡톡 두드리면 꾹 누를 때보다 평타가 10~21% 덜 나갔다(환도 10초에 24 → 19).
//   대기(attackCD)가 남았을 때 눌렀다 뗀 한 번을 엔진이 그냥 버렸기 때문. 기술은 R1422 가 0.15초 기억하지만 평타는 빠져 있었다.
//  고침: 대기가 .28초 이하로 남았을 때 사람이 누른 평타 한 번을 기억했다가 대기가 끝나는 틱에 낸다.
//   · 하나만 기억하고, 꾹 누르고 있거나 다른 길로 평타가 나가면 지운다(두 번 나가지 않음). 공격 간격·피해·닿는 시각(R1552)은 그대로라 꾹 누르기보다 빨라지지 않는다.
//   · 뒤에 누른 회피·막기·고유기·EGO, 창·로딩·쓰러짐·지역·영웅 바뀜·협동이면 버린다. 반자동·분신이 부른 것은 기억하지 않는다.
//  끄기: 설정 '스킬 선입력'(R1421)을 끄거나 localStorage['storyworld.r2461.feel']='{"buffer":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_COMBAT_FEEL_R2461__)return;
const REV='R2461-combat-feel-1',KEY='storyworld.r2461.feel',WIN=.28,LATE=.25;
let prefs={buffer:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={kept:0,fired:0,dropped:0,errors:0};let lastError=null,pend=null,firing=false,installed=false;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const P=()=>G(()=>player,null),T=()=>G(()=>time,0),like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const enabled=()=>prefs.buffer!==false&&G(()=>window.__STORYWORLD_FEEL_R1421__.set().buffer,true)!==false&&solo();
const live=p=>!!p&&p.hp>0&&G(()=>started&&!modal&&!loading,false);
const PRESS=/^(keydown|pointerdown|touchstart|mousedown|click)$/,byHand=()=>PRESS.test(String(G(()=>window.event?.type,'')||''))&&G(()=>window.event.repeat,false)!==true;
const drop=()=>{if(pend){pend=null;stats.dropped++;}};
const same=(q,p)=>p===q.p&&p.hero===q.hero&&G(()=>room,null)===q.room;
function fire(){const q=pend,p=P();if(!q)return;const t=T();if(!live(p)||!enabled()||!same(q,p)||t>q.until+LATE||t<q.at-1e-6){drop();return;}
 if(p.attackCD>0)return;pend=null;if(G(()=>keys.has('attack'),false))return;/* 아직 누르고 있으면 엔진이 이번 틱에 낸다 */
 const c=p.combo;firing=true;try{basicAttack(true);}finally{firing=false;}if(p.attackCD>0||p.combo!==c)stats.fired++;else stats.dropped++;}
function install(){if(installed||typeof basicAttack!=='function'||typeof tick!=='function')return installed;installed=true;
 {const b=basicAttack;basicAttack=like(function(...a){const p=P(),cd=+p?.attackCD||0,hand=!firing&&byHand(),r=b.apply(this,a);
  try{if(hand&&cd>0&&p.attackCD===cd){if(cd<=WIN&&enabled()&&live(p)){pend={p,hero:p.hero,room:G(()=>room,null),at:T(),until:T()+cd};stats.kept++;}}else if(pend&&p===pend.p&&p.attackCD>cd)pend=null;}catch(e){fail(e);}return r;},b);}
 for(const [get,put]of[[()=>blink,f=>{blink=f;}],[()=>guardStart,f=>{guardStart=f;}],[()=>special,f=>{special=f;}],[()=>ego,f=>{ego=f;}]]){const b=G(get,null);if(typeof b!=='function')continue;put(like(function(...a){if(pend&&byHand())drop();return b.apply(this,a);},b));}
 {const b=tick;tick=like(function(...a){if(pend&&!live(P()))drop();const r=b.apply(this,a);if(pend)try{fire();}catch(e){fail(e);pend=null;}return r;},b);}
 return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_COMBAT_FEEL_R2461__=Object.freeze({revision:REV,window:WIN,install,
 set:v=>{if(typeof v?.buffer==='boolean'){prefs.buffer=v.buffer;if(!v.buffer)drop();try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}return {...prefs};},
 inspect:()=>({revision:REV,installed,pending:!!pend,prefs:{...prefs},stats:{...stats},lastError})});
})();
