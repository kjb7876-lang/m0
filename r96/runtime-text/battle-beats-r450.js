// R450 서사 박자 전투 연출 — 사용자 2026-11-09 09:28Z "서사디테일맞게 전투가이뤄지는 연출강구"
//  보스·중간보스 싸움에서 정본이 그 장면을 말하는 순간(마주침·체력 절반·광폭화·쓰러짐)에 정본 문장 한 줄을 화면 아래에 조용히 띄운다.
//  · 문장은 새로 쓰지 않는다: 아래 BEATS 는 정본(story-canon-r106-data) 지역 문단에서 찾을 '낱말 조각'만 갖고,
//    실제로 보여 주는 글은 그 조각이 들어 있는 정본 문장 전체를 그대로 가져온다(못 찾으면 그 박자는 건너뛴다).
//  · 판정·체력·AI 는 바꾸지 않는다. 싸움 한 번에 박자마다 한 번, 한 줄씩(겹치면 차례대로).
//  · 영화 모드(R370, 음성으로 서사를 읽는 중)·협동·서사 장면·창이 열린 동안에는 띄우지 않는다.
//  · 맘몬의 금고(ep1b06)·눈보라 속의 소년(ep1b06b)은 R2182 에서 넣었다(사용자 2026-12-24 12:32Z "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘").
//  · 끄기: localStorage['storyworld.r450.beats']='{"on":false}'
//  R1453(2026-12-09): 사용자 편집본 정본에 맞춰 ep1b03·ep1b04·ep1b05 낱말 조각 5개를 새 문장으로 바꿨다.
(()=>{'use strict';
if(window.__STORYWORLD_BATTLE_BEATS_R450__)return;
const REV='R450-beats-1',KEY='storyworld.r450.beats',HOLD=4.2,FADE=.45;
// [지역, 적 nativeId, 박자, 정본 낱말 조각]  박자: engage(마주침) · half(체력 50% 이하) · enrage(광폭화 또는 30% 이하) · dead(쓰러짐)
const BEATS=Object.freeze([
 ['dist00','dist00-boss','engage','뿌리에 묶인 천사들의 날개만이'],
 ['dist00','dist00-boss','dead','가장 굵은 뿌리를 베자'],
 ['dist01','mb-dist01','engage','여덟 개의 거미 다리'],
 ['dist02','mb-dist02','engage','뿔 끝마다 둥근 것이'],
 ['dist02','mb-dist02','half','베어진 얼굴이 잠깐 사람으로'],
 ['dist06','dist06-boss','engage','발록이 검을 휘두르자'],
 ['dist06','dist06-boss','enrage','발록의 가슴에 공격을 적중'],
 ['ep1a11','a11-boss','engage','흰 날개가 검게 물들고'],
 ['ep1a11','a11-boss','enrage','루시퍼의 가면이 갈라지자'],
 ['ep1b01','mb-ep1b01','engage','갈라진 수면 아래에서 악마의 형상이'],
 ['ep1b02','b02-boss','engage','등줄기에 달라붙은 쓰레기 산이'],
 ['ep1b02','b02-boss','half','소파와 썩은 침대가 연달아'],
 ['ep1b03','b03-boss','engage','유리 조각과 서늘한 칼날이'],
 ['ep1b03','b03-boss','half','코앞까지 파고든 칼날을'],
 ['ep1b04','b04-boss','engage','식칼과 프라이팬을 마구 던졌다'],
 ['ep1b04','b04-boss','half','거대한 위장처럼 꿈틀'],
 ['ep1b04','b04-boss','dead','베엘제붑이 가루가 되며'],
 ['ep1b05','b05-boss','engage','날카로운 칼날을 빠르게'],
 ['ep1b05','b05-boss','half','매혹의 빛은 내 손목에'],
 ['ep1b05','b05-boss','enrage','칼끝이 오히려 내 목을'],
 ['ep1b05','b05-boss','dead','서윤의 등에서 이어진 실을'],
 ['ep1b06','b06-boss','half','사람마다 가격표가 붙어'],
 ['ep1b06b','b06b-boss','engage','산장 안에서 한 소년이 웅크리고'],
 ['ep1b06b','b06b-boss','enrage','맘몬의 형상이 위태롭게'],
 ['ep1b06b','b06b-boss','dead','J의 인장이 나타나 맘몬을'],
 ['ep1b07','b07-boss','engage','거대한 곰의 모습으로 달려들었다가'],
 ['ep1b07','b07-boss','half','차가운 말이 반복되는 대목마다'],
 ['ep1b07','b07-boss','dead','분노의 귀가 봉인되었다'],
 ['ep1b08','b08-boss','enrage','눈까지 봉인되자'],
 ['ep1b08','b08-boss','dead','기괴한 웃음소리는 멎지 않고'],
 ['ep1b09','b09-boss','engage','죽은 동료들의 형상이 나타났다'],
 ['ep1b09','b09-boss','half','붉은 경고문이 시야에'],
 ['ep1b09','mb-ep1b09','dead','연산핵이 무너지자'],
 /* R2181(사용자 2026-12-24 "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘"): 맘몬 두 지역의 나머지 순간. 보스 쪽 네 줄은 R2182 가 위에 넣고, 보스 기믹(R1640)과 지역 들머리 선화 장면(R882)·보스 등장 장면(R568)이 쓰는 문장은 피한다 */
 ['ep1b06','mb-ep1b06','engage','나를 스쳐 지나간 것은 지폐가 아니라'],
 ['ep1b06','b06-boss','engage','몽세 속에서 치열하게 전투가'],
 ['ep1b06','b06-boss','enrage','드러난 뒷면이 전부 똑같았다'],
 ['ep1b06','b06-boss','dead','모든 것은 그가 미리 정해 놓은 각본대로'],
 ['ep1b06b','mb-ep1b06b','engage','소년은 눈을 털어 내지도 않은 채'],
 ['ep1b06b','b06b-boss','half','누구를 믿을지, 누구를 이용할지까지']]);
const stats={shown:0,missing:0,skipped:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;}catch(_){}
const T=()=>typeof time==='number'?time:performance.now()/1e3;
// 정본 문장 찾기(문장 경계 . ? ! 뒤 공백, 줄바꿈은 띄어쓰기로)
const cache=new Map();
function sentence(zone,needle){const k=zone+'|'+needle;if(cache.has(k))return cache.get(k);let out=null;
 try{const z=window.__STORYWORLD_STORY_CANON_R106__?.zones?.[zone];if(z)for(const b of z.blocks||[])for(const p of b.paras||[]){const flat=String(p).replace(/\s*\n\s*/g,' ');if(!flat.includes(needle))continue;
  for(const s of flat.split(/(?<=[.?!…])\s+/))if(s.includes(needle)){out=s.trim();break;}if(out)break;}}catch(e){fail(e);}
 if(!out)stats.missing++;cache.set(k,out);return out;}
const byKey=new Map();for(const b of BEATS){const k=b[0]+'|'+b[1];if(!byKey.has(k))byKey.set(k,[]);byKey.get(k).push(b);}
// 화면 한 줄
let el=null;function box(){if(el&&el.isConnected)return el;el=document.createElement('div');el.id='r450Beat';el.setAttribute('aria-live','polite');
 el.style.cssText='position:fixed;left:50%;bottom:25vh;transform:translateX(-50%);max-width:min(62vw,760px);padding:6px 18px;pointer-events:none;z-index:40;'+
  'font:500 15px/1.55 "Noto Serif KR","Nanum Myeongjo",serif;color:rgba(232,226,214,.92);text-align:center;word-break:keep-all;text-wrap:balance;letter-spacing:.01em;'+
  'text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 12px rgba(0,0,0,.85);background:radial-gradient(ellipse at center,rgba(6,4,6,.55) 0%,rgba(6,4,6,0) 72%);opacity:0;transition:opacity .45s ease';
 if(matchMedia?.('(max-width:720px)')?.matches){el.style.fontSize='13px';el.style.maxWidth='86vw';el.style.bottom='30vh';}
 document.body.appendChild(el);return el;}
const queue=[];let cur=null;const QMAX=6;// 줄 대기는 6초까지만(쓰러짐 뒤 서사 장면이 같은 문장을 이미 보여 주면 다시 띄우지 않게)
function blockedNow(){try{if(typeof storyScene!=='undefined'&&storyScene)return true;if(typeof modal!=='undefined'&&modal)return true;
 if(window.__STORYWORLD_CINEMA_MODE_R370__?.prefs?.()?.on)return true;if(window.__STORYWORLD_SURVIVAL_R600__?.here?.())return true;/* R600 무한 생존: 자기 서사 자막이 흐르므로 겹치지 않게 */const co=window.__STORYWORLD_COOP_SIM_R62__?.mode?.();if(co&&co!=='off')return true;
 if(typeof layer!=='undefined'&&layer!=='STORY')return true;}catch(_){}return false;}
/* R1694: 휴대폰 가로 화면에서 영웅 발밑의 상태 칩(R53)이 자막 위에 겹쳤다 → 겹치면 자막이 칩 바로 아래로 내려간다. 한 문장이 떠 있는 동안에는 다시 올라오지 않는다 */
let down=0,lookAt=0;function sink(v){down=v;el.style.transform=v?`translate(-50%,${v.toFixed(1)}px)`:'translateX(-50%)';}
function inScene(){return['r2951Cine','r2460Cine'].some(k=>document.body?.classList?.contains?.(k));}
function clearChips(t){/* R3080: 보스 장면 동안 상태 칩은 감춰져 있다 → 비킬 것이 없다(비키면 장면 뒤 기술 칸과 겹쳤다) */if(inScene())return;if(!el||typeof el.getBoundingClientRect!=='function'||t<lookAt)return;lookAt=t+.2;const c=window.__STORYWORLD_COMBAT_HUD_R51__?.inspect?.()?.last?.health?.statuses?.bounds;if(!c)return;
 const s=document.querySelector?.('canvas#combat-hud-r51')?.getBoundingClientRect?.(),oy=s?.top||0,ox=s?.left||0,r=el.getBoundingClientRect();if(!(r.bottom>c.top+oy&&r.top<c.bottom+oy+4&&r.right>c.left+ox&&r.left<c.right+ox))return;
 const to=Math.min(down+c.bottom+oy+4-r.top,down+innerHeight-8-r.bottom);if(to>down+.5)sink(to);}
/* R3053: 자막이 떠 있는 동안 바로 아래에 겹치는 작은 안내 줄(#hint·#toast)은 자막이 걷힐 때까지 비킨다. 겹치지 않으면 그대로 두되, 보스 장면 동안에는 자막 하나만 남긴다 */
const LINES=['hint','toast'];let mute=[],muteAt=0;
function unmute(){for(const[n,v]of mute)n.style.visibility=v;mute=[];muteAt=0;}
function hushLines(t){if(t<muteAt)return;muteAt=t+.2;if(!el||typeof el.getBoundingClientRect!=='function')return;const r=el.getBoundingClientRect(),sc=inScene();for(const id of LINES){const n=document.getElementById?.(id);if(!n?.getBoundingClientRect||!n.textContent||mute.some(m=>m[0]===n))continue;const b=n.getBoundingClientRect();if(b.width>0&&b.height>0&&(sc||b.top<r.bottom+3&&b.bottom>r.top-3&&b.left<r.right&&b.right>r.left)){mute.push([n,n.style.visibility]);n.style.visibility='hidden';}}}
function show(q){const text=q.text,b=box();b.textContent=text;if(down)sink(0);lookAt=0;b.style.opacity='1';cur={until:T()+HOLD+Math.min(2.4,text.length*.03),q};stats.shown++;}
/* R3080: 이야기의 문·탑에서는 장면이 끝나는 순간 층 안내·기술 칸이 한꺼번에 돌아온다 → 장면 동안 읽힌 자막은 그때 걷는다(이야기는 예전 길이 그대로) */
let sceneCap=false;
/* R4184: 높이가 640 보다 낮은 창·휴대폰에서는 처음 배우는 안내(#x2071)와 자막이 영웅 위에서 만난다 → 안내가 떠 있는 동안 자막은 줄에서 기다린다(길어야 12초) */
const WAIT=12;let lastPump=0;function tipUp(){return (window.innerHeight||9999)<640&&!!document.getElementById?.('x2071')?.classList?.contains?.('on');}
function pump(){const t=T(),sc=inScene(),dt=Math.max(0,Math.min(.5,t-lastPump)),tip=!cur&&queue.length>0&&tipUp();lastPump=t;if(tip)for(const q of queue)if((q.held||0)<WAIT){q.held=(q.held||0)+dt;q.at+=dt;}/* 먼저 떠 있던 자막도 안내가 뜨면 걷고, 안내가 걷힌 뒤 처음부터 다시 읽힌다 */if(cur&&tipUp()){const q=cur.q;if(el)el.style.opacity='0';cur=null;unmute();q.at=t;queue.unshift(q);return;}if(!cur)sceneCap=false;else if(sc)sceneCap=true;else if(sceneCap&&window.__STORYWORLD_BOSS_ROOMS_R3080__?.kind?.())cur.until=t;if(cur)try{clearChips(t);hushLines(t);}catch(e){fail(e);}if(cur&&t>=cur.until){if(el)el.style.opacity='0';cur=null;unmute();return;}
 while(queue.length&&t-queue[0].at>QMAX)queue.shift();if(!cur&&!tip&&queue.length&&!blockedNow())show(queue.shift());}
const seen=new WeakMap();
/* R1641: 한 싸움에서 같은 문장은 한 번만. 보스전 연출(boss-stage-r1641)이 say 로 같은 상자에 정본 문장을 띄운다 → 이미 띄운 문장이면 false */
const told=new WeakMap();
function once(e,text){let s=told.get(e);if(!s)told.set(e,s=new Set());if(s.has(text))return false;s.add(text);return true;}
function say(text,e){if(!on||!text||!e||queue.length>=2||blockedNow()||!once(e,text))return false;queue.push({text,at:T()});return true;}
function fire(e,beat){let s=seen.get(e);if(!s){s=new Set();seen.set(e,s);}if(s.has(beat[2]))return;s.add(beat[2]);
 if(blockedNow()){stats.skipped++;return;}const text=sentence(beat[0],beat[3]);if(!text||!once(e,text))return;if(queue.length<2)queue.push({text,at:T()});}
const live=e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState==='active';
function scan(){if(!on||typeof room==='undefined'||!room||typeof player==='undefined'||!player)return;const rows=[];
 for(const e of room.enemies||[]){if(!e||!(e.boss||e.midboss)||e.r61Clone||e.r61Summoned)continue;const list=byKey.get(room.id+'|'+e.nativeId);if(!list)continue;
  const f=Math.max(0,Number(e.hp)||0)/Math.max(1,Number(e.maxHp)||1),near=Math.hypot(player.x-e.x,player.y-e.y)<9,fight=!!room.engaged||f<.999;// 싸움 시작 = 제단으로 보스전을 열었거나(room.engaged) 이미 맞기 시작함

  for(const b of list){const ph=b[2];
   if(ph==='dead')continue;
   if(!live(e))continue;
   if(ph==='engage'&&near&&fight)fire(e,b);
   else if(ph==='half'&&f<=.5)fire(e,b);
   else if(ph==='enrage'&&(e.r205Enraged||f<=.3))fire(e,b);}
  // 쓰러짐 박자는 싸움을 실제로 한 적에게만(이미 죽은 채 들어온 지역에서 띄우지 않게)
  if(live(e)&&fight&&near&&!fought.includes(e)&&list.some(b=>b[2]==='dead'))fought.push(e);}
 for(let i=fought.length-1;i>=0;i--){const e=fought[i];if(live(e))continue;fought.splice(i,1);if(e.hp<=0||e.deadRecorded)for(const b of byKey.get(room.id+'|'+e.nativeId)||[])if(b[2]==='dead')fire(e,b);}}
const fought=[];
let lastRoom=null;
if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);
 try{if(typeof started!=='undefined'&&started&&!(typeof loading!=='undefined'&&loading)){if(typeof room!=='undefined'&&room!==lastRoom){lastRoom=room;queue.length=0;fought.length=0;cur=null;unmute();if(el)el.style.opacity='0';}scan();pump();}}catch(e){fail(e);}return r;};}
function set(o){if(o&&typeof o.on==='boolean'){on=o.on;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}if(!on){queue.length=0;cur=null;unmute();if(el)el.style.opacity='0';}}return{on};}
window.__STORYWORLD_BATTLE_BEATS_R450__=Object.freeze({revision:REV,BEATS,sentence,say,set,
 resolveAll:()=>BEATS.map(b=>({zone:b[0],enemy:b[1],beat:b[2],text:sentence(b[0],b[3])})),
 inspect:()=>({revision:REV,on,queue:queue.length,showing:!!cur,stats:{...stats},lastError})});
})();
