/* R1677 꿈의 무리 — 사몽·사몽역행·미카엘라 장의 전투 구역마다 적의 무리가 다른 모양으로, 다른 쪽에서, 다른 박자로 온다.
 * 사용자 2026-12-23 "모든서사에피소드에맞게 맵과 전투연출및 기믹도 알아서적용", "어느 지역을 가도 똑같은 몹 웨이브와 동일한 연출이 반복되지 않도록".
 *  · 예전: 전투 구역 모두가 .45초마다 넷씩(광장·코어 .3초마다 여섯) 영웅 둘레 8~14칸 아무 데나 나왔다.
 *  · 지금: 나오는 수와 평균 빠르기는 그대로 두고, 몇 묶음을 모아 한 무리(6~14마리)로 세운다. 상한이 차면 한 무리 몫이 빌 때까지 모았다가 부른다. 자리는 예전과 같은 거리(8~14칸, 여섯 물결은 6~11칸) 안이다.
 *      값은 자료(dream-score-r1677-data.js)의 form(모양)·from(오는 쪽)·beat(걸음)에서 읽는다. 설 수 없는 자리는 예전 그 자리에 둔다.
 *  · 무리는 다 모일 때까지(길어야 .9초) 영웅을 바라보고 서 있다가 한꺼번에 나선다. 이것이 몸으로 하는 전조다(바닥 표시·새 그림 없음, 돌진 없음).
 *  · 구간: 도입(작은 무리) → 길 → 고조(큰 무리) → 문. 음량·카메라·타격 결은 story-tone-r1671 이 segment·feel 을 읽어 바꾼다.
 *  · 정화의 코어·호위: 길 위쪽 끝에서 내려오는 줄의 모양만 바꾼다. 내려오는 길과 빠르기는 엔진 그대로다.
 *  · 체력·피해·방어·쿨다운·속도 값은 쓰지 않는다. 중간보스·준보스·보스·감시탑·순찰자는 그대로다.
 *  · 혼자 하는 이야기의 꿈만. 무한생존·탑·협동·EGO 재방문은 예전 그대로.
 *  끄기: 설정 '꿈마다 다른 무리의 모양', localStorage['storyworld.r1677.dream']='{"on":false}'. 점검: window.__STORYWORLD_DREAM_PRESS_R1677__.inspect() */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_DREAM_PRESS_R1677__)return;
const REV='R1677-dream-press-1',KEY='storyworld.r1677.dream',D=window.__STORYWORLD_DREAM_SCORE_R1677__;
let prefs={on:true};try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof v?.on==='boolean')prefs.on=v.on;}catch(_){}
const stats={waves:0,placed:0,aside:0,kept:0,casts:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TAU=Math.PI*2,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};

// ── 모양(순수) ── a: 영웅에게서 앞으로 몇 칸, b: 옆으로 몇 칸. r0: 가장 앞줄까지의 거리
const mid=(j,m,step)=>(j-(m-1)/2)*step,MIX=['row','ring','file','face','wedge','rays'];
function wave(form,n,{k=0,r0=8.5,gap}={}){const wide=gap>0?+gap:1.6;/* 행렬의 간격: 몸이 큰 몹이 서는 구역만 벌린다 */const f=form==='mix'?MIX[((k%MIX.length)+MIX.length)%MIX.length]:form;
 const A=r0-.4,deep=6,line=(m,want)=>m>1?Math.min(want,deep/(m-1)):0;/* 몹 그림이 가로 1.2칸쯤이라 그보다 붙이지 않는다. 앞뒤 깊이는 6칸 안, 줄은 r0 보다 조금 앞에서 시작한다 */
 const at={
  row:i=>{const c=n<8?7:6,l=Math.floor(i/c);return{a:A+l*1.8,b:mid(i%c,Math.min(c,n-l*c),1.75)+(l%2?.6:0)};},
  file:i=>{const c=n<=6?1:Math.ceil(n/5),per=Math.ceil(n/c),k=Math.floor(i/per);return{a:A+(i%per)*line(per,1.5),b:mid(k,c,2)};},
  ring:i=>{const f=TAU*(i+.5)/n;return{a:Math.cos(f)*(r0+1),b:Math.sin(f)*(r0+1)};},
  face:i=>{const s=i%2?-1:1,m=s>0?Math.ceil(n/2):Math.floor(n/2);return{a:mid(i>>1,m,1.7),b:s*(r0+.4)};},
  stitch:i=>{const c=Math.ceil(n/6),per=Math.ceil(n/c),k=Math.floor(i/per);return{a:A+(i%per)*line(per,1.1),b:mid(k,c,3.9)+(i%2?.95:-.95)};},
  desks:i=>{const l=Math.floor(i/4);return{a:A+l*1.9,b:mid(i%4,Math.min(4,n-l*4),2.2)};},
  rank:i=>{const l=Math.floor(i/3),m=Math.ceil(n/3);return{a:A+l*line(m,wide),b:mid(i%3,Math.min(3,n-l*3),wide)};},
  steps:i=>{let l=0,j=i;while(j>=l+2){j-=l+2;l++;}const before=i-j;return{a:A+l*1.85,b:mid(j,Math.min(l+2,n-before),1.7)};},
  wedge:i=>{const v=Math.floor(i/7),q=i%7,r=Math.ceil(q/2);return{a:A+r*1.15+v*2,b:(q%2?1:-1)*r*1.45};},
  twin:i=>{const q=i>>1,m=Math.min(6,Math.ceil(n/2));return{a:A+(q%6)*line(m,1.5),b:(i%2?1:-1)*(q>5?3.4:1.7)};},
  cars:i=>{const c=Math.floor(i/4),j=i%4,m=Math.ceil(n/4);return{a:A+(j>>1)*1.35,b:mid(c,m,3.7)+(j%2?.65:-.65)};},
  rays:i=>{const m=n===7?7:6,f=TAU*(i%m)/m,r=r0+Math.floor(i/m)*1.6;return{a:Math.cos(f)*r,b:Math.sin(f)*r};},
  spiral:i=>{const f=i*.38,r=r0+i*.4;return{a:Math.cos(f)*r,b:Math.sin(f)*r};}}[f];
 return at?Array.from({length:Math.max(0,n)},(_,i)=>at(i)):[];}
/* 오는 쪽(순수): 앞쪽이 될 각. way 갈 길 쪽, move 영웅이 걷는 쪽(서 있으면 null), k 몇째 무리, t 초 */
const GUST=8;
function axis(from,k,{way=0,move=null,t=0,step=60}={}){switch(from){
  case'back':return way+Math.PI;
  case'sides':return way+(k%2?-1:1)*Math.PI/2;
  case'gust':return way+(Math.floor(t/GUST)%2?-1:1)*Math.PI*.42;
  case'turn':return way+k*step*Math.PI/180;
  case'ahead':return fin(move)?move:way;
  case'all':return way+k*.5;}
 return way;}
/* 나오는 빠르기(순수): 한 무리의 수와, 그 수만큼 예전 빠르기로 나오는 데 걸리는 시간 */
const CROWD=m=>m==='B'||m==='D',rateOf=m=>CROWD(m)?6/.3:4/.45;
function size(mode,progress,opt){if(opt?.n)return opt.n;const l=CROWD(mode)?[8,10,14]:[6,8,12];return l[progress<.2?0:progress<.7?1:2];}
const GAP=m=>CROWD(m)?.8:1.1,period=(mode,n)=>Math.max(n/rateOf(mode),GAP(mode));/* 무리끼리 겹쳐 한 덩어리가 되지 않을 만큼은 띄운다 */
/* 자리가 찬 뒤(순수): 한 무리가 들어올 만큼 비면 부른다. 3.5초를 기다려도 안 비면 빈 만큼만. 0 이면 더 기다린다 */
const WAIT=3.5;function refill(n,room_,waited){return room_>=n?n:waited>=WAIT&&room_>0?room_:0;}
function segment({progress=0,portal=false}={}){return portal?'door':progress<.2?'intro':progress<.7?'road':'rally';}
/* 걸음(순수): 1 이 예전 걸음. 0 은 멎음, 음수는 물러섬. 3.2칸 밖에서만 쓴다 */
function pace(beat,s={}){const t=fin(s.t)?s.t:0,i=fin(s.i)?s.i:0,cyc=(T,off,lo)=>{const u=((t%T)+T)%T;return u<T-off?Math.min(1.35,(T-lo*off)/(T-off)):lo;};
 switch(beat){
  case'march':return cyc(1.1,.35,.35);
  case'burst':return cyc(2.4,.6,.2);
  case'freeze':return cyc(2.6,.65,0);
  case'rewind':return cyc(3,.5,-.8);
  case'turns':return(Math.floor(t/1.1)+i)%2===0?1.3:.7;
  case'rise':return(fin(s.woke)?s.woke:99)>=Math.min(1.4,i*.11)?1:0;
  case'gaze':return s.faced?.7:1.2;
  case'hush':return s.still?.65:1.2;}
 return 1;}

/* 자리를 정한 뒤 몹이 나올 때까지 앞 무리가 걸어와 그 자리에 서 있을 수 있다. 서는 순간 이미 선 몹(standing)과 겹치면 가장 가까운 빈자리로 비켜 선다(R1698). kept 는 아직 안 온 이웃의 자리. 빈자리가 없으면 그대로 */
function aside(p,o){const gap=(l,x,y,d)=>l.every(e=>(e.x-x)**2+(e.y-y)**2>=d*d-1e-6);if(gap(o.standing,p.x,p.y,o.apart))return p;const h=o.hero,d0=Math.hypot(p.x-h.x,p.y-h.y),lo=Math.min(o.lo,d0),hi=Math.max(o.hi,d0),f0=Math.atan2(p.y-h.y,p.x-h.x);
 for(let R=.4;R<=5.2;R+=.3){const m=Math.max(8,Math.round(R*8));for(let i=0;i<m;i++){const f=f0+(i%2?-1:1)*Math.ceil(i/2)/m*Math.PI*2,x=p.x+Math.cos(f)*R,y=p.y+Math.sin(f)*R,d=Math.hypot(x-h.x,y-h.y);if(d>=lo&&d<=hi&&gap(o.standing,x,y,o.apart)&&gap(o.kept,x,y,.85)&&o.free(x,y))return{x,y};}}
 return p;}

// ── 게임 쪽 ──
const T=()=>typeof time==='number'&&fin(time)?time:0,here=()=>typeof room!=='undefined'&&room?room:null,hero=()=>typeof player!=='undefined'&&player&&fin(player.x+player.y)?player:null;
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const dreamId=r=>r&&r.samongR103&&typeof r.samongR103.zone==='string'&&Array.isArray(r.enemies)&&!r.survivalR600&&!r.towerR193&&!r.egoVisitId151&&solo()?r.samongR103.zone:null;
const scoreOf=r=>{const id=D&&dreamId(r);return id?D.zoneOf(id):null;};
const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead';
const swarmed=e=>alive(e)&&e.samongSurvival&&e.spawnState==='active'&&!e.boss&&!e.midboss&&!e.samongMidR162&&!e.samongSubR170&&!e.samongBossR170&&!e.samongPatrolR115&&!e.r170Tower&&fin(e.x+e.y);
const free=(x,y,r)=>G(()=>blocked(x,y,.45,r)!==true,false),sees=(a,b,r)=>G(()=>typeof clearLine!=='function'||clearLine(a,b,r)===true,false);
const look=(e,p)=>{if(typeof facing==='function')e.direction=facing(p.x-e.x,p.y-e.y);};
let zoneMap=null;const zoneRow=id=>{if(!zoneMap){const Z=window.__STORYWORLD_SAMONG_ZONES_R115__,m=new Map();for(const l of Object.values(Z?.chapters||{}))for(const z of l||[])m.set(z.id,z);if(!m.size)return null;zoneMap=m;}return zoneMap.get(id)||null;};
function progressOf(r){const x=r.samongR103,g=zoneRow(x.zone)?.goal||{},k=Number(G(()=>window.__STORYWORLD_SAMONG_R103__.state().kills,0))||0;if(g.kills>0)return clamp(k/g.kills,0,1);if(g.hold>0)return clamp((x.holdT||0)/g.hold,0,1);if(x.r173Light)return clamp(Number(x.r173Light.prog)||0,0,1);return .5;}
const states=new WeakMap();let cur=null;
/* 방마다 한 벌. by: 적 → {g 무리, i 차례, a·b 모양 안의 자리}. 적 객체에는 아무것도 달지 않는다 */
function begin(r,z){const st={r,z,id:r.samongR103.zone,mode:zoneRow(r.samongR103.zone)?.mode||'',seen:new WeakSet(r.enemies),by:new Map(),k:0,g:null,trail:[],move:null,still:0,face:null,spell:null,primed:false,wanted:false,cells:null,cap:0,calledAt:T(),limit:0};states.set(r,st);return st;}
const SCREEN={right:[.7071,-.7071],left:[-.7071,.7071],front:[.7071,.7071],back:[-.7071,-.7071]};
function sense(st,dt){const h=hero(),t=T();if(!h)return;const l=st.trail[st.trail.length-1];if(l&&(t<l.t||hyp(l,h)>6))st.trail.length=0;if(!l||t-l.t>=.1){st.trail.push({x:h.x,y:h.y,t});if(st.trail.length>6)st.trail.shift();}
 const a=st.trail[0],span=a?t-a.t:0,dx=a?h.x-a.x:0,dy=a?h.y-a.y:0,v=span>.05?Math.hypot(dx,dy)/span:0;st.move=v>.6?Math.atan2(dy,dx):null;st.still=v<.3?st.still+dt:0;st.face=SCREEN[h.direction]||null;}
const wayOf=(r,h)=>{const e=r.exploration?.samongR103?.exit;return e&&fin(e.x+e.y)&&hyp(e,h)>1?Math.atan2(e.y-h.y,e.x-h.x):-Math.PI*.75;};
const FIT=[[1,1.15],[.8,1.15],[.55,1.15],[1.25,1.15],[.3,1.15],[.72,.85],[.4,.85],[.15,.85]];/* 폭과 이웃 사이: 벌려 세우는 것을 먼저, 좁은 길에서만 붙인다 */
const TURNS=[0,.45,-.45,.9,-.9,1.57,-1.57,Math.PI];
/* 이미 서 있는 몹(방금 나와 아직 자리를 못 받은 것은 뺀다). 그 위에 겹쳐 세우면 두 무리가 한 덩어리로 보인다 */
const APART=1.2,standing=st=>st.r.enemies.filter(e=>alive(e)&&(st.by.has(e)||!st.fresh?.has(e))&&fin(e.x+e.y));function crowd(st){const l=standing(st);return(x,y)=>l.some(e=>{const a=e.x-x,b=e.y-y;return a*a+b*b<APART*APART;});}
/* 무리 하나의 자리를 정한다. 벽에 막히면 옆으로 돌려 보고, 폭을 줄여 본다. 그래도 없으면 null(예전 그 자리) */
/* R4015 한 줄(row)만: 앞 무리가 아직 서 있으면 한 마리씩 흩어 비키지 않고 줄째 뒤로 물려 세우고, 제자리가 막힌 몹은 같은 줄의 빈 곳으로 미끄러진다(예전에는 그 몹만 엔진이 고른 아무 데나 남아 좁은 구역에서 줄이 흐트러졌다) */
const BACKS=[0,1.3,2.6];
function slide(a,over,{ux,uy,h,lo,hi,r,used,near_,b0=0,from=null}){for(const da of [0,.5,-.5])for(const gap of over?[APART,.85]:[APART])for(let i=0;i<=30;i++){const b=b0+(i%2?-1:1)*Math.ceil(i/2)*.45,A=a+da,d=Math.hypot(A,b),x=h.x+ux*A-uy*b,y=h.y+uy*A+ux*b;if(Math.abs(b)>7||d<lo||d>hi||!free(x,y,r)||used.some(u=>Math.hypot(u.x-x,u.y-y)<gap)||!over&&near_(x,y)||from&&!sees(from,{x,y},r))continue;return{x,y,a:A,b,over,tight:true};}return null;}
function layout(st,h,n){const r=st.r,near=st.mode==='H',r0=near?6.5:8.5,lo=near?6:8,hi=near?12:14.5,rel=wave(st.z.form,n,{k:st.k,r0,gap:st.z.opt.gap}),t=T(),base=axis(st.z.from,st.k,{way:wayOf(r,h),move:st.move,t,step:st.z.opt.step||60}),near_=crowd(st),line=(st.z.form==='mix'?MIX[st.k%MIX.length]:st.z.form)==='row'&&n<8;let best=null;
 for(const back of line?BACKS:[0]){for(const turn of TURNS){const f=base+turn,ux=Math.cos(f),uy=Math.sin(f),spots=[],used=[];let score=-Math.abs(turn)*1.2-back*.4;
  for(const q of rel){let p=null;for(const over of [false,true]){for(const [kb,gap] of FIT){for(const da of [0,-.6,.7]){const a=q.a+back+(Math.abs(q.a)>4?Math.sign(q.a)*da:0),b=q.b*kb,d=Math.hypot(a,b),x=h.x+ux*a-uy*b,y=h.y+uy*a+ux*b;if(d<lo||d>hi||!free(x,y,r)||used.some(u=>Math.hypot(u.x-x,u.y-y)<(line?Math.max(gap,APART):gap))||!over&&near_(x,y))continue;p={x,y,a,b,over,tight:gap<1||kb<.5};break;}if(p)break;}if(!p&&line)p=slide(q.a+back,over,{ux,uy,h,lo,hi,r,used,near_});if(p)break;}
   if(p){used.push(p);score+=1+(sees(h,p,r)?.6:0)-(p.tight?.5:0)-(p.over?.8:0);}spots.push(p);}
  if(!best||score>best.score)best={score,spots,ux,uy,line};if(score>=n*1.45)break;}if(best.spots.every(p=>p&&!p.over))break;}
 return best;}
/* 정화의 코어·호위: 위쪽 끝 칸들 가운데서 모양에 맞는 칸을 고른다. 옆 = 화면 가로(x−y), 뒤 = 화면 위 */
function lanes(st,n){const top=st.r.samongR103.r162Top;if(!st.cells&&Array.isArray(top)&&top.length)st.cells=top.filter(c=>free(c.x,c.y,st.r));const cells=st.cells;if(!cells||cells.length<n)return null;const v=cells.map(c=>c.x-c.y),d=cells.map(c=>c.x+c.y),v0=Math.min(...v),v1=Math.max(...v),d0=Math.min(...d),d1=Math.max(...d),w=Math.max(1,(v1-v0)/2),m=(v0+v1)/2,shift={sides:st.k%2?-.45:.45,gust:Math.floor(T()/GUST)%2?-.5:.5,turn:[-.6,-.2,.2,.6,.2,-.2][st.k%6]}[st.z.from]||0;
 const rel=wave(st.z.form,n,{k:st.k,r0:8.5,gap:st.z.opt.gap}),wide=Math.max(4.6,...rel.map(q=>Math.abs(q.b))),used=new Set(),spots=[],near_=crowd(st),over=cells.map(c=>near_(c.x,c.y)?4:0);
 for(const q of rel){const tv=m+clamp(q.b/wide+shift*(wide>6?.3:1),-1,1)*w,td=d1-clamp((Math.abs(q.a)-3)/11.5,0,1)*(d1-d0);let b=-1,s=1e9;for(let i=0;i<cells.length;i++){if(used.has(i))continue;const e=Math.abs(v[i]-tv)+Math.abs(d[i]-td)*.5+over[i];if(e<s){s=e;b=i;}}used.add(b);spots.push({x:cells[b].x,y:cells[b].y,a:q.a,b:q.b});for(let i=0;i<cells.length;i++)if(Math.hypot(cells[i].x-cells[b].x,cells[i].y-cells[b].y)<APART)over[i]+=2;/* 바로 옆 칸은 몸이 겹친다. 자리가 넉넉하면 비워 둔다 */}
 return{spots,ux:0,uy:0,lane:true};}
function open(st,h){const want=st.mode==='H'?11:size(st.mode,progressOf(st.r),st.z.opt),n=st.limit>0?Math.min(want,st.limit):want,lane=st.mode==='D'||st.mode==='G',L=(lane?lanes(st,n):layout(st,h,n))||{spots:[],ux:1,uy:0,lane};
 st.g={k:st.k,n,count:0,spots:L.spots,ux:L.ux,uy:L.uy,lane:!!L.lane,line:!!L.line,form:st.z.form==='mix'?MIX[st.k%MIX.length]:st.z.form,bornAt:T(),readyAt:T()+.9};st.k++;st.limit=0;stats.waves++;}
const shut=st=>{if(st.g){st.g.readyAt=Math.min(st.g.readyAt,T()+.3);if(st.primed&&!st.g.lane){const way=st.primed;st.primed=false;st.spell=begun({kind:'hold',way,met:true,at:st.g.readyAt,x:0,y:0,set:new Set([...st.by].filter(([e,m])=>m.g===st.g&&alive(e)).map(([e])=>e))});}}st.g=null;};
function join(st,e,h){if(!st.g)open(st,h);const g=st.g,i=g.count++,q0=g.spots[i],at=q0||{x:e.x,y:e.y},near=st.mode==='H',lo=near?6:8,hi=near?12:14.5,near_=g.line&&q0?crowd(st):null,kept_=g.spots.slice(i+1).filter(Boolean),on=near_&&near_(at.x,at.y)?slide(q0.a,false,{ux:g.ux,uy:g.uy,h:{x:q0.x-g.ux*q0.a+g.uy*q0.b,y:q0.y-g.uy*q0.a-g.ux*q0.b},lo,hi,r:st.r,used:kept_,near_,b0:q0.b,from:at}):null,q=on||aside(at,{hero:h,lo:g.lane?0:lo,hi:g.lane?99:hi,apart:APART,standing:standing(st),kept:kept_,free:(x,y)=>free(x,y,st.r)&&sees(at,{x,y},st.r)&&(!g.lane||(st.cells||[]).some(c=>Math.abs(c.x-x)<.75&&Math.abs(c.y-y)<.75))}),p=q===at?q0:g.lane&&q0?{...q0,x:q.x,y:q.y}:{x:q.x,y:q.y,a:(q.x-h.x)*g.ux+(q.y-h.y)*g.uy,b:(q.y-h.y)*g.ux-(q.x-h.x)*g.uy};if(q!==at)stats.aside++;if(p){e.x=e.homeX=p.x;e.y=e.homeY=p.y;e.nav=[];e.stuck=0;stats.placed++;}else stats.kept++;
 g.readyAt=T()+.9;st.by.set(e,{g,i,a:p?p.a:0,b:p?p.b:0,at:-9,o:null});if(!g.lane)look(e,h);if(g.count<g.n)return 0;shut(st);return g.n;}
/* 새로 나온 몹을 무리에 넣고, 무리가 덜 찼으면 다음 묶음을 바로, 다 찼으면 그만큼 쉬었다가 부른다(평균 빠르기는 그대로) */
function gather(st){const r=st.r,h=hero(),x=r.samongR103,t=T();if(!h)return;const fresh=[];let done=0;for(let i=r.enemies.length-1;i>=0;i--){const e=r.enemies[i];if(st.seen.has(e))break;st.seen.add(e);if(swarmed(e))fresh.push(e);}st.fresh=new Set(fresh);
 for(let i=fresh.length-1;i>=0;i--)done=join(st,fresh[i],h)||done;
 if(st.mode==='H'){if(!fresh.length&&st.g&&t-st.g.bornAt>.5)shut(st);return;}
 if(!fin(x.spawnAt))return;const count=()=>r.enemies.filter(alive).length;if(fresh.length){/* 엔진은 넷(여섯)씩 내보낸다. 무리가 차고 남은 몹은 다음 무리의 앞자리에 서서 나머지를 기다린다 */if(done)st.calledAt=t;x.spawnAt=done?t+period(st.mode,done):t;return;}
 if(st.wanted&&x.spawnAt<=t){/* 자리가 다 찼다(상한은 엔진이 정한다). 한 마리씩 채우면 모양이 사라지므로 한 무리 몫이 빌 때까지 모은다 */if(st.g)shut(st);st.cap=count();}
 if(st.cap>0&&!st.g){const n=refill(size(st.mode,progressOf(r),st.z.opt),st.cap-count(),t-st.calledAt);if(n){st.limit=n;st.cap=0;x.spawnAt=Math.max(t,st.calledAt+GAP(st.mode));}else x.spawnAt=t+.1;}}

// ── 걸음 ──
const KEEP={row:1,file:1,desks:1,rank:1,steps:1,wedge:1,twin:1,cars:1,stitch:1};
function aim(st,m,e,h,t){if(t-m.at<.25&&t>=m.at)return m.o;m.at=t;m.o=null;const g=m.g;let x=0,y=0;if(g.form==='face'){const a=clamp(m.a*.75,-3,3);x=g.ux*a;y=g.uy*a;}else if(KEEP[g.form]){const b=clamp(m.b*.75,-3.2,3.2);x=-g.uy*b;y=g.ux*b;}else if(g.form==='spiral'){const d=hyp(e,h),f=Math.atan2(e.y-h.y,e.x-h.x)+.45,R=Math.max(1.7,d-1.4);x=Math.cos(f)*R;y=Math.sin(f)*R;}else return null;
 if(x*x+y*y<.04)return null;const p={x:h.x+x,y:h.y+y};if(G(()=>blocked(p.x,p.y,.3,st.r)===true,true)||!sees(e,p,st.r))return null;return m.o=p;}
const SPELL=Object.freeze({hold:3.5,lure:8,near:12,far:15,most:24}),WAYS=()=>window.__STORYWORLD_DEVICE_WAY_R1681__||null,begun=s=>{s.until=s.at+SPELL.hold;WAYS()?.hold(s);return s;}/* 멎음 안에서 일어나는 모습(R1681)은 장치가 고른다. 그 파일이 없으면 예전처럼 멎음 */,spellOn=(st,e,t)=>{const s=st.spell;return s&&t<s.until&&t>s.until-12&&s.set.has(e)?s:null;};
function plan(st,e,goal,h){const m=st.by.get(e);if(!m)return null;const t=T(),d=hyp(e,h),s=spellOn(st,e,t);
 if(s){if(s.kind==='hold')return{stay:true};if(d>1.6){const f=m.i*1.05,q={x:s.x+Math.cos(f)*1.2,y:s.y+Math.sin(f)*1.2},to=G(()=>blocked(q.x,q.y,.3,st.r)===true,true)?s:q;if(hyp(e,to)>.45)return{goal:{x:to.x,y:to.y},k:1.4};look(e,s);return{stay:true};}}
 if(m.g.lane)return null;if(t<m.g.readyAt&&t>=m.g.bornAt-1){look(e,h);return{stay:true};}
 if(d<=3.2)return null;/* 붙어서 자리 잡는 걸음은 엔진 그대로 */
 const f=st.face,dx=e.x-h.x,dy=e.y-h.y,k=pace(st.z.beat,{t,i:m.i,faced:!!f&&(f[0]*dx+f[1]*dy)/d>=.5,still:st.still>=.35,woke:t-m.g.readyAt});
 if(k<=.01){if(k<-.01)return{goal:{x:e.x+dx/d*1.5,y:e.y+dy/d*1.5},k:-k,back:true};look(e,h);return{stay:true};}
 const o=d>4.4&&Math.hypot(goal.x-h.x,goal.y-h.y)<.3?aim(st,m,e,h,t):null;return{goal:o,k};}
/* 장치(R1674)가 부르는 풀림: hold 곁의 무리가 멎음 · lure 소리 나는 쪽으로 몰림 */
function cast(kind,at,o){const st=cur,h=hero(),t=T();if(!st||st.r!==here()||!h||!at||!fin(at.x+at.y)||st.r.samongR103.portal)return null;const near=R=>st.r.enemies.filter(e=>swarmed(e)&&st.by.has(e)&&hyp(e,at)<=R).sort((a,b)=>hyp(a,at)-hyp(b,at)).slice(0,SPELL.most);stats.casts++;
 if(kind==='lure'){const l=near(SPELL.far);if(l.length){st.spell={kind,until:t+SPELL.lure,x:at.x,y:at.y,set:new Set(l)};return{kind,way:'noise',touched:l.length,waiting:false};}}else if(kind!=='hold')return null;
 const l=near(SPELL.near),way=kind==='hold'&&typeof o?.way==='string'&&WAYS()?o.way:'still';if(l.length)st.spell=begun({kind:'hold',way,at:t,x:at.x,y:at.y,set:new Set(l)});else st.primed=way;return{kind:'hold',way,touched:l.length,waiting:!l.length};}

function before(){const r=here(),z=prefs.on?scoreOf(r):null;if(cur&&(cur.r!==r||!z||cur.id!==r.samongR103.zone)){if(!z||cur.r===r)states.delete(cur.r);cur=null;}if(!z)return null;const x=r.samongR103;cur=states.get(r);if(cur&&cur.id!==x.zone)cur=null;if(!cur)cur=begin(r,z);
 cur.wanted=fin(x.spawnAt)&&x.spawnAt<=T();const out=[];if(cur.spell?.kind==='hold'&&T()<cur.spell.until)for(const e of cur.spell.set)if(swarmed(e))out.push(e,e.x,e.y);return out;}
function after(dt,pins){const st=cur;if(!st||st.r!==here())return;const t=T();if(!(dt>0))return;
 if(pins)for(let i=0;i<pins.length;i+=3){const e=pins[i];if(swarmed(e)&&!(e.hitTimer>0)){e.x=pins[i+1];e.y=pins[i+2];}}/* 맞아서 밀리는 것은 그대로 */
 if(st.spell){for(const e of st.spell.set)if(swarmed(e)&&(st.spell.kind==='hold'||hyp(e,hero()||e)>1.6)&&(e.cd||0)<.2)e.cd=.2;/* 멎거나 홀린 동안은 치기 시작하지 않는다 */if(st.spell.kind==='hold')WAYS()?.move(st.spell,dt,{t,h:hero(),ok:swarmed});if(t>=st.spell.until||t<st.spell.until-12)st.spell=null;}
 sense(st,dt);gather(st);if(st.by.size>160)for(const e of st.by.keys())if(!alive(e))st.by.delete(e);}
let installed=false;
function install(){if(installed||!D||typeof tick!=='function')return;installed=true;
 if(typeof moveAI3==='function'){const base=moveAI3;moveAI3=function(e,goal,dt,...a){const st=cur;if(!st||!goal||!(e&&e.hp>0))return base.apply(this,arguments);let act=null;try{const h=hero();if(h&&st.r===here())act=plan(st,e,goal,h);}catch(err){fail(err);act=null;}
   if(!act)return base.apply(this,arguments);if(act.stay){e.moving=false;e.moveDX=e.moveDY=0;if(e.state==='move')e.state='idle';return;}
   const out=base.call(this,e,act.goal||goal,dt*act.k,...a);if(act.back)try{look(e,hero());}catch(err){fail(err);}return out;};}
 const base=tick;tick=function(dt,...a){let p=null;const t0=T();try{p=before();}catch(e){fail(e);}const out=base.call(this,dt,...a);try{after(T()-t0,p);}catch(e){fail(e);}return out;};}
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
function set(v){prefs.on=(v&&typeof v==='object'?v.on:v)!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}if(!prefs.on&&cur){states.delete(cur.r);cur=null;}return{...prefs};}
try{window.__STORYWORLD_STORY_TONE_R1671__?.addToggle?.('dreamR1677','꿈마다 다른 무리의 모양(사몽)',()=>prefs.on,v=>set({on:v}));}catch(e){fail(e);}
window.__STORYWORLD_DREAM_PRESS_R1677__=Object.freeze({revision:REV,KEY,set,cast,owns:r=>prefs.on&&!!scoreOf(r),ready:()=>!!cur&&cur.r===here(),segment:r=>prefs.on&&scoreOf(r)?segment({progress:progressOf(r),portal:!!r.samongR103.portal}):null,
 pure:Object.freeze({aside,wave,axis,size,period,refill,pace,segment,rateOf}),
 inspect:()=>{const st=cur;return{revision:REV,on:prefs.on,installed,zone:st?.id||null,mode:st?.mode??null,form:st?.z.form||null,from:st?.z.from||null,beat:st?.z.beat||null,progress:st?progressOf(st.r):null,segment:st?segment({progress:progressOf(st.r),portal:!!st.r.samongR103.portal}):null,waves:st?.k||0,group:st?.g?{n:st.g.n,count:st.g.count}:null,waiting:!!st?.primed,spell:st?.spell?{kind:st.spell.kind,way:st.spell.way||null,count:st.spell.set.size}:null,stats:{...stats},lastError};}});
})();
