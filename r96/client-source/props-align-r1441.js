// R1441 조형물 각도·접지·벽 겹침·통로 정리(사용자 2026-12-07 "이런식으로 이상한각도와 위치에 있는 조형물들도 모든맵 전수조사해서 적절히 배치 혹은 아예삭제").
//  스크린샷 원인: 사몽 학교(S-02 등) R123 분위기 소품 '게시판'이 정면 그림 그대로(벽면 기울기 없이) 벽에서 .12칸 떨어진 바닥 위에 56px 띄워 그려졌다.
//  R123 은 벽가 칸이 모자라면 벽 소품(게시판·사물함)을 방 한가운데 칸에 그대로 놓기도 했다.
//  전 모드(스토리·사몽·무한생존) 전수 측정(qa/r1441/census.mjs) 뒤 정한 규칙 — 판정 없는 장식(그리기 전용)만 다룬다:
//   ① 벽걸이 납작 그림(게시판·액자·표지판·창·포스터·현수막): .75칸 안 뒷벽(-x·-y, 화면 위쪽 벽) 면에 붙이고 그 벽 기울기(±0.5)로 펴서, R83 문과 같은 세로 벽 평면에 실어
//      그린다(벽 메시와 깊이가 맞음). 가까이 붙일 벽이 없으면(방 한가운데 뜬 창·표지판) 그리지 않는다 — 충돌 경계와 보이는 벽이 어긋나는 맵이 있어 멀리 옮기지 않는다.
//      벽에 걸린 그림이라 바닥 그림자는 깔지 않는다.
//   ② 벽에 세우는 가구(사물함·캐비닛·선반·책장·옷장): 뒷벽에서 1.2칸 넘게 떨어졌거나 벽 속이면 그리지 않는다. 띄움(lift) 0.
//   ③ 그 밖의 장식: 벽·바깥 속(바닥 아님)에 박혔거나 밑동이 벽 면에 .15칸 안으로 묻혔으면 그리지 않는다
//      (나무·바위·풀 같은 자연물은 숲 가장자리 풍경이라 그대로). 떠 있게 그린 장식은 원래 떠 있는 것(돌·조각·불꽃·유령·시계)만 남기고 땅에 내린다.
//   ④ 통로: 문·입구·출구·제단·목표 1칸 안, 한 칸 폭 복도 한가운데의 장식은 그리지 않는다.
//  손대지 않는 것: 판정 있는(solid) 소품·문·벽·NPC·단서·진술·상자·목표·사몽 기능·상호작용 소품. 맘몬 맵(ep1b06·ep1b06b)은 사용자 승인 범위라 측정만 하고 바꾸지 않는다.
//  숨김은 r303Hide='r1441-…'(R303·R412·R449·R1366 과 같은 길 — 그림자·빛·깊이도 따라 쉰다). 충돌·길찾기·저장·서사 불변, 시드 없는 결정적 규칙.
//  끄기: localStorage['storyworld.r1441.props']='{"on":false}'
(()=>{'use strict';
if(window.__STORYWORLD_PROPS_ALIGN_R1441__)return;
const REV='R1441-props-align-1',KEY='storyworld.r1441.props';
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;}catch(_){}
const stats={rooms:0,seen:0,hidden:0,moved:0,walled:0,grounded:0,sheared:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const fin=v=>typeof v==='number'&&Number.isFinite(v);
const SKIP_ROOM=/^ep1b06/;// 맘몬 금고(ep1b06)·눈보라 속의 소년(ep1b06b) — 사용자 승인 전 손대지 않음

// ---- 분류 ------------------------------------------------------------------------------------
const LOCK_KEYS=['sinArtZone','sinArtKey','sinFurniture','r730House','r414Building','solid','interactive','r74Door','r81WardDoor','terrainWall','r75NPC','r75NarrativeNPC','r75FortPerson','r840NPC','r840Amb','r115Clue','r105Record','samongR103','objective','hospitalDoorFrameB3','r406Boss','passivePointDropR64'];
const LOCK_ID=/chest|door|npc|:clue|wall|objective|stmt|portal|:back:|altar|exit|dais|lantern|save|purge|quest|r840|r1430|r600|core|orb|gem/i;
const LOCK_ART=/(^|\/)props\.png|materials\.png|(^|\/)walk-|idle\d|chest|atlas|\/npc\//i;
const WALL_FLAT=/noticeboard|bulletin|(^|[-_/])board|notice|(^|[-_/])frame|portrait|painting|poster|window|(^|[-_/])sign([-_.]|$)|banner|plaque|calendar|tapestry|blackboard|chalkboard/i;
const WALL_FURN=/locker|cabinet|shelf|shelves|bookcase|wardrobe|cupboard/i;
const FLOAT_OK=/stone|fragment|shard|glow|flame|cloud|ghost|echo|r106fx|orb|clock|lift|lamp|light|halo|spirit|soul|wisp|eye/i;
const NATURE=/tree|pine|stump|fern|moss|boulder|rock|bush|grass|weed|reed|root|vine|bramble|thorn|mushroom|coral|kelp|log|cliff/i;
const R123_WALL=new Set(['noticeboard','locker','frame','window','sign','mask','banner','poster','clockface','endless']);
const artOf=p=>String(p?.r303Skin?.path||p?.r81NativeSkin?.path||p?.path||'');
const nameOf=p=>artOf(p).split('/').pop()+' '+String(p?.r123Deco?.kind||'');
function locked(p){if(!p||typeof p!=='object'||!fin(p.x)||!fin(p.y))return true;for(const k of LOCK_KEYS)if(p[k])return true;if(/^(lift|stairs)$/.test(String(p.r123Deco?.kind||'')))return true;// R123 탑 승강기 문·계단 = 출구 표시
 if(p.name||p.label)return true;if(LOCK_ID.test(String(p.id||'')))return true;if(LOCK_ART.test(artOf(p)))return true;return false;}
function cat(p){const s=nameOf(p),k=p?.r123Deco?.kind;if(WALL_FURN.test(s))return 'furn';if(WALL_FLAT.test(s)||(k&&R123_WALL.has(k)&&k!=='locker'))return 'flat';return 'free';}

// ---- 기하 ------------------------------------------------------------------------------------
const Ph=()=>window.StoryPhase1;
function bl(L,x,y,s){const a=Ph();if(typeof a?.explorationBlocked!=='function')return null;try{return !!a.explorationBlocked(L,x,y,s);}catch(_){return null;}}
function wallGap(L,x,y,dx,dy,lim=2.6){for(let s=.05;s<=lim;s+=.05)if(bl(L,x+dx*s,y+dy*s,.02))return s;return Infinity;}
function transits(r){const L=r.exploration||{},o=[];const add=q=>{if(q&&fin(q.x)&&fin(q.y))o.push(q);};
 add(L.entry);add(L.entrance);add(r.altar);add(r.objective);add(L.samongR103?.exit);add(L.samongR103?.dais);for(const d of L.worldR74?.doors||[])add(d);
 for(const p of r.props||[])if(p&&(p.r74Door||p.r81WardDoor||p.interactive||/chest|portal|exit/i.test(String(p.id||''))))add(p);return o;}
const outdoorRoom=r=>{const L=r?.exploration||{};const m=L.worldR74?.mode;if(m==='indoor')return false;if(m==='outdoor')return true;return !/hotel|hospital|clinic|ward|school|class|house|kitchen|room|hall|chapel|vault|lab/i.test(String(L.worldR74?.style||L.backgroundTheme||''));};
function widthTiles(p){try{const row=typeof readyImage==='function'?readyImage(artOf(p)):null;const b=row?.crop||(row?.image?{w:row.image.naturalWidth,h:row.image.naturalHeight}:null);if(b&&b.h>0)return (+p.height||60)*b.w/b.h/(typeof TILE==='number'?TILE:64);}catch(_){}return .8;}
// 뒷벽 붙임 자리: 소품 둘레 R칸 안 바닥 칸 중 바로 뒤(-x 또는 -y)가 벽인 칸. 벽 면을 따라 ±.4 도 벽이어야(그림이 모서리에서 허공으로 삐져나가지 않게).
function wallSpot(r,L,p,R,off,taken,T){const half=Math.max(.4,Math.min(1.6,widthTiles(p)/2+.15)),cx=Math.floor(p.x),cy=Math.floor(p.y);let best=null,bd=1e9;
 for(let b=cy-2;b<=cy+2;b++)for(let a=cx-2;a<=cx+2;a++){if(bl(L,a+.5,b+.5,.2)!==false)continue;
  for(const side of ['my','mx']){const wx=side==='mx'?a-.15:a+.5,wy=side==='mx'?b+.5:b-.15;if(!bl(L,wx,wy,.02))continue;
   // 실제 벽 면(막힘 경계)을 바닥 칸 가운데서 벽 쪽으로 더듬어 찾는다 — 바닥 칸 경계와 벽(지붕 덮개) 면이 어긋나는 맵이 있다(사몽 학교: 칸 경계 16.0, 면 16.25).
   let e=null;for(let u=.5;u>=-.4;u-=.02){if(bl(L,side==='mx'?a+u:a+.5,side==='mx'?b+.5:b+u,.01)){e=u;break;}}if(e==null)continue;
   const x=side==='mx'?a+e+off:a+.5,y=side==='mx'?b+.5:b+e+off,d=Math.hypot(x-p.x,y-p.y),perp=side==='mx'?Math.abs(x-p.x):Math.abs(y-p.y),along=side==='mx'?Math.abs(y-p.y):Math.abs(x-p.x);
   if(perp>R||along>1.6)continue;// 벽에서 멀리 떼어 옮기지 않고, 같은 벽을 따라 1.6칸 안에서만 민다
   let ok=true;for(let t=-half;t<=half+1e-6;t+=Math.max(.1,half/4)){const ax=side==='mx'?a+e:a+.5+t,ay=side==='mx'?b+.5+t:b+e;// 그림 폭만큼 벽이 이어지고 그 앞이 바닥이어야
    if(!bl(L,side==='mx'?ax-.15:ax,side==='mx'?ay:ay-.15,.02)||bl(L,side==='mx'?ax+.45:ax,side==='mx'?ay:ay+.45,.15)!==false){ok=false;break;}}
   if(!ok)continue;
   if(T.some(t=>Math.hypot(t.x-x,t.y-y)<1.4))continue;if(taken.some(q=>q!==p&&Math.hypot(q.x-x,q.y-y)<.8))continue;
   if(d<bd){bd=d;best={x,y,side};}}}
 return best;}

// ---- 결정(소품당 한 번, 방이 바뀌면 다시) ----------------------------------------------------------------
let curRoom=null,taken=[],T=[];
function hide(p,why){if(!p.r303Hide){p.r303Hide='r1441-'+why;stats.hidden++;}p.r1441.act='hide:'+why;}
function move(p,x,y){p.r1441.from={x:p.x,y:p.y};p.x=x;p.y=y;stats.moved++;}
function decide(p,r=typeof room!=='undefined'?room:null){if(!on||!r||!p||p.r1441?.room===r.id&&p.r1441?.rev===REV)return;
 if(curRoom!==r){curRoom=r;stats.rooms++;T=transits(r);taken=(r.props||[]).filter(q=>q&&!q.r303Hide&&q.visible!==false&&fin(q.x)&&fin(q.y));}
 p.r1441={rev:REV,room:r.id,act:'keep'};stats.seen++;
 if(SKIP_ROOM.test(String(r.id))||locked(p)||p.r303Hide||p.visible===false)return;
 const L=r.exploration;if(!L)return;const c=cat(p);p.r1441.cat=c;const out=outdoorRoom(r),nat=NATURE.test(nameOf(p));
 const lift=+p.visualLiftPx||0;
 if(c==='flat'){const s=wallSpot(r,L,p,.75,.08,taken,T);if(!s)return hide(p,'flat');if(Math.hypot(s.x-p.x,s.y-p.y)>.01)move(p,s.x,s.y);
  p.r1441Wall={side:s.side,k:s.side==='my'?.5:-.5};stats.walled++;
  if(p.r123Deco){p.r123Deco.face=s.side==='my'?'x':'y';p.r123Deco.x=p.x;p.r123Deco.y=p.y;if(/noticeboard-side/.test(String(p.path||'')))p.path=p.path.replace('r276/props/noticeboard-side','r126/props/noticeboard');
   if(p.path)p.r1441Wall.shear=true;}else p.r1441Wall.shear=true;
  // 벽에 건 높이: 그림 가운데가 바닥에서 약 46px(사람 눈높이 아래) 위 — 엔진 띄움(visualLiftPx)은 그림 높이 .7배로 잘리므로 펴기 변환에서 올린다.
  p.r1441Wall.up=Math.max(lift,46-(+p.height||60)/2,0);if(p.r1441Wall.shear&&lift>0){p.r1441.lift0=lift;p.visualLiftPx=0;}
  p.r1441.act='wall:'+s.side;return;}
 if(c==='furn'){if(lift>0){p.visualLiftPx=0;stats.grounded++;}const g=Math.min(wallGap(L,p.x,p.y,-1,0),wallGap(L,p.x,p.y,0,-1));
  const buried=bl(L,p.x,p.y,.02)!==false;if(!buried&&g<=.75)return;
  // R123 벽가 가구(벽에서 .12칸 = 막힌 칸 안에 세워짐): .75칸 안 뒷벽 면이 있으면 등을 붙여 세우고(R123 사물함은 벽 방향 그림으로), 없으면 숨김
  const s=p.r123Deco&&wallSpot(r,L,p,.75,.3,taken,T);if(s){if(Math.hypot(s.x-p.x,s.y-p.y)>.01)move(p,s.x,s.y);
   if(p.r123Deco){p.r123Deco.face=s.side==='my'?'x':'y';p.r123Deco.x=p.x;p.r123Deco.y=p.y;if(p.r123Deco.kind==='locker'&&p.path)p.path=s.side==='my'?'assets/r126/props/locker.webp':'assets/r279/props/locker-left.webp';}
   p.r1441.act='furn:'+s.side;return;}
  if(g>1.2||buried)return hide(p,'furn');return;}
 // 그 밖의 장식 — 실내만(바깥 지역의 집·나무·바위는 걸을 수 없는 가장자리에 일부러 세운 풍경이다: 불면귀 마을 집 34채 등). 큰 구조물(폭 2칸 이상)도 그대로.
 const wt=widthTiles(p);if(out||wt>=2||/(^|\/)(house|hut|building|tower|ruin|gate|arch)|house|hut/i.test(artOf(p)))return;
 if(lift>0&&!FLOAT_OK.test(nameOf(p))){p.visualLiftPx=0;stats.grounded++;p.r1441.act='ground';}
 const inWall=bl(L,p.x,p.y,.02),embed=!inWall&&bl(L,p.x,p.y,.15);
 if(inWall||embed){if(nat)return;return hide(p,inWall?'inwall':'embed');}
 if(T.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<1.0))return hide(p,'pass');
 if(wt>=.6&&((bl(L,p.x-1,p.y,.1)&&bl(L,p.x+1,p.y,.1))||(bl(L,p.x,p.y-1,.1)&&bl(L,p.x,p.y+1,.1))))return hide(p,'corridor');}

// ---- 그리기 -----------------------------------------------------------------------------------
let quiet=0;
function install(){
 if(typeof drawProp==='function'&&!drawProp.__r1441){const base=drawProp;const w=function(p,...a){if(!on||!p)return base.call(this,p,...a);
   try{decide(p);}catch(e){fail(e);}
   if(String(p.r303Hide||'').startsWith('r1441'))return;
   const W=p.r1441Wall;if(W&&W.shear&&typeof project==='function'&&typeof ctx!=='undefined'){const q=project(p.x,p.y),self=this;let out;quiet++;stats.sheared++;
    // 벽 면(세로 평면)에 실어 그린다: R83 문과 같은 '세로 월드 평면' 투영(r83DoorPlane)이라 벽 메시와 깊이가 맞는다. 화면 모양은 벽 기울기(±0.5)로 편 그림.
    const plane=W.side==='mx'?{ax:p.x-.005,ay:p.y-1,bx:p.x-.005,by:p.y+1}:{ax:p.x-1,ay:p.y-.005,bx:p.x+1,by:p.y-.005};
    const paint=()=>{ctx.save();try{const z=typeof zoom==='number'?zoom:1;ctx.translate(q.x,q.y-(W.up||0)*z);ctx.transform(1,W.k,0,1,0,0);ctx.translate(-q.x,-q.y);out=base.call(self,p,...a);}finally{ctx.restore();}};
    try{if(typeof ctx.scope==='function')ctx.scope({id:'prop:'+p.id,kind:'prop',x:p.x,y:p.y,bodyPath:artOf(p),alive:true,r1441Wall:true,r83DoorPlane:plane},paint);else paint();}finally{quiet--;}return out;}
   if(W){quiet++;try{return base.call(this,p,...a);}finally{quiet--;}}
   return base.call(this,p,...a);};
  for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.__r1441=true;drawProp=w;}
 if(typeof shadow==='function'&&!shadow.__r1441){const base=shadow;const w=function(){if(quiet>0)return;return base.apply(this,arguments);};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.__r1441=true;shadow=w;}
}
function plan(r){curRoom=null;for(const p of r?.props||[])try{decide(p,r);}catch(e){fail(e);}return r;}
function inspect(){const r=typeof room!=='undefined'?room:null;const acts={};for(const p of r?.props||[])if(p?.r1441&&p.r1441.act!=='keep'){acts[p.r1441.act]=(acts[p.r1441.act]||0)+1;}
 return{revision:REV,on,stats:{...stats},lastError,room:r?.id||null,acts};}
window.__STORYWORLD_PROPS_ALIGN_R1441__=Object.freeze({revision:REV,inspect,plan,set(v){on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},
 pure:Object.freeze({locked,cat,NATURE,FLOAT_OK,WALL_FLAT,WALL_FURN,SKIP_ROOM})});
// 감싸기는 모든 오버레이가 실린 뒤(DOMContentLoaded, R1366 보다 뒤) 맨 바깥에 건다.
if(typeof document!=='undefined'&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
