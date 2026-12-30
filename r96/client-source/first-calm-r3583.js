// R3583 첫 싸움은 조용하게.
//  (사용자 2026-12-28 "응너가 추천한방향대로 수요일오전에 작업해줘": 초반 10분 흐름 다듬기)
//  까닭: 새 영웅으로 첫 지역을 돌려 보니, 베기·막기·비키기를 배우는 첫 2~3초 사이에 '손전투 +154%', '자동 스킬레벨업', 음악 쪽지, '화면이 느려서…'가 한꺼번에 떠서 배우는 글이 묻혔다.
//  · R2071 이 싸움을 가르치는 동안(첫 세 지역, 지역마다 길어야 90초, 보스전은 빼고)만 손전투 보너스 줄과 음악 쪽지를 감춘다. 곡 이름은 위 띠에 그대로 있다.
//  · 적에게 바로 달려들면 지역 이름 카드의 끝 글자가 '베기' 글과 겹쳤다 → 배우는 글이 떠 있는 동안 이름 카드가 비켜난다(이름은 위 띠에 있다).
//  · 급하지 않은 두 알림은 미뤘다가 곁의 적이 없어지면(늦어도 25초 뒤) 하나씩 알린다. 문·보스·적의 움직임 알림은 그대로 바로 뜬다.
//  · 다시 하는 사람에게는 아무것도 하지 않는다. 수치·판정·저장은 그대로. 끄기: localStorage storyworld.r3583.calm='off'.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FIRST_CALM_R3583__)return;
const REV='R3583-first-calm-1',KEY='storyworld.r3583.calm',C=Object.freeze({MAX:90,FAR:9,WAIT:25,GAP:.6}),FIRST=new Set(['dist00','dist01','dist02']),LATER=[/^자동 스킬레벨업 · /,/^화면이 느려서 /];
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};let on=G(()=>localStorage.getItem(KEY),null)!=='off',calm=false,where=null,since=0,freed=0,next=0,last=0,tipped=false;const held=new Map(),stats={calm:0,held:0,told:0,errors:0};
const foes=()=>G(()=>room.enemies.filter(e=>e&&e.hp>0),[]),near=()=>foes().some(e=>Math.hypot(e.x-player.x,e.y-player.y)<C.FAR);
function learning(t){const r=G(()=>room,null);if(!on||!r||!FIRST.has(r.id))return false;if(where!==r){where=r;since=t;}if(t<since)since=t;if(t-since>C.MAX)return false;
 const d=G(()=>window.__STORYWORLD_FIRST_DUEL_R2071__.inspect(),null);if(!d||!d.active||!d.mem||d.mem.hit&&d.mem.guard&&d.mem.dodge)return false;return !(r.engaged&&foes().some(e=>e.boss));}
function step(){try{const t=G(()=>time,0);if(t<last){freed=Math.min(freed,t);next=Math.min(next,t);}last=t;/* 불러오기로 시간이 되돌아가도 갇히지 않게 */const c=learning(t);if(c!==calm){calm=c;if(c){stats.calm++;take(t);}else freed=t;document.body.classList.toggle('x3583',c);}
 const tip=calm&&!!G(()=>document.getElementById('x2071').classList.contains('on'),false);if(tip!==tipped){tipped=tip;document.body.classList.toggle('x3583tip',tip);}
 if(calm||!held.size)return;if(t<next||near()&&t-freed<C.WAIT)return;const [k,a]=held.entries().next().value;held.delete(k);stats.told++;next=t+(+a[1]||2.5)+C.GAP;say.apply(null,a);}catch(e){stats.errors++;}}
/* 지역에 들어서는 순간 이미 떠 있던 것(이름 카드가 시간을 늘려 준다)도 거둔다 */
function take(t){const e=G(()=>document.getElementById('toast'),null),m=e?String(e.textContent||''):'',i=LATER.findIndex(q=>q.test(m));if(i<0||!(G(()=>toastUntil,0)>t))return;held.set(i,[m,2.6]);stats.held++;e.textContent='';toastUntil=t;}
const say=typeof toast==='function'?toast:null;
if(say)toast=function(...a){if(calm){const i=LATER.findIndex(q=>q.test(String(a[0])));if(i>=0){held.set(i,a);stats.held++;return;}}return say.apply(this,a);};
G(()=>{const s=document.createElement('style');s.textContent='body.x3583tip #banner:not(#x):not(#y):not(#z):not(#w):not(#v){opacity:0!important;transition:opacity .25s ease!important}body #r1141Narr.music{transition:opacity .5s ease}body.x3583 #manualBonusR274{visibility:hidden!important}body.x3583 #r1141Narr.music:not(#x):not(#y){opacity:0!important}';document.head.appendChild(s);});
if(say)setInterval(step,250);
window.__STORYWORLD_FIRST_CALM_R3583__=Object.freeze({revision:REV,set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));return on;},inspect:()=>({revision:REV,on,calm,held:[...held.values()].map(a=>a[0]),stats:{...stats}})});
})();
