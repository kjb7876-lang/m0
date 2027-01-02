// R1740 이야기 맵 꾸밈 — 사용자 2026-12-23 "모든맵 미카엘라엔딩부터 … 서사와안맞는 맵시대상과상황에 안맞는조형물및 맵 그리고 맵중복사용등 이미지부분 퀄리티업 꼼꼼디테일하게 개선해줘".
//  지역마다 서사 최종본 장면의 자리(병상·식탁·간판·의식대…)를 자료(story-set-r1740-*.js)로 정해 두고, 이 파일은 그 자료를 놓기만 한다. 자료가 없는 지역은 예전 그대로다.
//  · 열쇠: 사몽 구역 id(sz115-M-1 …) 또는 본편 지역 id(murder03 …). 본편은 지형도 자료(story-plans-r1740.js)와 짝이라, 그 지형일 때만 놓는다(협동·예전 지도에서는 쉰다).
//  · 바닥·벽 그림: 자료 look → world-tiles-r118 의 지역 표에 더한다(같은 길, 새 재질 없음). 벽 윗면 색(cap)은 여기서 맞춘다.
//  · 조형물: 그리는 동안만 room.props 에 덧붙인다 — 저장·다른 정리 덧씌우기가 건드리지 않는다. 묶음 그림(atlas) 한 장에서 자른다.
//  · 그 지역의 옛 일반 소품(성문·돌기둥·우물처럼 시대가 다른 것)은 숨기기만 한다(지우지 않음). 문·상자·기록·단서·NPC·저장 등불·누를 수 있는 것은 그대로다.
//  · 바닥에 붙는 것(깔개·차선·전선·발밑 그늘)은 3D 바닥 바로 위의 얇은 판이다. 둥근 그림자는 쓰지 않는다(사용자 규칙).
//  · 큰 물건은 자료의 네모 자리로 막힌다. 길찾기·소환 자리는 원래처럼 blocked 를 물으므로 몹도 돌아간다.
//  · 길 위 장치: device(지역 id) → {x,y,before,after,h}. 그리기는 map-node-r1674.js 가 맡는다(여기서 또 그리지 않는다).
//  끄기: localStorage['storyworld.r1740.set']='{"on":false}' 뒤 새로고침.
(()=>{'use strict';
if(window.__STORYWORLD_STORY_SET_R1740__)return;
const REV='R1740-story-set-1',KEY='storyworld.r1740.set';
const D={atlas:{},art:{},look:{},zone:{},device:{},seat:{}/* R1746 앞벽에 가리던 물건의 새 자리 */};
function merge(k){for(const n of Object.keys(D))Object.assign(D[n],k?.[n]);}
for(const k of window.__STORYWORLD_STORY_SET_PACKS_R1740__||[])merge(k);
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={rooms:0,hidden:0,drawn:0,ejected:0,meshes:0,lamps:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const samong=r=>!!(r?.exploration?.samongR103||r?.samongR103||r?.samongR115||r?.exploration?.type==='r103-samong');
const zoneOf=r=>r?.exploration?.samongR115?.zone||r?.samongR115?.zone||r?.exploration?.samongR103?.zone||r?.samongR103?.zone||null;
const keyOf=r=>samong(r)?zoneOf(r):(r?.id||null);
//  본편 자료는 제 지형(planR1740) 위에서만 놓는다. any:true 는 지형을 바꾸지 않은 지역.
const specOf=r=>{if(!prefs.on||!r?.exploration)return null;const s=samong(r),k=s?zoneOf(r):(r.id||null),z=k?D.zone[k]:null;/* R4076: 막힘을 물을 때마다 불려서 사몽인지는 한 번만 본다(k = keyOf) */if(!z)return null;if(s||r.exploration.planR1740===k)return z;return z.any&&r.layer==='STORY'?z:null;};

// ---- 숨길 것 ----------------------------------------------------------------------------------
const FUNCTIONAL=/^(r1282chest|r103|r169|r162|r511|r1740)|chest|:door-|waypoint|marker|portal|shard|record|clue/;
const KEEP=p=>!!(p.r378Orgel/* R4015: 쉼터의 오르골은 누르는 물건 */||p.r115Clue||p.r115Stmt!=null||p.r105Record||p.r115Book||p.r511Shard||p.chestR103||p.growthR103||p.cornerChestR1282||p.r162Frag||p.r169Note||p.interactive||p.npc||p.r75NPC||p.r75NarrativeNPC||p.r74Door||p.r81WardDoor||p.solid===true||p.objective||p.altar||p.name||FUNCTIONAL.test(String(p.id||'')));
const DRESS=p=>!!(p.r115Prop||p.r123Deco||p.r299||p.r161Sculpture||p.r80Dressing||p.r80PresentationOnly||p.r81PresentationOnly||p.r138||p.r406Boss||p.r355||p.r74Prop||p.r224Furniture||p.r449Furniture||p.r317||p.r81NativeSkin||p.visualOnly6||p.decorative);
function hideOf(p,z){if(!p||p.r1740)return false;const id=String(p.id||'');if((z.keep||[]).some(k=>id.includes(k)))return false;if((z.hide||[]).some(k=>id.includes(k)))return true;return !KEEP(p)&&DRESS(p);}

// ---- 놓기 -------------------------------------------------------------------------------------
/* R3615: art[12] = 뒤집어 놓을 때 쓰는 그림 [sx,sy,sw,sh,ox,oy](모형째 뒤집어 구움 → 화면에서 다시 뒤집지 않는다), art[13] = 모형에서 구운 바닥 그림자 [바로, 뒤집음] */
//  art[열쇠]=[묶음,sx,sy,sw,sh,ox,oy,[[발밑 x0,y0,x1,y1,그늘 진하기]…],막힘 1/0,[장수,초당 장수]|0,[빛 dx,dy,종류,[r,g,b]]|0,[앞 모서리 x,y]]
let memo=new WeakMap();
/* R1747 앞 모서리: 발밑 네모의 맨 앞(+x·+y) 끝. 벽에 건 것은 벽 면 하나만 본다. 영웅이 한쪽이라도 지나 있으면 물건 앞에 선 것이다 */
const cornerOf=(foot,drop)=>foot.length?[Math.max(...foot.map(f=>f[2])),Math.max(...foot.map(f=>f[3]))]:[drop,drop];
function row(id,art,gx,gy,o={},phase=0){const a0=D.art[art];if(!a0)return null;const fl=!!o.flip,mi=fl&&a0[12]||null,a=mi?[a0[0],...mi,...a0.slice(7,11),a0[11]&&[a0[11][1],a0[11][0]]]:a0,turn=fl&&!mi,at=D.atlas[a[0]],k=at[3],drop=(a[4]-a[6])/k/34,[cx,cy]=cornerOf(a[7]||[],drop);
 return{front:o.up?(fl?[gx+.06,1e6]:[1e6,gy+.06]):[gx+(fl?cy:cx),gy+(fl?cx:cy)],id,r1740:art,path:at[0],x:gx,y:gy,gx,gy,bx:gx+drop,by:gy+drop,up:o.up||0,flip:fl,turn,cast:!o.up&&at[4]&&a0[13]?.[mi?1:0]?[at[4],a0[13][mi?1:0]]:null,tint:o.f||null,alpha:o.a??1,height:a[4]/k,foot:(a[7]||[]).map(f=>fl?[f[1],f[0],f[3],f[2],f[4],f[5]]:f),src:a,anim:a[9]||null,phase,
  frame:{path:at[0],assetFrame:{sourceRect:[a[1],a[2],a[3],a[4]],pivot:[a[5],a[4]],visibleHeight:a[4]}},left:(turn?a[3]-a[5]:a[5])/k,right:(turn?a[5]:a[3]-a[5])/k,base:(a[4]-a[6])/k,solid:false,visible:true,autoTargetEligible6:false,r80PresentationOnly:true};}
//  R2760 무한생존 무대(네 벽뿐인 네모): 이야기 지도의 벽에 걸거나 기대던 물건이 허공·벽 밖에 섰다 → 바닥에 온전히 서고, 앞벽에 묻히지 않고, 정화 코어 둘레를 비우는 것만 남긴다.
const CORE=5.5,clear=(A,x0,y0,x1,y1)=>x0>=A.x0+.3&&y0>=A.y0+.3&&x1<=A.x1-.3&&y1<=A.y1-.3&&Math.hypot(Math.max(x0-A.cx,A.cx-x1,0),Math.max(y0-A.cy,A.cy-y1,0))>=CORE;
function stands(A,p){if(p.up&&!p.wallR2760)return false;const f=p.foot.length?p.foot:[[0,0,0,0]],b=[Math.min(...f.map(v=>v[0])),Math.min(...f.map(v=>v[1])),Math.max(...f.map(v=>v[2])),Math.max(...f.map(v=>v[3]))];
 return clear(A,p.gx+b[0],p.gy+b[1],p.gx+b[2],p.gy+b[3])&&(p.height<=1.2||A.x1-p.gx>=2.6&&A.y1-p.gy>=2.6);}
//  벽에 걸거나 기대던 물건은 무대의 뒷벽(북·서) 같은 자리로 옮긴다. 이야기 지도에서 바로 뒤에 벽이 있던 것만이고, 이미 선 것과 겹치면 놓지 않는다.
function backed(A,id,list){const W=((id==='ep1a08'?window.__STORYWORLD_SURVIVAL_R600__?.wings?.nativeWalls?.(id):window.__STORYWORLD_STORY_MAPS_R171__?.layoutFor(id)?.walls)||[]).filter(w=>w&&!w.decorative),used=[[],[]];
 const side=(p,k)=>{const f=p.foot.length?p.foot:[[0,0,0,0]],at=(k?p.gx:p.gy)+(p.up?0:Math.min(...f.map(v=>v[k?0:1]))),mid=k?p.gy:p.gx;let best=null;for(const w of W){const long=k?w.depth>w.width:w.width>w.depth;if(!long)continue;const face=k?w.x+w.width/2:w.y+w.depth/2,d=at-face,c=k?w.y:w.x,h=(k?w.depth:w.width)/2;if(d>-.4&&d<(p.up?.6:.75)&&Math.abs(mid-c)<=h&&(!best||Math.abs(d)<Math.abs(best)))best=d;}return best;};
 return list.map(([p,remake])=>{const k=p.up?(p.flip?1:0):side(p,0)!==null?0:side(p,1)!==null?1:-1;if(k<0)return p;const d=side(p,k);if(d===null)return p;
  const f=p.foot.length?p.foot:[[-.8,-.8,.8,.8]],lo=Math.min(...f.map(v=>v[k?1:0])),hi=Math.max(...f.map(v=>v[k?3:2])),base=p.up?0:Math.min(...f.map(v=>v[k?0:1])),near=(k?A.x0:A.y0)+.12+Math.max(p.up?d:.2,d)-base,along=k?p.gy:p.gx,span=[along+lo-.25,along+hi+.25];
  if(used[k].some(u=>span[0]<u[1]&&span[1]>u[0]))return null;used[k].push(span);const q=k?remake(near,p.gy):remake(p.gx,near);if(q)q.wallR2760=true;return q;});}
//  R2761 무대 바닥 그림: 방 벽을 따라 두르던 테두리(RIM 지역)는 무대 벽을 한 바퀴 두르고, 물건 곁의 빛은 그 물건을 따라간다(물건이 빠졌으면 빛도 뺀다). 무대 밖으로 나간 그림은 flat 이 벽에서 자른다.
const RIM=new Set(['murder02']),BY=2.2;
function rim(A,line){const kinds=new Map();for(const[c,w,a,P]of line||[]){const k=[c,w,a].join();if(!kinds.has(k))kinds.set(k,[c,w,a,Math.max(P[0],P[1])]);}let base=null;const out=[];
 for(const[c,w,a,at]of kinds.values()){base??=at;const d=.46+at-base,x0=A.x0+d,y0=A.y0+d,x1=A.x1-d,y1=A.y1-d;for(const q of[[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]])out.push([c,w,a,q]);}return out;}
//  from=[[순번,x,y]…] 자료에 적힌 자리, to(순번)=지금 자리 [x,y] · null(빠져서 빛도 뺌) · undefined(그대로)
function follow(decals,from,to){return decals.flatMap(d=>{if(!d[5]?.glow)return[d];const x=(d[1]+d[3])/2,y=(d[2]+d[4])/2;let best=null,m=BY;for(const q of from){const e=Math.hypot(q[1]-x,q[2]-y);if(e<m){m=e;best=q;}}
 const p=best?to(best[0]):undefined;if(p===undefined)return[d];if(!p)return[];const dx=p[0]-best[1],dy=p[1]-best[2];return dx||dy?[[d[0],d[1]+dx,d[2]+dy,d[3]+dx,d[4]+dy,d[5]]]:[d];});}
function rowsOf(r){const z=specOf(r);if(!z)return null;const L=r.exploration;let m=memo.get(L);if(m)return m;
 const key=keyOf(r),boxes=(z.solid||[]).map(b=>b.slice()),lamp=(x,y,t,c)=>({x,y,item:'r1740-'+t,color:c,ceiling438:true,role:'set'}),lamps=(z.lights||[]).map(l=>lamp(...l));
 const FIT=L.bossRoomR1741===key?window.__STORYWORLD_BOSS_ROOMS_R1741__:null,list=[...(z.props||[]),...(FIT?.EXTRA[key]||[])];
 const seat=prefs.seats===false?null:D.seat[key]||null;if(seat)for(const i in seat)if(list[i]){const q=list[i],t=seat[i];if(t)list[i]=[q[0],t[0],t[1],t.length>2?{...(q[3]||{}),flip:t[2]}:q[3]];else{const g=D.art[q[0]]?.[10],o=q[3]||{};if(g&&!o.dark)lamps.push(lamp(q[1]+(o.flip?g[1]:g[0]),q[2]+(o.flip?g[0]:g[1]),g[2],o.l?g[3].map(v=>v*o.l):g[3]));}}/* R1746: 벽 뒤에 묻힌 물건은 보이는 뒷벽으로 옮기거나 뺀다(등불의 빛은 남긴다) */
 const A=L.survivalR600?.arena,rows=list.map((q,i)=>seat&&seat[i]===0?null:row('r1740:'+key+':'+i,q[0],q[1],q[2],q[3]||{},(i*.37)%1)).filter(Boolean);if(A){const all=[...rows].sort((p,q)=>(p.up?1:0)-(q.up?1:0));rows.length=0;for(const p of backed(A,r.id,all.map(p=>{const i=Number(p.id.split(':').pop());return[p,(x,y)=>row(p.id,p.r1740,x,y,list[i][3]||{},p.phase)];})))if(p&&stands(A,p))rows.push(p);for(const l of[boxes,lamps])for(let i=l.length;i--;){const q=l[i],b=Array.isArray(q)?q:[q.x,q.y,q.x,q.y];if(!clear(A,...b))l.splice(i,1);}}if(FIT)for(const p of rows)if(Number(p.id.split(':').pop())>=(z.props||[]).length)p.fixed=true;const moves=FIT?.seats(L,rows);/* R1741 보스방 벽선이 바뀐 만큼 물건을 새 벽에 다시 붙인다 */
 for(const p of rows){const o=list[Number(p.id.split(':').pop())][3]||{};
  if(p.src[8]&&!o.free&&!o.up)for(const f of p.foot)boxes.push([p.gx+f[0],p.gy+f[1],p.gx+f[2],p.gy+f[3]]);
  if(p.src[10]&&!o.dark){const[dx,dy,t,c]=p.src[10];lamps.push(lamp(p.gx+(p.flip?dy:dx),p.gy+(p.flip?dx:dy),t,o.l?c.map(v=>v*o.l):c));}}
 m={z,arena:A||null,glow:seat&&!A?list=>follow(list,(z.props||[]).map((q,i)=>[i,q[1],q[2]]),i=>seat[i]||undefined/* 뺀 물건(0)의 빛은 남긴다(R1746) */):null,floor:FIT?list=>FIT.dress(L,{decal:list,line:z.line},moves):A?list=>{const at=new Map(rows.map(p=>[Number(p.id.split(':').pop()),[p.gx,p.gy]])),own=RIM.has(key);
   return{decal:follow(own?list.filter(d=>!d[5]?.rep):list/* 방마다 다르던 바닥재 네모 */,(z.props||[]).map((q,i)=>[i,q[1],q[2]]),i=>at.get(i)||null),line:own?rim(A,z.line):z.line};}:null/* 바닥 그림을 새 벽선에 맞춘다 */,key,rows,boxes,lamps,near:nearOf(boxes),skins:new Map()};memo.set(L,m);stats.rooms++;return m;}
//  단서 자리의 일반 작업대 그림 → 그 장면의 물건(자료 skin: 단서 차례대로). 읽기·표시·자리는 원래 소품 그대로다.
//   swap: 이정표처럼 자리는 살리고 그림만 이 장면의 물건으로 바꾼다({종류: [그림, 놓기 설정]} — 종류는 samongR103 이름 또는 id 앞머리).
function skinOf(p,m){const sw=m.z.swap,kind=p.samongR103,clue=p.r115Clue&&m.z.skin,mark=p.r115Stmt!=null&&m.z.mark;if(p.r162Frag||!clue&&!mark&&!(sw&&(kind in sw)))return p;let q=m.skins.get(p.id);
 if(q===undefined){let a=null,o={};if(mark)a=mark;else if(clue){const i=Number((/(\d+)$/.exec(String(p.r115Clue))||[])[1]);a=Number.isInteger(i)?m.z.skin[i]:null;}else[a,o={}]=[].concat(sw[kind]);q=a?{...p,...row(p.id,a,p.x,p.y,o)}:null;m.skins.set(p.id,q);}return q||p;}
//  막힘 질의는 매 프레임 수백 번 불린다 → 상자 둘레 1칸 안의 칸만 표시해 두고 나머지는 바로 넘긴다.
const PAD=1;
function nearOf(boxes){const g=new Map();boxes.forEach((b,i)=>{for(let y=Math.floor(b[1]-PAD);y<=Math.floor(b[3]+PAD);y++)for(let x=Math.floor(b[0]-PAD);x<=Math.floor(b[2]+PAD);x++){const k=x*4096+y;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(b);}});return g;}
const inBox=(b,x,y,r)=>x>b[0]-r&&x<b[2]+r&&y>b[1]-r&&y<b[3]+r;
function hit(m,x,y,r){if(!m.boxes.length)return false;if(r>PAD)return m.boxes.some(b=>inBox(b,x,y,r));const l=m.near.get(Math.floor(x)*4096+Math.floor(y));if(!l)return false;for(const b of l)if(inBox(b,x,y,r))return true;return false;}
function prime(m){try{const k=keyOf(now()),L=D.look[k],POST=L?.post,want=[...new Set([...(L?.file?[(L.dir||'')+L.file+'.webp']:[])/* 문틀(R83)이 이 벽 그림에서 뜬다 */,...(POSTS.has(k)?[POST]:[]),...m.rows.map(p=>p.path)])].filter(p=>!readyImage(p));if(!want.length)return;const t=Date.now();if(t-(m.asked||0)<1500)return;m.asked=t;if(typeof ensureImages==='function')Promise.resolve(ensureImages(want)).catch(()=>{});}catch(e){fail(e);}}

// ---- 그리기 -----------------------------------------------------------------------------------
const FILTER='saturate(.9) brightness(.96)';
//  그림을 싣는 판: 화면을 보는 판은 위로 갈수록 뒤로 누워 뒷벽에 잘린다 → 7대죄 방 가구(sin-room-art propPlane)와 같은 세로 판(r83DoorPlane)에 싣는다.
//   벽에 건 것(up) = 벽 면 한 장. 바닥에 선 것 = 그림 맨 앞 모서리(a[11]=[x,y], 자료를 만들 때 그림에서 잰 값)를 지나는 두 면: 왼쪽 조각은 +y 면, 오른쪽 조각은 +x 면.
const GAP=.03,OFF=.06;
function parts(p){if(p.parts)return p.parts;const a=p.src,k=D.atlas[a[0]][3],f=p.turn,P=(ax,ay,bx,by)=>({ax,ay,bx,by});
 if(p.up)return p.parts=[{c0:0,c1:a[3],plane:p.flip?P(p.gx+OFF,p.gy-1,p.gx+OFF,p.gy+1):P(p.gx-1,p.gy+OFF,p.gx+1,p.gy+OFF)}];
 const e=a[11]||[p.base/34,p.base/34],X=(f?e[1]:e[0])+GAP,Y=(f?e[0]:e[1])+GAP,left=P(p.gx-1,p.gy+Y,p.gx+1,p.gy+Y),right=P(p.gx+X,p.gy-1,p.gx+X,p.gy+1);
 const cut=Math.round(a[5]+(e[0]-e[1])*34*k);/* 앞 모서리의 그림 안 세로줄 */if(cut<3)return p.parts=[{c0:0,c1:a[3],plane:f?left:right}];if(cut>a[3]-3)return p.parts=[{c0:0,c1:a[3],plane:f?right:left}];
 return p.parts=[{c0:0,c1:cut,plane:f?right:left},{c0:cut,c1:a[3],plane:f?left:right}];}
function paint(p,z0){const z=typeof zoom==='number'&&zoom>0?zoom:1,q=project(p.gx,p.gy),x=q.x,y=q.y+(p.base-p.up)*z;
 if(x+p.right*z<-8||x-p.left*z>W+8||y<-8||y-p.height*z>H+8)return;
 const s=window.__STORYWORLD_SIGHT24__;if(s?.enabled&&typeof s.pointVisible==='function'&&!s.pointVisible(p.gx,p.gy))return;
 const h=project(player.x,player.y),front=p.gx+p.gy>player.x+player.y+.2&&player.x<p.front[0]-.05&&player.y<p.front[1]-.05,tall=p.height-p.base>40,over=!p.up&&front&&tall&&h.x>x-p.left*z-6&&h.x<x+p.right*z+6&&h.y-20*z>y-p.height*z&&h.y-52*z<y;
 const a=p.src,i=p.anim&&!settings?.reducedMotion?Math.floor(((typeof time==='number'?time:0)*p.anim[1]+p.phase*p.anim[0])%p.anim[0]):0,o={alpha:(over?.42:1)*p.alpha,filter:p.tint||z0?.filter||FILTER,flip:p.turn};stats.drawn++;
 parts(p).forEach((c,n)=>{const w=c.c1-c.c0,px=Math.max(0,Math.min(w,a[5]-c.c0)),dx=(c.c0+px-a[5])*p.height*z/a[4]*(p.turn?-1:1);/* 원점이 조각 밖이면 조각 끝을 원점으로 삼고 그만큼 옆으로 */
  const f={path:p.path,assetFrame:{sourceRect:[a[1]+i*a[3]+c.c0,a[2],w,a[4]],pivot:[px,a[4]],visibleHeight:a[4]}},go=()=>drawAssetFrame3(p.path,f,x+dx,y,p.height*z,o);
  if(ctx.scope)ctx.scope({id:p.id+(n?':b':''),kind:'prop',x:p.bx,y:p.by,bodyPath:p.path,groundAligned:false,alive:false,presentationOnly:true,frontR1747:p.front,r83DoorPlane:c.plane},go);else go();});}
const now=()=>typeof room!=='undefined'?room:null;
//  다른 덧씌우기(투영 그림자 R329·접지 R113·벽 간격 R412)가 조형물을 옮기거나 그림자를 덧그리지 않도록 맨 바깥에서 받는다.
let wrapped=null;
function wrapProp(){if(typeof drawProp!=='function'||drawProp===wrapped)return;const base=drawProp;wrapped=drawProp=function(p,...a){if(p&&p.r1740){try{paint(p,specOf(now()));}catch(e){fail(e);}return;}
 /* R523 방 가구·지역 공통 장식(regional-detail)은 방 이름만 보고 붙인 일반 그림이라 이 지역의 장면과 겹친다 → 그리지 않는다(판정 없는 그림이라 길은 그대로) */
 if(p&&(p.r523Room||p.regionalDecoration)){let z=null;try{z=specOf(now());}catch(_){}if(z&&!z.furniture)return;}return base.apply(this,[p,...a]);};}
function looks(){try{const R=window.__STORYWORLD_TILES_R118__?.regions;if(R&&prefs.on)for(const[k,v]of Object.entries(D.look))R[k]=v;}catch(e){fail(e);}}
function install(){looks();try{wrapProp();}catch(e){fail(e);}try{if(typeof draw==='function'){const base=draw;draw=function(...a){let r=null,m=null;try{r=now();m=r?rowsOf(r):null;if(m)prime(m);}catch(e){fail(e);m=null;}
 if(!m)return base.apply(this,a);const original=r.props,shown=original.filter(p=>!hideOf(p,m.z)).map(p=>skinOf(p,m)).concat(m.rows),n=shown.length;r.props=shown;
 /* 그리는 도중에 다른 덧씌우기가 넣은 것(R730 불면귀 마을처럼 첫 그리기에서 한 번만 놓는 조형물)은 잠깐 쓰는 배열과 함께 사라지지 않게 방으로 옮긴다 */
 try{return base.apply(this,a);}finally{const got=r.props;r.props=original;if(got===shown){for(let i=n;i<got.length;i++)original.push(got[i]);}else if(Array.isArray(got)){const seen=new Set(shown);for(const p of got)if(p&&!p.r1740&&!seen.has(p))original.push(p);}}};}}catch(e){fail(e);}}

// ---- 막힘 -------------------------------------------------------------------------------------
try{if(typeof blocked==='function'){const base=blocked;blocked=function(x,y,r=.27,where=now()){if(base.call(this,x,y,r,where))return true;try{const m=where?rowsOf(where):null;return!!m&&hit(m,x,y,r);}catch(e){fail(e);return false;}};}}catch(e){fail(e);}
function eject(r,m){for(const e of[player,...(r.enemies||[]).filter(e=>e&&e.hp>0)])for(const b of m.near.get(Math.floor(e.x)*4096+Math.floor(e.y))||[]){if(!inBox(b,e.x,e.y,.2))continue;
 const c=[[b[0]-.45,e.y],[b[2]+.45,e.y],[e.x,b[1]-.45],[e.x,b[3]+.45]].filter(([x,y])=>!blocked(x,y,.3,r)).sort((p,q)=>Math.hypot(p[0]-e.x,p[1]-e.y)-Math.hypot(q[0]-e.x,q[1]-e.y))[0];if(!c)continue;
 if(e.homeX!=null&&inBox(b,e.homeX,e.homeY,.2)){e.homeX=c[0];e.homeY=c[1];}e.x=c[0];e.y=c[1];stats.ejected++;}}
let clock=0;try{if(typeof tick==='function'){const base=tick;tick=function(...a){const out=base.apply(this,a);try{const t=typeof time==='number'?time:0;if(t-clock>.4||t<clock){clock=t;const r=now(),m=r?rowsOf(r):null;if(m){if(r.r299Decals?.length&&!m.z.stains)r.r299Decals=[];/* 아무 지역에나 뿌리던 핏자국·금 간 돌 얼룩 */if(m.boxes.length)eject(r,m);if((r.props||[]).length!==m.seen){m.seen=r.props.length;for(const p of r.props)if(!p.r303Hide&&hideOf(p,m.z)){p.r303Hide='r1740';stats.hidden++;}}}}}catch(e){fail(e);}return out;};}}catch(e){fail(e);}

// ---- 바닥에 붙는 것(깔개·발밑 그늘) + 벽 윗면 ------------------------------------------------------
const pics=new Map(),RETRY=[700,2500,8000];// 그림이 오다 끊기면 이만큼 뒤 다시 받는다. 그래도 안 오면 잊어버려 다음에 그 지역을 그릴 때 새로 받는다
function pic(path){let q=pics.get(path);if(!q){q={im:new Image(),ready:false,wait:[]};q.im.decoding='async';q.im.onload=()=>{q.ready=true;for(const f of q.wait.splice(0))try{f(q.im);}catch(e){fail(e);}};let n=0;q.im.onerror=()=>{const ms=RETRY[n++];if(ms)setTimeout(()=>{q.im.src=path;},ms);else{pics.delete(path);fail(Error('r1740 '+path));}};q.im.src=path;pics.set(path,q);}return q;}
function shade(T,rects,A,soft){const pos=[],col=[],idx=[];let n=0;// 네모 발밑 그늘: 안쪽은 어둡고 바깥으로 풀리는 9칸 판
 for(const[x0,y0,x1,y1,a=1,round=0]of rects){
  if(round){const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2,N=20;pos.push(cx,0,cy);col.push(0,0,0,A*a);// 둥근 받침: 네모 그늘은 화면에서 검은 마름모로 비어져 나온다 → 받침 모양대로 둥글게
   for(let i=0;i<N;i++){const t=2*Math.PI*i/N,c=Math.cos(t),s=Math.sin(t);pos.push(cx+rx*.86*c,0,cy+ry*.86*s,cx+(rx*1.02+soft*.7)*c,0,cy+(ry*1.02+soft*.7)*s);col.push(0,0,0,A*a,0,0,0,0);const p=n+1+2*i,q=n+1+2*((i+1)%N);idx.push(n,q,p,p,q,p+1,q,q+1,p+1);}n+=1+2*N;continue;}
  const sx=Math.min(soft,(x1-x0)/2),sy=Math.min(soft,(y1-y0)/2),X=[x0-soft,x0+sx*.5,x1-sx*.5,x1+soft],Y=[y0-soft,y0+sy*.5,y1-sy*.5,y1+soft];
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){pos.push(X[i],0,Y[j]);col.push(0,0,0,(i===0||i===3||j===0||j===3)?0:A*a);}
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){const c=n+j*4+i;if((i===0&&j===0)||(i===2&&j===2))idx.push(c,c+4,c+5,c,c+5,c+1);else idx.push(c,c+4,c+1,c+1,c+4,c+5);}n+=16;}
 return geo(T,pos,col,idx);}
function geo(T,pos,col,idx){if(!T)return{pos,col,idx};const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeBoundingSphere();return g;}
function strips(T,lines){const pos=[],col=[],idx=[],c=new T.Color();let n=0;// 차선·전선·금: 점들을 잇는 납작한 띠. [색, 폭, 진하기, [x,y,x,y…], 끝에서 가늘어지는 정도]
 for(const[hex,w,a,P,tip=0]of lines){const k=P.length/2;if(k<2)continue;c.setHex(hex);for(let i=0;i<k;i++){const x=P[2*i],y=P[2*i+1],i0=Math.max(0,i-1),i1=Math.min(k-1,i+1);let dx=P[2*i1]-P[2*i0],dy=P[2*i1+1]-P[2*i0+1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
   const h=w/2*(1-tip*i/(k-1));pos.push(x-dy*h,0,y+dx*h,x+dy*h,0,y-dx*h);col.push(c.r,c.g,c.b,a,c.r,c.g,c.b,a);if(i)idx.push(n+2*i-2,n+2*i-1,n+2*i,n+2*i-1,n+2*i+1,n+2*i);}n+=2*k;}
 return geo(T,pos,col,idx);}
//  지붕 테 apron [x0,y0,x1,y1, 풀리기 시작하는 거리, 온전히 어두운 거리, (높이)]: 건물 바깥으로 몇 칸 나온 지붕 판(hospital-r2-solid-roof-caps)이 어둠 위에서 자로 자른 듯 끊기지 않게, 벽에서 멀어질수록 바깥 어둠으로 풀리는 테.
const APRON=0x0d0b0b;/* 바깥 바닥 판(r82-brain-nonwalkable-backing)과 같은 먹빛 */
function apron(T,[x0,y0,x1,y1,d0=1,d1=5]){const pos=[],col=[],idx=[],c=new T.Color(APRON),D=[[d0,0],[d1,1],[d1+30,1]];
 for(const[d,a]of D)for(const[x,y]of[[x0-d,y0-d],[x1+d,y0-d],[x1+d,y1+d],[x0-d,y1+d]]){pos.push(x,0,y);col.push(c.r,c.g,c.b,a);}
 for(let j=0;j<D.length-1;j++)for(let i=0;i<4;i++){const p=4*j+i,q=4*j+(i+1)%4;idx.push(p,p+4,q,q,p+4,q+4);}return geo(T,pos,col,idx);}
//  안쪽 지붕(심사 권고): 길에서 두 칸 넘게 떨어진 넓은 지붕은 민무늬 판으로 화면 절반을 차지한다 → 멀수록 어둠으로 조금(.48) 누른다. 길가의 벽 윗선은 그대로.
//   cells 바닥 칸, holes 지붕을 걷어 둔 네모, out 바닥 둘레 밖으로 이어 가는 칸 수(지붕 테가 온전히 어두워지는 곳까지)
const DUSK=.48;
function dusk(cells,holes=[],out=8){if(!cells?.length)return null;const S=new Set(),R=5;let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;for(const[x,y]of cells){S.add(x*4096+y);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}x0-=out;y0-=out;x1+=out;y1+=out;
 const at=new Map(),pos=[],a=[],idx=[],alpha=(x,y)=>{let m=R;for(let j=-R;j<R;j++)for(let i=-R;i<R;i++)if(S.has((x+i)*4096+y+j)){const d=Math.hypot(i<0?-i-1:i,j<0?-j-1:j);if(d<m)m=d;}const t=Math.max(0,Math.min(1,(m-1.6)/2.6));return DUSK*t*t*(3-2*t);};
 const v=(x,y)=>{const k=x*4096+y;let q=at.get(k);if(!q){q=[-1,alpha(x,y)];at.set(k,q);}return q;},put=(q,x,y)=>{if(q[0]<0){q[0]=a.length;pos.push(x,0,y);a.push(q[1]);}return q[0];};
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(S.has(x*4096+y)||holes.some(o=>x+1>o[0]&&x<o[2]&&y+1>o[1]&&y<o[3]))continue;const A=v(x,y),B=v(x+1,y),C=v(x+1,y+1),E=v(x,y+1);if(!(A[1]||B[1]||C[1]||E[1]))continue;const p=put(A,x,y),q=put(B,x+1,y),r=put(C,x+1,y+1),t=put(E,x,y+1);idx.push(p,t,q,q,t,r);}
 return idx.length?{pos,a,idx}:null;}
//  흐르는 빛길 [그림, 색, 폭, 진하기, [x,y…], 1초에 흐르는 무늬 수]: 폭이 일정한 한 장의 띠. 그림의 세로가 길의 폭이라 가장자리가 풀려 있고, 가로는 길이를 따라 되풀이된다.
function ribbon(w,P,span,fade,tip){const pos=[],uv=[],idx=[],at=[0],k=P.length/2;if(k<2)return{pos,uv,idx};let u=0,len=0;if(tip>0)for(let i=1;i<k;i++)len+=Math.hypot(P[2*i]-P[2*i-2],P[2*i+1]-P[2*i-1]);for(let i=0;i<k;i++){const x=P[2*i],y=P[2*i+1],i0=Math.max(0,i-1),i1=Math.min(k-1,i+1);let dx=P[2*i1]-P[2*i0],dy=P[2*i1+1]-P[2*i0+1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  if(i){const s=Math.hypot(x-P[2*i-2],y-P[2*i-1]);u+=s/(span||w);at.push(at[i-1]+s);}const h=w/2*(tip>0?Math.max(.05,Math.min(1,at[i]/tip,(len-at[i])/tip))**.7:1);pos.push(x-dy*h,0,y+dx*h,x+dy*h,0,y-dx*h);uv.push(u,0,u,1);if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i);}
 if(!(fade>0))return{pos,uv,idx};const L=at[k-1],col=at.flatMap(s=>{const a=Math.min(1,s/fade,(L-s)/fade);return[1,1,1,a,1,1,1,a];});return{pos,uv,idx,col};}// fade: 두 끝에서 이만큼(칸) 투명하게 풀린다. tip: 두 끝으로 이만큼(칸)에 걸쳐 가늘어진다(뿌리)
//  좌우 가르기 split {x:가르는 줄, soft:번지는 폭(칸), a:[r,g,b] 왼쪽, b:[r,g,b] 오른쪽}: 한 지역의 바닥과 벽을 두 빛으로 가른다(피로 물든 병원: 왼쪽은 붉은 어둠, 오른쪽은 흰 병동).
//   수묵 뒤에 화면 위로 곱해 가라앉히기만 한다(값 0~1). 조형물·사람·글자는 그 뒤에 그려져 제 색을 지킨다.
const splitAt=(q,x)=>{const k=Math.max(0,Math.min(1,(x-q.x)/(q.soft||1)+.5));return q.a.map((v,i)=>v+(q.b[i]-v)*k);};
function splitMat(T,off){return new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:off,polygonOffsetUnits:off,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});}
function splitCol(T,q,xs){const c=new T.Color(),out=new Float32Array(xs.length*3);xs.forEach((x,i)=>{const v=splitAt(q,x);c.setRGB(v[0],v[1],v[2],T.SRGBColorSpace);c.toArray(out,i*3);});return new T.BufferAttribute(out,3);}
//  물들일 벽인가: 이어 붙인 벽 한 덩이가 있으면 그것만, 없으면 한 장씩 선 벽(ward-rNN-wall:N) 가운데 색이 바뀌는 쪽(가로 x0~x1 에서 곱하는 값이 1 이 아닌 곳)만 — 겹쳐 그리는 횟수를 아낀다
const splitOn=(name,x0,x1,q,batch)=>name==='hospital-r5-static-wall-batch'||!batch&&/^ward-r\d+-wall:/.test(name||'')&&[x0,x1].some(x=>splitAt(q,x).some(v=>v<.985));
function splitWalls(r3,q){const T=r3.T,kids=r3.spatialRoot?.children||[],batch=kids.some(o=>o.name==='hospital-r5-static-wall-batch');for(const o of kids){let hit=o===r3.hospitalRoofMeshR2;if(!hit){const w=/^ward-r\d+-wall:/.test(o.name||'')&&!batch;if(w&&o.userData.r1740SplitOff===q)continue;let x0=0,x1=0;if(w){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();o.updateMatrixWorld();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);x0=b.min.x;x1=b.max.x;}hit=splitOn(o.name,x0,x1,q,batch);if(w&&!hit)o.userData.r1740SplitOff=q;}if(!hit)continue;const src=o.geometry,old=o.userData.r1740Split;if(old&&old.userData.src===src&&old.geometry.index===src.index&&old.geometry.attributes.position===src.attributes.position){old.geometry.setDrawRange(src.drawRange.start,src.drawRange.count);old.layers.mask=o.layers.mask;continue;}
  if(old){o.remove(old);old.geometry.dispose();}const p=src.attributes.position,g=new T.BufferGeometry(),v=new T.Vector3(),xs=[];o.updateMatrixWorld();for(let i=0;i<p.count;i++)xs.push(v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).x);g.setAttribute('position',p);g.setIndex(src.index);g.setAttribute('color',splitCol(T,q,xs));g.boundingSphere=src.boundingSphere;g.setDrawRange(src.drawRange.start,src.drawRange.count);
  /* 벽이 그려진 바로 그 깊이에만 곱한다 → 영웅 둘레로 뚫린 구멍 속 바닥이 두 번 어두워지지 않는다 */const mat=r3.__r1740SplitMat||=splitMat(T,0);mat.depthFunc=T.EqualDepth;mat.polygonOffset=false;const me=new T.Mesh(g,mat);me.name='r1740-split-wall-noglow';me.layers.mask=o.layers.mask;me.renderOrder=-12;me.userData.src=src;me.userData.presentationOnly=true;me.userData.r1740=true;r3.spatialResources?.add(mat);r3.spatialResources?.add(g);o.userData.r1740Split=me;o.add(me);stats.split=(stats.split||0)+1;}}
//  R3615 바닥 그림자: 모형에서 구운 그림자(왼쪽 앞의 빛 → 오른쪽 뒤로 눕는다)를 소품마다 한 네모로, 지역마다 한 판(그리기 1번)으로 모은다.
//   물건이 선 칸에서 곧게 이어진 바닥 칸에만 남긴다 → 벽 너머 옆방으로 새지 않는다. cells 바닥 칸 [[x,y]…]
function casts(rows,cells){const S=cells?.length?new Set(cells.map(c=>c[0]*4096+c[1])):null,on=(x,y)=>S.has(Math.floor(x)*4096+Math.floor(y)),sets=new Map();
 for(const p of rows||[]){if(!p?.cast||p.up)continue;const[at,c]=p.cast,[sx,sy,sw,sh,bx0,by0,bx1,by1]=c,x0=p.gx+bx0,y0=p.gy+by0,x1=p.gx+bx1,y1=p.gy+by1;let q=sets.get(at[0]);if(!q)sets.set(at[0],q={path:at[0],pos:[],uv:[],idx:[]});
  const put=(a,b,e,f)=>{const n=q.pos.length/3,U=x=>(sx+(x-x0)/(x1-x0)*sw)/at[1],V=y=>1-(sy+(y-y0)/(y1-y0)*sh)/at[2];q.pos.push(a,0,b,e,0,b,e,0,f,a,0,f);q.uv.push(U(a),V(b),U(e),V(b),U(e),V(f),U(a),V(f));q.idx.push(n,n+2,n+1,n,n+3,n+2);};
  if(!S){put(x0,y0,x1,y1);continue;}
  let o=on(p.gx,p.gy)?[p.gx,p.gy]:null;for(const f of o?[]:p.foot||[]){for(const[x,y]of[[(f[0]+f[2])/2,(f[1]+f[3])/2],[f[2],f[3]],[f[0],f[3]],[f[2],f[1]],[f[0],f[1]]])if(on(p.gx+x,p.gy+y)){o=[p.gx+x,p.gy+y];break;}if(o)break;}if(!o)continue;
  const see=(x,y)=>{const n=Math.ceil(Math.hypot(x-o[0],y-o[1])*5);for(let i=1;i<=n;i++)if(!on(o[0]+(x-o[0])*i/n,o[1]+(y-o[1])*i/n))return false;return true;};
  for(let j=Math.floor(y0);j<y1;j++){let from=null;const end=i=>{if(from!==null)put(Math.max(x0,from),Math.max(y0,j),Math.min(x1,i),Math.min(y1,j+1));from=null;};let i=Math.floor(x0);for(;i<x1;i++){if(on(i,j)&&see(i+.5,j+.5)){if(from===null)from=i;}else end(i);}end(i);}}
 return[...sets.values()].filter(q=>q.idx.length);}
const CAST=.52;/* 그림자 짙기 */
const flowAt=(t,speed,still)=>still?0:((-t*speed)%1+1)%1;
//  깔개 [그림, x0,y0,x1,y1, {color,a,z(겹침 차례),turn(90도),rep:[가로,세로 되풀이],grid:칸(지도 좌표로 무늬를 맞춰 이웃한 판끼리 이어지게 한다, 그림 한 장 = 그만큼의 칸),win:[x0,y0,x1,y1](그림 한 장을 이 네모에 맞춰 펴고 판은 제 몫만 보인다),raw(난간 너머로 멀리 보이는 장면: 수묵·등불을 건너뛰고 제 색 그대로)}] — 같은 그림·같은 설정은 한 판으로 모아 그린다.
/* 톱니 벽을 펴며 새로 난 칸(R204 teethR1740)에는 난간 너머 그림(raw)이 얹혀 바닥이 구덩이로 보인다 → 그 칸만 도려낸다. 한 장짜리 그림은 본디 네모를 win 으로 적어 무늬 자리를 지킨다 */
function cutOut(list,cells){if(!cells?.length)return list;const out=[];for(const d of list){const o=d[5];if(!o?.raw||o.rep||o.turn){out.push(d);continue;}let R=[d.slice(1,5)],hit=0;
  for(const c of cells){const[x,y]=c,n=[];for(const q of R){const[a,b,e,f]=q,l=Math.max(a,x),t=Math.max(b,y),r=Math.min(e,x+1),w=Math.min(f,y+1);if(l>=r||t>=w){n.push(q);continue;}hit=1;if(b<t)n.push([a,b,e,t]);if(w<f)n.push([a,w,e,f]);if(a<l)n.push([a,t,l,w]);if(r<e)n.push([r,t,e,w]);}R=n;}
  if(!hit)out.push(d);else for(const q of R)out.push([d[0],...q,o.win||o.grid?o:{...o,win:d.slice(1,5)}]);}return out;}
const decalsOf=r=>{const m=r&&rowsOf(r);return m?cutOut(m.z.decal||[],r.exploration.teethR1740):null;};
//  R2761 무한생존 무대: 바닥 그림을 벽 안쪽에서 자른다(이야기 지도가 무대보다 넓은 곳은 차선·대리석이 벽 밖 허공에 떠 있었다). 세모마다 네 변으로 잘라 무늬·색은 그 자리 값 그대로 잇는다.
function trim(A,g,at=[0,0]){const names=Object.keys(g.attributes),P=g.attributes.position.array,N=P.length/3,out=i=>P[3*i]<A.x0-1e-6||P[3*i]>A.x1+1e-6||P[3*i+2]<A.y0-1e-6||P[3*i+2]>A.y1+1e-6;let any=false;for(let i=0;i<N&&!any;i++)any=out(i);if(!any)return null;
 const src=names.map(n=>g.attributes[n]),pack=i=>src.flatMap(a=>Array.from(a.array.slice(i*a.itemSize,(i+1)*a.itemSize))),px=names.slice(0,names.indexOf('position')).reduce((s,n)=>s+g.attributes[n].itemSize,0),ix=g.index.array,V=[],idx=[];
 for(let t=0;t+2<ix.length;t+=3){let poly=[pack(ix[t]),pack(ix[t+1]),pack(ix[t+2])];for(const[o,lim,s]of[[0,A.x0,1],[0,A.x1,-1],[2,A.y0,1],[2,A.y1,-1]]){const next=[],d=v=>(v[px+o]-lim)*s;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=d(a),db=d(b);if(da>=0)next.push(a);if(da>=0!==db>=0){const k=da/(da-db);next.push(a.map((v,j)=>v+(b[j]-v)*k));}}poly=next;if(poly.length<3)break;}
  if(poly.length<3)continue;const n=V.length;V.push(...poly);for(let i=1;i+1<poly.length;i++)idx.push(n,n+i,n+i+1);}
 let o=0;const attrs={};for(let i=0;i<names.length;i++){const w=src[i].itemSize,b=o;attrs[names[i]]=[V.flatMap(v=>v.slice(b,b+w)),w];o+=w;}return{attrs,idx};}
function flat(r,m,decals=m.z.decal){if(m.glow)decals=m.glow(decals||[]);const fit=m.floor?.(decals)||{decal:decals,line:m.z.line};const T=r.T,G=new T.Group();G.name='r1740-floor';G.userData.r1740=true;const own=o=>{r.spatialResources?.add(o);return o;};
 const add=(g,mat,y,order,name)=>{const cut=m.arena&&g.index&&trim(m.arena,g);if(cut){g=new T.BufferGeometry();for(const k in cut.attrs)g.setAttribute(k,new T.Float32BufferAttribute(...cut.attrs[k]));g.setIndex(cut.idx);g.computeBoundingSphere();}try{if(r.sightState24)window.StoryPhase1?.attachSight24?.(mat,r.sightState24);}catch(_){}const me=new T.Mesh(own(g),own(mat));me.name=name;me.position.y=y;me.layers.set(2);me.renderOrder=order;me.userData.presentationOnly=true;me.userData.r1740=true;G.add(me);stats.meshes++;return me;};
 const base={transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,polygonOffset:true},sets=new Map();
 for(const d of fit.decal||[]){const o=d[5]||{},k=[d[0],o.color??'',o.a??1,o.z||0,o.glow?1:0,o.raw?1:0,(o.rep||[]).length,o.grid||0,(o.win||[]).join()].join('|');let s=sets.get(k);if(!s)sets.set(k,s={d,o,pos:[],uv:[],idx:[]});const[,x0,y0,x1,y1]=d,[ru,rv]=o.rep||[1,1],W=o.win||(o.grid?[0,0,o.grid,o.grid]:null),U=x=>(x-W[0])/(W[2]-W[0]),V=y=>(o.win?1:0)-(y-W[1])/(W[3]-W[1]),u=W?[[U(x0),V(y0)],[U(x1),V(y0)],[U(x1),V(y1)],[U(x0),V(y1)]]:o.turn?[[0,rv],[0,0],[ru,0],[ru,rv]]:[[0,rv],[ru,rv],[ru,0],[0,0]],n=s.pos.length/3;
  s.pos.push(x0,0,y0,x1,0,y0,x1,0,y1,x0,0,y1);s.uv.push(...u.flat());s.idx.push(n,n+2,n+1,n,n+3,n+2);}
 for(const s of sets.values()){const o=s.o,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(s.uv,2));g.setIndex(s.idx);g.computeBoundingSphere();
  /* 빛(창에서 든 햇빛·문틈의 빛)은 더하기로 섞는다 — 이름의 glow 는 등불 빛(R451)·수묵(R1055)이 건너뛰는 표시 */const mat=new T.MeshBasicMaterial({...base,color:new T.Color(o.color??0xffffff),opacity:0,polygonOffsetFactor:-2-(o.z||0),...(o.glow?{blending:T.AdditiveBlending}:{})}),me=add(g,mat,.012+.004*(o.z||0),-24+(o.z||0),o.glow?'r1740-glow':o.raw?'r1740-decal-noglow':'r1740-decal');me.visible=false;const q=pic(s.d[0]),put=im=>{if(r.disposed)return;const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;if(o.rep||o.grid)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,r.renderer?.capabilities?.getMaxAnisotropy?.()||1);t.needsUpdate=true;own(t);mat.map=t;mat.opacity=o.a??1;mat.needsUpdate=true;me.visible=true;};q.ready?put(q.im):q.wait.push(put);}
 if((fit.line||[]).length)add(strips(T,fit.line),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-8}),.034,-15,'r1740-line');
 if((m.z.beam||[]).length)add(strips(T,m.z.beam),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-9,blending:T.AdditiveBlending}),.036,-14,'r1740-beam-glow');/* 빛의 길·빛나는 결: 더하기로 섞는다 */
 /* 흐르는 띠 [그림, 색, 폭, 짙기, 점들, 빠르기, 1=덮어 그리기(검은 모래처럼 바닥보다 어두운 것, 없으면 빛으로 더하기), 끝 풀기(칸), 끝 좁히기(칸)] */let turn=0;for(const[path,color,w,a,P,speed=0,solid=0,fade=0,tip=0]of m.z.flow||[]){turn+=.001;/* 뒤에 적은 띠가 위에 온다(길 위로 넘어온 뿌리) */const q=ribbon(w,P,w*2,fade,tip),g=new T.BufferGeometry();if(!q.idx.length)continue;g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));if(q.col)g.setAttribute('color',new T.Float32BufferAttribute(q.col,4));g.setIndex(q.idx);g.computeBoundingSphere();
  const mat=new T.MeshBasicMaterial({...base,color:new T.Color(color),opacity:0,vertexColors:!!q.col,polygonOffsetFactor:-7,...(solid?{}:{blending:T.AdditiveBlending})}),me=add(g,mat,solid?.031:.032,(solid?-18:-17)+turn,solid?'r1740-flow':'r1740-flow-glow'),im=pic(path),put=i=>{if(r.disposed)return;const t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=Math.min(8,r.renderer?.capabilities?.getMaxAnisotropy?.()||1);t.needsUpdate=true;own(t);mat.map=t;mat.opacity=a;mat.needsUpdate=true;me.visible=true;me.userData.r1740Flow=speed;};me.visible=false;im.ready?put(im.im):im.wait.push(put);}
 const feet=[...(m.z.shade||[])];for(const p of m.rows)if(!p.up)for(const f of p.foot)feet.push([p.gx+f[0],p.gy+f[1],p.gx+f[2],p.gy+f[3],f[4]??1,f[5]]);
 if(feet.length)add(shade(T,feet,m.z.shadeA??.5,.26),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-6}),.03,-16,'r1740-shade');
 const nr=now();for(const s of casts(m.rows,cellsOf(nr))){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(s.uv,2));g.setIndex(s.idx);g.computeBoundingSphere();const mat=new T.MeshBasicMaterial({...base,color:0x000000,opacity:0,polygonOffsetFactor:-6}),me=add(g,mat,.0302,-15.8,'r1740-cast-noglow'),q=pic(s.path),put=im=>{if(r.disposed)return;const t=new T.Texture(im);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;own(t);mat.map=t;mat.opacity=m.z.castA??CAST;mat.needsUpdate=true;me.visible=true;};me.visible=false;q.ready?put(q.im):q.wait.push(put);}
 const ap=apronOf(nr?keyOf(nr):null,m.z,cellsOf(nr));if(ap)add(apron(T,ap),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-2}),ap[6]??2.845,-13,'r1740-apron-noglow');
 const rk=nr?keyOf(nr):null;if(rk&&(Object.hasOwn(ROOFS,rk)||RIMS.has(rk))){const q=dusk(cellsOf(nr),[...(m.z.open||[]),...(ROOFS[rk]||[])]);if(q){const c=new T.Color(APRON);add(geo(T,q.pos,q.a.flatMap(a=>[c.r,c.g,c.b,a]),q.idx),new T.MeshBasicMaterial({...base,vertexColors:true,polygonOffsetFactor:-2}),ap?.[6]??2.84,-13.5,'r1740-dusk-noglow');}}
 {const q=m.z.split||(m.z.wash&&{x:50,a:m.z.wash,b:m.z.wash});/* wash [r,g,b]: 바닥에만 곱하는 옅은 물감(수묵·지역 빛깔 뒤) */if(q){const s=(q.soft||1)/2,X=[-8,q.x-s,q.x,q.x+s,140],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(X.flatMap(x=>[x,0,-8,x,0,140]),3));g.setAttribute('color',splitCol(T,q,X.flatMap(x=>[x,x])));g.setIndex(X.slice(1).flatMap((_,i)=>[2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2]));g.computeBoundingSphere();const me=new T.Mesh(own(g),own(splitMat(T,-10)));me.name='r1740-split-noglow';me.position.y=.0315;me.layers.set(2);me.renderOrder=-19.5;/* 깔개 위, 길·빛줄 아래 */me.userData.presentationOnly=true;me.userData.r1740=true;G.add(me);stats.meshes++;}}
 return G.children.length?G:null;}
const C=window.StoryPhase1?.ThreeRenderer?.prototype;
//  안뜰 open [[x0,y0,x1,y1],…]: 건물 안에 하늘이 트인 자리. 바닥 아닌 칸을 모두 덮는 지붕(hospital-r2-solid-roof-caps)에서 이 네모 안에 온전히 든 판만 걷는다(벽·길·판정은 그대로).
//  지붕 ROOFS {지역:[안 덮을 네모…]}: R98 이 '야외·혼합'으로 적은 실내 지역은 지붕(hospital-r2-solid-roof-caps)이 걷혀 벽이 종이처럼 얇고 그 속이 까맣게 비어 보였다.
//   이 표의 지역은 지붕과 둘레 테를 다시 덮어 속이 찬 벽으로 만든다. 네모는 일부러 들여다보이게 둔 구덩이(거인·합일 코어·다른 하늘·모래 소용돌이)라 그대로 둔다. 들판·숲·바다(R204)는 넣지 않는다.
const ROOFS={cult01:[],cult02:[[14,37,84,52],[29,61,48,83]],cult04:[[36,67,51,81]],cult05:[],cult06:[],murder01:[],murder03:[[41,11,86,32],[34,64,43,74]],
 hando01:[[69,11,75,18],[57,64,70,76],[30,90,35,95]],hando02:[[56,14,63,21],[50,83,54,88],[40,86,47,92],[34,96,39,100]],hando03:[[64,12,72,19],[12,65,19,72],[37,65,50,78],[68,65,75,72]],
 kair01:[],kair04:[[44,12,85,28],[18,33,83,55],[18,59,38,87],[42,59,62,79],[62,79,66,83],[12,87,16,91],[37,87,41,91]],kair05:[[46,13,63,28],[68,13,85,28],[17,33,83,47],[25,50,63,69],[16,68,25,77],[54,68,63,77],[23,76,56,94]],kair03:[[41,73,46,78]],kair06:[],kair08:[],kair09:[],kair10:[],
 u203:[],u204:[],u202:[],u201:[],ep1b05:[],ep1b09:[],ep1a11:[],ep1a10:[],ep1a09b:[],dist06:[],dist05:[],dist03:[]};
//   지붕을 다시 덮은 지역의 지붕 테: 테가 없거나 낮은 뚜껑에 맞춘 것(일곱째 값)이면 바닥 둘레에서 지붕 높이로 다시 잰다.
const cellsOf=r=>(r?.exploration?.floorCells||[]).map(c=>typeof c==='string'?c.split(/[:,]/).map(Number):Array.isArray(c)?c:[c.x,c.y]);
const RIMS=new Set(['ep1a08','ep1a09','ep1b01','ep1b02','ep1b03','ep1b04','ep1b06','ep1b07','ep1b08','u205','u206']);/* 본디 지붕이 보이던 실내 지역 */
function apronOf(k,z,cells){const a=z.apron||null;if(!Object.hasOwn(ROOFS,k||'')&&!RIMS.has(k)||a&&a[6]==null)return a;if(!cells?.length)return a&&a[6]==null?a:null;let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;for(const[x,y]of cells){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}return[x0,y0,x1,y1,.6,5];}
const roofOf=r=>{const k=r&&rowsOf(r)?keyOf(r):null;return k&&Object.hasOwn(ROOFS,k)?ROOFS[k]:null;};
function roof(r3,r){const c=r3.r100Cap,m=r3.hospitalRoofMeshR2;if(!m||!roofOf(r))return;m.visible=true;if(r3.perimeterMeshR83)r3.perimeterMeshR83.visible=true;if(c)c.visible=false;}
function unroof(r3,z){if(z?.open?.length)for(const o of r3.spatialRoot?.children||[])if(/^r188-/.test(o.name||'')&&o.renderOrder>-30)o.renderOrder=-30;/* 맵 가장자리 어둠은 안뜰 바닥 그림보다 먼저 */const g=r3.hospitalRoofMeshR2?.geometry,ix=g?.index;if(!z?.open?.length||!ix||g.userData.r1740Open)return;g.userData.r1740Open=true;const p=g.attributes.position,L=z.open,keep=[];
 for(let i=0;i+2<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(!L.some(([x0,y0,x1,y1])=>t.every(j=>{const x=p.getX(j),y=p.getZ(j);return x>=x0-.01&&x<=x1+.01&&y>=y0-.01&&y<=y1+.01;})))keep.push(...t);}
 if(keep.length<ix.count){g.setIndex(keep);stats.unroofed=(stats.unroofed||0)+(ix.count-keep.length)/3;}}
if(C?.ensureHospitalRoofsR2){const base=C.ensureHospitalRoofsR2;C.ensureHospitalRoofsR2=function(...a){const out=base.apply(this,a);try{const r=now();if(r){const z=specOf(r),q=roofOf(r);unroof(this,q?.length?{open:[...(z?.open||[]),...q]}:z);roof(this,r);/* R4082: R98 이 방금 끈 띠를 그리기 직전(tone)이 아니라 여기서 바로 켠다 → 그 사이에 벽 목록을 읽는 R90 이 장면마다 테두리를 새로 짓지 않는다 */}}catch(e){fail(e);}return out;};}
//  방마다 다른 벽 [그림, x0,y0,x1,y1]: 이 네모 안에 선 벽 토막의 네 옆면만 그 그림으로 입힌다(윗면·길·판정은 그대로).
//   그림마다 바탕 벽 재질을 하나씩 떠서 쓰고, 영웅을 가려 비쳐 보이는 벽(엔진이 따로 뜬 재질)은 그림만 바꾼다.
const SIDE=i=>i===0||i===1||i===4||i===5;
function wallMat(r3,M,path){let e=M.get(path);if(!e){e={mat:null,map:null};M.set(path,e);const T=r3.T,W=M.of,q=pic(path),put=im=>{if(r3.disposed||r3.wallMaterial!==W)return;const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=Math.min(8,r3.renderer?.capabilities?.getMaxAnisotropy?.()||1);t.needsUpdate=true;
   const m=W.clone();m.onBeforeCompile=W.onBeforeCompile;m.customProgramCacheKey=W.customProgramCacheKey;m.map=t;r3.spatialResources?.add(t);r3.spatialResources?.add(m);e.map=t;e.mat=m;};q.ready?put(q.im):q.wait.push(put);}
 return e.mat?e:null;}
function walls(r3,z=specOf(now())){const L=z?.walls,W=r3?.wallMaterial;if(!L?.length||!W?.map||!r3.wallRows)return;let M=r3.r1740Walls;if(!M||M.of!==W){M=r3.r1740Walls=new Map();M.of=W;for(const q of L)wallMat(r3,M,q[0]);}
 for(const e of M.values())if(e.mat&&e.hex!==W.color?.getHex?.()){e.hex=W.color?.getHex?.();e.mat.color.copy(W.color);}
 for(const row of r3.wallRows.values()){const me=row.mesh,u=me?.userData,w=u?.originalWall;if(!w||u.r1740Wall===M)continue;const q=L.find(q=>w.x>=q[1]&&w.x<=q[3]&&w.y>=q[2]&&w.y<=q[4]),e=q&&wallMat(r3,M,q[0]);if(q&&!e)continue;/* 그림이 아직 안 왔으면 다음 장면에 */u.r1740Wall=M;if(!e||!Array.isArray(me.material))continue;
  if(u.occlusion54)u.occlusion54.materials.forEach((m,i)=>{if(SIDE(i)&&m){m.map=e.map;m.needsUpdate=true;}});else me.material=me.material.map((m,i)=>SIDE(i)?e.mat:m);stats.walls=(stats.walls||0)+1;}}
function flows(r3){const t=typeof time==='number'?time:0;for(const G of r3.spatialRoot?.children||[])if(G.name==='r1740-floor')for(const o of G.children)if(o.userData.r1740Flow&&o.material.map)o.material.map.offset.x=flowAt(t,o.userData.r1740Flow,!!settings?.reducedMotion);}
function cap(r,z){const c=z.cap,m=r.wallCapMaterial61;if(c==null||!m)return;m.color?.setHex?.(c);if(z.capPlain)m.map=null;m.needsUpdate=true;}
if(C?.createSpatial){const base=C.createSpatial;C.createSpatial=function(asset,art,...a){const out=base.call(this,asset,art,...a);try{const r=now(),m=r&&r.exploration?.surface?.art?.path===art?.path?rowsOf(r):null;if(m&&this.spatialRoot){const g=flat(this,m,decalsOf(r));if(g)this.spatialRoot.add(g);cap(this,m.z);}}catch(e){fail(e);}return out;};}
if(typeof document!=='undefined'&&document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
if(typeof addEventListener==='function')addEventListener('load',()=>{try{wrapProp();}catch(e){fail(e);}},{once:true});

// ---- 다른 파일이 묻는 것 --------------------------------------------------------------------------
//  visual-r92: 이 지역의 등(자리·빛 색). 그림은 조형물이 맡으므로 R92 의 일반 등불·바닥 얼룩은 쉰다. visual-r91: 일반 벽 장식을 쉰다(벽 그림에 이미 들어 있다).
const lamps=r=>{try{const m=r?rowsOf(r):null;if(!m)return null;stats.lamps=m.lamps.length;return m.lamps;}catch(e){fail(e);return null;}};
const bare=r=>{try{const z=specOf(r||now());return!!z&&!z.wallDecor;}catch(e){fail(e);return false;}};
//  terrain-readability-r323(바닥·벽 밝기 단계)이 세계를 그리기 직전에 묻는다 → 이 지역의 바닥·벽·벽 윗면 밝기·색온도(R1537 뒤로는 수묵 R1055 보다 앞에 곱해진다 → 밝기와 진한 노랑·주황만 남고 다른 색은 먹빛에 지워진다. 색은 hue 로).
//   같은 때에: 꿈에서 깬 자리(awake)는 사몽 회색(R75)을 걷고, 바깥 바닥(yard)은 가라앉히고, 살빛 바깥 무늬(R186·R188)는 먹빛으로 둔다.
const seen=new WeakMap(),off=new Map();
function yard(r3,z){const L=new Set();/* 엔진이 보임(visible)을 매 장면 되돌리므로 층(layers)으로 숨긴다. yard:0 = 바깥 바닥 판, road:0 = 옛 도로 표시(R1366 횡단보도·물웅덩이·고리, R482 다져진 길: 이 지역의 새 바닥 그림이 대신한다) */
 if(z?.yard===0)for(const e of r3.backdropRows?.values?.()||[])L.add(e.mesh||e);
 if(z?.road===0)for(const o of r3.spatialRoot?.children||[])if(/^r1366-/.test(o.name||''))o.traverse(c=>L.add(c));
 if(z?.road===0)for(const o of r3.__r204?.group?.children||[])if(o.name==='r482-trail')L.add(o);/* 옛 '다져진 길' 띠(R482): 새 길 그림과 어긋나 옆에 검은 띠로 겹쳤다 */
 if(z?.veil)for(const o of r3.spatialRoot?.children||[])if(z.veil.includes(o.name))o.traverse(c=>L.add(c));/* veil: 이 지역의 새 그림이 대신하는 옛 덧그림(맘몬 사장실의 상자 금고·쇠벽 'mammon-bossroom'). 부딪힘은 그대로 */
 for(const[o,v]of off)if(!L.has(o)||!o.parent){o.layers.mask=v;off.delete(o);}
 for(const o of L)if(o?.layers?.mask){off.set(o,o.layers.mask);o.layers.mask=0;}}
function tone(r3){try{const r=now(),m=r?rowsOf(r):null;yard(r3,m?.z);if(!m)return null;const z=m.z;roof(r3,r);if(z.walls)walls(r3,z);if(z.flow)flows(r3);if(z.split)splitWalls(r3,z.split);
 if(z.awake)for(const M of[r3.floorRows,r3.wallRows,r3.backdropRows])for(const e of M?.values?.()||[]){const o=e.mesh||e;for(const q of Array.isArray(o.material)?o.material:[o.material]){const u=q&&r3.renderer?.properties?.get?.(q)?.uniforms?.samongToneR75;if(u)u.value=0;}}
 if(z.yard!=null){const b=r3.backgroundMaterial;if(z.yard&&b?.color&&seen.get(b)!==b.map){seen.set(b,b.map);b.color.setScalar(z.yard);}
  for(const o of r3.spatialRoot?.children||[])if(/^r18[68]-/.test(o.name||'')&&o.material?.map){o.material.color.setRGB(.05,.05,.06);}}
 return z.tone||null;}catch(e){fail(e);return null;}}
//  ink-wash-r1055 가 묻는다: 이 지역의 옅은 물감 [r,g,b](밝기 가중 합 약 1). 위의 tone 은 수묵보다 앞이라 색이 지워지고, 이 값은 수묵 뒤에 곱해진다.
//  R3615: 새 3D 소품에 곱할 지역 빛깔 — 바닥 빛깔의 절반(HALF 제곱). 소품이 아니거나 옛 그림이면 null.
const HALF=.55,tints=new WeakMap();
const propHue=key=>{if(typeof key!=='string'||!key.includes('r1740:'))return null;/* key = 그리기 줄 열쇠(기록기가 주인의 id 를 버린다) */try{const r=now(),z=r&&rowsOf(r)?specOf(r):null;if(!z?.hue)return null;const m=rowsOf(r);if(m.fresh===undefined)m.fresh=m.rows.some(p=>p.cast);if(!m.fresh)return null;let q=tints.get(z);if(!q)tints.set(z,q=z.hue.map(v=>Math.max(.2,v)**HALF));return q;}catch(e){fail(e);return null;}};
const hue=()=>{try{const r=now(),z=r&&rowsOf(r)?specOf(r):null;return z?.hue||null;}catch(e){fail(e);return null;}};
//  world-tiles-r118 의 문틀 훅이 맨 먼저 묻는다: 문설주·상인방 그림. 문은 2D 로 그려져 수묵·지역 빛깔을 안 거치므로, 벽 그림 한 자리를 벽과 같은 차례(지역 밝기 → 수묵 → 지역 빛깔)로 미리 칠해 굽는다.
// 바깥 지역(흙 언덕·숲·마을)은 벽 그림이 땅 무늬라, 그것으로 구우면 문이 단색 판에 오려 붙은 것처럼 보였다 → 어두운 나무 기둥 결에 지역 빛깔만 옅게(OUTHUE) 얹는다.
const POSTS={has:k=>!!D.look[k]?.post/* 자료 look 의 post = 기둥 그림 */},OUTHUE=.18,WOOD=[1.1,.94,.74];
const frames=new Map(),LIT=.8;/* 벽에 드는 등불·주변 빛의 평균 */
function frame(r){const k=r?keyOf(r):null,z=r?specOf(r):null,L=k&&D.look[k];if(!z||!L?.file||!String(L.dir||'').includes('/r1740/'))return null;const post=POSTS.has(k),path=post?L.post:L.dir+L.file+'.webp',image=typeof readyImage==='function'&&readyImage(path)?.image;if(!image)return null;
 const I=window.__STORYWORLD_INK_WASH_R1055__,p=I?.prefs?.(),ink=!!I?.tone&&p?.mode!=='off',id=k+'|'+(ink?p?.style:'-');let c=frames.get(id);if(!c){c=post?bakeFrame(image,[0,0,768,330],null,WOOD.map((w,i)=>w*(z.hue?.[i]??1)**OUTHUE),ink?I.tone:null):bakeFrame(image,L.frame||[1024,40,1024,440],z.tone?.wall,z.hue,ink?I.tone:null);c.__storyworldStaticSource=Object.freeze({path:path+'#r1740-door-frame:'+id,immutable:true});frames.set(id,c);if(frames.size>6)frames.delete(frames.keys().next().value);}
 return{path,rect:[0,0,c.width,c.height],tint:0xffffff,image:c};}
function bakeFrame(image,cut,wall,h,ink){const W=384,H=165,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,...cut,0,0,W,H);const m=g.getImageData(0,0,W,H),d=m.data,lum=q=>{let s=0;for(let i=0;i<q.length;i+=4)s+=q[i]*.3+q[i+1]*.59+q[i+2]*.11;return s*4/q.length;};
 /* 뜬 자리가 벽 전체보다 어둡거나 밝으면 벽 평균 밝기로 맞춘다 */const s=document.createElement('canvas');s.width=64;s.height=32;const q=s.getContext('2d',{willReadFrequently:true});q.drawImage(image,0,0,64,32);const fit=Math.max(.7,Math.min(1.7,(lum(q.getImageData(0,0,64,32).data)+4)/(lum(d)+4))),w=[0,1,2].map(i=>Math.max(0,wall?.[i]??1)**(1/2.2)*LIT*fit/255);
 for(let i=0;i<d.length;i+=4){let v=[d[i]*w[0],d[i+1]*w[1],d[i+2]*w[2]];if(ink)v=ink(v,'full');for(let j=0;j<3;j++)d[i+j]=Math.round(255*Math.min(1,v[j]*(h?.[j]??1)));d[i+3]=255;}g.putImageData(m,0,0);return c;}
//  dark-r123(붉은 횃불·피빛 가장자리)·samong-mood-r123 이 묻는다: 이 자리가 낮의 현실인가.
const day=r=>{try{const z=specOf(r||now());return!!z?.day;}catch(e){fail(e);return false;}};
//  samong-mood-r123: 이 구역이 고른 분위기(없으면 그 장의 분위기).
const mood=id=>prefs.on?D.zone[id]?.mood||null:null;
//  light-atmos-r300: 불빛 웅덩이 자리(벽을 따라 9칸마다 놓던 벽 횃불 대신 이 지역의 등)와 안개·먼지.
const pools=r=>{const l=lamps(r);if(l&&specOf(r)?.pools===0)return[];return l?l.map(p=>({x:p.x,y:p.y,r:3,prop:true})):null;};
const air=r=>{try{const z=specOf(r||now());return z?.air||null;}catch(e){fail(e);return null;}};
//  doors-theme-r832(진행 문의 문짝 그림)이 묻는다 → 이 지역 장면에서 온 정면 쌍문 한 장(1024×704). 없으면 예전 문짝 규칙.
const door=r=>{try{return prefs.on&&r?.id&&D.zone[r.id]?.door||null;}catch(e){fail(e);return null;}};
const device=id=>{const d=prefs.on?D.device[id]:null;return d?{...d}:null;};
//  맘몬의 금고(ep1b06): 이 지역의 새 그림이 있으면 옛 축소판 덧칠(mammon-miniature-pilot, 벽·바닥 색과 액자)은 쉰다. 끄면 예전 그대로 돌아온다.
function pilot(){try{window.__STORYWORLD_MAMMON_MINIATURE_PILOT__?.set?.(!(prefs.on&&D.zone.ep1b06));}catch(e){fail(e);}}
pilot();
function set(o){if(o&&typeof o.on==='boolean')prefs.on=o.on;if(o&&typeof o.seats==='boolean'&&o.seats!==(prefs.seats!==false)){prefs.seats=o.seats;memo=new WeakMap();}pilot();try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
// R3605: 새 에피소드 묶음은 여기로만 붙인다. 이미 있는 지역·그림 이름과 겹치거나 모양이 틀리면 아무것도 바꾸지 않고 거절한다(옛 묶음의 register 는 그대로).
const episodeIds=new Set(),safeKey=k=>typeof k==='string'&&k.length>0&&!['__proto__','prototype','constructor'].includes(k);
const isRecord=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
function registerEpisode(p){
 const bad=reason=>({ok:false,reason});
 if(!isRecord(p)||p.coreVersion!=='1.0'||typeof p.episodeId!=='string'||! /^[a-z0-9][a-z0-9_-]{2,63}$/.test(p.episodeId)||episodeIds.has(p.episodeId))return bad('episode-id-or-version');
 const src=p.storySetR1740;
 // Work on a fresh JSON snapshot before touching D. Never allow inherited/duplicate keys.
 let k;try{k=JSON.parse(JSON.stringify(src));}catch(_){return bad('non-json');}
 // Validate the snapshot actually consumed by merge (including omitted JSON properties).
 if(!isRecord(k)||!isRecord(k.zone)||!Object.keys(k.zone).length)return bad('missing-zones');
 for(const [section,rows] of Object.entries(k)){
  if(!Object.hasOwn(D,section)||!isRecord(rows))return bad('section:'+section);
  if(!isRecord(D[section])||(!Object.isExtensible(D[section])&&Object.keys(rows).length))return bad('locked:'+section);
  for(const id of Object.keys(rows))if(!safeKey(id)||id in D[section])return bad('collision:'+section+':'+id);
 }
 const has=(s,id)=>safeKey(id)&&(Object.hasOwn(D[s],id)||Object.hasOwn(k[s]||{},id));
 const atlasPath=v=>typeof v==='string'&&v.startsWith('assets/')&&!v.includes('..')&&!v.includes('\\')&&/^[\w./-]+\.webp$/i.test(v);
 // row, nearOf, hideOf and flat consume nested tuples, not just arrays.
 const num=Number.isFinite,arr=Array.isArray,vec=(v,n)=>arr(v)&&v.length===n&&v.every(num);
 const each=(v,test)=>v===undefined||arr(v)&&v.every(test);
 const light=v=>arr(v)&&num(v[0])&&num(v[1])&&typeof v[2]==='string'&&vec(v[3],3);
 // nearOf iterates integer cells with a stride of 4096. Reject non-advancing
 // coordinates and unbounded boxes before the first spatial query.
 const coord=x=>num(x)&&Math.abs(x)<4096;
 const rect=v=>arr(v)&&v.length>=4&&v.slice(0,4).every(coord)&&v[0]<=v[2]&&v[1]<=v[3];
 const indexBox=v=>rect(v)&&(v[2]-v[0]+4)*(v[3]-v[1]+4)<=65536;
 const points=v=>arr(v)&&v.length>=4&&v.length%2===0&&v.every(num);
 const strip=v=>arr(v)&&vec(v.slice(0,3),3)&&points(v[3]);
 const texture=v=>arr(v)&&atlasPath(v[0])&&vec(v.slice(1,5),4);
 const opt=o=>o==null||isRecord(o)&&['l','up','a'].every(f=>o[f]==null||num(o[f]));
 for(const [id,a] of Object.entries(k.atlas||{}))if(!Array.isArray(a)||!atlasPath(a[0])||a.length<4||a.slice(1,4).some(x=>!(Number.isFinite(x)&&x>0)))return bad('atlas:'+id);
 for(const [id,a] of Object.entries(k.art||{})){
  if(!Array.isArray(a)||!has('atlas',a[0])||a.length<7||a.slice(1,7).some(x=>!Number.isFinite(x))||a[1]<0||a[2]<0||a[3]<=0||a[4]<=0)return bad('art:'+id);
  if(a[7]!=null&&!each(a[7],indexBox))return bad('art-foot:'+id);
  if(a[9]!=null&&a[9]!==0&&(!vec(a[9],2)||!Number.isInteger(a[9][0])||a[9][0]<1||a[9][1]<=0))return bad('art-animation:'+id);
  if(a[10]!=null&&a[10]!==0&&!light(a[10]))return bad('art-light:'+id);
  if(a[11]!=null&&!vec(a[11],2))return bad('art-corner:'+id);
  const im=(k.atlas||{})[a[0]]||D.atlas[a[0]];if(a[1]+a[3]*(a[9]?.[0]??1)>im[1]||a[2]+a[4]>im[2])return bad('art-bounds:'+id);
 }
 for(const [id,z] of Object.entries(k.zone)){
  if(!isRecord(z)||z.props!==undefined&&!Array.isArray(z.props))return bad('zone:'+id);
  for(const q of z.props||[])if(!Array.isArray(q)||!has('art',q[0])||!coord(q[1])||!coord(q[2])||!opt(q[3]))return bad('prop:'+id);
  if(!each(z.keep,v=>typeof v==='string')||!each(z.hide,v=>typeof v==='string'))return bad('hide:'+id);
  if(!each(z.lights,light)||!each(z.solid,indexBox)||!each(z.shade,rect))return bad('geometry:'+id);
  if(!each(z.open,rect)||z.apron!=null&&!rect(z.apron))return bad('roof:'+id);
  if(!each(z.line,strip)||!each(z.beam,strip)||!each(z.walls,texture))return bad('surface:'+id);
  if(!each(z.flow,v=>arr(v)&&atlasPath(v[0])&&strip(v.slice(1))))return bad('flow:'+id);
  if(!each(z.decal,v=>texture(v)&&(!v[5]||isRecord(v[5])&&(!v[5].win||vec(v[5].win,4))&&(!v[5].rep||vec(v[5].rep,2)))))return bad('decal:'+id);
  if(z.split&&(!num(z.split.x)||!vec(z.split.a,3)||!vec(z.split.b,3))||z.wash&&!vec(z.wash,3))return bad('split:'+id);
  if(z.swap&&(!isRecord(z.swap)||Object.values(z.swap).some(v=>arr(v)?!has('art',v[0])||!opt(v[1]):!has('art',v))))return bad('swap:'+id);
  const seat=k.seat?.[id];
  if(seat!==undefined&&(!isRecord(seat)||Object.entries(seat).some(([i,t])=>!Object.hasOwn(z.props||[],i)||!/^\d+$/.test(i)||t!==0&&!(arr(t)&&coord(t[0])&&coord(t[1])))))return bad('seat:'+id);
 }
 for(const section of ['look','device','seat'])for(const id of Object.keys(k[section]||{}))if(!Object.hasOwn(k.zone,id)||!isRecord(k[section][id]))return bad('orphan:'+section+':'+id);
 // Other episode domains (narrative triggers, boss attacks, rewards) require their own vetted loader.
 for(const field of ['narrativeTriggers','bossIdentity','bossSceneR2951','bossSceneAttackR3050','rewards','codexEntries'])
  if(p[field]!=null&&(typeof p[field]!=='object'||Object.keys(p[field]).length))return bad('unsupported-domain:'+field);
 merge(k);memo=new WeakMap();looks();pilot();episodeIds.add(p.episodeId);
 return {ok:true,episodeId:p.episodeId,zones:Object.keys(k.zone)};
}
window.__STORYWORLD_STORY_SET_R1740__=Object.freeze({revision:REV,data:D,specOf,rowsOf,hideOf,keyOf,hit,lamps,bare,tone,hue,propHue,frame,walls,roofs:ROOFS,apronOf,dusk,casts,cutOut,decalsOf,ribbon,trim,flat,splitAt,splitOn,pic,flowAt,shadeOf:(R,A,soft)=>shade(null,R,A,soft),day,mood,pools,air,device,door,set,prefs:()=>({...prefs}),register:k=>{merge(k);memo=new WeakMap();looks();pilot();},registerEpisode,
 inspect:()=>{const r=now(),m=r?rowsOf(r):null;return{revision:REV,prefs:{...prefs},stats:{...stats},lastError,zone:keyOf(r),placed:m?m.rows.length:0,boxes:m?m.boxes.length:0,lamps:m?m.lamps.length:0};}});
})();
