// R1787 원인 4 CPU 검사: 부른 영웅의 몸 없이 발밑 고리만 나오지 않는다(윤서하 R949, EGO R1157, 헌터 R952).
//  영웅 칸 얼굴(idle.front)은 시작 화면이 늘 받아 둔다. 세 파일은 그 그림만 보고 '몸 그림이 왔다'고 읽어, 정작 그리는 좌·우 그림은 부탁하지도 않은 채 불렀다
//  → 고리·이름표만 7초 동안 서 있었다(2D 몸은 좌·우로만 선다, R1374). 공개판에서 배치하지 않은 영웅은 늘 그랬다.
//  여기서는 진짜 R1374 + 진짜 소환 파일을 가짜 엔진에 싣고, 그림이 '도착한 것만' 그려지게 해서 고리와 몸을 센다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let pass=0,fail=0;const ok=(n,c,d)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n+(d===undefined?'':' :: '+JSON.stringify(d).slice(0,400)));}};
const IDS=['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner'],RULES='hero2d-rules-r1374.js';
function env(hero,file,{list=null,ego=false}={}){const g={console,structuredClone:v=>JSON.parse(JSON.stringify(v)),localStorage:{getItem:()=>null,setItem(){}},Promise};g.window=g;vm.createContext(g);
 vm.runInContext(`var time=1,started=true,loading=false,modal=null,storyScene=null,zoom=1,TILE=34,shake=0,target=null,command=null,route=[],settings={},zone='z1',N=60;
 var IDS=${JSON.stringify(IDS)},HEROES={},heroArt={};for(const k of IDS){HEROES[k]={name:k,range:6,interval:.5,power:5,color:'#fff'};heroArt[k]={idle:{},attack:{},skill:{},guard:{},dash:{},awakening:'aw/'+k};
  for(const a of ['idle','attack','skill','guard','dash'])for(const d of ['front','back','left','right'])heroArt[k][a][d]=k+'/'+a+'-'+d;}
 /* 환도·슬레이어는 한 장짜리 묶음 그림을 쓴다(heroArt 경로와 다름) */
 function heroPose(){const k=player.hero;if(k==='hwando'||k==='slayer')return k+'/atlas';const a=player.skillAnim>0?'skill':player.attackAnim>0?'attack':'idle';return heroArt[k][a][player.direction]||heroArt[k][a].front;}
 function heroPaths(id){if(id==='hwando'||id==='slayer')return [id+'/idle-front',id+'/atlas'];const h=heroArt[id];return [...['idle','attack','skill','guard','dash'].flatMap(k=>Object.values(h[k])),h.awakening];}
 var arrived=new Set(IDS.map(k=>k+'/idle-front')),asked=[];/* 시작 화면이 받아 둔 얼굴 8장 */
 const HERO=/^(${IDS.join('|')})\\//;
 function readyImage(p){return HERO.test(p)&&!arrived.has(p)?null:{image:{src:p,naturalWidth:1536,naturalHeight:1024,width:1536,height:1024}};}
 function ensureImages(l){asked.push(...l);return Promise.resolve(l.length);}
 function arrive(){for(const p of asked)if(HERO.test(p))arrived.add(p);}
 var player={id:'P',hero:${JSON.stringify(hero)},x:10,y:10,hp:100,maxHp:100,ap:10,level:30,upgrades:{},progressionR62:{},combo:0,direction:'front',moving:false,attackCD:0,attackAnim:0,skillAnim:0,ultimateAnim:0,specialCD:0,storyWER:{ready:{},buffs:{}},egoSovereignR1046:${ego}},me=player;
 var room={id:'z1',engaged:true,enemies:[{id:'a',x:12,y:10,hp:1e9,maxHp:1e9,radius:.3,spawnState:'active'}],props:[]},effects=[],delayed=[];
 function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}function liveEnemies(){return room.enemies.filter(e=>e.hp>0);}function nearestEnemy(r=1e9){return liveEnemies().find(e=>distance(e,player)<r)||null;}
 function blocked(){return false;}function wallAt(){return false;}function moveActor(a,dx,dy){a.x+=dx;a.y+=dy;}function damageable3(){return true;}function clearLine(){return true;}function majorActor3(){return false;}
 function attackPower(){return 10;}function storyAim22(){return 0;}function facing(x,y){const sx=x-y,sy=(x+y)*.5;return Math.abs(sx)>Math.abs(sy)*1.35?(sx>0?'right':'left'):sy>0?'front':'back';}
 function hitEnemy(e,v){e.hp-=v;return true;}function basicAttack(){if(player.attackCD>0)return;player.attackCD=.5;player.attackAnim=.24;const e=nearestEnemy(9);if(e)hitEnemy(e,1,{kind:'basic',sourceHero:player.hero});}
 function makeShot(){return {};}function delay(s,fn){delayed.push({at:time+s,fn});}function gainXP(){}function sound(){}function toast(){}function floatText(){}function fx(){}function tick(dt){for(const q of delayed.splice(0))if(q.at<=time)q.fn();else delayed.push(q);}
 function project(x,y){return {x:(x-y)*34+480,y:(x+y)*17};}function actorHeight(){return 66;}function shadow(){}function sprite(){return true;}function drawEffect(){}function drawProp(){}
 var bodies=[],marks=0,upright=0,ground=false,texts=[],names=[];
 function drawHero(){const p=heroPose();if(readyImage(p))bodies.push({hero:player.hero,x:player.x,y:player.y,pose:p});}
 const M=()=>{marks++;if(!ground)upright++;},Z=()=>{},grad={addColorStop:Z};
 var ctx={globalAlpha:1,globalCompositeOperation:'source-over',filter:'none',save:Z,restore:Z,translate:Z,rotate:Z,scale:Z,setLineDash:Z,beginPath:Z,closePath:Z,moveTo:Z,lineTo:Z,quadraticCurveTo:Z,bezierCurveTo:Z,ellipse:Z,arc:Z,clip:Z,rect:Z,
  fill:M,stroke:M,drawImage(im){marks++;names.push(im.src);},fillRect:M,strokeText:Z,fillText(t){texts.push(t);},measureText:()=>({width:10}),createRadialGradient:()=>grad,createLinearGradient:()=>grad,scope(o,f){const g=ground;if(o&&o.groundAligned)ground=true;try{return f();}finally{ground=g;}}};
 window.StoryPhase1={CURRENT_PUBLIC_HERO_DATA:{heroActions:{}}};
 var hooks={};window.__STORYWORLD_POST_HOOKS__={register(m,h){hooks[m]=h;}};
 window.__STORYWORLD_EGO_KIT_R1094__={active:()=>player===me&&me.egoSovereignR1046===true};
 window.__STORYWORLD_HERO_DEFENSE_R720__={has:()=>false,bodies:()=>[]};
 ${list?`window.__STORYWORLD_PASSIVE_UNLOCK_R1025__={summonList:()=>${JSON.stringify(list)},mask:(h,a)=>a,share:()=>1,weights:(h,w)=>w,summonOpen:()=>true};`:''}`,g);
 vm.runInContext('Date.now=()=>1e12+time*1000;',g);/* 실제 게임처럼 벽시계가 게임 시간과 함께 간다(다시 부탁하기 1.5초 간격) */
 vm.runInContext(C(file),g,{filename:file});vm.runInContext(C(RULES),g,{filename:RULES});
 g.run=s=>vm.runInContext(s,g);g.step=(n=1)=>{for(let i=0;i<n;i++)g.run(`time+=.05;for(const k of ['attackCD','attackAnim','skillAnim'])player[k]=Math.max(0,player[k]-.05);tick(.05);for(const h of Object.values(hooks))h.tick&&h.tick(.05);`);};
 /* 방 소품을 하나씩 그려 '고리(표시)가 있는데 몸이 없는 자리'와 '몸이 선 자리'를 센다 */
 g.look=()=>JSON.parse(g.run(`(()=>{const o=[];for(const p of room.props.slice()){if(p.r952Form||p.r952Fx)continue;bodies.length=0;marks=0;upright=0;texts.length=0;names.length=0;drawProp(p);o.push({kind:p.r949Kind||'',marks,upright,body:new Set(bodies.map(b=>b.hero)).size,hero:bodies[0]?.hero||null,texts:texts.length,names:names.slice(0,4)});}return JSON.stringify(o);})()`));
 return g;}
const empty=L=>L.filter(v=>v.body===0&&(v.marks>0||v.texts>0));
const S=g=>g.__STORYWORLD_SEOHA_EPOCH_R949__,call=g=>{S(g).qaReset();S(g).qaForce('heroes');g.run(`hitEnemy(room.enemies[0],1,{kind:'basic',sourceHero:'seoha'})`);return S(g).inspect().active?.kind||null;};
const SEVEN=IDS.filter(k=>k!=='seoha'),heroOf=p=>String(p).split('/')[0];

// ── 규칙 파일이 답하는 '몸 그림이 왔나' ──
{const g=env('seoha','seoha-epoch-r949.js'),B=id=>g.__STORYWORLD_HERO2D_RULES_R1374__.bodyReady?.(id);
 ok('얼굴(idle.front)만 와 있으면 몸 그림이 온 것이 아니다(8명 모두)',IDS.every(id=>B(id)===false),IDS.map(B));
 const before=g.run('JSON.stringify([player===me,player.hero,player.direction,player.attackAnim,Object.keys(player).length])');g.run('time+=1');B('lauren');
 ok('물어봐도 조종 영웅은 그대로다',before===g.run('JSON.stringify([player===me,player.hero,player.direction,player.attackAnim,Object.keys(player).length])'));
 g.run(`for(const p of heroPaths('lauren'))arrived.add(p);arrived.add('slayer/atlas');time+=1`);ok('자기 그림이 다 오면 온 것이다(라우렌, 묶음 그림을 쓰는 슬레이어)',B('lauren')===true&&B('slayer')===true&&B('neon')===false,[B('lauren'),B('slayer'),B('neon')]);
 g.run(`arrived.delete('lauren/idle-left');time+=1`);ok('왼쪽 한 장만 없어도(지역을 옮겨 기억에서 비워짐) 온 것이 아니다',B('lauren')===false,B('lauren'));
 g.run(`arrived.add('lauren/idle-left');arrived.delete('lauren/attack-right');time+=1`);ok('서기만 오고 공격 그림이 없으면 온 것이 아니다(공격할 때 몸이 꺼지므로)',B('lauren')===false,B('lauren'));
 ok('모르는 영웅은 온 것이 아니고 오류도 없다',B('nobody')===false&&B(undefined)===false&&g.run('player===me'));}

// ── 윤서하 ──
{const g=env('seoha','seoha-epoch-r949.js',{list:SEVEN});let k=call(g);
 ok('윤서하: 몸 그림이 하나도 없으면 빈 고리를 세우지 않는다(시간 붕괴로 대신)',k!=='heroes'&&empty(g.look()).length===0,[k,g.look()]);
 for(let i=0;i<40;i++){g.run(`hitEnemy(room.enemies[0],0.1,{kind:'basic',sourceHero:'seoha'})`);S(g).qaRandom(()=>.99);g.step(4);g.run('arrive()');}
 const asked=new Set(g.run('asked.filter(p=>/idle-(left|right)|atlas/.test(p))').map(heroOf));ok('윤서하: 싸우는 동안 부를 일곱 명의 좌·우 그림을 미리 부탁한다',SEVEN.every(id=>asked.has(id)),[...asked]);
 k=call(g);g.step(2);let L=g.look();ok('윤서하: 그림이 오면 일곱 명이 모두 고리 위에 선다',k==='heroes'&&L.length===7&&L.every(v=>v.body===1&&v.marks>0)&&new Set(L.map(v=>v.hero)).size===7,L);
 ok('윤서하: 발밑 시계 고리는 바닥에 눕는다(뒤에 선 영웅의 고리가 윤서하 몸 앞에 그려지지 않게)',L.length===7&&L.every(v=>v.marks>0&&v.upright===0),L);
 g.run(`arrived.clear();for(const id of IDS)arrived.add(id+'/idle-front');asked.length=0`);g.step(12);L=g.look();ok('윤서하: 도중에 그림이 비워지면 고리도 함께 숨기고 다시 부탁한다',empty(L).length===0&&g.run('asked.length')>0,[empty(L).length,g.run('asked.length')]);
 g.run('arrive()');g.step(40);L=g.look();ok('윤서하: 다시 오면 고리와 몸이 함께 돌아온다',L.length===7&&L.every(v=>v.body===1&&v.marks>0),L);
 ok('윤서하: 오류 없음',!S(g).inspect().stats.errors,S(g).inspect().stats);}
{const g=env('seoha','seoha-epoch-r949.js',{list:SEVEN});g.run(`for(const p of heroPaths('neon'))arrived.add(p)`);const k=call(g);g.step(2);const L=g.look();ok('윤서하: 한 명만 준비됐으면 그 한 명만 부른다',k==='heroes'&&L.length===1&&L[0].hero==='neon'&&L[0].body===1,[k,L]);}
{const g=env('seoha','seoha-epoch-r949.js');let first=null;S(g).qaRandom(()=>.99);const one=[];for(let i=0;i<8;i++){const n=g.run('asked.length');g.run(`hitEnemy(room.enemies[0],0.1,{kind:'basic',sourceHero:'seoha'})`);one.push(new Set(g.run(`asked.slice(${n})`).map(heroOf).filter(h=>IDS.includes(h))).size);g.step(8);}
 ok('윤서하: 한 번 때릴 때 영웅 한 명치만 부탁한다(전투 중 한꺼번에 받다 멈칫하지 않게)',Math.max(...one)===1,one);}

// 재심사 지적: 한가운데 뒤에 선 영웅이 윤서하와 같은 세로줄에 서서 얼굴·상체가 섞였다 → 어느 쪽을 겨눠도, 몇 명을 불러도 윤서하의 바로 앞·바로 뒤를 비운다.
{const badF=[],badB=[],all=[];for(let n=1;n<=7;n++)for(let k=0;k<12;k++){const g=env('seoha','seoha-epoch-r949.js',{list:SEVEN.slice(0,n)});g.run(`for(const id of IDS)for(const p of heroPaths(id))arrived.add(p);room.enemies[0].x=10+3*Math.cos(${k}*Math.PI/6);room.enemies[0].y=10+3*Math.sin(${k}*Math.PI/6)`);call(g);
  const P=S(g).inspect().summons.map(s=>[(s.x-10)-(s.y-10),(s.x-10+s.y-10)/2]);/* 화면 가로·세로(칸) */if(P.length!==n){badF.push(['인원',n,P.length]);continue;}
  for(const [sx,sy] of P){all.push(Math.hypot(sx/2,sy));if(sy>.3&&Math.abs(sx)<.7)badF.push([n,k,+sx.toFixed(2),+sy.toFixed(2)]);if(sy<-.3&&sy>-1.7&&Math.abs(sx)<.7)badB.push([n,k,+sx.toFixed(2),+sy.toFixed(2)]);}}
 ok('윤서하: 부른 영웅이 바로 앞에 서서 윤서하를 가리지 않는다(1~7명, 12방향)',!badF.length,[badF.length,badF.slice(0,5)]);
 ok('윤서하: 바로 뒤에 붙어 서서 얼굴·상체와 섞이지 않는다(1~7명, 12방향)',!badB.length,[badB.length,badB.slice(0,5)]);}

// ── EGO R ──
{const g=env('hwando','ego-summon-r1157.js',{ego:true}),E=g.__STORYWORLD_EGO_SUMMON_R1157__;E.qaRandom(()=>.5);E.qaSummon();g.step(8);let L=g.look();
 ok('EGO: 부른 영웅의 몸 그림이 아직이면 고리·이름표를 먼저 세우지 않는다',L.length===1&&empty(L.map(v=>({...v,marks:v.names.some(n=>/sig-aura/.test(n))?1:0}))).length===0,L);
 g.run('arrive()');g.step(8);L=g.look();ok('EGO: 그림이 오면 몸과 고리·이름표가 함께 선다',L.length===1&&L[0].body===1&&L[0].texts>0&&L[0].names.length>0,L);}
{const g=env('hwando','ego-summon-r1157.js',{ego:true}),E=g.__STORYWORLD_EGO_SUMMON_R1157__;g.step(10);const n1=new Set(g.run('asked.filter(p=>/idle-(left|right)|atlas/.test(p))').map(heroOf)).size;for(let i=0;i<60;i++){g.step(20);g.run('arrive()');}
 const a=new Set(g.run('asked.filter(p=>/idle-(left|right)|atlas/.test(p))').map(heroOf));ok('EGO: 싸우기 전부터 후보를 한 명씩 미리 받는다',n1===1&&IDS.filter(k=>k!=='hwando').every(k=>a.has(k)),[n1,[...a]]);
 E.qaRandom(()=>.5);E.qaSummon();g.step(1);const L=g.look();ok('EGO: 미리 받았으면 부르자마자 몸이 선다',L.length===1&&L[0].body===1,L);}
{const g=env('hwando','ego-summon-r1157.js',{ego:true}),E=g.__STORYWORLD_EGO_SUMMON_R1157__;g.run(`for(const p of heroPaths('gunner'))arrived.add(p)`);const got=[];for(const r of [0,.2,.4,.6,.8,.99]){E.qaRandom(()=>r);E.qaSummon();got.push(E.inspect().summons.at(-1)?.hero);E.set(false);g.step(1);E.set(true);}
 ok('EGO: 준비된 영웅이 있으면 그중에서 부른다',got.every(h=>h==='gunner'),got);}

// ── 헌터 분대의 슬레이어 ──
{const g=env('hunter','hunter-squad-r952.js'),H=g.__STORYWORLD_HUNTER_SQUAD_R952__;g.run(`for(const p of heroPaths('hunter'))arrived.add(p)`);const force=H.qaForce||H.force;
 const go=()=>{if(typeof force==='function')force('call');g.run('player.attackCD=0;basicAttack()');g.step(6);};go();let L=g.look();
 ok('헌터: 슬레이어를 불렀다(검사 준비)',L.length>=1,Object.keys(H));
 ok('헌터: 슬레이어 그림이 아직이면 고리만 세우지 않는다',empty(L).length===0,L);g.run('arrive()');g.step(10);L=g.look();ok('헌터: 그림이 오면 슬레이어와 고리가 함께 선다',L.some(v=>v.hero==='slayer'&&v.marks>0),L);
 g.run(`arrived.delete('slayer/atlas');asked.length=0`);g.step(70);g.look();g.run('arrive()');g.step(10);L=g.look();ok('헌터: 지역을 옮겨 그림이 비워져도 다시 받아 선다',g.run('asked.length')>0&&(L.length===0||L.some(v=>v.hero==='slayer')),L);}

// ── 걷는 소환 영웅: 2D 몸은 블링크로만 옮기므로(R1374) 걷는 동안 떠난 자리에 서 있다. 발밑 고리·이름표도 그 몸을 따라야 한다(전에는 고리만 2칸까지 먼저 미끄러져 갔다) ──
{const track=g=>{g.run(`var spots=[];{const e0=ctx.ellipse,s0=ctx.scope,r0=readyImage;readyImage=p=>HERO.test(p)?r0(p):null;/* 헌터 고리는 대신 그림(타원)으로 자리를 잰다 */ctx.ellipse=(x,y,...r)=>{spots.push([x,y]);return e0(x,y,...r);};ctx.scope=(o,f)=>{if(o&&/ring|foot|tag|gate/.test(String(o.id)))spots.push([(o.x-o.y)*34+480,(o.x+o.y)*17]);return s0(o,f);};}`);
  return ()=>JSON.parse(g.run(`(()=>{const o=[];for(const p of room.props.slice()){if(p.r952Form||p.r952Fx)continue;bodies.length=0;spots.length=0;drawProp(p);const b=bodies.at(-1);if(!b||!spots.length)continue;const q=project(b.x,b.y),u=p.r949Ref||p.r1157Ref||p.r952Unit;o.push({hero:b.hero,off:Math.max(...spots.map(v=>Math.abs(v[0]-q.x))),lag:Math.hypot(u.x-b.x,u.y-b.y)});}return JSON.stringify(o);})()`));};
 const go=(g,n)=>{const look=track(g),L=[];for(let i=0;i<n;i++){g.run('me.x+=.15');g.step(1);/* 주인이 걸어가면 소환 영웅이 따라 걷는다 */L.push(...look());}return {n:L.length,lag:Math.max(0,...L.map(v=>v.lag)),off:Math.max(0,...L.map(v=>v.off))};};
 const all=g=>g.run(`for(const id of IDS)for(const p of heroPaths(id))arrived.add(p)`);
 for(const [nm,mk] of [['EGO',()=>{const g=env('hwando','ego-summon-r1157.js',{ego:true}),E=g.__STORYWORLD_EGO_SUMMON_R1157__;all(g);g.run('room.enemies[0].x=90');E.qaRandom(()=>.5);E.qaSummon();return g;}],
  ['윤서하',()=>{const g=env('seoha','seoha-epoch-r949.js',{list:SEVEN});all(g);call(g);g.run('room.enemies[0].x=90');return g;}],
  ['헌터',()=>{const g=env('hunter','hunter-squad-r952.js'),H=g.__STORYWORLD_HUNTER_SQUAD_R952__;all(g);const f=H.qaForce||H.force;if(typeof f==='function')f('call');g.run('player.attackCD=0;basicAttack();room.enemies[0].x=16');return g;}]]){
  const r=go(mk(),60);ok(`${nm}: 걷는 소환 영웅도 고리가 몸 발밑에 붙어 있다`,r.n>0&&r.lag>.3&&r.off<=1.5,r);}
 {/* 분신은 주인 자리에서 나와 걸어간다. 아직 안 보이는 첫 순간(투명도 0)에 선 자리를 기억하면, 2D 몸이 조종 영웅 몸 위에 겹쳐 선 채로 나타난다 */
  const g=env('hunter','hunter-squad-r952.js'),H=g.__STORYWORLD_HUNTER_SQUAD_R952__;all(g);H.force('squad');g.run('player.attackCD=0;basicAttack()');
  const near=()=>JSON.parse(g.run(`(()=>{const o=[];for(const p of room.props.slice()){if(p.r952Form||p.r952Fx)continue;bodies.length=0;drawProp(p);for(const b of bodies)o.push(Math.hypot(b.x-me.x,b.y-me.y));}return JSON.stringify(o);})()`));
  const first=near(),L=[];for(let i=0;i<8;i++){g.step(1);L.push(...near());}ok('헌터: 안 보이는 첫 순간의 자리를 기억해 조종 영웅 몸 위에 겹쳐 서지 않는다',first.length===0&&L.length>0&&Math.min(...L)>.05,{first:first.length,n:L.length,min:Math.min(...L)});}
 const g=env('hwando','ego-summon-r1157.js',{ego:true}),R=g.__STORYWORLD_HERO2D_RULES_R1374__;g.run(`var pb={hero:'neon',x:5,y:5,direction:'left',moving:false,attackAnim:0,skillAnim:0,ultimateAnim:0};Object.defineProperty(pb,'r720Ally',{value:true})`);
 const at=()=>{const v=R.stand?.(g.pb);return v?[+v.x.toFixed(2),+v.y.toFixed(2)].join():null;},a0=at();g.run('time+=.05;pb.x=6;pb.moving=true');const a1=at();g.run('time+=.05;pb.x=7.2');const a2=at();g.run('time+=.05;pb.x=7.5');const a3=at();g.run('time+=.2');const a4=at();
 ok('규칙: 걷는 동안은 떠난 자리, 2칸 넘게 벌어지거나 멈추면 새 자리를 답한다',a0==='5,5'&&a1==='5,5'&&a2==='7.2,5'&&a3==='7.2,5'&&a4==='7.5,5',[a0,a1,a2,a3,a4]);
 ok('규칙: 3D 로 그리는 조종 영웅·빈 값에는 제자리를 답하고 몸을 바꾸지 않는다',(()=>{g.run(`window.__STORYWORLD_HWANDO3D_R1302__={on:()=>true,heroes:()=>IDS}`);const v=R.stand?.(g.run('me')),k=g.run('JSON.stringify([pb.x,pb.y,pb.moving,pb.direction])');R.stand?.(g.pb);return v&&v.x===10&&v.y===10&&k===g.run('JSON.stringify([pb.x,pb.y,pb.moving,pb.direction])')&&R.stand(null)===null;})());}
// ── 배치 영웅(R720): 재심사 지적 — 라우렌이 조종 영웅 뒤에 서면 발밑 보라 고리가 조종 영웅 정강이 위로 그려졌다. 고리는 바닥에 눕고, 실제로 그려진 몸 자리를 따라야 한다 ──
{const src=C('hero-defense-r720.js'),at=src.indexOf('function drawAlly(p)'),fn=src.slice(at,src.indexOf('\n// R1148',at));
 const mk=({scope=true,stand=null}={})=>{const rec=[],g={Math,Array,window:{},rec};vm.createContext(g);vm.runInContext(`var own=null,at=null,RING_SECS=4,zoom=1,TILE=34,stats={draws:0,heroDraws:0},fail=e=>{throw e;},fin=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),G=(f,d)=>{try{return f();}catch(_){return d;}};
  var st={slots:[{hero:'lauren'}]},allies=[{x:6,y:5,ringAt:-9,face:null,loadAt:0,prop:null,body:{x:6,y:5}}],P={r720Slot:0};allies[0].prop=P;var heroArt={lauren:{idle:{front:'lauren/idle-front'}}};
  var slotStats=()=>({lv:2,radius:3}),stage=()=>({centre:0,arena:0}),now=()=>9,actorHeight=()=>66,project=(x,y)=>({x:(x-y)*34+480,y:(x+y)*17}),anchorOf=()=>({x:6,y:5}),info=()=>({color:'#b98cff'}),X1153=()=>({deploy:(x,y)=>rec.push({k:'deploy',x,y,own})}),baseOf=h=>h,readyImage=()=>({}),load=()=>{},as=(a,f)=>f(),drawHero=()=>rec.push({k:'body',x:allies[0].body.x,y:allies[0].body.y,own}),formFx=()=>{},allyMark=()=>{},sideOf=()=>null,sideHold=()=>false;
  var ctx={save(){},restore(){},beginPath(){},setLineDash(){},ellipse(x,y){at=[x,y];},fill(){rec.push({k:'ring',x:at[0],y:at[1],own});},stroke(){rec.push({k:'ring',x:at[0],y:at[1],own});},fillRect(){rec.push({k:'level',own});}};`,g);
  if(scope)vm.runInContext('ctx.scope=(o,f)=>{const p=own;own=o;try{return f();}finally{own=p;}}',g);if(stand)g.window.__STORYWORLD_HERO2D_RULES_R1374__={stand:()=>stand};
  vm.runInContext(fn+'\ndrawAlly(P);',g);return {rec,of:k=>rec.filter(r=>r.k===k)};};
 const a=mk(),R=[...a.of('ring'),...a.of('deploy')];ok('배치: 발밑 고리는 바닥에 눕고 배치 영웅 자리에 묶인다(앞에 선 조종 영웅 정강이를 덮지 않게)',R.length===3&&R.every(r=>r.own&&r.own.groundAligned===true&&r.own.kind==='contact'&&r.own.x===6&&r.own.y===5),R);
 ok('배치: 몸과 레벨 눈금은 바닥에 눕히지 않고, 고리가 몸보다 먼저다',a.of('body').length===1&&!a.of('body')[0].own&&a.of('level').length===4&&a.of('level').every(r=>!r.own)&&a.rec.findIndex(r=>r.k==='body')>=3,a.rec);
 const m=mk({stand:{x:5,y:5}}),q=[...m.of('ring'),...m.of('deploy')];ok('배치: 몸이 떠난 자리에 서 있으면 고리도 그 자리에 있다',q.length===3&&q.every(r=>r.x===480&&r.y===170&&r.own&&r.own.x===5&&r.own.y===5),q);
 const n=mk({scope:false});ok('배치: 묶음 기능이 없는 옛 그리기에서도 고리와 몸이 그대로 나온다',n.of('ring').length===2&&n.of('deploy').length===1&&n.of('body').length===1,n.rec);}
console.log(`${pass}/${pass+fail}`);process.exit(fail?1:0);
