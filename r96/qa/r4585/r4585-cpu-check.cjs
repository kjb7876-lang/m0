'use strict';
// R4585 보스에게 졌을 때 왜 졌는지 한 줄 + 쉬움·보통 부활 한 번. 게임 전역을 흉내 낸 작은 세상에서 진짜 파일을 돌린다. 실제 엔진 검사는 r4585-play-check.cjs.
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,500):'');}else console.log('ok  ',m);},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m,[a,b]);
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},N='fall-reason-r4585.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html'));
// ── 0. 연결 ──
ok(src.length>0,'파일이 있다');ok(src&&rd(path.join(R,'runtime-text',N))===src,'사본 같음');
eq(html.split('<script src="./'+N+'"></script>').length-1,1,'스크립트 태그 하나');
{const at=f=>html.indexOf('<script src="./'+f+'"></script>');ok(at(N)>0&&at('cinema-finish-r1008.js')<at(N)&&at(N)<at('death-r151.js'),'영화 모드(R1008) 뒤, 쓰러지는 그림(R151) 앞: 쓰러졌다가 일어선다');}
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'공개판 기대 목록');
{const y=rd(path.join(ROOT,'.github/workflows/pages.yml'));for(const f of ['r4585-cpu-check','r4585-play-check'])ok(y.includes('node r96/qa/r4585/'+f+'.cjs'),'CI 검사 줄 '+f);}
// ── 작은 세상 ──
function world(o={}){const els=new Map(),timers=[],cls=new Set();let acts=[];
 const mk=id=>({id,className:'',textContent:'',children:[],append(...x){this.children.push(...x);},after(x){acts.splice(acts.indexOf(this)+1,0,x);els.set(x.id,x);}});
 const S={console,Math,JSON,Object,Array,Number,String,Map,Set,WeakMap,RegExp,setInterval:f=>{timers.push(f);return 1;},setTimeout:f=>{if(o.slow)o.slow.push(f);else f();return 1;},
  localStorage:{getItem:k=>o.store?.[k]??null},document:{body:{classList:{add:c=>cls.add(c),remove:c=>cls.delete(c)}},getElementById:i=>els.get(i)||null,createElement:()=>mk(''),querySelector:q=>/h2\s*\+\s*p/.test(q)?acts.find(e=>e.id==='text')||null:null,head:{appendChild(){}},documentElement:{appendChild(){}}}};
 S.window=S;vm.createContext(S);
 vm.runInContext(`var started=true,loading=false,modal=false,storyScene=null,time=100,layer='STORY',zone='dist01',panels=0,toasts=[],sounds=[],regionById={dist01:{},hub:{safe:true}};
 var B={id:'e1',nativeId:'mb-dist01',name:'보라검천사',boss:true,hp:600,maxHp:1000,spawnState:'active',damage:20},M={id:'m1',name:'거미',hp:5,maxHp:5,spawnState:'active'};
 var room={id:'dist01',layer:'STORY',difficultyR63:'normal',engaged:true,enemies:[B,M]},world={'STORY:dist01':room};
 var player={hp:100,x:1,y:1,invincible:0,invReason:''};function maxHP(){return 200;}function toast(t,s){toasts.push(t);}function sound(k){sounds.push(k);}function fx(){}
 function showDeath(){panels++;opened();}
 function hurt(d,s){if(player.hp<=0)return 'ignored';if(player.invincible>0)return 'invulnerable';player.hp=Math.max(0,player.hp-d);if(player.hp<=0)showDeath();return 'hit';}`,S);
 S.opened=()=>{els.clear();acts=['title','text','reviveHome'].map(i=>{const e=mk(i);els.set(i,e);return e;});};
 if(o.before)vm.runInContext(o.before,S);if(src)vm.runInContext(src,S);if(o.after)vm.runInContext(o.after,S);
 const run=c=>vm.runInContext(c,S);return{S,run,els,cls,tick:()=>timers.forEach(f=>f()),line:()=>{const e=els.get('fallReasonR4585');return e?[e.textContent,...e.children.map(c=>c.textContent)].filter(Boolean).join(' '):null;}};}
const HARD="room.difficultyR63='hard';";
if(src){
// ── 1. 무엇에 졌나: 실제 게임에서 본 원인(qa/r4585/README)마다 ──
const why=(s,setup='')=>{const w=world();w.run(HARD+setup);w.run('hurt(999,'+s+')');return w.line();};
for(const [name,s,re,setup] of [
 ['돌진','{owner:"e1",ownerId:"e1",hospitalChargeR52:true}',/보라검천사의 돌진.*비켜/],
 ['탄','{owner:"e1",vx:1,vy:0,radius:.2,age:1}',/날아온 공격.*(비켜|막)/],
 ['빛줄기','{type:"beam",owner:"e1",x:1,y:1}',/빛줄기.*옆/],
 ['운석','{type:"meteor-r241",owner:"e1",radius:1,r241Meteor:{}}',/운석/],
 ['재해','{type:"r330-bomb",kind:"bomb",r330:true,radius:1,owner:"e1"}',/폭탄 폭발/,'window.__STORYWORLD_DISASTER_R330__={label:k=>"재해 · "+({bomb:"폭탄 폭발"})[k]};'],
 ['이야기 무늬','{type:"story-pattern",radius:1,owner:"e1",cast150:{name:"낙하 원인역전"}}',/‘낙하 원인역전’/],
 ['고유 기술','{r1346:"k",source:B,enemy:B,kind:"r1346-signature"}',/‘보라검 거미줄 절단’/,'window.__STORYWORLD_BOSS_IDENTITY_R1346__={spec:()=>({sig:{why:"보라검 거미줄 절단"}})};'],
 ['장면 공격','{r1346:"k",r3050:7,source:B,enemy:B,kind:"r3050-scene"}',/‘조여드는 거미줄’/,'window.__STORYWORLD_SCENE_ATTACKS_R3050__={inspect:()=>({now:{id:7,name:"조여드는 거미줄"}})};'],
 ['큰 공격','B',/힘을 모은/,'B.attack={r4093:{move:"crush"}};'],['쓸기','B',/크게 휘두른/,'B.attack={r4093:{move:"sweep"}};'],['두 번','B',/두 번 이어/,'B.attack={r4093:{move:"twin"}};'],['짧은','B',/빠르게/,'B.attack={r4093:{move:"chop"}};'],
 ['보스 몸','B',/보라검천사의 공격.*막/],['곁의 적','M',/거미의 공격.*(보스 곁|먼저)/],
 ['화상','{type:"r431-status",status:"burn",owner:"e1",periodic:true,dot:true}',/화상이 이어져.*벗어나/],['흑염','{type:"r431-status",status:"hellfire",dot:true}',/화상이 이어져/],['중독','{type:"r330-status",status:"poison",r330:true}',/중독이 이어져/],['출혈','{type:"r330-status",status:"bleed",r330:true}',/출혈이 이어져/],
 ['가시','{kind:"thorn-bind-dot",owner:"e1",r87ThornDot:true}',/가시/],['장판','{type:"field",radius:2,owner:"e1"}',/바닥/]])
 {const l=why(s,setup);ok(re.test(l||''),'원인 '+name,l);ok(l&&/쓰러졌습니다\./.test(l)&&(l.match(/니다\.|세요\./g)||[]).length===2&&!/[·—]|undefined|null|NaN|이\(가\)/.test(l)&&l.length<=75,'  짧은 두 문장, 합니다체',l);}
for(const s of ['undefined','null','3','"x"','{}','{owner:"없는적"}','{type:"story-pattern",cast150:{}}','{type:"r330-새것",r330:true}','{type:"r431-status",status:"새것"}']){const l=why(s);ok(l&&/쓰러졌습니다\./.test(l)&&!/undefined|null|‘’/.test(l),'모르는 원인 '+s+' 도 말이 된다',l);}
{const w=world();w.run(HARD+'hurt(20,{type:"meteor-r241",r241Meteor:{}});hurt(999,B)');ok(/공격/.test(w.line())&&!/운석/.test(w.line()),'마지막 한 대를 말한다',w.line());}
/* 엔진(R53)은 한 대의 8할을 3초에 걸쳐 상처로 깎아 showDeath 를 바로 부른다(실제 엔진에서 확인, 2027-01-01) → 그 상처를 낸 공격을 말한다 */
const M0='{type:"meteor-r241",r241Meteor:{}}',BURN='{type:"r431-status",status:"burn",dot:true}';
{const w=world();w.run(HARD+`hurt(20,${M0});player.hp=0;time+=2.9;showDeath()`);ok(/운석/.test(w.line()),'상처로 닳아 쓰러져도 그 상처를 낸 공격을 말한다',w.line());}
{const w=world();w.run(HARD+`hurt(20,${M0});player.hp=0;time+=6;showDeath()`);ok(/상처/.test(w.line())&&!/운석/.test(w.line()),'오래전에 맞은 것은 탓하지 않는다',w.line());}
{const w=world();w.run(HARD+`hurt(60,${M0});time+=1;hurt(2,${BURN});player.hp=0;showDeath()`);ok(/운석/.test(w.line()),'마지막이 작은 화상이어도 가장 아팠던 공격을 말한다',w.line());}
{const w=world();w.run(HARD+`hurt(20,${M0});for(let i=0;i<9;i++){time+=.3;hurt(5,${BURN});}player.hp=0;showDeath()`);ok(/화상/.test(w.line()),'작은 화상도 쌓여 더 아팠으면 화상',w.line());}
{const w=world();w.run(HARD+`player.invincible=1;hurt(90,${M0});player.invincible=0;hurt(999,B)`);ok(!/운석/.test(w.line()),'보호 중에 스친 것은 세지 않는다',w.line());}
{const w=world({before:"{const b=hurt;hurt=function(d,s){return s&&s.par?'parried':b(d,s);};}"});w.run(HARD+"hurt(9999,{type:'meteor-r241',r241Meteor:{},par:1});hurt(200,B)");ok(!/운석/.test(w.line()),'받아친 공격은 탓하지 않는다',w.line());}
{const w=world();w.run(HARD+"B.name='<img src=x>';hurt(999,B)");ok(w.line().includes('<img'),'이름은 글자로만 넣는다(HTML 아님)');ok(!/innerHTML|insertAdjacentHTML/.test(src),'HTML 로 넣지 않는다');}
// 1.5초 뒤에 창이 열리는 진짜 순서(R151)
const LATER="var later=null;{const b=showDeath;showDeath=function(){later=()=>b();};}";
{const w=world({after:LATER});w.run(HARD+'hurt(999,{type:"meteor-r241",r241Meteor:{}})');eq(w.line(),null,'쓰러지는 동안은 창이 없다');w.run('later()');ok(/운석/.test(w.line()),'쓰러지는 그림 뒤에도 원인이 남는다',w.line());w.run('later()');ok(/운석/.test(w.line()),'창을 다시 열어도 같은 글',w.line());}
// 보스전이 아니면 그대로
for(const [m,c] of [['보스와 싸우지 않을 때','room.engaged=false'],['보스가 이미 쓰러졌을 때','B.hp=0'],['분신만 있을 때','B.r61Clone=true']]){const w=world();w.run(c+';hurt(999,M)');eq([w.line(),w.run('panels'),w.run('player.hp')],[null,1,0],m+' 안내도 부활도 없다');}
// ── 2. 부활 ──
const die=w=>w.run('player.invincible=0;hurt(999,B)');
for(const [t,hp] of [['easy',100],['normal',70]]){const w=world();w.run(`room.difficultyR63='${t}'`);die(w);eq([w.run('player.hp'),w.run('panels')],[hp,0],t+' 한 번 일어선다');ok(w.run('player.invincible')>=2&&w.run('player.invincible')<=3,'잠깐 보호');ok(/^다시 일어섰습니다\. 이 싸움에서는 한 번뿐입니다\. /.test(w.run('toasts.at(-1)'))&&/막/.test(w.run('toasts.at(-1)')),'한 번뿐임과 피하는 법을 알린다',w.run('toasts'));eq(w.run('B.hp'),600,'보스 체력은 그대로');
 die(w);eq([w.run('player.hp'),w.run('panels')],[0,1],'같은 싸움에서 두 번째는 진다');ok(w.line(),'그때는 이유가 창에 나온다');}
for(const t of ['hard','hell','nightmare',undefined]){const w=world();w.run(`room.difficultyR63=${JSON.stringify(t)}`);die(w);eq([w.run('player.hp'),w.run('panels')],[0,1],t+' 부활 없음');ok(w.line(),'  이유는 나온다');}
{const w=world({after:LATER});die(w);eq(w.run('player.hp'),0,'먼저 쓰러지고');w.run('later()');eq([w.run('player.hp'),w.run('panels')],[70,0],'그다음 일어선다');}
{const slow=[],w=world({slow});die(w);w.run("toast('기믹 하나',3);toast('기믹 둘',3)");ok(w.run('toasts.length')===1&&/한 번뿐/.test(w.run('toasts[0]')),'일어선 안내를 다른 알림이 곧바로 덮지 않는다',w.run('toasts'));ok(w.cls.has('r4585up'),'그동안 안내 글을 밝게 한다');slow.forEach(f=>f());ok(!w.cls.has('r4585up'),'끝나면 되돌린다');eq(w.run('toasts.slice(1)'),['기믹 둘'],'미룬 알림은 그 뒤에 보인다');w.run("toast('그다음')");eq(w.run('toasts.at(-1)'),'그다음','그 뒤로는 바로 보인다');}
// 되풀이 막기와 새 싸움
{const w=world();die(w);w.tick();die(w);eq(w.run('panels'),1,'싸우는 동안에는 다시 차지 않는다');
 w.run("room={...room,enemies:[B={...B}]};world['STORY:dist01']=room;player.hp=200");w.tick();die(w);eq(w.run('panels'),2,'싸움 도중의 저장을 불러와도 다시 차지 않는다');
 w.run("B.hp=B.maxHp;room.engaged=false;player.hp=200");w.tick();w.run("room.engaged=true;B.hp=500");die(w);eq([w.run('player.hp'),w.run('panels')],[70,2],'보스가 처음부터인 새 싸움에서는 다시 한 번');}
{const w=world();die(w);w.run("player.hp=200;room={id:'dist03',layer:'STORY',difficultyR63:'normal',engaged:true,enemies:[{...B}]};zone='dist03'");w.tick();die(w);eq(w.run('panels'),0,'다른 지역의 보스는 따로 센다');}
{const w=world();die(w);w.run("loading=true;room.engaged=false;B.hp=B.maxHp");w.tick();w.run("loading=false;room.engaged=true;B.hp=100");die(w);eq(w.run('panels'),1,'불러오는 중의 모습으로는 판단하지 않는다');}
{const w=world({after:LATER}),b={style:{opacity:'1'}};w.els.set('r450Beat',b);w.run('player.hp=0;showDeath()');w.tick();eq(b.style.opacity,'0','상처로 쓰러져도 눈이 감기는 동안 싸움 자막을 거둔다');const v=world(),c={style:{opacity:'1'}};v.els.set('r450Beat',c);v.run('hurt(5,B)');v.tick();eq(c.style.opacity,'1','쓰러지지 않으면 자막은 그대로');}
// ── 3. 넣지 않는 곳 ──
for(const [m,c] of [['져야 하는 싸움 last301',"zone=room.id='last301'"],['성문 수비 hando01',"zone=room.id='hando01'"],['성문 수비 hando02',"zone=room.id='hando02'"],['사몽 세계(제 부활이 있음)',"layer=room.layer='DREAM'"],['사몽 단계','room.samongR103={}'],['되찾아온 방','room.egoVisitId151=1'],['무한생존 방','room.survivalR600={}'],
 ['무한생존','window.__STORYWORLD_SURVIVAL_R600__={active:()=>true}'],['무한의 탑','window.__STORYWORLD_TOWER_R1431__={here:()=>true}'],['함께하기',"window.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'}"],['영화 모드','window.__STORYWORLD_CINEMA_FINISH_R1008__={active:()=>true}'],['이야기 장면 중','storyScene={}']]){const w=world();w.run(c);die(w);eq([w.run('player.hp'),w.run('panels'),w.line()],[0,1,null],m+' 그대로');}
{const w=world({store:{'storyworld.r4585.fall':'off'}});die(w);eq([w.run('player.hp'),w.run('panels'),w.line()],[0,1,null],'끄면 예전 그대로');}
{const w=world();eq(w.run('hurt(10,B)'),'hit','맞은 결과를 그대로 돌려준다');eq(w.run('player.hp'),90,'피해는 그대로');w.run('player.invincible=1');eq(w.run('hurt(10,B)'),'invulnerable','무적도 그대로');eq(w.run('JSON.stringify(__STORYWORLD_FALL_REASON_R4585__.inspect().stats.errors)'),'0','오류 없음');}
}else ok(false,'파일이 없어 나머지를 돌리지 못했다');
console.log(JSON.stringify({check:'r4585-cpu',n,bad}));process.exit(bad?1:0);
