// R2990 무한생존 — 모양이 다른 물결, 몰아침과 숨 고르기, 보물함, 정화 폭주
//  사용자 2026-12-26 07:53Z "무한생존 단순4방향웨이브로만하지말고 aaa급뱀서류참고해서 더재미나고 도파민팡팡터지게 개선" · 07:55Z "무한생존몹수고정안해도됨 aaa급뱀서류 및 생존겜 참고개선"
//  · 예전: 살아 있는 둥지 네 곳에서 0.35초마다 여섯씩 번갈아 나와 어느 물결이나 똑같이 흩어져 걸어왔다(지역 합 666마리 고정).
//  · 이제 한 지역 일곱 물결이 저마다 다른 모양이다: 떼몰이(한 줄기) · 협공(맞은편 둘) · 정예 사냥(보물함을 진 우두머리) · 해일(넓은 한 면) · 포위(둘러싸되 한쪽은 비어 있다) · 소용돌이 · 총공세.
//    무리는 화면 밖에서 모였다가 한꺼번에 걸음을 맞춰 온다. 순간이동·예고 도형 없음. 부순 둥지 쪽에서는 오지 않는다(둥지를 부수면 포위가 뚫린다).
//  · 박자: 무리와 무리 사이에 숨을 고른다. 거의 다 잡으면 곧바로 다음 무리가 온다(빨리 잡을수록 빨리 몰아친다). 동시 수 상한(waveCap)은 그대로 — 렉을 늘리지 않는다.
//  · 보물함: 우두머리와 정예가 지역마다 셋을 떨어뜨린다. 밟으면 강화가 1·3·5개 저절로 붙고(R600 의 강화 목록 그대로), 갖고 있는 성유물 짝이 맞으면 그 자리에서 거저 완성된다.
//  · 정화 폭주: 처치로만 차는 게이지. 차면 7초 동안 조각이 모두 끌려오고, 쓰러진 몹이 결정으로 터져 곁의 몹까지 잇달아 쓰러뜨린다.
//  새 기술 키·새 성장판·저장 없음. 보물함과 폭주는 혼자 하기에서만(멀티는 물결 모양·박자만).
//  끄기: localStorage['storyworld.r2990.surge']='{"on":false}' → 예전 물결 그대로. 점검: window.__STORYWORLD_SURVIVAL_SURGE_R2990__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SURVIVAL_SURGE_R2990__)return;
const REV='R2990-survival-surge-1',KEY='storyworld.r2990.surge',TAU=Math.PI*2;
const C=Object.freeze({MIN_R:12,RING_R:13.5,GAP:1.25,LULL_MIN:1.1,LULL_MAX:4.8,STUCK:9,HOLD:2.6,NEED:45,NEED_STEP:15,NEED_MAX:120,FEVER:7,KEEP:4,DRAIN:4,BURST_R:2.1,BURST_HIT:6,BURST_FRAME:3,BURST_QUEUE:36,BURST_DMG:.6,BURST_WAIT:.07,BURST_GAP:.065,TAKE:1.35,CHEST_WAIT:14,CHEST_OUT:.55,CORE_R:1.5,FEVER_TITLE:1.2,GIFT:.5});
const SHAPES=Object.freeze(['herd','pincer','hunt','tide','ring','spiral','all']),BEAR=Object.freeze({E:0,S:Math.PI/2,W:Math.PI,N:-Math.PI/2}),NAME=Object.freeze({E:'동쪽',S:'남쪽',W:'서쪽',N:'북쪽'}),GAPS=Object.freeze(Object.values(NAME));
// g = 무리 하나의 크기(동시 수 상한이 작으면 줄고 그만큼 무리 수가 는다), pace = 걸음 배수
const FORM=Object.freeze({
 herd:Object.freeze({name:'떼몰이',line:'한 줄기로 몰려옵니다',size:54,g:18,pace:1.18}),
 pincer:Object.freeze({name:'협공',line:'맞은편 양쪽에서 조여 옵니다',size:60,g:30,pace:1}),
 hunt:Object.freeze({name:'정예 사냥',line:'우두머리가 보물함을 지고 옵니다',size:48,g:14,pace:.92,chest:true}),
 tide:Object.freeze({name:'해일',line:'한 면이 통째로 밀려옵니다',size:72,g:26,pace:.95,chest:true}),
 ring:Object.freeze({name:'포위',line:'둘러싸였습니다',size:72,g:28,pace:1}),
 spiral:Object.freeze({name:'소용돌이',line:'사방에서 휘돌며 옵니다',size:72,g:24,pace:1.08}),
 all:Object.freeze({name:'총공세',line:'모든 대열이 차례로 몰려옵니다',size:96,g:32,pace:1.05,chest:true})});
const FINALE=Object.freeze(['tide','ring','pincer','spiral']);// 총공세: 앞에서 겪은 대열이 무리마다 바뀌며 온다
const FIRST=Object.freeze(['herd','pincer','hunt','ring','tide','spiral']);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=(v,d)=>Number.isFinite(+v)?+v:d,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const stats={waves:0,groups:0,mobs:0,leaders:0,chests:0,opened:0,gifts:0,relics:0,fevers:0,bursts:0,burstHits:0,feverKills:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(s&&typeof s==='object'&&!Array.isArray(s)&&s.on===false)prefs.on=false;}catch(_){}
const on=()=>prefs.on;function set(v){prefs.on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on:prefs.on}));}catch(_){}return prefs.on;}

// ── 순수 함수(CPU 검사가 부른다) ──
const waveNo=n=>{const k=Math.floor(fin(n,1));return clamp(k,1,1e6);};
// 물결 번호 → 모양. 첫 지역은 정해진 차례, 뒤 지역은 지역 번호로 섞은 차례(같은 번호는 늘 같다 — 멀티·돌아오기). 일곱째는 총공세.
function orderOf(r){if(r<=0)return FIRST;const L=[...FIRST];let s=(r*2654435761)>>>0;for(let i=L.length-1;i>0;i--){s=(Math.imul(s^s>>>13,1540483477)+r)>>>0;const j=s%(i+1);[L[i],L[j]]=[L[j],L[i]];}return L;}
function formOf(n){const k=waveNo(n),region=Math.floor((k-1)/7),slot=(k-1)%7,shape=slot===6?'all':orderOf(region)[slot];return {n:k,region,slot,shape,...FORM[shape]};}
// 마릿수: 지역이 갈수록 조금씩(지역마다 +4%, 1.5배에서 멈춤)
const size=n=>{const f=formOf(n);return Math.round(f.size*Math.min(1.5,1+.04*f.region));};
const few=()=>{const F=G(()=>window.__STORYWORLD_SURVIVAL_FEW_R4250__,null);return F&&F.on()?F:null;};/* R4250 시험판 '적고 강한 싸움' */
const groupSize=(n,cap)=>{const c=Math.max(6,fin(cap,30));return Math.max(4,Math.min(formOf(n).g,Math.floor(c*.72)));};
// 다음 무리가 나올 때인가. since = 앞 무리가 다 나온 뒤 흐른 초, alive = 살아 있는 물결 몹, room = 상한까지 남은 자리, want = 무리 크기
function ready(o){const s=+o.since,a=+o.alive,r=+o.room,w=+o.want;if(![s,a,r,w].every(Number.isFinite)||r<1||s<C.LULL_MIN)return false;if(s>=C.STUCK)return true;return r>=w*.7&&(a<=w*.3||s>=C.LULL_MAX);}
// 무리의 자리. hold = 다 모인 뒤 한꺼번에 걷는다. 돌려주는 gap = 포위에서 비어 있는 쪽 이름
function spots(o){const A=o.A,f=o.focus,sides=(o.sides||[]).filter(s=>s in BEAR),rnd=typeof o.rnd==='function'?o.rnd:Math.random,n=Number.isFinite(+o.n)?clamp(Math.floor(+o.n),0,200):0,idx=Math.abs(Math.floor(fin(o.index,0))),shape=o.shape==='all'?FINALE[idx%FINALE.length]:SHAPES.includes(o.shape)?o.shape:'herd';
 const out=[];let gap=null,hold=true;if(!n||!sides.length||!A||!f)return {list:out,gap,hold,side:null,shape};
 const at=(a,r)=>({x:clamp(f.x+Math.cos(a)*r,A.x0+.8,A.x1-.8),y:clamp(f.y+Math.sin(a)*r,A.y0+.8,A.y1-.8)}),R=C.RING_R,j=k=>(rnd()-.5)*k,side=sides[idx%sides.length],b=BEAR[side];
 const column=(s,k,m)=>{const a=BEAR[s],row=Math.floor(k/3),lane=k%3-1,r=R+row*.95+j(.25),w=lane*.95+j(.3);return at(a+Math.atan2(w,r)+m,Math.hypot(r,w));};
 // 살아 있는 쪽만 이어 붙인 각도(한 쪽 = 90도)
 const arcs=sides.slice().sort((p,q)=>BEAR[p]-BEAR[q]),onArc=u=>{const v=clamp(u,0,.99999)*arcs.length,i=Math.floor(v);return BEAR[arcs[i]]+(v-i-.5)*Math.PI*.485;};
 if(shape==='pincer'){const opp={E:'W',W:'E',N:'S',S:'N'}[side],two=sides.includes(opp)?[side,opp]:sides.length>1?[side,sides[(idx+1)%sides.length]]:[side],per=Math.ceil(n/two.length);for(let i=0;i<n;i++){const s=two[i%two.length],k=Math.floor(i/two.length),wide=Math.ceil(per/2),q=k%wide,row=Math.floor(k/wide);out.push(at(BEAR[s]+(wide>1?q/(wide-1)-.5:0)*.62+j(.02),R+row*1.05+j(.2)));}}
 else if(shape==='tide'){const wide=Math.max(1,Math.ceil(n/2));for(let i=0;i<n;i++){const q=i%wide,row=Math.floor(i/wide);out.push(at(b+(wide>1?q/(wide-1)-.5:0)*1.5,R+row*1.1+Math.abs(q/Math.max(1,wide-1)-.5)*1.6+j(.2)));}}
 else if(shape==='ring'){// 한쪽(이미 부순 둥지 쪽이 있으면 그쪽)이 비어 있다
  const dead=Object.keys(BEAR).filter(s=>!sides.includes(s)),open=dead.length?dead[idx%dead.length]:side;gap=NAME[open];
  if(dead.length)for(let i=0;i<n;i++)out.push(at(onArc((i+.5)/n)+j(.02),R+(i%2)*.9+j(.2)));
  else{const g0=BEAR[open]+C.GAP/2,span=TAU-C.GAP;for(let i=0;i<n;i++)out.push(at(g0+span*(n>1?i/(n-1):.5),R+(i%2)*.9+j(.2)));}}
 else if(shape==='spiral'){hold=false;const d=idx%2?-1:1,ph=rnd();for(let i=0;i<n;i++){const u=(((ph+d*(i+.5)/n)%1)+1)%1;out.push(at(sides.length===4?u*TAU:onArc(u),R+j(.3)));}}
 else if(shape==='hunt'){out.push(at(b,R+2.4));for(let i=1;i<n;i++){const a=i/(n-1)*TAU,r=1.7+(i%2)*.9,c0={x:Math.cos(b)*(R+2.4)+Math.cos(a)*r,y:Math.sin(b)*(R+2.4)+Math.sin(a)*r},d=Math.hypot(c0.x,c0.y);out.push(at(Math.atan2(c0.y,c0.x),Math.max(C.MIN_R,d)));}}
 else{const m=j(.24);for(let i=0;i<n;i++)out.push(column(side,i,m));}
 return {list:out,gap,hold,side,shape};}
// 보물함 한 개에 든 강화 수. 작은 함이 두 번 이어졌으면 이번엔 큰 함
const chestRoll=(r,miss)=>{const v=clamp(fin(r,0),0,1),big=fin(miss,0)>=2;return v>=.94?5:v>=.68||big?3:1;};
// 정화 폭주 게이지
const feverNew=()=>({g:0,n:0,until:-1,last:-99}),feverNeed=f=>Math.min(C.NEED_MAX,C.NEED+C.NEED_STEP*f.n);
function feverKill(f,t,w){if(!Number.isFinite(+t)||!(w>0)||t<f.until)return false;f.g+=w;f.last=t;if(f.g<feverNeed(f))return false;f.g=0;f.n++;f.until=t+C.FEVER;return true;}
function feverStep(f,t,dt){if(!Number.isFinite(+t)||!(dt>0)||t<f.until)return;if(t-f.last>C.KEEP)f.g=Math.max(0,f.g-C.DRAIN*dt);}
const living=e=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',big=e=>!!(e.boss||e.r600Boss||e.r1430Nest||e.r1482Obelisk||e.midboss);
function burstAt(t,last){t=fin(t,0);const a=t+C.BURST_WAIT,b=last+C.BURST_GAP;return b>a&&b<t+4?b:a;}/* 파도처럼 하나씩, 시계가 되감기면 바로 */
// 다음 터짐은 앞 터짐에서 가장 가까운 적(옆으로 번지는 것이 보이게)
function nextBurst(L,at){if(!L||!L.length)return -1;if(!at)return 0;let k=0,d=Infinity;for(let i=0;i<L.length;i++){const q=Math.hypot(L[i].x-at.x,L[i].y-at.y);if(q<d){d=q;k=i;}}return k;}
// 열리는 함은 영웅보다 화면 뒤, 옆으로 한 칸쯤 비킨다(떨어져 있던 쪽 먼저, 막히면 반대쪽)
const SEATS=Object.freeze([1.35,1.6,1.1]);
function chestSeat(c,p,ok,core){const s=(c.x-c.y)-(p.x-p.y)>=0?1:-1,far=q=>{if(!core)return true;const x=(q.x-q.y)-(core.x-core.y),y=((q.x+q.y)-(core.x+core.y))/2;/* 화면에서 구슬 체력 막대 자리 */return Math.hypot(q.x-core.x,q.y-core.y)>=C.CORE_R&&!(Math.abs(x)<2.2&&y>-.3&&y<2.6);};/* 구슬과 겹치지 않는 자리 먼저, 모자라면 영웅 바로 옆까지 */
 for(const near of core?[far,()=>true]:[far]){for(const d of SEATS)for(const k of [s,-s]){const q=k>0?{x:p.x+.05,y:p.y-d}:{x:p.x-d,y:p.y+.05};if(near(q)&&ok(q))return q;}
  if(core)for(const d of [1.3,1.6,1.9])for(const k of [s,-s]){const q={x:p.x+k*d,y:p.y-k*d};if(near(q)&&ok(q))return q;}}
 return {x:p.x-.75,y:p.y-.75};}
// 다 준 뒤 left 초 동안 옅어지고, 영웅이 함 뒤로 들어가면 옅게
function chestAlpha(c,p,left){const f=clamp(left/C.CHEST_OUT,0,1);if(!p)return f;const sx=(c.x-c.y)-(p.x-p.y),sy=((c.x+c.y)-(p.x+p.y))/2;return sy>.05&&sy<1.7&&Math.abs(sx)<1.5?Math.min(f,.3):f;}
// 얻은 것이 함(a)에서 튀어 올랐다가 영웅(b)에게 빨려 든다. k 0~1, up 은 튀는 높이(화면 점)
function giftAt(a,b,k,up){k=clamp(k,0,1);const e=k*k*(3-2*k)*k;return {x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e-Math.sin(Math.PI*Math.min(1,k*1.15)**.7)*up*(1-e)};}
function burstTargets(at,L){const out=[];for(const e of L||[]){if(!living(e)||big(e))continue;const d=Math.hypot(e.x-at.x,e.y-at.y);if(d<=C.BURST_R)out.push([d,e]);}return out.sort((a,b)=>a[0]-b[0]).slice(0,C.BURST_HIT).map(q=>q[1]);}

// 무리가 나오는 중에 부서진 둥지(gone) 쪽 남은 자리는 살아 있는 둥지로 돌린다
const sideOf=(q,f)=>{const a=Math.atan2(q.y-f.y,q.x-f.x);let best='E',d=9;for(const k in BEAR){const w=Math.abs(Math.atan2(Math.sin(a-BEAR[k]),Math.cos(a-BEAR[k])));if(w<d){d=w;best=k;}}return best;};
function redirect(L,i,f,gone,nest){return L.map((q,k)=>k<i||!gone.includes(sideOf(q,f))?q:nest(q));}
// ── 실행 ──
const now=()=>G(()=>time,0),B=()=>G(()=>window.__STORYWORLD_SURVIVAL_R600__.wings,null),snd=k=>{try{if(typeof sound==='function')sound(k);}catch(_){}},say=(t,s)=>{try{toast(t,s||2.4);}catch(_){}};
let lastBurst=null,st=null,fever=feverNew(),chests=[],queue=[],marks=[],miss=0,home=null,run=null,serial=0,shown=0,lastAt=NaN;
const solo=()=>!G(()=>B().multi(),false),base=()=>G(()=>!!room.survivalR600&&!room.survivalR600.duelR1430&&!room.towerR1431&&window.__STORYWORLD_SURVIVAL_R600__.here(),false);
function wipe(){st=null;chests=[];queue=[];marks=[];}
// 새 판이면 모두 처음부터, 방이 바뀌면 그 방에 놓인 것만 치운다
function sync(x){const S=x&&x.S;if(run!==S){run=S;fever=feverNew();miss=0;wipe();home=null;}if(home!==G(()=>room,null)){home=G(()=>room,null);wipe();}}
// 영웅이 코어에서 멀리 나가 있으면 포위·소용돌이는 영웅을 둘러싼다(고리가 경기장 안에 들어갈 때만)
function focusOf(shape,A,c){const p=G(()=>player,null);if(p&&p.hp>0&&(shape==='ring'||shape==='spiral')&&Math.hypot(p.x-c.x,p.y-c.y)>7){const m=C.RING_R+1.8;if(p.x-m>A.x0&&p.x+m<A.x1&&p.y-m>A.y0&&p.y+m<A.y1)return {x:p.x,y:p.y,hero:true};}return {x:c.x,y:c.y,hero:false};}
function settle(){if(!st||!st.held.length)return;const L=st.held;st.held=[];for(const e of L)if(living(e)&&e.r2990Pace>0)e.speed=e.r2990Pace;}
// 본진 물결의 몹 내보내기(R1430 step 이 0.35초마다 부른다). env: {alive,cap,low,sides,A,c,mob,leader,nest}
function spawn(x,t,env){try{sync(x);const w=x.w,f=formOf(w.n);
 if(!st||st.n!==w.n||st.x!==x){settle();st={x,n:w.n,f,k:0,list:[],i:0,made:[],held:[],focus:null,hold:false,until:0,last:t-C.LULL_MIN,led:false};stats.waves++;announce(f);}
 if(!env.sides.length){w.left=0;settle();return true;}
 const room0=Math.max(0,env.cap-env.alive),fewer=few(),want=Math.min(fewer?fewer.group.size:groupSize(w.n,env.cap),w.left);
 if(st.i>=st.list.length){if(fewer?!(room0>=want&&t-st.last>=fewer.group.rest&&(env.alive<=fewer.group.alive||t-st.last>=fewer.group.wait)):!ready({since:t-st.last,alive:env.alive,room:room0,want}))return true;
  const fo=focusOf(f.shape,env.A,env.c),s=spots({shape:f.shape,n:Math.min(want,Math.max(1,room0)),focus:fo,A:env.A,sides:env.sides,rnd:Math.random,index:st.k+x.side});
  if(fewer)s.list=s.list.map(q=>fewer.farther(q,fo,env.A));/* 커진 몸이 화면 가장자리에서 솟지 않게 조금 더 멀리서 */Object.assign(st,{list:s.list,i:0,made:[],focus:fo,hold:s.hold,until:t+C.HOLD,k:st.k+1});stats.groups++;if(s.gap)say('포위 · '+s.gap+'이 비어 있습니다',2.4);else if(st.k>1&&f.shape==='herd'&&s.side)say('떼몰이 · '+NAME[s.side],1.4);}
 {const gone=(st.sides||env.sides).filter(k=>!env.sides.includes(k));if(gone.length&&st.i<st.list.length)st.list=redirect(st.list,st.i,env.c,gone,env.nest);st.sides=env.sides.slice();}
 const p=G(()=>player,null),n=Math.min(env.low?4:6,st.list.length-st.i,w.left,room0);
 for(let q=0;q<n;q++){let at=st.list[st.i++];
  // 보이는 자리에서 솟아나지 않게: 영웅에게 너무 가깝거나 막힌 자리면 가장 가까운 살아 있는 둥지에서 나온다
  if(p&&Math.hypot(at.x-p.x,at.y-p.y)<C.MIN_R-1.5||G(()=>blocked(at.x,at.y,.45,room),false))at=env.nest(at);
  const lead=f.chest&&f.shape!=='all'&&!st.led,e=lead?env.leader(at):env.mob(at,fewer?fewer.wantsElite():(x.S.serial%13)===12);if(!e){st.i--;break;}
  if(lead){st.led=true;stats.leaders++;e.r2990Chest=true;}if(st.focus.hero)e.r600Core=false;st.made.push(e);w.left-=fewer?fewer.take(e,w.left,lead):1;stats.mobs++;}
 // 걸음 맞추기: 모이는 동안 서 있다가 다 모이면(또는 물결이 끝나면) 같은 걸음으로
 if(st.made.length){let v=0;for(const e of st.made)v+=e.r2990Raw??(e.r2990Raw=fin(e.speed,1)||1);v=v/st.made.length*f.pace;for(const e of st.made){e.r2990Pace=v;if(st.hold){if(!st.held.includes(e))st.held.push(e);e.speed=0;}else e.speed=v;}}
 if(st.i>=st.list.length||w.left<=0){st.list=[];st.i=0;st.last=t;settle();st.made=[];if(st.hold&&st.k>0)snd('boss');}
 return true;}catch(e){fail(e);return false;}}
function announce(f){title(f.name,f.line);}

// ── 매 프레임(R1430 step) ──
function step(x,dt,t){try{sync(x);if(st&&st.held.length&&(t>=st.until||x.w.phase!=='spawn'))settle();
 if(!solo()){return;}
 feverStep(fever,t,dt);if(t<fever.until){const p=G(()=>player,null);if(p&&p.attackCD>0)p.attackCD=Math.max(0,p.attackCD-dt*.3);}
 if(queue.length){let k=0;while(queue.length&&k<C.BURST_FRAME&&queue[0].at<=t){k++;const i=nextBurst(queue,lastBurst&&t-lastBurst.t<.6?lastBurst:null),q=queue[i];queue[i]=queue[0];queue[i].at=q.at;queue.shift();lastBurst={x:q.x,y:q.y,t};burst(q,t);}}
 for(const c of chests){const p=G(()=>player,null);if(c.tx!=null){const k=clamp((t-c.openAt)/.2,0,1),e=k*(2-k);c.x=c.fx+(c.tx-c.fx)*e;c.y=c.fy+(c.ty-c.fy)*e;for(const q of room.props)if(q&&q.r2990Chest===c){q.x=c.x;q.y=c.y;}if(k>=1)c.tx=c.ty=null;}if(!c.open&&(p&&p.hp>0&&Math.hypot(p.x-c.x,p.y-c.y)<C.TAKE&&t-c.at>.45||t-c.at>C.CHEST_WAIT||Number.isFinite(x.regionAt)))openChest(c,t);
  if(c.open&&c.give.length&&t>=c.next){c.next=t+.2;const q=c.give.shift();if(!c.give.length)c.endAt=t;marks.push({k:'gift',row:q.kind==='relic'?2:q.kind==='core'?1:0,x:c.x,y:c.y,at:t,life:C.GIFT,q});}
  if(c.open&&!c.give.length&&c.endAt==null)c.endAt=c.next;}
 for(const m of marks)if(m.k==='gift'&&!m.in&&t-m.at>=m.life*.94){m.in=true;row(m.q);snd(m.q.kind==='relic'?'clear':'upgrade');const p=G(()=>player,null);if(p)marks.push({k:'bloom',x:p.x,y:p.y,at:t,life:.34,s:.62});}
 if(chests.some(c=>gone(c,t))){for(const c of chests)if(gone(c,t))c.done=true;chests=chests.filter(c=>!c.done);room.props=room.props.filter(q=>!(q&&q.r2990Chest&&q.r2990Chest.done));}
 marks=marks.filter(m=>t>=m.at-1&&t-m.at<m.life);if(marks.length){fx.x=G(()=>player.x,0);fx.y=G(()=>player.y,0);fx.age=0;if(!effects.includes(fx))effects.push(fx);}else fx.age=9;
 hud(t);}catch(e){fail(e);}}
const gone=(c,t)=>c.open&&!c.give.length&&c.endAt!=null&&t>=c.endAt+C.GIFT*.5+C.CHEST_OUT;
const vacuum=()=>on()&&now()<fever.until;
const purgeSrc=()=>({kind:'r2990-purge',friendly:true,owner:'r2990',sourceHero:'r2990-purge'});
function feverOpen(t){stats.fevers++;const p=G(()=>player,null);if(p)marks.push({k:'bloom',x:p.x,y:p.y,at:t,life:.7,s:1.5});title('정화 폭주','조각이 모두 끌려오고, 쓰러진 적이 터집니다',true);snd('clear');}
function burst(q,t){stats.bursts++;if(marks.length<18)marks.push({k:'purge',x:q.x,y:q.y,at:t,life:.56});for(const e of burstTargets(q,room.enemies)){stats.burstHits++;try{hitEnemy(e,q.dmg,purgeSrc());}catch(err){fail(err);}}}
function onKill(e){if(!on()||!base()||!run)return;if(e.r2990Chest){if(solo())drop(e);}if(!solo())return;const t=now();
 if(t<fever.until){stats.feverKills++;if(!e.boss&&queue.length<C.BURST_QUEUE)queue.push({x:e.x,y:e.y,at:lastAt=burstAt(t,lastAt),dmg:Math.max(1,fin(e.maxHp,1)*(big(e)||e.r600Elite?.2:C.BURST_DMG))});return;}
 if(feverKill(fever,t,(e.r2990Chest?8:e.r600Elite?3:1)+(e.r4250?e.r4250.n-1:0))){feverOpen(t);}}

// ── 보물함 ──
function drop(e){const A=G(()=>room.survivalR600.arena,null);if(!A||chests.length>=6)return;const c={x:clamp(e.x,A.x0+1,A.x1-1),y:clamp(e.y,A.y0+1,A.y1-1),at:now(),open:false,openAt:0,give:[],next:0,endAt:null,k:e.r2990Kind||0};chests.push(c);stats.chests++;
 room.props.push({id:'r2990:chest:'+(++serial),r2990Chest:c,x:c.x,y:c.y,solid:false,visible:true,autoTargetEligible6:false,label:'보물함',height:64});say('보물함이 떨어졌습니다',2);snd('pickup');}
function openChest(c,t){c.open=true;c.openAt=t;c.next=t+.42;stats.opened++;/* 영웅을 가리지 않게 옆 뒤로 튀어 가서 열린다 */{const p=G(()=>player,null);if(p&&Math.hypot(p.x-c.x,p.y-c.y)<3){const q=chestSeat(c,p,z=>!G(()=>blocked(z.x,z.y,.35,room),false),G(()=>room.survivalR600.centre,null));c.fx=c.x;c.fy=c.y;c.tx=q.x;c.ty=q.y;}}const k=c.k||chestRoll(Math.random(),miss);miss=k===1?miss+1:0;const L=G(()=>window.__STORYWORLD_SURVIVAL_GRANT_R2990__(k),[])||[];stats.gifts+=L.length;c.give=L.map(q=>({name:q.name,kind:q.kind,note:q.kind==='mend'?'':'단계 '+q.level}));
 const r=G(()=>window.__STORYWORLD_SURVIVAL_RELIC_R1482__.gift(k>=3),null);if(r){stats.relics++;c.give.push({name:r.name,kind:'relic',note:r.made?'조합 완성':'새 성유물'});}
 marks.push({k:'bloom',x:c.tx??c.x,y:c.ty??c.y,at:t+.2,life:.8,back:true,s:k===5?2.4:k===3?1.9:1.5});rowsOpen(k);snd('clear');}

// ── 그림 ── 시트 석 장(qa/r2990/art, 직접 지은 모델과 잡음·거리장). 코드로 그린 도형 없음
const SHEET=Object.freeze({chest:Object.freeze({p:'assets/r2990/chest.webp',c:224,cols:5,n:10}),purge:Object.freeze({p:'assets/r2990/purge.webp',c:192,cols:4,n:12}),bloom:Object.freeze({p:'assets/r2990/bloom.webp',c:256,cols:5,n:14}),gift:Object.freeze({p:'assets/r2990/gift.webp',c:96,cols:8,n:8})}),asked=new Map();
function image(p){const im=G(()=>readyImage(p)?.image,null);if(im)return im;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);G(()=>{Promise.resolve(ensureImages([p])).catch(()=>{});});}return null;}
const fx={type:'r2990',r720Shared:true,x:0,y:0,age:0,life:1,alpha:1},OWN=Object.freeze({purge:Object.freeze({id:'r2990:purge',kind:'projectile',sourcePath:SHEET.purge.p,groundAligned:false}),bloom:Object.freeze({id:'r2990:bloom',kind:'projectile',sourcePath:SHEET.bloom.p,groundAligned:false}),back:Object.freeze({id:'r2990:back',kind:'projectile',sourcePath:SHEET.bloom.p,groundAligned:true}),gift:Object.freeze({id:'r2990:gift',kind:'projectile',sourcePath:SHEET.gift.p,groundAligned:false})});
function paint(){const g=ctx,t=now(),u=TILE*zoom,ah=G(()=>actorHeight(),60);for(const m of marks){const S=SHEET[m.k],im=image(S.p),k=(t-m.at)/m.life;if(!im||!(k>=0&&k<1))continue;if(m.k==='gift'){drawGift(m,S,im,k,ah);continue;}const f=Math.min(S.n-1,Math.floor(k*S.n)),q=project(m.x,m.y),s=m.k==='purge'?u*3.7:ah*1.9*(m.s||1);
  const run=()=>{g.save();try{g.globalCompositeOperation='source-over';g.globalAlpha=.66;if(m.k==='purge')g.filter=k<.36?'brightness(1.3) saturate(1.35)':'brightness(1.12) saturate(1.3)';g.drawImage(im,f%S.cols*S.c,Math.floor(f/S.cols)*S.c,S.c,S.c,q.x-s/2,m.k==='purge'?q.y-ah*.42-s/2:q.y-ah*.1-s*.74,s,s);}finally{g.restore();}};if(typeof g.scope==='function')g.scope(m.back?OWN.back:OWN[m.k],run);else run();}}
// 보석 하나: 앞선 자리 둘이 옅게 따라온다
function drawGift(m,S,im,k,ah){const g=ctx,p=G(()=>player,null);if(!p)return;const a=project(m.x,m.y),b=project(p.x,p.y);a.y-=ah*.55;b.y-=ah*.5;const s=ah*.98*(k<.2?.5+2.5*k:k>.8?1-(k-.8)*2.2:1),run=()=>{g.save();try{g.globalCompositeOperation='source-over';for(const [d,al] of [[.14,.18],[.07,.36],[0,.95]]){const z=k-d;if(z<0)continue;const q=giftAt(a,b,z,ah*1.3),f=Math.floor(z*22)%S.n;g.globalAlpha=al;g.drawImage(im,f*S.c,m.row*S.c,S.c,S.c,q.x-s/2,q.y-s/2,s,s);}}finally{g.restore();}};if(typeof g.scope==='function')g.scope(OWN.gift,run);else run();}
function drawChest(p){const c=p.r2990Chest,S=SHEET.chest,im=image(S.p);if(!im)return;const t=now(),q=project(c.x,c.y),ah=G(()=>actorHeight(),60),s=ah*1.55,a=t-c.at,o=t-c.openAt;
 const f=c.open?Math.min(S.n-1,1+Math.floor(Math.max(0,o-.12)*18)):0,hop=a<.42?Math.sin(Math.PI*a/.42)*ah*.75:c.open?0:Math.max(0,Math.sin((a-.42)*2.6))**6*ah*.10,leap=c.open&&o<.2?Math.sin(Math.PI*o/.2)*ah*.5:0,fade=c.open?chestAlpha(c,G(()=>player,null),c.endAt==null?9:c.endAt+C.GIFT*.5+C.CHEST_OUT-t):1;
 ctx.save();try{ctx.globalAlpha=fade;ctx.drawImage(im,f%S.cols*S.c,Math.floor(f/S.cols)*S.c,S.c,S.c,q.x-s/2,q.y-s*.76-hop-leap,s,s);}finally{ctx.restore();}}

// ── 화면 글 ── 물결 이름 붓글씨 · 폭주 게이지 · 보물함에서 나온 것
let elT=null,elR=null,elG=null,elV=null,tT=0,tR=0;
function css(){if(document.getElementById('r2990Css'))return;const s=document.createElement('style');s.id='r2990Css';s.textContent="@font-face{font-family:'SWBrush2990';src:url('assets/r2293/brush.woff2') format('woff2');font-display:swap}"+
 "#r2990Title{position:fixed;left:50%;top:21%;transform:translate(-50%,0) scale(1);z-index:8978;pointer-events:none;text-align:center;color:#f1ece0;text-shadow:0 0 3px #0b0b0e,0 2px 0 #0b0b0e,2px 0 0 #0b0b0e,-2px 0 0 #0b0b0e,0 0 14px #0b0b0ecc;opacity:0;transition:opacity .35s,transform .35s cubic-bezier(.2,1.6,.4,1);white-space:nowrap}#r2990Title.on{opacity:1}#r2990Title:not(.on){transform:translate(-50%,0) scale(1.25)}#r2990Title b{display:block;font:400 clamp(34px,7.6vh,74px)/1 'SWBrush2990','Nanum Brush Script',serif}#r2990Title span{display:block;margin-top:2px;font:600 clamp(12px,1.9vh,16px) 'Malgun Gothic',sans-serif;letter-spacing:.04em}#r2990Title.gold b{color:#FFC648}"+
 "#r600Hud .r2990w{margin:9px auto 0;display:flex;align-items:center;justify-content:center;gap:7px;width:max-content;font:600 11px/1 'Malgun Gothic',sans-serif;letter-spacing:.06em;color:#e6c27a}#r600Hud .r2990w.on{color:#a8f0e4}#r600Hud .r2990g{width:186px;height:6px;border-radius:3px;background:rgba(0,0,0,.55);box-shadow:0 0 0 1px rgba(255,198,72,.28) inset;overflow:hidden}#r600Hud .r2990g i{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#8d5a16,#ffc648)}#r600Hud .r2990g.on{box-shadow:0 0 0 1px #ffc648 inset}#r600Hud .r2990g.on i{background:linear-gradient(90deg,#58d8c2,#f0fff8)}"+
 "#r2990Veil{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse at 50% 52%,transparent 62%,rgba(28,127,116,.24) 100%)}#r2990Veil.on{opacity:1}"+
 "#r2990Rows{position:fixed;left:50%;bottom:23%;transform:translateX(-50%);z-index:8978;pointer-events:none;display:flex;flex-flow:row wrap;justify-content:center;align-items:center;gap:5px 6px;width:min(620px,92vw);opacity:0;transition:opacity .35s}#r2990Rows.on{opacity:1}#r2990Rows h4{margin:0;flex:0 0 100%;text-align:center;font:400 clamp(24px,4.6vh,42px)/1 'SWBrush2990','Nanum Brush Script',serif;color:#ffc648;text-shadow:0 0 3px #0b0b0e,0 2px 0 #0b0b0e,0 0 12px #0b0b0ecc}#r2990Rows div{padding:4px 14px;border-radius:6px;background:rgba(10,7,9,.78);box-shadow:0 0 0 1px rgba(230,194,122,.5) inset;font:600 clamp(12px,2vh,15px) 'Malgun Gothic',sans-serif;color:#efe6d6;animation:r2990pop .28s cubic-bezier(.2,1.7,.4,1) both}#r2990Rows div em{font-style:normal;color:#c9b88c;margin-left:8px;font-weight:400}#r2990Rows div.relic{color:#a8f0e4;box-shadow:0 0 0 1px #58d8c2 inset}@keyframes r2990pop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}"+
 "body.r600Modal #r2990Title,body.r600Modal #r2990Rows{opacity:0!important}@media (max-height:500px){#r2990Title{top:26%}#r2990Rows{bottom:30%}}@media (prefers-reduced-motion:reduce){#r2990Title,#r2990Rows div{transition:opacity .2s;animation:none}}";document.head.appendChild(s);}
const mk=id=>{css();const d=document.createElement('div');d.id=id;d.setAttribute('aria-hidden','true');document.body.appendChild(d);return d;};
function title(a,b,gold){try{if(!elT||!elT.isConnected)elT=mk('r2990Title');elT.innerHTML='<b></b><span></span>';elT.firstChild.textContent=a;elT.lastChild.textContent=b||'';void elT.offsetWidth;elT.className=gold?'on gold':'on';tT=now()+(gold?C.FEVER_TITLE:1.9);}catch(e){fail(e);}}
function rowsOpen(k){try{if(!elR||!elR.isConnected)elR=mk('r2990Rows');elR.innerHTML='';const h=document.createElement('h4');h.textContent=k===5?'큰 보물함 · 다섯':k===3?'보물함 · 셋':'보물함';elR.appendChild(h);elR.className='on';tR=now()+3.4;}catch(e){fail(e);}}
function row(q){try{if(!elR)return;const d=document.createElement('div');if(q.kind==='relic')d.className='relic';d.textContent=(q.kind==='relic'?q.note+' · ':'')+q.name;if(q.kind!=='relic'&&q.note){const m=document.createElement('em');m.textContent=q.note;d.appendChild(m);}elR.appendChild(d);tR=now()+1.9;}catch(e){fail(e);}}
let gW=-1,gOn=null;
function hud(t){if(elT&&elT.className&&(t>=tT||t<tT-9))elT.className='';if(elR&&elR.className&&(t>=tR||t<tR-9))elR.className='';if(t<shown+.1&&t>shown-1)return;shown=t;const H=document.getElementById('r600Hud');if(!H)return;
 if(!elG||elG.parentNode!==H){css();elG=document.createElement('div');elG.className='r2990w';elG.innerHTML='<b>정화</b><div class="r2990g"><i></i></div>';H.appendChild(elG);gW=-1;gOn=null;}
 const hot=t<fever.until,v=Math.round(100*(hot?(fever.until-t)/C.FEVER:fever.g/feverNeed(fever)));if(v!==gW){gW=v;elG.lastChild.firstChild.style.transform='scaleX('+v/100+')';}
 if(hot!==gOn){gOn=hot;elG.className=hot?'r2990w on':'r2990w';elG.lastChild.className=hot?'r2990g on':'r2990g';elG.firstChild.textContent=hot?'폭주':'정화';if(!elV||!elV.isConnected)elV=mk('r2990Veil');elV.className=hot?'on':'';}}
function quietUi(){for(const e of [elT,elR,elV])if(e)e.className='';gOn=null;}

// ── 엔진에 잇기 ──
let installed=false;const keep=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
function install(){if(installed||typeof killEnemy!=='function'||typeof drawProp!=='function'||typeof drawEffect!=='function')return installed;installed=true;
 const kb=killEnemy;killEnemy=keep(function(e,...a){const f=!!e&&!e.deadRecorded,r=kb.call(this,e,...a);if(f&&e.deadRecorded)try{onKill(e);}catch(x){fail(x);}return r;},kb);
 const pb=drawProp;drawProp=keep(function(p,...a){if(p&&p.r2990Chest){if(G(()=>B().prePass(),false))return;try{const d=()=>drawChest(p);if(typeof ctx.scope==='function')ctx.scope({id:p.id,kind:'prop',x:p.x,y:p.y,groundAligned:false,sourcePath:SHEET.chest.p},d);else d();}catch(e){fail(e);}return;}return pb.call(this,p,...a);},pb);
 const eb=drawEffect;drawEffect=keep(function(f,...a){if(f===fx){try{if(on())paint();}catch(e){fail(e);}return;}return eb.call(this,f,...a);},eb);
 try{const iv=setInterval(()=>{try{if(gOn!==null&&!base())quietUi();}catch(_){}},700);iv?.unref?.();}catch(_){}
 return true;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_SURVIVAL_SURGE_R2990__=Object.freeze({revision:REV,on,set,size:n=>on()?size(n):0,label:n=>on()?formOf(n).name:'',spawn,step,vacuum,warm:()=>{for(const k in SHEET)image(SHEET[k].p);},
 qa:Object.freeze({drop:(x,y,k)=>drop({x,y,r2990Kind:k}),fever:()=>{const t=now();fever.g=1e9;const o=feverKill(fever,t,1);if(o)feverOpen(t);return o;},grant:n=>window.__STORYWORLD_SURVIVAL_GRANT_R2990__(n)}),
 inspect:()=>({revision:REV,on:on(),installed,wave:st?{n:st.n,shape:st.f.shape,group:st.k,left:st.x.w.left,held:st.held.length,hero:!!st.focus?.hero}:null,fever:{...fever,need:feverNeed(fever),hot:now()<fever.until},chests:chests.map(c=>({x:c.x,y:c.y,open:c.open})),queue:queue.length,marks:marks.length,miss,stats:{...stats},lastError,GPU:false}),
 pure:Object.freeze({chestSeat,chestAlpha,giftAt,nextBurst,C,SHAPES,GAPS,BEAR,FORM,formOf,size,groupSize,ready,spots,chestRoll,feverNew,feverNeed,feverKill,feverStep,burstTargets,burstAt})});
})();
