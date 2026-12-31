/* R1674 길 위의 장치 — 42개 지역의 길에 이야기 속 물건 하나. 길찾기 화살표가 가리키고, 세 번 치면 적의 압박이 잠깐 풀린다.
 * 사용자 2026-12-23 "지역·맵마다 고유한 공간 문법(… 환경 기믹 …)이 전투 선택지를 실제로 바꾸도록",
 *                  "기믹등은길찾기 화살표로방향성은알수있고 단순하게".
 *  · 무엇: 자료(region-score-r1670-data.js)의 node{art 그림, act 할 일, effect 일어나는 일}. 그림은 그 지역에 있던 조형물이고 새 문장·새 키·바닥 표시는 없다.
 *  · 일어나는 일의 갈래는 셋뿐(적의 접근 방식 R1672 의 cast 가 한다). 갈래 안에서 적이 어떤 모습이 되는지(밀려남·눈멂·길 비킴 …)와 튀는 조각·소리는 지역마다 다르다(device-way-r1681):
 *      hold 멎음 — 곁의 적이 3.5초 멈춘다. 곁에 없으면 다음에 깨어나는 분대가 멎는다.
 *      lure 꾐  — 가까운 분대가 8초 동안 영웅 대신 장치로 몰린다.
 *      calm 풀림 — 집결 전까지 남은 분대가 등을 돌리고 먼저 덤비지 않는다.
 *    체력·피해·속도·쿨다운은 바꾸지 않는다. 보스·중간보스에게는 듣지 않는다.
 *  · 자리: 입구 → 집결실 길의 곁(1.6칸 안). 입구 12칸·집결실 8칸·잠든 분대 7칸·다른 조형물 1.9칸 밖. 길을 막지 않는다(solid 아님).
 *    맵 스레드의 window.__STORYWORLD_STORY_SET_R1740__.device(지역) → {before, after, x, y, h} 가 있으면 그 그림과 자리를 먼저 쓴다.
 *  · 화살표: 장치 창구 R1670(나침반 + 길잡이). 곁에 적이 있으면 싸움이 먼저, 지나쳐 가거나 다른 길로 가면 되돌리지 않는다. 집결이 시작되면 끝난다.
 *  · 건너뛰어도 된다. 진행(문·보스·저장)을 막지 않고, 다시 들어오면 다시 선다(저장하지 않는다).
 *  · 꿈(R1677): 사몽·역행의 전투 구역 24곳에도 그 장면의 물건 하나(dream-score-r1677-data.js 의 nodes). 자리는 입구 → 나갈 문 길의 앞쪽 14칸 언저리이고, 문이 열리면 끝난다. 멎음·꾐은 꿈의 무리(dream-press-r1677)가 듣는다. 보스가 서는 구역에는 놓지 않는다.
 *  · 혼자 할 때만. 무한생존·탑·협동·EGO 재방문·곁일(R840)이 있는 지역에는 놓지 않는다.
 *  끄기: 설정 '길 위의 장치', localStorage['storyworld.r1674.node']='{"on":false}'. 점검: window.__STORYWORLD_MAP_NODE_R1674__.inspect() */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MAP_NODE_R1674__)return;
const REV='R1674-node-1',KEY='storyworld.r1674.node',OWNER='r1674:node',S=window.__STORYWORLD_REGION_SCORE_R1670__,HITS=3,GAP=.2,MELEE=2.3,RANGED=4.6;
/* 화면에서의 키(px, 배율 1). 적히지 않은 것은 100 */
const ROOMY={dist00:2.3,dist03:2.3,ep1b09:2.8,kair07:2.6},LAMP=100;/* 옆으로 넓은 그림은 이웃 조형물과 더 띄운다 */
const HEIGHT=Object.freeze({dist00:62,dist01:118,dist02:84,dist03:54,dist04:74,dist05:138,dist06:92,ep1a09b:88,ep1a11:84,ep1b01:62,ep1b02:92,ep1b03:126,ep1b04:86,ep1b05:130,ep1b06:128,ep1b06b:150,ep1b07:92,ep1b08:84,ep1b09:52,u201:140,u202:96,u204:104,u205:98,u203:118,kair01:112,kair04:138,kair05:108,kair06:106,kair07:108,kair08:106,kair09:122,kair10:116,murder01:140,murder04:86,murder03:92,cult02:86,cult03:118});
/* 쓴 뒤 그림: 할 일의 결과가 보인다(닫힌 관, 끊긴 전선, 갈라진 인장, 꺼진 불, 켜진 화면 — scripts/r1674-after-art.py). '/'가 있으면 원래 조형물이 쓴 뒤 모습이다 */
const AFTER=Object.freeze({dist00:'root-cut',dist01:'bones-fallen',dist02:'hands-sunk',dist03:'chain-gone',dist04:'coffin-shut',dist05:'pillar-out',dist06:'circle-broken',ep1a09b:'reliquary-open',ep1a11:'mask-split',ep1b01:'seal-broken',ep1b02:'trash-fallen',ep1b03:'mirror-empty',ep1b04:'counter-dent',ep1b05:'rack-cut',ep1b06:'r1683/scale-spilled',ep1b06b:'tree-bare',ep1b07:'brazier-out',ep1b08:'tomb-broken',ep1b09:'cable-cut',u201:'spire-cut',u202:'console-out',u204:'hoses-cut',u205:'world-r80/r80-075',u206:'cradle-broken',u203:'anchor-out',kair01:'world-r80/r80-035',kair04:'obelisk-out',kair05:'tree-freed',kair06:'rings-out',kair07:'furnace-out',kair08:'gate-out',kair09:'seal-cut',kair10:'command-out',murder01:'signal-red',murder02:'monitor-on',murder04:'bell-on',murder03:'vent-torn',cult01:'bed-out',cult02:'node-broken',cult05:'slab-broken',cult06:'circuit-cut',cult03:'command-broken'});
const pathOf=v=>'assets/'+(v.includes('/')?v:'r1674/'+v)+'.webp',RING=8;/* 꾐: 적이 몰려드는 8초 동안 소리 내는 물건이 떨린다 */
const SAY=Object.freeze({hold:'가까운 적들이 잠깐 멎었습니다. 지금 치세요.',wait:'다음에 만날 적들이 잠깐 멎습니다.',lure:'적들이 이쪽 소리에 몰려옵니다. 비켜서서 치세요.',calm:'이 길의 적들이 등을 돌렸습니다.'});
let prefs={on:true};try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof v?.on==='boolean')prefs.on=v.on;}catch(_){}
const DRAW=Object.freeze({hold:12,lure:10.5});
const stats={placed:0,hits:0,solved:0,skipped:0,gaveUp:0,draws:0,errors:0};let lastError=null,cur=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const fin=Number.isFinite,hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const T=()=>typeof time==='number'&&fin(time)?time:0,here=()=>typeof room!=='undefined'&&room?room:null,hero=()=>typeof player!=='undefined'&&player&&fin(player.x+player.y)?player:null;
const dream=r=>{const P=window.__STORYWORLD_DREAM_PRESS_R1677__;return r&&r.samongR103&&P?P:null;},press=()=>dream(here())||window.__STORYWORLD_PRESS_R1672__,ways=()=>window.__STORYWORLD_DEVICE_WAY_R1681__||null/* 갈래 안에서 일어나는 모습·조각·재질별 소리(R1681). 없으면 예전 그대로 */,nav=()=>window.__STORYWORLD_GIMMICK_NAV_R1670__;
const nodeOf=r=>{const p=press();return prefs.on&&S&&r&&typeof p?.owns==='function'&&typeof p.cast==='function'&&p.owns(r)?(dream(r)?G(()=>window.__STORYWORLD_DREAM_SCORE_R1677__.nodeOf(r.samongR103.zone),null):S.zones[r.id]?.node)||null:null;};
const idOf=r=>r.samongR103?.zone||r.id;/* 꿈의 방은 본편 지역의 이름(r.id)을 빌려 쓴다. 키·간격 표를 그 이름으로 읽으면 안 된다 */
const phaseOf=r=>r.samongR103?(r.samongR103.portal?'exit':'route'):G(()=>{const W=window.__STORYWORLD_WORLD_COMBAT_R78__;return W?.controlled?.(r)?W.state(r)?.phase||null:null;},null);
const states=new WeakMap();

// ── 자리(순수) ── 길을 반 칸씩 나눠 두고(s = 입구에서 온 거리), 앞쪽 절반 언저리에서 조건을 채우는 첫째 자리를 고른다
function trail(points){const out=[];let s=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=hyp(a,b);if(!(d>1e-6))continue;const tx=(b.x-a.x)/d,ty=(b.y-a.y)/d,n=Math.max(1,Math.round(d/.5));for(let k=0;k<n;k++)out.push({x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n,s:s+d*k/n,tx,ty});s+=d;}
 const z=points[points.length-1],l=out[out.length-1];if(l&&z)out.push({x:z.x,y:z.y,s,tx:l.tx,ty:l.ty});return out;}
/* free(x,y): 설 수 있는가 · open(a,b): 길에서 보이는가 · foes 잠든 적 · keep [{x,y,min}] 비켜 설 것 · draw 앞쪽 분대가 이 칸 안이면 좋다(멎음·꾐은 곧 만날 적이 있어야 쓸모가 있다. 지나온 분대는 이미 쓰러졌을 테니 세지 않는다) */
/* 화면에서 큰 조형물·등불(tall [{x,y,h,up}])의 바로 앞이면 이름표와 그림이 한 덩어리로 겹치고, 바로 뒤면 가려진다. 2 = 가려짐, 1 = 겹침. half 는 장치 그림의 반폭, reach 는 뒤쪽을 살피는 거리(장치 키 + 이름표: 키 큰 장치는 그만큼 멀리 선 낮은 물건까지 덮는다) */
const COLUMN=30;
/* 그림 테두리를 아는 물건(box [왼쪽, 오른쪽 폭])은 실제로 겹치는 넓이로 센다. 앞에 서면 장치가 가려진 몫, 뒤에 서면 그 물건이 덮인 몫. 넷에 하나까지는 겹친 만큼, 그 위로는 3(가려진 것보다 나쁨) */
const lap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
function cover(q,dx,dy,half,reach){const w=half/2,front=dy>0,top=front?20-reach:-reach,foot=dy-(q.up||0),a=lap(-w,w,dx-q.box[0],dx+q.box[1])*lap(top,0,foot-q.h,foot);const share=a/(front?-2*w*top:(q.box[0]+q.box[1])*q.h);return share>.25?3:share*(front?8:4);}
function veil(x,y,tall,half=44,reach=104){let v=0;for(const q of tall){if(q.box){v+=cover(q,((q.x-x)-(q.y-y))*32,((q.x-x)+(q.y-y))*16,half,reach);continue;}const w=half+Math.max(24,Math.min(q.h*.56,q.h*.45+8)),dx=Math.abs((q.x-x)-(q.y-y))*32,dy=((q.x-x)+(q.y-y))*16;if(q.h<60&&dy>0)continue;/* 앞에 선 낮은 물건은 장치를 가리지 않는다. 뒤에 선 것은 장치가 덮는다 */const foot=dy-(dx<COLUMN?0:q.up||0)/* 매달린 것은 그만큼 위에 그려진다. 매달린 바로 그 줄이면 이름표와 포개져 보이므로 발밑으로 본다 */;if(dx>=w)continue;const side=Math.min(1,(w-dx)/16);if(foot>-(q.back||reach)&&(dy<=0||foot<q.h*.92))v+=side*(dy>0?2:q.back?2.5:1);}return v;}
/* 3D 화면은 그림을 카메라 쪽으로 세운 판으로 그려 윗부분이 뒤(-x-y)로 눕는다. 발밑이 비어 있어도 뒷벽이 가까우면 몸이 벽에 묻힌다. sunk(x,y) = 그림 넓이 가운데 벽 속에 든 비율, 3%를 넘는 자리는 다른 자리가 없을 때만 쓴다 */
const SUNK=.03,PLATE=.42;
/* 앞벽(화면 아래쪽 벽)은 영웅이 곁에 와야 비친다. 그 전에는 장치가 벽 뒤에 숨어 이름표만 떠 보인다. rays(cells) = 그림(반폭 LOOK)의 점마다 카메라 쪽(+x+y 위)으로 나아간 줄(가장 높은 벽 top 을 넘으면 그만), veiled(x,y) = 그 줄이 벽에 막힌 비율. 열에 하나까지는 봐주고, 그 위로는 가린 만큼 점수를 깎고, 넷에 하나를 넘으면 6 을 더 깎는다(길 50칸 값. 잠든 적 코앞에 서는 것보다는 작다) */
const LOOK=.22,FAINT=.1,SHADE=8;
function rays(cells,top){const q=Math.SQRT1_2,out=[];for(let j=0;j<8;j++)for(let i=0;i<4;i++){const s=((i+.5)/2-1)*LOOK*cells,h=(j+.5)/8*cells,a=s*q-.5*q*h,b=-s*q-.5*q*h,z=Math.sqrt(3)/2*h,ray=[];for(let t=.3;t<8&&z+.5*t<top;t+=.24)ray.push([a+t*.6124,b+t*.6124,z+.5*t]);out.push(ray);}return out;}
function plate(cells,half=PLATE){const q=Math.SQRT1_2,out=[];for(let j=0;j<14;j++)for(let i=0;i<10;i++){const s=((i+.5)/5-1)*half*cells,h=(j+.5)/14*cells;out.push([s*q-.5*q*h,-s*q-.5*q*h,Math.sqrt(3)/2*h]);}return out;}
/* 자리를 점수순으로 보며 겹침·벽을 잰다(모두 깎기만 하므로, 가장 나은 것보다 못한 것은 재지 않는다). 앞벽은 한 칸 안 이웃이 이미 가려 졌으면 다시 재지 않고, 방마다 ASK 번까지만 잰다. 그 뒤의 못한 자리는 다 가린 것으로 친다 */
const ASK=160,SPAN=.8;
function pick(way,goal,{free,open,sunk=()=>0,veiled=()=>0,foes=[],keep=[],tall=[],half=44,reach=104,draw=99,ahead=0,deep=0}){const L=way.length?way[way.length-1].s:0;if(L<6)return null;const lo=Math.min(12,L*.45),hi=Math.max(lo,L-8.5),want=Math.max(lo,Math.min(hi,ahead||L*.4)),front=foes.map(e=>{let b=1e9,s=0;for(let i=0;i<way.length;i+=2){const d=Math.hypot(way[i].x-e.x,way[i].y-e.y);if(d<b){b=d;s=way[i].s;}}return s;});let best=null,score=-1e9,spare=null,asks=0;const seen=new Map(),dim=d=>d>FAINT?SHADE*(d-FAINT)+(d>.25?6:0):0;
 for(const need of [[12,8],[8,6],[0,3]]){const spots=[];for(let i=0;i<way.length;i+=2){const w=way[i];if(w.s<Math.min(need[0],lo)||w.s>L-3)continue;
   for(const off of [1.2,-1.2,1.5,-1.5,.9,-.9]){const x=w.x-w.ty*off,y=w.y+w.tx*off;if(Math.hypot(x-goal.x,y-goal.y)<need[1]||!free(x,y)||!open(w,{x,y}))continue;if(keep.some(k=>Math.hypot(k.x-x,k.y-y)<k.min*(need[0]?1:.7)))continue;
    let near=99,next=99;for(let k=0;k<foes.length;k++){const d=Math.hypot(foes[k].x-x,foes[k].y-y);if(d<near)near=d;if(d<next&&front[k]>w.s)next=d;}
    const v=Math.min(0,near-7.4)*4-Math.max(0,next-draw)*.5-(next<99?Math.max(0,next-draw-3)*4:0)/* 그 너머는 앞쪽 분대가 못 듣는다 */-Math.abs(w.s-want)*.12-Math.abs(Math.abs(off)-1.2)*.3-(free(x+1.1,y+1.1)?0:.8)-(deep&&![.8,1.6,2.3].every(k=>free(x+k,y+k))?deep:0);/* 화면 아래쪽(+x+y)이 벽이면 벽에 가린다 */spots.push({x,y,s:w.s,near,v});}}
  for(const {v,...q} of spots.sort((a,b)=>b.v-a.v)){if(v<=score)break;let u=v-veil(q.x,q.y,tall,half,reach)*3;if(u<=score)continue;const k=sunk(q.x,q.y);if(k>SUNK)u-=40+40*k;if(u>score){const c=Math.round(q.x/SPAN)+','+Math.round(q.y/SPAN);if(u-dim(seen.get(c))<=score)continue;const d=asks++<ASK?veiled(q.x,q.y):1;seen.set(c,d);u-=dim(d);}if(u>score){score=u;best={...q,sunk:k};}}
  if(best&&best.sunk<=SUNK)return best;if(best&&(!spare||best.sunk<spare.sunk))spare=best;best=null;score=-1e9;}
 return spare;}

// ── 방에 놓기 ──
/* 서 있는 것 모두: 보이는 방 조형물 + 방 목록 밖에서 그려지는 지역 장식·서사 맵 조형물(R1620)·방 가구(R523 은 화면 밖이면 visible=false 라 그 값은 보지 않는다). 크기는 적힌 값이 아니라 실제로 그리는 값(R102) */
function standing(r){const extra=(k,f)=>{const v=G(()=>window[k]?.[f]?.(r),null);return Array.isArray(v)?v:[];},seen=new Set();
 return[...r.props,...extra('__STORYWORLD_REGIONAL_DETAIL__','decoration'),...extra('__STORYWORLD_ROOMS_R523__','list'),...(G(()=>window.__STORYWORLD_SAMONG_SET_R1620__?.rowsOf?.(r)?.rows,null)||[]).filter(q=>q?.height>=60)].filter(q=>q&&!q.r1674Node&&!(q.r303Hide&&(q.r303Hide==='r1620'||dream(r)))/* 꿈 방은 통째로 새로 꾸며 감춘 옛 조형물의 자리가 뜻이 없다. 본편에서 감춘 것은 예전처럼 비켜 선다(r1674-play-check ① 이 그것도 센다) */&&fin(q.x+q.y)&&!seen.has(q)&&seen.add(q));}
const drawnHeight=q=>{const h=G(()=>window.__STORYWORLD_PROPS_R102__?.heightOf?.(q),null);return fin(h)&&h>0?h:Number(q.height)||0;};
/* 꿈의 석상 적(R170 '세뇌당한 기억의 조각'): 움직이지 않고 크다. 곁에 놓으면 장치가 가리고, 장치를 치다 석상을 때린다. 첫 몹이 나온 뒤에야 서므로 그때까지(길어도 3초) 놓기를 미룬다 */
const STATUE=5,LATE=3,statues=r=>(r.enemies||[]).filter(e=>e&&e.r170Tower&&fin(e.x+e.y)),settled=(r,st)=>!dream(r)||r.samongR103?.r173PlacedKey!==undefined||T()-st.bornAt>=LATE;
function place(st){const r=st.r,L=r.exploration,en=L?.entry||r.r72Entry||st.from,dr=!!dream(r),g=dr?L?.samongR103?.exit:L?.worldWardR81?.gatherAnchor,roomy=dr?0:ROOMY[r.id]||0,tallNess=dr?st.node.h:HEIGHT[r.id]||100;st.state='none';if(!en||!g||!Array.isArray(r.props)||!fin(en.x+en.y+g.x+g.y))return;
 let p=null;try{p=typeof findPath==='function'?findPath({x:en.x,y:en.y},{x:g.x,y:g.y},r,.31):null;}catch(_){}if(!Array.isArray(p)||!p.length)return;st.way=trail([{x:en.x,y:en.y},...p.filter(v=>v&&fin(v.x+v.y))]);
 const foes=dr?[]:/* 꿈의 몹은 끝없이 다시 나오므로 선 자리를 재지 않는다 */(r.enemies||[]).filter(e=>e&&e.hp>0&&fin(e.x+e.y));
 const isFree=(x,y,k=.45)=>G(()=>blocked(x,y,k,r)!==true,false),open=(a,b)=>G(()=>typeof clearLine!=='function'||clearLine(a,b,r),false);
 const cells=tallNess/((typeof TILE==='number'?TILE:34)*Math.SQRT2),body=plate(cells),wall=window.__STORYWORLD_PROPS_TIDY_R412__,sunk=(x,y)=>G(()=>wall.embedded(L,x,y,body,Infinity,true)/body.length,0);
 const lines=dr?null:rays(cells,(L.walls||[]).reduce((m,w)=>Math.max(m,Number(w?.height)||0),2.45/* R412 의 벽 높이 */)),roofed=G(()=>window.__STORYWORLD_WEATHER_R450__.placeOf(r).kind!=='out',true),veiled=dr?undefined/* 꿈의 높은 벽은 deep 이 본다 */:(x,y)=>G(()=>lines.reduce((n,S)=>n+(wall.embedded(L,x,y,S,0,roofed)>0?1:0),0)/lines.length,0);
 const set=dr?null:G(()=>window.__STORYWORLD_STORY_SET_R1740__?.device?.(r.id),null),given=set&&typeof set.before==='string'?set:null;let at=null;
 if(given&&fin(given.x+given.y)&&isFree(given.x,given.y,.3)){let s=0,b=1e9;for(const w of st.way){const d=hyp(w,given);if(d<b){b=d;s=w.s;}}at={x:given.x,y:given.y,s};}
 if(!at){const near=standing(r),keep=near.map(q=>({x:q.x,y:q.y,min:Math.max(roomy||1.95,(Number(q.radius)||0)+1.4)}));for(const d of L?.worldR74?.doors||[])if(d&&fin(d.x+d.y))keep.push({x:d.x,y:d.y,min:3.4});if(!dr)for(const t of L?.worldWardR81?.rallyTriggers||[])if(t&&fin(t.x+t.y))keep.push({x:t.x,y:t.y,min:((Number(t.r)||2.2)+3.5)/.7});/* 집결 문턱: 장치를 치러 가다 밟으면 붙들 분대가 먼저 모여든다(R1743). 자리가 모자라면 pick 이 .7배까지 줄이므로 그만큼 키워 둔다 */for(const e of foes)if(e.spawnState!=='active')keep.push({x:e.x,y:e.y,min:4});/* 숨어 있다가 나타나는 적 */
  const tall=near.filter(q=>q.visible!==false||!r.props.includes(q)).map(q=>({x:q.x,y:q.y,h:drawnHeight(q),up:Number(q.up)||0})).filter(q=>q.h>=(dr?60:24));
  if(dr)for(const q of G(()=>window.__STORYWORLD_SAMONG_SET_R1620__?.rowsOf?.(r)?.rows,null)||[])if(q&&fin(q.x+q.y)&&!q.r303Hide&&q.height>=24&&q.height<60)tall.push({x:q.x,y:q.y,h:q.height,up:Number(q.up)||0});/* R4015: 작은 물건(고깔·의자)도 장치와 이름표가 덮지 않게 센다. 예전에는 석상을 비켜 서느라 우연히 떨어져 있었다(S04-7) */
  if(!dr)for(const q of G(()=>window.__STORYWORLD_STORY_SET_R1740__?.rowsOf?.(r)?.rows,null)||[])if(fin(q.x+q.y)&&q.height>=24)tall.push({x:q.x,y:q.y,h:q.height,up:(Number(q.up)||0)-(Number(q.base)||0),box:[q.left,q.right]});/* 새로 꾸민 본편 맵의 물건은 방 목록 밖에서 그려진다 */
  for(const k of ['__STORYWORLD_VISUAL_R92__','__STORYWORLD_VISUAL_R91__'])for(const v of G(()=>window[k]?.lightPoints?.(),null)||[])if(v&&fin(v.x+v.y)){keep.push({x:v.x,y:v.y,min:1.6});tall.push({x:v.x,y:v.y,h:LAMP,back:/r1740-/.test(v.id)?90:0/* 새 맵 물건의 불빛: 물건은 위에서 제 넓이로 셌다. 불빛의 바로 앞뒤만 보되 무겁게 친다(이름표가 빛에 묻힌다) */});}
  for(const e of dr?statues(r):[])tall.push({x:e.x,y:e.y,h:Number(e.r170Tower.h)||170});
  for(const far of dr&&statues(r).length?[STATUE,3.2,0]:[0]){at=pick(st.way,g,{free:isFree,open,sunk,veiled,keep:far?[...keep,...statues(r).map(e=>({x:e.x,y:e.y,min:far}))]:keep,tall,half:Math.min(66,tallNess*(roomy?1:.46)),reach:Math.max(104,tallNess+20),draw:DRAW[st.node.effect],ahead:dr?14:0,deep:dr?4:0,/* 꿈의 벽은 높아 두 칸 앞의 벽도 장치를 가린다 */foes:foes.filter(e=>e.spawnState==='active')});if(at)break;}}
 if(!at)return;
 st.s=at.s;st.before=given?given.before:st.node.before||'assets/'+st.node.art+'.webp';st.after=given?typeof given.after==='string'?given.after:null:st.node.after||(AFTER[r.id]&&!dr?pathOf(AFTER[r.id]):null);for(const f of [st.before,st.after])if(f)image(f);ways()?.warm?.(idOf(r));
 st.prop={id:'r1674:node:'+idOf(r),x:at.x,y:at.y,height:Number(given?.h)>0?Number(given.h):tallNess,solid:false,visible:true,autoTargetEligible6:false,r1674Node:true,oneShadow:true,r412Wall:1,r412Face:1};pin(st.prop);r.props.push(st.prop);st.state='up';stats.placed++;}
/* 벽 정리(R113·R412)는 벽 가까운 조형물의 그림만 따로 옮긴다. 장치는 이름표·화살표·맞는 자리가 그림과 같아야 하므로 '그림의 자리'를 늘 제 자리로 못박는다(흔들릴 때도 함께 움직인다) */
function pin(p){const at={get x(){return p.x;},get y(){return p.y;}};Object.defineProperty(p,'r111To',{value:at,configurable:true});}
function image(p){try{const v=typeof readyImage==='function'?readyImage(p):null;if(v&&v.ready!==false&&v.image)return true;}catch(_){}try{if(typeof addImage==='function')addImage(p,'R1674 길 위의 장치');}catch(_){}return false;}
function unplace(st){if(st.arrow){nav()?.clear?.(OWNER);st.arrow=false;}if(st.prop&&Array.isArray(st.r.props))st.r.props=st.r.props.filter(p=>p!==st.prop);}

// ── 치기 ──
const reach=()=>{const h=G(()=>HEROES[player.hero],null);return h&&!(h.melee||h.type==='blade'||h.type==='heavy')?RANGED:MELEE;};
const busy=()=>G(()=>!started||modal||loading||!!(typeof storyScene!=='undefined'&&storyScene),true);
function usable(){const st=cur,h=hero();return st&&st.state==='up'&&st.r===here()&&!busy()&&h&&h.hp>0&&hyp(h,st.prop)<=reach()?st:null;}
function strike(st){const t=T();if(t-st.lastHit<GAP&&t>=st.lastHit)return false;st.lastHit=t;st.hits++;stats.hits++;const p=st.prop;try{if(typeof fx==='function'&&typeof VFX!=='undefined'&&VFX.burst)fx('burst',p.x,p.y,{asset:VFX.burst,size:st.hits<HITS?.7:1.1,life:.3});}catch(e){fail(e);}
 if(!ways()?.strike?.(idOf(st.r),p,st.hits>=HITS,hero()))try{if(typeof sound==='function')sound(st.hits>=HITS&&typeof soundProfiles!=='undefined'&&soundProfiles.r542Crush?.length?'r542Crush':'attack');}catch(_){}
 if(st.hits>=HITS)solve(st);return true;}
function solve(st){st.state='spent';st.doneAt=T();stats.solved++;if(st.arrow){nav()?.clear?.(OWNER);st.arrow=false;}let got=null;const W=ways();try{got=press()?.cast?.(st.node.effect,{x:st.prop.x,y:st.prop.y},{way:W?.wayOf(idOf(st.r),st.node.effect),route:st.way});}catch(e){fail(e);}
 st.waiting=!!got?.waiting;if(got)try{if(typeof toast==='function')toast(W&&got.way&&W.say(got.way,got.waiting)||(got.waiting?SAY.wait:SAY[got.kind]),3);}catch(e){fail(e);}}
/* 공격이 실제로 나간 때(쿨다운이 새로 걸린 때)만 센다. 닿는 순간에 맞춘 R1552 는 바깥에서 늦춰 부르므로 여기서 세면 무기가 닿는 때와 맞는다 */
if(typeof basicAttack==='function'){const base=basicAttack;basicAttack=function(...a){const cd=G(()=>+player.attackCD||0,0),out=base.apply(this,a);try{if(G(()=>+player.attackCD||0,0)>Math.max(0,cd)){const st=usable();if(st)strike(st);}}catch(e){fail(e);}return out;};}
if(typeof special==='function'){const base=special;special=function(...a){const cd=G(()=>+player.specialCD||0,0),out=base.apply(this,a);try{if(G(()=>+player.specialCD||0,0)>Math.max(0,cd)){const st=usable();if(st)strike(st);}}catch(e){fail(e);}return out;};}
/* 겨눌 적이 없을 때 치면 장치를 바라보고 친다 */
if(typeof storyAim22==='function'){const base=storyAim22;storyAim22=function(...a){try{const st=usable();if(st){const h=hero(),v=Math.atan2(st.prop.y-h.y,st.prop.x-h.x);if(fin(v))return v;}}catch(e){fail(e);}return base.apply(this,a);};}
/* 길잡이가 닿은 뒤: 사람이 치듯 기본 공격을 누르고, 공격이 나가지 않는 상태가 1.5초 이어지면 대신 친다 */
function guided(st){const t=T();if(st.state!=='up')return;if(st.guideAt===null||t<st.guideAt||t-st.guideSeen>1)st.guideAt=t;st.guideSeen=t;const n=st.hits;if(t>=st.nextSwing||st.nextSwing>t+1){st.nextSwing=t+.3;try{if(typeof basicAttack==='function')basicAttack(true);}catch(e){fail(e);}}
 if(st.hits>n)st.guideAt=t;else if(st.state==='up'&&t-Math.max(st.guideAt,st.lastHit)>1.5){strike(st);st.guideAt=t;}}

// ── 화살표 ── 0.25초마다: 지나쳤거나 다른 길로 갔으면 되돌리지 않는다
function arrow(st){const A=nav(),h=hero(),t=T();if(!A?.set||!h)return;if(t<st.lookAt&&t>st.lookAt-1)return;st.lookAt=t+.25;let b=1e9,s=0;for(let i=0;i<st.way.length;i+=2){const w=st.way[i],d=Math.abs(w.x-h.x)+Math.abs(w.y-h.y);if(d<b){b=d;s=w.s;}}
 const dn=hyp(h,st.prop);if(dn<=4)st.passed=false;else if(s>st.s+4.5)st.passed=true;st.away=b>12&&dn>9?st.away+.25:0;const want=!st.passed&&st.away<3&&!st.quit;
 if(want)st.arrow=A.set(OWNER,{x:st.prop.x,y:st.prop.y,label:st.node.act,reach:1.25,prio:10,yield:6,useFor:9,use:()=>guided(st),onGiveUp:()=>{st.quit=true;st.arrow=false;stats.gaveUp++;}});else if(st.arrow){A.clear(OWNER);st.arrow=false;}}

function step(){const r=here(),n=nodeOf(r);if(cur&&cur.r===r&&n&&cur.node!==n){unplace(cur);states.delete(r);cur=null;}if(cur&&(cur.r!==r||!n)){if(cur.r===r||!prefs.on)unplace(cur);else if(cur.arrow){nav()?.clear?.(OWNER);cur.arrow=false;}if(!n&&cur.r===r)states.delete(r);cur=null;}if(!n)return;
 let st=states.get(r);if(!st){const h=hero();st={r,node:n,state:'wait',bornAt:T(),from:h&&{x:h.x,y:h.y},hits:0,lastHit:-9,guideAt:null,guideSeen:-9,nextSwing:0,lookAt:0,away:0,passed:false,quit:false,arrow:false,waiting:false,way:[],s:0,prop:null,before:null,after:null};states.set(r,st);}cur=st;
 const ph=phaseOf(r),t=T();if(ph!==null&&ph!=='route'){if(st.state==='up'||st.state==='wait'){st.state='closed';stats.skipped++;}if(st.arrow){nav()?.clear?.(OWNER);st.arrow=false;}st.waiting=false;return;}
 if(st.state==='wait'){if(st.bornAt>t)st.bornAt=t;if(t-st.bornAt>=.3&&press().ready?.()!==false&&!busy()&&settled(r,st))place(st);return;}
 if(!st.prop)return;if(!Array.isArray(r.props))return;if(st.checkAt===undefined||t>=st.checkAt||st.checkAt>t+1){st.checkAt=t+.5;if(!r.props.includes(st.prop))r.props.push(st.prop);for(const f of [st.before,st.after])if(f)image(f);if(st.state==='up')ways()?.warm?.(idOf(r));/* 지역을 옮기면 엔진(releaseImageMemory)이 그림 기억을 비운다. 다시 들어왔을 때 다시 청한다 */if(st.waiting)st.waiting=!!press().inspect?.()?.waiting;}
 if(st.state==='up')arrow(st);}
if(typeof tick==='function'){const base=tick;tick=function(...a){const out=base.apply(this,a);try{step();}catch(e){fail(e);}return out;};}

// ── 그리기 ── 그림 경로는 그리는 동안만 준다(평소에 있으면 불빛·가구 정리 계통이 제 것으로 본다)
const DARK=[[-1.4,0],[1.4,0],[0,-1.4],[0,1.4],[-1,-1],[1,1],[-1,1],[1,-1]];
/* 키 큰 장치가 화면 위쪽에 서면 이름표가 잘린다 → 글자가 늘 화면 안에 들어오게 민다. wide 는 글자의 폭(px) */
const inside=(wide,x,y)=>{const w=typeof W==='number'&&W>0?W:0,h=typeof H==='number'&&H>0?H:0,k=wide/2+6;return[w>wide+12?Math.max(k,Math.min(w-k,x)):x,h>60?Math.max(26,Math.min(h-10,y)):y];};
/* 기록기에는 strokeText 가 없다. 어두운 글자를 둘레에 겹쳐 테를 두르면 밝은 바닥·붉은 바닥 위에서도 읽힌다 */
function label(text,x,y){try{if(typeof ctx?.fillText!=='function')return;ctx.save?.();ctx.font='700 12px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';ctx.textAlign='center';ctx.fillStyle='rgba(10,7,9,.82)';for(const[dx,dy]of DARK)ctx.fillText(text,x+dx,y+dy);ctx.fillStyle='#fff0c8';ctx.fillText(text,x,y);ctx.restore?.();}catch(e){fail(e);}}
/* 엔진은 그림의 빈 여백을 잘라 낸 뒤 남은 몸을 키에 맞춰 늘린다. 쓴 뒤 그림(쓰러지고 잘려 낮아진 것)을 같은 키로 그리면 최대 세 배로 커지고 옆으로 밀린다.
   같은 도화지에서 만든 두 그림이므로 선 그림의 배율로 키를 줄이고, 잘린 여백만큼 옆으로 되돌린다. 견줄 수 없으면 null(예전 그대로) */
function fitOf(before,after){const box=f=>{const w=readyImage(f),m=w?.image,W=m?.naturalWidth,H=m?.naturalHeight,c=w?.crop;return W>0&&H>0&&c&&fin(c.x+c.y+c.w+c.h)&&c.w>0&&c.h>0?{W,H,x:c.x+c.w/2-W/2,h:c.h}:null;},b=box(before),a=b&&box(after);return b&&a&&a.H===b.H?{size:a.h/b.h,side:(a.x-b.x)/b.h}:null;}
if(typeof drawProp==='function'){const base=drawProp;drawProp=function(p,...a){if(!p||!p.r1674Node)return base.apply(this,[p,...a]);const st=cur&&cur.prop===p?cur:states.get(here());if(!st)return;const t=T(),x=p.x,y=p.y,tallNess=p.height,f=typeof ctx!=='undefined'&&ctx&&typeof ctx.filter==='string'?ctx.filter:null,still=G(()=>!!settings.reducedMotion,false),k=1-(t-st.lastHit)/.24;let out;stats.draws++;
  const doused=st.state==='spent'&&!!st.after&&image(st.after);/* 꺼진 그림이 아직 준비되지 않았으면 원래 그림을 어둡게 */try{p.path=doused?st.after:st.before;if(!st.fit&&st.after)st.fit=G(()=>fitOf(st.before,st.after),null);/* 선 그림이 기억에서 비워지기 전에 한 번 재어 둔다 */if(doused&&st.fit){p.height=tallNess*st.fit.size;const w=tallNess*st.fit.side/64;p.x+=w;p.y-=w;}if(!still&&k>0&&k<=1){const w=Math.sin((1-k)*22)*.07*k;p.x+=w;p.y-=w;}else if(!still&&st.state==='spent'&&st.node.effect==='lure'&&t>=st.doneAt&&t-st.doneAt<RING){const w=Math.sin(t*34)*.022*(1-(t-st.doneAt)/RING);p.x+=w;p.y-=w;}
   const look=st.state==='spent'&&!doused?'brightness(0.5) saturate(0.4)':st.state==='up'?`brightness(${(1.16+(still?0:.06*Math.sin(t*2.4))+Math.max(0,Math.min(1,k))*.35).toFixed(3)})`:'none';p.revisitFilterSix=look;/* 엔진 drawProp 은 ctx.filter 를 덮어쓰고 이 값만 그림에 넘긴다 */if(f!==null)ctx.filter=look;out=base.apply(this,[p,...a]);}
  finally{delete p.path;delete p.revisitFilterSix;p.x=x;p.y=y;p.height=tallNess;if(f!==null)ctx.filter=f;}
  try{const h=hero();if(st.state==='up'&&h&&hyp(h,p)<=6.5){const q=project(x,y),z=typeof zoom==='number'?zoom:1;const name=st.node.act+' '+st.hits+'/'+HITS;label(name,...inside(name.length*12,q.x,q.y-p.height*z-7));}}catch(e){fail(e);}return out;};}

function set(v){prefs.on=(v&&typeof v==='object'?v.on:v)!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}if(!prefs.on&&cur){try{unplace(cur);}catch(e){fail(e);}states.delete(cur.r);cur=null;}return{...prefs};}
try{window.__STORYWORLD_STORY_TONE_R1671__?.addToggle?.('nodeR1674','길 위의 장치(화살표가 가리키는 물건 하나)',()=>prefs.on,v=>set({on:v}));}catch(e){fail(e);}
window.__STORYWORLD_MAP_NODE_R1674__=Object.freeze({revision:REV,KEY,set,pure:Object.freeze({trail,pick,veil,plate}),
 inspect:()=>{const st=cur;return{revision:REV,on:prefs.on,zone:st?idOf(st.r):null,state:st?.state||null,x:st?.prop?.x??null,y:st?.prop?.y??null,s:st?.s??null,length:st?.way.length?st.way[st.way.length-1].s:null,hits:st?.hits||0,act:st?.node.act||null,effect:st?.node.effect||null,art:st?.before||null,passed:!!st?.passed,arrow:!!st?.arrow,waiting:!!st?.waiting,stats:{...stats},lastError};}});
})();
