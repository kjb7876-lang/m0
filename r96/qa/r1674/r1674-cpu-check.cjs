// R1674 길의 단순한 장치(41곳) — CPU 검사(화면 검증 아님). 진짜 엔진으로 도는 검사는 r1674-play-check.cjs.
//  사용자 2026-12-23 "지역·맵마다 고유한 공간 문법(… 환경 기믹 …)이 전투 선택지를 실제로 바꾸도록", "기믹등은길찾기 화살표로방향성은알수있고 단순하게".
//  장치 하나 = 길찾기 화살표가 가리키고, 세 번 치면 적의 압박이 잠깐 풀린다(멎음·꾐·풀림 셋 중 하나). 새 그림·새 키·바닥 표시는 없다.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {world,OPEN,ROAD,snap,cen,R,C,read}=require('../r1672/fake-engine.cjs');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d}),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e,hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const FILE='map-node-r1674.js',PRESS='press-pattern-r1672.js',NAV='gimmick-nav-r1670.js',src=fs.existsSync(C(FILE))?read(C(FILE)):'';
ok('파일이 있다',!!src);
{const man=new Map(JSON.parse(read(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),idx=read(path.join(R,'runtime-text','index.html')),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 for(const f of [FILE,PRESS]){const run=path.join(R,'runtime-text',f);ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,fs.existsSync(run)&&fs.existsSync(C(f))&&read(run)===read(C(f))&&man.get(f)===sha(run));}
 ok('index.html 이 한 번 싣고 적의 접근 방식(R1672) 뒤에 온다',idx.split(`src="./${FILE}"`).length===2&&idx.indexOf(PRESS)>0&&idx.indexOf(PRESS)<idx.indexOf(FILE));
 ok('공개판 대조 목록에 있다',read(path.join(R,'..','scripts','verify-r96-public.py')).includes(FILE));
 const y=read(path.join(R,'..','.github','workflows','pages.yml'));ok('pages.yml 이 두 검사를 돌린다',y.includes('r96/qa/r1674/r1674-cpu-check.cjs')&&y.includes('r96/qa/r1674/r1674-play-check.cjs'));}

// 진짜 엔진의 창구 가운데 장치가 부르는 것만 흉내 낸다: 그리기, 기본 공격·기술, 길잡이, 효과·소리
const BEFORE=`var route=[],command=null,uid=1,zoom=1,VFX={burst:'b'};window.__n={fx:[],sound:[],draw:[],text:[],base:0,attack:0};
 var ctx={filter:'none',globalAlpha:1,save(){},restore(){},fillText(t){window.__n.text.push(String(t));},strokeText(){},measureText:t=>({width:String(t).length*8}),translate(){},fillRect(){},beginPath(){},fill(){},rect(){},roundRect(){}};
 var HEROES={hwando:{range:2.2,melee:true,interval:.5},neon:{range:6,interval:.5}};player.hero='hwando';player.attackCD=0;
 var fx=(k,x,y,o)=>{window.__n.fx.push([k,x,y]);},sound=k=>{window.__n.sound.push(k);},readyImage=p=>({ready:true,image:{naturalWidth:200,naturalHeight:200}}),addImage=()=>{},project=(x,y)=>({x:(x-y)*32,y:(x+y)*16}),actorHeight=()=>96;
 var drawProp=function(p){window.__n.draw.push([p.id,p.path||null,p.height,ctx.filter,p.x,p.y]);return 'drawn';};
 var nearestEnemy=r=>{let b=null;for(const e of room.enemies)if(e.hp>0&&e.spawnState==='active'&&distance(e,player)<=r&&(!b||distance(e,player)<distance(b,player)))b=e;return b;};
 var basicAttack=function(force){if(player.attackCD>0)return false;window.__n.attack++;player.attackAnim=.24;player.attackCD=.5;return true;},special=function(k){window.__n.attack++;return true;};
 var guideStep=function(dt){window.__n.base++;const g=room.exploration.worldWardR81.gatherAnchor;if(distance(player,g)>.5){const p=findPath(player,g).slice(1),q=p.find(v=>distance(v,player)>.4)||g,l=distance(player,q)||1,s=Math.min(l,3.3*dt);player.x+=(q.x-player.x)/l*s;player.y+=(q.y-player.y)/l*s;}};
 {const t0=tick;tick=function(dt){if(modal||loading)return;if(player.attackCD>0)player.attackCD-=dt;if(guide){guideStep(dt);if(route.length){let left=3.3*dt;while(left>1e-9&&route.length){const q=route[0],l=distance(player,q);if(l<=left){player.x=q.x;player.y=q.y;route.shift();left-=l;}else{player.x+=(q.x-player.x)/l*left;player.y+=(q.y-player.y)/l*left;left=0;}}}}return t0(dt);};}`;
const W=(o={})=>{const g=world({squads:[[50,30],[28,30]],...o,before:BEFORE+(o.more||''),scripts:o.scripts||[PRESS,NAV,FILE]});g.N=g.w.window.__STORYWORLD_MAP_NODE_R1674__;g.nav=g.w.window.__STORYWORLD_GIMMICK_NAV_R1670__;g.n=()=>g.run('window.__n');g.dev=()=>g.run("room.props.filter(p=>p.r1674Node)");
 g.hit=(k=1)=>{for(let i=0;i<k;i++){g.run('player.attackCD=0;basicAttack(true)');g.go(.3);}};return g;};
const enter=(zone,o={})=>{const g=W({zone,...o});g.go(.6);return g;};
/* 길(입구 → 집결실) 위에서의 거리 */
const lane=(g,p)=>{const l=g.run(`(()=>{const e=room.exploration;return [e.entry,...findPath(e.entry,e.worldWardR81.gatherAnchor)].map(v=>[v.x,v.y]);})()`);let best=1e9,at=0,s=0,L=0;for(let i=1;i<l.length;i++){const [ax,ay]=l[i-1],[bx,by]=l[i],d=Math.hypot(bx-ax,by-ay)||1e-9,k=Math.max(0,Math.min(1,((p.x-ax)*(bx-ax)+(p.y-ay)*(by-ay))/(d*d))),q=Math.hypot(ax+(bx-ax)*k-p.x,ay+(by-ay)*k-p.y);if(q<best){best=q;at=L+d*k;}L+=d;}return{off:best,at,L};};

if(src){const S=W().w.window.__STORYWORLD_REGION_SCORE_R1670__,NODES=Object.entries(S.zones).filter(([,z])=>z.node),by=e=>NODES.find(([,z])=>z.node.effect===e)[0];
 // ───────── ① 자료 ─────────
 {const ASSETS=path.join(R,'hospital-three-pc','site','assets'),miss=[];for(const [id,z] of NODES){const f=z.node.art+'.webp';if(!fs.existsSync(path.join(ASSETS,f))&&!fs.existsSync(path.join(ASSETS,z.node.art+'.png')))miss.push([id,z.node.art]);}ok('41곳 모두 이미 있는 조형물 그림을 쓴다',NODES.length===41&&!miss.length,miss);
  ok('화살표 글(할 일)은 짧고 비어 있지 않다',NODES.every(([,z])=>z.node.act.length>=4&&z.node.act.length<=11&&z.node.name.length<=12),NODES.filter(([,z])=>z.node.act.length>11).map(v=>v[0]));
  const c={};for(const [,z] of NODES)c[z.node.effect]=(c[z.node.effect]||0)+1;ok('일어나는 일은 셋뿐이고 셋 다 쓰인다',Object.keys(c).sort().join()==='calm,hold,lure'&&Object.values(c).every(v=>v>=3),c);
  ok('곁일이 있는 지역과 맘몬의 금고에는 없다',['last302','last303','last304','last305','ep1a08','ep1a09','ep1a10','ep1b06'].every(id=>!S.zones[id]?.node));}
 // ───────── ② 자리 ─────────
 {const g=enter('dist00'),d=g.dev();ok('장치는 지역마다 하나다',d.length===1&&g.N.inspect().zone==='dist00'&&g.N.inspect().state==='up',g.N.inspect());const p=d[0],l=p&&lane(g,p);
  ok('자리: 길에서 1.7칸 안, 입구에서 12칸 넘게, 집결실에서 8칸 넘게',p&&l.off<=1.7&&l.off>=.5&&l.at>=12&&hyp(p,{x:14,y:30})>=8,l);
  ok('자리: 벽에 박히지 않고 걸어서 닿는다',p&&!g.run(`blocked(${p.x},${p.y},.4)`)&&g.run(`findPath(room.exploration.entry,{x:${p?.x},y:${p?.y}}).length`)>0);
  ok('자리: 치는 동안 잠든 분대가 깨지 않게 6.5칸 넘게 떨어진다',p&&Math.min(...g.all().map(e=>hyp(e,p)))>=6.5,p&&Math.min(...g.all().map(e=>hyp(e,p))));
  ok('조형물은 길을 막지 않고 자동 조준에 걸리지 않으며 그림 경로를 밖으로 흘리지 않는다',p&&p.solid===false&&p.autoTargetEligible6===false&&!p.path);
  const q=enter('dist00').dev()[0];ok('같은 지역이면 늘 같은 자리다',near(p.x,q.x)&&near(p.y,q.y));}
 {const bad=[];for(const [nm,o] of [['폭 3 길',{map:ROAD(100,60,29,31)}],['폭 5 길',{map:ROAD(100,60,28,32)}],['폭 9 길',{map:ROAD(100,60,26,34)}],['짧은 길',{entry:{x:40,y:30},hx:40}],['분대가 빽빽한 길',{squads:[[76,30],[68,30],[60,30],[52,30],[44,30],[36,30],[28,30]]}]])for(const zone of ['dist03','kair07','cult01']){const g=enter(zone,o),p=g.dev()[0];if(!p||g.run(`blocked(${p.x},${p.y},.3)`)||g.N.inspect().stats.errors)bad.push([nm,zone,p&&[p.x,p.y],g.N.inspect().lastError]);}
  ok('경계: 좁은 길·짧은 길·분대가 빽빽한 길에서도 설 수 있는 자리에 놓인다',!bad.length,bad.slice(0,5));}
 /* 심사 12-23: 뒤의 큰 조형물에 붙어 한 덩어리로 보이거나(kair07) 앞의 등에 가려졌다(ep1b09) → 화면에서 겹치는 자리는 피한다 */
 {const bad=[],lap=(q,n)=>{const dx=Math.abs((q.x-n.x)-(q.y-n.y))*32,dy=((q.x-n.x)+(q.y-n.y))*16;return dx<40&&dy>-90&&dy<q.height*.85;};for(const zone of ['kair07','ep1b09','dist03','murder01'])for(const [nm,k] of [['앞',2.1],['뒤',-2.1],['앞 멀리',2.9],['뒤 비스듬히',-1.9]]){const p=enter(zone).dev()[0],h=W({zone}),q={id:'big',x:p.x+k,y:p.y+k+(nm==='뒤 비스듬히'?.7:0),height:150};h.w.__q=q;h.run('room.props.push(__q)');h.go(.6);const n=h.dev()[0];if(!n||lap(q,n))bad.push([zone,nm,n&&[+(n.x-q.x).toFixed(1),+(n.y-q.y).toFixed(1)]]);}ok('자리: 화면에서 큰 조형물의 바로 앞뒤에 겹쳐 서지 않는다',!bad.length,bad);
  const lean=[],scr=(q,n)=>[Math.abs((q.x-n.x)-(q.y-n.y))*32,((q.x-n.x)+(q.y-n.y))*16];
  {const p=enter('kair07').dev()[0],q={id:'bell',x:p.x-3.3,y:p.y-1.1,height:73.6},h=W({zone:'kair07'});h.w.__q=q;h.run('room.props.push(__q)');h.go(.6);const [dx,dy]=scr(q,h.dev()[0]);if(dx<78&&dy>-96&&dy<66)lean.push(['kair07 종',dx,dy]);}
  {const p=enter('ep1b09').dev()[0],h=W({zone:'ep1b09'}),q={x:p.x+1.5,y:p.y+2.4};h.w.__q=q;h.run('window.__STORYWORLD_VISUAL_R92__={lightPoints:()=>[__q]}');h.go(.6);const [dx,dy]=scr(q,h.dev()[0]);if(dx<60&&dy>-90&&dy<92)lean.push(['ep1b09 등',dx,dy]);}
  ok('자리: 옆으로 넓은 조형물에 기대거나 등불 기둥 뒤에 숨지 않는다(실제 지도에서 본 두 자리)',!lean.length,lean);}
 /* 12-23 브라우저에서 본 세 자리: 방 조형물 목록(room.props) 밖의 장식 층(지역 장식 kair05 오벨리스크, R523 가구 u205 기계)과, 적힌 높이보다 크게 그려지는 조형물(R102 heightOf, u204) */
 {const bad=[],scr=(q,n)=>[Math.abs((q.x-n.x)-(q.y-n.y))*32,((q.x-n.x)+(q.y-n.y))*16],LAY=[['지역 장식','window.__STORYWORLD_REGIONAL_DETAIL__={decoration:r=>r===room?[__q]:[]};',52],['R523 가구','window.__STORYWORLD_ROOMS_R523__={list:r=>r===room?[__q]:[]};',88],['크게 그리는 조형물','window.__STORYWORLD_PROPS_R102__={heightOf:p=>p.id==="deco"?150:null};room.props.push(__q);',52]];
  for(const zone of ['kair05','u205','u204'])for(const [nm,code,hh] of LAY)for(const [ox,oy] of [[-.6,-1.3],[-.05,-2.6],[1.4,1.4],[0,0]]){const p=enter(zone).dev()[0],h=W({zone}),q={id:'deco',path:'assets/x.webp',x:p.x+ox,y:p.y+oy,height:hh,visible:nm!=='R523 가구'/* R523 은 화면 밖 가구를 visible=false 로만 둔다 */};h.w.__q=q;h.run(code+(nm==='지역 장식'?'window.__STORYWORLD_PROPS_R102__={heightOf:p=>p.id==="deco"?150:null};':''));h.go(.6);const n=h.dev()[0];if(!n){bad.push([zone,nm,'없음']);continue;}const [dx,dy]=scr(q,n),big=nm==='R523 가구'?88:150;if(dx<34+big*.45&&dy>-90&&dy<big*.85||hyp(n,q)<1.3)bad.push([zone,nm,Math.round(dx),Math.round(dy)]);if(h.N.inspect().stats.errors)bad.push([zone,nm,h.N.inspect().lastError]);}
  ok('자리: 방 조형물 목록 밖의 장식·가구와, 적힌 높이보다 크게 그려지는 조형물에도 겹치지 않는다',!bad.length,[bad.length,bad.slice(0,6)]);
  const g=W({zone:'kair05'});g.run('window.__STORYWORLD_REGIONAL_DETAIL__={decoration(){throw new Error("x");}};window.__STORYWORLD_ROOMS_R523__={list:()=>null};window.__STORYWORLD_PROPS_R102__={heightOf(){throw new Error("y");}};');g.go(.6);ok('경계: 장식 층이 고장 나거나 비어 있어도 장치는 선다',g.dev().length===1&&!g.N.inspect().stats.errors,g.N.inspect().lastError);}
 /* R1679: 맵 스레드가 새 방을 꾸미며 감춘 옛 조형물(r303Hide)은 화면에 없다. 그것을 비켜 서느라 나쁜 자리로 밀려나면 안 된다 */
 {const p=enter('dist00').dev()[0],put=hide=>{const h=W({zone:'dist00'});h.run(`room.props.push({id:'old',x:${p.x},y:${p.y},height:150${hide?",r303Hide:'r1620'":''}})`);h.go(.6);return h.dev()[0];},a=put(true),b=put(false);
  ok('자리: 감춘 조형물은 없는 것으로 친다(보이는 것은 그대로 비켜 선다)',a&&b&&hyp(a,p)<.01&&hyp(b,p)>=1.3,[p,a,b].map(v=>v&&[v.x,v.y]));}
 {const g=enter('dist00',{more:'',extra:[]}),p=g.dev()[0],h=W({zone:'dist00'});h.run(`room.props.push({id:'lamp',x:${p.x},y:${p.y}},{id:'lamp2',x:${p.x+.8},y:${p.y}})`);h.go(.6);const q=h.dev()[0];ok('자리: 먼저 놓인 다른 조형물과 겹치지 않는다(1.3칸 넘게)',q&&hyp(q,p)>=1.3&&hyp(q,{x:p.x+.8,y:p.y})>=1.3,[p,q].map(v=>v&&[v.x,v.y]));}
 {const g=W({zone:'dist00',more:'findPath=()=>[];'});g.go(1);ok('경계: 길을 못 찾으면 장치를 놓지 않고 조용히 넘어간다',!g.dev().length&&!g.N.inspect().stats.errors&&!g.nav.goal());}
 // ───────── ③ 화살표 ─────────
 {const g=enter('dist03'),p=g.dev()[0],q=g.nav.goal(),z=S.zones.dist03.node;ok('화살표: 길에 들어서면 장치를 가리키고 할 일을 적는다',q&&near(q.x,p.x)&&near(q.y,p.y)&&q.label===z.act,q);
  g.hero(p.x,p.y);g.hit(3);ok('화살표: 다 치면 원래 목표로 돌아간다',!g.nav.goal()&&g.N.inspect().state==='spent');}
 {const g=enter('dist03'),p=g.dev()[0],l=lane(g,p);g.hero(p.x-7,30);g.go(.5);ok('화살표: 장치를 지나쳐 가면 되돌아가라고 하지 않는다',!g.nav.goal()&&g.N.inspect().state==='up',{l,at:g.N.inspect()});g.hero(p.x+.5,p.y);g.go(.5);ok('화살표: 지나쳤다가 곁으로 돌아오면 여전히 쓸 수 있다',g.N.inspect().state==='up'&&(g.hit(3),g.N.inspect().state==='spent'));}
 {const g=enter('dist03');g.run("phase='rally'");g.go(.3);const p=g.dev()[0];ok('화살표: 집결이 시작되면 장치는 끝난다(가리키지도, 쳐지지도 않는다)',!g.nav.goal()&&(g.hero(p.x,p.y),g.hit(3),g.N.inspect().hits===0)&&g.N.inspect().state==='closed',g.N.inspect());}
 // ───────── ④ 세 번 치기 ─────────
 {const g=enter('dist00'),p=g.dev()[0];g.hero(p.x+6,p.y);g.hit(2);ok('치기: 닿지 않는 곳에서는 세지 않는다',g.N.inspect().hits===0);g.hero(p.x+1.2,p.y);g.hit(1);ok('치기: 곁에서 한 번 치면 하나',g.N.inspect().hits===1,g.N.inspect());
  g.run('player.attackCD=0;basicAttack(true);player.attackCD=0;basicAttack(true);special(1)');ok('경계: 한순간에 여러 번 불려도 한 번만 센다',g.N.inspect().hits===2,g.N.inspect().hits);g.go(.3);ok('치기: 두 번까지는 아직 서 있다',g.N.inspect().state==='up'&&!g.calls().toast.length);
  g.hit(1);const i=g.N.inspect();ok('치기: 세 번째에 풀리고 안내 글이 한 줄 나온다',i.state==='spent'&&i.hits===3&&g.calls().toast.length===1&&g.calls().toast[0].length<=40,g.calls().toast);
  g.hit(3);ok('치기: 이미 푼 장치는 다시 풀리지 않는다',g.N.inspect().hits===3&&g.calls().toast.length===1);ok('풀린 장치는 그 자리에 남는다(사라지지 않는다)',g.dev().length===1);
  ok('치기: 소리와 튐은 게임에 있던 것을 쓴다',g.n().sound.length>=3&&g.n().fx.length>=3);}
 {const g=enter('dist00'),p=g.dev()[0];g.hero(p.x+3.6,p.y);g.run("player.hero='neon'");g.hit(1);ok('치기: 멀리서 쏘는 영웅은 조금 떨어져서도 맞힌다',g.N.inspect().hits===1);g.hero(p.x+5.6,p.y);g.hit(1);ok('경계: 멀리서 쏘는 영웅도 5칸 넘게는 안 된다',g.N.inspect().hits===1);}
 {const g=enter('dist00'),p=g.dev()[0];g.hero(p.x+1,p.y);g.run('modal=true;basicAttack(true);modal=false');g.run('player.hp=0;player.attackCD=0;basicAttack(true);player.hp=100');ok('경계: 창이 떠 있거나 쓰러져 있을 때는 세지 않는다',g.N.inspect().hits===0,g.N.inspect().hits);}
 // ───────── ⑤ 일어나는 일 셋 ─────────
 const solve=(g)=>{const p=g.dev()[0];g.hero(p.x+.8,p.y);g.hit(3);return p;};
 const val=g=>JSON.stringify(g.all().map(e=>[e.id,e.hp,e.maxHp,e.damage,e.speed]));
 {const zone=by('hold'),g=enter(zone),p=g.dev()[0];g.hero(p.x+.8,p.y);g.hit(2);const sq=g.sq(0);g.run(`room.enemies.filter(e=>e.squadR373==='g0').forEach((e,i)=>{e.x=${p.x}-4+(i%3)*.9;e.y=${p.y}+2+Math.floor(i/3)*.9;hitEnemy(e,1);})`);g.go(.4);const v=val(g);g.hit(1);const b=snap(sq);g.run('window.__calls.starts.length=0');g.go(3);
  ok('멎음: 가까운 적이 그 자리에 멈추고 치지 않는다',snap(sq).every((q,i)=>Math.hypot(q[0]-b[i][0],q[1]-b[i][1])<.12)&&!g.calls().starts.length,{zone,m:snap(sq).map((q,i)=>+Math.hypot(q[0]-b[i][0],q[1]-b[i][1]).toFixed(2)),s:g.calls().starts});
  g.go(3);ok('멎음: 몇 초 뒤에는 다시 다가온다',snap(sq).some((q,i)=>Math.hypot(q[0]-b[i][0],q[1]-b[i][1])>.4));ok('수치 불변: 장치는 체력·피해·속도를 바꾸지 않는다',val(g)===v);}
 {const zone=by('hold'),g=enter(zone);const p=solve(g);ok('멎음: 곁에 깨어 있는 적이 없으면 다음에 깨어나는 분대가 멎는다',g.N.inspect().waiting===true,g.N.inspect());const q=g.T.inspect().squads.filter(s=>!s.awake).sort((a,b)=>hyp(a,p)-hyp(b,p))[0],l=g.sq(+q.id.slice(1));g.hero(q.x+5.6,q.y);g.run(`hitEnemy(room.enemies.find(e=>e.squadR373==='${q.id}'&&e.spawnState==='active'),1)`);g.go(.1);const b=snap(l);g.go(2.6);const m=snap(l).map((v,i)=>Math.hypot(v[0]-b[i][0],v[1]-b[i][1]));
  ok('멎음: 그 분대는 깨어나고도 2.5초쯤 움직이지 못한다',Math.max(...m)<.15,m);g.go(3);ok('멎음: 한 번만 듣는다(그다음에는 평소처럼 온다)',snap(l).some((v,i)=>Math.hypot(v[0]-b[i][0],v[1]-b[i][1])>.4)&&!g.N.inspect().waiting);}
 {const zone=by('lure'),g=enter(zone,{squads:[[50,30],[28,30]]}),p=g.dev()[0];const s0=g.T.inspect().squads.sort((a,b)=>hyp(a,p)-hyp(b,p))[0];const l=g.sq(+s0.id.slice(1)),d0=l.map(e=>hyp(e,p));g.hero(p.x+.8,p.y);g.hit(3);g.hero(p.x+9,p.y);g.go(4.4);const d1=l.map(e=>hyp(e,p));
  ok('꾐: 가까운 분대가 깨어나 장치 쪽으로 몰린다(영웅이 아니라)',d1.every((d,i)=>d<d0[i]-2.5||d<2.4),{zone,d0,d1});ok('꾐: 몰려가는 동안 떨어져 있는 영웅에게 공격을 시작하지 않는다',!g.calls().starts.length);
  g.go(5);ok('꾐: 끝나면 다시 영웅을 쫓는다',Math.min(...l.map(e=>hyp(e,{x:p.x+9,y:p.y})))<Math.min(...d1.map((_,i)=>9))&&l.some(e=>e.x>p.x+1),l.map(e=>+e.x.toFixed(1)));}
 {const zone=by('calm'),mk=on=>{const g=enter(zone);const p=g.dev()[0];if(on)solve(g);const q=g.T.inspect().squads.filter(s=>!s.awake).sort((a,b)=>hyp(a,p)-hyp(b,p))[0],l=g.sq(+q.id.slice(1)).filter(e=>e.spawnState==='active'),lead=l.sort((a,b)=>b.x-a.x)[0];g.hero(lead.x+3.4,lead.y);const b=snap(l);g.go(4);return{g,l,q,b,lead,moved:snap(l).filter((v,i)=>Math.hypot(v[0]-b[i][0],v[1]-b[i][1])>.4).length};};
  const a=mk(true),b=mk(false);ok('풀림: 남은 분대가 먼저 덤비지 않는다(곁을 지나갈 수 있다)',a.moved===0&&b.moved>=2,{켬:a.moved,안침:b.moved,zone});
  ok('풀림: 바라보던 적이 등을 돌린다(눈으로 알 수 있다)',a.l.every(e=>e.direction===a.g.run(`facing(${e.x}-player.x,${e.y}-player.y)`)),a.l.map(e=>e.direction));
  a.g.run(`hitEnemy(room.enemies.find(e=>e.id==='${a.lead.id}'),1)`);a.g.go(1.5);ok('풀림: 때리면 그 분대는 싸운다',snap(a.l).filter((v,i)=>Math.hypot(v[0]-a.b[i][0],v[1]-a.b[i][1])>.4).length>=2);
  const c=mk(true);c.g.run("phase='rally'");c.g.go(.2);c.g.go(3);ok('풀림: 집결이 시작되면 끝난다(모두 깨어난다)',c.g.T.inspect().squads.every(q=>q.awake),c.g.T.inspect().squads);}
 {const zone=by('hold'),g=enter(zone,{extra:[{id:'boss',x:60,y:26,boss:true},{id:'mid',x:60,y:34,midboss:true},{id:'champ',x:62,y:26,wardChampionR81:true}]});const p=g.dev()[0];g.hero(p.x+.8,p.y);g.hit(2);g.run(`for(const e of room.enemies)if(['boss','mid','champ'].includes(e.id)){e.x=e.homeX=${p.x}+3;e.y=e.homeY=${p.y}+(e.id==='mid'?3:e.id==='boss'?-3:0);e.__seen=true;}`);g.hit(1);const l=g.all().filter(e=>['boss','mid','champ'].includes(e.id)),b=snap(l);g.hero(p.x-4,p.y);g.go(2);ok('보스·중간보스·표식 중간보스에게는 듣지 않는다',snap(l).every((v,i)=>Math.hypot(v[0]-b[i][0],v[1]-b[i][1])>.5),snap(l).map((v,i)=>+Math.hypot(v[0]-b[i][0],v[1]-b[i][1]).toFixed(2)));}
 // ───────── ⑥ 길잡이 ─────────
 {const bad=[];for(const zone of ['dist03','dist01','dist00','kair05','cult02']){const g=enter(zone,{squads:[[28,20]]});g.run('guide=true');let at=null;g.go(40,1/30,()=>{if(g.N.inspect().state==='spent'){at=+g.run('time').toFixed(1);return false;}});const t=at;g.go(20);const h=g.run('({x:player.x,y:player.y})');if(!t||hyp(h,{x:14,y:30})>1.5)bad.push([zone,t,h,g.N.inspect().state,g.nav.inspect().stats]);}
  ok('길잡이: 스스로 걸어가 세 번 치고, 이어서 집결실까지 간다',!bad.length,bad);}
 {const g=enter('dist03',{squads:[[28,20]]});const p=g.dev()[0];g.run(`guide=true;blocked=(b=>(x,y,r)=>Math.hypot(x-${p.x},y-${p.y})<3||b(x,y,r))(blocked);findPath=(f=>(a,b,...r)=>Math.hypot(b.x-${p.x},b.y-${p.y})<3?[]:f(a,b,...r))(findPath);`);g.go(45);ok('길잡이: 닿을 수 없게 되면 포기하고 원래 길을 간다(갇히지 않는다)',hyp(g.run('({x:player.x,y:player.y})'),{x:14,y:30})<1.5&&!g.nav.goal(),[g.run('player.x'),g.N.inspect()]);}
 {const g=enter('dist03',{squads:[[28,20]]});const p=g.dev()[0];g.run(`guide=true;player.x=${p.x}+4;player.y=30;room.enemies[0].x=player.x-3;room.enemies[0].y=30;room.enemies[0].homeX=player.x-3;`);const n=g.n().base;g.go(.3);ok('길잡이: 곁에 적이 있으면 싸움이 먼저다',g.n().base>n);}
 // ───────── ⑦ 그리기 ─────────
 {const g=enter('dist03'),p=g.dev()[0],draw=()=>{g.n().draw.length=0;g.n().text.length=0;g.run("ctx.filter='none';for(const p of room.props)if(p.r1674Node)window.__r=drawProp(p)");return{d:g.n().draw[0],t:g.n().text.join(' '),f:g.run('ctx.filter')};};g.hero(p.x+20,p.y);let a=draw();
  ok('그리기: 있던 조형물 그림을 원래 그리기 길로 한 번 그린다',a.d&&a.d[1].endsWith(S.zones.dist03.node.art+'.webp')&&a.d[2]>=40&&a.d[2]<=170&&a.f==='none'&&!g.dev()[0].path,a);ok('그리기: 멀리서는 이름표를 띄우지 않는다',a.t==='',a.t);
  g.hero(p.x+2,p.y);a=draw();ok('그리기: 곁에 가면 할 일과 몇 번 남았는지 보인다',a.t.includes(S.zones.dist03.node.act)&&/0\/3/.test(a.t),a.t);const up=a.d[3];g.hero(p.x+.8,p.y);g.hit(3);a=draw();ok('그리기: 풀린 뒤에는 결과 그림(걷힌 사슬)으로 바뀌고 이름표가 사라진다',a.t===''&&a.d[1]==='assets/r1674/chain-gone.webp'&&a.d[3]!==up&&a.d[3]==='none'&&a.f==='none',a.d);
  g.run('window.__ri=readyImage;readyImage=p=>/r1674/.test(p)?null:window.__ri(p)');a=draw();ok('그리기: 결과 그림이 아직 준비되지 않았으면 원래 그림을 어둡게 보인다',a.d[1]==='assets/r105/props/dist03-chain.webp'&&/brightness\(0?\.\d+\)/.test(a.d[3])&&a.f==='none',a.d);g.run('readyImage=window.__ri');
  ok('그리기: 게임 필터 규칙(brightness·contrast·saturate·grayscale)만 쓴다',!/drop-shadow|blur/.test(src));}
/* R1679: 엔진은 그림의 빈 여백을 잘라 낸 뒤 남은 몸을 키(height)에 맞춰 늘린다. 선 기둥(347px 가득)과 잘린 기둥(아래 216px)을 같은 키로 그리면 1.6배로 커지고 옆으로 밀린다. 같은 도화지에서 만든 그림은 같은 배율·같은 자리로 그려야 한다 */
 {const art=(before,after)=>{const g=enter('dist03');g.w.__art=[before,after];g.run("window.__ri=readyImage;window.__gone=false;readyImage=p=>{const v=p==='assets/r105/props/dist03-chain.webp'?(window.__gone?null:__art[0]):/r1674/.test(p)?__art[1]:null;return v?{ready:true,image:{naturalWidth:v[0],naturalHeight:v[1]},crop:v[2]?{x:v[2][0],y:v[2][1],w:v[2][2],h:v[2][3]}:null}:null;}");
   const p=g.dev()[0],draw=()=>{g.n().draw.length=0;g.run("for(const p of room.props)if(p.r1674Node)drawProp(p)");return g.n().draw[0];};g.hero(p.x+.8,p.y);const up=draw();g.hit(3);g.go(1);return{g,p,draw,up,spent:draw()};};
  const near=(a,b)=>Math.abs(a-b)<.01,H=54,k=H/347,full=[88,347,[0,0,88,347]],cutA=[312,347,[115,131,179,216]];
  {const o=art(full,cutA),d=48.5*k/64;ok('쓴 뒤 그림: 선 그림과 같은 배율로 그린다(커지지 않는다)',o.up[2]===H&&near(o.spent[2],216*k),[o.up,o.spent]);ok('쓴 뒤 그림: 밑동이 제자리에 남는다',near(o.spent[4]-o.p.x,d)&&near(o.spent[5]-o.p.y,-d),[o.spent,o.p.x,o.p.y,d]);
   ok('쓴 뒤 그림: 장치의 키·자리 값은 그대로다',o.p.height===H&&o.p.x===o.up[4]&&o.p.y===o.up[5],[o.p.height,o.p.x,o.p.y,o.up]);o.g.run('__gone=true');const v=o.draw();ok('쓴 뒤 그림: 선 그림이 기억에서 비워져도 크기가 튀지 않는다',near(v[2],216*k),v);}
  {const o=art([512,441,[0,3,512,435]],[512,441,[0,297,512,140]]);ok('쓴 뒤 그림: 가라앉은 손은 낮게 남는다(여백 있는 앞 그림)',near(o.spent[2],H*140/435)&&near(o.spent[4],o.p.x),o.spent);}
  const same=[['도화지 높이가 다르면',[88,347,[0,0,88,347]],[312,512,[115,131,179,216]]],['잘라 낸 값이 없으면',[88,347,null],[312,347,null]],['값이 깨졌으면',[88,347,[0,0,88,0]],[312,347,[115,131,NaN,NaN]]]].map(([n,a,b])=>[n,art(a,b).spent]);ok('쓴 뒤 그림: 견줄 수 없으면 예전 그대로 그린다',same.every(([,s])=>s[2]===H),same);}
 {const shake=red=>{const g=enter('dist03',{reduced:red}),p=g.dev()[0];g.hero(p.x+.8,p.y);g.run('player.attackCD=0;basicAttack(true)');const xs=new Set();for(let i=0;i<5;i++){g.go(1/30);g.n().draw.length=0;g.run("for(const p of room.props)if(p.r1674Node)drawProp(p)");xs.add(g.n().draw[0][4].toFixed(3)+','+g.n().draw[0][5].toFixed(3));}return xs.size;};ok('그리기: 맞으면 흔들리고, 움직임 줄이기에서는 흔들리지 않는다',shake(false)>1&&shake(true)===1,[shake(false),shake(true)]);}
 {const g=enter('dist03',{more:"window.__STORYWORLD_STORY_SET_R1740__={device:id=>id==='dist03'?{before:'assets/r1740/dev/a.webp',after:'assets/r1740/dev/b.webp',x:44,y:31,h:120}:null};"}),p=g.dev()[0],draw=()=>{g.n().draw.length=0;g.run("for(const p of room.props)if(p.r1674Node)drawProp(p)");return g.n().draw[0];};const a=draw();ok('맵 스레드(R1740)가 장치 그림과 자리를 주면 그것을 쓴다',near(p.x,44)&&near(p.y,31)&&a[1]==='assets/r1740/dev/a.webp'&&a[2]===120,[p.x,p.y,a]);g.hero(p.x+.8,p.y);g.hit(3);ok('맵 스레드의 푼 뒤 그림으로 바뀐다',draw()[1]==='assets/r1740/dev/b.webp');
  const h=enter('dist03',{more:"window.__STORYWORLD_STORY_SET_R1740__={device:()=>({before:'assets/r1740/dev/a.webp',x:0,y:0})};"}).dev()[0];ok('경계: 받은 자리가 벽 속이면 스스로 고른 자리를 쓴다',h&&h.x>1&&h.y>1,h&&[h.x,h.y]);}
 // ───────── ⑧ 건드리지 않는 것, 꺼짐, 오류에 강함 ─────────
 for(const [n,o,s] of [['꿈 층',{layer:'DREAM'}],['맘몬의 금고',{zone:'ep1b06'}],['곁일이 있는 지역',{zone:'last302'}],['사몽 방',{},'room.samongR103={}'],['무한생존',{},'room.survivalR600={}'],['탑',{},'room.towerR193={}'],['협동 방장',{coop:'host'}],['협동 손님',{coop:'guest'}],['EGO 재방문',{},"room.egoVisitId151='v'"]]){const g=W({zone:'dist03',...o});if(s)g.run(s);g.go(1);ok(`놓지 않는다: ${n}`,!g.dev().length&&!g.nav.goal()&&!g.N.inspect().stats.errors);}
 {const g=enter('dist03');g.N.set({on:false});g.go(.2);ok('끄기: 장치와 화살표가 사라지고 저장된다',!g.dev().length&&!g.nav.goal()&&JSON.parse(g.store.get('storyworld.r1674.node')).on===false);g.N.set({on:true});g.go(.4);ok('끄기: 다시 켜면 돌아온다',g.dev().length===1);const p=W({zone:'dist03',store:{'storyworld.r1674.node':'{"on":false}'}});p.go(1);ok('끄기: 끈 채 시작하면 놓지 않는다',!p.dev().length);}
 {const g=enter('dist03');g.T.set({on:false});g.go(.3);ok('적의 접근 방식(R1672)을 끄면 장치도 쉰다(풀 압박이 없으므로)',!g.dev().length&&!g.nav.goal());}
 {const g=enter('dist03');g.run('window.__old=room;room=window.__other');g.go(.3);ok('지역을 떠나면 화살표가 사라진다',!g.nav.goal());g.run('room=window.__old');g.go(.5);ok('돌아오면 장치는 하나 그대로다(둘로 늘지 않는다)',g.dev().length===1&&!!g.nav.goal());}
 {const g=W({zone:'dist03'});let threw=null;try{g.run('time=NaN');g.go(.2);g.run('time=0');g.go(.5);g.run('room.props=null');g.go(.3);g.run('room.props=[]');g.go(.5);g.run('player.x=NaN');g.go(.2);g.run('player.x=80;fx=undefined;sound=undefined;toast=undefined');const p=g.dev()[0];if(p){g.hero(p.x+.8,p.y);g.hit(3);}g.run('tick(0);tick(NaN);room=null');g.N.inspect();g.run('basicAttack(true);drawProp({id:"x",r1674Node:true});room=window.__other');g.go(.2);}catch(e){threw=String(e.stack).slice(0,200);}ok('이상한 값에도 게임이 멈추지 않는다',!threw,threw);}
 {const g=W({zone:'dist03',scripts:[PRESS,FILE]});g.go(1);const p=g.dev()[0];ok('화살표 창구가 없어도 손으로는 쓸 수 있다',p&&(g.hero(p.x+.8,p.y),g.hit(3),g.N.inspect().state==='spent')&&!g.N.inspect().stats.errors,g.N.inspect().lastError);const h=W({zone:'dist03',scripts:[NAV,FILE]});h.go(1);ok('적의 접근 방식 파일이 없으면 아무것도 놓지 않는다',!h.dev().length);}
 /* R1679: 키 큰 장치(금기둥 122px)는 뒤쪽 멀리(화면 위 113px)에 선 낮은 의자까지 덮는다. 뒤를 살피는 거리는 장치 키 + 이름표(20px)여야 한다 */
 {const {trail,pick,veil}=W({zone:'dist03',scripts:[PRESS,FILE]}).N.pure,chair=[{x:-3.67,y:-3.4,h:73}],at=dy=>veil(0,0,[{x:dy/32,y:dy/32,h:73}],44,142);
  ok('뒤: 장치 키만큼 뒤에 선 물건까지 본다',veil(0,0,chair,44,142)>0,veil(0,0,chair,44,142));
  ok('뒤: 살피는 거리의 끝(142px)까지만 본다',at(-141)>0&&at(-142)===0&&at(-150)===0,[at(-141),at(-142),at(-150)]);
  ok('뒤: 거리를 주지 않으면 예전 104px 그대로, 앞쪽 규칙도 그대로',veil(0,0,chair)===0&&veil(0,0,[{x:1,y:1,h:73}],44,142)===veil(0,0,[{x:1,y:1,h:73}])&&veil(0,0,[{x:1,y:1,h:73}])===2);
  /* 매달린 등(up = 바닥에서 띄운 px)은 그만큼 위에 그려진다: 발밑이 가까워도 장치보다 위에 떠 있으면 겹치지 않고, 앞쪽에서 장치 앞에 드리우면 가린다 */
  {const hang=(d,up,side=58)=>veil(0,0,[{x:(d+side/2)/32,y:(d-side/2)/32,h:60,up}],44,142),L=[hang(-99,100),hang(-99,0),hang(-30,100),hang(90,100),hang(-42,100),hang(-41,100),hang(170,100)];ok('뒤: 매달린 등은 떠 있는 자리로 본다',L[0]===0&&L[1]>0&&L[2]>0&&L[3]>1&&L[4]===0&&L[5]>0&&L[6]===0,L);
   const col=[hang(-99,100,0),hang(-99,100,29),hang(-99,100,31),hang(40,100,0),hang(-141,100,0),hang(-143,100,0)];ok('뒤: 등이 매달린 바로 그 줄(좌우 30px 안)은 이름표와 포개지므로 비켜 선다',col[0]>0&&col[1]>0&&col[2]===0&&col[3]>0&&col[4]>0&&col[5]===0,col);}
  const way=trail([{x:0,y:0},{x:60,y:0}]),o={free:()=>true,open:()=>true},goal={x:60,y:0},base=pick(way,goal,o),tall=[{x:base.x-3.67,y:base.y-3.4,h:73}],v=pick(way,goal,{...o,tall,reach:142});
  ok('뒤: 뒤에 선 물건을 덮는 자리는 비켜 선다',veil(base.x,base.y,tall,44,142)>0&&veil(v.x,v.y,tall,44,142)===0&&Math.hypot(v.x-base.x,v.y-base.y)<6,[base,v]);}
 {const {trail,pick,plate}=W({zone:'dist03',scripts:[PRESS,FILE]}).N.pure,way=trail([{x:0,y:0},{x:60,y:0}]),o={free:()=>true,open:()=>true},goal={x:60,y:0},base=pick(way,goal,o),go=f=>pick(way,goal,{...o,sunk:f});
  ok('벽: 그림이 벽에 묻히는 쪽은 비켜 반대쪽에 선다',base.y>0&&go((x,y)=>y>0?.3:0).y<0&&go((x,y)=>y>0?0:.3).y>0,[base,go((x,y)=>y>0?.3:0)]);
  {const v=go(()=>.03);ok('벽: 3%까지는 예전 자리 그대로',v.x===base.x&&v.y===base.y,[base,v]);}
  ok('벽: 3%를 조금 넘으면 옮긴다',go((x,y)=>x===base.x&&y===base.y?.031:0).x!==base.x||go((x,y)=>x===base.x&&y===base.y?.031:0).y!==base.y);
  {const far=go(x=>x<45?.3:0);ok('벽: 앞쪽이 모두 벽이면 더 가서라도 빈 자리를 찾는다',far.x>=45&&far.sunk===0,far);}
  {const v=go((x,y)=>y>0?.4:.1);ok('벽: 어디나 벽이면 가장 덜 묻히는 쪽에라도 선다',!!v&&v.y<0&&v.sunk===.1,v);}
  const S=plate(3);ok('벽: 그림 판은 키가 클수록 뒤(-x-y)로 눕고 높이는 키의 0.87배를 넘지 않는다',S.length===140&&S.every(([a,b,z])=>z>0&&z<=3*.87&&Math.abs(a+b+z/Math.sqrt(3)*Math.SQRT2)<1e-9),S.slice(0,2));}
 /* R1680: 앞벽(화면 아래쪽)에 가려 이름표만 뜨던 장치. 가린 비율(veiled)을 물어 보이는 자리를 고른다 */
 {const {trail,pick}=W({zone:'dist03',scripts:[PRESS,FILE]}).N.pure,way=trail([{x:0,y:0},{x:60,y:0}]),o={free:()=>true,open:()=>true},goal={x:60,y:0},base=pick(way,goal,o),go=(f,q={})=>pick(way,goal,{...o,...q,veiled:f});
  ok('앞벽: 가리는 쪽을 비켜 보이는 쪽에 선다',base.y>0&&go((x,y)=>y>0?.7:0).y<0&&go((x,y)=>y>0?0:.7).y>0,[base,go((x,y)=>y>0?.7:0)]);
  {const v=go(()=>.1),n=go((x,y)=>x===base.x&&y===base.y?.1:0);ok('앞벽: 열에 하나까지 가리는 것은 예전 자리 그대로',v.x===base.x&&v.y===base.y&&n.x===base.x&&n.y===base.y,[base,v,n]);}
  {const v=go(x=>x<30?.6:0);ok('앞벽: 곁이 모두 가리면 길을 따라 더 가서 보이는 자리를 찾는다',v.x>=30&&v.x<34,v);}
  {const v=go((x,y)=>y>0?.9:.5);ok('앞벽: 어디나 가리면 덜 가리는 쪽에라도 선다',!!v&&v.y<0,v);}
  {const v=go((x,y)=>y>0?.7:0,{sunk:(x,y)=>y>0?0:.3});ok('앞벽: 보이는 쪽이 벽에 묻히는 자리면 묻히지 않는 쪽을 지킨다',v.sunk===0,v);}
  {const foes=[{x:base.x+20,y:0}],a=pick(way,goal,{...o,foes}),v=go(x=>x<base.x+15?.9:0,{foes});ok('앞벽: 보이려고 잠든 적 코앞(5칸)까지 다가가지 않는다',Math.hypot(v.x-foes[0].x,v.y)>=5,[a,v]);}
  {let n=0;go(()=>{n++;return .6;});ok('앞벽: 자리마다 묻지 않고 이길 만한 자리만 묻는다',n>0&&n<=160,n);}
  {const v=go(()=>NaN);ok('앞벽: 잴 수 없으면 예전 자리 그대로',v&&v.x===base.x&&v.y===base.y,v);}
  {let n=0;const v=go(()=>{n++;return 1;});ok('앞벽: 모두 다 가려도 자리는 나온다(장치가 사라지지 않는다)',!!v&&v.x===base.x&&v.y===base.y&&n<=160,[v,n]);}}
 /* R1680: 새 맵 조형물(R1740)은 그림 테두리를 알므로 실제로 겹치는 넓이로 센다. 화면 dx=(x-y)*32, dy=(x+y)*16 */
 {const {veil}=W({zone:'dist03',scripts:[PRESS,FILE]}).N.pure,at=(dx,dy,o)=>({x:dx/64+dy/32,y:dy/32-dx/64,h:80,up:0,box:[30,30],...o}),v=(dx,dy,o,half=44,reach=120)=>veil(0,0,[at(dx,dy,o)],half,reach);
  ok('겹침: 테두리가 닿지 않으면 0(폭이 좁은 물건은 가까워도 된다)',v(60,20)===0&&v(-60,20)===0&&v(0,-125,{box:[30,30]})===0,[v(60,20),v(-60,20),v(0,-125)]);
  ok('겹침: 앞에서 장치를 넷에 하나 넘게 가리면 3, 조금이면 그만큼만',v(0,20)===3&&v(48,20)>0&&v(48,20)<1,[v(0,20),v(48,20)]);
  ok('겹침: 뒤에 선 물건을 넷에 하나 넘게 덮으면 3, 끝만 스치면 1 아래',v(0,-30)===3&&v(0,-110)>0&&v(0,-110)<1,[v(0,-30),v(0,-110)]);
  ok('겹침: 매달린 것은 떠 있는 만큼 위로 본다',v(0,20,{up:200})===0&&v(0,20,{up:0})===3,[v(0,20,{up:200})]);
  const low=(dy,h)=>veil(0,0,[{x:dy/32,y:dy/32,h}],44,104);ok('겹침: 낮은 물건(60px 아래)은 뒤에 설 때만 센다',low(20,40)===0&&low(-40,40)===1&&low(20,80)===2,[low(20,40),low(-40,40),low(20,80)]);}
 {const g=enter('dist00',{squads:[[50,30],[30,30],[30,20],[40,44],[60,12]]});const p0=g.calls().path;g.hero(75,30);g.go(20);ok('성능: 놓은 뒤에는 길 찾기를 하지 않는다',g.calls().path-p0===0,g.calls().path-p0);ok('조형물에 순환 참조를 달지 않는다',JSON.stringify(g.run('room.props')).length>20);}
 /* R1679 심사 권고: 가는 금기둥의 그림자가 여러 개로 갈라져 밑동에서 떨어지고, 잘린 기둥에는 그림자가 없었다 → 장치는 밑동에 붙은 한 장짜리 그림자를 쓴다(prop-shadow-r329) */
 {ok('그림자: 장치는 한 장짜리 바닥 그림자를 청한다',enter('dist03').dev()[0]?.oneShadow===true);
  const S329=read(C('prop-shadow-r329.js')),scene=(o={})=>{const log=[],mats=[],cuts=[],cv=function(w,h){const g={fills:0,setTransform(...m){g.m=m;mats.push([m,w,h]);},drawImage(im){cuts.push([g.globalCompositeOperation||'source-over',g.m,!!im.naturalWidth]);},fillRect(){g.fills++;},createLinearGradient:()=>({addColorStop(){}}),save(){},restore(){},beginPath(){},rect(){},clip(){},clearRect(){},getImageData:(x,y,a,b)=>({data:new Uint8ClampedArray(a*b*4)})};return{width:w,height:h,getContext:()=>o.noCanvas?null:g};};
   let m=[1,1,0,0];const st=[],ctx={globalAlpha:1,filter:'brightness(1.2)',save(){st.push([m.slice(),ctx.globalAlpha,ctx.filter]);},restore(){[m,ctx.globalAlpha,ctx.filter]=st.pop();},translate(x,y){m=[m[0],m[1],m[2]+m[0]*x,m[3]+m[1]*y];},scale(a,b){m=[m[0]*a,m[1]*b,m[2],m[3]];},drawImage(c,x,y,w,h){log.push({k:'one',x:m[2]+m[0]*x,y:m[3]+m[1]*y,w:w*m[0],h:h*m[1],a:ctx.globalAlpha,f:ctx.filter,sc:o.cur,cw:c.width,ch:c.height});},scope(q,f){const p=o.cur;o.cur=q;try{return f();}finally{o.cur=p;}}};
   const win={};if(o.sight)win.__STORYWORLD_SIGHT24__={enabled:true,pointVisible:()=>false};
   const w=new Function('window','localStorage','ctx','project','OffscreenCanvas','document','readyImage','log','src',`let shadow=()=>{},drawProp=function(p){sprite(p.path,p.x*10+(p.push||0),p.y*10+(p.drop||0),p.height,{alpha:p.alpha??1});},sprite=(path,x,y,h,q)=>log.push({k:q&&q.filter==='brightness(0)'?'step':'body',x,y,h}),drawAssetFrame3=()=>{};${S329}\n;return{draw:p=>drawProp(p),api:window.__STORYWORLD_PROP_SHADOW_R329__};`)(win,{getItem:()=>null,setItem(){}},ctx,(x,y)=>({x:x*10,y:y*10}),cv,{createElement:()=>cv(1,1)},f=>o.missing?null:{image:{naturalWidth:312,naturalHeight:347},crop:o.crop||{x:138,y:16,w:78,h:331}},log,S329);
   return{...w,log,mats,cuts,ctx,go:p=>{log.length=0;w.draw({id:'n',path:'assets/x/pillar.webp',x:30,y:40,height:122,oneShadow:true,...p});return log.slice();}};};
  const s=scene(),up=s.go(),one=up.find(q=>q.k==='one'),K=122/331*78;
  ok('그림자: 가는 기둥도 그림자는 하나다(계단 세 장이 아니다). 몸보다 먼저, 검게, 바닥 범위로 그린다',up.map(q=>q.k).join()==='one,body'&&one.f==='none'&&one.a>0&&one.a<=1&&one.sc?.groundAligned===true&&one.sc?.r329Shadow===true,up);
  ok('그림자: 밑동에서 이어진다(왼쪽 끝은 밑동 왼쪽에서 8px 안, 아래 끝은 발밑에서 8px 안) — 앞으로는 눕지 않는다',one&&one.x<=300-K/2&&one.x>=300-K/2-8&&one.y+one.h>=400&&one.y+one.h<=408,one);
  ok('그림자: 오른쪽 뒤로 눕는다(옆 키의 0.4배·위 키의 0.5배, 다른 조형물과 같은 방향)',one&&Math.abs(one.x+one.w-(300+K/2+122*.4))<=8&&Math.abs(one.y-(400-122*.5))<=8&&s.mats.some(([m])=>Math.abs(m[2]/m[3]+.8)<.02&&m[0]>0&&m[3]>0),[one,s.mats]);
  ok('그림자: 구운 그림의 가로세로 비가 화면에서도 같다(찌그러지지 않는다)',one&&Math.abs(one.w/one.h-one.cw/one.ch)<.03,one);
  const cut=s.go({push:41,path:'assets/x/cut.webp',height:75});ok('그림자: 옆으로 비켜 그리는 잘린 기둥에도 그림자가 붙고 몸을 따라간다',cut.map(q=>q.k).join()==='one,body'&&cut[0].x>300+41-75-30&&cut[0].x<341&&cut[0].x+cut[0].w>341,cut);
  const low=s.go({push:41,drop:4,path:'assets/x/cut.webp',height:75});ok('그림자: 엔진이 몸을 몇 px 내려 그려도 그림자는 그 발밑에 붙는다',low.map(q=>q.k).join()==='one,body'&&Math.abs(low[0].y-cut[0].y-4)<1e-6&&Math.abs(low[0].x-cut[0].x)<1e-6,low);
  {const c=scene();c.go();const last=c.cuts.at(-1);ok('그림자: 몸이 가리는 곳은 파내어, 밑동 가장자리에서 몸과 그림자가 톱니로 섞이지 않는다',last?.[0]==='destination-out'&&last[2]&&last[1][0]===1&&last[1][2]===0&&last[1][3]===1,c.cuts);}
  const n=s.mats.length;s.go();s.go({x:31});ok('그림자: 한 번 구운 그림은 다시 굽지 않는다',n>0&&s.mats.length===n);
  ok('그림자: 흐려진 장치는 그림자도 옅다',s.go({alpha:.4})[0]?.a<one?.a*.6);
  ok('그림자: 표시하지 않은 조형물은 예전 세 장 그대로다',s.go({oneShadow:undefined}).map(q=>q.k).join()==='step,step,step,body'&&s.go({oneShadow:undefined,push:41}).map(q=>q.k).join()==='body');
  ok('그림자: 굽지 못하면 예전 세 장으로 그린다',scene({noCanvas:true}).go().map(q=>q.k).join()==='step,step,step,body');
  ok('그림자: 시야 밖이거나 그림자를 끄면 그리지 않는다',scene({sight:true}).go().map(q=>q.k).join()==='body'&&(s.api.set(false),s.go().map(q=>q.k).join()==='body')&&(s.api.set(true),s.go().length===2)&&!s.api.inspect().stats.errors,s.api.inspect().lastError);}
 ok('설정 창에 끄는 칸을 단다',/addToggle/.test(src)&&/길 위의 장치/.test(src));ok('새 키를 만들지 않는다',!/addEventListener\(\s*['"]key/.test(src));}
{let fail=0;for(const c of checks){if(!c.p)fail++;console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p||c.d===undefined?'':' '+JSON.stringify(c.d).slice(0,420)));}
 console.log(`R1674 ${checks.length-fail}/${checks.length} 통과`);process.exit(fail?1:0);}
