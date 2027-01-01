/* R1672 지역마다 다른 적의 접근 방식 — 적이 서는 대형, 깨어나는 때, 걷고 치는 박자, 집결의 모양이 지역마다 다르다.
 * 사용자 2026-12-23 "어느 지역을 가도 똑같은 몹 웨이브와 동일한 연출이 반복되지 않도록",
 *                  "지역·맵마다 고유한 공간 문법(… 적 조합과 AI 압박 패턴)이 전투 선택지를 실제로 바꾸도록", "행동 리듬·전조…가 구별되게".
 *  · 값은 자료(region-score-r1670-data.js)의 from(대형)·beat(박자)·order(차례)·opt 에서 읽는다. 56개 지역의 짝이 모두 다르다.
 *  · 대형: R373 분대(같은 종류 6마리)를 길에 맞춰 세운다. 영웅이 실제로 걸어올 방향(입구에서 오는 길)을 앞으로 삼고, 길이 좁으면 줄로 줄어든다.
 *      ring 반지 · noose 올가미 · pincer 양옆 · front 벽 · rear 셋은 앞, 셋은 뒤에서 · file 한 줄 · ahead 길목 방진 · wind 한쪽 · swirl 도는 원 · guard 문지기 · near/late 뭉침 · mix 분대마다 다름
 *  · 깨어남: 대형은 영웅을 바라보며 기다리다가, 안에 들어서거나 하나라도 맞거나 눈앞에서 2.5초 머무르면 한꺼번에 나선다. 깨어난 뒤에는 쓰러질 때까지 쫓는다(R390).
 *  · 박자: 걸음에만 배율(최대 1.35, 평균은 예전과 비슷)을 주고, 셋 넘게 붙었을 때만 공격 시작을 잠깐(최대 1.4초) 맞춘다. 돌진은 없다.
 *  · 집결(R78): 자리만 그 지역의 대형으로 바꾼다. 몇 묶음으로 나오는지(R905)·마릿수·표식 중간보스는 그대로다.
 *  · 전조는 몸동작뿐이다(바라봄 → 한꺼번에 걸음). 바닥 표시·새 그림은 없다. 체력·피해·속도·쿨다운 값은 바꾸지 않는다.
 *  · 혼자 하는 본편만. 꿈 층(사몽)·무한생존·탑·협동·EGO 재방문·표에 없는 지역(마을·쉼터)은 예전 그대로.
 *  끄기: 설정 '지역마다 다른 적의 접근 방식', localStorage['storyworld.r1672.press']='{"on":false}'. 점검: window.__STORYWORLD_PRESS_R1672__.inspect() */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_PRESS_R1672__)return;
const REV='R1672-press-1',KEY='storyworld.r1672.press',S=window.__STORYWORLD_REGION_SCORE_R1670__;
let prefs={on:true};try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof v?.on==='boolean')prefs.on=v.on;}catch(_){}
const stats={placed:0,kept:0,stayed:0,woken:0,hits:0,rears:0,waves:0,held:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TAU=Math.PI*2,D=Math.PI/180,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};

// ── 대형(순수) ── a: 영웅이 걸어오는 쪽으로의 깊이(음수 = 영웅 쪽), b: 옆. half: 몸 가운데가 설 수 있는 길의 반폭. role: rear 숨었다 뒤에서 · post 자리 지킴 · orbit 도는 몫
const STEP=1.15,ROW=1.12,WIDE=1.26,TIGHT=1.35;/* WIDE: 방진·문지기·한쪽 대형의 간격. 좁으면 그냥 뭉친 무리로 보인다(심사 12-23) */
const line=(n,step)=>Array.from({length:n},(_,i)=>(i-(n-1)/2)*step);
function rowsOf(n,half,step,cap,row=ROW){const w=Math.max(1,Math.min(cap,Math.floor(2*half/.95)+1)),out=[];for(let r=0,left=n;left>0;r++){const k=Math.min(w,left);const s=k>1?Math.min(step,2*half/(k-1)):0,b=line(k,s).sort((x,y)=>Math.abs(x)-Math.abs(y));for(const v of b)out.push({a:r*row,b:v});left-=k;}return out;}
function column(n,half){const two=n>7&&half>=.5,k=two?2:1;return Array.from({length:n},(_,i)=>({a:(Math.floor(i/k)-(Math.ceil(n/k)-1)/2)*STEP,b:two?(i%2?.5:-.5):0}));}
function arcs(n,R,half,open,role){const out=[];for(let r=R,left=n;left>0;r+=STEP){const Rb=Math.min(r,half),span=TAU-open*D,cap=Math.max(2,Math.floor(span*Math.min(r,(r+Rb)/2)*.92/1.05)+(open?1:0)),k=Math.min(cap,left);
  for(let i=0;i<k;i++){const f=open?-span/2+(k>1?span*i/(k-1):span/2):TAU*(i+.5)/k;out.push({a:r*Math.cos(f),b:Rb*Math.sin(f),...(role?{role}:{})});}left-=k;if(out.length>60)break;}
 return out;}
const tight=l=>{for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if(Math.hypot(l[i].a-l[j].a,l[i].b-l[j].b)<.84)return true;return false;};
function slots(form,n,o={}){const half=Math.max(0,fin(o.half)?o.half:8),big=!!o.big;let s=null;if(!(n>0))return[];
 switch(form){
  case'ring':s=half<TIGHT?null:arcs(n,big?4.8:3.1,half,100);break;
  case'noose':s=half<TIGHT?null:arcs(n,big?6:5,half,0);break;
  case'swirl':s=half<TIGHT?null:arcs(n,big?4.8:2.7,half,0,'orbit');break;
  case'pincer':{if(half<TIGHT)break;const B=Math.min(big?4:3,half),l=Math.ceil(n/2);s=Array.from({length:n},(_,i)=>{const side=i%2?1:-1,k=Math.floor(i/2),m=side<0?l:n-l,per=5,c=Math.floor(k/per),in_=Math.min(per,m-c*per);return{a:((k%per)-(in_-1)/2)*STEP,b:side*(half-B>=c*ROW?B+c*ROW:Math.max(.5,B-c*ROW))};});break;}
  case'front':s=rowsOf(n,half,1.3,big?12:7);break;
  case'ahead':s=rowsOf(n,half,WIDE,big?4:3,WIDE);{const m=WIDE/2;s=s.map(p=>({...p,a:p.a-m}));}break;
  case'wind':{if(half<2.1)break;const per=big?5:3,c=Math.ceil(n/per),far=Math.min(half,(big?4:2)+Math.max(0,c-1)*WIDE);s=Array.from({length:n},(_,i)=>{const k=Math.floor(i/per),m=Math.min(per,n-k*per);return{a:((i%per)-(m-1)/2)*1.4,b:far-k*WIDE};});if(s.some(p=>p.b<1.9&&!big))s=null;break;}
  case'rear':{const f=Math.ceil(n/2),h=rowsOf(f,Math.min(half,1.6),1.1,3),b=rowsOf(n-f,Math.min(half,1.8),1.2,3);s=[...h,...b.map(p=>({a:p.a+1.4+ROW*Math.ceil(f/3),b:p.b,role:'rear'}))];break;}
  case'guard':{const p=Math.min(3,Math.ceil(n/2)),k=big?Math.ceil(n/2):p,post=rowsOf(k,half,1.3,big?5:3,WIDE),out=rowsOf(n-k,half,1.9,big?5:3,WIDE);s=[...post.map(q=>({a:q.a+2.2,b:q.b,role:'post'})),...out.map(q=>({a:-1.2-q.a,b:q.b}))];break;}
  case'file':s=column(n,half);break;
  default:return null;}
 if(!s||s.some(p=>Math.abs(p.b)>half+1e-9)||tight(s.filter(p=>p.role!=='rear')))s=column(n,half);
 return s;}
const cluster=n=>Array.from({length:n},(_,i)=>i?{a:Math.cos(i*1.26)*1.15,b:Math.sin(i*1.26)*1.15}:{a:0,b:0});
const MIX=['front','ring','pincer','file','rear','wind','guard','swirl'];
const formFor=(id,z,k)=>z.from==='mix'?MIX[(hash(id)+k*3)%MIX.length]:z.from;

// ── 박자(순수) ── w 걸음 배율(음수 = 왔던 길로), go 지금 공격을 시작해도 되는가. s={t 지역 시각, i 차례, phase 분대 어긋남, faced 영웅이 보는가, still 영웅이 가만히 있는가, woke 깨어난 뒤 초}
const TOP=1.35;
function tempo(beat,opt,s={}){const o=opt||{},num=(v,d)=>fin(v)&&v>0?v:d,on=num(o.on,2.2),off=num(o.off,.8),t=fin(s.t)?s.t:0,i=fin(s.i)?s.i:0;
 const cyc=(lo,ph)=>{const T=on+off,u=(((t+ph*T)%T)+T)%T,go=u<on;return{w:go?Math.min(TOP,(T-Math.max(0,lo)*off)/on):lo,go};};
 switch(beat){
  case'march':return cyc(.2,0);
  case'burst':return cyc(.15,fin(s.phase)?s.phase:0);
  case'freeze':return cyc(0,0);
  case'rewind':return cyc(-.9,0);
  case'turns':{const mine=(Math.floor(t/on)+i)%2===0;return{w:mine?TOP:.6,go:mine};}
  case'gaze':return s.faced?{w:.45,go:false}:{w:1.25,go:true};
  case'hush':return s.still?{w:.25,go:false}:{w:1.25,go:true};
  case'rise':{const up=(fin(s.woke)?s.woke:99)>=i*num(o.gap,.5);return up?{w:1.05,go:true}:{w:0,go:false};}}
 return{w:1,go:true};}
const capOf=(beat,opt)=>Math.min(1.4,(['march','burst','freeze','rewind'].includes(beat)?(opt?.off||.8)+.1:1.2));

// ── 깨어남(순수) ── dn 가장 가까운 적까지, dc 대형 가운데까지, along 가운데를 지나친 칸, linger 눈앞에 머문 초
const NEAR={ring:1.9,noose:2.2,pincer:2,ahead:4.2,wind:4.4,swirl:4.4,rear:4.6,front:5.2,guard:5.4},CENTER={ring:2.6,noose:3.6,pincer:2.6,rear:4.4},SIGHT=7.15,HOLD=2.5;
function wakes(form,order,opt,s){if(order==='gate')return s.dn<=2.2||s.dc<=(opt?.near||6)*.5||s.along>1&&s.dn<=5||s.linger>=HOLD*1.4;
 return s.dn<=(NEAR[form]??5.6)||s.dc<=(CENTER[form]??0)||s.along>1&&s.dn<=6||s.linger>=HOLD;}

// ── 다가오는 길(순수) ── 3.2칸 밖에서만 쓴다(그 안은 R425 가 자리를 잡는다). 돌려주는 값은 영웅에서의 어긋남
function steer(form,s){const k=Math.max(0,s.woke||0);switch(form){
  case'ring':case'noose':case'swirl':{const R=Math.max(1.7,(s.d0||4)-.6-.9*k),f=(s.th||0)+(form==='swirl'?s.spin*.5*k:0);return{x:Math.cos(f)*R,y:Math.sin(f)*R};}
  case'pincer':{const b=s.b<0?-2:2;return{x:-s.ty*b,y:s.tx*b};}
  case'front':{const b=clamp(s.b||0,-3.2,3.2);return{x:s.tx*1.3-s.ty*b,y:s.ty*1.3+s.tx*b};}
  case'wind':return{x:s.wx*1.9-s.wy*((s.i%3)-1)*1.1,y:s.wy*1.9+s.wx*((s.i%3)-1)*1.1};
  case'late':return s.past?{x:s.past.x-s.hx,y:s.past.y-s.hy}:null;
  case'ahead':{const l=Math.hypot(s.vx,s.vy);return l>.4?{x:s.vx*Math.min(1,2.6/l),y:s.vy*Math.min(1,2.6/l)}:null;}}
 return null;}

// ── 게임 쪽 ──
const T=()=>typeof time==='number'&&fin(time)?time:0,here=()=>typeof room!=='undefined'&&room?room:null,hero=()=>typeof player!=='undefined'&&player&&fin(player.x+player.y)?player:null;
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const zoneOf=r=>prefs.on&&S&&r&&Array.isArray(r.enemies)&&G(()=>layer,'')==='STORY'&&r.layer!=='DREAM'&&!r.samongR103&&!r.survivalR600&&!r.towerR193&&!r.egoVisitId151&&!r.exploration?.samongR103&&!r.exploration?.samongR115&&solo()?S.zoneOf(r.id):null;
const phaseOf=r=>G(()=>{const W=window.__STORYWORLD_WORLD_COMBAT_R78__;return W?.controlled?.(r)?W.state(r)?.phase||null:null;},null);
const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead';
const ordinary=e=>!!e&&!(e.boss||e.midboss||e.wardChampionR81||e.persona||e.trial||e.cosmic||e.r61Summoned||e.r61Clone||e.r170Tower||e.r446Pillar||e.r251Circle||e.towerR193||e.r193Tower||e.prop||e.object);
const shown=e=>alive(e)&&e.spawnState==='active'&&fin(e.x+e.y);
const body=e=>Math.max(.28,Number(e?.combatProfile?.bodyBlock?.r)||Number(e?.radius)||.28);
const roomy=e=>body(e)+.15;/* 엔진 R54 reconcile 이 벽에 가까운 몸을 다른 자리로 옮기는 잣대(몸+.14)보다 조금 넉넉하게 */
const isBlocked=(x,y,rad,r)=>G(()=>typeof blocked==='function'&&blocked(x,y,rad,r)===true,true);
const sees=(a,b,r)=>G(()=>typeof clearLine!=='function'||clearLine(a,b,r),false);
const held=e=>G(()=>window.__STORYWORLD_RALLY_WAVES_R905__?.held?.(e)===true,false);
const look=(e,p)=>{if(typeof facing==='function')e.direction=facing(p.x-e.x,p.y-e.y);};
const states=new WeakMap(),newborn=new WeakMap();let cur=null;
/* 지금 방의 상태. by: 적 → {q 무리, i 차례, role, x·y 선 자리}. 적 객체에는 아무것도 달지 않는다(JSON 으로 본뜨는 코드가 있다). */
/* 갓 만든 분대인가(불러온 저장이 아닌가): R373 이 모으기 전에는 만든 자리(r373From)에 그대로 있다. R373 과 같은 잣대 */
const untouched=rows=>rows.every(e=>e.hp>=e.maxHp-1e-6&&(!e.r373From||hyp(e,e.r373From)<=.05));
/* R3740: 아직 안 나온 둘째 무리도 제 분대의 하나다. 자리는 받지 않고, 걸어 들어온 뒤에는 장치·쉼·놓침을 분대와 함께 따른다 */
const later=e=>e.spawnState==='hidden'&&G(()=>window.__STORYWORLD_MOB_DENSITY_R3740__.held(e),false)===true;
function groups(r){const m=new Map();for(const e of r.enemies)if(ordinary(e)&&alive(e)&&e.squadR373&&(e.spawnState==='active'||later(e))&&fin(e.x+e.y)){if(!m.has(e.squadR373))m.set(e.squadR373,[]);m.get(e.squadR373).push(e);}return m;}
function begin(r,z){const st={r,z,id:r.id,squads:[],by:new Map(),queue:[],hidden:new Set(),loose:null,rally:null,seen:new WeakSet(),crowd:0,calm:false,spell:null,primed:false,wind:(hash(r.id)%4)*90+45,spin:hash(r.id)&1?1:-1,trail:[],vx:0,vy:0,still:0,face:null,start:null},m=groups(r),born=newborn.get(r),h0=hero();if(h0)st.start={x:h0.x,y:h0.y};
 const en=r.exploration?.entry||r.r72Entry||hero()||{x:0,y:0};let k=0;
 for(const [id,rows] of m){rows.sort((a,b)=>(a.r373Slot||0)-(b.r373Slot||0));const f=born?born.has(id):untouched(rows),a=rows[0].r373Anchor;
  const q={id,k,form:formFor(r.id,z,k),members:rows,x:0,y:0,tx:1,ty:0,half:8,awake:false,wokeAt:0,linger:0,phase:(hash(id)%97)/97,hp:new Map(),fresh:f,placed:false};k++;q.x=fin(a?.x+a?.y)&&f?a.x:rows.reduce((s,e)=>s+e.x,0)/rows.length;q.y=fin(a?.x+a?.y)&&f?a.y:rows.reduce((s,e)=>s+e.y,0)/rows.length;
  st.squads.push(q);rows.forEach((e,i)=>st.by.set(e,{q,i,role:null,x:e.x,y:e.y,b:0}));}
 st.queue=st.squads.slice().sort((a,b)=>hyp(a,en)-hyp(b,en));states.set(r,st);return st;}
/* 영웅이 이 자리로 걸어올 방향: 입구에서 오는 길의 마지막 6칸 */
function heading(r,c){const en=r.exploration?.entry||r.r72Entry||hero()||{x:c.x+1,y:c.y};let p=null;try{p=typeof findPath==='function'?findPath({x:en.x,y:en.y},{x:c.x,y:c.y},r,.31):null;}catch(_){}
 const l=[{x:en.x,y:en.y},...(Array.isArray(p)?p.filter(v=>v&&fin(v.x+v.y)).map(v=>({x:v.x,y:v.y})):[])];if(hyp(l[l.length-1],c)>.6)l.push({x:c.x,y:c.y});
 let left=6,i=l.length-1,q=l[i];while(i>0&&left>0){const a=l[i],b=l[i-1],d=hyp(a,b);if(d>=left){q={x:a.x+(b.x-a.x)*left/(d||1),y:a.y+(b.y-a.y)*left/(d||1)};left=0;}else{left-=d;q=b;i--;}}
 const d=hyp(c,q);return d>.05?{x:(c.x-q.x)/d,y:(c.y-q.y)/d}:{x:1,y:0};}
/* 들어서자마자 싸움이 붙지 않게(도입 구간): 입구에서 가까운 분대는 같은 길의 다음 분대(없으면 집결실) 쪽으로 길을 따라 물린다. 물릴 곳이 없으면 뭉친 채 둔다 */
const REACH={ring:3.2,noose:5.2,swirl:2.8,file:3,guard:3.4,pincer:2,rear:1};
function backOff(st,q){const r=st.r,s=st.start;if(!s)return;const need=8.2+(REACH[q.form]??1.2);if(hyp(q,s)>=need)return;const d0=hyp(q,s),route=q.members[0]?.wardRouteR81;let to=null;
 for(const o of st.squads)if(o!==q&&hyp(o,s)>d0+3&&(o.members[0]?.wardRouteR81===route)&&(!to||hyp(o,q)<hyp(to,q)))to=o;const g=to||r.exploration?.worldWardR81?.gatherAnchor;if(!g)return;
 let p=null;try{p=typeof findPath==='function'?findPath({x:q.x,y:q.y},{x:g.x,y:g.y},r,.31):null;}catch(_){}
 let a={x:q.x,y:q.y},best=null,walked=0;for(const b of Array.isArray(p)?p:[]){if(!b||!fin(b.x+b.y))break;const l=hyp(a,b),n=Math.max(1,Math.ceil(l/.5));for(let i=1;i<=n;i++){const c={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n};if(walked+l*i/n>9||to&&hyp(c,to)<5)return done(best);if(!isBlocked(c.x,c.y,.45,r)&&st.squads.every(o=>o===q||hyp(o,c)>=5)&&(!best||hyp(c,s)>hyp(best,s)))best=c;if(best&&hyp(best,s)>=need)return done(best);}walked+=l;a={x:b.x,y:b.y};}
 done(best);function done(c){if(c&&hyp(c,s)>d0){q.x=c.x;q.y=c.y;}if(hyp(q,s)<need-1.5)q.form='near';}}
function ray(r,x,y,dx,dy,max){let d=0;while(d<max){const n=d+.25;if(isBlocked(x+dx*n,y+dy*n,.3,r))break;d=n;}return d;}
/* 원하는 자리에서 가장 가까운 설 수 있는 자리(길찾기는 칸 한가운데만 보므로, 큰 물건이 한가운데를 덮은 칸에는 세우지 않는다: 길잡이가 못 닿는다). 가운데 쪽으로 당겨 보고, 안 되면 둘레를 본다 */
function settle(r,c,x,y,rad,used,want){const okAt=(px,py,gap)=>!isBlocked(px,py,rad,r)&&!isBlocked(Math.floor(px)+.5,Math.floor(py)+.5,.3,r)&&used.every(u=>Math.hypot(u.x-px,u.y-py)>=gap)&&(!want||want(px,py))&&sees(c,{x:px,y:py},r);
 for(const gap of [.84,.66]){for(const k of [1,.86,.72,.58,.44]){const px=c.x+(x-c.x)*k,py=c.y+(y-c.y)*k;if(okAt(px,py,gap))return{x:px,y:py};}
  for(let ring=1;ring<=10;ring++)for(let s=0;s<12;s++){const f=s*Math.PI/6+ring*.4,px=x+Math.cos(f)*ring*.34,py=y+Math.sin(f)*ring*.34;if(okAt(px,py,gap))return{x:px,y:py};}}
 return null;}
const put=(e,p)=>{e.x=e.homeX=p.x;e.y=e.homeY=p.y;e.nav=[];e.stuck=0;};
/* R3740: 셋으로 줄인 도는 대형은 여섯 자리를 하나 걸러 쓴다. 첫 몹이 예전 자리에 그대로 서서, 집결실 문턱에 선 분대와 싸우다 안으로 끌려 들어가지 않는다 */
const trio=(r,q,rows)=>q.form==='swirl'&&rows.length===3&&G(()=>!!window.__STORYWORLD_MOB_DENSITY_R3740__.planOf(r),false);
function place(st,q){const r=st.r,h=hero();q.placed=true;let rows=q.members.filter(e=>alive(e)&&!later(e));if(!rows.length)return;
 if(q.fresh)backOff(st,q);const t=heading(r,q),nx=-t.y,ny=t.x;q.tx=t.x;q.ty=t.y;
 if(!q.fresh){/* 불러온 저장: 자리를 옮기지 않는다. 이미 싸우던 분대는 깨어 있는 채로 둔다 */q.form='near';if(rows.some(e=>e.hp<e.maxHp-1e-6||hyp(e,{x:e.homeX,y:e.homeY})>1))q.awake=true;for(const e of rows){const m=st.by.get(e);m.x=e.x;m.y=e.y;}stats.kept++;return;}
 /* 차례를 기다리는 사이(한 틱에 한 분대) 자리를 옮겼거나 다친 적은 대형 자리로 순간이동시키지 않는다. 느린 기기에서는 이 사이가 몇 초다 */
 const stay=rows.filter(e=>{const m=st.by.get(e);return hyp(e,m)>1||e.hp<e.maxHp-1e-6;});if(stay.length){for(const e of stay){const m=st.by.get(e);m.x=e.x;m.y=e.y;}stats.stayed+=stay.length;rows=rows.filter(e=>!stay.includes(e));if(!rows.length){stats.kept++;q.form='near';return;}}
 let wl=ray(r,q.x,q.y,-nx,-ny,8),wr=ray(r,q.x,q.y,nx,ny,8);const sh=clamp((wr-wl)/2,-2.5,2.5);if(Math.abs(sh)>.1&&!isBlocked(q.x+nx*sh,q.y+ny*sh,.3,r)){q.x+=nx*sh;q.y+=ny*sh;wl+=sh;wr-=sh;}q.half=Math.min(wl,wr);
 const a=rows[0].r373Anchor,moved=a&&fin(a.x+a.y)?hyp(q,a):0,s=(trio(r,q,rows)?slots(q.form,6,{half:q.half})?.filter((_,i)=>i%2===0):slots(q.form,rows.length,{half:q.half}))||(moved>1?cluster(rows.length):null);for(const e of rows){const m=st.by.get(e);m.x=e.x;m.y=e.y;}if(!s){stats.placed++;return;}
 if(q.form==='wind'){const w=windOf(st,0);if(nx*w.x+ny*w.y<0)for(const p of s)p.b=-p.b;}
 const mine=new Set(rows),others=r.enemies.filter(e=>!mine.has(e)&&alive(e)&&fin(e.x+e.y)&&hyp(e,q)<12).map(e=>({x:e.x,y:e.y}));
 const fit=list=>{const used=others.slice(),out=[];for(let i=0;i<rows.length;i++){const p=list[i],w=settle(r,q,q.x+t.x*p.a+nx*p.b,q.y+t.y*p.a+ny*p.b,roomy(rows[i]),used);if(!w)return null;out.push(w);used.push(w);}return out;};
 let use=s,spots=fit(s);if(!spots&&q.form!=='file'){use=column(rows.length,q.half);spots=fit(use);}if(!spots&&moved>1){use=cluster(rows.length);spots=fit(use);}
 if(!spots){/* 설 자리가 모자라면 뭉친 분대 그대로 */stats.kept++;q.form='near';q.x=rows.reduce((v,e)=>v+e.x,0)/rows.length;q.y=rows.reduce((v,e)=>v+e.y,0)/rows.length;return;}
 rows.forEach((e,i)=>{const m=st.by.get(e),p=use[i],w=spots[i];put(e,w);m.x=m.hx=w.x;m.y=m.hy=w.y;m.b=p.b;m.role=p.role||null;if(p.role==='rear'&&!RULES()?.noBlink?.(e)/* R2680 숨었다 등 뒤에 솟지 않는다: 뒤쪽 셋도 제자리에 서 있다 걸어온다 */){e.spawnState='hidden';st.hidden.add(e);}if(h)look(e,h);});
 stats.placed++;}
function windOf(st,t){const turn=Number(st.z.opt?.turn)||0,f=(st.wind+(turn>0?Math.floor(t/turn)*90:0))*D;return{x:Math.cos(f),y:Math.sin(f)};}
function show(e,t,p){if(p)put(e,p);if(e.spawnState==='hidden'){e.spawnState='active';e.graceUntil=t+.9;e.cd=Math.max(.8,Number(e.cd)||0);e.state='idle';e.attack=null;}}
/* 숨은 셋을 영웅이 걸어온 쪽에 세운다. 뒤가 막혔으면 옆으로, 그것도 없으면 숨어 있던 자리에서 나온다 */
function reveal(st,q,back){const r=st.r,h=hero(),t=T(),rows=q.members.filter(e=>st.hidden.has(e));if(!rows.length)return;for(const e of rows)st.hidden.delete(e);const wait=rows.filter(e=>alive(e)&&e.spawnState==='hidden');
 let u={x:-q.tx,y:-q.ty};if(h&&hyp(h,q)>.8){const d=hyp(h,q);if((h.x-q.x)*u.x+(h.y-q.y)*u.y>-.3*d)u={x:(h.x-q.x)/d,y:(h.y-q.y)/d};}
 const used=r.enemies.filter(e=>shown(e)&&h&&hyp(e,h)<9).map(e=>({x:e.x,y:e.y}));
 wait.forEach((e,i)=>{let p=null;if(back&&h)for(const turn of [0,35,-35,70,-70,110,-110,150]){const f=Math.atan2(u.y,u.x)+turn*D+(i-(wait.length-1)/2)*.3,R=3.9+(i%2)*.4,rad=roomy(e);
   p=settle(r,h,h.x+Math.cos(f)*R,h.y+Math.sin(f)*R,rad,used,(x,y)=>{const d=Math.hypot(x-h.x,y-h.y);return d>=2.8&&d<=5.6&&(turn>75||((x-h.x)*u.x+(y-h.y)*u.y)>.4*d);});if(p)break;}
  show(e,t,p);const m=st.by.get(e);if(m){m.x=e.x;m.y=e.y;m.role=null;}used.push({x:e.x,y:e.y});if(h)look(e,h);
  if(p){stats.rears++;try{const P=window.__STORYWORLD_PIXELFX_R163__;if(P?.has?.('pvfx-void-implosion'))P.play('pvfx-void-implosion',e.x,e.y,{k:.55,tint:{a:[40,10,30],b:[150,90,170]}});}catch(_){}}});}
/* R4241 소규모 전투(R4240)가 도는 지역: 한 분대가 영웅 곁에서 싸우는 동안 다른 분대는 지켜보며 차례를 기다린다. 맞은 분대와 소리에 불린 분대는 기다리지 않는다 */
function crowded(st,q,why){if(q.rally||why==='hit'||why==='lure')return false;const z=window.__STORYWORLD_SMALL_FIGHTS_R4240__?.planOf?.(st.r),h=z&&hero();if(!h)return false;let n=0;for(const o of st.squads)if(o!==q&&o.awake&&!o.rally)for(const e of o.members)if(alive(e)&&shown(e)&&hyp(e,h)<14)n++;return n>0&&n+q.members.filter(e=>alive(e)&&!e.r3740Late).length>z.most;}
function wake(st,q,why){if(q.awake)return;if(crowded(st,q,why)){if(why==='gate'||why==='chain')q.due=why;stats.waited=(stats.waited||0)+1;return;}q.due=null;q.awake=true;q.wokeAt=T();q.seen=0;q.lost=0;q.grace=why==='hit'?RULES()?.RULE.grace||0:0;q.far=why==='chain'||why==='gate'||why==='lure';/* 다른 분대나 소리에 불려 멀리서 오는 분대는 한 번 가까이 올 때까지 놓침을 재지 않는다 */stats.woken++;if(why==='hit')stats.hits++;const h=hero();
 for(const e of q.members){const m=st.by.get(e);if(!m||!h)continue;m.th=Math.atan2(e.y-h.y,e.x-h.x);m.d0=hyp(e,h);}
 reveal(st,q,true);if(st.primed&&!q.rally){st.spell=begun({kind:'hold',way:st.primed,met:true,x:q.x,y:q.y,set:new Set(q.members)});st.primed=false;}
 if(st.z.order==='gate'&&!st.calm)for(const o of st.squads)if(!o.awake&&o.placed&&hyp(o,q)<=12)wake(st,o,'gate');}
function releaseAll(st){const t=T();for(const e of st.hidden)if(alive(e)&&e.spawnState==='hidden'&&!held(e))show(e,t,null);st.hidden.clear();for(const q of st.squads)q.awake=true;}

// ── 길의 장치(R1674)가 부르는 세 가지 풀림 ── hold 멎음 · lure 꾐 · calm 풀림. 길 구간에서만 듣는다. 체력·피해·속도·쿨다운 값은 쓰지 않고, 보스·중간보스는 빼고 일반 몹만
const SPELL=Object.freeze({hold:3.5,lure:8,near:12,far:15}),CALM=Object.freeze({w:.9,go:true});
/* 갈래 안에서 일어나는 모습(R1681): way 는 장치가 고른다. 그 파일이 없거나 꺼져 있으면 예전처럼 멎음·돌아섬 */
const WAYS=()=>window.__STORYWORLD_DEVICE_WAY_R1681__||null,wayFor=(o,plain)=>typeof o?.way==='string'&&WAYS()?o.way:plain;
const begun=s=>{s.at=T();s.until=s.at+SPELL.hold;WAYS()?.hold(s);return s;};
function posts(st,list,make){for(const [e,p] of make(list))if(p){const m=st.by.get(e);m.x=m.hx=e.homeX=p.x;m.y=m.hy=e.homeY=p.y;}}
const floor=st=>({free:(x,y,k)=>!isBlocked(x,y,k,st.r),sees:(a,b)=>sees(a,b,st.r)});
const spellOn=(st,e,t)=>{const s=st.spell;return s&&t<s.until&&t>s.until-9&&s.set.has(e)?s:null;};
function cast(kind,at,o){const st=cur,h=hero(),t=T();if(!st||st.r!==here()||!h||!at||!fin(at.x+at.y))return null;const ph=phaseOf(st.r);if(ph!==null&&ph!=='route')return null;const live=q=>q.members.filter(alive);
 if(kind==='calm'){st.calm=true;st.stance=wayFor(o,'turn');if(st.stance==='part'){const l=st.squads.filter(q=>q.placed&&!q.awake).flatMap(live).filter(shown).map(e=>({e,m:st.by.get(e)}));const mine=new Set(l.map(v=>v.e));posts(st,l,v=>WAYS().part(v,{...floor(st),route:o.route,bodies:st.r.enemies.filter(e=>alive(e)&&shown(e)&&(!mine.has(e)||!(e.speed>0)))}));}return{kind,way:st.stance,touched:st.squads.filter(q=>q.placed&&!q.awake).reduce((n,q)=>n+live(q).length,0),waiting:false};}
 if(kind==='lure'){const near=q=>Math.min(...live(q).map(e=>hyp(e,at)));/* 소리는 가장 가까운 적의 귀에 먼저 닿는다. 한가운데로 재면 넓게 둘러선 분대가 코앞에 있어도 못 들었다(R1687) */const l=st.squads.filter(q=>q.placed&&live(q).length).map(q=>[near(q),q]).filter(v=>v[0]<=SPELL.far).sort((a,b)=>a[0]-b[0]).slice(0,2).map(v=>v[1]);
  if(l.length){for(const q of l)wake(st,q,'lure');const set=new Set(l.flatMap(live));st.spell={kind,until:t+SPELL.lure,x:at.x,y:at.y,set};return{kind,way:'noise',touched:set.size,waiting:false};}}
 else if(kind!=='hold')return null;
 /* 장치와 적을 한 번에 벤 순간: 깨어남(rouse)은 이 장면 끝에 오므로 방금 맞은 분대를 먼저 깨워 함께 멎게 한다(R1687) */for(const q of st.squads)if(!q.awake&&q.placed&&q.members.some(e=>alive(e)&&e.hp<(q.hp.get(e)??-1)-1e-9))wake(st,q,'hit');
 const set=new Set(st.r.enemies.filter(e=>ordinary(e)&&shown(e)&&hyp(e,at)<=SPELL.near&&(st.by.get(e)?.q.awake??hyp(e,h)<=SIGHT)));const way=kind==='hold'?wayFor(o,'still'):'still';if(set.size)st.spell=begun({kind:'hold',way,x:at.x,y:at.y,set});else st.primed=way;/* 곁에 깨어 있는 적이 없으면 다음에 깨어나는 분대가 멎는다 */
 return{kind:'hold',way,touched:set.size,waiting:!set.size};}

// 집결: 새로 나온 묶음을 그 지역의 대형으로
const LINES=Object.freeze({ring:'적들이 사방을 둘러쌌습니다. 한쪽을 뚫고 나가세요.',noose:'적들이 올가미처럼 조여 옵니다. 좁아지기 전에 빠져나가세요.',pincer:'적들이 양옆에서 몰려옵니다. 한쪽부터 무너뜨리세요.',front:'적들이 보스 문 앞을 막아섰습니다. 벽 한곳을 뚫으세요.',
 rear:'등 뒤에서도 적이 나타납니다. 뒤를 살피세요.',file:'적들이 줄지어 옵니다. 앞에서부터 끊어 내세요.',ahead:'적들이 한발 앞서 길을 막습니다. 움직이는 방향을 바꾸세요.',late:'적들이 지나온 자리를 밟아 옵니다. 한곳에 머물지 마세요.',
 wind:'적들이 한쪽에서 몰아칩니다. 반대편으로 비켜서세요.',swirl:'적들이 둘레를 돌며 좁혀 옵니다. 도는 방향을 거슬러 치세요.',guard:'우두머리가 보스 문 앞을 지킵니다. 앞에 나온 적부터 떼어 내세요.'}),GENERIC='다른 길의 생존 적들이 중앙 전투실에 집결했습니다.';
function wave(st,rows){const r=st.r,h=hero(),t=T(),R=st.rally,form=formFor(st.id,st.z,R.n+3),g=r.exploration?.worldWardR81,q={id:'rally:'+R.n,k:R.n,form,members:rows,x:h?h.x:0,y:h?h.y:0,tx:1,ty:0,half:8,awake:true,rally:true,wokeAt:Math.max(t,...rows.map(e=>fin(e.graceUntil)?Math.min(e.graceUntil,t+1.5):t)),linger:0,phase:(R.n*.37)%1,hp:new Map(),placed:true};R.n++;stats.waves++;
 rows.forEach((e,i)=>st.by.set(e,{q,i,role:null,x:e.x,y:e.y,b:0}));st.squads.push(q);if(!h)return;
 const door=r.exploration?.worldR74?.doors?.find(d=>d.id===(r.exploration.bossDoorId||'door-0')),aim=door&&hyp(door,h)>3?door:g?.gatherAnchor||door;let ux=1,uy=0;if(aim){const d=hyp(aim,h)||1;ux=(aim.x-h.x)/d;uy=(aim.y-h.y)/d;}q.tx=ux;q.ty=uy;const nx=-uy,ny=ux;
 const go=rows.filter(e=>fin(e.graceUntil)&&e.graceUntil>t+.3);if(!go.length)return;/* 이미 싸우던 적(불러온 저장)은 옮기지 않는다 */
 const B=Array.isArray(g?.gatherBounds)&&g.gatherBounds.every(fin)?g.gatherBounds:null,inside=(x,y)=>!B||x>=B[0]&&x<=B[2]&&y>=B[1]&&y<=B[3];
 const reach=(dx,dy,max)=>{let d=0;while(d<max&&!isBlocked(h.x+dx*(d+.4),h.y+dy*(d+.4),.3,r)&&inside(h.x+dx*(d+.4),h.y+dy*(d+.4)))d+=.4;return d;};
 const wl=reach(-nx,-ny,8),wr=reach(nx,ny,8),ahead=reach(ux,uy,9),s=slots(form,go.length,{half:8,big:true});if(!s)return;
 const in_=ring=>{const a=g?.gatherAnchor,d=a?hyp(a,h):0;return d>.5?{x:h.x+(a.x-h.x)/d*Math.min(ring,d),y:h.y+(a.y-h.y)/d*Math.min(ring,d)}:{x:h.x,y:h.y};};
 let c={x:h.x,y:h.y};if(form==='ring'||form==='swirl')c=in_(1.5);else if(form==='noose')c=in_(2.7);else if(form==='front'||form==='ahead'||form==='guard'||form==='file'||form==='rear')c={x:h.x+ux*Math.min(5.2,Math.max(3.4,ahead-1.4)),y:h.y+uy*Math.min(5.2,Math.max(3.4,ahead-1.4))};
 if(form==='file'){const lo=Math.min(...s.map(p=>p.a));for(const p of s)p.a+=-lo-1.2;}
 if(form==='wind'){const w=windOf(st,t),side=(nx*w.x+ny*w.y>=0?1:-1),room_=side>0?wr:wl,other=side>0?wl:wr,use=room_>=3.4||room_>=other?side:-side;if(use<0)for(const p of s)p.b=-p.b;}
 const mine=new Set(go),used=r.enemies.filter(e=>!mine.has(e)&&shown(e)).map(e=>({x:e.x,y:e.y}));
 go.forEach((e,i)=>{const p=s[i],m=st.by.get(e),rad=roomy(e);let x=c.x+ux*p.a+nx*p.b,y=c.y+uy*p.a+ny*p.b,from=c,want=(px,py)=>Math.hypot(px-h.x,py-h.y)>=3&&inside(px,py);
  if(p.role==='rear'){from=h;x=h.x-ux*(3.9+(i%2)*.5)+nx*p.b*1.2;y=h.y-uy*(3.9+(i%2)*.5)+ny*p.b*1.2;want=(px,py)=>{const d=Math.hypot(px-h.x,py-h.y);return d>=3&&d<=7&&((px-h.x)*ux+(py-h.y)*uy)<-.3*d;};}
  let w=settle(r,from,x,y,rad,used,want);if(!w&&from!==h&&!sees(from,h,r))w=settle(r,h,x,y,rad,used,want);if(w)put(e,w);m.x=e.x;m.y=e.y;m.b=p.b;m.role=p.role==='rear'?null:p.role||null;used.push({x:e.x,y:e.y});look(e,h);});}
function rallyStep(st){if(!st.rally){st.rally={n:0,at:T()};st.calm=st.primed=false;st.spell=null;const t=T();for(const e of st.hidden)if(alive(e)&&e.spawnState==='hidden'&&!held(e))show(e,t,null);st.hidden.clear();for(const q of st.squads)q.awake=true;st.squads=st.squads.filter(q=>q.rally);}
 let fresh=null;for(const e of st.r.enemies)if(ordinary(e)&&shown(e)&&!st.seen.has(e)){st.seen.add(e);(fresh||(fresh=[])).push(e);}if(fresh)wave(st,fresh);}

// 한 틱에 한 번: 영웅의 걸음·바라보는 쪽·붙은 적 수를 재고, 잠든 분대를 깨운다
const SCREEN={right:[.7071,-.7071],left:[-.7071,.7071],front:[.7071,.7071],back:[-.7071,-.7071]};
function sense(st,dt){const h=hero(),t=T();if(!h)return;const last=st.trail[st.trail.length-1];if(last&&(t<last.t||hyp(last,h)>6))st.trail.length=0;if(!last||t-last.t>=.1){st.trail.push({x:h.x,y:h.y,t});if(st.trail.length>14)st.trail.shift();}
 const a=st.trail[Math.max(0,st.trail.length-5)],span=a?t-a.t:0;if(span>.05){st.vx=(h.x-a.x)/span;st.vy=(h.y-a.y)/span;}else st.vx=st.vy=0;st.past=st.trail.find(p=>t-p.t<=.95)||null;
 st.still=Math.hypot(st.vx,st.vy)<.3&&!(h.attackAnim>0)?st.still+dt:0;st.face=SCREEN[h.direction]||null;let n=0;for(const e of st.r.enemies)if(ordinary(e)&&shown(e)&&Math.abs(e.x-h.x)<=2.6&&Math.abs(e.y-h.y)<=2.6&&hyp(e,h)<=2.6)n++;st.crowd=n;}
function rouse(st,dt){const h=hero(),t=T();if(!h)return;let lead=null;
 for(const q of st.squads){if(q.rally||!q.placed)continue;let live=0,vis=0,dn=1e9,hit=false,close=null;
  for(const e of q.members){if(!alive(e))continue;live++;const p=q.hp.get(e);if(p!==undefined&&e.hp<p-1e-9)hit=true;/* 조금이라도 깎이면 맞은 것(R1687) */q.hp.set(e,e.hp);if(!shown(e))continue;vis++;const d=hyp(e,h);if(d<dn){dn=d;close=e;}}
  q.live=live;if(q.awake&&live&&RULES()?.sight?.()){leave(st,q,dt,h,dn,close,hit);continue;}if(q.awake||!live)continue;if(hit||!vis){wake(st,q,hit?'hit':'left');continue;}
  if(q.due){wake(st,q,q.due);if(q.awake)continue;}
  if(st.calm&&dn>1.5){q.linger=0;continue;}
  if(dn>SIGHT){q.linger=0;continue;}
  const s={dn,dc:hyp(h,q),along:(h.x-q.x)*q.tx+(h.y-q.y)*q.ty,linger:q.linger+dt};if(!sees(close,h,st.r)){q.linger=0;continue;}q.linger=s.linger;/* R2680 보이면 대형과 상관없이 먼저 나선다(예전에는 반지·올가미가 2.5초를 서서 기다렸다) */if(RULES()?.sight?.()&&q.linger>=RULES().RULE.squad){wake(st,q,'near');continue;}if(wakes(q.form,st.z.order,st.z.opt,s))wake(st,q,'near');}
 // 차례 chain: 깨어 있는 분대가 거의 쓰러지면 가장 가까운 잠든 분대가 이어서 온다
 if(st.z.order==='chain'&&!st.calm&&st.squads.some(q=>q.awake&&!q.rally&&q.placed)&&!st.squads.some(q=>q.awake&&!q.rally&&q.live>1)&&st.squads.some(q=>q.awake&&!q.rally&&q.live<=1&&!q.linked)){for(const q of st.squads)if(!q.awake&&q.placed&&q.live&&hyp(q,h)<=24&&(!lead||hyp(q,h)<hyp(lead,h)))lead=q;for(const q of st.squads)if(q.awake)q.linked=true;if(lead)wake(st,lead,'chain');}
 for(const q of st.squads)if(q.awake&&q.wokeAt>t+2)q.wokeAt=t-30;/* 지역에 다시 들어오면 시간이 0 부터라 되돌아간 값 */}
/* R2680 놓침: 분대가 통째로 그만 쫓고 제 대형 자리로 걸어 돌아간다. 다시 보이면 다시 나선다 */
function leave(st,q,dt,h,dn,close,hit){const R=RULES().RULE;q.grace=hit?R.grace:Math.max(0,(q.grace||0)-dt);if(dn<=9)q.far=false;if(q.far||st.spell?.kind==='lure'&&q.members.some(e=>st.spell.set.has(e)))return;
 q.lost=dn<=R.far&&close&&sees(close,h,st.r)?0:(q.lost||0)+dt;let out=0,n=0;for(const e of q.members)if(shown(e)){const m=st.by.get(e);out+=hyp(e,{x:m.hx??m.x,y:m.hy??m.y});n++;}
 if(!n||!RULES().pure.quits({grace:q.grace,lost:q.lost},{d:dn,hd:out/n}))return;q.awake=false;q.off=false;q.linked=false;q.linger=0;q.lost=0;q.backAt=T();stats.left=(stats.left||0)+1;
 for(const e of q.members){const m=st.by.get(e);if(!m)continue;m.x=m.hx??m.x;m.y=m.hy??m.y;m.oAt=undefined;m.o=null;m.trail=null;m.back=null;e.nav=[];}}
/* guard: 앞선 적이 하나 이하로 남거나, 영웅이 가까이 오거나, 8초가 지나면 자리를 푼다 */
function posted(st,m,h,t){if(m.role!=='post')return false;const q=m.q;if(q.off)return false;let out=0;for(const e of q.members)if(alive(e)&&st.by.get(e)?.role!=='post')out++;const boss=q.members.find(e=>alive(e)&&st.by.get(e)?.role==='post');
 if(out<=1||!boss||hyp(boss,h)<=3.6||t-q.wokeAt>(q.rally?8:12)||q.members.some(e=>st.by.get(e)?.role==='post'&&e.hp<e.maxHp-1e-6)){q.off=true;return false;}return true;}
const facedBy=(st,e,h)=>{const f=st.face,dx=e.x-h.x,dy=e.y-h.y,d=Math.hypot(dx,dy)||1;return !!f&&d<=SIGHT&&(f[0]*dx+f[1]*dy)/d>=.5;};
/* 눈길의 박자를 타는 방에서 영웅이 지금 보고 있어 머뭇거려야 할 적인가 → R1685 가 이런 적에게는 차례를 주지 않는다 */
function watched(e){const st=cur,h=hero();if(!prefs.on||!st||st.r!==here()||!h||st.z.beat!=='gaze'||(st.calm&&!st.rally))return false;return facedBy(st,e,h);}
function beatOf(st,m,e,h,t){if(st.calm&&!m.q.rally)return CALM;return tempo(st.z.beat,st.z.opt,{t,i:m.i,phase:m.q.phase,faced:facedBy(st,e,h),still:st.still>=.35,woke:t-m.q.wokeAt});}
function recOf(st,e){let m=st.by.get(e);if(m||!ordinary(e))return m||null;/* 분대가 아닌 일반 몹: 박자만 같이 탄다 */const L=st.loose||(st.loose={id:'loose',k:0,form:'near',members:[],awake:true,placed:true,wokeAt:-30,phase:.5,x:0,y:0,tx:1,ty:0});m={q:L,i:hash(e.id)%6,role:null,x:e.x,y:e.y,b:0};st.by.set(e,m);return m;}
function offsetOf(st,m,e,h,t){if(st.calm&&!m.q.rally)return null;if(m.oAt!==undefined&&t>=m.oAt&&t-m.oAt<.25)return m.o;m.oAt=t;m.o=null;const q=m.q,w=windOf(st,t),turn=Number(st.z.opt?.turn)||0,spin=st.spin*(turn>0&&Math.floor(t/turn)%2?-1:1);
 if(m.th===undefined){m.th=Math.atan2(e.y-h.y,e.x-h.x);m.d0=hyp(e,h);}
 const o=steer(q.form,{woke:t-q.wokeAt,i:m.i,b:m.b,th:m.th,d0:m.d0,spin,tx:q.tx,ty:q.ty,wx:w.x,wy:w.y,hx:h.x,hy:h.y,vx:st.vx,vy:st.vy,past:st.past});
 if(!o||!fin(o.x+o.y))return null;const p={x:h.x+o.x,y:h.y+o.y};if(isBlocked(p.x,p.y,.3,st.r)||!sees(e,p,st.r))return null;return m.o=o;}
const AI=()=>window.__STORYWORLD_MOB_AI_R2440__,RULES=()=>window.__STORYWORLD_MOB_RULES_R2680__;
let installed=false;
function install(){if(installed||typeof tick!=='function')return;installed=true;
 if(typeof moveAI3==='function'){const base=moveAI3;moveAI3=function(e,goal,dt,...a){const st=cur;if(!st||!goal||!(e&&e.hp>0))return base.apply(this,arguments);let act=null;
   try{const h=hero(),m=h&&st.r===here()?recOf(st,e):null;if(m)act=plan(st,m,e,goal,dt,h);}catch(err){fail(err);act=null;}
   if(!act)return base.apply(this,arguments);if(act.stay){e.moving=false;e.moveDX=e.moveDY=0;if(e.state==='move')e.state='idle';return;}
   return base.call(this,e,act.goal||goal,dt*act.k,...a);};}
 if(typeof toast==='function'){const base=toast;toast=function(text,...a){try{if(text===GENERIC){const r=here(),z=zoneOf(r),l=z&&LINES[formFor(r.id,z,3)];if(l)return base.call(this,l,...a);}}catch(e){fail(e);}return base.call(this,text,...a);};}
 {const base=tick;tick=function(dt,...a){let p=null;try{p=before(dt);}catch(e){fail(e);}const out=base.call(this,dt,...a);try{after(dt,p);}catch(e){fail(e);}return out;};}
 pursue();arm();}
/* 꾐에 걸린 적의 길: 엔진은 온 지역의 적이 0.25초에 두 번까지만 길을 묻게 한다(R74). 한꺼번에 꾀인 두 분대는 그 몫이 모자라, 뒤 순서의 적이 길을 못 받고 벽을 문지르며 곧장 걸었다(R1740, dist01 모퉁이). 그래서 한 장면에 한 명씩, 장치 둘레에서 걸어 닿는 자리까지의 길을 미리 구해 쥐여 준다 */
function lead(st,sp){for(const e of sp.set){const m=st.by.get(e);if(!m||m.lure===sp||!shown(e))continue;m.lure=sp;m.way=[];
 for(let k=0;k<6&&!m.way.length;k++){const f=(m.i+k)*1.05,g={x:sp.x+Math.cos(f)*1.05,y:sp.y+Math.sin(f)*1.05};if(!isBlocked(g.x,g.y,.3,st.r))m.way=G(()=>findPath({x:e.x,y:e.y},g,st.r,.28).map(p=>({x:p.x,y:p.y})),[]);}
 if(!m.way.length)m.way=[{x:sp.x,y:sp.y}];return;}}
function plan(st,m,e,goal,dt,h){const q=m.q,t=T(),d=hyp(e,h),sp=spellOn(st,e,t);
 if(sp){if(sp.kind==='hold')return{stay:true};if(d>1.6){const w=m.lure===sp?m.way:null;while(w?.length>1&&(hyp(e,w[0])<.4||hyp(e,w[0])<1.2&&sees(e,w[1],st.r)))w.shift();const to=w?w[0]:sp;if(w?.length>1||hyp(e,to)>.45)return{goal:{x:to.x,y:to.y},k:1.6};/* 잠깐 서두르는 걸음(돌진 아님) */look(e,sp);return{stay:true};}}
 if(!q.awake||posted(st,m,h,t)){/* 잠든 대형·지키는 자리: 선 자리에서 바라본다. 도는 원만 천천히 돈다 */
  if(!q.placed)return{stay:true};if(m.hx!==undefined&&(e.homeX!==m.hx||e.homeY!==m.hy)&&fin(e.homeX+e.homeY)){m.x=m.hx=e.homeX;m.y=m.hy=e.homeY;}/* 엔진이 제자리를 옮겼으면(벽 겹침 등) 그 자리를 받아들인다 */
  if(m.role==='orbit'&&!q.awake&&!st.calm&&d<=13&&e.speed>0){const f=Math.atan2(m.y-q.y,m.x-q.x)+st.spin*.55,R=Math.hypot(m.x-q.x,m.y-q.y),p={x:q.x+Math.cos(f)*R,y:q.y+Math.sin(f)*R};if(hyp(e,{x:m.x,y:m.y})<.5&&!isBlocked(p.x,p.y,body(e),st.r)){m.x=p.x;m.y=p.y;}if(hyp(e,m)>.12)return{goal:{x:m.x,y:m.y},k:.7};}
  const roam=st.calm&&!q.awake&&st.stance==='stray';if(roam){const p=WAYS()?.stroll(m,e,{...floor(st),t,others:q.members.map(o=>({e:o,m:st.by.get(o)})).filter(o=>o.m)});if(p)posts(st,[e],()=>[[e,p]]);}/* 흩어짐: 둘레를 서성인다 */
  if((m.role!=='orbit'||q.awake||st.calm)&&hyp(e,m)>.3&&e.speed>0){const home=!q.awake&&q.backAt!==undefined&&!st.calm;/* R2680 놓치고 돌아가는 걸음: 엔진이 서성임으로 반만 준 시간을 제 빠르기로 되돌린다. 30초가 지나거나 3초 동안 가까워지지 못하면 선 자리를 제자리로 삼는다 */if(home){if(m.backOf!==q.backAt){m.backOf=q.backAt;m.best=Infinity;m.still=0;}}if(home&&(t-q.backAt>RULES()?.RULE.stuck||RULES()?.pure.stalled(m,hyp(e,m),RULES().frame()))){m.x=m.hx=e.homeX=e.x;m.y=m.hy=e.homeY=e.y;return{stay:true};}return{goal:{x:m.x,y:m.y},k:home&&dt>0?(RULES()?.frame?.()||dt)*RULES().RULE.back/dt:roam?.6:st.calm&&!q.awake&&st.stance==='part'?1.5:1};}/* 길을 비킬 때는 영웅이 닿기 전에 비켜서도록 서두른다 */if(roam)return{stay:true};
  if(d<=14)look(e,st.calm&&!q.awake?{x:2*e.x-h.x,y:2*e.y-h.y}:h);return{stay:true};}
 /* R2680: 손 닿는 데까지 와서 박자를 기다리는 적은 선 채로 때를 본다. 그동안에도 영웅에게 파고들면 옆 적의 몸 간격과 영웅의 칼에 거푸 되밀려 제자리에서 오락가락했다. 조금 밀려났어도(0.7칸) 제 박자가 오면 그때 들어간다. 기다림의 상한(capOf)은 그대로다 */
 {const w=waits.get(e);if(w&&t>=w.last&&t-w.last<.4&&t-w.t<capOf(st.z.beat,st.z.opt)&&d<=(Number(e.combatProfile?.attackShape?.range)||1.35)+.7&&AI()?.flow?.()!=null&&!AI().running()&&hyp(goal,h)<.4&&!beatOf(st,m,e,h,t).go){w.last=t;look(e,h);return{stay:true};}}
 const range=Number(e.combatProfile?.attackShape?.range)||1.35;if(d<=range+.7)return null;/* 붙어서 자리 잡는 걸음은 엔진·R425 그대로 */
 if(window.__STORYWORLD_NAV_R3300__?.sees(e)===false)return null;/* R3300: 벽 너머에서는 박자와 대형을 쉬고 영웅이 보일 때까지 걸어온다 */
 const b=beatOf(st,m,e,h,t);let k=b.w;if(q.rally&&st.z.order==='chain'){const g=Math.floor(m.i/6);if(g>lineOf(st,q,t))k=Math.min(k,.3);}
 if(k<0&&AI()?.flow?.()!=null&&(AI().running()||window.__STORYWORLD_DUEL_R1685__?.state?.(e)==='lead')){look(e,h);return{stay:true};}/* 되감기: 달리는 영웅 앞이나 제 차례에 나선 적은 뒷걸음 대신 멎는다(R2440) */
 if(k<0){const p=m.trail&&m.trail.pop();if(p&&hyp(p,e)>.02){m.back=p;}if(m.back&&hyp(m.back,e)>.1)return{goal:m.back,k:-k};return{stay:true};}
 if(st.z.beat==='rewind'){const l=m.trail||(m.trail=[]),z=l[l.length-1];if(!z||hyp(z,e)>.3){l.push({x:e.x,y:e.y});if(l.length>10)l.shift();}m.back=null;}
 if(k<=.01){look(e,h);return{stay:true};}
 let g=null;if(d>3.2&&Math.hypot(goal.x-h.x,goal.y-h.y)<.3){if(q.form==='file'&&m.i>0){let p=null;for(const o of q.members)if(alive(o)&&shown(o)&&st.by.get(o)?.i<m.i&&(!p||st.by.get(o).i>st.by.get(p).i))p=o;if(p&&hyp(p,h)<d-.4&&hyp(p,e)>1.1&&sees(e,p,st.r))g={x:p.x,y:p.y};}
  else{let o=offsetOf(st,m,e,h,t);if(o&&AI()?.running?.())o=AI().bend(o.x,o.y,d);/* 달리는 영웅에게는 대형을 지키느라 영웅 너머로 걷지 않는다(R2440) */if(o)g={x:h.x+o.x,y:h.y+o.y};}}
 return{goal:g,k};}
/* 올가미가 조이는 중인가: 깨어난 지 5초 안의 쏘는 적이 아직 고리 거리(3.9칸) 밖이면 참(3.6 이면 옆 몹에 밀려 3칸 안으로 들어올 때가 있다). 이동안만 R1053 의 거리 띠(제자리)를 쉬고 고리째 걸어 들어온다 */
const CLOSE={sec:5,to:3.9};
function closing(e){const st=cur;if(!st||st.calm||st.r!==here())return false;const m=st.by.get(e),q=m?.q,h=hero();return !!(q&&h&&q.awake&&hyp(e,h)>CLOSE.to&&(q.form==='noose'&&T()-q.wokeAt<CLOSE.sec||st.z.beat==='gaze'&&!!st.face&&!facedBy(st,e,h)));/* 눈길의 지역: 등 뒤의 적은 쏘고 난 숨에도 서 있지 않고 다가온다 */}
/* 집결 chain: 여섯씩 한 패가 나서고, 하나만 남거나 6초가 지나면 다음 패 */
function lineOf(st,q,t){if(q.turnAt===undefined){q.turnAt=q.wokeAt;q.turn=0;}const live=q.members.filter((e,i)=>Math.floor(i/6)===q.turn&&alive(e)).length;if((live<=1||t-q.turnAt>6)&&q.turn<Math.floor((q.members.length-1)/6)){q.turn++;q.turnAt=t;}return q.turn;}
/* 쫓는가: 잠든 분대는 다른 곳의 경보에 끌려가지 않고, 깨어난 분대는 쓰러질 때까지 쫓는다 */
function pursue(){const W=window.__STORYWORLD_WORLD_R74__;if(!W||W.__r1672||typeof W.pursuing!=='function')return;const base=W.pursuing;window.__STORYWORLD_WORLD_R74__=Object.freeze({...W,__r1672:true,pursuing(e,...a){try{const m=cur&&cur.r===here()&&cur.by.get(e);if(m&&m.q!==cur.loose){if(!m.q.awake)return false;base.call(W,e,...a);return true;}}catch(err){fail(err);}return base.call(W,e,...a);}});}
/* 공격 시작: 잠든 적은 치지 않는다. 셋 넘게 붙었을 때만 박자를 맞추고, 미루는 시간은 상한을 넘지 않는다 */
const waits=new WeakMap();
function deny(e){const st=cur;if(!st||st.r!==here())return false;const h=hero(),m=h&&recOf(st,e);if(!m)return false;const t=T(),sp=spellOn(st,e,t);if(sp)return sp.kind==='hold'||hyp(e,h)>1.6;if(!m.q.awake)return true;if(posted(st,m,h,t))return hyp(e,h)>2;
 if(st.crowd<3||beatOf(st,m,e,h,t).go){waits.delete(e);return false;}let w=waits.get(e);if(!w||t<w.t||t-w.last>.4)w={t,last:t};w.last=t;waits.set(e,w);if(t-w.t>=capOf(st.z.beat,st.z.opt)){return false;}stats.held++;return true;}
let tries=0;
function gate(){const M=window.__STORYWORLD_HOSPITAL_MOTION_R53__;if(!M||typeof M.canPrepare!=='function'||M.__r1672)return !!M?.__r1672;if(!M.__r1547&&tries<100)return false;/* 가장 바깥에서 허락하는 문지기(R1547)가 선 뒤 그 바깥에 선다 */
 window.__STORYWORLD_HOSPITAL_MOTION_R53__=Object.freeze({...M,__r1672:true,canPrepare(e,...a){try{if(deny(e))return false;}catch(err){fail(err);}return M.canPrepare.call(this,e,...a);}});return true;}
function arm(){try{if(gate())return;}catch(e){fail(e);}if(++tries<=104&&typeof setTimeout==='function')setTimeout(arm,250);}
/* 원거리 몹(R1210)의 다음 발사 시각을 잠든 동안 뒤로 민다 */
const hush=(e,t)=>{const s=e.r1210;if(s&&!s.mode&&fin(s.next)&&s.next<t+.2)s.next=t+.2;};
function pins(st){const out=[],h=hero();if(!h)return out;for(const q of st.squads)if(!q.awake&&q.placed&&hyp(q,h)<16)for(const e of q.members)if(shown(e)){const m=st.by.get(e);if(m&&m.role!=='orbit'&&!(st.calm&&st.stance!=='turn'))out.push(e,e.x,e.y,m);}
 if(st.spell?.kind==='hold'&&T()<st.spell.until)for(const e of st.spell.set)if(shown(e))out.push(e,e.x,e.y,null);/* 멎은 적: 붙어 서는 걸음(R425·엔진)은 moveAI3 을 거치지 않으므로 자리를 적어 둔다 */return out;}
function before(dt){const r=here(),z=zoneOf(r);if(cur&&(cur.r!==r||!z)){releaseAll(cur);states.delete(cur.r);cur=null;}if(!z)return null;
 if(r.r373MovePending){/* R373 이 이번 틱에 분대를 모은다 → 갓 만든 분대만 적어 두고 모은 뒤에 시작한다. 불러오는 동안에는 R373 이 모으지 않으므로 적지 않는다: 그때 적어 두면 첫 게임 장면 전에 옮겨지거나 다친 적까지 갓 만든 분대로 알고 대형 자리로 순간이동시킨다(R2324) */if(typeof loading==='undefined'||!loading)newborn.set(r,new Set([...groups(r)].filter(([,l])=>untouched(l)).map(([id])=>id)));return null;}
 cur=states.get(r)||begin(r,z);return pins(cur);}
function after(dt,pin){if(!cur){const r=here(),z=zoneOf(r);if(z&&!r.r373MovePending)cur=states.get(r)||begin(r,z);}const st=cur;if(!st||st.r!==here())return;const t=T();if(!(dt>0))dt=0;if(typeof loading!=='undefined'&&loading)return;const ph=phaseOf(st.r);
 if(ph==='rally')st.queue.length=0;
 if(st.queue.length)place(st,st.queue.shift());
 if(st.spell?.kind==='lure')lead(st,st.spell);
 if(pin&&dt>0)for(let i=0;i<pin.length;i+=4){const e=pin[i],m=pin[i+3];if(!m){/* 멎음: 스스로 움직인 만큼은 되돌린다(맞아서 밀리는 것은 그대로) */if(shown(e)&&!(e.hitTimer>0)){e.x=pin[i+1];e.y=pin[i+2];}continue;}if(m.q.awake||!shown(e)||e.hitTimer>0)continue;if(hyp(e,m)>Math.hypot(pin[i+1]-m.x,pin[i+2]-m.y)+1e-4&&hyp(e,m)>.02&&!st.queue.includes(m.q)){e.x=pin[i+1];e.y=pin[i+2];}hush(e,t);}
 if(st.spell){for(const e of st.spell.set)if(shown(e))hush(e,t);if(st.spell.kind==='hold'&&dt>0)WAYS()?.move(st.spell,dt,{t,h:hero(),ok:shown});if(t>=st.spell.until)st.spell=null;}
 sense(st,dt);if(ph==='rally')rallyStep(st);else if(ph===null||ph==='route')rouse(st,dt);else if(st.hidden.size)releaseAll(st);
 for(const e of st.hidden)if(e.spawnState!=='hidden'||!alive(e))st.hidden.delete(e);}
/* 뒤에 실리는 R373(분대 모으기)·R390(추적)·R425(자리 잡기)의 바깥에 서야 하므로 모두 실린 뒤에 감싼다 */
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
function set(v){prefs.on=(v&&typeof v==='object'?v.on:v)!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}if(!prefs.on&&cur){try{releaseAll(cur);}catch(e){fail(e);}states.delete(cur.r);cur=null;}return{...prefs};}
try{window.__STORYWORLD_STORY_TONE_R1671__?.addToggle?.('pressR1672','지역마다 다른 적의 접근 방식',()=>prefs.on,v=>set({on:v}));}catch(e){fail(e);}
window.__STORYWORLD_PRESS_R1672__=Object.freeze({revision:REV,KEY,set,cast,owns:r=>!!zoneOf(r),ready:()=>!!cur&&cur.r===here()&&!cur.queue.length,pure:Object.freeze({slots,tempo,wakes,steer,formFor,capOf}),
 /* R2680: 이 적의 분대(분대가 아니면 null) */squadOf:e=>{const st=cur,m=st&&st.r===here()&&st.by.get(e);return m&&m.q!==st.loose?m.q:null;},
 watched:e=>{try{return watched(e);}catch(err){fail(err);return false;}},
 closing:e=>{try{return closing(e);}catch(err){fail(err);return false;}},
 inspect:()=>{const st=cur,z=st?.z;return{revision:REV,on:prefs.on,zone:st?.id||null,form:z?.from||null,beat:z?.beat||null,order:z?.order||null,crowd:st?.crowd||0,gated:!!window.__STORYWORLD_HOSPITAL_MOTION_R53__?.__r1672,
  squads:(st?.squads||[]).map(q=>({id:q.id,form:q.form,x:q.x,y:q.y,tx:q.tx,ty:q.ty,half:q.half,awake:q.awake,placed:q.placed,alive:q.members.filter(alive).length,hidden:q.members.filter(e=>st.hidden.has(e)).length})),rally:st?.rally?{waves:st.rally.n}:null,calm:!!st?.calm,waiting:!!st?.primed,stance:st?.calm?st.stance||'turn':null,spell:st?.spell?{kind:st.spell.kind,way:st.spell.way||null,count:st.spell.set.size}:null,stats:{...stats},lastError};}});
})();
