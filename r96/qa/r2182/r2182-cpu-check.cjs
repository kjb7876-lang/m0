// R2182 맘몬 지역 보스에게 걸려 있던 예외 풀기 — 다른 보스와 같은 낙인·전투 자리·지역 기술·재해·타격 그림·전투 문장, 그리고 등장 장면. CPU 검사, 화면 검증 아님.
//  근거: 사용자 2026-12-24 12:32Z "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게".
//  바꾸지 않는 것: 다른 보스의 규칙, 피해·체력 숫자(낙인은 모든 보스에게 쓰는 초당 6%·6초·체력 1 바닥 그대로), 정본 문장.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
let pass=0,fail=0;const ok=(n,c,d)=>{if(c){pass++;console.log('ok  ',n);}else{fail++;console.log('FAIL',n,d===undefined?'':' → '+JSON.stringify(d).slice(0,400));}},part=(n,f)=>{try{f();}catch(e){fail++;console.log('FAIL',n,' → '+String(e&&e.message||e).slice(0,300));}};
const FILES=['boss-unique-r1358.js','boss-cinematic-r568.js','boss-arena-r431.js','theme-fx-r430.js','disaster-r330.js','fx-more-r438.js','battle-beats-r450.js','boss-identity-r1346.js'];
for(const f of FILES)ok(f+' 배포 사본이 같다',C(f)===RT(f));
const flat=s=>String(s).replace(/\s*\n\s*/g,' ');
// ---- ① 낙인(R1358) ----
part('낙인',()=>{
 const mk=()=>{const player={x:10,y:10,hp:1000,invincible:0,guard:false,parry:0,shield:0},ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true;}});ctx.scope=(q,f)=>f();
  const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},time:0,started:true,loading:false,modal:false,storyScene:null,player,ctx,room:{id:'ep1b06',enemies:[]},effects:[],project:(x,y)=>({x,y}),readyImage:p=>({image:{src:p}}),ensureImages:()=>Promise.resolve(),blocked:()=>false,maxHP:()=>1000,floatText(){},toast(){},
   hurt(d,s){if(player.invincible>0)return'invulnerable';if(player.guard&&player.parry>0)return'parried';player.hp-=d*.4;player.invincible=.3;return'hit';},drawEffect(){},tick(dt){player.invincible=Math.max(0,player.invincible-dt);},settings:{},console};
  sb.window.window=sb.window;vm.createContext(sb);for(const f of ['boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js'])vm.runInContext(C(f),sb);return {sb,player,U:sb.window.__STORYWORLD_BOSS_UNIQUE_R1358__,A:sb.window.__STORYWORLD_BOSS_IDENTITY_R1346__,run:(s,dt=1/30)=>{for(let i=0;i<Math.round(s/dt);i++){sb.time+=dt;sb.tick(dt);}}};};
 const E=id=>({id:'E-'+id,nativeId:id,boss:!/^mb-/.test(id),midboss:/^mb-/.test(id),hp:1000,maxHp:1000,spawnState:'active',x:13,y:12});
 for(const [id,kind] of [['b06-boss','r1263-greed'],['b06b-boss','r1346-signature'],['mb-ep1b06','r1346-signature'],['mb-ep1b06b','r1346-signature']]){
  let S=mk();S.sb.hurt(10,{kind,source:E(id)});ok(id+' 고유 스킬에 맞으면 낙인이 붙는다',!!S.U.state());const h=S.player.hp;S.run(1);ok(id+' 낙인은 다른 보스와 같은 초당 6%',Math.abs(h-S.player.hp-60)<1.5,h-S.player.hp);
  S=mk();S.sb.hurt(10,{kind,source:E(id)});S.player.hp=20;S.run(3);ok(id+' 낙인만으로는 체력 1 아래로 안 떨어진다',S.player.hp>=1&&S.player.hp<=1.0001,S.player.hp);
  S=mk();S.sb.hurt(10,{kind,source:E(id)});S.run(.5);S.player.guard=true;S.run(.05);ok(id+' 공명 방어로 풀린다',!S.U.state());
  S=mk();S.player.guard=true;S.player.parry=.2;S.sb.hurt(10,{kind,source:E(id)});ok(id+' 패링하면 안 붙는다',!S.U.state());
  S=mk();S.sb.hurt(10,{kind:'melee',source:E(id)});ok(id+' 보통 공격에는 안 붙는다',!S.U.state());}
 const S=mk();ok('제외 목록이 비었다',(S.U.mammon||[]).length===0,S.U.mammon);
 ok('정식 시트를 끼울 수 있다(소년 맘몬)',S.U.useDots('b06b-boss',{path:'assets/r1358/test.webp',cell:256,n:24,fps:16})===true&&S.A.spec(E('b06b-boss')).sig.dots===true);
 ok('다른 스레드 몫(질투·탐식)은 그대로 건너뛴다',['b03-boss','b04-boss'].every(k=>S.U.skip.includes(k)));});
// ---- ② 보스방 가운데 전투·C 표시 자리에서 나오기(R431), 지역 기술(R430) ----
const arena=(zone,o={})=>{let t=0;const floor=[];for(let y=0;y<40;y++)for(let x=0;x<40;x++)floor.push([x,y]);const player={x:16,y:13,hp:500,invincible:0,invReason:'',guard:false},boss={id:'b1',nativeId:o.nid||'b06-boss',boss:true,hp:1000,maxHp:1000,spawnState:'active',x:16,y:12};
 const room={id:zone,layer:o.layer||'STORY',props:[],enemies:[boss],objective:{x:15,y:13},exploration:{floorCells:floor,worldR74:{doors:[]},entry:{x:30,y:30},worldWardR81:{bossBounds:[6,6,26,20],bossAnchor:{x:16,y:13}}}};
 const ctx={save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},ellipse(){},fill(){},drawImage(){},scope(m,r){r();},globalAlpha:1};
 const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},console,Math,JSON,Date,Promise,innerWidth:1280,innerHeight:720,W:1280,H:720,document:{documentElement:{classList:{contains:()=>false}}},effects:[],ctx,TILE:34,zoom:.667,settings:{lowFx:true},layer:o.layer||'STORY',room,player,started:true,loading:false,modal:null,shake:0,projectiles:[],
  project:(x,y)=>({x,y}),readyImage:p=>({image:{src:p}}),ensureImages(){},drawEffect(){},drawEnemy(){},drawProjectile(){},enterRegion(){},guardStart(){},tick(){},moveActor(a,dx,dy){a.x+=dx;a.y+=dy;},moveAI3(e,g){e.lastGoal=g;},blocked:()=>false,maxHP:()=>500,toast(){},actorHeight:()=>44,hurt(){return'hit';},
  summon3(list){for(const e of list){e.x+=3;e.spawnState='summoning';}room.encounterStage='summoning';room.activeEncounter='boss';room.summonClock=.9;return true;}};
 Object.defineProperty(sb,'time',{get:()=>t});sb.window.__STORYWORLD_WORLD_COMBAT_R78__={controlled:()=>true,state:()=>({phase:'boss'})};sb.window.__STORYWORLD_CINEMA_R114__={prefs:()=>({horror:'low'})};
 vm.createContext(sb);vm.runInContext(C('theme-fx-r430.js'),sb);vm.runInContext(C('boss-arena-r431.js'),sb);return {sb,room,boss,player,A:sb.window.__STORYWORLD_THEME_FX_R430__,B:sb.window.__STORYWORLD_BOSS_ARENA_R431__,step:s=>{for(let k=0;k<s/.05;k++){t+=.05;sb.tick();}}};};
part('전투 자리',()=>{
 for(const z of ['ep1b06','ep1b06b','ep1b05']){const g=arena(z),q=g.B.clampGoal(g.boss,{x:16,y:26});ok(z+' 보스는 방 가운데 5칸 안에서 싸운다',Math.abs(Math.hypot(q.x-16,q.y-13)-5)<1e-6,q);}
 for(const z of ['ep1b06','ep1b05']){const g=arena(z);g.boss.spawnState='hidden';g.sb.summon3([g.boss],'boss');ok(z+' 보스는 C 표시 자리에서 바로 나온다',g.boss.x===15&&g.boss.y===13&&g.room.summonClock<=.2,[g.boss.x,g.boss.y,g.room.summonClock]);}
 const d=arena('ep1b06',{layer:'DREAM'});ok('꿈 층은 그대로 건드리지 않는다',d.B.clampGoal(d.boss,{x:16,y:26}).y===26);
 const n=arena('ep1b06');delete n.room.exploration.worldWardR81;ok('보스방 틀이 없으면 건드리지 않는다',n.B.clampGoal(n.boss,{x:16,y:26}).y===26);});
part('지역 기술',()=>{
 const g=arena('ep1b06');ok('맘몬의 금고 = 벽 틈으로 새는 찬바람(정본 "뺨에 서늘한 찬바람")',g.A.skillKind('ep1b06')==='frost',g.A.skillKind('ep1b06'));
 g.step(.1);ok('나오자마자 쓰지는 않는다',g.A.casts().length===0);g.step(6.5);const cs=g.A.casts().filter(c=>c.kind!=='sigil');ok('맘몬도 지역 기술 한두 개, 6초',cs.length>=1&&cs.length<=2&&cs.every(c=>Math.abs(c.end-c.start-6)<1e-6),cs);
 ok('다른 지역은 그대로',g.A.skillKind('ep1b07')==='fireOpen'&&g.A.skillKind('ep1b06b')==='frost'&&g.A.skillKind('kair03')==='rift'&&g.A.skillKind('hub')===null&&g.A.skillKind('dist00')===null);});
// ---- ③ 재해 테마(R330·R1476) ----
part('재해',()=>{
 const mk=store=>{const sb={window:{matchMedia:()=>({matches:false})},document:{createElement:()=>({style:{},appendChild(){},setAttribute(){}}),body:{appendChild(){}},getElementById:()=>null},localStorage:{getItem:k=>store&&k in store?store[k]:null,setItem(){}},console,time:0,hazards:[],effects:[],room:{id:'x',enemies:[]},player:{x:5,y:5,hp:100},settings:{},project:(x,y)=>({x,y}),blocked:()=>false,toast(){},hurt(){},tick(){},drawEffect(){},drawHazard(){},moveActor(){},ctx:{}};
  sb.window.window=sb.window;vm.createContext(sb);for(const f of ['boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js','disaster-r330.js'])vm.runInContext(C(f),sb);return sb;};
 const sb=mk(),D=sb.window.__STORYWORLD_DISASTER_R330__,T=(z,id,name)=>{sb.room={id:z,enemies:[]};return D.themesOf({id:'q-'+id,nativeId:id,name,boss:true,hp:1,maxHp:1});};
 ok('맘몬의 금고 보스 = 정신 재해("언제나 같다는 속임수")',T('ep1b06','b06-boss','회장에게 고용된 총지배인 · 맘몬')[0]==='mind',T('ep1b06','b06-boss','맘몬'));
 ok('산장의 소년 = 정신 재해("산장의 기억")',T('ep1b06b','b06b-boss','소년이 된 총지배인 · 맘몬')[0]==='mind');
 ok('자기 재해는 그대로',(()=>{sb.room={id:'ep1b06',enemies:[]};const a=D.kindOf({id:'1',nativeId:'b06-boss',boss:true,hp:1});sb.room={id:'ep1b06b',enemies:[]};const b=D.kindOf({id:'2',nativeId:'b06b-boss',boss:true,hp:1});return a==='bomb'&&b==='blizzard';})());
 ok('다른 지역은 그대로',T('last305','l305-boss','고블린 추장').length===0&&T('kair05','x','대수문장 01')[0]==='time'&&T('ep1a08','x','집도의')[0]==='ward');
 const off=mk({'storyworld.r1476.themes':'0'});off.room={id:'ep1b06',enemies:[]};ok('끄면 테마 없음',off.window.__STORYWORLD_DISASTER_R330__.themesOf({id:'q',nativeId:'b06-boss',boss:true,hp:1}).length===0);});
// ---- ④ 보스 타격·광폭화 그림(R438) ----
part('타격 그림',()=>{let t=0;const boss={id:'b',nativeId:'b06-boss',boss:true,hp:100,x:10,y:10},ctx={save(){},restore(){},translate(){},scale(){},rotate(){},drawImage(){},scope(m,r){r();},globalAlpha:1};
 const sb={window:{__STORYWORLD_BOSS_FX_R105__:{palOf:()=>({elem:'shock'})}},localStorage:{getItem:()=>null,setItem(){}},console,Math,JSON,Date,Promise,effects:[],ctx,TILE:34,zoom:1,settings:{},loading:false,room:{id:'ep1b06',enemies:[boss]},player:{x:11,y:11,hp:50,shield:0,invincible:0,hero:'gunner'},maxHP:()=>100,project:(x,y)=>({x,y}),readyImage:p=>({image:{src:p}}),ensureImages(){},drawEffect(){},tick(){},enterRegion:async()=>{},hurt:(v,s)=>s?.res||'hit'};
 Object.defineProperty(sb,'time',{get:()=>t});vm.runInNewContext(C('fx-more-r438.js'),sb);const A=sb.window.__STORYWORLD_FX_MORE_R438__,n=()=>A.inspect().stats.plays['enemy-shockwave']||0,step=d=>{t+=d;sb.tick();};step(.1);step(1.2);
 sb.hurt(5,boss);ok('맘몬의 근접 공격에 맞으면 충격파',n()===1,n());step(1);sb.hurt(5,{...boss,res:'parried'});ok('패링하면 없음',n()===1);step(1);boss.r205Enraged={at:t};step(.1);ok('광폭화 순간 큰 충격파 한 번',n()===2,n());step(.1);ok('광폭화 충격파는 되풀이하지 않음',n()===2);});
// ---- ⑤ 전투 문장(R450)과 ⑥ 등장 장면(R568) ----
const fakeCtx=()=>{const calls=[];return new Proxy({calls,canvas:{width:1280,height:720}},{get(t,k){if(k in t)return t[k];if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});if(k==='measureText')return s=>({width:String(s).length*10});if(k==='getImageData')return undefined;return(...a)=>{calls.push([k,a,t.globalAlpha]);};},set(t,k,v){t[k]=v;return true;}});};
const el=tag=>{const n={tag,style:{},children:[],dataset:{},classList:{add(){},remove(){},contains(){return false;}},setAttribute(){},appendChild(c){this.children.push(c);return c;},remove(){},addEventListener(){},getContext(){return n.ctx||(n.ctx=fakeCtx());},isConnected:true,width:1280,height:720};return n;};
const cine=(zone,nid,o={})=>{const nodes=[],store=new Map(),g={localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},document:{createElement:t=>{const n=el(t);nodes.push(n);return n;},getElementById:()=>null,head:el('head'),body:el('body'),querySelectorAll:()=>[]},navigator:{webdriver:false},matchMedia:()=>({matches:false}),performance:{now:()=>g.__now},__now:0,console,nodes,store,innerWidth:o.w||1280,innerHeight:o.h||720,devicePixelRatio:1,location:{search:''},requestAnimationFrame:f=>{g.__raf.push(f);return 1;},cancelAnimationFrame(){},__raf:[],setTimeout:(f,m)=>{g.__to.push(f);return 1;},clearTimeout(){},__to:[],addEventListener(){},removeEventListener(){}};
 g.window=g;vm.createContext(g);for(const f of ['story-canon-r106-data.js','battle-beats-r450.js','mob-dir-art-r1377-data.js','mob-2d-r1395-data.js','sin-skills-r1263.js'])vm.runInContext(C(f),g);
 vm.runInContext(`var time=0,started=true,loading=false,modal=null,storyScene=null,layer="STORY",ticks=0,player={x:10,y:10,hp:100,hero:"hwando",direction:"right"},heroArt={hwando:{awakening:"hero.png",idle:{right:"r",back:"b"}}},regionById={ep1b06:{title:"맘몬의 금고",chapter:"제2부"},ep1b06b:{title:"눈보라 속의 소년",chapter:"제2부"}},keys=new Set(),asked=[],deny=${!!o.deny};
  function readyImage(p){if(deny&&/r1395/.test(p))return null;const m=/(\\d+)\\.webp$/.exec(p),s=/r1395/.test(p);return{image:{path:p,naturalWidth:s?512*m[1]:672,naturalHeight:s?512:384,width:s?512*m[1]:672,height:s?512:384},crop:{x:0,y:0,w:s?512*m[1]:672,h:s?512:384}}}
  function ensureImages(ps){asked.push(...ps);return Promise.resolve();}function project(x,y){return{x:640,y:360}}
  var boss={nativeId:${JSON.stringify(nid)},name:"총지배인 · 맘몬",boss:true,hp:1000,maxHp:1000,spawnState:"active",x:14,y:10,path:"boss.webp"},room={id:${JSON.stringify(zone)},layer:"STORY",engaged:false,enemies:[boss]};function tick(dt){ticks++;time+=dt;}`,g);
 vm.runInContext(C('boss-cinematic-r568.js'),g);g.A=g.__STORYWORLD_BOSS_CINEMATIC_R568__;g.step=(n=1)=>{for(let i=0;i<n;i++){g.__now+=1000/60;vm.runInContext('tick(1/60)',g);for(const f of g.__raf.splice(0))f(g.__now);}};g.fight=()=>vm.runInContext('room.engaged=true',g);return g;};
const MAM=[['ep1b06','b06-boss'],['ep1b06b','b06b-boss']];
part('전투 문장',()=>{const g=cine('ep1b06','b06-boss'),B=g.__STORYWORLD_BATTLE_BEATS_R450__,all=B.resolveAll(),Z=g.__STORYWORLD_STORY_CANON_R106__.zones;
 for(const [z,id] of MAM){const rows=all.filter(r=>r.zone===z||r[0]===z);ok(z+' 전투 문장이 있다',rows.length>=1,rows.length);ok(z+' 문장은 정본 그대로',rows.length>0&&rows.every(r=>Z[z].blocks.some(b=>b.paras.some(p=>flat(p).includes(r.text)))));
  const cap=g.A.caption(z,id);ok(z+' 등장 장면 자막은 정본 그대로이고 전투 문장과 다르다',!!cap&&Z[z].blocks.some(b=>b.paras.some(p=>flat(p).includes(cap)))&&rows.every(r=>r.text!==cap),cap);
  const w={};vm.runInNewContext(C('boss-gimmick-data-r1640.js'),{window:w,globalThis:w,console});const D=JSON.stringify(w.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__?.ROWS?.[z]??w.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__??'');const needles=(C('boss-gimmick-data-r1640.js').match(new RegExp('^ '+z+':row\\(.*$','m'))||[''])[0].match(/'[^']*'/g)||[];
  ok(z+' 보스전 단계 문장(R1641)과도 겹치지 않는다',!!cap&&needles.length>4&&!needles.some(n=>{const s=n.slice(1,-1);return s.length>6&&(cap.includes(s)||rows.some(r=>r.text.includes(s)));}),needles);}});
part('등장 장면',()=>{
 for(const [z,id] of MAM){let g=cine(z,id);g.step(20);ok(z+' 싸움 전에는 안 나온다',!g.A.inspect().active);g.fight();g.step(3);ok(z+' 싸움이 열리면 등장 장면',g.A.inspect().active&&g.A.inspect().key===z+'|'+id);
  const t0=g.ticks;g.step(30);ok(z+' 장면 동안 게임 시간이 멈춘다',g.ticks===t0);g.step(Math.ceil(g.A.duration*60)+90);for(const f of g.__to.splice(0))f();ok(z+' 저절로 끝나고 오류 없음',!g.A.inspect().active&&g.A.inspect().stats.errors===0,g.A.inspect().lastError);
  vm.runInContext('room.engaged=false',g);g.step(3);g.fight();g.step(3);ok(z+' 한 번만 나온다',!g.A.inspect().active);
  ok(z+' 싸움에서 보는 새 그림을 쓴다(예전 그림 아님)',g.asked.some(p=>/r1395\/01[35]-mammon/.test(String(p))),[...new Set(g.asked)]);
  ok(z+' 겹쳐 보이는 형상의 그림도 미리 받는다',g.asked.some(p=>z==='ep1b06'?/r1395\/072-ep1b06-stuffed-fox-demon/.test(String(p)):/r1395\/013-mammon-adult/.test(String(p))));
  g=cine(z,id,{deny:true});g.fight();g.step(3);g.step(Math.ceil(g.A.duration*60)+90);ok(z+' 새 그림을 못 받아도 예전 그림으로 끝까지',!g.A.inspect().active&&g.A.inspect().stats.errors===0,g.A.inspect().lastError);
  for(const [w,h] of [[1280,720],[844,390],[390,844],[1920,1080]])for(const t of [4.5,6.6,7.4,8.4,9.1]){g=cine(z,id,{w,h});g.A.play({force:true,at:t});g.step(2);const cv=g.nodes.find(n=>n.id==='r568c'),W=cv.width,H=cv.height,bar=H*.115,tol=Math.max(3,H*.02);
   const d=cv.ctx.calls.filter(([k,a])=>k==='drawImage'&&a.length===9).map(([,a])=>a.slice(5)),bad=d.filter(([x,y,q,r])=>x<-tol||x+q>W+tol||y<bar-tol||y+r>H-bar+tol);ok(`${z} ${w}x${h} ${t}초: 그림이 안 잘린다(${d.length})`,d.length>0&&!bad.length,bad.map(b=>b.map(Math.round)));}
  // 겹쳐 보임: 드러난 뒤에만 형상이 겹친다
  const count=t=>{const q=cine(z,id);q.A.play({force:true,at:t});q.step(2);return q.nodes.find(n=>n.id==='r568c').ctx.calls.filter(([k,a])=>k==='drawImage'&&a.length===9).length;};ok(z+' 드러난 뒤 형상이 겹친다',count(8.4)>count(6.8),[count(6.8),count(8.4)]);}
 const g=cine('ep1b07','b07-boss');g.fight();g.step(5);ok('표에 없는 보스는 그대로 안 나온다',!g.A.inspect().active);
 ok('루시퍼 장면은 그대로(형상 겹침 없음)',(()=>{const r=g.A.TABLE.find(r=>r.zone==='ep1a11');return r&&r.enemy==='a11-boss'&&!r.ghost&&!r.pose;})());});
{ // 환도 뒷모습 원본에 남은 흰 바탕을 지우는 함수: 바깥과 이어진 새하얀 픽셀만
 const g=cine('ep1b06','b06-boss'),A=g.A,W=24,H=24,mk=()=>{const d=new Uint8ClampedArray(W*H*4),put=(x,y,c,a=255)=>{const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a;},al=(x,y)=>d[(y*W+x)*4+3];return{d,put,al};};
 const q=mk();for(let y=4;y<20;y++)for(let x=4;x<20;x++)q.put(x,y,[255,255,255],x<6||y<6?120:255);for(let y=7;y<17;y++)for(let x=7;x<17;x++)q.put(x,y,[60,50,40]);for(let y=10;y<14;y++)for(let x=10;x<14;x++)q.put(x,y,[255,255,255]);
 const n=A.bleach(q.d,W,H);ok('흰 테가 지워진다',q.al(5,5)===0&&q.al(18,18)===0&&n===256-100,n);ok('안쪽 흰 옷은 남는다',q.al(11,11)===255);ok('몸은 그대로',q.al(8,8)===255);
 const c=mk();for(let y=2;y<20;y++)for(let x=2;x<14;x++)c.put(x,y,[60,50,40]);c.put(20,5,[90,80,70]);c.put(20,6,[90,80,70]);c.put(18,18,[90,80,70],20);ok('떠 있는 작은 조각을 지운다',A.crumbs(c.d,W,H)===2&&c.al(20,5)===0&&c.al(18,18)===0&&c.al(5,5)===255);
 const e=mk();ok('빈 그림도 안전',A.bleach(e.d,W,H)===0&&A.crumbs(e.d,W,H)===0);const one=new Uint8ClampedArray([255,255,255,255]);ok('한 칸짜리 그림도 안전',A.bleach(one,1,1)===1);}
ok('CI 에 연결됐다',/r96\/qa\/r2182\/r2182-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8')));
console.log(`R2182 pass ${pass} fail ${fail}`);process.exit(fail?1:0);
