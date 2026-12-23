// R1672 지역마다 다른 적의 접근 방식(대형·깨어남·걸음 박자·집결) — CPU 검사(화면 검증 아님)
//  사용자 2026-12-23 "어느 지역을 가도 똑같은 몹 웨이브와 동일한 연출이 반복되지 않도록", "지역·맵마다 고유한 공간 문법(… 적 조합과 AI 압박 패턴)이 전투 선택지를 실제로 바꾸도록".
//  첫머리는 원인 고침(R170 이 R373 분대를 흩던 것)의 회귀 검사, 그다음이 대형·박자·깨어남이다. 진짜 엔진으로 도는 검사는 r1672-play-check.cjs.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>path.join(R,'client-source',f),read=f=>fs.readFileSync(f,'utf8');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d}),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e,hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const FILE='press-pattern-r1672.js',src=fs.existsSync(C(FILE))?read(C(FILE)):'',DATA='region-score-r1670-data.js';
ok('파일이 있다',!!src);
{const man=new Map(JSON.parse(read(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),idx=read(path.join(R,'runtime-text','index.html')),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 for(const f of [FILE,'combat-r170.js']){const run=path.join(R,'runtime-text',f);ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,fs.existsSync(run)&&fs.existsSync(C(f))&&read(run)===read(C(f))&&man.get(f)===sha(run));}
 ok('index.html 이 한 번 싣고 부별 전투 결(R1671) 뒤에 온다',idx.split(`src="./${FILE}"`).length===2&&idx.indexOf('story-tone-r1671.js')>0&&idx.indexOf('story-tone-r1671.js')<idx.indexOf(FILE));
 ok('공개판 대조 목록에 있다',read(path.join(R,'..','scripts','verify-r96-public.py')).includes(FILE));
 const y=read(path.join(R,'..','.github','workflows','pages.yml'));ok('pages.yml 이 두 검사를 돌린다',y.includes('r96/qa/r1672/r1672-cpu-check.cjs')&&y.includes('r96/qa/r1672/r1672-play-check.cjs'));}

// ───────── ① 원인 고침: 지역에 들어설 때 R170 '맵 곳곳에 퍼뜨리기'가 R373 분대(같은 종류 6마리)를 흩지 않는다 ─────────
{const floor=[];for(let x=0;x<70;x++)for(let y=0;y<70;y++)floor.push([x,y]);
 const enter=(rows,o={})=>{const room={id:'dist01',layer:'STORY',props:[],enemies:rows,exploration:{floorCells:floor,entry:{x:1.5,y:1.5}},objective:{x:60,y:60}};let t=0;const el=()=>({style:{},appendChild(){}});
  const sb={window:{},console,localStorage:{getItem:()=>null,setItem(){}},ctx:{},room,player:{x:2,y:2,hp:100},started:true,hazards:[],effects:[],uid:0,VFX:{},regionById:{dist01:{regionObjects6:[]}},safeRegion:()=>false,blocked:(x,y)=>!(x>0&&y>0&&x<70&&y<70),project:(x,y)=>({x,y}),actorHeight:()=>60,attackPower:()=>1,
   readyImage:()=>null,ensureImages(){},drawEnemy(){},drawHazard(){},drawEffect(){},drawProp(){},shadow(){},tick(){},async enterRegion(){return true;},Math,JSON,String,Object,Number,Set,Map,WeakMap,Array,Promise,document:{getElementById:()=>null,createElement:el},addEventListener(){},setTimeout(){},setInterval(){}};
  Object.defineProperty(sb,'time',{get:()=>t});vm.createContext(sb);vm.runInContext(read(C('combat-r170.js')),sb);return Promise.resolve(vm.runInContext(`enterRegion('dist01',null,${JSON.stringify(o)})`,sb)).then(()=>room);};
 const mob=(i,x,y,o={})=>({id:'m'+i,name:'잡몹',x,y,homeX:x,homeY:y,hp:10,maxHp:10,damage:5,spawnState:'active',...o});
 const squad=(g,cx,cy)=>Array.from({length:6},(_,i)=>mob(g+i,cx+(i%3)*.9,cy+Math.floor(i/3)*.9,{squadR373:g,r373Slot:i}));
 module.exports.spread=(async()=>{
  const at=e=>[e.x,e.y];
  {const rows=[...squad('a',20,20),...squad('b',40,30),...Array.from({length:9},(_,i)=>mob('c'+i,5+(i%3)*.6,5+Math.floor(i/3)*.6))],before=rows.map(at);const r=await enter(rows);
   ok('원인 고침: 분대원은 지역에 들어설 때 한 칸도 옮기지 않는다',r.enemies.slice(0,12).every((e,i)=>near(e.x,before[i][0])&&near(e.y,before[i][1])),r.enemies.slice(0,6).map(at));
   const sg=r.enemies.slice(12),xs=sg.map(e=>e.x),ys=sg.map(e=>e.y);ok('회귀: 분대가 아닌 적은 예전처럼 맵 곳곳으로 퍼지고 제자리도 그곳이다',Math.max(...xs)-Math.min(...xs)+Math.max(...ys)-Math.min(...ys)>30&&sg.every(e=>e.homeX===e.x&&e.homeY===e.y));}
  {const rows=[...squad('a',20,20),mob('c0',5,5),mob('c1',5.6,5)],r=await enter(rows);ok('경계: 분대 말고 남은 적이 여섯보다 적어도(표식 중간보스 둘) 예전처럼 퍼진다',hyp(r.enemies[6],{x:5,y:5})>3||hyp(r.enemies[7],{x:5.6,y:5})>3,r.enemies.slice(6).map(at));}
  {const rows=[mob('c0',5,5),mob('c1',5.6,5),mob('c2',5,5.6)],r=await enter(rows);ok('경계: 적이 모두 여섯보다 적으면 예전처럼 아무도 옮기지 않는다',r.enemies.every((e,i)=>near(e.x,[5,5.6,5][i])));}
  {const rows=[...squad('a',20,20),...Array.from({length:9},(_,i)=>mob('c'+i,5+(i%3)*.6,5))],before=rows.map(at),r=await enter(rows,{restore:true});ok('회귀: 저장을 불러온 입장에서는 아무도 옮기지 않는다',r.enemies.every((e,i)=>near(e.x,before[i][0])&&near(e.y,before[i][1])));}
 })();}

// ───────── 가짜 엔진: 진짜 엔진의 차례(쫓는가 → 근접 시작 → 걷기)와 부르는 창구를 그대로 흉내 낸다 ─────────
//  지도 글자: # 벽, . 바닥. 한 글자 = 한 칸.
const OPEN=(w,h)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.').join(''));
const ROAD=(w,h,y0,y1)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x>0&&x<w-1&&y>=y0&&y<=y1?'.':'#').join(''));
function world(o={}){const store=new Map(Object.entries(o.store||{}));const map=o.map||OPEN(100,60);
 const w={console,Math,JSON,Date,WeakMap,WeakSet,Map,Set,performance:{now:()=>0},window:{},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},addEventListener(){},document:{readyState:'complete',getElementById:()=>null},structuredClone,__MAP:map,__later:[],setTimeout:(f,ms)=>{w.__later.push({f,at:null,ms:+ms||0});return w.__later.length;},clearTimeout(){},setInterval(){return 1;},clearInterval(){}};vm.createContext(w);
 vm.runInContext(`let started=true,modal=false,loading=false,time=0,layer='${o.layer||'STORY'}',storyScene=null,guide=false,effects=[],hazards=[];const settings={reducedMotion:${!!o.reduced}};
  let player={x:${o.hx??90},y:${o.hy??30},hp:100,moving:false,attackAnim:0,direction:'left'},room=null,phase=${o.phase===null?'null':`'${o.phase||'route'}'`};
  const cell=(x,y)=>(__MAP[Math.floor(y)]||'')[Math.floor(x)]==='.',distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);window.__calls={blocked:0,path:0,toast:[],prepare:0,starts:[],puffs:[]};
  let blocked=function(x,y,r=.27){window.__calls.blocked++;if(!Number.isFinite(x+y))return true;for(const [dx,dy] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]])if(!cell(x+dx,y+dy))return true;return false;};
  let clearLine=function(a,b){const n=Math.max(1,Math.ceil(distance(a,b)/.24));for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,.2))return false;return true;};
  let findPath=function(a,b){window.__calls.path++;const key=(x,y)=>x+','+y,s=[Math.floor(a.x),Math.floor(a.y)],g=[Math.floor(b.x),Math.floor(b.y)];if(!cell(g[0],g[1])||!cell(s[0],s[1]))return[];const from=new Map([[key(...s),null]]),q=[s];for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===g[0]&&y===g[1]){const out=[];let c=q[i];while(c){out.unshift({x:c[0]+.5,y:c[1]+.5});c=from.get(key(...c));}out[out.length-1]={x:b.x,y:b.y};return out;}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(cell(nx,ny)&&!from.has(key(nx,ny))){from.set(key(nx,ny),q[i]);q.push([nx,ny]);}}}return[];};
  const facing=(x,y)=>{const sx=x-y,sy=(x+y)*.5;return Math.abs(sx)>Math.abs(sy)*1.35?(sx>0?'right':'left'):sy>0?'front':'back';};
  let moveActor=function(a,dx,dy,r=.27){if(!blocked(a.x+dx,a.y,r))a.x+=dx;if(!blocked(a.x,a.y+dy,r))a.y+=dy;};
  let moveAI3=function(e,goal,dt){const d=distance(e,goal);if(d<.1)return;let g=goal;if(!clearLine(e,goal)){const p=findPath(e,goal);if(p.length)g=p.find(q=>distance(q,e)>.35)||goal;}const l=distance(e,g)||1,s=Math.min(e.speed*dt,l),x=e.x,y=e.y;moveActor(e,(g.x-e.x)/l*s,(g.y-e.y)/l*s,.28);e.moving=Math.hypot(e.x-x,e.y-y)>1e-4;e.stuck=e.moving?0:(e.stuck||0)+dt;e.direction=facing(g.x-x,g.y-y);};
  let hitEnemy=function(e,n){e.hp-=n;e.hitTimer=.2;return true;};let toast=function(t){window.__calls.toast.push(t);};
  let tickEnemies=function(dt){for(const e of room.enemies){e.moving=false;if(!(e.hp>0)||e.spawnState!=='active'||time<(e.graceUntil||0))continue;e.cd-=dt;if(e.attack){e.attack.t+=dt;if(e.attack.t>.6){e.attack=null;e.cd=.55;}continue;}if(e.speed===0)continue;const d=distance(e,player);
    if(!(window.__STORYWORLD_WORLD_R74__.pursuing(e))&&(d>7.15||Math.hypot(player.x-e.homeX,player.y-e.homeY)>e.explorationLeash)){moveAI3(e,{x:e.homeX+Math.sin(time*.35+e.homeX)*.7,y:e.homeY+Math.cos(time*.3+e.homeY)*.7},dt*.5);continue;}
    if(e.cd<=0&&d<=e.combatProfile.attackShape.range+.15&&clearLine(e,player)&&window.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(e,'melee')){e.attack={t:0};window.__calls.starts.push([time,e.id]);continue;}
    if(d>.9)moveAI3(e,{x:player.x,y:player.y},dt);}};
  let tick=function(dt){if(modal||loading)return;time+=dt;tickEnemies(dt);};
  window.__STORYWORLD_HOSPITAL_MOTION_R53__=Object.freeze({__r425:true,__r1547:true,canPhysical:()=>true,canPrepare(){window.__calls.prepare++;return true;}});
  window.__STORYWORLD_WORLD_R74__=Object.freeze({__r390:true,pursuing:e=>!!e.__seen,doors:1});
  window.__STORYWORLD_WORLD_COMBAT_R78__={controlled:r=>phase!==null,state:r=>phase===null?null:{phase,route:1}};window.__STORYWORLD_COOP_SIM_R62__={mode:()=>'${o.coop||'off'}'};
  window.__STORYWORLD_PIXELFX_R163__={has:()=>true,play:(k,x,y)=>window.__calls.puffs.push([k,x,y])};`,w);
 w.__def=o;vm.runInContext(`(()=>{const o=__def;const mk=(id,x,y,k={})=>({id,name:k.name||'잡몹',x,y,homeX:x,homeY:y,hp:100,maxHp:100,damage:10,speed:1.04,cd:.2,ai:'melee',radius:.28,spawnState:'active',explorationGroup:'g',explorationLeash:12,combatProfile:{aggro:12,attackShape:{range:1.35},bodyBlock:{r:.28}},hitTimer:0,attack:null,graceUntil:0,...k});window.__mk=mk;
  window.__room=(id,sq,extra=[])=>{const r={id,layer:'${o.layer||'STORY'}',enemies:[],props:[],exploration:{entry:o.entry||{x:90,y:30},bossDoorId:'door-0',worldWardR81:{gatherAnchor:o.gather||{x:14,y:30},gatherBounds:o.bounds||[4,20,26,40]},worldR74:{doors:[{id:'door-0',x:(o.door||[5,30])[0],y:(o.door||[5,30])[1]}]}}};
   sq.forEach((c,g)=>{const n=c[2]??6;for(let i=0;i<n;i++){const a=i?i*1.05:0,R=i?1.1:0;let x=c[0]+Math.cos(a)*R,y=c[1]+Math.sin(a)*R;if(blocked(x,y,.3)){x=c[0]+(i%2?.6:-.6)*(i?1:0);y=c[1];}r.enemies.push(mk('s'+g+'-'+i,x,y,{squadR373:'g'+g,r373Slot:i,r373Anchor:{x:c[0],y:c[1]},squadLeaderR373:i===0,wardRouteR81:1}));}});
   for(const e of extra)r.enemies.push(mk(e.id,e.x,e.y,e));return r;};room=window.__room(o.zone||'dist00',o.squads||[[50,30]],o.extra||[]);window.__other=window.__room('hub',[]);})()`,w);
 vm.runInContext(read(C(DATA)),w);if(src)vm.runInContext(src,w,{filename:FILE});
 const run=s=>vm.runInContext(s,w),fire=()=>{const t=run('time');for(const k of w.__later){k.at??=t+k.ms/1000;}for(const k of [...w.__later])if(t>=k.at){w.__later.splice(w.__later.indexOf(k),1);k.f();}};
 const go=(sec,dt=1/30,each)=>{const n=Math.max(1,Math.round(sec/dt));for(let i=0;i<n;i++){run(`tick(${dt})`);fire();if(each&&each(i)===false)break;}};
 return{w,run,go,store,T:w.window.__STORYWORLD_PRESS_R1672__,sq:(g=0)=>run(`room.enemies.filter(e=>e.squadR373==='g${g}')`),hero:(x,y)=>run(`player.x=${x};player.y=${y}`),calls:()=>run('window.__calls'),all:()=>run('room.enemies')};}
const snap=l=>l.map(e=>[e.x,e.y]),cen=l=>({x:l.reduce((s,e)=>s+e.x,0)/l.length,y:l.reduce((s,e)=>s+e.y,0)/l.length});
const spacing=l=>{let m=9;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)m=Math.min(m,Math.hypot(l[i][0]-l[j][0],l[i][1]-l[j][1]));return m;};

if(src){const base=world(),T=base.T,P=T.pure,S=base.w.window.__STORYWORLD_REGION_SCORE_R1670__;
 // ───────── ② 대형(순수): a = 영웅이 걸어오는 쪽으로 깊이, b = 옆 ─────────
 const deg=p=>Math.atan2(p.b,p.a)*180/Math.PI,shape=(f,n=6,o={half:8})=>P.slots(f,n,o);
 {const s=shape('ring'),A=s.map(deg).sort((x,y)=>x-y),gaps=A.slice(1).map((v,i)=>v-A[i]);ok('대형 ring: 들어온 쪽만 100° 넘게 열린 반지',s.length===6&&s.every(p=>near(Math.hypot(p.a,p.b),3.1,.06))&&360-(A[5]-A[0])>=99&&Math.max(...gaps)<=60,s);}
 {const s=shape('noose'),A=s.map(deg).sort((x,y)=>x-y),gaps=A.map((v,i)=>i?v-A[i-1]:v+360-A[5]);ok('대형 noose: 넓게 둘러 닫힌 올가미(반지보다 넓고 틈이 없음)',s.every(p=>Math.hypot(p.a,p.b)>=4.5)&&Math.max(...gaps)<=75,s);}
 {const s=shape('pincer');ok('대형 pincer: 길 양옆에 셋씩, 가운데는 비어 있다',s.filter(p=>p.b<=-2).length===3&&s.filter(p=>p.b>=2).length===3,s);}
 {const s=shape('front'),b=s.map(p=>p.b);ok('대형 front: 길을 가로막은 한 줄 벽',Math.max(...s.map(p=>p.a))-Math.min(...s.map(p=>p.a))<=.5&&Math.max(...b)-Math.min(...b)>=5&&near(s[0].b,0,.7),s);}
 {const s=shape('rear');ok('대형 rear: 셋은 앞에 보이고 셋은 숨어 뒤에서 나온다',s.filter(p=>p.role==='rear').length===3&&s[0].role!=='rear',s);}
 {const s=shape('file');ok('대형 file: 길을 따라 한 줄, 우두머리가 맨 앞',s.every(p=>Math.abs(p.b)<.35)&&Math.max(...s.map(p=>p.a))-Math.min(...s.map(p=>p.a))>=5&&s[0].a===Math.min(...s.map(p=>p.a)),s);}
 {const s=shape('ahead'),rows=new Set(s.map(p=>p.a.toFixed(2)));ok('대형 ahead: 길목을 막은 두 줄 방진',rows.size===2&&Math.max(...s.map(p=>Math.abs(p.b)))<=1.4,s);}
 {const s=shape('wind'),g=s.map(p=>Math.sign(p.b));ok('대형 wind: 모두 길 한쪽에만 선다',new Set(g).size===1&&s.every(p=>Math.abs(p.b)>=1.9),s);}
 {const s=shape('swirl'),A=s.map(deg).sort((x,y)=>x-y),gaps=A.map((v,i)=>i?v-A[i-1]:v+360-A[5]);ok('대형 swirl: 닫힌 원, 모두 도는 몫',Math.max(...gaps)<=75&&s.every(p=>p.role==='orbit'),s);}
 {const s=shape('guard');ok('대형 guard: 우두머리와 둘은 안쪽 자리를 지키고 셋은 앞에 나와 있다',s.filter(p=>p.role==='post').length===3&&s[0].role==='post'&&Math.min(...s.filter(p=>p.role==='post').map(p=>p.a))>Math.max(...s.filter(p=>p.role!=='post').map(p=>p.a))+2,s);}
 ok('대형 near·late: 자리를 바꾸지 않는다(뭉친 분대 그대로)',shape('near')===null&&shape('late')===null);
 {let bad=[];for(const f of S.FROM)for(let n=1;n<=26;n++)for(const half of [1.1,1.5,2.2,3,4.5,8]){const s=P.slots(f,n,{half});if(s===null)continue;if(s.length!==n||s.some(p=>!Number.isFinite(p.a+p.b))||s.some(p=>Math.abs(p.b)>half+1e-9)||n>1&&spacing(s.filter(p=>p.role!=='rear').map(p=>[p.a,p.b]))<.82)bad.push([f,n,half,s&&+spacing(s.map(p=>[p.a,p.b])).toFixed(2)]);}ok('경계: 어떤 수·어떤 길 폭에서도 수가 맞고 벽 밖으로 나가지 않으며 서로 .82칸 넘게 떨어진다',!bad.length,bad.slice(0,6));}
 {const kinds=['ring','noose','pincer','wind','swirl'].map(f=>P.slots(f,6,{half:1.1}));ok('경계: 길이 좁아 둘러쌀 수 없으면 줄로 선다',kinds.every(s=>s.every(p=>Math.abs(p.b)<=1.1)),kinds[0]);}
 // ───────── ③ 걸음 박자(순수) ─────────
 {const seen=new Map(),bad=[];for(const [id,z] of Object.entries(S.zones)){let sum=0,n=0,hi=0,lo=9,wait=0,worst=0;const dt=.05,T0=60;for(let k=0;k<T0/dt;k++){const t=k*dt,r=P.tempo(z.beat,z.opt,{t,i:k%2?1:4,n:6,phase:.3,faced:Math.floor(t/2)%2===0,still:Math.floor(t/3)%2===0,woke:t+30});sum+=r.w;n++;hi=Math.max(hi,r.w);lo=Math.min(lo,r.w);}
   for(let i=0;i<6;i++){wait=0;for(let k=0;k<T0/dt;k++){const r=P.tempo(z.beat,z.opt,{t:k*dt,i,n:6,phase:.3,faced:true,still:true,woke:k*dt+30});wait=r.go?0:wait+dt;worst=Math.max(worst,wait);}}
   if(sum/n<.7||sum/n>1.1||hi>1.36||lo<-1||worst>1e9)bad.push([id,z.beat,+(sum/n).toFixed(2),+hi.toFixed(2),+lo.toFixed(2)]);seen.set(z.beat,(seen.get(z.beat)||0)+1);}
  ok('박자: 모든 지역에서 평균 걸음이 예전의 70~110%, 가장 빠를 때도 1.36배 아래(돌진 없음)',!bad.length,bad.slice(0,8));ok('박자: 아홉 가지가 모두 쓰인다',S.BEAT.every(b=>seen.has(b)),[...seen]);}
 {const f=(b,o,t,x={})=>P.tempo(b,o,{t,i:0,n:6,phase:0,faced:false,still:false,woke:t+30,...x});
  ok('박자 march: 켜진 동안 함께 걷고 꺼진 동안 함께 멈춘다',f('march',{on:2,off:1},1).w>1&&f('march',{on:2,off:1},2.5).w<.35&&f('march',{on:2,off:1},2.5).go===false&&f('march',{on:2,off:1},1,{phase:.7}).w===f('march',{on:2,off:1},1).w);
  ok('박자 burst: 분대마다 박자가 어긋난다',f('burst',{on:2,off:1},2.5).w!==f('burst',{on:2,off:1},2.5,{phase:.5}).w);
  ok('박자 turns: 두 패가 번갈아 나선다',f('turns',{on:2},1,{i:0}).w>1&&f('turns',{on:2},1,{i:1}).w<1&&f('turns',{on:2},3,{i:0}).w<1&&f('turns',{on:2},3,{i:1}).w>1);
  ok('박자 gaze: 바라보면 느려지고 등지면 빨라진다',f('gaze',{},1,{faced:true}).w<.6&&f('gaze',{},1).w>1);
  ok('박자 hush: 가만히 있으면 거의 멈추고 움직이면 다가온다',f('hush',{},1,{still:true}).w<.35&&f('hush',{},1).w>1);
  ok('박자 rise: 차례로 일어난다',f('rise',{gap:.5},0,{i:0,woke:.1}).w>0&&f('rise',{gap:.5},0,{i:3,woke:.1}).w===0&&f('rise',{gap:.5},0,{i:3,woke:1.6}).w>0);
  ok('박자 rewind: 꺼진 동안 왔던 길로 되돌아간다',f('rewind',{on:2,off:1},2.5).w<0&&f('rewind',{on:2,off:1},1).w>1);
  ok('박자 freeze: 꺼진 동안 완전히 멈춘다',f('freeze',{on:2,off:1},2.5).w===0&&f('freeze',{on:2,off:1},2.5).go===false);
  ok('박자 flow: 예전과 같다',f('flow',{},1).w===1&&f('flow',{},1).go===true);
  ok('경계: 이상한 값에도 숫자가 나온다',[['march',{}],['burst',{on:0,off:0}],['turns',{}],['rise',{}],['none',{}],['march',{on:NaN,off:2}]].every(([b,o])=>{const r=f(b,o,1);return Number.isFinite(r.w)&&r.w<=1.36&&typeof r.go==='boolean';})&&Number.isFinite(f('march',{on:2,off:1},NaN).w));}
 {const sig=Object.entries(S.zones).map(([id,z])=>[z.from,z.beat,z.order,JSON.stringify(z.opt)].join('|'));ok('55개 지역의 접근 방식(대형·박자·차례·옵션)이 모두 다르다',new Set(sig).size===sig.length&&sig.length===55);}

 // ───────── ④ 처음 서는 자리 ─────────
 const enter=(zone,o={})=>{const g=world({zone,...o});g.go(.4);return g;};
 const frame=(g,k=0)=>{const l=g.sq(k),i=g.T.inspect().squads.find(q=>q.id==='g'+k);return{l,i,ab:l.map(e=>({a:(e.x-i.x)*i.tx+(e.y-i.y)*i.ty,b:-(e.x-i.x)*i.ty+(e.y-i.y)*i.tx}))};};
 {const g=enter('dist00',{squads:[[50,30],[30,30]]}),{l,ab}=frame(g);ok('첫 자리: 뼈대가 반지로 서고 영웅이 오는 쪽이 열린다',ab.every(p=>near(Math.hypot(p.a,p.b),3.1,.25))&&ab.every(p=>!(p.a<0&&Math.abs(p.b)<1.5)),ab);
  ok('첫 자리: 제자리(home)도 그 자리로 바뀐다',l.every(e=>near(e.x,e.homeX)&&near(e.y,e.homeY)));
  ok('수치 불변: 체력·피해·속도는 그대로',l.every(e=>e.hp===100&&e.maxHp===100&&e.damage===10&&e.speed===1.04));}
 {const g=enter('dist03'),{ab}=frame(g);ok('첫 자리 pincer: 길 양옆으로 갈라선다',ab.filter(p=>p.b<-1.9).length===3&&ab.filter(p=>p.b>1.9).length===3,ab);}
 {const g=enter('dist05'),{ab}=frame(g);ok('첫 자리 front: 길을 가로막는다',Math.max(...ab.map(p=>Math.abs(p.a)))<=.6&&Math.max(...ab.map(p=>p.b))-Math.min(...ab.map(p=>p.b))>=5,ab);}
 {const g=enter('dist02'),l=g.sq();ok('첫 자리 rear: 셋만 보이고 셋은 숨는다(숨은 적도 살아 있고 자리가 있다)',l.filter(e=>e.spawnState==='active').length===3&&l.filter(e=>e.spawnState==='hidden').length===3&&l.every(e=>Number.isFinite(e.x+e.y)&&e.hp===100));}
 {const g=world({zone:'dist04'}),b=snap(g.sq());g.go(.4);ok('첫 자리 near: 뭉친 분대 그대로',snap(g.sq()).every((p,i)=>near(p[0],b[i][0],.02)&&near(p[1],b[i][1],.02)));}
 {const bad=[];for(const zone of ['dist00','kair07','dist03','dist05','dist02','ep1b05','ep1b09','ep1b06b','dist06','kair04','kair05'])for(const [nm,o] of [['폭 3 길',{map:ROAD(100,60,29,31)}],['폭 2 길',{map:ROAD(100,60,30,31),hy:31,entry:{x:90,y:31},squads:[[50,31]],gather:{x:14,y:31}}],['폭 5 길',{map:ROAD(100,60,28,32)}],['폭 9 길',{map:ROAD(100,60,26,34)}],['기둥',{map:OPEN(100,60).map((r,y)=>y>26&&y<34?r.split('').map((c,x)=>x>51&&x<54?'#':c).join(''):r)}],['막다른 끝',{map:OPEN(100,60).map(r=>'##'+'#'.repeat(46)+r.slice(48))}]]){const g=enter(zone,o),l=g.sq();if(l.some(e=>g.run(`blocked(${e.x},${e.y},.28)`))||spacing(snap(l))<.55||g.T.inspect().stats.errors)bad.push([zone,nm,+spacing(snap(l)).toFixed(2),l.filter(e=>g.run(`blocked(${e.x},${e.y},.28)`)).length,g.T.inspect().lastError]);}
  ok('경계: 좁은 길·기둥·막다른 곳에서도 벽에 박히거나 겹치지 않는다',!bad.length,bad.slice(0,6));}
 {const corner=OPEN(100,60).map((r,y)=>r.split('').map((c,x)=>(y>=28&&y<=32&&x>=48)||(x>=48&&x<=52&&y<=32&&y>0)?(x<99?'.':'#'):'#').join('')),g=enter('dist00',{map:corner,squads:[[50,14]],gather:{x:50,y:4},bounds:[48,1,53,8]}),i=g.T.inspect().squads[0];ok('경계: 꺾인 길에서는 영웅이 실제로 걸어올 방향을 앞으로 삼는다',i&&Math.abs(i.tx)<.35&&i.ty<-.9&&g.sq().every(e=>!g.run(`blocked(${e.x},${e.y},.28)`)),i);}
 {const g=world({zone:'dist00',squads:[[50,30],[30,30]]});g.run("room.enemies[0].x+=4;room.enemies[0].hp=40");const b=snap(g.sq(0));g.run("room.enemies.filter(e=>e.squadR373==='g0').forEach(e=>{e.r373From={x:e.homeX+9,y:e.homeY};e.r1672Skip=0;})");g.run('room.r1672Restored=true');g.go(.4);ok('불러온 저장(이미 다친 분대)은 자리를 옮기지 않는다',snap(g.sq(0)).every((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])<1),snap(g.sq(0)));}

 // 입구 둘레(도입 구간): 들어서자마자 싸움이 붙지 않는다
 {const bad=[];for(const zone of ['dist00','kair07','dist03','dist05','dist02','ep1b05','ep1b09','dist06','kair04','dist04','kair09'])for(const d of [3,5.4,7,9]){const g=enter(zone,{squads:[[90-d,30],[30,30]]}),dn=Math.min(...g.sq(0).map(e=>hyp(e,{x:90,y:30})));if(dn<6.9||g.sq(0).some(e=>g.run(`blocked(${e.x},${e.y},.28)`))||g.T.inspect().squads.find(q=>q.id==='g0').awake)bad.push([zone,d,+dn.toFixed(1)]);}
  ok('입구 둘레: 분대가 입구 바로 앞에 잡혀도 7칸쯤 물러서 서고, 들어서자마자 깨어나지 않는다',!bad.length,bad.slice(0,8));}
 {const g=enter('dist00',{squads:[[70,30],[30,30]]}),i=g.T.inspect().squads.find(q=>q.id==='g0');ok('경계: 입구에서 이미 먼 분대는 옮기지 않는다',near(i.x,70,.3)&&near(i.y,30,.3),i);}
 {const g=enter('dist00',{map:OPEN(100,60).map((r,y)=>y>25&&y<35?'#'.repeat(82)+r.slice(82):'#'.repeat(100)),squads:[[85,30]],gather:{x:84,y:32},bounds:[82,26,92,34]});ok('경계: 물릴 곳이 없는 작은 방에서도 벽에 박히거나 오류가 나지 않는다',g.sq().every(e=>!g.run(`blocked(${e.x},${e.y},.28)`))&&!g.T.inspect().stats.errors&&spacing(snap(g.sq()))>=.55,g.T.inspect().lastError);}
 // ───────── ⑤ 잠든 대형과 깨어남 ─────────
 {const g=enter('dist00');const b=snap(g.sq());g.hero(56.4,30);g.go(2);ok('잠든 대형: 가까이 가기 전에는 선 자리를 지키고 공격하지 않는다',snap(g.sq()).every((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])<.12)&&!g.calls().starts.length);
  ok('잠든 대형: 영웅을 바라본다',g.sq().every(e=>e.direction===g.run(`facing(player.x-${e.x},player.y-${e.y})`)));
  g.go(1.2);const moved=g.sq().filter((e,i)=>Math.hypot(e.x-b[i][0],e.y-b[i][1])>.15).length;ok('경계: 눈앞에서 2.5초 머무르면 스스로 깨어난다(서서 공격 안 하는 적이 되지 않게)',moved>=5,moved);}
 {const g=enter('dist00'),b=snap(g.sq());g.hero(50.2,30);g.go(1);const m=g.sq().map((e,i)=>Math.hypot(e.x-b[i][0],e.y-b[i][1]));ok('깨어남: 반지 안에 들어서면 여섯이 한꺼번에 움직인다',m.every(v=>v>.4),m);}
 {const g=enter('dist00'),b=snap(g.sq());g.hero(59,30);g.run("hitEnemy(room.enemies[3],10)");let first=null;g.go(1.5,1/30,i=>{const n=g.sq().filter((e,k)=>Math.hypot(e.x-b[k][0],e.y-b[k][1])>.03).length;if(n&&first===null)first=[i,n];});const n=g.sq().filter((e,k)=>Math.hypot(e.x-b[k][0],e.y-b[k][1])>.3).length;ok('깨어남: 멀리서 한 마리만 맞아도 분대 전체가 함께 나선다',n===6&&first&&first[0]<12,{n,first});}
 {const g=world({zone:'dist00',squads:[[50,30],[28,30]]});g.go(.4);g.hero(50.2,30);const b=snap(g.sq(1));g.go(2.5);ok('깨어남: 22칸 떨어진 다른 분대는 아직 자기 자리를 지킨다',snap(g.sq(1)).every((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])<.12));}
 {const g=enter('dist00');g.run('room.enemies.forEach(e=>e.__seen=true)');const b=snap(g.sq());g.go(3);ok('경보(다른 곳의 싸움)가 울려도 잠든 대형은 풀리지 않는다',snap(g.sq()).every((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])<.12));g.hero(50.2,30);g.go(.3);g.hero(70,30);g.go(6);ok('한 번 깨어난 분대는 영웅이 멀어져도 계속 쫓는다(R390 사용자 규칙)',g.sq().every(e=>e.x>52.5),g.sq().map(e=>+e.x.toFixed(1)));}
 // 뒤에서 나타남
 for(const [nm,o] of [['트인 곳',{}],['폭 5 길',{map:ROAD(100,60,28,32)}],['뒤가 막힌 방',{map:OPEN(100,60).map(r=>r.slice(0,53)+'#'.repeat(47)),hx:50,hy:53,entry:{x:50,y:53}}]]){const g=enter('dist02',{...o,squads:[[46,30]]});g.hero(50,30);g.go(.1);const l=g.sq(),rear=l.filter(e=>e.graceUntil>g.run('time')+.5);
  ok(`뒤에서 나타남(${nm}): 숨은 셋이 영웅에게서 2.4~7칸 떨어진 빈 곳에 나타나고 곧바로 때리지 않는다`,rear.length===3&&l.every(e=>e.spawnState==='active')&&rear.every(e=>{const d=Math.hypot(e.x-50,e.y-30);return d>=2.4&&d<=7&&!g.run(`blocked(${e.x},${e.y},.28)`)&&near(e.x,e.homeX);}),l.map(e=>[+e.x.toFixed(1),+e.y.toFixed(1),e.spawnState,+(e.graceUntil||0).toFixed(1)]));
  if(nm!=='뒤가 막힌 방')ok(`뒤에서 나타남(${nm}): 영웅이 걸어온 쪽이다`,rear.every(e=>e.x>51.2),rear.map(e=>e.x));}
 {const g=enter('dist02');g.go(6);ok('숨은 적: 멀리 있는 동안은 조용히 숨어 있다',g.sq().filter(e=>e.spawnState==='hidden').length===3);g.run("phase='rally'");g.go(.2);ok('숨은 적: 집결이 시작되면 하나도 숨은 채 남지 않는다',g.sq().every(e=>e.spawnState==='active'));}
 {const g=enter('dist02');g.T.set({on:false});g.go(.1);ok('숨은 적: 설정을 끄면 곧바로 모두 나온다',g.sq().every(e=>e.spawnState==='active'));}
 {const g=enter('dist02');g.run('window.__old=room;room=window.__other');g.go(.2);ok('숨은 적: 지역을 떠나면 그 방에 숨은 적을 남기지 않는다',g.run("window.__old.enemies.every(e=>e.spawnState==='active')"));}
 {const g=enter('dist02');g.run("room.enemies.filter(e=>e.spawnState==='active').forEach(e=>{e.hp=0;e.spawnState='dead';})");g.go(.3);ok('숨은 적: 보이는 셋이 한 번에 쓰러져도 나머지가 나온다',g.sq().filter(e=>e.hp>0).length===3&&g.sq().filter(e=>e.hp>0).every(e=>e.spawnState==='active'));}
 // 지키는 자리
 {const g=enter('kair04'),i0=frame(g);g.hero(55.2,30);g.go(3);const post=i0.ab.map((p,k)=>p.a>1.5?k:-1).filter(k=>k>=0),l=g.sq(),mv=(k)=>Math.hypot(l[k].x-i0.l[k].homeX,l[k].y-i0.l[k].homeY);const b=post.map(mv),q=l.map((_,k)=>k).filter(k=>!post.includes(k)).map(mv);ok('guard: 앞선 셋이 먼저 나서고 우두머리 쪽은 자리를 지킨다',post.length===3&&Math.max(...b)<.3&&Math.min(...q)>.6,{b,q});
  g.run("room.enemies.filter(e=>!["+post.map(k=>`'${l[k].id}'`).join()+"].includes(e.id)).forEach(e=>{e.hp=0;e.spawnState='dead';})");g.go(2.5);ok('guard: 앞선 셋이 쓰러지면 지키던 셋도 나선다',post.every(k=>mv(k)>.6),post.map(mv));}
 // 차례
 {const g=world({zone:'cult01',squads:[[50,30],[34,30],[26,24]]});g.go(.4);g.hero(52,30);g.go(1);const b1=snap(g.sq(1));g.run("room.enemies.filter(e=>e.squadR373==='g0').slice(0,5).forEach(e=>{e.hp=0;e.spawnState='dead';})");g.go(1.6);const m1=g.sq(1).filter((e,i)=>Math.hypot(e.x-b1[i][0],e.y-b1[i][1])>.5).length;ok('차례 chain: 앞 분대가 거의 쓰러지면 다음 분대가 이어서 온다',m1>=5,m1);}
 {const g=world({zone:'cult05',squads:[[50,30],[34,30]]});g.go(.4);g.hero(52,30);g.go(1);const b1=snap(g.sq(1));g.run("room.enemies.filter(e=>e.squadR373==='g0').slice(0,5).forEach(e=>{e.hp=0;e.spawnState='dead';})");g.go(1.6);ok('차례 all: 이어 부르지 않는다(chain 과 다름)',g.sq(1).every((e,i)=>e.spawnState==='hidden'||Math.hypot(e.x-b1[i][0],e.y-b1[i][1])<.2));}
 {const g=world({zone:'u204',squads:[[50,30],[44,24]]});g.go(.4);g.hero(56,30);g.go(1.2);const a=snap(g.sq(0));const still=[...g.sq(0),...g.sq(1)].every(e=>Math.hypot(e.x-e.homeX,e.y-e.homeY)<.12);g.hero(52.4,30);g.go(1);const m=[...g.sq(0),...g.sq(1)].filter(e=>Math.hypot(e.x-e.homeX,e.y-e.homeY)>.3).length;ok('차례 gate: 문턱을 넘기 전에는 가만히 있다가, 넘는 순간 가까운 분대까지 한꺼번에 나선다',still&&m>=9,{still,m,a});}

 // ───────── ⑥ 걸음 박자와 공격 박자(가짜 엔진) ─────────
 {const walk=(zone,sec=8)=>{const g=enter(zone,{squads:[[50,30]]});g.hero(80,30);g.run("hitEnemy(room.enemies[0],1)");g.go(.2);const v=[];let p=cen(g.sq());g.go(sec,1/30,()=>{const q=cen(g.sq());v.push(Math.hypot(q.x-p.x,q.y-p.y)*30/1.04);p=q;});return v;};
  const m=walk('last302'),off=m.filter(v=>v<.4).length/m.length,on=m.filter(v=>v>1.05).length/m.length;ok('엔진 안 march(last302): 다 같이 걷고 다 같이 멈추는 때가 또렷하다',off>.18&&off<.45&&on>.5,{off,on});
  const f=walk('dist03');ok('엔진 안 flow: 고르게 걷는다',f.slice(20).every(v=>v>.6),Math.min(...f.slice(20)));
  const z=walk('kair02');ok('엔진 안 freeze: 완전히 멈추는 순간이 있다',z.some(v=>v<.02));}
 {const crowd=(zone,n,store)=>{const g=world({zone,store,squads:[[50,30,n]]});g.go(.4);g.hero(50.4,30);g.run('room.enemies.forEach((e,i)=>{hitEnemy(e,1);})');g.go(4);g.run('window.__calls.starts.length=0');g.go(24);return g.calls().starts.map(s=>s[0]);};
  const a=crowd('ep1b04',6),b=crowd('ep1b04',6,{'storyworld.r1672.press':'{"on":false}'}),T=1.8+.8,hist=l=>{const h=Array(13).fill(0);for(const t of l)h[Math.floor((t%T)/T*13)]++;return h;},ha=hist(a),lull=Math.min(...ha.map((v,i)=>v+ha[(i+1)%13]));
  ok('공격 박자: 여럿이 붙었을 때 함께 치고 함께 쉬는 틈이 생긴다',lull<=Math.max(1,a.length*.03),ha);
  ok('공격 박자: 공격 횟수는 예전의 65% 아래로 줄지 않는다(공격 안 하는 적이 되지 않게)',a.length>=b.length*.65,{켬:a.length,끔:b.length});
  const c=crowd('ep1b04',2),d=crowd('ep1b04',2,{'storyworld.r1672.press':'{"on":false}'});ok('경계: 둘 이하가 붙었을 때는 공격을 미루지 않는다',c.length>=d.length*.9,{켬:c.length,끔:d.length});}

 // ───────── ⑦ 집결 ─────────
 const rally=(zone,o={})=>{const g=world({zone,hx:23,hy:30,squads:[[60,30],[60,20],[60,40]],extra:[{id:'champ',x:12,y:24,wardChampionR81:true},...(o.extra||[])],...o});g.go(.4);g.run("room.enemies.forEach((e,i)=>{if(e.wardChampionR81)return;e.x=e.homeX=8+(i%6)*2.4;e.y=e.homeY=22+Math.floor(i/6)*3;e.graceUntil=time+1.1;if(i>=10){e.spawnState='hidden';}else e.spawnState='active';});phase='rally';toast('다른 길의 생존 적들이 중앙 전투실에 집결했습니다.',4)");g.go(1/30);return g;};
 const act=g=>g.all().filter(e=>!e.wardChampionR81&&e.spawnState==='active');
 {const g=rally('dist00'),l=act(g),h={x:23,y:30};ok('집결 ring: 첫 묶음이 영웅을 둘러싼다(3칸 넘게, 집결실 안, 빈 곳)',l.length===10&&l.every(e=>hyp(e,h)>=3&&e.x>=4&&e.x<=26&&e.y>=20&&e.y<=40&&!g.run(`blocked(${e.x},${e.y},.28)`))&&new Set(l.map(e=>Math.floor((Math.atan2(e.y-30,e.x-cen(l).x)+Math.PI)/(Math.PI/2)))).size>=3,l.map(e=>[+e.x.toFixed(1),+e.y.toFixed(1)]));
  const c=g.all().find(e=>e.id==='champ'),c0=rally('dist00',{store:{'storyworld.r1672.press':'{"on":false}'}}).all().find(e=>e.id==='champ');ok('집결: 표식 중간보스는 건드리지 않는다(끈 상태와 같은 자리 — 엔진이 스스로 조금 거닐기는 한다)',c.x===c0.x&&c.y===c0.y&&hyp(c,{x:12,y:24})<1,[[c.x,c.y],[c0.x,c0.y]]);ok('집결: 안내 글이 그 지역의 대형에 맞게 한 번 나온다',g.calls().toast.length===1&&/둘러/.test(g.calls().toast[0]),g.calls().toast);
  g.run("room.enemies.filter(e=>e.spawnState==='hidden').slice(0,6).forEach(e=>{e.spawnState='active';e.graceUntil=time+.9;})");const before=new Map(g.all().map(e=>[e.id,[e.x,e.y]]));g.go(1/30);const n=g.all().filter(e=>e.spawnState==='active'&&e.graceUntil>g.run('time')+.8&&!e.wardChampionR81&&!l.includes(e));ok('집결: 다음 묶음도 나오는 순간 그 지역의 대형으로 선다',n.length===6&&n.filter(e=>{const b=before.get(e.id);return Math.hypot(b[0]-e.x,b[1]-e.y)>.3;}).length>=4&&n.every(e=>hyp(e,h)>=3),n.map(e=>[e.x,e.y]));}
 {const g=rally('dist03'),l=act(g),t=Math.atan2(30-30,5-23),s=l.map(e=>-(e.x-23)*Math.sin(t)+(e.y-30)*Math.cos(t));ok('집결 pincer: 보스 문을 바라보는 영웅의 양옆으로 갈린다',s.filter(v=>v>1.8).length>=4&&s.filter(v=>v<-1.8).length>=4,s.map(v=>+v.toFixed(1)));}
 {const g=rally('dist05'),l=act(g);ok('집결 front: 영웅과 보스 문 사이를 막아선다',l.every(e=>e.x<21&&e.x>5.5)&&Math.max(...l.map(e=>e.x))-Math.min(...l.map(e=>e.x))<=3.2,l.map(e=>[+e.x.toFixed(1),+e.y.toFixed(1)]));}
 {const g=rally('dist02'),l=act(g);ok('집결 rear: 절반쯤은 영웅 뒤에서 나온다',l.filter(e=>e.x>25.4).length>=3&&l.every(e=>e.spawnState==='active'),l.map(e=>[+e.x.toFixed(1),+e.y.toFixed(1)]));}
 {const g=rally('dist04'),l=act(g);ok('집결 near: 예전 자리와 예전 안내 글 그대로',l.every((e,i)=>near(e.x,e.homeX))&&g.calls().toast[0]==='다른 길의 생존 적들이 중앙 전투실에 집결했습니다.'&&Math.max(...l.map(e=>Math.abs((e.x-8)/2.4-Math.round((e.x-8)/2.4))))<.02);}
 {const bad=[];for(const zone of Object.keys(S.zones)){const g=rally(zone,{hx:25.2,hy:21.2,entry:{x:90,y:21}});g.go(.5);for(const e of act(g))if(g.run(`blocked(${e.x},${e.y},.28)`)||!Number.isFinite(e.x+e.y)||hyp(e,{x:25.2,y:21.2})<2.2)bad.push([zone,+e.x.toFixed(1),+e.y.toFixed(1)]);if(g.T.inspect().stats.errors)bad.push([zone,g.T.inspect().lastError]);if(spacing(snap(act(g)))<.5)bad.push([zone,'겹침',spacing(snap(act(g)))]);}ok('경계: 방 모서리에서 집결이 시작돼도 모든 지역에서 벽·영웅·서로와 겹치지 않는다',!bad.length,bad.slice(0,6));}

 // ───────── ⑧ 건드리지 않는 것, 꺼짐, 오류에 강함 ─────────
 {const extra=[{id:'boss',x:52,y:28,boss:true},{id:'mid',x:52,y:32,midboss:true},{id:'champ',x:46,y:28,wardChampionR81:true},{id:'per',x:46,y:32,persona:true},{id:'pillar',x:49,y:26,squadR373:'g0',r373Slot:1,r446Pillar:0,r170Tower:{},speed:0}],g=enter('dist00',{extra});const at=g.all().filter(e=>['boss','mid','champ','per','pillar'].includes(e.id));
  ok('보스·중간보스·표식 중간보스·페르소나·기둥은 대형에 넣지 않는다',at.every((e,i)=>near(e.x,extra[i].x,.8)&&near(e.y,extra[i].y,.8))&&at[4].x===49&&at[4].y===26,at.map(e=>[e.id,e.x,e.y]));}
 {const same=(o,setup='')=>{const run=on=>{const g=world({squads:[[50,30],[30,30]],...o,store:on?o.store||{}:{'storyworld.r1672.press':'{"on":false}'}});if(setup)g.run(setup);g.go(.5);g.hero(52,30);g.go(5);return JSON.stringify(g.all().map(e=>[e.id,+e.x.toFixed(4),+e.y.toFixed(4),e.spawnState,!!e.attack]));};return run(true)===run(false);};
  for(const [n,o,s] of [['꿈 층',{layer:'DREAM'}],['표에 없는 지역(맘몬의 금고)',{zone:'ep1b06'}],['사몽 방',{},'room.samongR103={}'],['무한생존',{},'room.survivalR600={}'],['탑',{},'room.towerR193={}'],['협동 방장',{coop:'host'}],['협동 손님',{coop:'guest'}],['EGO 재방문',{},"room.egoVisitId151='v'"]])ok(`그대로 둔다: ${n}`,same(o,s));}
 {const g=enter('dist00');g.T.set({on:false});g.hero(60,30);g.go(.1);const p=world({zone:'dist00',store:{'storyworld.r1672.press':'{"on":false}'}});ok('끄기: 저장되고, 끈 채 시작하면 분대가 뭉친 그대로다',JSON.parse(g.store.get('storyworld.r1672.press')).on===false&&(()=>{const b=snap(p.sq());p.go(.4);return snap(p.sq()).every((q,i)=>Math.hypot(q[0]-b[i][0],q[1]-b[i][1])<.35);})());}
 {const g=enter('dist00');g.run('settings.reducedMotion=true');g.hero(50.2,30);g.go(1);ok('움직임 줄이기: 대형과 박자는 전투 규칙이라 그대로 돌고 오류가 없다',g.sq().some(e=>Math.hypot(e.x-e.homeX,e.y-e.homeY)>.3)&&!g.T.inspect().stats.errors);}
 {const g=world({zone:'dist00',squads:[[50,30],[30,30]]});let threw=null;try{g.run('room.enemies[1].x=NaN');g.go(.5);g.run("room.enemies[2].homeX=undefined");g.hero(50,30);g.go(.5);g.run('time=0');g.go(.5);g.run('tick(0);tick(NaN)');g.run('time=5;room.exploration.worldWardR81=null');g.go(.5);g.run('room=null;tick=tick');g.run('room=window.__other');g.go(.5);g.run("room=window.__room('dist06',[[50,30]])");g.run('player=null');}catch(e){threw=String(e);}ok('이상한 값: NaN 좌표·되돌아간 시간·지도 자료 없음·방 바뀜에도 던지지 않는다',threw===null&&g.T.inspect().stats.errors===0,{threw,e:g.T.inspect().lastError});}
 {const g=world({zone:'dist00'});g.run('findPath=undefined;window.__STORYWORLD_PIXELFX_R163__=undefined');g.go(.5);g.hero(50.2,30);g.go(1);ok('이상한 값: 길 찾기나 효과 창구가 없어도 대형은 선다',!g.T.inspect().stats.errors&&g.sq().some(e=>Math.hypot(e.x-e.homeX,e.y-e.homeY)>.2),g.T.inspect().lastError);}
 {const g=world({zone:'dist00',squads:[[50,30],[30,30],[30,20],[40,44],[60,12],[66,44],[20,12]]});g.go(.5);const p0=g.calls().path;g.hero(75,30);g.go(20);ok('성능: 잠든 동안 길 찾기를 하지 않는다(들어설 때 분대마다 한두 번뿐)',p0<=14&&g.calls().path-p0===0,[p0,g.calls().path-p0]);}
 {const g=enter('dist00');const c=JSON.stringify(g.all());ok('적 객체에 순환 참조를 달지 않는다(JSON 으로 본뜨는 다른 코드가 터지지 않게)',c.length>100);}
 {const g=enter('dist00'),i=g.T.inspect();ok('점검 창: 판·지역·분대·상태를 알려 준다',typeof i.revision==='string'&&i.zone==='dist00'&&i.form==='ring'&&i.beat==='gaze'&&i.squads.length===1&&i.squads[0].awake===false&&i.stats.placed>=1);}
 {const g=world({zone:'dist00'});let id=null;g.run(`window.__STORYWORLD_STORY_TONE_R1671__={addToggle:(id,label,get,put)=>{window.__tog={id,label,get:get(),put};}}`);g.run(src.includes('addToggle')?'0':'0');ok('설정 창에 끄는 칸을 단다',/addToggle/.test(src)&&/지역마다 다른 적의 접근 방식/.test(src));}
}
(async()=>{await module.exports.spread;let fail=0;for(const c of checks){if(!c.p)fail++;console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p||c.d===undefined?'':' '+JSON.stringify(c.d).slice(0,420)));}
 console.log(`R1672 ${checks.length-fail}/${checks.length} 통과`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
