'use strict';
/* R2950 모든 이야기 보스의 한 대: 몸의 재질마다 다른 벤 자국, 밀리는 몸, 튀는 화면, 맞을 때의 멈칫. 피해·자리·판정은 그대로인지, 다른 모드와 뿌리의 문지기는 건드리지 않는지 함께 본다. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=f=>fs.readFileSync(path.resolve(__dirname,'../../client-source',f),'utf8'),code=src('boss-impact-r2950.js');
let n=0,bad=0;const ok=(v,m)=>{n++;if(!v)bad++;console.log((v?'ok ':'NOT OK ')+m);},near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
function world(o={}){const shoves=[],store={...(o.store||{})},boss={id:'b1',nativeId:'b07-boss',name:o.name||'불을 지른 청소부 · 분노의 귀',boss:true,hp:1000,maxHp:1000,damage:40,x:16,y:13,spawnState:'active',...(o.boss||{})};
 const c={console,Math,Number,String,Object,Array,JSON,Map,Set,WeakMap,WeakSet,Float32Array,Infinity,NaN,isFinite,parseFloat,parseInt,Error,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},navigator:{webdriver:!!o.robot},matchMedia:()=>({matches:false}),
  settings:{reducedMotion:!!o.calm,shake:o.shake!==false,sound:false,volume:0},time:10,started:true,modal:false,loading:false,storyScene:null,zoom:1,zone:'ep1b07',hazards:[],
  player:{x:18,y:15,hp:777,maxHp:777,invincible:0},room:{id:'ep1b07',layer:o.layer||'STORY',enemies:[boss],props:[],...(o.room||{})},eye:[0,0],dts:[]};
 c.window=c;c.globalThis=c;c.addEventListener=()=>{};const live={k1:{eid:'b1',big:null}};
 if(o.first)c.__STORYWORLD_FIRST_BOSS_R2460__={owns:e=>!e||e===boss};if(o.survival)c.__STORYWORLD_SURVIVAL_R600__={active:()=>true};if(o.tower)c.__STORYWORLD_TOWER_R1431__={here:()=>true};if(o.coop)c.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};if(o.cinema)c.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};
 if(o.b3!==false)c.__STORYWORLD_BOSS3D_R1590__={kinds:{k1:'x'},live:k=>live[k]||null,rig:{kind:()=>({fit:o.fit||2.2})},shove:(...a)=>{shoves.push(a);if(o.boom)throw Error('x');return true;}};
 vm.createContext(c);vm.runInContext(`function hurt(d,s){if(globalThis.guard)return guard;const v=Math.min(d,player.hp);player.hp-=v;return'hit';}
 function tick(dt){dts.push(dt);time+=dt;for(const h of hazards)h.age+=dt;cameraTick();} function cameraTick(){eye=[player.x,player.y];}
 function hitEnemy(e,v,s){if(!(e.hp>0))return false;e.hp-=v;return true;}`,c);vm.runInContext(code,c);
 const F=c.__STORYWORLD_BOSS_IMPACT_R2950__;F.install();const run=(s,f)=>{for(let i=0,k=Math.round(s*60);i<k;i++){vm.runInContext('tick(1/60)',c);if(f)f();}return F.inspect();},call=(name,...a)=>{c.__a=a;return vm.runInContext(name+'(...__a)',c);};
 const w={c,F,boss,run,call,shoves,store,live,off:()=>[c.eye[0]-c.player.x,c.eye[1]-c.player.y],S:()=>F.inspect()};run(.5);return w;}
const cut=(w,v=1,q={},e=w.boss)=>w.call('hitEnemy',e,v,q),peak=(w,s=.3)=>{let m=[0,0,0];w.run(s,()=>{const[x,y]=w.off(),d=Math.hypot(x,y);if(d>m[0])m=[d,x/d,y/d];});return m;},D=-1/Math.SQRT2;

// ── 재질 표 ──
const {pure}=world().F,mat=pure.matOf,M=pure.MATS;
{const names=[];for(const f of['boss3d-atelier-r1590.js','boss3d-kinds-a.js','boss3d-kinds-b.js','boss3d-kinds-c.js','boss3d-kinds-d.js','boss3d-kinds-e.js'])for(const m of src(f).matchAll(/^\s*[A-Za-z0-9_]+:\{name:'([^']+)'/gm))names.push(m[1]);
 const set=[...new Set(names)],miss=set.filter(v=>!pure.known(v)&&!/^(페르소나|미카엘라|백색 사수|타락천사)/.test(v));ok(set.length>=80,'새 3D 보스 이름을 모두 읽었다('+set.length+')');ok(!miss.length,'표에 없는 보스가 없다'+(miss.length?': '+miss.join(', '):''));
 for(const[a,b]of[['불을 지른 청소부 · 분노의 귀','flesh'],['나태에 잠식된 남자','flesh'],['사이보그 회장 · 생체 부트로더','metal'],['호텔 화염기사','ember'],['발록 · 지옥의 문지기','ember'],['소환진 검은기둥','ember'],['오만의 폐허핵','stone'],['금이 간 비교잔영','glass'],['초천사의 웃는 가면','glass'],['불면귀','shade'],['숨이 끊긴 전령의 그림자','shade'],['겨울숲 가시파수','bark'],['상위수문장 55','glass'],['상위수문장 60','stone'],['대수문장 01','metal']])ok(mat(a)===b,a+' → '+b+(mat(a)===b?'':' (지금 '+mat(a)+')'));
 ok(mat('이름 모를 것')==='shade'&&mat('')==='shade'&&mat(undefined)==='shade','모르는 이름은 피가 아닌 그림자로');
 ok(new Set(Object.values(M).map(v=>v.src)).size===7&&Object.values(M).every(v=>fs.existsSync(path.resolve(__dirname,'../../runtime-text',v.src))),'일곱 재질마다 제 그림이 있다');
 ok(Object.values(M).every(v=>v.push>=.5&&v.push<=1.3&&v.freeze>=.7&&v.freeze<=1.3&&v.cam>=.8&&v.cam<=1.2),'재질의 무게 차이는 좁은 폭 안');}
// ── 벤 몸 ──
{const w=world();ok(peak(w)[0]<1e-3,'가만히 있으면 화면은 그대로');const h=w.boss.hp;let last=0;for(let k=0;k<5;k++){cut(w);const p=peak(w,.4);if(k===0){ok(p[0]>.03&&p[0]<.2,'첫 칼에 화면이 조금 밀린다('+p[0].toFixed(3)+'칸)');ok(p[1]<-.6&&p[2]<-.6,'칼이 간 쪽으로');}last=p[0];}const q=w.shoves;
 ok(q.length===5&&q.every(a=>a[0]===w.boss&&near(a[1],D,1e-3)&&near(a[2],D,1e-3)),'한 칼에 한 번, 영웅에게서 멀어지는 쪽으로 민다');ok(q.every((a,i)=>a[3]>0&&a[3]<=2&&a[4]>=.02&&a[4]<=.15&&(!i||a[3]>=q[i-1][3])),'이어 벨수록 세게('+q.map(a=>a[3].toFixed(2)).join(', ')+')');
 ok(last>.1,'다섯째는 깊은 한 칼('+last.toFixed(3)+'칸)');ok(w.boss.hp===h-5&&w.boss.x===16&&w.boss.y===13&&w.c.player.x===18&&w.c.player.y===15&&w.c.player.hp===777,'피해와 두 자리는 그대로');ok(w.S().stats.cuts===5&&w.S().stats.deep===1&&w.S().mat==='flesh','센 값: 다섯 칼에 깊은 칼 하나');ok(peak(w,.2)[0]<.01,'화면은 곧 제자리');}
{const w=world();w.c.dts.length=0;for(let k=0;k<4;k++){cut(w);w.run(.3);}ok(w.c.dts.every(v=>near(v,1/60)),'앞 네 칼은 게임 시간을 늦추지 않는다');cut(w);w.run(.3);const s=w.c.dts.filter(v=>v<1/60-1e-6).length;ok(s>=3&&s<=6,'깊은 한 칼만 잠깐 멈칫('+s+'장면)');}
{const w=world();cut(w);cut(w);cut(w);ok(w.shoves.length===1,'같은 순간의 여러 피해는 한 번');w.run(1);cut(w,1,{friendly:false});ok(w.shoves.length===1,'적끼리 준 피해는 아니다');cut(w,0);ok(w.shoves.length===1,'피해가 0 이면 아니다');w.boss.hp=1;cut(w,5);ok(w.shoves.length===1,'쓰러진 순간은 처치 연출에 맡긴다');}
{const w=world();cut(w);w.run(2);for(let k=0;k<4;k++){cut(w);w.run(.2);}ok(w.S().stats.deep===0,'1.5초 넘게 쉬면 처음부터 다시 센다');}
{const w=world();w.c.player.skillAnim=1;cut(w);ok(w.S().stats.deep===1,'기술은 첫 대부터 깊다');w.run(.2);cut(w);ok(w.S().stats.deep===1,'이어지는 기술 피해는 .6초에 한 번만');}
{const w=world();w.live.k1.big={clip:'intro'};cut(w);w.run(.1);ok(w.shoves.length===0&&w.S().stats.cuts===1&&w.S().gashes>0,'큰 동작 중에는 밀지 않고 자국만 남긴다');}
for(const v of['소환진 검은기둥','칩 제단 방화벽','코어 아래의 검은 뿌리','적그리스도 배양좌']){const w=world({name:v});cut(w);ok(w.shoves.length===0&&w.S().stats.cuts===1,'바닥에 붙은 보스는 밀지 않는다: '+v);}
{const a=world({name:'오만의 폐허핵'}),b=world({name:'발록 · 지옥의 문지기'});cut(a);cut(b);ok(near(a.shoves[0][3]*2/M.stone.push,b.shoves[0][3]/M.ember.push,1e-6),'떠 있는 핵은 절반');}
{const w=world({boom:true});cut(w);ok(w.boss.hp===999&&w.S().stats.errors<=1,'보스 3D 가 실패해도 피해는 그대로');}
{const w=world({b3:false});cut(w);ok(w.boss.hp===999&&w.S().stats.errors===0&&w.S().gashes===1&&peak(w)[0]>.03,'2D 보스도 자국과 화면은 있다');}
{const w=world();const a={id:'m',name:'졸개',hp:50,maxHp:50,x:15,y:13,spawnState:'active'},s={...w.boss,id:'c1',r61Clone:true};w.c.room.enemies.push(a,s);cut(w,1,{},a);cut(w,1,{},s);ok(w.S().stats.cuts===0,'일반 몹과 분신에는 쓰지 않는다');const m={...a,id:'mm',midboss:true};w.c.room.enemies.push(m);cut(w,1,{},m);ok(w.S().stats.cuts===1,'중간보스에는 쓴다');}
{const w=world({name:'상위수문장 55',boss:{boss:false,nativeId:'kair-elite-55'}});cut(w);ok(w.S().stats.cuts===0,'정예 몹에는 쓰지 않는다');const v=world({name:'상위수문장 55',boss:{boss:false,nativeId:'kair-elite-55'}});v.live.k1.eid='b1';v.c.__STORYWORLD_BOSS3D_R1590__={...v.c.__STORYWORLD_BOSS3D_R1590__,takes:e=>e===v.boss};cut(v);v.run(.1);ok(v.S().stats.cuts===1&&v.S().mat==='glass','새 3D 보스 표에 있는 정예 수문장은 보스로 본다');v.run(3);ok(v.c.zoom>1.1,'그 수문장 앞에서도 화면이 가까워진다');}
// ── 맞은 영웅 ──
{const w=world();w.run(1);w.c.dts.length=0;w.call('hurt',60,{source:w.boss});ok(w.c.player.hp===717,'받는 피해는 그대로');const p=peak(w,.4),i=w.c.dts.findIndex(v=>v<1/60-1e-6),s=w.c.dts.filter(v=>v<1/60-1e-6).length;ok(p[0]>.1&&p[1]>.6&&p[2]>.6,'화면이 맞은 쪽으로 밀린다('+p[0].toFixed(3)+'칸)');ok(i>=3&&i<=5&&s>=4&&s<=7,'몸이 밀리기 시작한 뒤에 멈칫('+i+'째부터 '+s+'장면)');}
{const w=world();for(const q of[{},{r330:true,source:w.boss},{source:{id:'x'}}])w.call('hurt',60,q);w.call('hurt',2,{source:w.boss});ok(w.S().stats.wounds===0,'재해·다른 적·작은 피해에는 쉰다');w.c.guard='parried';w.call('hurt',60,{source:w.boss});ok(w.S().stats.wounds===0,'막은 공격에도 쉰다');w.c.guard=null;w.call('hurt',60,{owner:'b1'});w.call('hurt',60,{owner:'b1'});ok(w.S().stats.wounds===1,'이어 맞아도 한 번');}
// ── 보스가 내려칠 때 ──
{const w=world();const h={owner:'b1',warning:.5,age:0,x:17,y:14};w.c.hazards.push(h,{owner:'zz',warning:.5,age:0,x:1,y:1},{owner:'b1',r330:true,warning:.5,age:0,x:1,y:1});w.run(.4);ok(w.S().stats.slams===0,'예고 동안은 조용하다');const p=peak(w,.4);ok(w.S().stats.slams===1&&p[0]>.02,'떨어지는 때 한 번 눌린다('+p[0].toFixed(3)+'칸)');w.boss.attack={committed:true};w.run(.5);ok(w.S().stats.slams===2,'평타가 나가는 때도 한 번');w.boss.attack=null;w.c.hazards.length=0;w.run(.2);ok(w.S().stats.slams===2,'끝나면 멎는다');}
// ── 가까운 카메라 ──
{const w=world(),z=()=>w.c.zoom,far=()=>{w.c.player.x=30;w.c.player.y=28;};w.run(3);ok(near(z(),pure.RULE.near.z,.01),'보스와 겨루는 동안 화면이 가까워진다('+z().toFixed(3)+')');ok(z()>=1.1&&z()<=1.25,'너무 가깝지는 않다');
 let jump=0,last=z();far();w.run(3,()=>{jump=Math.max(jump,Math.abs(z()-last));last=z();});ok(near(z(),1,.01)&&jump<.012,'멀어지면 천천히 돌아온다(한 장면에 '+jump.toFixed(4)+')');
 w.c.player.x=18;w.c.player.y=15;w.run(3);w.c.zoom=1.5;w.run(.02);ok(near(z(),1.5*pure.RULE.near.z,.02),'다른 파일이 바꾼 확대는 그대로 곱해진다('+z().toFixed(3)+')');w.boss.hp=0;w.run(4);ok(near(z(),1.5,.01),'쓰러뜨리면 원래대로');}
{const w=world();w.c.__STORYWORLD_BOSS_GIMMICK_R1640__={active:()=>({e:w.boss})};w.run(3);ok(near(w.c.zoom,1,.01),'기믹이 나오면 넓게 본다');}
{const w=world({fit:3.47}),v=world();w.run(3);v.run(3);ok(w.c.zoom<v.c.zoom&&w.c.zoom>=1,'큰 보스는 덜 가까이('+w.c.zoom.toFixed(3)+')');}
for(const[k,o]of Object.entries({'동작 줄이기':{calm:true},'무한생존':{survival:true},'끔':{store:{'storyworld.r2950.impact':'off'}},'뿌리의 문지기 무대':{first:true}})){const w=world(o);w.run(3);ok(w.c.zoom===1,k+'에서는 확대도 그대로');}
{const w=world();w.run(3);w.F.set(false);w.run(.1);ok(w.c.zoom===1,'끄면 확대가 바로 풀린다');}
// ── 자국의 높이 ──
{const a=world({fit:1.6}),b=world({fit:3.47}),c=world({b3:false});for(const w of[a,b,c])cut(w);ok(a.S().h>=.8&&b.S().h>a.S().h+.4&&b.S().h<=2&&c.S().h>=.9&&c.S().h<=1.4,'큰 몸은 높은 곳을 벤다('+[a,b,c].map(w=>w.S().h.toFixed(2)).join(' / ')+')');}
// ── 쉬는 곳 ──
for(const[k,o]of Object.entries({'무한생존':{survival:true},'생존 방':{room:{survivalR600:{}}},'무한의 탑':{tower:true},'함께하기':{coop:true},'영화 모드':{cinema:true},'뿌리의 문지기 무대':{first:true},'자동 검사 브라우저':{robot:true},'끔':{store:{'storyworld.r2950.impact':'off'}}})){const w=world(o);cut(w);w.call('hurt',60,{source:w.boss});w.run(.1);const s=w.S().stats;ok(w.shoves.length===0&&!s.cuts&&!s.wounds&&w.off().every(v=>v===0),k+'에서는 쉰다');}
{const w=world({robot:true,store:{'storyworld.r2950.impact':'on'}});cut(w);ok(w.S().stats.cuts===1,'자동 검사에서도 on 을 적으면 켜진다');w.F.set(false);w.run(1);cut(w);ok(w.S().stats.cuts===1&&w.store['storyworld.r2950.impact']==='off'&&w.S().gashes===0,'끄면 바로 멎고 저장된다');}
{const w=world({layer:'DREAM'});cut(w);ok(w.S().stats.cuts===1,'사몽의 보스에도 쓴다');}
{const w=world({calm:true});cut(w);ok(peak(w)[0]===0&&w.shoves.length===1,'동작 줄이기: 화면은 그대로');const v=world({shake:false});cut(v);ok(peak(v)[0]===0,'화면 흔들림을 끄면 그대로');}
{const w=world();cut(w);w.c.room={id:'x',layer:'STORY',enemies:[]};w.run(.1);ok(w.S().gashes===0&&w.off().every(v=>v===0),'방을 나가면 자국과 화면이 바로 정리된다');}
// ── 자국의 크기 ──
{const a=world({fit:1.6}),b=world({fit:3.47});cut(a);cut(b);ok(a.S().size<b.S().size&&a.S().size>=1.5&&b.S().size<=3,'몸이 클수록 자국도 크다('+a.S().size.toFixed(2)+' / '+b.S().size.toFixed(2)+')');}
{const F=vm.createContext({window:{},console,Math,Object,JSON,Map,Set,WeakMap,WeakSet,navigator:{},localStorage:{getItem:()=>null}});F.addEventListener=()=>{};F.window.addEventListener=()=>{};vm.runInContext(src('first-boss-stage-r2460.js'),F);const A=F.window.__STORYWORLD_FIRST_BOSS_R2460__.pure,R=A.RULE.blow;
 ok(JSON.stringify(R.freeze)===JSON.stringify(pure.RULE.freeze)&&JSON.stringify(R.push)===JSON.stringify(pure.RULE.push)&&JSON.stringify(R.cam)===JSON.stringify(pure.RULE.cam)&&JSON.stringify(R.hurt)===JSON.stringify(pure.RULE.hurt),'문지기에서 고른 값과 같다');ok([[1,0],[-.6,.8],[0,-1]].every(([x,y])=>near(A.turnOf(x,y),pure.turnOf(x,y))),'자국의 방향 셈도 같다');}
/* R2953 심사에서 받은 다듬을 것 */ok(mat('타락천사 기사')==='metal'&&mat('미카엘라')==='shade'&&mat('백색 사수')==='shade','갑옷 입은 기사는 쇠, 사람과 빛은 그대로');
ok(pure.deepOf(1.6)===.88&&pure.deepOf(2.19)===.88&&pure.deepOf(2.2)===1&&pure.deepOf(2.96)===1&&pure.deepOf(0)===1&&pure.deepOf(undefined)===1,'작은 보스의 깊은 한 칼만 12% 작다');
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
