// R4585 보스에게 졌을 때 왜 졌는지 한 줄, 쉬움·보통에서는 부활 한 번 — 사용자 2027-01-01 "응 너 추천대로 개선조화롭게적용"(하데스 분석 글 뒤).
//  · 이유: 쓰러지기 직전에 가장 아프게 맞은 것이 무엇이었는지와 다음에 어떻게 피하는지를 쓰러짐 창에 두 문장으로 적는다. 인물 대사가 아니라 안내 글이고 정본 문장은 그대로 둔다.
//  · 부활: 이야기 모드 보스전에서 싸움마다 한 번. 쉬움은 체력 절반, 보통은 3할 5푼으로 일어선다(사몽의 '위기 부활'이 절반이라 그보다 후하지 않게). 보스 체력은 그대로, 2.5초 동안만 보호한다. 하드·헬은 없다.
//  · 다시 차는 때: 살아 있는 우두머리가 모두 처음 체력으로 돌아간 새 싸움. 싸움 도중의 저장을 불러와도 다시 차지 않는다.
//  · 차례: 쓰러지는 그림(R151)과 감기는 눈(R1091)이 먼저 나오고, 그 끝에서 이 겹이 일으킨다 → 눈이 다시 뜨며 일어선다. 그래서 태그는 death-r151 앞, cinema-finish-r1008 뒤에 둔다.
//  · 넣지 않는 곳: 성문 수비·지도록 정한 싸움(last301)·사몽·되찾아온 방·무한생존·탑·함께하기·영화 모드(R3958 과 같다). 피해·보스·저장 형식은 바꾸지 않는다.
//  · 끄기: localStorage storyworld.r4585.fall = 'off'. Canonical source; copied by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FALL_REASON_R4585__)return;
const REV='R4585-fall-reason-1',ID='fallReasonR4585',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const on=G(()=>localStorage.getItem('storyworld.r4585.fall'),null)!=='off';
const RULES=Object.freeze({rise:Object.freeze({easy:.5,normal:.35}),guard:2.5,every:250});
const SKIP=new Set(['hando01','hando02','last301']);
let last=null;const stats={falls:0,told:0,rises:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const here=()=>G(()=>started&&player&&room&&!storyScene&&layer==='STORY'&&room.id===zone&&room.layer===layer&&!regionById[zone]?.safe,false)===true&&!SKIP.has(zone)&&!room.egoVisitId151&&!room.survivalR600&&!room.samongR103
 &&G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off')==='off'&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)&&!G(()=>window.__STORYWORLD_EGO151__.inspect().isVisit===true,false)
 &&!G(()=>window.__STORYWORLD_CINEMA_FINISH_R1008__.active(),false)&&!G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const majors=()=>(room.enemies||[]).filter(e=>e&&(e.boss||e.midboss||e.persona)&&e.hp>0&&!e.r61Clone&&!e.r61Summoned),fighting=()=>here()&&room.engaged===true&&majors().length>0;
// ── 무엇에 맞았나 ──
const josa=s=>G(()=>window.__STORYWORLD_WORDS_R3950__.josa(s),null)??s.replace(/이\(가\)/g,'이');
const nameOf=e=>{const n=String(e?.name||'').trim();return(n&&G(()=>window.__STORYWORLD_WORDS_R3950__.mob(n),null))||n||'적';};
/* 기술 이름: 앞에 붙은 갈래(— 앞)는 빼고 가운뎃점은 띄어쓰기로 */const title=s=>typeof s==='string'?s.split(/\s+[—–]\s+/).pop().replace(/\s*·\s*/g,' ').trim():'';
const LASTING={burn:'화상',hellfire:'흑염 화상',poison:'중독',disease:'질병',plague:'감염',rad:'방사능 피폭',chill:'빙결',bind:'속박',shock:'감전',warp:'시간 왜곡',curse:'타락',hex:'낙인',filth:'오물',bleed:'출혈'};
const MOVES={chop:'빠르게 내리친',sweep:'크게 휘두른',twin:'두 번 이어 친',crush:'힘을 모은'},MOVE_TIP={chop:'닿기 직전에 막으면 받아칠 수 있습니다.',sweep:'휘두르기 전에 뒤로 물러서세요.',twin:'두 번째 공격까지 피한 뒤에 반격하세요.',crush:'힘을 모으는 동안 옆으로 비켜서세요.'};
const WOUND=['맞은 상처가 깊어 쓰러졌습니다.','큰 공격은 막거나 비켜서서 체력을 아끼세요.'];
function owner(s){const all=room.enemies||[];for(const x of [s,s.source,s.enemy,s.enemySource])if(x&&typeof x==='object'&&all.includes(x))return x;const id=s.owner??s.ownerId;return id&&typeof id==='object'?id:id!=null&&all.find(e=>e.id===id)||null;}
function explain(s){if(!s||typeof s!=='object')return WOUND;const type=String(s.type||''),kind=String(s.kind||''),e=owner(s),who=e?nameOf(e)+'의 ':'',hit=(what,tip)=>[`${what}에 맞아 쓰러졌습니다.`,tip],AWAY='예고가 보이면 그 자리에서 벗어나세요.';
 if(type.endsWith('-status')||s.dot&&LASTING[s.status]){const n=LASTING[s.status];return n?[josa(`${n}이(가) 이어져 쓰러졌습니다.`),s.status==='bleed'?'큰 공격을 막거나 비켜서면 피가 나지 않습니다.':'기운이 퍼진 자리에서 빨리 벗어나세요.']:WOUND;}
 if(kind==='thorn-bind-dot'||s.r87ThornDot)return['가시에 묶여 쓰러졌습니다.','가시가 뻗는 길에서 미리 비켜서세요.'];
 if(s.r241Meteor||type.startsWith('meteor'))return hit('떨어진 운석','떨어질 자리가 보이면 바로 벗어나세요.');
 if(s.r330){const n=title(String(G(()=>window.__STORYWORLD_DISASTER_R330__.label(s.kind),'')||'').replace(/^재해\s*·\s*/,''));return n&&n!==s.kind?[josa(`${n}에 휘말려 쓰러졌습니다.`),AWAY]:['덮쳐 온 재해에 휘말려 쓰러졌습니다.',AWAY];}
 let named='';if(s.r3050!==undefined)named=title(G(()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__.inspect().now.name,''));
 if(!named&&s.r1346!==undefined&&e)named=title(G(()=>{const g=window.__STORYWORLD_BOSS_IDENTITY_R1346__.spec(e).sig;return g.label||g.why;},''));
 if(!named)named=title(s.cast150?.name)||title(s.name&&s!==e?s.name:'')||title(s.label);
 if(named&&/[가-힣]/.test(named)&&named.length<=24)return hit(`${who.length+named.length<=30?who:''}‘${named}’`,AWAY);
 if(s.hospitalChargeR52||kind==='charge')return hit(`${who}돌진`,'달려들기 전에 옆으로 비켜서세요.');
 if(s===e){if(!(e.boss||e.midboss||e.persona))return hit(`${who}공격`,'보스 곁의 적부터 먼저 줄이세요.');const m=e.attack?.r4093?.move;
  return MOVES[m]?[josa(`${nameOf(e)}이(가) ${MOVES[m]} 공격에 맞아 쓰러졌습니다.`),MOVE_TIP[m]]:hit(`${who}공격`,'닿기 직전에 막으면 받아칠 수 있습니다.');}
 if(type==='beam')return hit(`${who}빛줄기`,'빛이 뻗기 전에 옆으로 비켜서세요.');
 if(s.vx!==undefined||s.vy!==undefined)return hit(`${e?nameOf(e)+'에게서 ':''}날아온 공격`,'옆으로 비켜서거나 닿기 직전에 막으세요.');
 if(s.radius!==undefined)return[`${who}바닥 공격에 맞아 쓰러졌습니다.`,AWAY];
 return e?hit(`${who}공격`,'닿기 직전에 막으면 받아칠 수 있습니다.'):WOUND;}
const told=s=>{const r=G(()=>explain(s),null)||WOUND;return{line:r[0],tip:r[1]};};
// 마지막 한 대. 보스의 attack 은 곧 바뀌므로 쓰러지는 그 순간에 글을 만들어 둔다.
// R53 은 한 대의 2할만 바로 깎고 나머지를 3초에 걸쳐 상처로 깎는다 → 쓰러지는 순간은 대개 상처이고 진짜 까닭은 조금 전에 맞은 공격이다.
// 그래서 최근 SPAN 초 동안 맞은 것을 원인별로 모아 가장 아팠던 것을 말한다. 보스의 attack 은 곧 바뀌므로 맞는 그 순간에 글을 만들어 둔다.
const SPAN=3.2;let blows=[];
function blow(d,s){if(blows.length&&(blows[0].room!==room||time<blows.at(-1).time))blows=[];while(blows.length&&time-blows[0].time>SPAN||blows.length>80)blows.shift();const b={...told(s),d,time,room};blows.push(b);return b;}
function why(){const sum=new Map();for(const b of blows)if(b.room===room&&time>=b.time&&time-b.time<=SPAN){const r=sum.get(b.line)||{line:b.line,tip:b.tip,d:0};r.d+=b.d;sum.set(b.line,r);}
 return[...sum.values()].reduce((a,b)=>b.d>=a.d?b:a,{...told(null),d:0});}
if(on&&typeof hurt==='function'){const base=hurt;hurt=function(d,s,...a){let b=null;try{if(player.hp>0&&+d>0&&fighting())b=blow(+d,s);}catch(e){fail(e);}
 /* 막거나 받아치거나 보호 중이어서 안 들어간 것은 도로 뺀다 */const r=base.call(this,d,s,...a);if(b&&r!=='hit'&&r!==undefined){const i=blows.indexOf(b);if(i>=0)blows.splice(i,1);}return r;};}
// ── 일어서기 ──
/* 일어선 안내를 다 읽기 전에 다른 알림이 덮지 않게 HOLD 동안은 뒤로 미뤘다가 마지막 것 하나를 보여 준다 */
const HOLD=4300;let held=null;const say=on&&typeof toast==='function'?toast:null;
if(say)toast=function(...a){if(held&&!held.mine){held.next=[this,a];return;}return say.apply(this,a);};
const lit=v=>G(()=>document.body.classList[v?'add':'remove']('r4585up'));/* 한 싸움에 한 번뿐인 소식이라 그동안 글을 밝게 */
function announce(text){if(!say)return;const h=held={next:null,mine:true};lit(true);G(()=>toast(text,4.5));h.mine=false;setTimeout(()=>{if(held!==h)return;held=null;lit(false);if(h.next)G(()=>say.apply(h.next[0],h.next[1]));},HOLD);}
let used=null;/* 이 싸움에서 이미 일어섰으면 그 자리 이름 */const key=()=>layer+':'+zone;
function watch(){/* 눈이 감기는 동안 시간이 멈춰 싸움 자막이 남는다(R3958 과 같은 까닭). 상처로 쓰러지면 hurt 를 안 거치므로 여기서 본다 */if(G(()=>player.hp<=0,false)&&here())G(()=>{document.getElementById('r450Beat').style.opacity='0';});
 try{if(used===null||loading||!here()||key()!==used||room.engaged||room.finalizing||player.hp<=0)return;if(majors().every(e=>e.hp>=e.maxHp))used=null;}catch(e){fail(e);}}
function rise(reason){const share=RULES.rise[room.difficultyR63],most=+maxHP();if(!share||used===key()||!(most>0))return false;
 used=key();player.hp=Math.max(1,Math.round(most*share));player.invincible=Math.max(+player.invincible||0,RULES.guard);player.invReason='피격 보호';blows=[];
 /* 남은 상처·낙인·재해가 일어서자마자 다시 쓰러뜨리지 않게 */G(()=>window.__STORYWORLD_HOSPITAL_WOUNDS_R53__.clear('rise'));G(()=>window.__STORYWORLD_BOSS_UNIQUE_R1358__.cleanse('rise'));G(()=>window.__STORYWORLD_DISASTER_R330__.clearStatus(player));stats.rises++;
 announce(`다시 일어섰습니다. 이 싸움에서는 한 번뿐입니다. ${reason.tip}`);return true;}
const UP=[1,2,3,4,5,6,7,8].map(n=>`:not(#_${n})`).join('');/* 전투 화면 글 규칙(R4180 은 일곱)보다 세게 */
/* 정본 문장(큰 붓글씨) 아래, 단추 위의 작은 명조 두 줄 */
if(on)G(()=>{const s=document.createElement('style');s.id='styleR4585';s.textContent=`html body #panel #${ID}{margin:-6px auto 18px!important;max-width:460px!important;font:700 16px/1.55 var(--serif,'Nanum Myeongjo','Noto Serif KR',serif)!important;color:#3a2a22!important;text-align:center!important;word-break:keep-all}html body #panel #${ID} span{display:block;font-weight:400;font-size:15px;color:#4d3c31}
html${UP} body.r4585up.r4585up.r4585up #noticeShelfR63R2{opacity:1!important}html${UP} body.r4585up.r4585up #noticeShelfR63R2 #toast{color:#ffdc98!important}
/* PC 는 배우는 안내(R2071)가 떠 있으면 이 줄을 감춘다 → 일어선 소식 동안만 차례를 바꾼다 */html${UP} body.r4585up:not(.mobile-live-r63) #noticeShelfR63R2 #toast{opacity:1!important}html${UP} body.r4585up:not(.mobile-live-r63) #x2071{visibility:hidden!important}
@media (min-height:481px){html${UP} body.r4585up.r4585up #noticeShelfR63R2 #toast{font-size:15.5px!important;font-weight:700!important}}
@media (max-height:480px){html body #panel #${ID}{margin:-4px auto 8px!important;max-width:none!important;font-size:13.5px!important;line-height:1.4!important}html body #panel #${ID} span{display:inline;margin-left:.45em;font-size:13px}}`;(document.head||document.documentElement).appendChild(s);});
function write(reason){const at=document.getElementById('reviveHome')&&document.querySelector('#panel h2+p');if(!at)return;let p=document.getElementById(ID);if(!p){p=document.createElement('p');p.id=ID;at.after(p);}
 p.textContent=reason.line+' ';const tip=document.createElement('span');tip.textContent=reason.tip;p.append(tip);stats.told++;}
if(on&&typeof showDeath==='function'){const base=showDeath;showDeath=function(...a){let reason=null;
 try{if(player&&player.hp<=0&&fighting()){stats.falls++;reason=last=why();if(rise(reason))return'risen';}}catch(e){fail(e);}
 const r=base.apply(this,a);if(reason)try{write(reason);}catch(e){fail(e);}return r;};}
if(on)setInterval(watch,RULES.every);
window.__STORYWORLD_FALL_REASON_R4585__=Object.freeze({revision:REV,on,RULES,explain:s=>told(s),inspect:()=>({revision:REV,on,used,last,blows:blows.length,stats:{...stats},lastError})});
})();
