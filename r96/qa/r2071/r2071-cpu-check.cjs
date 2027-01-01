'use strict';
// R2071 처음 배우는 흐름: 빌드 연결 · 첫 상대 자리 · 안내 순서 · 배우기/물러나기 · 늦추기 한도 · 다시 하는 사람 · 끄기 · 글꼴에 든 글자.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{miss}=require('../r2066/cmap.cjs');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const N='first-duel-r2071.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html')),t=x=>html.indexOf('<script src="./'+x+'"></script>');
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');ok(t(N)>t('first-hud-r2069.js')&&t('first-hud-r2069.js')>0,'index.html: 첫 지역 화면 모듈 다음');
const row=JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files.find(f=>f.path===N);ok(row&&row.sha256===crypto.createHash('sha256').update(src).digest('hex'),'배포 목록의 해시 일치');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r2071/r2071-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const m=miss(path.join(R,'runtime-text/assets/r2066/ink.woff2'),'걷기건너가기베기쏘기막기비키기지금받아쳤다막았다비켰다');ok(!m.length,'붓글씨 글꼴에 안내 글자가 모두 있음',m);
// ── 가짜 게임 ──
function world(o={}){const st={...(o.store||{})},cls=new Set(o.phone?['mobile-live-r63']:[]);
 const X={document:{body:{classList:{contains:c=>cls.has(c)}},getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({})},performance:{now:()=>0},setInterval(){},addEventListener(){},
  localStorage:{getItem:k=>st[k]??null,setItem(k,v){st[k]=String(v);},removeItem(k){delete st[k];},key:i=>Object.keys(st)[i]??null,get length(){return Object.keys(st).length;}},
  layer:'STORY',guide:!!o.guide,auto:!!o.phone,started:true,modal:false,loading:false,settings:{reducedMotion:!!o.calm},time:0,HEROES:{h:{melee:true}},player:{x:0,y:0,hp:100,hero:'h',blinkCD:0,guard:false},room:{id:'hub',enemies:[]},ran:[],
  liveEnemies(){return X.room.enemies.filter(e=>e.hp>0);},findPath:(a,b)=>[{x:b.x,y:b.y}],blocked:()=>false,facing:()=>0,tick(dt){X.ran.push(dt);X.time+=dt;},hurt:()=>X.hurtResult||'blocked',blink(){X.player.blinkCD=1;},newGame(){X.room={id:'hub',enemies:[]};}};
 if(o.duel)X.__STORYWORLD_DUEL_R1685__={state:e=>e.turn||null};X.window=X;vm.createContext(X);vm.runInContext(src,X);X.api=X.__STORYWORLD_FIRST_DUEL_R2071__;X.st=st;X.see=()=>X.api.inspect();return X;}
const mob=(x,y,o={})=>({id:'e'+x+','+y,name:'근위',x,y,homeX:x,homeY:y,hp:785,maxHp:785,damage:6,speed:1,spawnState:'active',ai:'melee',...o}),swing=(left)=>({elapsed:.5-left,shape154:{windup:.5},committed:false});
const squad=()=>[mob(20,0,{squadR373:'q',squadLeaderR373:true}),mob(20,1,{squadR373:'q'}),mob(21,1,{squadR373:'q'}),mob(60,0,{squadR373:'z'})];
const enter=(X,id,list)=>{X.room={id,enemies:list,exploration:{}};};
{const X=world();ok(X.see().installed&&X.see().lastError===null,'게임 함수에 이어짐');X.tick(.016);ok(!X.see().active,'새 게임을 누르기 전에는 쉼');X.newGame();ok(X.see().active&&X.see().want==='walk','새 게임이면 걷기부터');
 for(let i=0;i<20;i++){X.player.x+=.2;X.tick(.016);}ok(X.see().mem.walk===1,'2.5칸 걸으면 배움');const list=squad();X.player.x=0;enter(X,'dist00',list);X.tick(.016);ok(X.see().mem.gate===1,'다음 지역에 들어서면 건너가기를 배움');
 const d=list.find(e=>e.id===X.see().duelist?.id);ok(d&&!d.squadLeaderR373&&Math.abs(d.x-7.7)<.6&&d.homeX===d.x&&d.homeY===d.y&&d.squadR373===null,'첫 상대: 가까운 무리의 보통 근위가 7.7칸 앞에 홀로',d);
 ok(d.hp===785&&d.damage===6&&d.speed===1&&list.length===4,'체력·피해·속도·수는 그대로');ok(list.filter(e=>e!==d).every(e=>e.x===e.homeX&&(e.x>=20)&&e.squadR373),'나머지는 자리도 무리도 그대로');
 ok(d.spawnState==='hidden','지역에 다 들어설 때까지 숨겨 둠');X.room.r170Spread='dist00';X.tick(.016);ok(d.spawnState==='active','들어선 뒤 나타남');
 X.player.x=2;X.tick(.016);ok(X.see().want==='hit','다가가면 베기');d.attack=swing(.4);X.player.x=6.8;ok(X.see().want==='guard','상대가 칼을 들면 막기가 먼저');d.attack=null;ok(X.see().want==='hit','내리면 다시 베기');
 d.hp-=72;X.tick(.016);d.hp-=72;X.tick(.016);ok(!X.see().mem.hit,'두 번으로는 아직');d.hp-=72;X.tick(.016);ok(X.see().mem.hit===1,'세 번 베면 배움');ok(X.see().want==='guard','그다음은 막기');
 d.attack=swing(.2);X.ran.length=0;X.tick(.016);ok(Math.abs(X.ran[0]-.016*.18)<1e-9&&X.see().now,'닿기 직전 .22초는 느리게',X.ran);X.player.guard=true;X.ran.length=0;X.tick(.016);ok(X.ran[0]===.016,'누르면 바로 제 속도');
 X.hurtResult='parried';X.hurt(6,'e');ok(X.see().mem.guard===1,'받아치면 막기를 배움');X.player.guard=false;ok(X.see().want==='dodge','마지막은 비키기');d.attack=swing(.2);X.blink();ok(X.see().mem.dodge===1&&X.see().mem.done===1&&!X.see().active,'휘두를 때 비키면 다 배움');
 X.ran.length=0;X.player.blinkCD=0;X.tick(.016);ok(X.ran[0]===.016,'다 배우면 시간도 건드리지 않음');X.newGame();ok(!X.see().active&&JSON.parse(X.st['storyworld.r2071.learned']).done===1,'배운 사람의 새 게임은 그대로');}
{const X=world();X.newGame();const l=squad();enter(X,'dist00',l);X.tick(.016);const d=l.find(e=>e.id===X.see().duelist.id);X.room.r170Spread='dist00';X.player.x=6.8;X.tick(.016);d.hp=0;d.spawnState='dead';X.room.enemies=l.filter(e=>e!==d);X.tick(.016);ok(X.see().mem.hit===1,'한 번에 쓰러뜨려 목록에서 빠져도 베기를 배움');
 enter(X,'dist01',[mob(7,0)]);X.tick(.016);ok(X.see().active&&X.see().want==='guard','못 배운 막기는 다음 지역에서 이어 배움');ok(X.see().stats.placed===1,'첫 상대는 한 번만 세움');enter(X,'dist03',[mob(7,0)]);X.tick(.016);ok(!X.see().active,'dist03 부터는 더 가르치지 않음');}
{const X=world();X.newGame();const d=mob(1,0);enter(X,'dist01',[d]);let slow=0;for(let i=0;i<4;i++){for(let k=0;k<3;k++){d.attack=d.attack&&k?d.attack:swing(.2);X.ran.length=0;X.tick(.016);if(X.ran[0]<.01)slow++;}d.attack=null;X.tick(.016);}ok(slow===6,'늦추기는 두 번(각 세 장면)만',slow);ok(!X.see().mem.guard,'네 번까지는 기다림');d.attack=swing(.4);X.tick(.016);ok(X.see().mem.guard===1,'다섯 번째에는 물러남');}
{const X=world({calm:true});X.newGame();const d=mob(1,0,{attack:swing(.2)});enter(X,'dist01',[d]);X.tick(.016);ok(X.ran[0]===.016&&X.see().now,'움직임 줄이기: 늦추지 않고 알리기만');}
{const X=world({duel:true});X.newGame();const l=[mob(1,0),mob(1,1,{turn:'wait'}),mob(1,-1,{turn:'wait'}),mob(0,1,{turn:'wait'})];enter(X,'dist01',l);X.tick(.016);l[0].attack=swing(.4);ok(X.see().want==='guard','차례를 기다리는 적(R1685)은 세지 않음');for(const e of l)e.turn='lead';ok(X.see().want!=='guard','셋 넘게 함께 덤비면 막기 안내로 가리지 않음');}
{const X=world({phone:true});X.newGame();X.room.id='dist01';X.room.enemies=[mob(1,0)];X.tick(.016);ok(X.see().want==='dodge','휴대폰: 베기·막기 없이 비키기');X.blink();ok(!X.see().mem.dodge,'상대가 휘두르지 않을 때 비킨 것은 세지 않음');}
{const X=world({guide:true});X.newGame();ok(X.see().want===null,'길잡이면 쉼');}
// R4099: 이야기 자막(R450)이 떠 있는 동안에는 안내가 비킨다. 보스가 나타난 문장과 '닿기 직전에…'가 같은 자리에 겹쳐 둘 다 못 읽었다(거미동굴, 12-31 촬영)
{const X=world();X.newGame();const d=mob(1,0,{attack:swing(.2)}),beat={style:{opacity:'1'}};enter(X,'dist01',[d]);X.document.getElementById=k=>k==='r450Beat'?beat:null;X.ran.length=0;X.tick(.016);ok(X.see().want===null&&X.ran[0]===.016&&!X.see().now,'이야기 자막이 떠 있으면 안내도 늦추기도 쉼',[X.see().want,X.ran]);beat.style.opacity='0';X.ran.length=0;X.tick(.016);ok(X.see().want==='guard'&&X.ran[0]<.01&&X.see().now,'자막이 걷히면 이어서 가르침',[X.see().want,X.ran]);d.attack=swing(.4);beat.style.opacity='1';X.hurtResult='parried';X.player.guard=true;X.hurt(6,'e');ok(X.see().mem.guard===1,'자막 중에 받아쳐도 배운 것으로 셈');}
{const save=JSON.stringify({version:6,progress:{STORY:{hub:true,dist00:true},DREAM:{}}}),X=world({store:{'a.save.slot-r73.2':save}});X.newGame();ok(!X.see().active,'깬 지역이 있는 저장이 있으면 쉼');const Y=world({store:{'a.save.slot-r73.2':JSON.stringify({progress:{STORY:{},DREAM:{}}})}});Y.newGame();ok(Y.see().active,'아무것도 안 깬 저장은 새 플레이어로 봄');}
{const X=world({store:{'storyworld.r2071.duel':'off'}});X.newGame();const l=squad();enter(X,'dist00',l);X.tick(.016);ok(!X.see().active&&l.every(e=>e.squadR373&&e.spawnState==='active'),'끄면 배치도 예전 그대로');}
{const X=world();X.newGame();const l=squad().map(e=>({...e,x:e.x-14,homeX:e.homeX-14}));enter(X,'dist00',l);X.tick(.016);ok(!X.see().duelist&&l.every(e=>e.squadR373),'무리가 이미 코앞이면 떼지 않음');const Z=world();Z.newGame();Z.room={id:'dist00',enemies:squad(),kills:2};Z.tick(.016);ok(!Z.see().duelist,'싸우다 만 지역에서는 떼지 않음');}
{const P=world().api,a=P.along([{x:3,y:0},{x:3,y:4}],{x:0,y:0},5);ok(a.x===3&&a.y===2,'길 따라 재기',a);ok(P.along([{x:1,y:0}],{x:0,y:0},5)===null,'길이 짧으면 없음');}
/* 보스전: 막기·비키기 안내는 7.77초쯤 보이고 물러난다. 배운 것으로 치지는 않아 다음 지역에서 이어 배운다. 보통 적과의 싸움은 그대로 */
{const X=world();X.newGame();const b=mob(1,0,{boss:true});enter(X,'dist00',[b]);X.tick(.016);X.hurt=null;for(let i=0;i<3;i++){b.hp-=30;X.tick(.016);}ok(X.see().want==='guard','보스 앞에서도 막기를 알려 준다');
 const wait=s=>{for(let i=0;i<s*10;i++)X.tick(.1);};wait(7);ok(X.see().want==='guard','7초까지는 보인다');wait(1);ok(X.see().want===null&&!X.see().mem.guard,'그다음엔 물러나고, 배운 것으로 치지 않는다');
 b.attack=swing(.2);X.ran.length=0;X.tick(.016);ok(X.ran[0]===.016&&!X.see().now,'물러난 뒤에는 늦추지도 않는다');b.attack=null;enter(X,'dist01',[mob(1,0)]);X.tick(.016);ok(X.see().want==='guard','다음 지역에서 이어 배운다');wait(12);ok(X.see().want==='guard','보통 적 앞에서는 시간으로 물러나지 않는다');}
console.log(`R2071 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
