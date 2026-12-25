// R1671 부별 전투 결(빛·박자·음량·카메라 숨·타격 결·울림)과 구간 리듬 — CPU 검사(화면 검증 아님)
//  사용자 2026-12-23 "각 부의 서사적 테마, 감정선, 갈등 고조가 … 실제 전투 감각으로 이어지게", "구간별(도입 → 전개/집결 → 문·쉼터 → 보스 결전장) 뚜렷한 대비와 리듬".
//  읽는 자리(dark-r123·bgm-map-r308·hit-impact-r1553·hit-juice-r1560·sfx-punch-r1026)는 값이 없으면 예전과 글자까지 같아야 한다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>path.join(R,'client-source',f),read=f=>fs.readFileSync(f,'utf8');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d}),near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const FILE='story-tone-r1671.js',HOOKED=['dark-r123.js','bgm-map-r308.js','hit-impact-r1553.js','hit-juice-r1560.js','sfx-punch-r1026.js'];
const src=fs.existsSync(C(FILE))?read(C(FILE)):'';
ok('파일이 있다',!!src);
{const man=new Map(JSON.parse(read(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),idx=read(path.join(R,'runtime-text','index.html')),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 for(const f of [FILE,...HOOKED]){const run=path.join(R,'runtime-text',f);ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,fs.existsSync(run)&&fs.existsSync(C(f))&&read(run)===read(C(f))&&man.get(f)===sha(run));}
 ok('index.html 이 한 번 싣고 자료 뒤에 온다',idx.split(`src="${'./'+FILE}"`).length===2&&idx.indexOf('region-score-r1670-data.js')<idx.indexOf(FILE));
 ok('공개판 대조 목록에 있다',read(path.join(R,'..','scripts','verify-r96-public.py')).includes(FILE));
 ok('pages.yml 이 이 검사를 돌린다',read(path.join(R,'..','.github','workflows','pages.yml')).includes('r96/qa/r1671/r1671-cpu-check.cjs'));}

// 가짜 엔진: 지역·R78 단계·카메라·틱
function world(o={}){const store=new Map(Object.entries(o.store||{}));let clock=0;
 const w={console,Math,JSON,Date,performance:{now:()=>clock},window:{},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},addEventListener(){},document:{readyState:'complete',getElementById:()=>null}};vm.createContext(w);
 vm.runInContext(`let started=true,modal=false,loading=false,time=0,zoom=1,layer='${o.layer||'STORY'}',W=1280,H=720,TILE=34;const cam={x:0,y:0};let settings={reducedMotion:${!!o.reduced},lowFx:false};
  let player={x:0,y:60,hp:100,maxHp:100},room=null,phase=${o.phase===null?'null':`'${o.phase||'route'}'`};
  function mkRoom(id){return {id,layer:'STORY',enemies:[],engaged:false,cleared:false,exploration:{bossDoorId:'door-0',worldWardR81:{gatherAnchor:{x:0,y:20},gatherBounds:[-6,14,6,26]},worldR74:{doors:[{id:'door-0',x:0,y:8},{id:'door-2',x:0,y:-20}]}}};}
  room=mkRoom('${o.zone||'dist00'}');
  const project=(x,y)=>({x:(x-y-cam.x+cam.y)*TILE*zoom+W/2,y:(x+y-cam.x-cam.y)*TILE*.5*zoom+H*.52});
  let baseZoom=.8133;let cameraTick=function(dt){if(!player||modal||loading)return;/* 실제 엔진과 같은 문지기 */zoom=baseZoom;cam.x=player.x;cam.y=player.y;window.__seen=zoom;};
  let tick=function(dt){if(modal||loading)return;time+=dt;cameraTick(dt);};
  window.__STORYWORLD_WORLD_COMBAT_R78__={controlled:r=>phase!==null,state:r=>phase===null?null:{phase}};
  window.__STORYWORLD_COOP_SIM_R62__={mode:()=>'${o.coop||'off'}'};window.__space=[];window.__STORYWORLD_SFX_PUNCH_R1026__={space:s=>window.__space.push(s)};`,w);
 vm.runInContext(read(C('region-score-r1670-data.js')),w);vm.runInContext(src,w);
 const T=w.window.__STORYWORLD_STORY_TONE_R1671__,run=s=>vm.runInContext(s,w),go=(sec,dt=1/60)=>{const n=Math.round(sec/dt);for(let i=0;i<n;i++){run(`tick(${dt})`);clock+=dt*1000;}};
 return{w,T,run,go,store};}
if(src){
 const P=world().T.pure;
 // ---- 구간 ----
 const seg=(v,prev)=>P.segmentOf({phase:'route',walked:30,toGather:40,toDoor:40,since:9,engaged:false,boss:false,cleared:false,rest:false,...v},prev);
 ok('구간: 막 들어와 열 걸음 안은 도입',seg({walked:0})==='intro'&&seg({walked:9.9})==='intro'&&seg({walked:10})==='road');
 ok('구간: 집결실 앞에서 숨을 죽인다(들어갈 때 10칸, 물러날 때 12칸)',seg({toGather:10})==='hush'&&seg({toGather:10.5})==='road'&&seg({toGather:11.5},'hush')==='hush'&&seg({toGather:12.1},'hush')==='road');
 ok('경계: 입구가 집결실 바로 앞이어도 도입이 먼저',seg({walked:3,toGather:2})==='intro');
 ok('구간: 집결 → 문 앞의 틈 → 문 → 보스 → 출구',seg({phase:'rally'})==='rally'&&seg({phase:'door',since:1,toDoor:3})==='door'&&seg({phase:'door',since:4,toDoor:9})==='gate'&&seg({phase:'door',since:4,toDoor:9.5})==='door'&&seg({phase:'door',since:4,toDoor:10.5},'gate')==='gate'&&seg({phase:'doorStory',since:4,toDoor:2})==='gate'&&seg({phase:'boss'})==='gate'&&seg({phase:'boss',engaged:true})==='boss'&&['exit','exitStory','done'].every(p=>seg({phase:p})==='exit'));
 ok('구간: R78 이 맡지 않는 지역은 싸움 여부로',seg({phase:null})==='road'&&seg({phase:null,engaged:true})==='rally'&&seg({phase:null,engaged:true,boss:true})==='boss'&&seg({phase:null,cleared:true})==='exit'&&seg({phase:null,walked:2})==='intro');
 ok('구간: 쉼터는 늘 쉼터',seg({rest:true,phase:null,engaged:true})==='rest');
 // ---- 박자 ----
 const kinds=['fire','tube','candle','step','wave','clock','twosky','signal','heart'];
 for(const k of kinds){let lo=9,hi=-9,cross=0,prev=null,bad=0;const per={tube:3.6,candle:2.6,step:1.6,wave:4.2,clock:1,twosky:6,signal:8,heart:1.25,fire:.7}[k];for(let i=0;i<60*24;i++){const v=P.pulse(k,i/60,per);if(!Number.isFinite(v))bad++;lo=Math.min(lo,v);hi=Math.max(hi,v);const s=v<.92;if(prev!==null&&s&&!prev)cross++;prev=s;}ok(`빛의 박자 ${k}: 유한하고 .78~1.2 안, 어두워지는 횟수 초당 3번 이하`,bad===0&&lo>=.78&&hi<=1.2&&hi-lo>.02&&cross/24<=3,{lo,hi,perSec:cross/24});}
 ok('경계: 모르는 박자·이상한 주기는 1',P.pulse('none',3,1)===1&&P.pulse('candle',NaN,2)===1&&P.pulse('candle',3,0)===1);
 // ---- 빛 ----
 const LV={rust:.12,shade:.14,vig:.36,torch:.14};
 const lit=(zone,phase,setup='',sec=9)=>{const g=world({zone,phase});if(setup)g.run(setup);g.go(sec);return{g,L:g.T.light(),css:g.T.light()?.css(LV,LV.shade,false)};};
 const PART={dist00:'60,8,6',ep1a08:'10,40,34',last304:null,u201:null,kair01:null,murder01:null,cult01:null,ep1b03:null},seen=new Set();
 for(const z of Object.keys(PART)){const {css,g}=lit(z,'route',"player.y=60;player.x=20;room.exploration.worldWardR81.gatherBounds=[-90,-90,-80,-80]");const e=g.w.window.__STORYWORLD_REGION_SCORE_R1670__.partOf(z).tone;ok(`빛: ${z} 의 가장자리·공기 색이 그 부 색이다`,!!css&&css.vig.includes(e.edge.join(','))&&css.rust.includes(e.air.join(',')),css);seen.add(css?.vig+css?.rust);}
 ok('빛: 여덟 부의 그림이 모두 다르다',seen.size===8);
 {const {css}=lit('hando01',null);ok('빛: 두 사람의 성은 왼쪽과 오른쪽 하늘색이 다르다',css.vig.includes('linear-gradient')&&css.vig.includes('14,26,58')&&css.vig.includes('66,30,10'),css.vig);}
 const st=(zone,phase,setup,sec)=>lit(zone,phase,setup,sec).g.T.inspect().now;
 const road=st('dist03','route',"player.y=60;room.exploration.worldWardR81.gatherBounds=[-90,-90,-80,-80];tick(.01);/* 들어온 자리를 먼저 잡고 걷는다 */for(let i=0;i<20;i++)player.x+=1;"),hush=st('dist03','route','player.y=60;tick(.01);player.y=33;'),rally=st('dist03','rally'),door=st('dist03','door','',2.6),gate=st('dist03','door','player.y=14;',9),boss=st('dist03','boss','room.engaged=true;room.enemies=[{boss:true,hp:5}]'),exit=st('dist03','exit');
 ok('빛: 집결 직전에 좁아지고, 집결에서 짙어지고, 정리하면 열린다',hush.open<road.open-.1&&rally.vig>road.vig+.1&&door.vig<road.vig-.2&&door.open>road.open+.1&&exit.vig<road.vig-.2,{road,hush,rally,door,exit});
 ok('빛: 보스 문 앞에서는 빛의 가운데가 문 쪽으로 기운다',Math.abs(gate.lx)+Math.abs(gate.ly)>=4&&road.lx===0&&road.ly===0,gate);
 ok('빛: 보스전은 부의 기본값 그대로(보스 스레드 몫)',near(boss.vig,road.vig,.03)&&near(boss.open,1,.03)&&boss.zoom===1&&near(boss.music,1,.01),boss);
 {const a=st('dist00','rally'),b=st('dist06','rally');ok('갈등 고조: 같은 부의 뒤 지역이 더 조여든다',b.vig>a.vig+.05,{a:a.vig,b:b.vig});}
 {const g=world({zone:'dist03',phase:'rally'});g.go(6);const k=g.T.light().key;g.go(1);ok('가만히 있으면 다시 칠하지 않는다(열쇠가 그대로)',g.T.light().key===k,k);const keys=new Set();g.run("phase='door'");for(let i=0;i<240;i++){g.go(1/60);keys.add(g.T.light().key);}ok('구간이 바뀔 때 다시 칠하는 횟수가 40번을 넘지 않는다',keys.size>3&&keys.size<=40,keys.size);}
 // ---- 꺼짐·예외 ----
 for(const [n,opt,setup] of [['꿈 층',{layer:'DREAM'},''],['표에 없는 지역',{zone:'r1683Unknown'},''],['사몽 방',{},"room.samongR103={}"],['무한생존',{},"room.survivalR600={}"],['끄기',{store:{'storyworld.r1671.tone':'{"on":false}'}},'']]){const g=world({...opt,phase:'rally'});if(setup)g.run(setup);g.go(4);const H=g.T.hit();ok(`${n}: 아무것도 바꾸지 않는다`,g.T.light()===null&&g.T.bgmGain()===1&&[H.stop,H.push,H.shake,H.fade].every(v=>v===1)&&g.run('zoom')===.8133,{L:!!g.T.light(),m:g.T.bgmGain(),z:g.run('zoom')});}
 {const g=world({phase:'rally'});g.go(4);g.T.set({light:false});ok('부분 끄기: 빛만 끈다',g.T.light()===null&&g.T.bgmGain()>1);g.T.set({light:true,music:false});g.go(.1);ok('부분 끄기: 음량만 끈다',!!g.T.light()&&g.T.bgmGain()===1);}
 // ---- 음량 ----
 {const g=world({zone:'cult01',phase:'route'});g.run('room.exploration.worldWardR81.gatherBounds=[-90,-90,-80,-80]');g.go(.05);const a=g.T.bgmGain();let jump=0,prev=a;g.run("phase='rally'");for(let i=0;i<60*6;i++){g.go(1/60);const v=g.T.bgmGain();jump=Math.max(jump,Math.abs(v-prev));prev=v;}ok('음량: 집결에서 그 부의 배율까지 오르고, 한 틱에 .03 넘게 튀지 않는다',near(prev,1.12,.01)&&jump<=.03,{a,prev,jump});g.run("phase='door'");g.go(2.5);const calm=g.T.bgmGain();ok('음량: 정리 뒤 가라앉는다',calm<.7,calm);g.run('player.y=14');g.go(8);ok('음량: 보스 문 앞은 45%',near(g.T.bgmGain(),.45,.01),g.T.bgmGain());g.run("room=mkRoom('r1683Unknown');");g.go(8);ok('표에 없는 지역으로 가면 원래 음량으로',near(g.T.bgmGain(),1,.005));}
 // ---- 카메라 ----
 {const g=world({zone:'dist03',phase:'rally'});g.go(8);ok('카메라: 집결에서 부의 배율만큼 물러난다(.96)',near(g.run('zoom'),.8133*.96,1e-4),g.run('zoom'));ok('카메라: 안쪽 카메라는 늘 원래 배율을 본다',g.run('window.__seen')===.8133);const a=g.run('zoom');g.go(1);ok('카메라: 멈춘 뒤에는 값이 정확히 같다(확대값을 열쇠로 쓰는 그림을 다시 만들지 않게)',g.run('zoom')===a);
  g.run("phase='boss';room.engaged=true;room.enemies=[{boss:true,hp:5}]");g.go(8);ok('카메라: 보스전은 원래 배율로 정확히 돌아온다',g.run('zoom')===.8133,g.run('zoom'));g.run("phase='door';room.engaged=false;player.y=14");g.go(12);ok('카메라: 보스 문 앞에서 다가간다(1.03)',near(g.run('zoom'),.8133*1.03,1e-4),g.run('zoom'));
  g.T.set({camera:false});g.go(.1);ok('카메라: 끄면 바로 원래 배율',g.run('zoom')===.8133);}
 {const g=world({zone:'dist03',phase:'rally',reduced:true});g.go(8);ok('움직임 줄이기: 카메라 숨·박자가 없다',g.run('zoom')===.8133&&[0,1.1,2.3,3.7].every(t=>g.T.light().torch(t).f===1&&g.T.light().beat(t)===1));ok('움직임 줄이기: 색은 그대로 부마다 다르다',!!g.T.light().css(LV,.14,false).vig);}
 {const g=world({zone:'dist03',phase:'rally',coop:'host'});g.go(8);ok('협동: 카메라는 그대로 둔다',g.run('zoom')===.8133);}
 {const g=world({zone:'dist03',phase:'rally'});let prev=null,jump=0;for(let i=0;i<60*4;i++){g.go(1/60);const z=g.run('zoom');if(prev!==null)jump=Math.max(jump,Math.abs(z-prev)/prev);prev=z;}ok('카메라: 한 틱에 .15% 넘게 움직이지 않는다',jump>0&&jump<=.0015,jump);}
 // ---- 타격 결·움츠림·울림 ----
 {const g=world({zone:'ep1a08'});g.go(.1);const H=g.T.hit();ok('타격 결: 굳은 몸의 부는 멈칫이 길고 밀림이 짧다',H.stop===1.15&&H.push===.86);}
 {const g=world({zone:'dist03',phase:'rally'});g.go(3);const a=g.T.light().torch(2).f;g.run('player.hp=60');g.go(1/60);const b=g.T.light().torch(2).f;g.go(1);const c=g.T.light().torch(2).f;ok('맞으면 불빛이 움츠러들었다 돌아온다',b<a-.05&&near(c,a,1e-6),{a,b,c});}
 {const g=world({zone:'dist03'});g.go(1);const n=g.w.window.__space.length,s=g.w.window.__space.at(-1);ok('울림: 부가 정해지면 한 번만 보낸다',n===1&&Array.isArray(s.taps)&&s.taps.length===3&&s.taps.every(([d,v])=>d>0&&d<=.5&&v>=0&&v<=.4)&&s.lp>=500&&s.lp<=4000,s);g.run("room=mkRoom('murder01')");g.go(1);ok('울림: 부가 바뀌면 바꾸고, 표에 없는 곳은 원래 울림(null)',g.w.window.__space.length===2&&(g.run("room=mkRoom('r1683Unknown')"),g.go(1),g.w.window.__space.at(-1)===null));}
 ok('체력·피해·쿨다운을 쓰지 않는다',!/\.(hp|maxHp|damage|cd|attackCD)\s*[-+*/]?=[^=]/.test(src));
 // ---- 설정 칸 ---- 분위기 묶음 안에 한 번만 붙고, 누르면 바로 바뀌고 저장된다. 다른 파일(접근 방식·장치)도 같은 상자를 쓴다
 {const g=world();g.run(`var made={},host={kids:[],appendChild(d){this.kids.push(d);made[d.id]=d;}};var showSettings=()=>'옛 설정';
   document.createElement=t=>({tag:t,id:'',kids:[],appendChild(c){this.kids.push(c);},set innerHTML(v){this.html=v;},querySelector(q){return this.box||(this.box={checked:/ checked/.test(this.html),onchange:null});}});
   document.getElementById=id=>id==='moodSettingsR123'?{querySelector:q=>q==='.settings'?host:null}:made[id]||null;`);
  g.run("window.__STORYWORLD_STORY_TONE_R1671__.addToggle('press','지역마다 다른 적의 접근',()=>window.__p!==false,v=>{window.__p=v;});window.__STORYWORLD_STORY_TONE_R1671__.installSettings();");
  const r=g.run('showSettings()');g.run('showSettings()');const box=g.run("made['storyFeelR1671']"),rows=box?.kids||[];
  ok('설정: 원래 설정을 그대로 돌려주고, 분위기 묶음에 한 상자만 붙는다',r==='옛 설정'&&g.run('host.kids.length')===1&&rows.length===2,{r,n:rows.length});
  ok('설정: 이름이 쉬운 말이고 지금 값이 보인다',rows.length===2&&/부/.test(rows[0].html)&&/ checked/.test(rows[0].html)&&/지역마다 다른 적의 접근/.test(rows[1].html),rows.map(x=>x.html));
  if(rows.length===2){const b0=rows[0].querySelector('input'),b1=rows[1].querySelector('input');b0.checked=false;b0.onchange();b1.checked=false;b1.onchange();}
  ok('설정: 누르면 꺼지고 저장되며, 다른 파일의 칸은 그 파일의 값을 바꾼다',g.T.inspect().prefs.on===false&&JSON.parse(g.store.get('storyworld.r1671.tone')).on===false&&g.run('window.__p')===false);}
 ok('오류 0',(()=>{const g=world({phase:'rally'});g.go(3);g.run('room=null');g.go(.2);g.run("room={id:'dist01'}");g.go(.5);g.run('player=null');g.go(.2);return g.T.inspect().errors===0||g.T.inspect().lastError;})()===true);}

// ---------- R1678 지붕 아래에는 비도 모래바람도 없다 ----------
// 실내·실외는 정본에서 뽑은 R450 PLACE 표를 그대로 쓴다. 가짜 표를 만들지 않으려고 실제 파일을 싣는다.
if(src){const PLACE=(()=>{const w={console,Math,JSON,window:{},localStorage:{getItem:()=>null},setInterval:()=>0,setTimeout:()=>0,clearInterval(){},addEventListener(){},document:{readyState:'complete',getElementById:()=>null}};vm.createContext(w);vm.runInContext(read(C('weather-r450.js')),w);return w.window.__STORYWORLD_WEATHER_R450__;})();
 const visit=(z,weather=PLACE)=>{const g=world({zone:z});if(weather)g.w.window.__STORYWORLD_WEATHER_R450__=weather;g.go(.1);return g;};
 // 한 알을 바람·흔들림 없이 1초 움직여 본다: 세로로 몇, 가로로 몇, 줄기인가
 const flow=(g)=>{const m=g.T.light()?.mote;if(!m)return null;const e={x:500,y:300,v:35,w:0,s:1};m.move(e,.1,4000,4000);return{dx:Math.abs(e.x-500)*10,dy:(e.y-300)*10,len:m.len||0,c:m.c};};
 const rain=f=>!!f&&f.len>0&&f.dy>90,wind=f=>!!f&&f.dx>60;
 const zones=Object.keys(world().w.window.__STORYWORLD_REGION_SCORE_R1670__.zones),roof=zones.filter(z=>['in','cave'].includes(PLACE.placeOf({id:z}).kind)),sky=zones.filter(z=>PLACE.placeOf({id:z}).kind==='out');
 ok('R1678 전수: 실내·동굴 지역이 실제로 표에 있다',zones.length===56&&roof.length>=20&&sky.length>=20,{n:zones.length,roof:roof.length,sky:sky.length});
 const wet=roof.filter(z=>rain(flow(visit(z)))),blown=roof.filter(z=>wind(flow(visit(z))));
 ok('R1678 전수: 지붕 아래에는 빗줄기가 없다',!wet.length,wet);
 ok('R1678 전수: 지붕 아래에는 모래바람이 불지 않는다',!blown.length,blown);
 ok('R1678 회귀: 도로와 옥상에는 비가 그대로 내린다',['murder01','murder03'].every(z=>{const f=flow(visit(z));return rain(f)&&f.c==='150,214,212';}));
 ok('R1678 회귀: 하늘 아래 5부에는 모래바람이 그대로 분다',['kair04','kair05','kair06','kair09','kair10'].every(z=>wind(flow(visit(z)))));
 const ash=flow(visit('murder02')),dust=flow(visit('murder04'));
 ok('R1678 불이 났던 새빛호텔에는 재가 천천히 내려앉는다',!!ash&&ash.dy>5&&ash.dy<40&&ash.len===0,ash);
 ok('R1678 청록빌라 집 안에는 먼지가 떠 있고, 호텔의 재와 다르다',!!dust&&Math.abs(dust.dy)<12&&dust.len===0&&!!ash&&dust.c!==ash.c,dust);
 {const g=visit('murder01'),a=flow(g);g.run("room=mkRoom('murder02')");g.go(.1);const b=flow(g);g.run("room=mkRoom('murder03')");g.go(.1);const c=flow(g);ok('R1678 경계: 같은 부 안에서 도로 → 호텔 → 옥상으로 옮기면 곧바로 바뀐다',rain(a)&&!rain(b)&&rain(c),{a,b,c});}
 {const g=visit('murder02'),m=g.T.light().mote;g.go(2);ok('R1678 회귀: 한 지역 안에서는 같은 물건을 그대로 쓴다',g.T.light().mote===m);}
 const lost=visit('murder02',null),bad=visit('murder02',{placeOf(){throw Error('x');}});ok('R1678 경계: 표가 없거나 오류를 내면 예전 그대로, 오류 0',rain(flow(lost))&&rain(flow(bad))&&bad.T.inspect().errors===0);
 ok('R1678 회귀: 다른 부의 실내는 예전 그대로',['ep1a08','ep1b04','u205','hando03','cult04'].every(z=>JSON.stringify(flow(visit(z)))===JSON.stringify(flow(visit(z,null)))));}

// ---------- 읽는 자리: 어둠 층 ----------
{const mk=(tone,extra='')=>{const parts={};const el=()=>({style:{},setAttribute(){},appendChild(c){c.isConnected=true;return c;},querySelector(q){const m=/data-d="(\w+)"/.exec(q);return q==='canvas'?(parts.cv||=el()):m?(parts[m[1]]||=el()):null;},getContext:()=>null,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),toDataURL:()=>'x'});
  let raf=null,clock=0;const w={console,Math,JSON,performance:{now:()=>clock},window:{},localStorage:{getItem:()=>null,setItem(){}},getComputedStyle:()=>({position:'relative'}),requestAnimationFrame:f=>{raf=f;},document:{getElementById:id=>id==='stage'?(parts.stage||=el()):null,createElement:()=>{const e=el();e.isConnected=true;return e;},head:{appendChild(){}}}};
  if(tone)w.window.__STORYWORLD_STORY_TONE_R1671__=tone;vm.createContext(w);vm.runInContext(`let settings={lowFx:false,reducedMotion:false},started=true,modal=null,storyScene=null,TILE=34,zoom=1,layer='STORY',player={x:5,y:5},room={id:'dist00',props:[]};const project=()=>({x:640,y:360});${extra}`,w);vm.runInContext(read(C('dark-r123.js')),w);
  return{D:w.window.__STORYWORLD_DARK_R123__,parts,step:(ms=200)=>{clock+=ms;raf();}};};
 const g=mk(null);g.step();g.step();
 ok('회귀: 값이 없으면 어둠 층이 예전 글자 그대로',g.parts.rust?.style.background==='rgba(130,40,20,0.120)'&&g.parts.vig?.style.background==='radial-gradient(ellipse 80% 75% at 50% 48%,rgba(70,58,58,0.14) 0,rgba(70,58,58,0.14) 40%,rgba(60,8,6,0.36) 100%)'&&/^radial-gradient\(circle \d+px at 640px 332px,rgba\(255,150,70,0\.1\d+\) 0,rgba\(255,110,40,0\.0\d+\) 45%,rgba\(0,0,0,0\) 100%\)$/.test(g.parts.torch?.style.background||''),{r:g.parts.rust?.style.background,v:g.parts.vig?.style.background,t:g.parts.torch?.style.background});
 ok('회귀: 값이 없으면 색 필터도 예전 그대로',g.D.filter()===' sepia(.1) hue-rotate(-8deg) saturate(.9) contrast(1.08)');
 const L={key:'k1',filter:' saturate(.5)',css:(T,sh)=>({rust:'R'+T.rust,vig:'V'+T.vig+'/'+sh}),torch:()=>({f:.9,c1:'1,2,3',c2:'4,5,6'}),beat:()=>.93,mote:null},tone={light:()=>L};const h=mk(tone);h.step();h.step();
 ok('값이 있으면 그 색으로 칠한다',h.parts.rust.style.background==='R0.12'&&h.parts.vig.style.background==='V0.36/0.14'&&h.parts.torch.style.background.includes('rgba(1,2,3,')&&h.parts.torch.style.background.includes('rgba(4,5,6,')&&h.D.filter()===' saturate(.5)'&&String(h.parts.vig.style.opacity)==='0.93',{o:h.parts.vig.style.opacity,t:h.parts.torch.style.background});
 L.key='k2';L.css=()=>({rust:'r2',vig:'v2'});h.step();ok('열쇠가 바뀌면 다시 칠한다',h.parts.rust.style.background==='r2');tone.light=()=>null;h.step();h.step();ok('값이 사라지면 예전 색·투명도로 돌아온다',h.parts.rust.style.background==='rgba(130,40,20,0.120)'&&['','1'].includes(String(h.parts.vig.style.opacity)),h.parts.vig.style.opacity);
 tone.light=()=>{throw Error('x');};h.step();ok('경계: 값을 주는 쪽이 오류를 내도 예전 색',h.parts.rust.style.background==='rgba(130,40,20,0.120)'&&h.D.inspect().failures===0);}
// ---------- R1678 떠다니는 알갱이가 화면에 고르게 있다 ----------
// 어둠 층은 알갱이를 화면 아래에서 태어나게 한다(불티용). 느리게 뜨는 먼지는 그 자리에서만 흔들려 화면에 들어오지 못했다.
if(src){const MOTES=world().T.pure.MOTES,moteOf=world().T.pure.moteOf,H=720;
 const sky=(kinds,sec=1.5)=>{let seen=[];const g2={setTransform(){},clearRect(){seen=[];},beginPath(){},fill(){},arc:(x,y)=>seen.push(y),fillRect:(x,y)=>seen.push(y)};const parts={};
  const el=()=>({style:{},setAttribute(){},appendChild(c){c.isConnected=true;return c;},querySelector(q){const m=/data-d="(\w+)"/.exec(q);return q==='canvas'?(parts.cv||=Object.assign(el(),{getContext:()=>g2,width:0,height:0})):m?(parts[m[1]]||=el()):null;},getContext:()=>null,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:H}),toDataURL:()=>'x'});
  let raf=null,clock=0,seed=7,L=null;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const w={console,Math:M,JSON,devicePixelRatio:1,performance:{now:()=>clock},window:{__STORYWORLD_STORY_TONE_R1671__:{light:()=>L}},localStorage:{getItem:()=>null,setItem(){}},getComputedStyle:()=>({position:'relative'}),requestAnimationFrame:f=>{raf=f;},document:{getElementById:id=>id==='stage'?(parts.stage||=el()):null,createElement:()=>{const e=el();e.isConnected=true;return e;},head:{appendChild(){}}}};
  vm.createContext(w);vm.runInContext("let settings={lowFx:false,reducedMotion:false},started=true,modal=null,storyScene=null,TILE=34,zoom=1,layer='STORY',player={x:5,y:5},room={id:'dist00',props:[]};const project=()=>({x:640,y:360});",w);vm.runInContext(read(C('dark-r123.js')),w);
  const out=[];for(const k of kinds){L=k?{key:k,filter:'',css:()=>({rust:'r',vig:'v'}),torch:()=>({f:1,c1:'1,2,3',c2:'4,5,6'}),beat:()=>1,mote:moteOf(MOTES[k])}:null;for(let i=0;i<sec*60;i++){clock+=1000/60;raf();}const y=seen.filter(v=>v>=0&&v<=H);out.push({k,n:seen.length,up:y.filter(v=>v<H/2).length,down:y.filter(v=>v>=H/2).length});}return out;};
 const even=o=>o.n>=8&&o.up>=o.n*.2&&o.down>=o.n*.2;
 const bad=[];for(const k of Object.keys(MOTES)){if(!MOTES[k])continue;const [o]=sky([k]);if(!even(o))bad.push(o);}
 ok('R1678 전수: 어느 부든 들어가고 1.5초 안에 알갱이가 화면 위아래에 고르게 있다',!bad.length,bad);
 {const o=sky(['blue','blue:in','sand','ward']);ok('R1678 경계: 비에서 먼지로, 다시 모래로 바뀌어도 고르다',o.every(even),o);}
 {const [o]=sky([null],.5);ok('R1678 회귀: 부의 결이 없으면 예전처럼 불티가 화면 아래에서 올라온다',o.up===0,o);}}
// ---------- 읽는 자리: 음량 ----------
{const s=read(C('bgm-map-r308.js'));ok('음량 식에 부별 배율이 한 번 곱해진다(없으면 1)',s.split('__STORYWORLD_STORY_TONE_R1671__?.bgmGain?.()??1').length===2);ok('한 맵 한 곡 규칙은 그대로: 곡을 고르는 식은 부별 배율을 읽지 않는다',!/resolve\([^)]*R1671|enterMap\([^)]*R1671/.test(s));}
// ---------- 읽는 자리: 타격 ----------
{const {world:hw}=require('../r1559/world.cjs');const tone=h=>({hit:()=>h});
 const shot=h=>{const g=hw({hero:'hwando'});if(h)g.w.__STORYWORLD_STORY_TONE_R1671__=tone(h);const e=g.E.mk('a',2,0);g.E.hit(e,10,{friendly:true});const s=g.imp.state(e);const x0=e.x;g.run(.3);return{stop:s.stop,push:s.push,moved:e.x-x0};};
 const a=shot(null),b=shot({stop:1.15,push:.86,shake:1,fade:1}),c=shot({stop:1,push:1,shake:1,fade:1});
 ok('회귀: 값이 없거나 1이면 멈칫 .04초·밀림 .22칸 그대로',near(a.stop,.04)&&near(a.push,.22)&&near(c.stop,.04)&&near(c.push,.22)&&near(a.moved,c.moved),a);
 ok('부의 결이 멈칫과 밀림에 곱해진다',near(b.stop,.046)&&near(b.push,.1892)&&b.moved<a.moved,b);
 const bad=shot({stop:NaN,push:9,shake:-1});ok('경계: 이상한 값은 .85~1.15 로 막는다',near(bad.stop,.04)&&near(bad.push,.22*1.15),bad);
 const js=read(C('hit-juice-r1560.js'));ok('화면 흔들림·조각 시간도 부의 결을 곱한다',js.includes('__STORYWORLD_STORY_TONE_R1671__')&&/\.shake/.test(js));}
// ---------- 읽는 자리: 울림 ----------
{const nodes=[];const node=(k)=>{const n={k,gain:{value:1},frequency:{value:0},Q:{value:0},delayTime:{value:0},connect(){}};nodes.push(n);return n;};const w={console,Math,JSON,window:{},localStorage:{getItem:()=>null},document:{readyState:'complete'},setTimeout(){},settings:{volume:1}};vm.createContext(w);vm.runInContext(read(C('sfx-punch-r1026.js')),w);const X=w.window.__STORYWORLD_SFX_PUNCH_R1026__;
 const ac={createGain:()=>node('g'),createBiquadFilter:()=>node('f'),createDelay:()=>node('d')},master={connect(){}};
 const voice=()=>{const src2={context:ac,playbackRate:{value:1},disconnect(){},connect(){},addEventListener(){}};X.onVoice({r993:{trim:{gain:{value:1},connect(){}},lin:1}},src2,{cat:'일반몹',sub:'die',cls:'low'},0,{row:1,role:.3,master,level:1});};
 voice();const D=()=>nodes.filter(n=>n.k==='d').map(n=>n.delayTime.value),lp=()=>nodes.find(n=>n.r1026Lp)?.frequency.value;
 ok('회귀: 처치 울림은 예전 값(.06·.13·.22초, 1500Hz)으로 시작한다',JSON.stringify(D())==='[0.06,0.13,0.22]'&&lp()===1500,{d:D(),lp:lp()});
 ok('울림 창구가 있다',typeof X.space==='function');if(X.space){X.space({taps:[[.1,.2],[.2,.1],[.3,.05]],lp:900});ok('부가 바뀌면 같은 지연망의 값만 바꾼다(새 소리 길을 만들지 않음)',JSON.stringify(D())==='[0.1,0.2,0.3]'&&lp()===900&&nodes.filter(n=>n.k==='d').length===3,{d:D(),lp:lp()});X.space(null);ok('null 이면 예전 울림으로',JSON.stringify(D())==='[0.06,0.13,0.22]'&&lp()===1500);X.space({taps:[[NaN,9]],lp:-5});ok('경계: 이상한 값은 받지 않는다',JSON.stringify(D())==='[0.06,0.13,0.22]'&&lp()===1500);}}
const bad=checks.filter(c=>!c.p);for(const c of checks)console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p?'':' '+JSON.stringify(c.d??null)));console.log(`R1671 ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
