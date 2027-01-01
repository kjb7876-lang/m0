/* R3300 지형에 막히지 않는 길 찾기 — 사용자 2026-12-27 "보스및 일반몹 ai, 플레이어 길찾기 ai 특히 지형에 막혀서 움직임제한되는거 이거 개선상향해줘".
 *  진짜 엔진으로 재니(qa/r3300/nav-census.cjs) 벽 너머 영웅을 쫓는 적 셋 중 하나가 제때 오지 못했다. 까닭:
 *   · 걸음(moveActor)은 본편에서 몸 + .14 로 벽을 재는데(R52·R54), 길 찾기와 '곧게 갈 수 있나'(clearPath3)는 몸 크기로만 쟀다 → 지날 수 없는 모서리로 길을 냈다.
 *   · 온 지역의 적이 0.25초에 두 번만 길을 물을 수 있었고(R74), 차례가 밀려 받은 빈 길을 R272 가 '길 없음'으로 1.5초 기억했다 → 적이 던진 길 찾기의 60%가 빈 길이었다.
 *   · 엔진 길 찾기는 선 칸이나 도착 칸의 가운데가 막혀 있으면 바로 포기한다 → 벽에 붙은 영웅에게는 길이 없었다.
 *   · 벽을 누르면 이동 자체를 거절했다.
 *  고침: 반 칸 격자를 진짜 걸음 반지름으로 재고, 영웅에서 거꾸로 퍼지는 남은 거리(흐름) 하나를 모든 적이 함께 쓴다. 물을 때마다 필요한 만큼만 더 퍼뜨린다.
 *   곧게 갈 수 있으면 예전처럼 곧장 간다. 영웅이 아닌 곳(제자리·둘러설 자리)으로 갈 때는 같은 격자에서 A* 로 찾는다. 모두 걸어서만 간다(순간이동 없음).
 *   영웅: 막힌 곳을 누르면 가장 가까운 설 자리로 간다. 선 칸 가운데가 막혀 엔진이 포기한 길은 같은 격자에서 다시 찾는다. 정말 길이 없으면(닫힌 문) 예전처럼 빈 길이다.
 *  속도·체력·피해·쿨다운·벽 판정·맵·그림은 그대로. 끄기: localStorage 'storyworld.r3300.nav' {"on":false} (부분: mob·hero). */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_NAV_R3300__)return;
const REV='R3300-terrain-nav-1',KEY='storyworld.r3300.nav',prefs={on:true,mob:true,hero:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');for(const k of Object.keys(prefs))if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
const stats={asked:0,direct:0,flow:0,search:0,fields:0,popped:0,unreachable:0,waited:0,nudged:0,wary:0,gaveWay:0,snapped:0,heroFound:0,wiped:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const fin=Number.isFinite,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>typeof time==='number'&&fin(time)?time:0;
const here=()=>typeof room!=='undefined'&&room?room:null,hero=()=>typeof player!=='undefined'&&player&&fin(player.x+player.y)?player:null;

// ── 몸 ── 걸음이 실제로 쓰는 반지름
function radius(e){const p=hero();if(e===p)return .27;const r=here(),b=Number(e?.combatProfile?.bodyBlock?.r)||.28,N=window.__STORYWORLD_HOSPITAL_NAV_R52__,C=window.__STORYWORLD_STORY_COMBAT_R54__;
 const v=G(()=>N&&N.hospital(r)?N.radius(e):C&&C.extended(r,e)?C.radius(e):b,b);return fin(v)&&v>=b?v:b;}
const classOf=r=>Math.ceil(r*50-1e-6)/50;

// ── 격자 ── 4분의 1칸마다 막힘을 기억하고(0 모름, 1 빔, 2 막힘), 반 칸마다 마디를 둔다
const STEP=2,DIRS=[[2,0,5],[-2,0,5],[0,2,5],[0,-2,5],[2,2,7],[2,-2,7],[-2,2,7],[-2,-2,7]];
let store=null;
/* R4076: 상태가 없는 곳(이야기 앞쪽·무한생존·사몽 모두)에서 .phase 를 읽어 예외를 던지고 삼키던 것 → ?. 예외 하나가 부른 줄을 모두 적느라 약 .1ms 이고 셈마다 두 번이었다. 답은 같다 */
const stateOf=r=>[G(()=>window.__STORYWORLD_WORLD_R74__.generation(),0),G(()=>window.__STORYWORLD_WORLD_COMBAT_R78__.state(r)?.phase,''),G(()=>window.__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__.inspect().state?.phase,''),r.engaged?1:0].join(':');
function open(r){const L=r.exploration||null,t=T();if(store&&store.room===r&&store.layout===L){if(t!==store.keyAt){store.keyAt=t;const k=stateOf(r);if(k!==store.key){store.key=k;wipe();}}return store;}
 const b=L?.bounds,n=typeof N==='number'?N:30,x0=Math.floor(b?b[0]:0)*4,y0=Math.floor(b?b[1]:0)*4,w=Math.ceil(b?b[2]:n)*4-x0+1,h=Math.ceil(b?b[3]:n)*4-y0+1;
 return store=w>0&&h>0&&w*h<4e6?{room:r,layout:L,key:stateOf(r),keyAt:t,x0,y0,w,h,grids:new Map(),scan:0,wave:0}:{room:r,layout:L,key:'',keyAt:t,x0,y0,w:0,h:0,grids:new Map(),scan:0,wave:0};}
function wipe(){for(const g of store.grids.values()){g.cell.fill(0);g.field=null;}store.wave++;stats.wiped++;}
function gridOf(S,rad){const c=classOf(rad);let g=S.grids.get(c);if(!g){if(S.grids.size>=8)S.grids.delete(S.grids.keys().next().value);S.grids.set(c,g={r:c,cell:new Uint8Array(S.w*S.h),field:null});}return g;}
function free(S,g,i,j){if(i<0||j<0||i>=S.w||j>=S.h)return false;const k=i+j*S.w,v=g.cell[k];if(v)return v===1;probes++;const b=blocked((i+S.x0)/4,(j+S.y0)/4,g.r,S.room);g.cell[k]=b?2:1;return !b;}
/* 이웃 마디로 갈 수 있는가: 가운데 점과, 비스듬하면 양 옆 마디까지 */
function link(S,g,i,j,d){const a=i+d[0],b=j+d[1];if(!free(S,g,a,b)||!free(S,g,i+d[0]/2,j+d[1]/2))return false;return d[2]===5||free(S,g,a,j)&&free(S,g,i,b);}
/* 벽에 바짝 붙은 마디는 조금 비싸다: 모서리를 스치지 않고 돈다 */
const tight=(S,g,i,j)=>free(S,g,i+1,j)&&free(S,g,i-1,j)&&free(S,g,i,j+1)&&free(S,g,i,j-1)?0:2;
function clear(ax,ay,bx,by,r,R,cut=0){const l=Math.hypot(bx-ax,by-ay),m=l-cut;if(m<=0)return true;const n=Math.max(1,Math.ceil(m/.15)),k=m/l;for(let i=1;i<=n;i++)if(blocked(ax+(bx-ax)*k*i/n,ay+(by-ay)*k*i/n,r,R))return false;return true;}
/* 점 둘레의 설 수 있는 마디: [i,j,거리]. 밀려서 벽에 살짝 겹쳐 있으면 몸을 줄여 이어 본다 */
function around(S,g,x,y,span=2){const ci=Math.round((x*4-S.x0)/STEP)*STEP,cj=Math.round((y*4-S.y0)/STEP)*STEP,L=[];for(let di=-span*STEP;di<=span*STEP;di+=STEP)for(let dj=-span*STEP;dj<=span*STEP;dj+=STEP){const i=ci+di,j=cj+dj;if(free(S,g,i,j))L.push([i,j,Math.hypot((i+S.x0)/4-x,(j+S.y0)/4-y)]);}
 L.sort((a,b)=>a[2]-b[2]);const inWall=blocked(x,y,g.r,S.room),r=inWall?Math.max(.1,g.r-.16):g.r,o=[];for(const c of L){if(o.length>=5||o.length&&c[2]>o[0][2]+.6)break;if(clear(x,y,(c[0]+S.x0)/4,(c[1]+S.y0)/4,r,S.room))o.push(c);}return o;}

// ── 흐름 ── 영웅에서 거꾸로 퍼지는 남은 거리. 끝까지 한 번에 풀지 않고, 묻는 마디에 닿을 때까지만 이어서 퍼뜨린다
const FAR=300/* 30칸 */,POPS=1400;let pops=0;
/* 처음 가 보는 곳에서는 칸마다 벽을 새로 재야 해서 한 장면에 몰리면 멈칫한다 → 한 장면에 새로 재는 칸을 묶고, 나머지는 다음 장면에 잇는다 */
const PROBES=700;let probes=0,frameT=-1;const frame=()=>{const t=T();if(frameT!==t){frameT=t;pops=probes=0;}},spent=()=>probes>=PROBES;
function fieldFor(S,g,h){const t=T(),f=g.field;frame();if(f&&f.wave===S.wave&&t>=f.at){const m=Math.hypot(h.x-f.x,h.y-f.y);if(m<.6||m<2&&t-f.at<.18)return f;}
 const n=S.w*S.h,o=f&&f.d.length===n?f:{d:new Uint16Array(n)};o.d.fill(65535);o.at=t;o.x=h.x;o.y=h.y;o.wave=S.wave;o.q=[];o.n=0;o.done=false;stats.fields++;
 /* 큰 몸은 벽에 붙은 영웅 자리에 설 수 없다 → 영웅이 보이는 가장 가까운 마디들에서 퍼뜨린다 */
 const ci=Math.round((h.x*4-S.x0)/STEP)*STEP,cj=Math.round((h.y*4-S.y0)/STEP)*STEP;let got=0;for(let ring=0;ring<=4&&(!got||ring<=2);ring++)for(let di=-ring;di<=ring;di++)for(let dj=-ring;dj<=ring;dj++){if(Math.max(Math.abs(di),Math.abs(dj))!==ring)continue;const i=ci+di*STEP,j=cj+dj*STEP;if(!free(S,g,i,j))continue;const x=(i+S.x0)/4,y=(j+S.y0)/4,l=Math.hypot(x-h.x,y-h.y);if(!clear(h.x,h.y,x,y,.12,S.room))continue;got++;push(o,i+j*S.w,Math.round(l*10));}
 g.field=o;return o;}
function push(o,k,d){if(d>=o.d[k]||d>FAR)return;o.d[k]=d;(o.q[d]||(o.q[d]=[])).push(k);}
/* k 마디의 남은 거리가 굳을 때까지 퍼뜨린다. true 굳음, false 닿지 않음, null 이번 장면 몫을 다 씀 */
function settle(S,g,o,k){while(o.d[k]>=o.n){if(o.done)return false;const l=o.q[o.n];if(!l||!l.length){if(++o.n>FAR||o.n>=o.q.length){o.done=true;}continue;}if(pops>=POPS||spent())return null;
  const c=l.pop();if(o.d[c]!==o.n)continue;pops++;stats.popped++;const i=c%S.w,j=(c-i)/S.w,b=o.n+tight(S,g,i,j);for(const d of DIRS){const a=c+d[0]+d[1]*S.w;if(b+d[2]<o.d[a]&&link(S,g,i,j,d))push(o,a,b+d[2]);}}
 return true;}
/* e 가 다음에 디딜 곳. {x,y} / false 길 없음 / null 다음 장면에 */
function follow(S,g,e,h,near){const o=fieldFor(S,g,h),L=around(S,g,e.x,e.y);let b=null,v=Infinity,wait=false;for(const c of L){const k=c[0]+c[1]*S.w,s=settle(S,g,o,k);if(s===null){wait=true;break;}if(!s)continue;const w=o.d[k]+c[2]*10;if(w<v){v=w;b=c;}}
 if(!b)return wait?null:false;const s=mem(e);s.left=v/10;let i=b[0],j=b[1];const way=[[i,j]];for(let n=0;n<9;n++){let q=null,w=o.d[i+j*S.w];for(const d of DIRS){const k=i+d[0]+(j+d[1])*S.w;if(i+d[0]<0||j+d[1]<0||i+d[0]>=S.w||j+d[1]>=S.h)continue;if(o.d[k]<w&&link(S,g,i,j,d)){w=o.d[k];q=d;}}if(!q)break;i+=q[0];j+=q[1];way.push([i,j]);}
 return pull(S,g,e,way.map(c=>({x:(c[0]+S.x0)/4,y:(c[1]+S.y0)/4})),near);}
/* 줄 당기기: 곧게 갈 수 있는 가장 먼 마디. near 면 바로 앞 마디만 */
function pull(S,g,e,way,near){let p=way[0];if(near)return Math.hypot(p.x-e.x,p.y-e.y)>.12||!way[1]?p:way[1];let lo=0,hi=way.length-1;if(hi>0&&clear(e.x,e.y,way[hi].x,way[hi].y,g.r,S.room))return way[hi];while(hi-lo>1){const m=(lo+hi)>>1;if(clear(e.x,e.y,way[m].x,way[m].y,g.r,S.room))lo=m;else hi=m;}return Math.hypot(way[lo].x-e.x,way[lo].y-e.y)>.12?way[lo]:way[Math.min(way.length-1,lo+1)];}

// ── 두 점 사이 ── 같은 격자의 A*. 길이 없으면 [], 도착점이 막혀 있으면 snap 칸 안의 가장 가까운 마디까지
let heap=[];
const up=n=>{let i=heap.length;heap.push(n);while(i){const p=(i-1)>>1;if(heap[p][0]<=n[0])break;heap[i]=heap[p];i=p;}heap[i]=n;};
const down=()=>{const top=heap[0],n=heap.pop(),l=heap.length;if(l){let i=0;for(;;){let c=2*i+1;if(c>=l)break;if(c+1<l&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=n[0])break;heap[i]=heap[c];i=c;}heap[i]=n;}return top;};
function search(S,rad,from,to,snap=0,limit=9000,share=false){if(share){frame();if(spent())return null;}const g=gridOf(S,rad),A=around(S,g,from.x,from.y);if(!A.length)return[];const stand=!blocked(to.x,to.y,g.r,S.room);let B=stand?around(S,g,to.x,to.y):[];
 if(!B.length&&snap>0){const ci=Math.round((to.x*4-S.x0)/STEP)*STEP,cj=Math.round((to.y*4-S.y0)/STEP)*STEP,m=Math.ceil(snap*4/STEP);for(let di=-m;di<=m;di++)for(let dj=-m;dj<=m;dj++){const i=ci+di*STEP,j=cj+dj*STEP,l=Math.hypot((i+S.x0)/4-to.x,(j+S.y0)/4-to.y);if(l<=snap&&free(S,g,i,j))B.push([i,j,l]);}B.sort((a,b)=>a[2]-b[2]);B=B.slice(0,6);}
 if(!B.length)return[];const goal=new Map(B.map(c=>[c[0]+c[1]*S.w,c[2]*10*(stand?1:3)])),tx=B[0][0],ty=B[0][1],W=S.w,cost=new Map(),prev=new Map(),shut=new Set();heap=[];
 const H=(i,j)=>{const a=Math.abs(i-tx),b=Math.abs(j-ty);return Math.max(0,(Math.max(a,b)*5+Math.min(a,b)*2)/2-12);};for(const c of A){const k=c[0]+c[1]*W,d=c[2]*10;cost.set(k,d);up([d+H(c[0],c[1]),k,d]);}
 let n=0,end=null;while(heap.length&&n++<limit){if(share&&spent())return null;/* 잰 칸은 남으므로 다음 장면에 거의 공짜로 여기까지 온다 */const [,k,d]=down();if(k<0){end=-k-1;break;}if(shut.has(k)||d!==cost.get(k))continue;shut.add(k);const i=k%W,j=(k-i)/W;if(goal.has(k))up([d+goal.get(k),-k-1,d]);const b=d+tight(S,g,i,j);for(const q of DIRS){const a=k+q[0]+q[1]*W;if(shut.has(a))continue;const c=b+q[2];if(c<(cost.get(a)??Infinity)&&link(S,g,i,j,q)){cost.set(a,c);prev.set(a,k);up([c+H(i+q[0],j+q[1]),a,c]);}}}
 stats.search++;if(end===null)return[];const way=[];for(let k=end;k!==undefined;k=prev.get(k)){const i=k%W;way.unshift({x:(i+S.x0)/4,y:((k-i)/W+S.y0)/4});}if(stand&&goal.get(end)>0)way.push({x:to.x,y:to.y});
 const out=[];let p=from,i=0;const thin=blocked(from.x,from.y,g.r,S.room)?Math.max(.1,g.r-.16):g.r;while(i<way.length){let j=i;while(j+1<way.length&&j-i<14&&clear(p.x,p.y,way[j+1].x,way[j+1].y,p===from?thin:g.r,S.room))j++;out.push(way[j]);p=way[j];i=j+1;}return out;}

// ── 적의 걸음 ── 엔진 moveAI3 가 묻는다
const M=new WeakMap();let seed=0;const mem=e=>{let s=M.get(e);if(!s)M.set(e,s={j:(seed++*.618)%1,dAt:-1,direct:true,gx:0,gy:0,way:null,until:-1,path:null,pAt:-9,none:-1,x:e.x,y:e.y,mvAt:-1,near:-1,left:null,see:true,sAt:-1,last:-9});return s;};
let budget=0,budT=-1;
/* R3313: 영웅이 달리는 동안 벽 뒤로 잠깐 가려지면 가까운 길이 반대쪽으로 바뀌곤 한다. 곧바로 따르면 반 걸음 갔다가 영웅이 다시 보이는 순간 되돌아온다
 * → 방금(2.5초 안) 걸은 쪽과 반대로 돌라는 길은 .4초 서서 지켜본 뒤에 따른다. 1초 넘게 계속 달리는 영웅에게만 그렇게 한다: 달리다 멈추는 영웅에게는 늦게 돌아서는 바람에 오히려 두 번 되돌아섰다(qa/r2440 dist03 12 → 18번) */
const WARY=.4,LONG=1,longRun=()=>G(()=>window.__STORYWORLD_MOB_AI_R2440__.flow().run,0)>LONG;
function wary(e,s,t){const g=s.go;if(!g||t-s.goAt>2.5||!longRun())return false;const dx=s.way.x-e.x,dy=s.way.y-e.y,l=Math.hypot(dx,dy);if(l<1e-4||(dx*g[0]+dy*g[1])/l>-.34)return false;
 if(!(t-s.turnTo<.2&&t>=s.turnTo))s.turnAt=t;s.turnTo=t;if(t-s.turnAt>=WARY)return false;s.mvAt=t;stats.wary++;return true;}
function next(e,goal){if(!prefs.on||!prefs.mob||!e||!goal||!fin(goal.x+goal.y)||!fin(e.x+e.y))return null;const r=here(),h=hero();if(!r||typeof blocked!=='function')return null;
 /* 영웅 곁에서 옆자리로 돌아 드는 걸음(R1685 등)은 벽을 도는 길이 아니다: 영웅이 보이고 4.5칸 안이면 엔진에 맡긴다. 여기서 맡으면 옆자리 대신 영웅에게 곧장 붙어 큰 몸이 영웅을 가렸다 */
 if(h){const q=Math.hypot(goal.x-h.x,goal.y-h.y);if(q>.3&&q<=3&&Math.hypot(e.x-h.x,e.y-h.y)<4.5&&sees(e)){const m=M.get(e);if(m){m.way=m.path=null;m.direct=true;m.dAt=-1;}return null;}}
 try{const S=open(r);if(!S.w)return null;stats.asked++;const t=T(),s=mem(e);if(t<s.last||s.room!==r){s.room=r;s.dAt=s.until=s.none=s.near=s.sAt=-1;s.pAt=-9;s.way=s.path=null;s.x=e.x;s.y=e.y;s.mvAt=t;}
  if(t-s.last>.3){s.x=e.x;s.y=e.y;s.mvAt=t;}s.last=t;
  /* 걸으라는데 .5초 동안 .12칸도 못 갔으면: 둘레를 새로 재고, 줄을 당기지 않고 바로 앞 마디부터 디딘다 */
  if(Math.hypot(e.x-s.x,e.y-s.y)>.12){s.x=e.x;s.y=e.y;s.mvAt=t;}const rad=s.rad!==undefined&&s.radOf===e.combatProfile?s.rad:(s.radOf=e.combatProfile,s.rad=radius(e)),g=gridOf(S,rad);
  /* 방금 걸은 쪽 */if(!fin(s.lx)||t<s.goAt||Math.hypot(e.x-s.lx,e.y-s.ly)>1){s.lx=e.x;s.ly=e.y;s.go=null;s.goAt=t;}else{const l=Math.hypot(e.x-s.lx,e.y-s.ly);if(l>.12){s.go=[(e.x-s.lx)/l,(e.y-s.ly)/l];s.goAt=t;s.lx=e.x;s.ly=e.y;}}
  if(t-s.mvAt>.5){s.mvAt=t;s.near=t+.8;s.until=s.dAt=-1;s.path=null;forget(S,g,e.x,e.y);stats.nudged++;}
  const onHero=!!h&&Math.hypot(goal.x-h.x,goal.y-h.y)<=1.7,cut=onHero?Math.max(.35,Math.min(1,(Number(e.combatProfile?.attackShape?.range)||1.2)*.6)):.05;
  if(t>=s.dAt||Math.hypot(goal.x-s.gx,goal.y-s.gy)>.45){s.direct=t>=s.near&&clear(e.x,e.y,goal.x,goal.y,g.r,r,cut);s.dAt=t+.1+s.j*.05;s.gx=goal.x;s.gy=goal.y;}
  if(s.direct){s.way=null;s.path=null;e.nav=[];stats.direct++;return goal;}
  if(s.way&&t<s.until&&Math.hypot(s.way.x-e.x,s.way.y-e.y)>.14){e.nav=[s.way];return onHero&&wary(e,s,t)?{x:e.x,y:e.y}:s.way;}
  if(t<s.none)return null;let w;
  if(onHero){w=follow(S,g,e,h,t<s.near);if(w)stats.flow++;}
  else{while(s.path&&s.path.length&&Math.hypot(s.path[0].x-e.x,s.path[0].y-e.y)<.2)s.path.shift();
   if(s.path&&!s.path.length&&t-s.pAt<=1.2&&Math.hypot(goal.x-s.px,goal.y-s.py)<=.6){s.none=t+.7+s.j*.3;s.way=null;return null;}/* 갈 수 있는 끝까지 왔다: 그 마디에서 떨지 않는다 */
   if(!s.path||!s.path.length||t-s.pAt>1.2||Math.hypot(goal.x-s.px,goal.y-s.py)>.6){if(budT!==t){budT=t;budget=2;}if(budget>0){budget--;const q=search(S,rad,e,goal,1.2,2600,true);if(q){s.path=q;s.pAt=t;s.px=goal.x;s.py=goal.y;}else{s.path=null;w=null;}}else w=null;}
   if(s.path&&s.path.length)w=s.path[0];else if(w!==null)w=false;}
  if(w===null){stats.waited++;e.nav=s.way?[s.way]:[];return s.way||goal;}/* 답을 기다리는 몇 장면은 하던 대로 걷는다 */
  if(!w){s.none=t+.7+s.j*.3;s.way=null;stats.unreachable++;return null;}
  s.way={x:w.x,y:w.y};s.until=t+.22+s.j*.12;e.nav=[s.way];return onHero&&wary(e,s,t)?{x:e.x,y:e.y}:s.way;
 }catch(x){fail(x);return null;}}
/* 둘레 m 칸(4분의 1)에서 기억한 막힘을 다시 재고, 달라진 것이 있으면 흐름을 새로 퍼뜨린다 */
function forget(S,g,x,y,m=4){const ci=Math.round(x*4)-S.x0,cj=Math.round(y*4)-S.y0;let turn=false;for(let j=Math.max(0,cj-m);j<=Math.min(S.h-1,cj+m);j++)for(let i=Math.max(0,ci-m);i<=Math.min(S.w-1,ci+m);i++){const k=i+j*S.w,v=g.cell[k];if(!v)continue;g.cell[k]=0;if(free(S,g,i,j)!==(v===1))turn=true;}if(turn)g.field=null;return turn;}
/* 영웅이 보이는가(.15초에 한 번). 둘러서는 적(R1685)·거리 띠(R1053)·박자(R1672)가 묻는다: 벽 너머에서 기다리지 않게 */
function sees(e){if(!prefs.on||!prefs.mob||!e)return true;const h=hero(),r=here();if(!h||!r||typeof clearLine!=='function')return true;const s=mem(e),t=T();if(t>=s.sAt||t<s.sAt-1){s.see=G(()=>clearLine(e,h,r),true)!==false;s.sAt=t+.13+s.j*.04;if(!s.see)s.seen=null;else if(s.seen==null||t<s.seen)s.seen=t;}return s.see;}
/* 쏘는 적이 이 자리에 서도 되는가(R1210 거리 지키기가 묻는다). 모서리에서 막 보이기 시작한 자리에 서면 옆 몹에 살짝만 밀려도 안 보여 떨고, 좁은 목에 서면 뒤따르는 적이 모두 막힌다
 * → .45초쯤 더 들어와서 서고, 벽을 돌아 오던 적이 바로 뒤에서 걸음이 막혀 있으면 3.6칸까지 자리를 내주며 다가선다.
 * 영웅이 달리는 동안은 보였다 안 보였다가 잦아 이 규칙이 오히려 갈팡질팡하게 하므로(R2440 검사) 영웅이 멈춘 싸움에서만 쓴다 */
let anchor=null;function settledHero(h,t){if(!anchor||t<anchor.t||Math.hypot(h.x-anchor.x,h.y-anchor.y)>.5)anchor={x:h.x,y:h.y,t};return t-anchor.t>.6;}
function steady(e){if(!prefs.on||!prefs.mob||!e)return true;const t=T(),h=hero(),r=here();if(!h||!r)return true;const calm=settledHero(h,t);if(!sees(e))return !calm;const s=mem(e);if(!calm||s.seen==null)return true;if(t-s.seen<.45)return false;
 if(!(t<s.plugAt&&t>s.plugAt-1)){s.plugAt=t+.2+s.j*.05;s.plug=false;const d=Math.hypot(h.x-e.x,h.y-e.y);if(d>3.6)for(const o of r.enemies){if(o===e||!(o.hp>0)||Math.abs(o.x-e.x)>1.3||Math.abs(o.y-e.y)>1.3||!way(o))continue;const m=M.get(o);if(t-m.mvAt>.25&&(m.left??0)>d){s.plug=true;stats.gaveWay++;break;}}}return !s.plug;}
/* 지금 벽을 도는 중이면 그 마디. 허락된 방향으로 꺾어 걷는 R425 와 몹 간격 R113·R115 가 묻는다 */
function way(e){if(!prefs.on||!prefs.mob)return null;const s=M.get(e);const t=T();return s&&t>=s.last&&t-s.last<.1&&!s.direct&&s.way||null;}
function openLine(e,ax,ay,bx,by){const r=here();return !!r&&clear(ax,ay,bx,by,classOf(M.get(e)?.rad??radius(e)),r);}
/* 기억한 막힘을 조금씩 다시 잰다: 장치가 길을 열거나 막아도 몇 초 안에 따라간다 */
function refresh(){const S=store,r=here();if(!S||S.room!==r||!S.w)return;let left=16,n=0;for(const g of S.grids.values()){const c=g.cell;for(;n<500&&left>0;n++){const k=S.scan;S.scan=(S.scan+7919)%c.length;if(!c[k])continue;left--;const i=k%S.w,j=(k-i)/S.w,v=blocked((i+S.x0)/4,(j+S.y0)/4,g.r,r)?2:1;if(v!==c[k])forget(S,g,(i+S.x0)/4,(j+S.y0)/4,8);}}}

// ── 영웅 ──
const foe=q=>!!q&&!!q.combatProfile;
/* 엔진이 칸 가운데만 보고 포기한 물음인가 */
const lame=(p,r,R)=>{const c={x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5};return blocked(p.x,p.y,r,R)||blocked(c.x,c.y,r,R)||!clear(p.x,p.y,c.x,c.y,r,R);};
const miss=new Map();let missRoom=null;
function heroPath(to,r,rad){const p=hero(),t=T(),S=open(r);if(!S.w)return[];if(missRoom!==S||miss.size>64){miss.clear();missRoom=S;}const k=[S.wave,Math.round(p.x*2),Math.round(p.y*2),Math.round(to.x*2),Math.round(to.y*2),foe(to)?1:0].join(','),m=miss.get(k);if(m!==undefined&&t-m<1.5&&t>=m)return[];
 if(!foe(to)&&!lame(p,rad,r)&&!lame(to,rad,r))return[];const o=search(S,.28,p,to,foe(to)?1.3:0);if(o.length)stats.heroFound++;else miss.set(k,t);return o;}
/* 누른 점이 막혔으면 둘레에서 걸어서 닿는 가장 가까운 설 자리 */
function spot(q){const p=hero(),r=here();if(!p||!r)return null;if(!blocked(q.x,q.y,.29,r))return null;let ask=3;/* 닫힌 문 너머를 거푸 뒤지지 않게 세 번까지만 */for(let n=0;n<9&&ask>0;n++){const R=.3+n*.25,c=[];for(let k=0;k<16;k++){const a=k*Math.PI/8,o={x:q.x+Math.cos(a)*R,y:q.y+Math.sin(a)*R};if(!blocked(o.x,o.y,.3,r))c.push(o);}c.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));for(const o of c.length>2?[c[0],c[c.length-1]]:c)if(ask-->0&&findPath(p,o).length)return o;}return null;}

let installed=false;
function install(){if(installed||typeof findPath!=='function'||typeof blocked!=='function')return;installed=true;
 {const base=findPath;findPath=function(from,to,r,rad){
   try{if(prefs.on&&from&&to&&fin(from.x+from.y+to.x+to.y)){const R=r||here();
     /* 적의 길: 예산(R74)과 실패 기억(R272)을 거치지 않고 진짜 반지름으로 찾는다. 같은 물음은 .35초 동안 되쓴다 */
     if(prefs.mob&&from!==hero()&&foe(from)&&R===here()&&R.enemies?.includes(from)){const S=open(R);if(S.w){const s=mem(from),t=T(),q=s.ask;if(q&&t>=q.t&&t-q.t<.35&&q.room===R&&Math.hypot(q.x-to.x,q.y-to.y)<.3&&Math.hypot(q.fx-from.x,q.fy-from.y)<.5)return q.p.map(v=>({x:v.x,y:v.y}));
       const p=clear(from.x,from.y,to.x,to.y,radius(from),R)?[{x:to.x,y:to.y}]:search(S,radius(from),from,to,.9,2600,true);if(!p)return[];s.ask={t,x:to.x,y:to.y,fx:from.x,fy:from.y,room:R,p};return p.map(v=>({x:v.x,y:v.y}));}}}}catch(x){fail(x);}
   const out=base.apply(this,arguments);
   try{if(prefs.on&&prefs.hero&&Array.isArray(out)&&!out.length&&from&&from===hero()&&to&&fin(to.x+to.y)){const R=r||here();if(R&&R===here())return heroPath(to,R,rad??.29);}}catch(x){fail(x);}
   return out;};}
 if(typeof commandMove==='function'){const base=commandMove;commandMove=function(q,...a){let p=q;try{if(prefs.on&&prefs.hero&&q&&fin(q.x+q.y)&&typeof started!=='undefined'&&started&&!modal&&!loading){const o=spot(q);if(o){p=o;stats.snapped++;}}}catch(x){fail(x);p=q;}return base.call(this,p,...a);};}
 if(typeof tick==='function'){const base=tick;tick=function(...a){const o=base.apply(this,a);try{if(prefs.on)refresh();}catch(x){fail(x);}return o;};}}
/* 길 찾기를 감싸는 다른 파일(R222·R272·R360·R367·R979·R1301·R1729)의 바깥에 선다 */
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(x){fail(x);}},{once:true});
function set(v){if(v&&typeof v==='object'){for(const k of Object.keys(prefs))if(typeof v[k]==='boolean')prefs[k]=v[k];}else prefs.on=v!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_NAV_R3300__=Object.freeze({revision:REV,KEY,set,next,way,clear:openLine,sees,steady,radius,search:(from,to,rad=.28,snap=0)=>{const S=open(here());return S.w?search(S,rad,from,to,snap):[];},left:e=>M.get(e)?.left??null,
 inspect:()=>({revision:REV,prefs:{...prefs},installed,grids:store?[...store.grids.keys()]:[],stats:{...stats},lastError})});
})();
