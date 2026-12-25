// R1670 지역 악보(자료)·장치 화살표(gimmick-nav) — CPU 검사(화면 검증 아님)
//  사용자 2026-12-23 "서사별·맵별·구간별로 플레이어가 체감하는 확실한 차별점", "기믹등은길찾기 화살표로방향성은알수있고 단순하게".
//  ① 자료: 본편 전투 지역이 빠짐없이 있고, 다가오는 법(from·beat·order)이 지역마다 다르며, 근거 문장이 정본 그 지역 글자 그대로다. 장치 그림은 그 지역에 이미 있는 조형물이다.
//  ② 화살표: 장치 목표가 나침반(R100)·길잡이에 함께 쓰이고, 못 닿으면 놓아서 길잡이가 멈추지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),C=f=>path.join(R,'client-source',f),read=f=>fs.readFileSync(f,'utf8');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
const FILES=['region-score-r1670-data.js','gimmick-nav-r1670.js'];
const has=f=>fs.existsSync(C(f));
for(const f of FILES)ok(`파일이 있다 ${f}`,has(f));
{const man=new Map(JSON.parse(read(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),idx=read(path.join(R,'runtime-text','index.html')),verify=read(path.join(R,'..','scripts','verify-r96-public.py'));
 for(const f of FILES){const run=path.join(R,'runtime-text',f),same=has(f)&&fs.existsSync(run)&&read(run)===read(C(f));ok(`배포 사본·목록 해시가 원본과 같다 ${f}`,same&&man.get(f)===crypto.createHash('sha256').update(fs.readFileSync(run)).digest('hex'));
  ok(`index.html 이 한 번 싣는다 ${f}`,idx.split(`src="./${f}`).length===2);ok(`공개판 대조 목록에 있다 ${f}`,verify.includes(f));}
 ok('자료가 읽는 쪽보다 먼저 실린다',idx.indexOf('src="./region-score-r1670-data.js')>0&&idx.indexOf('src="./region-score-r1670-data.js')<idx.indexOf('src="./gimmick-nav-r1670.js'));}
ok('pages.yml 이 이 검사를 돌린다',read(path.join(R,'..','.github','workflows','pages.yml')).includes('r96/qa/r1670/r1670-cpu-check.cjs'));

// ---------- ① 자료 ----------
if(has(FILES[0])){
 const w={window:{}};vm.createContext(w);for(const f of ['story-canon-r106-data.js','region-score-r1670-data.js'])vm.runInContext(read(C(f)),w);
 const S=w.window.__STORYWORLD_REGION_SCORE_R1670__,canon=w.window.__STORYWORLD_STORY_CANON_R106__.zones,ids=Object.keys(S.zones);
 // 본편 순서(R54 자료)의 전투 지역. 맘몬의 금고(ep1b06)는 사용자 2026-12-24 "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘" 로 표에 들어왔다(R1683)
 const FIGHT='dist00 dist01 dist02 dist03 dist04 dist05 dist06 ep1a08 ep1a09 ep1a09b ep1a10 ep1a11 ep1b01 ep1b02 ep1b03 ep1b04 ep1b05 ep1b06 ep1b06b ep1b07 ep1b08 ep1b09 u201 u202 u204 u205 u206 u203 last304 last305 last301 last302 last303 kair01 kair04 kair05 kair06 kair07 kair08 kair09 kair10 kair02 kair03 hando01 hando02 hando03 murder01 murder02 murder04 murder03 cult01 cult02 cult05 cult06 cult03 cult04'.split(' ');
 ok('본편 전투 지역 56곳이 빠짐·군더더기 없이 있다',ids.length===56&&FIGHT.every(k=>ids.includes(k))&&ids.every(k=>FIGHT.includes(k)),ids.filter(k=>!FIGHT.includes(k)));
 ok('맘몬의 금고도 7대 죄의 부다',S.partOf('ep1b06')?.id==='sins');ok('모르는 지역은 표에도 부에도 없다',!ids.includes('r1683Unknown')&&S.partOf('r1683Unknown')===null);
 const kind=k=>[S.zones[k].from,S.zones[k].beat,S.zones[k].order].join('+'),dup=ids.filter((k,i)=>ids.findIndex(j=>kind(j)===kind(k))!==i);
 ok('다가오는 법이 지역마다 다르다',dup.length===0,dup.map(k=>k+':'+kind(k)));
 ok('다가오는 법 낱말이 정해진 것뿐이다',ids.every(k=>S.FROM.includes(S.zones[k].from)&&S.BEAT.includes(S.zones[k].beat)&&S.ORDER.includes(S.zones[k].order)));
 const text=id=>(canon[id]?.blocks||[]).flatMap(b=>b.paras||[]).map(p=>typeof p==='string'?p:p.text||'').join('\n'),miss=ids.filter(k=>!S.zones[k].why||S.zones[k].why.length<8||!text(k).includes(S.zones[k].why));
 ok('근거 문장이 정본 그 지역 글자 그대로다',miss.length===0,miss);
 ok('부가 모두 정의돼 있고 열 가지다',ids.every(k=>S.parts[S.zones[k].part])&&Object.keys(S.parts).length===10);
 const rgb=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=255),P=Object.values(S.parts);
 ok('색은 0~255 정수 셋',P.every(p=>rgb(p.tone.edge)&&rgb(p.tone.key)&&rgb(p.tone.air)&&(!p.tone.edge2||rgb(p.tone.edge2))));
 const far=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));let near=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(far(P[i].tone.edge,P[j].tone.edge)+far(P[i].tone.air,P[j].tone.air)<40)near.push(P[i].id+'~'+P[j].id);
 ok('부끼리 빛 색이 눈에 띄게 다르다(가장자리+공기 거리 40 이상)',near.length===0,near);
 ok('빛의 박자가 부마다 다르다(쉼터만 촛불을 함께 씀)',new Set(P.filter(p=>p.id!=='rest').map(p=>p.pulse.kind)).size===9);
 ok('깜빡임이 초당 세 번을 넘지 않는다(광과민)',P.every(p=>p.pulse.period>=.6));
 ok('타격 결은 .85~1.15 안',P.every(p=>Object.values(p.hit).every(v=>v>=.85&&v<=1.15)));
 ok('카메라 거리는 ±6% 안',P.every(p=>Object.values(p.cam).every(v=>v>=.94&&v<=1.06)));
 ok('음량 배율은 .4~1.2 안',P.every(p=>Object.values(p.music).every(v=>v>=.4&&v<=1.2)));
 ok('화면 필터는 Three.js 기록기가 받는 것만 쓴다',P.every(p=>!p.tone.filter||!/drop-shadow|blur|url|opacity/.test(p.tone.filter)));
 const nodes=ids.filter(k=>S.zones[k].node);
 ok('장치는 42곳',nodes.length===42,nodes.length);
 ok('곁일이 있는 지역과 특수 전투에는 장치를 두지 않는다','ep1a08 ep1a09 ep1a10 last302 last303 last304 last305 last301 kair02 kair03 hando01 hando02 hando03 cult04'.split(' ').every(k=>S.zones[k].node===null));
 ok('장치마다 그림·이름·할 일·효과가 있다(이름 10자·할 일 9자 이하 = 나침반 두 줄)',nodes.every(k=>{const n=S.zones[k].node;return n.art&&n.name&&n.act&&S.EFFECT.includes(n.effect)&&[...n.name].length<=10&&[...n.act].length<=9;}),nodes.filter(k=>[...S.zones[k].node.name].length>10||[...S.zones[k].node.act].length>9));
 const assets=new Set(JSON.parse(read(path.join(R,'runtime-manifest.json'))).files.map(f=>f.path));
 ok('장치 그림은 이미 실려 있는 조형물이다(새 그림 없음)',nodes.every(k=>['webp','png'].some(x=>assets.has('assets/'+S.zones[k].node.art+'.'+x))),nodes.filter(k=>!['webp','png'].some(x=>assets.has('assets/'+S.zones[k].node.art+'.'+x))));
 ok('체력·피해·쿨다운 낱말이 자료에 없다',!/\b(hp|damage|cooldown|maxHp|dmg)\b\s*:/.test(read(C(FILES[0]))));
 ok('쉼터와 마을은 쉼터 부',['hub','dreamRest','restEp1b','restU2','restLast3','restKairo','restHando','village'].every(k=>S.partOf(k)?.id==='rest'));
 ok('경계: 모르는 지역·빈 값·프로토타입 이름은 null',['S-01','',null,undefined,'constructor','toString'].every(k=>S.partOf(k)===null&&S.zoneOf(k)===null));
 ok('자료는 얼려 있다',Object.isFrozen(S)&&Object.isFrozen(S.zones)&&Object.isFrozen(S.zones.dist00)&&Object.isFrozen(S.zones.dist00.node)&&Object.isFrozen(S.parts.guard.tone));}

// ---------- ② 화살표 ----------
function world(o={}){const log=[];const w={console,Math,log,window:{},setTimeout,localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(w);
 vm.runInContext(`let guide=${o.guide!==false},modal=false,loading=false,storyScene=null,started=true,time=10,zone='dist00',layer='STORY',route=[],command='mob',target=null;
  let player={x:0,y:0,hp:100},room={id:'dist00',enemies:[]};
  function nearestEnemy(r){let b=null,d=r;for(const e of room.enemies){const k=Math.hypot(e.x-player.x,e.y-player.y);if(e.hp>0&&k<d){d=k;b=e;}}return b;}
  function findPath(a,b){return [{x:b.x,y:b.y}];}
  function guideStep(dt){log.push('base:'+(window.__STORYWORLD_NAV_GOAL_R103__?.()?.label||'-'));}
  function tick(dt){if(!started||modal||loading||player.hp<=0)return;time+=dt;if(guide)guideStep(dt);
   if(route.length&&!command&&!${!!o.stuck}){const g=route[0],d=Math.hypot(g.x-player.x,g.y-player.y),s=Math.min(d,5*dt);if(d<1e-6)route.shift();else{player.x+=(g.x-player.x)/d*s;player.y+=(g.y-player.y)/d*s;if(d-s<1e-6)route.shift();}}}
  window.__STORYWORLD_NAV_GOAL_R103__=${o.noBase?'undefined':"()=>({x:50,y:50,label:'원래 목표',kind:'exit'})"};
  window.__STORYWORLD_POLISH_R100__={navPath:(a,b)=>${o.noPath?'null':'[{x:a.x,y:a.y},{x:b.x,y:b.y}]'}};
  window.__STORYWORLD_COOP_SIM_R62__={mode:()=>'${o.coop||'off'}'};`,w);
 vm.runInContext(read(C(FILES[1])),w);
 const api=w.window.__STORYWORLD_GIMMICK_NAV_R1670__,run=s=>vm.runInContext(s,w),tick=(n=1,dt=.1)=>{for(let i=0;i<n;i++)run(`tick(${dt})`);};tick(1);log.length=0;
 return{w,api,run,tick,log,nav:()=>run('window.__STORYWORLD_NAV_GOAL_R103__?.()||null')};}
if(has(FILES[1])){
 {const g=world();ok('장치가 없으면 나침반·길잡이가 예전 그대로',g.nav()?.label==='원래 목표'&&g.nav().kind==='exit');g.tick(3);ok('장치가 없으면 원래 길잡이만 돈다',g.log.length===3&&g.log.every(l=>l==='base:원래 목표'),g.log);}
 {const g=world({noBase:true});ok('경계: 다른 목표 함수가 없는 판에서도 오류 없이 빈 값',g.nav()===null);g.api.set('a',{x:3,y:4,label:'뿌리 베기'});ok('다른 목표 함수가 없어도 장치 목표는 나온다',g.nav()?.label==='뿌리 베기');}
 {const g=world();const r=g.api.set('map',{x:8,y:0,label:'굵은 뿌리 베기'}),n=g.nav();ok('장치를 세우면 나침반이 장치를 가리킨다(종류 objective)',r===true&&n.x===8&&n.y===0&&n.label==='굵은 뿌리 베기'&&n.kind==='objective',n);
  g.api.set('boss',{x:-5,y:0,label:'성물 부수기',prio:20});ok('우선순위 20(보스)이 10(맵)보다 먼저',g.nav().label==='성물 부수기');g.api.clear('boss');ok('보스 장치를 거두면 맵 장치로',g.nav().label==='굵은 뿌리 베기');g.api.clear('map');ok('모두 거두면 원래 목표로',g.nav().label==='원래 목표');ok('회귀: 없는 것을 거둬도 조용하다',g.api.clear('none')===false);}
 {const g=world();for(const bad of [null,{},{x:1},{x:NaN,y:1,label:'a'},{x:1,y:Infinity,label:'a'}])ok('경계: 잘못된 자리는 받지 않는다 '+JSON.stringify(bad),g.api.set('a',bad)===false&&g.nav().label==='원래 목표');ok('경계: 이름 없는 주인은 받지 않는다',g.api.set('',{x:1,y:1,label:'a'})===false);}
 {const g=world();let uses=0;g.api.set('map',{x:8,y:0,label:'뿌리',reach:1.2,use:()=>{uses++;}});g.tick(1);ok('길잡이가 장치로 걷는다(공격 명령을 거두고 길을 잡음)',g.run('command')===null&&g.run('route.length')>0&&g.log.length===0,g.log);
  g.tick(25);const px=g.run('player.x');ok('장치 앞에서 멈춘다',px>=6.7&&px<=7.4&&g.run('route.length')===0,px);const u0=uses;g.tick(5);ok('닿은 뒤에는 매 틱 use 를 부른다',uses===u0+5&&u0>0,{u0,uses});ok('use 가 도는 동안 원래 길잡이는 돌지 않는다',g.log.length===0,g.log);
  g.api.clear('map');g.tick(1);ok('거두면 원래 길잡이가 이어 간다',g.log.length===1&&g.log[0]==='base:원래 목표',g.log);}
 {const g=world({stuck:true});let gave=[];g.api.set('boss',{x:8,y:0,label:'성물',prio:20,onGiveUp:r=>gave.push(r)});g.tick(55);ok('6초가 되기 전에는 놓지 않는다',gave.length===0);g.tick(8);ok('6초 동안 가까워지지 못하면 놓고 한 번만 알린다',gave.length===1&&g.nav().label==='원래 목표',gave);g.tick(20);ok('놓은 뒤에는 원래 길잡이가 돈다',gave.length===1&&g.log.length>=19,g.log.length);}
 {const g=world({stuck:true});let gave=0;for(let i=0;i<70;i++){g.api.set('boss',{x:8+(i%2)*.3,y:0,label:'움직이는 성물',prio:20,onGiveUp:()=>gave++});g.tick(1);if(gave)break;}ok('같은 이름으로 자리만 바꿔도 6초 시계는 이어 잰다(움직이는 목표)',gave===1);}
 {const g=world();let gave=0;for(let i=0;i<120;i++){g.run('player.x-=.45');g.api.set('boss',{x:200,y:0,label:'먼 성물',prio:20,onGiveUp:()=>gave++});g.tick(1);}ok('가까워지는 동안은 6초가 지나도 놓지 않는다',gave===0);}
 {const g=world({noPath:true});g.run('findPath=()=>[]');let gave=[];g.api.set('boss',{x:8,y:0,label:'성물',prio:20,onGiveUp:r=>gave.push(r)});g.tick(70);ok('길이 없으면 놓는다',gave.length===1,gave);}
 {const g=world();let uses=0,gave=[];g.api.set('map',{x:1,y:0,label:'고장 난 장치',use:()=>{uses++;},onGiveUp:r=>gave.push(r),useFor:3});g.tick(60);ok('경계: use 를 불러도 끝나지 않으면 정한 시간 뒤 놓는다(길잡이가 갇히지 않음)',gave.length===1&&uses<=32&&g.log.length>20,{uses,gave});}
 {const g=world();let gave=0;g.api.set('map',{x:1,y:0,label:'오류 장치',use(){throw Error('x');},onGiveUp:()=>{gave++;throw Error('y');}});g.tick(140);ok('경계: use·onGiveUp 이 오류를 내도 게임이 이어지고 놓는다',gave===1&&g.log.length>0&&g.api.inspect().stats.errors>0);}
 {const g=world();g.run("room.enemies=[{x:2,y:0,hp:10}]");g.api.set('map',{x:9,y:0,label:'뿌리',yield:5});g.tick(3);ok('맵 장치는 가까운 적이 있으면 싸움에 양보한다',g.log.length===3,g.log);ok('양보하는 동안 원래 길잡이는 장치 목표를 보지 않는다(적 대신 장치로 걷지 않게)',g.log.every(l=>l==='base:원래 목표'),g.log);ok('양보 중에도 나침반은 장치를 가리킨다',g.nav().label==='뿌리');
  g.tick(80);ok('양보하는 동안 6초 시계는 멈춘다',g.nav().label==='뿌리');g.run('room.enemies[0].hp=0');g.log.length=0;g.tick(2);ok('적이 사라지면 다시 장치로 걷는다',g.log.length===0&&g.run('route.length')>0);}
 {const g=world();g.run("room.enemies=[{x:2,y:0,hp:10}]");g.api.set('boss',{x:9,y:0,label:'성물',prio:20});g.tick(3);ok('보스 장치는 적이 옆에 있어도 걸어간다(양보 없음)',g.log.length===0&&g.run('command')===null);}
 {const g=world({guide:false});let uses=0;g.api.set('map',{x:.5,y:0,label:'뿌리',use:()=>uses++});g.run("command='mob'");g.tick(10);ok('길잡이가 꺼져 있으면 걷지도 use 를 부르지도 않는다(나침반만)',uses===0&&g.run('command')==='mob'&&g.nav().label==='뿌리');}
 {const g=world();let gave=0;g.api.set('map',{x:9,y:0,label:'뿌리',onGiveUp:()=>gave++});g.run("room={id:'dist01',enemies:[]}");ok('지역이 바뀌면 바로 사라진다',g.nav().label==='원래 목표');g.tick(1);ok('지역이 바뀐 것은 포기로 알리지 않는다',gave===0&&g.api.inspect().goals.length===0);}
 {const g=world();g.api.set('map',{x:9,y:0,label:'뿌리'});g.run('player.hp=0');ok('쓰러져 있는 동안은 가리키지 않는다',g.nav().label==='원래 목표');g.run('player.hp=50');ok('같은 자리에서 일어나면 다시 가리킨다',g.nav().label==='뿌리');}
 {const g=world();g.api.set('map',{x:9,y:0,label:'뿌리'});g.run('time=1');g.tick(1);ok('게임 시간이 되돌아가면(불러오기) 지운다',g.nav().label==='원래 목표');}
 {const g=world({coop:'guest'});let uses=0;g.api.set('map',{x:.5,y:0,label:'뿌리',use:()=>uses++});g.tick(5);ok('협동 손님은 화살표만 보고 길잡이 걷기는 하지 않는다',uses===0&&g.nav().label==='뿌리'&&g.log.length===5);}
 {const g=world();g.run("storyScene={id:'x'}");let uses=0;g.api.set('map',{x:.5,y:0,label:'뿌리',use:()=>uses++});g.tick(5);ok('서사 장면 동안은 use 를 부르지 않는다',uses===0);}
 {const g=world();g.api.enable(false);ok('끄기: 받지 않고 원래 목표 그대로',g.api.set('map',{x:1,y:1,label:'a'})===false&&g.nav().label==='원래 목표');g.api.enable(true);ok('다시 켜면 받는다',g.api.set('map',{x:1,y:1,label:'a'})===true);}
 {const g=world(),n1=g.run('guideStep'),n2=g.run('window.__STORYWORLD_NAV_GOAL_R103__');g.tick(5);ok('감싸기는 한 번만 한다',g.run('guideStep')===n1&&g.run('window.__STORYWORLD_NAV_GOAL_R103__')===n2);}}
const bad=checks.filter(c=>!c.p);for(const c of checks)console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p?'':' '+JSON.stringify(c.d??null)));console.log(`R1670 ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
