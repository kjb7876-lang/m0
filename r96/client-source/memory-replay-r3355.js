// R3355 이전 맵의 기억 — 사용자 2026-12-28 "맵클리어하고 다음맵으로 넘어간다음 다시 전맵으로 갈 수 있게하고 … 이전 맵의 기억으로 돌아가시겠습니까? … 확인하면 다시 바로전맵 처음부터 반복해서 할 수 있도록 스킬포인트 및 레벨업 용도로".
//  · 다음 맵의 들머리에 있는 이전 문(또는 메뉴 '이전 맵의 기억으로')에서 먼저 묻고, 확인하면 바로 전 맵을 새 방으로 열어 처음부터 다시 한다.
//  · 다시 하는 동안에만 그 맵의 '깬 기록'을 내려 둔다 → 적·보스 문·길잡이·나가는 문이 처음 왔을 때와 똑같이 움직인다. 저장에는 늘 깬 기록을 그대로 적는다(memoryReplayR3355 표시를 함께).
//  · 엔진은 레벨을 '맵을 처음 깼을 때'만 준다(R62) → 다시 깨면 여기서 레벨 +1·포인트 +1 을 준다. 첫 클리어 난이도 보너스와 첫 클리어 기록은 다시 주지 않는다. 적이 떨구는 포인트는 원래 규칙 그대로다.
//  · 도중에 떠나면(메뉴·쉼터·지도) 그 맵은 깬 상태로 돌아가고 보상은 없다. 하던 다음 맵은 두고 온 그대로다.
//  · 혼자 하는 이야기만. 무한생존·탑·사몽·되찾아온 방·영화 모드·함께하기는 원래대로.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MEMORY_REPLAY_R3355__)return;
const REV='R3355-memory-replay-1',L0='STORY',ASK='이전 맵의 기억으로 돌아가시겠습니까?',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={asked:0,started:0,cleared:0,left:0,restored:0,refused:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const keyOf=id=>layerKey(id,L0),ROUTES=()=>window.__STORYWORLD_ROUTES_R72__,tierOf=id=>G(()=>window.__STORYWORLD_CAMPAIGN_R63R1__.mode(id,L0),'normal'),title=id=>regionById[id]?.title||id;

// ── 지금 다시 하는 맵 ── progress·room 은 그때의 객체를 함께 쥔다(새 여정·불러오기로 통째로 바뀌면 옛 기록에 손대지 않는다)
let live=null;const again=new WeakSet();/* 다시 깬 방 */
const cur=()=>{if(live?.progress&&live.progress!==progress)live=null;return live;};
const undone=()=>{if(live?.progress)delete live.progress[L0][live.id];};
/* 깬 기록을 잠깐 제자리에 두고 부른다(저장·지도) */
function real(fn){const L=cur();if(!L?.progress||L.progress[L0][L.id]===true)return fn(false);L.progress[L0][L.id]=true;try{return fn(true);}finally{if(live===L&&L.progress===progress)undone();}}
/* 떠난다: 깬 맵으로 되돌리고 방도 다시 하기 전의 것으로 */
function end(){const L=cur();live=null;if(!L?.progress)return null;L.progress[L0][L.id]=true;const k=keyOf(L.id);if(L.stash)world[k]=L.stash;else delete world[k];return L;}
function resume(L){if(!L||L.progress!==progress)return;live=L;world[keyOf(L.id)]=L.room;undone();}

const solo=()=>G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),'off')==='off';
const story=()=>!!(G(()=>started&&room&&room.id===zone&&layer===L0&&room.layer===L0,false)&&!room.egoVisitId151&&!room.survivalR600&&solo()
 &&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)&&!G(()=>window.__STORYWORLD_EGO151__.inspect().isVisit===true,false)&&!G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false));
/* 이야기가 지도록 정한 싸움(R75)은 열두 초면 끝난다 → 다시 해도 레벨·포인트를 주지 않는다 */
const LOST=new Set(['last301','hando01']);
/* 바로 전 맵이 다시 할 수 있는 맵인가: 이미 깬, 적이 있는 맵 */
function target(){if(!story())return null;const id=G(()=>ROUTES().destination('previous'),null),r=id&&regionById[id];return r&&!r.safe&&r.records?.length&&progress[L0]?.[id]===true?id:null;}
const free=()=>started&&!loading&&!storyScene&&player?.hp>0&&canTravel()&&!G(()=>window.__STORYWORLD_SAVE_SLOTS_R73__.transitioning(),false);
/* 전에 남겨 둔 포인트는 새 방을 열기 전에 챙긴다 */
function sweep(r){const P=window.__STORYWORLD_PROGRESSION_R62__;let n=0;if(!r||!P?.awardPointDrop)return 0;r.passivePointClaimsR64=r.passivePointClaimsR64||[];for(const d of r.passivePointDropsR64||[])if(d&&!r.passivePointClaimsR64.includes(d.id)&&P.awardPointDrop(d.amount,d.id,player)){r.passivePointClaimsR64.push(d.id);n+=d.amount;}r.passivePointDropsR64=[];r.passivePointRevisionR64=(r.passivePointRevisionR64||0)+1;return n;}

async function begin(id){
 if(!free()||target()!==id)return false;
 const from=zone,prior=cur(),old=end(),k=keyOf(id),stash=world[k]||null,L={id,from:old?.from||from,stash,progress,room:null};
 delete world[k];live=L;undone();let ok=false;
 /* 방 밖에 따로 적히는 것(연 문·성문 수비·주인의 권한)도 처음으로 */
 for(const n of ['WORLD_R74','DEFENSE_R75','OBJECTIVES_R75'])G(()=>window['__STORYWORLD_'+n+'__'].forget(id));
 try{ok=await enterRegion(id,null,{layer:L0,fastTravelR63:true,difficultyR63:tierOf(id),memoryR3355:true});}catch(e){stats.refused++;lastError=String(e?.message||e).slice(0,200);toast('이전 맵을 열지 못했습니다. 잠시 뒤 다시 해 주세요.',3);}
 if(ok!==true||zone!==id||cur()!==L){if(cur()===L&&zone!==id){end();if(prior&&old)resume(old);}return false;}
 L.room=room;const n=sweep(stash);stats.started++;toast('이전 맵의 기억 · '+title(id)+'\n처음부터 다시 이어집니다.'+(n?' 두고 온 포인트 +'+n:''),4);saveGame(false);return true;}
async function leave(){const L=cur();if(!L||!free())return false;const to=L.from;return await enterRegion(to,null,{layer:L0,fastTravelR63:true,difficultyR63:tierOf(to)})===true;}

// ── 묻는 창 ──
const TIER={easy:'이지',normal:'노말',hard:'하드'};
function ask(id){stats.asked++;
 openPanel('<div class="eyebrow">이전 맵의 기억</div><h2>'+ASK+'</h2><p><strong>'+escapeHTML(title(id))+'</strong> · '+(TIER[tierOf(id)]||'노말')+'</p><p style="word-break:keep-all">적과 보스가 처음 모습으로 돌아옵니다.<br>'+(LOST.has(id)?'이곳은 이야기에서 꼭 지는 싸움이라 레벨과 스킬포인트는 오르지 않습니다.':'보스를 이기고 나가는 문까지 가면 <strong>레벨 +1, 스킬포인트 +1</strong>을 얻습니다.')+'</p><p class="small" style="word-break:keep-all">레벨과 스킬, 지금까지의 이야기는 그대로입니다. 지금 맵도 하던 데서 기다립니다.</p><div class="actions"><button id="memoryYesR3355" class="primary">돌아간다</button><button id="memoryNoR3355">머무른다</button></div>');
 button('memoryYesR3355',()=>{closePanel(true);return begin(id);});button('memoryNoR3355',()=>closePanel(true));G(()=>$('memoryYesR3355').focus({preventScroll:true}));return true;}

// ── 엔진에 잇기 ──
/* 사람이 문 앞에서 누른 것(interact)만 묻는다. 코드가 부르는 travel 은 원래대로 걸어간다.
   마지막 맵(cult04)은 엔딩 뒤 마을 문으로 되돌아가 깬 모습을 보던 길을 남기고, 다시 하기는 메뉴에서 연다 */
let pressing=0;const interactBase=interact;interact=function(...a){pressing++;try{return interactBase.apply(this,a);}finally{pressing--;}};
const travelBase=travel;travel=function(d,...a){
 try{if(pressing&&free()&&!modal&&transitionCD<=0){const id=target(),s=id&&id!=='cult04'&&ROUTES().status(d);if(s&&s.role==='previous'&&s.open&&s.destination===id&&distance(player,s.point)<=2.6)return ask(id);}}catch(e){fail(e);}
 return travelBase.call(this,d,...a);};
const enterBase=enterRegion;enterRegion=async function(id,from=null,o={}){
 const L=cur();if(o?.memoryR3355||!L?.progress||o?.restore&&id===L.id||id===L.id&&(o?.layer||layer)===L0){
  /* 다시 깬 맵에서 앞으로 나갈 때는 두고 온 맵이다: 난이도를 다시 묻지 않는다 */
  if(o?.r72Portal==='next'&&room&&again.has(room)&&visited.has(keyOf(id))&&!o.fastTravelR63)o={...o,fastTravelR63:true};
  return enterBase.call(this,id,from,o);}
 const old=end();let ok=false;try{ok=await enterBase.call(this,id,from,o);return ok;}finally{if(ok!==true&&zone===old.id&&room===old.room)resume(old);else stats.left++;}};
const completeBase=completeRegion;completeRegion=function(id,...a){
 const L=cur(),mine=!!L?.progress&&id===L.id&&layer===L0&&room===L.room,out=completeBase.call(this,id,...a);
 if(mine&&progress[L0][id]===true&&cur()===L){live=null;again.add(room);stats.cleared++;if(LOST.has(id)){saveGame(false);return out;}
  player.level=Math.min(HERO_LEVEL_CAP,Math.max(1,Math.floor(player.level)||1)+1);player.points=Math.max(0,Math.floor(player.points)||0)+1;
  toast('기억을 다시 이겨 냈습니다 · Lv.'+player.level+'\n레벨 +1 · 스킬포인트 +1',4);updateHUD();saveGame(false);}
 return out;};
const serializeBase=serializeSave;serializeSave=function(...a){return real(held=>{const raw=serializeBase.apply(this,a);if(held&&raw&&zone===live.id&&layer===L0)raw.memoryReplayR3355={version:1,zone:live.id,from:live.from};return raw;});};
const restoreBase=restoreSave;restoreSave=async function(raw,...a){
 const prior=cur(),m=raw?.memoryReplayR3355,id=m?.zone,on=m?.version===1&&raw.zone===id&&raw.layer===L0&&!!regionById[id]&&!regionById[id].safe&&raw.progress?.[L0]?.[id]===true;let L=null,input=raw;
 if(on){const S={...raw.progress[L0]};delete S[id];input={...raw,progress:{...raw.progress,[L0]:S}};L={id,from:regionById[m.from]&&m.from!==id?m.from:'hub',stash:null,progress:null,room:null};}
 live=L;let out;try{out=await restoreBase.call(this,input,...a);}catch(e){live=prior;throw e;}
 if(out===false){live=prior;return out;}
 if(L){L.progress=progress;L.room=room;live=L;if(zone===id&&layer===L0){undone();stats.restored++;}else{progress[L0][id]=true;live=null;}saveGame(false);}
 return out;};
/* 다른 모드로 넘어가 방이 바뀌었으면 다시 하기를 접는다 */
const tickBase=tick;tick=function(...a){const L=live;if(L?.room&&!loading&&cur()&&room!==L.room)end();return tickBase.apply(this,a);};
const worldBase=showWorld;showWorld=function(...a){return real(()=>worldBase.apply(this,a));};
const menuBase=showMenu;showMenu=function(...a){const r=menuBase.apply(this,a);try{const box=$('panel')?.querySelector('.actions');if(box&&started&&!storyScene&&story()){
  const add=(id,text,fn)=>{if($(id)?.isConnected&&$('panel').contains?.($(id)))return;const b=document.createElement('button');b.id=id;b.type='button';b.textContent=text;b.onclick=fn;box.appendChild(b);};
  const stop=()=>{toast('전투가 끝난 뒤에 갈 수 있습니다.',2);return false;};
  const t=target();if(cur())add('memoryLeaveR3355','다시 하기 그만두기',async()=>{if(!free())return stop();closePanel(true);return leave();});
  else if(t)add('memoryBackR3355','이전 맵의 기억으로',()=>free()?ask(t):stop());}}catch(e){fail(e);}return r;};
/* 문 이름표: 다시 할 수 있는 맵이면 '이전 맵의 기억' */
if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){const t=G(target,null);if(!t||t==='cult04')return base.apply(this,a);const c=ctx,own=Object.prototype.hasOwnProperty.call(c,'fillText'),ft=c.fillText;c.fillText=function(t,...r){return ft.call(this,String(t).replace(/^이전 시작점 · /,'이전 맵의 기억 · '),...r);};try{return base.apply(this,a);}finally{if(own)c.fillText=ft;else delete c.fillText;}};}

window.__STORYWORLD_MEMORY_REPLAY_R3355__=Object.freeze({revision:REV,target,door:()=>{const t=target();return t==='cult04'?null:t;},begin,leave,ask:()=>{const t=target();return !!t&&free()&&ask(t);},inspect:()=>{const L=cur();return{revision:REV,live:L?.id||null,from:L?.from||null,target:G(target,null),stats:{...stats},lastError};}});
})();
