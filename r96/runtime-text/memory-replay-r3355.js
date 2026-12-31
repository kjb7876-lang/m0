// R3355 이전 맵의 기억 — 사용자 2026-12-28 "맵클리어하고 다음맵으로 넘어간다음 다시 전맵으로 갈 수 있게하고 … 이전 맵의 기억으로 돌아가시겠습니까? … 확인하면 다시 바로전맵 처음부터 반복해서 할 수 있도록 스킬포인트 및 레벨업 용도로".
//  · 다음 맵의 들머리에 있는 이전 문(또는 메뉴 '이전 맵의 기억으로')에서 먼저 묻고, 확인하면 바로 전 맵을 새 방으로 열어 처음부터 다시 한다.
//  · 다시 하는 동안에만 그 맵의 '깬 기록'을 내려 둔다 → 적·보스 문·길잡이·나가는 문이 처음 왔을 때와 똑같이 움직인다. 저장에는 늘 깬 기록을 그대로 적는다(memoryReplayR3355 표시를 함께).
//  · R3356(사용자 같은 날 "난이도도 다시 고를 수 있게 난이도에 맞게 보상도 비례하고"): 돌아갈 때마다 난이도를 다시 고르고, 보상은 REWARD 표대로 난이도를 따른다. 도중에 난이도를 바꾸면 그동안 가장 낮았던 것으로 준다. 그만두면 그 맵의 난이도도 예전대로다.
//  · 엔진은 레벨을 '맵을 처음 깼을 때'만 준다(R62) → 다시 깨면 여기서 레벨과 포인트를 준다. 첫 클리어 난이도 보너스와 첫 클리어 기록은 다시 주지 않는다. 적이 떨구는 포인트는 원래 규칙 그대로다.
//  · 도중에 떠나면(메뉴·쉼터·지도) 그 맵은 깬 상태로 돌아가고 보상은 없다. 하던 다음 맵은 두고 온 그대로다.
//  · R3357(사용자 같은 날 제보): 다시 하던 저장을 불러올 때 엔진은 '마지막 맵을 깼는가'로 엔딩 기록을 다시 매긴다 → 깬 기록을 내려 둔 탓에 엔딩이 지워져 사몽이 잠겼다. 불러온 뒤 엔딩을 되돌리고, 불러오는 사이의 저장에도 기록을 채우고, 이미 지워진 저장은 불러올 때 되살린다.
//  · 혼자 하는 이야기만. 무한생존·탑·사몽·되찾아온 방·영화 모드·함께하기는 원래대로.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MEMORY_REPLAY_R3355__)return;
const REV='R3355-memory-replay-1',L0='STORY',ASK='이전 맵의 기억으로 돌아가시겠습니까?',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={asked:0,started:0,cleared:0,left:0,restored:0,refused:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const keyOf=id=>layerKey(id,L0),ROUTES=()=>window.__STORYWORLD_ROUTES_R72__,tierOf=id=>G(()=>window.__STORYWORLD_CAMPAIGN_R63R1__.mode(id,L0),'normal'),title=id=>regionById[id]?.title||id;
/* 다시 깼을 때의 보상 [레벨, 포인트]. 포인트는 첫 클리어 표(1·3·7·21)와 같다. 헬(R3400)은 하드의 3배 */
const REWARD=Object.freeze({easy:[1,1],normal:[2,3],hard:[3,7],hell:[9,21]}),RANK=['easy','normal','hard','hell'],tierOk=t=>RANK.includes(t),lower=(a,b)=>!tierOk(b)||RANK.indexOf(a)<=RANK.indexOf(b)?a:b,setTier=(id,t)=>{if(tierOk(t))G(()=>window.__STORYWORLD_CAMPAIGN_R63R1__.choose(id,L0,t));};
const gain=(id,t)=>LOST.has(id)?'보상 없음':'레벨 +'+REWARD[t][0]+' · 포인트 +'+REWARD[t][1];

// ── 지금 다시 하는 맵 ── progress·room 은 그때의 객체를 함께 쥔다(새 여정·불러오기로 통째로 바뀌면 옛 기록에 손대지 않는다)
let live=null;const again=new WeakSet();/* 다시 깬 방 */
const cur=()=>{if(live?.progress&&live.progress!==progress)live=null;return live;};
const undone=()=>{if(live?.progress)delete live.progress[L0][live.id];};
/* 깬 기록을 잠깐 제자리에 두고 부른다(저장·지도) */
function real(fn){const L=cur();if(!L?.progress||L.progress[L0][L.id]===true)return fn(false);L.progress[L0][L.id]=true;try{return fn(true);}finally{if(live===L&&L.progress===progress)undone();}}
/* 떠난다: 깬 맵으로 되돌리고 방도 다시 하기 전의 것으로 */
function end(){const L=cur();live=null;if(!L?.progress)return null;L.progress[L0][L.id]=true;const k=keyOf(L.id);if(L.stash)world[k]=L.stash;else delete world[k];setTier(L.id,L.mode);return L;}
function resume(L){if(!L||L.progress!==progress)return;live=L;world[keyOf(L.id)]=L.room;setTier(L.id,L.tier);undone();}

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

async function begin(id,tier=tierOf(id)){
 if(!free()||target()!==id||!tierOk(tier))return false;
 const from=zone,prior=cur(),old=end(),k=keyOf(id),stash=world[k]||null,L={id,from:old?.from||from,stash,progress,room:null,tier,mode:tierOf(id)};/* tier 고른 난이도(보상), mode 그 맵의 원래 난이도 */
 delete world[k];live=L;undone();let ok=false;
 /* 방 밖에 따로 적히는 것(연 문·성문 수비·주인의 권한)도 처음으로 */
 for(const n of ['WORLD_R74','DEFENSE_R75','OBJECTIVES_R75'])G(()=>window['__STORYWORLD_'+n+'__'].forget(id));
 try{ok=await enterRegion(id,null,{layer:L0,fastTravelR63:true,difficultyR63:tier,memoryR3355:true});}catch(e){stats.refused++;lastError=String(e?.message||e).slice(0,200);toast('이전 맵을 열지 못했습니다. 잠시 뒤 다시 해 주세요.',3);}
 if(ok!==true||zone!==id||cur()!==L){if(cur()===L&&zone!==id){end();if(prior&&old)resume(old);}return false;}
 L.room=room;const n=sweep(stash);stats.started++;toast('이전 맵의 기억 · '+title(id)+' · '+TIER[tier]+'\n처음부터 다시 이어집니다.'+(n?' 두고 온 포인트 +'+n:''),4);saveGame(false);return true;}
async function leave(){const L=cur();if(!L||!free())return false;const to=L.from;return await enterRegion(to,null,{layer:L0,fastTravelR63:true,difficultyR63:tierOf(to)})===true;}

/* R4355(사용자 2026-12-31 "헬로 하다가 어려워서 이전 맵을 깨고 다시 갔는데 헬로 고정되어 있어서 진행이 어려운"): 이야기에서 지금 깰 차례인, 아직 못 깬 맵인가 */
const unbeaten=id=>real(()=>{const r=regionById[id];return !!r?.records?.length&&!r.safe&&progress[L0][id]!==true&&firstPending(L0)?.id===id;});
/* 그만두고 못 깬 맵으로 돌아갈 때도 난이도를 고른다. 취소하면 하던 다시 하기가 이어진다 */
function back(){const L=cur();if(!L||!free())return false;return unbeaten(L.from)?window.__STORYWORLD_PROGRESSION_R71__.openDifficulty(L.from,null,{layer:L0,fastTravelR63:true}):leave();}

// ── 묻는 창 ──
const TIER={easy:'이지',normal:'노말',hard:'하드',hell:'헬'};
function ask(id){stats.asked++;
 openPanel('<div class="eyebrow">이전 맵의 기억</div><h2>'+ASK+'</h2><p><strong>'+escapeHTML(title(id))+'</strong></p><p style="word-break:keep-all">적과 보스가 처음 모습으로 돌아옵니다.<br>'+(LOST.has(id)?'이곳은 이야기에서 꼭 지는 싸움이라 레벨과 스킬포인트는 오르지 않습니다.':'다음 창에서 난이도를 고릅니다. 어려울수록 레벨과 스킬포인트가 더 많이 오릅니다.<br><strong>'+RANK.map(t=>TIER[t]+' '+REWARD[t][0]+'레벨·'+REWARD[t][1]+'포인트').join(', ')+'</strong>')+'</p><p class="small" style="word-break:keep-all">레벨과 스킬, 지금까지의 이야기는 그대로입니다. 지금 맵도 하던 데서 기다립니다.</p><div class="actions"><button id="memoryYesR3355" class="primary">돌아간다</button><button id="memoryNoR3355">머무른다</button></div>');
 button('memoryYesR3355',()=>{closePanel(true);return choose(id);});button('memoryNoR3355',()=>closePanel(true));G(()=>$('memoryYesR3355').focus({preventScroll:true}));return true;}

/* 난이도 고르기: 처음 들어갈 때와 같은 창(R71)에 다시 깼을 때의 보상을 적는다. 확인하기 전에는 아무것도 바뀌지 않는다 */
function choose(id){const P=window.__STORYWORLD_PROGRESSION_R71__;if(!free()||target()!==id)return false;
 return P.openDifficulty(id,null,{layer:L0,memoryR3356:{gain:t=>gain(id,t),start:t=>begin(id,t)}});}

// ── 엔진에 잇기 ──
/* 사람이 문 앞에서 누른 것(interact)만 묻는다. 코드가 부르는 travel 은 원래대로 걸어간다.
   마지막 맵(cult04)은 엔딩 뒤 마을 문으로 되돌아가 깬 모습을 보던 길을 남기고, 다시 하기는 메뉴에서 연다 */
let pressing=0;const interactBase=interact;interact=function(...a){pressing++;try{return interactBase.apply(this,a);}finally{pressing--;}};
const travelBase=travel;travel=function(d,...a){
 try{if(pressing&&free()&&!modal&&transitionCD<=0){const id=target(),s=id&&id!=='cult04'&&ROUTES().status(d);if(s&&s.role==='previous'&&s.open&&s.destination===id&&distance(player,s.point)<=2.6)return ask(id);}}catch(e){fail(e);}
 return travelBase.call(this,d,...a);};
const enterBase=enterRegion;enterRegion=async function(id,from=null,o={}){
 const L=cur();if(o?.memoryR3355||!L?.progress||o?.restore&&id===L.id||id===L.id&&(o?.layer||layer)===L0){
  /* 다시 깬 맵에서 앞으로 나갈 때: 이미 깬 맵이면 그냥 걸어가고, 아직 못 깬 맵이면 처음처럼 난이도를 고른다(R4355) */
  if(o?.r72Portal==='next'&&room&&again.has(room)&&visited.has(keyOf(id))&&!o.fastTravelR63&&!unbeaten(id))o={...o,fastTravelR63:true};
  return enterBase.call(this,id,from,o);}
 const old=end();let ok=false;try{ok=await enterBase.call(this,id,from,o);return ok;}finally{if(ok!==true&&zone===old.id&&room===old.room)resume(old);else stats.left++;}};
const completeBase=completeRegion;completeRegion=function(id,...a){
 const L=cur(),mine=!!L?.progress&&id===L.id&&layer===L0&&room===L.room,out=completeBase.call(this,id,...a);
 if(mine&&progress[L0][id]===true&&cur()===L){const t=lower(L.tier,room.difficultyR63),[levels,points]=REWARD[t];live=null;again.add(room);stats.cleared++;if(LOST.has(id)){saveGame(false);return out;}
  player.level=Math.min(HERO_LEVEL_CAP,Math.max(1,Math.floor(player.level)||1)+levels);player.points=Math.max(0,Math.floor(player.points)||0)+points;
  toast('기억을 다시 이겨 냈습니다 · Lv.'+player.level+'\n'+TIER[t]+' · 레벨 +'+levels+' · 스킬포인트 +'+points,4);updateHUD();saveGame(false);}
 return out;};
/* 불러오는 사이(엔진이 방을 다 열기 전)에도 저장이 일어난다. 그때 게임이 꺼져도 잃지 않게 불러온 기록을 채워 적는다 */
let loadingFrom=null;const fill=raw=>{const o=loadingFrom;if(!o||!raw?.progress||raw.zone!==o.id||raw.layer!==L0)return raw;raw.progress={...raw.progress,[L0]:{...raw.progress[L0],[o.id]:true}};if(o.ended)raw.ending={...raw.ending,[L0]:true};raw.memoryReplayR3355=o.mark;return raw;};
/* 지워진 기록 되살리기. 첫 클리어 표(R62)는 그 맵을 정말 깼을 때만 적히고, 마지막 맵을 깨면 엔딩이 같은 순간에 적힌다 */
const LAST='cult04',ended=raw=>raw?.progress?.[L0]?.[LAST]===true;
function mend(raw){const id=raw?.zone,P=raw?.progress?.[L0],C=raw?.progressionR62?.progression?.clears||raw?.progressionR62?.clears;
 /* 불러오다 꺼진 저장: 그 맵 안에 서 있는데 첫 클리어 표에는 있고 깬 기록만 없다 */
 if(raw?.layer!==L0||!P||P[id]===true||C?.[L0+':'+id]!==true||raw.cheat777?.active===true||!regionById[id]?.records?.length||regionById[id].safe)return raw;
 return {...raw,progress:{...raw.progress,[L0]:{...P,[id]:true}}};}
const serializeBase=serializeSave;serializeSave=function(...a){if(loadingFrom)return fill(serializeBase.apply(this,a));return real(held=>{const raw=serializeBase.apply(this,a);if(held&&raw&&zone===live.id&&layer===L0)raw.memoryReplayR3355={version:1,zone:live.id,from:live.from,tier:live.tier,mode:live.mode};return raw;});};
const restoreBase=restoreSave;restoreSave=async function(raw,...a){
 raw=G(()=>mend(raw),raw);const end0=ended(raw);
 const prior=cur(),m=raw?.memoryReplayR3355,id=m?.zone,on=m?.version===1&&raw.zone===id&&raw.layer===L0&&!!regionById[id]&&!regionById[id].safe&&raw.progress?.[L0]?.[id]===true;let L=null,input=raw;
 if(on){const S={...raw.progress[L0]};delete S[id];input={...raw,progress:{...raw.progress,[L0]:S}};L={id,from:regionById[m.from]&&m.from!==id?m.from:'hub',stash:null,progress:null,room:null,tier:null,mode:null};}
 live=L;let out;const from=loadingFrom;loadingFrom=L?{id,mark:m,ended:end0}:null;try{out=await restoreBase.call(this,input,...a);}catch(e){live=prior;throw e;}finally{loadingFrom=from;}
 if(out===false){live=prior;return out;}
 const back=end0&&ending[L0]!==true;if(back)ending[L0]=true;
 if(L){L.progress=progress;L.room=room;L.tier=tierOk(m.tier)?m.tier:tierOf(id);L.mode=tierOk(m.mode)?m.mode:L.tier;live=L;if(zone===id&&layer===L0){undone();stats.restored++;}else{progress[L0][id]=true;live=null;}saveGame(false);}else if(back)saveGame(false);
 return out;};
/* 다른 모드로 넘어가 방이 바뀌었으면 다시 하기를 접는다 */
/* 다시 하는 동안 지역 이름 곁에 표시하고, 도중에 낮춘 난이도를 적어 둔다 */
let mark='';const sign=()=>{const t=live?.room&&live.room===room?live.tier:'';if(t===mark)return;mark=t;const d=document.documentElement;if(t)d.setAttribute('data-memory-r3356',t);else d.removeAttribute('data-memory-r3356');};
G(()=>{const s=document.createElement('style');s.id='memoryStyleR3356';s.textContent=RANK.map(t=>'html[data-memory-r3356="'+t+'"] #regionName::after{content:"다시 하는 중 · '+TIER[t]+'"}').join('')+'html[data-memory-r3356] #regionName::after{margin-left:12px;font:700 13px/1 "Nanum Myeongjo","Batang",serif;color:#e7c98a;-webkit-text-fill-color:#e7c98a;letter-spacing:0;vertical-align:middle}';document.head.appendChild(s);});
const tickBase=tick;tick=function(...a){const L=live;if(L?.room&&!loading&&cur()){if(room!==L.room)end();else L.tier=lower(L.tier,room.difficultyR63);}G(sign);return tickBase.apply(this,a);};
const worldBase=showWorld;showWorld=function(...a){return real(()=>worldBase.apply(this,a));};
const menuBase=showMenu;showMenu=function(...a){const r=menuBase.apply(this,a);try{const box=$('panel')?.querySelector('.actions');if(box&&started&&!storyScene&&story()){
  const add=(id,text,fn)=>{if($(id)?.isConnected&&$('panel').contains?.($(id)))return;const b=document.createElement('button');b.id=id;b.type='button';b.textContent=text;b.onclick=fn;box.appendChild(b);};
  const stop=()=>{toast('전투가 끝난 뒤에 갈 수 있습니다.',2);return false;};
  const t=target();if(cur())add('memoryLeaveR3355',LOST.has(cur().id)?'다시 하기 그만두기':'그만두기(보상 없음)',async()=>{if(!free())return stop();closePanel(true);return back();});
  else if(t)add('memoryBackR3355','이전 맵의 기억으로',()=>free()?ask(t):stop());}}catch(e){fail(e);}return r;};
/* 문 이름표: 다시 할 수 있는 맵이면 '이전 맵의 기억' */
if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){const t=G(target,null);if(!t||t==='cult04')return base.apply(this,a);const c=ctx,own=Object.prototype.hasOwnProperty.call(c,'fillText'),ft=c.fillText;/* 문 앞에 서면 영웅의 체력 줄과 겹쳐 이 문의 두 줄만 조금 내린다 */let mx=null;c.fillText=function(t,x,y,...r){const s=String(t),n=s.replace(/^이전 시작점 · /,'이전 맵의 기억 · ');if(n!==s)mx=x;else if(x===mx&&/ · 이동$/.test(s)&&G(()=>matchMedia('(pointer:coarse)').matches,false))return;/* 휴대폰은 화면 단추가 같은 말을 한다(EGO 표시와도 겹쳤다) */return ft.call(this,n,x,x===mx?y+16:y,...r);};try{return base.apply(this,a);}finally{if(own)c.fillText=ft;else delete c.fillText;}};}

window.__STORYWORLD_MEMORY_REPLAY_R3355__=Object.freeze({revision:REV,target,door:()=>{const t=target();return t==='cult04'?null:t;},begin,leave,ask:()=>{const t=target();return !!t&&free()&&ask(t);},inspect:()=>{const L=cur();return{revision:REV,live:L?.id||null,from:L?.from||null,tier:L?.tier||null,target:G(target,null),stats:{...stats},lastError};}});
})();
