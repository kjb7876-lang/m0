'use strict';
// R2100 자아 회복도 CPU 검사 (사용자 2026-12-24 12:46Z·12:48Z).
//  "자아 회복도라는 개념을 만들어서 최종데미지가 증가 / 모든모드에서 / 부족하면 하드나 헬모드·무한의탑은 깨기 어렵게 / 스토리와 무한생존을 누적플레이하면 확률적으로 오르고 보스가 드랍"
//  "이지는 회복도0으로도 클리어 가능 / 노멀은 10 정도 / 모드마다 50%까지는 빨리, 그 뒤는 느리게 / 둘 다 하면 가장 빠르고 하나만 해도 100%까지 / 일단은 깨기 어렵게"
//  이 파일은 오버레이 하나를 작은 가짜 게임(vm)에 올려 규칙을 본다. 실제 빌드에서의 피해·드롭·저장은 r2100-engine-check.cjs, 화면은 r2100-browser.mjs.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),FILE='self-recovery-r2100.js',KEY='storyworld.r2100.self';
let pass=0,fail=0;const ok=(n,c,d)=>{if(c)pass++;else{fail++;console.log('FAIL '+n+(d===undefined?'':' '+JSON.stringify(d)));}};const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t;
const read=p=>{try{return fs.readFileSync(p,'utf8');}catch(_){return null;}};
const src=read(path.join(R,'client-source',FILE))||'';
// ── 빌드 연결 ──
ok('원본 있음',!!src);ok('실행본이 원본과 같음',!!src&&read(path.join(R,'runtime-text',FILE))===src);
ok('index.html 이 한 번 읽음',((read(path.join(R,'runtime-text','index.html'))||'').match(/<script src="\.\/self-recovery-r2100\.js"><\/script>/g)||[]).length===1);
ok('공개 확인 목록',/self-recovery-r2100\.js/.test(read(path.join(ROOT,'scripts','verify-r96-public.py'))||''));
{const y=read(path.join(ROOT,'.github','workflows','pages.yml'))||'';ok('CI 가 두 검사를 돌림',/r2100-cpu-check\.cjs/.test(y)&&/r2100-engine-check\.cjs/.test(y));}
ok('실행 목록',/self-recovery-r2100\.js/.test(read(path.join(R,'runtime-manifest.json'))||''));

const REG=[['hub'],['dist00',1,0],['dist01',0,1],['dist06',1,1],['ep1a08',0,1],['ep1a09',0,0],['ep1a09b',0,0],['last304',0,0],['cult04',1,1]];
function env(o={}){
 const store={...(o.store||{})};let seed=o.seed||1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=o.random||rnd;
 const el=()=>({style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},addEventListener(){},appendChild(){},append(){},insertAdjacentHTML(){},remove(){},querySelector(){return null;},querySelectorAll(){return [];}});
 const sb={console,Math:M,JSON,Set,Map,WeakMap,WeakSet,Number,String,Object,Array,Date,Promise,RegExp,performance:{now:()=>0},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,requestAnimationFrame:()=>0,
  document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:el,body:el(),head:el(),addEventListener(){}},
  localStorage:{getItem:k=>{if(o.noStorage)throw Error('denied');return store[k]??null;},setItem:(k,v)=>{if(o.noStorage)throw Error('denied');store[k]=String(v);}},window:{}};
 const W=sb.window;W.document=sb.document;
 if(o.survival)W.__STORYWORLD_SURVIVAL_R600__={active:()=>true,state:()=>({diff:o.survival.diff,i:o.survival.i||0,loop:0})};
 if(o.cinema)W.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};
 if(o.cheat)W.__STORYWORLD_CHEAT777__={active:()=>sb.cheatOn!==false};
 if(o.coop)W.__STORYWORLD_COOP_SIM_R62__={mode:()=>o.coop.mode||'host',localPlayer:()=>({coopIdR62:'me'}),currentPlayer:()=>({coopIdR62:sb.actor||'me'}),inspect:()=>({epoch:3}),receive:m=>{sb.passed=m;return 'base';}};
 if(o.coop)W.__STORYWORLD_COOP_CLIENT_R62__={send:(t,p)=>{(sb.sent=sb.sent||[]).push([t,p]);return true;}};
 vm.createContext(sb);
 vm.runInContext(`var started=true,loading=false,modal=null,time=10,layer=${JSON.stringify(o.layer||'STORY')},zone='dist00',player={x:0,y:0,hp:100,hero:'hwando'};var progress=${JSON.stringify(o.progress||{STORY:{},DREAM:{}})};
  var regions=${JSON.stringify(REG.map(([id,b,m],index)=>({id,index,title:id,bosses:b?[{id:id+'-b'}]:[],midboss:m?{id:id+'-m'}:null})))};var regionById=Object.fromEntries(regions.map(r=>[r.id,r]));
  var room=${JSON.stringify(o.room||{id:'dist00',difficultyR63:'normal',enemies:[]})};var applied=[],toasts=[];
  function toast(t){toasts.push(String(t));}function openPanel(h){lastPanel=h;}var lastPanel='';function tick(){}function updateHUD(){}function drawEffect(){}
  function hitEnemy(e,v,s){if(!e||!(e.hp>0)||!(v>0)||!Number.isFinite(v))return false;const a=Math.min(e.hp,v);e.hp-=a;applied.push(a);if(e.hp<=0)killEnemy(e);return true;}
  function killEnemy(e){if(!e||e.deadRecorded||e.saved)return;e.hp=0;e.deadRecorded=true;}
  function serializeSave(){return {version:1,progress:JSON.parse(JSON.stringify(progress))};}
  ${o.completes?'function completeRegion(id){progress.STORY[id]=true;}':''}
  async function restoreSave(raw){if(raw&&raw.bad)return false;progress=raw.progress||{STORY:{},DREAM:{}};return true;}`,sb);
 if(src)vm.runInContext(src,sb,{filename:FILE});
 sb.run=c=>vm.runInContext(c,sb);sb.store=store;sb.A=W.__STORYWORLD_SELF_RECOVERY_R2100__;
 sb.hit=(e,v,s)=>{sb.run('hitEnemy')(e,v,s);const a=sb.run('applied');return a[a.length-1];};
 sb.kill=e=>{const r=sb.run('room');if(!r.enemies.includes(e))r.enemies.push(e);sb.run('killEnemy')(e);};
 sb.enter=(id,d='normal',x={})=>sb.run(`room=${JSON.stringify({id,difficultyR63:d,enemies:[],...x})};zone=room.id;0`);
 return sb;}
const mob=o=>({id:'m',hp:1e6,maxHp:1e6,...o}),boss=o=>({id:'b',nativeId:'b',boss:true,hp:1e6,maxHp:1e6,...o}),mid=o=>({id:'c',nativeId:'c',midboss:true,hp:1e6,maxHp:1e6,...o});
const P=(env().A||{}).pure||{};const need=['num','clean','merge','mult','gain','roll','rec','resist'];
ok('순수 규칙 함수가 있음',need.every(k=>typeof P[k]==='function'),Object.keys(P));
if(!need.every(k=>typeof P[k]==='function')){console.log(JSON.stringify({passed:pass,failed:fail}));process.exit(1);}

// ── 효과: 1% 마다 최종 데미지 1% ──
ok('0% = 1배, 50% = 1.5배, 100% = 2배',near(P.mult(0),1)&&near(P.mult(50),1.5)&&near(P.mult(100),2));
ok('저장을 고쳐도 2배를 못 넘고 1배 아래로도 안 감',[1e9,Infinity,'300',101].every(v=>P.mult(v)<=2)&&[-5,NaN,null,undefined,'x',{}].every(v=>P.mult(v)===1));
// ── 누적: 모드마다 50% 까지 빨리, 그 뒤 느리게 ──
ok('50% 까지는 그대로 오름',near(P.gain(0,1),1)&&near(P.gain(49,1),1));
{const slow=P.gain(60,1);ok('50% 뒤는 느리지만 0 은 아님',slow>.2&&slow<=.7,slow);ok('50% 를 걸칠 때는 넘은 만큼만 느려짐',near(P.gain(49.5,1),.5+.5*slow),P.gain(49.5,1));}
ok('100% 를 넘지 않음',near(P.gain(99.9,5),.1)&&P.gain(100,5)===0&&P.gain(500,5)===0);
ok('이상한 값은 0',[NaN,-1,Infinity,null].every(v=>P.gain(0,v)===0));
// ── 드롭: 처음 100%, 다시 30%, 세 번 연속 안 나오면 네 번째는 꼭 ──
ok('처음 이긴 보스는 꼭 떨어뜨림',P.roll(true,0,.999).hit===true);
ok('다시 이기면 30%',P.roll(false,0,.299).hit===true&&P.roll(false,0,.3).hit===false&&P.roll(false,2,.99).hit===false);
ok('세 번 연속 안 나오면 네 번째는 꼭',P.roll(false,3,.999).hit===true&&P.roll(false,3,.999).miss===0&&P.roll(false,2,.99).miss===3&&P.roll(false,99,.999).hit===true);
{let s=7,miss=0,hits=0,run=0,worst=0;const N=40000;for(let i=0;i<N;i++){s=(s*16807)%2147483647;const r=P.roll(false,miss,s/2147483647);miss=r.miss;if(r.hit){hits++;run=0;}else worst=Math.max(worst,++run);}ok('되풀이 평균 38~41.5%, 연속 꽝은 최대 3번',hits/N>.38&&hits/N<.415&&worst===3,[hits/N,worst]);}
// ── 두 모드 균형: 둘 다 하면 가장 빠르고, 하나만 해도 100% ──
//  어림 속도(한 시간): 이야기 보스 4·중간보스 5, 무한생존 보스 7(동쪽 문 + 탑)·중간보스 5. 처음 이기는 보스는 종류 수까지, 그 뒤는 되풀이 39.5%.
{const RATE={story:{B:4,m:5,firstB:61,firstM:81},survival:{B:7,m:5,firstB:97,firstM:52}},G=P.GAIN;
 const hours=plan=>{const v={story:0,survival:0},seen={story:{B:0,m:0},survival:{B:0,m:0}};for(let h=0;h<400;h+=.25){if(v.story+v.survival>=100)return h;const mode=plan(v);for(const k of ['B','m']){const n=RATE[mode][k]*.25,cap=RATE[mode][k==='B'?'firstB':'firstM'],fresh=Math.max(0,Math.min(n,cap-seen[mode][k]));seen[mode][k]+=n;v[mode]+=P.gain(v[mode],G[mode][k]*(fresh+(n-fresh)*.395));}}return Infinity;};
 const s=hours(()=>'story'),u=hours(()=>'survival'),both=hours(v=>v.survival<50?'survival':v.story<50?'story':'survival');console.log('  어림 시간(100%까지): 이야기만 '+s+' · 무한생존만 '+u+' · 둘 다 '+both);
 ok('하나만 해도 100% 까지 감(30시간 안)',s<=30&&u<=30,[s,u]);ok('둘 다 하는 것이 가장 빠름',both<s&&both<u,[both,s,u]);}
// ── 권장치 ──
ok('이지·쉬움 권장 0%',P.rec({mode:'story',tier:'easy',step:30})===0&&P.rec({mode:'survival',tier:'easy',step:30})===0);
ok('노멀 권장은 처음 0% 에서 약 10% 까지',P.rec({mode:'story',tier:'normal',step:0})===0&&P.rec({mode:'story',tier:'normal',step:53})===10&&P.rec({mode:'survival',tier:'normal',step:0})===0&&P.rec({mode:'survival',tier:'normal',step:30})===10);
ok('하드 40%, 악몽 70%',P.rec({mode:'story',tier:'hard',step:0})===40&&P.rec({mode:'survival',tier:'hard',step:0})===40&&P.rec({mode:'survival',tier:'nightmare',step:0})===70);
{const f=[...Array(60)].map((_,i)=>P.rec({mode:'tower',floor:i+1}));ok('탑은 층마다 올라 꼭대기 50층 90%, 그 위도 90%',f[0]<=2&&f[49]===90&&f[59]===90&&f.every((v,i)=>!i||v>=f[i-1]),[f[0],f[24],f[49]]);}
ok('모르는 난이도는 노멀로',P.rec({mode:'story',tier:'zzz',step:53})===10&&P.rec({mode:'survival',step:53})===10);
// ── 난이도: 이지는 0% 로 지금 그대로, 노멀은 권장에서 지금 그대로, 어려움·악몽·탑은 처음엔 어렵게 ──
const eff=(c,kind,p)=>P.mult(p)/P.resist(c,kind);const S=t=>({mode:'story',tier:t,step:20}),V=t=>({mode:'survival',tier:t,step:20});
ok('이지: 0% 에서 지금보다 어려워지지 않음',['mob','boss','special'].every(k=>eff(S('easy'),k,0)>=1&&eff(V('easy'),k,0)>=1));
ok('노멀: 권장(10%)이면 지금과 같고, 첫 지역은 0% 에서도 지금과 같음',['mob','boss','special'].every(k=>near(eff(S('normal'),k,10),1,.001)&&near(eff({mode:'story',tier:'normal',step:0},k,0),1)&&near(eff(V('normal'),k,10),1,.001)));
ok('하드 보스: 0% 는 지금의 0.4~0.6배(깨기 어렵게), 40% 여도 지금보다 단단함',eff(S('hard'),'boss',0)<=.6&&eff(S('hard'),'boss',0)>=.4&&eff(S('hard'),'boss',40)<1&&eff(S('hard'),'boss',40)>=.6,[eff(S('hard'),'boss',0),eff(S('hard'),'boss',40)]);
ok('체력 2배인 특수 보스는 하드에서 덜 단단하게(막히지 않게)',P.resist(S('hard'),'special')<P.resist(S('hard'),'boss')&&eff(S('hard'),'special',0)<.75,P.resist(S('hard'),'special'));
ok('악몽: 0% 는 절반 아래, 70% 여도 지금보다 단단함, 어려움보다 어려움',eff(V('nightmare'),'boss',0)<.5&&eff(V('nightmare'),'boss',70)<1&&P.resist(V('nightmare'),'boss')>P.resist(V('hard'),'boss'));
ok('탑: 1층은 지금과 거의 같고 50층은 0% 로 절반 아래',eff({mode:'tower',floor:1},'boss',0)>.95&&eff({mode:'tower',floor:50},'boss',0)<.5&&eff({mode:'tower',floor:50},'boss',90)<1);
ok('회복도가 오르면 늘 쉬워짐',[S('hard'),V('nightmare'),{mode:'tower',floor:50}].every(c=>[0,20,40,60,80].every(p=>eff(c,'boss',p+20)>eff(c,'boss',p))));
ok('이상한 문맥에서도 유한한 양수',[{},null,{mode:'tower',floor:NaN},{mode:'story',tier:'hard',step:NaN},{mode:'survival',tier:'hard',step:-3}].every(c=>{const v=P.resist(c,'boss');return Number.isFinite(v)&&v>=1;}));
// ── 저장값 다듬기·합치기 ──
{const c=P.clean({story:1e9,survival:'7',claims:{a:1,b:0},miss:{story:-4,survival:'x'}});ok('넘치는 값은 100, 글자·음수는 다듬음',c.story===100&&(c.survival===7||c.survival===0)&&c.miss.story===0&&c.miss.survival===0,c);}
ok('망가진 저장도 빈 상태로',[null,undefined,5,'x',[],{story:NaN,claims:[]},{claims:'x'}].every(v=>{const c=P.clean(v);return c.story===0&&c.survival===0&&c.claims&&typeof c.claims==='object';}));
{const m=P.merge({story:10,survival:5,claims:{a:1},miss:{story:1,survival:0}},{story:4,survival:9,claims:{b:1},miss:{story:3,survival:0}});ok('합칠 때 큰 값·모든 기록을 남김',m.story===10&&m.survival===9&&m.claims.a&&m.claims.b,m);}

// ── 게임 안: 피해 ──
const set=(g,story,survival=0)=>g.A.set({story,survival});
{const g=env({cheat:true});ok('777 에서만 값을 바꿀 수 있음',g.A.setTest(40).ok===true&&g.A.value()===40);g.cheatOn=false;ok('777 이 꺼지면 원래 값으로',g.A.value()===0&&g.A.setTest(90).ok===false&&g.A.value()===0);}
for(const [name,o,p,k,want] of [
 ['이야기 노멀 첫 지역 일반 몹 0%',{room:{id:'dist00',difficultyR63:'normal',enemies:[]}},0,mob(),1],['이야기 이지 보스 0%',{room:{id:'cult04',difficultyR63:'easy',enemies:[]}},0,boss(),1],['이야기 이지 보스 100%',{room:{id:'cult04',difficultyR63:'easy',enemies:[]}},100,boss(),2]]){
 const g=env({cheat:true,...o});g.A.setTest(p);const a=g.hit(k,100);ok(name+' → ×'+want,near(a,100*want,.01),a);}
{const g=env({cheat:true,room:{id:'dist00',difficultyR63:'hard',enemies:[]}});g.A.setTest(0);const b=g.hit(boss(),100);g.A.setTest(100);const c=g.hit(boss(),100);ok('하드 보스는 0% 에 덜 들어가고 100% 면 정확히 2배 더',b<60&&near(c/b,2,.001),[b,c]);
 g.A.setTest(0);const s=g.hit(boss({specialBossSW20:true}),100);ok('특수 보스 구분',s>b,[s,b]);}
{const g=env({cheat:true,survival:{diff:'nightmare',i:12},room:{id:'dist01',survivalR600:{},enemies:[]}});g.A.setTest(0);const a=g.hit(mob({survivalR600:true}),100);g.A.setTest(70);const b=g.hit(mob({survivalR600:true}),100);ok('무한생존 악몽 일반 몹',a<65&&near(b/a,1.7,.001),[a,b]);}
{const g=env({cheat:true,survival:{diff:'easy',i:3},room:{id:'dist06',towerR1431:true,towerInfoR1431:{floor:50},enemies:[]}});g.A.setTest(0);const a=g.hit(boss({towerR1431:true}),100);ok('무한의 탑은 무한생존 난이도와 상관없이 층으로',a<50,a);ok('완전 3D 탑에도 같은 배율',near(g.A.tower3d(50),a/100,.001)&&near(g.A.tower3d(1),1,.05),[g.A.tower3d(50),g.A.tower3d(1)]);}
// 탑 초당 상한: 처음 열 층은 R1487 의 6% 그대로(R1813 슬레이어 R 이 9층에서 세 번 고르게 맞아야 함), 20층부터는 처음 정한 대로 제곱으로 좁힘
{const g=env({cheat:true,room:{id:'dist06',towerR1431:true,towerInfoR1431:{floor:9},enemies:[]}}),at=(f,v)=>{g.A.setTest(v);return g.A.cap3d(f);},hit=(f,v)=>{g.A.setTest(v);return g.A.tower3d(f);};
 ok('탑 1~10층: 회복도 0% 여도 보스 초당 상한이 줄지 않음',[1,5,9,10].every(f=>near(at(f,0),1)),[1,5,9,10].map(f=>at(f,0)));
 ok('탑 1~10층: 피해 자체는 여전히 회복도를 따름',hit(9,0)<.9&&hit(9,50)>hit(9,0),[hit(9,0),hit(9,50)]);
 ok('탑 20층부터는 제곱으로 좁혀 처음엔 깨기 어려움',[20,30,50].every(f=>near(at(f,0),hit(f,0)**2))&&at(20,0)<.5&&at(50,0)<.2,[20,30,50].map(f=>at(f,0)));
 ok('탑 상한은 층이 오를수록 끊김 없이 좁아짐(한 층에 0.12 넘게 안 떨어짐)',[...Array(49)].every((_,i)=>{const a=at(i+1,0),b=at(i+2,0);return b<=a+1e-9&&a-b<=.12;}),[10,11,12,15,18,20].map(f=>+at(f,0).toFixed(3)));
 ok('탑 상한: 권장을 넘기면 모든 층에서 넓어지고 회복도가 오르면 줄지 않음',[1,9,15,50].every(f=>at(f,100)>1&&near(at(f,100),hit(f,100))||f===50&&at(f,100)>at(f,0))&&[9,15,25,50].every(f=>[0,20,40,60,80].every(p=>at(f,p+20)>=at(f,p))));
 g.A.setTest(0);ok('2D 탑 보스도 같은 상한',near(g.A.bossCap(boss({towerR1431:true})),g.A.cap3d(9)),[g.A.bossCap(boss({towerR1431:true})),g.A.cap3d(9)]);}
{const g=env({cinema:true,cheat:true});g.A.setTest(100);ok('영화 모드는 그대로',near(g.hit(boss(),100),100));}
{const g=env({cheat:true,room:{id:'dist00',difficultyR63:'hard',enemies:[]}});g.A.setTest(0);const e=mob({hp:500});g.hit(e,500,{kind:'r1144-laser'});ok('일반 몹 즉사 효과는 줄지 않음',e.hp===0,e.hp);const b=boss({hp:500,maxHp:500});g.hit(b,500,{kind:'r1144-laser'});ok('보스에게 들어가는 같은 기술은 난이도를 따름',b.hp>0,b.hp);
 const c=boss({maxHp:1000,hp:1000});g.hit(c,c.maxHp*.07,{kind:'percent'});ok('최대 체력 비례 피해도 하드를 지나치지 못함',1000-c.hp<70*.6+1,1000-c.hp);}
{const g=env({cheat:true});g.A.setTest(50);ok('0·음수·NaN 피해는 건드리지 않음',g.run('hitEnemy')(mob(),0)===false&&g.run('hitEnemy')(mob(),NaN)===false&&g.run('hitEnemy')(null,5)===false);}
{const g=env({cheat:true,store:{[KEY+'.prefs']:'{"on":false}'},room:{id:'dist00',difficultyR63:'hard',enemies:[]}});g.A.setTest(100);ok('끄면 예전 그대로',near(g.hit(boss(),100),100));}
// ── 게임 안: 드롭과 누적 ──
{const g=env({random:()=>.999});g.kill(mob());ok('일반 몹은 안 떨어뜨림',g.A.value()===0);g.kill(boss());const v=g.A.value();ok('첫 보스 처치 = 오름 + 안내 한 줄',near(v,P.GAIN.story.B)&&g.run('toasts').filter(t=>/자아 회복도/.test(t)).length===1,[v,g.run('toasts')]);
 ok('바로 저장됨',near(JSON.parse(g.store[KEY]).story,v));
 g.kill(boss({id:'b2'}));ok('같은 방에서 같은 보스를 또 잡아도 한 번만',g.A.value()===v);
 for(let i=0;i<3;i++){g.enter('dist00');g.kill(boss());}ok('다시 이기면 확률(세 번 꽝)',g.A.value()===v,g.A.value());g.enter('dist00');g.kill(boss());ok('네 번째는 꼭 나옴',near(g.A.value(),2*v));
 g.enter('dist01');g.kill(mid());ok('중간보스는 더 적게',near(g.A.value(),2*v+P.GAIN.story.m)&&P.GAIN.story.m<P.GAIN.story.B);
 g.enter('dist01');g.kill(mid({nativeId:'r1462-x',r1462:'SN-01'}));ok('사념체는 보스로 치지 않음',near(g.A.value(),2*v+P.GAIN.story.m));}
{const g=env({random:()=>.999});const a=boss({id:'x1'}),b=boss({id:'x2'});g.run('room').enemies.push(a,b);g.kill(a);ok('여럿이 함께 나오면 마지막이 떨어뜨림',g.A.value()===0);g.kill(b);ok('마지막을 이기면 한 번',near(g.A.value(),P.GAIN.story.B));}
{const g=env();const e=boss({saved:true});g.kill(e);ok('쓰러지지 않은(연출로 살아난) 보스는 안 떨어뜨림',g.A.value()===0);}
{const g=env({cheat:true});g.A.setTest(30);g.kill(boss());ok('777 중에는 진짜 회복도가 안 오름',g.A.value()===30&&!(JSON.parse(g.store[KEY]||'{"story":0}').story>0));g.cheatOn=false;ok('777 을 끄면 0% 그대로',g.A.value()===0);}
// 자동 리뷰(#1643)에서 드러난 둘: 탑은 last301·hando01 에서 처치하는 동안 e.boss 를 잠깐 내린다 / 영화 모드로 깬 지역은 지역 완료 때도 쳐 주지 않는다
{const g=env({survival:{diff:'normal',i:2},room:{id:'last301',towerR1431:true,towerInfoR1431:{floor:3},enemies:[]}}),b=boss({towerR1431:true});g.b=b;g.run("room.enemies.push(b);b.boss=false;try{killEnemy(b);}finally{b.boss=true;}0");ok('탑이 보스 표시를 잠깐 내리고 처치해도 조각이 나옴',near(g.A.state().survival,P.GAIN.survival.B),g.A.state());}
{const g=env({survival:{diff:'normal',i:2},room:{id:'dist06',towerR1431:true,towerInfoR1431:{floor:3},enemies:[]}});g.kill(mob({towerR1431:true,towerAddR1489:true}));ok('탑 보스가 부른 부하는 조각이 없음',g.A.value()===0,g.A.value());}
{const g=env({cinema:true,completes:true});g.run("completeRegion('dist00')");ok('영화 모드로 깬 지역은 쳐 주지 않음',g.A.value()===0,g.A.value());
 g.run("window.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:false})}");g.A.credit();ok('영화 모드를 끈 뒤에도 그 지역은 쳐 주지 않음',g.A.value()===0,g.A.value());
 g.run("completeRegion('dist01')");const d1=g.A.value();ok('영화 모드가 아니면 깬 지역을 쳐 줌',d1>0,d1);g.run('time++;0');g.kill(boss());ok('영화로 깬 지역도 직접 이기면 처음 이긴 보스로 침',near(g.A.value(),d1+P.GAIN.story.B),g.A.value());}
{const g=env({cinema:true});g.kill(boss());ok('영화 모드에서는 안 떨어뜨림',g.A.value()===0);}
{const g=env({survival:{diff:'normal',i:2},room:{id:'dist06',survivalR600:{duelR1430:true},enemies:[]}});g.kill(boss({boss:false,r600Boss:true,survivalR600:true}));const s=g.A.state();ok('무한생존 몫으로 오름(보스 표시를 잠깐 내린 처치도)',near(s.survival,P.GAIN.survival.B)&&s.story===0,s);}
{const g=env({survival:{diff:'normal',i:2},room:{id:'dist06',towerR1431:true,towerInfoR1431:{floor:3},enemies:[]}});g.kill(boss({towerR1431:true}));ok('탑도 무한생존 몫',near(g.A.state().survival,P.GAIN.survival.B));}
{const g=env({store:{[KEY]:JSON.stringify({v:1,story:99.9,survival:50,claims:{},legacy:1})}});ok('합이 100 을 넘지 않음',g.A.value()===100);g.kill(boss());ok('다 채운 뒤에는 조용함',g.A.value()===100&&g.run('toasts').length===0,g.run('toasts'));}
{const g=env({noStorage:true});g.kill(boss());ok('저장 공간이 막혀도 게임이 안 멈추고 그 판 동안은 오름',near(g.A.value(),P.GAIN.story.B));}
// ── 저장: 옛 저장·다른 기기·고친 저장 ──
(async()=>{
 {const g=env({progress:{STORY:{dist00:true,dist01:true,ep1a08:true,ep1a09b:true,last304:true,hub:true},DREAM:{}}});g.A.credit();const want=3*P.GAIN.story.B+2*P.GAIN.story.m;ok('이미 깬 지역의 보스를 회복도로 쳐 줌',near(g.A.value(),want),[g.A.value(),want]);g.A.credit();ok('두 번 쳐 주지 않음',near(g.A.value(),want));
  g.enter('dist00');const v=g.A.value();g.run('Math').random=()=>.999;g.kill(boss());ok('쳐 준 보스는 처음 이긴 보스가 아님',g.A.value()===v);}
 {const g=env();await g.run('restoreSave')({progress:{STORY:{dist06:true},DREAM:{}}});ok('회복도가 없던 옛 저장을 불러와도 쳐 줌',near(g.A.value(),P.GAIN.story.B+P.GAIN.story.m),g.A.value());const d=g.run('serializeSave')();ok('저장에 함께 담김',near(d.selfRecoveryR2100.story,g.A.value()));
  const h=env();ok('다른 기기에서 불러와도 그대로',await h.run('restoreSave')(JSON.parse(JSON.stringify(d)))===true&&near(h.A.value(),g.A.value()));
  await h.run('restoreSave')({progress:{STORY:{},DREAM:{}}});ok('더 옛 저장을 불러와도 줄지 않음',near(h.A.value(),g.A.value()));
  await h.run('restoreSave')({progress:{},selfRecoveryR2100:{story:1e12,survival:'NaN',claims:7}});ok('고친 저장도 100% 를 못 넘음',h.A.value()===100&&h.hit(boss(),100)<=200.01);
  const k=env();ok('불러오기 실패는 그대로 실패',await k.run('restoreSave')({bad:true})===false&&k.A.value()===0);}
 {const g=env({cheat:true,progress:{STORY:{dist00:true},DREAM:{}}});await g.run('restoreSave')({progress:{STORY:{dist06:true},DREAM:{}},selfRecoveryR2100:{story:77}});g.cheatOn=false;ok('777 저장은 진짜 회복도에 섞이지 않음',g.A.value()===0,g.A.value());}
 // ── 멀티: 사람마다 자기 회복도 ──
 {const g=env({coop:{},store:{[KEY]:JSON.stringify({v:1,story:50,survival:0,claims:{},legacy:1})},room:{id:'dist00',difficultyR63:'easy',enemies:[]}});ok('방장 피해는 방장 회복도',near(g.hit(boss(),100),150));g.actor='guest';ok('회복도를 알려 주지 않은 동행은 0%',near(g.hit(boss(),100),100));
  const CO=g.window.__STORYWORLD_COOP_SIM_R62__;ok('동행이 알려 준 값을 받음',CO.receive({type:'command',playerId:'guest',command:{kind:'upgrade',passiveId:'sv2100-25'}})!=='base'&&near(g.hit(boss(),100),125));
  g.actor='me';ok('투사체는 쏜 사람의 회복도',near(g.hit(boss(),100,{coopOwnerR62:'guest'}),125));
  CO.receive({type:'command',playerId:'guest',command:{kind:'upgrade',passiveId:'sv2100-999'}});g.actor='guest';ok('동행이 큰 수를 보내도 100% 까지',near(g.hit(boss(),100),200));
  ok('다른 명령은 그대로 넘김',CO.receive({type:'command',playerId:'guest',command:{kind:'upgrade',passiveId:'vital'}})==='base');}
 {const g=env({coop:{mode:'guest'},store:{[KEY]:JSON.stringify({v:1,story:33.4,survival:0,claims:{},legacy:1})}});g.A.announce(true);const c=(g.sent||[])[0];ok('손님은 자기 회복도를 중계 서버 규칙에 맞게 보냄',!!c&&c[0]==='command'&&c[1].command.kind==='upgrade'&&/^[A-Za-z0-9_-]{1,64}$/.test(c[1].command.passiveId)&&/^sv2100-33$/.test(c[1].command.passiveId),c);
  const e=boss({hp:5});g.run('room').enemies.push(e);g.A.watch();e.hp=0;g.A.watch();ok('손님도 함께 이긴 보스에서 자기 몫을 얻음',g.A.value()>33.4,g.A.value());const v=g.A.value();g.A.watch();ok('한 번만',g.A.value()===v);}
 // ── 화면 글: 다른 모드를 권하지 않음 ──
 {const strings=[...src.replace(/^\s*\/\/.*$/gm,'').matchAll(/'((?:[^'\\]|\\.)*)'|`([^`]*)`/g)].map(m=>m[1]||m[2]||'').filter(s=>/[가-힣]/.test(s));ok('플레이 중 다른 모드를 권하는 글이 없음',strings.length>0&&!strings.some(s=>/(무한 ?생존|이야기|스토리|탑).{0,14}(해 ?보세요|추천|더 빨|가 보세요|플레이하)/.test(s)),strings);ok('정화도라는 말을 섞지 않음',!strings.some(s=>/정화도/.test(s)));}
 // ── 얻는 그림(심사 1차 지적) ── 조각은 금빛 그대로, 꼬리는 보이게, 닿는 순간 빨려드는 빛
{const g=env({});g.run("var LOG=[],AL=1,GC='source-over',TILE=64,zoom=1,player={x:0,y:0},ctx={save(){this.s=[AL,GC];},restore(){AL=this.s[0];GC=this.s[1];},translate(){},rotate(){},drawImage(im){LOG.push([im.src,GC,AL]);},set globalAlpha(v){AL=v;},get globalAlpha(){return AL;},set globalCompositeOperation(v){GC=v;},get globalCompositeOperation(){return GC;}};function readyImage(p){return {image:{src:p,naturalWidth:1024,width:1024}};}function addImage(){}function actorHeight(){return 60;}function project(x,y){return {x,y};}");
 const draw=a=>g.run("LOG=[];drawEffect({type:'r2100-shard',x:3,y:3,age:"+a+",life:9});LOG");const m=[...draw(.9)],solid=m.filter(x=>/self-shard8/.test(x[0])&&x[1]!=='lighter').map(x=>x[2]).sort((a,b)=>b-a),add=m.filter(x=>x[1]==='lighter').map(x=>x[2]);
 ok('조각 위에 덧그리는 빛은 옅음(희게 뜨지 않음)',solid.length>=4&&add.every(a=>a<=.32),[solid,add]);ok('꼬리 잔상이 눈에 보임',solid[1]>=.45&&solid[2]>=.28&&solid[3]>=.15,solid);ok('나는 동안은 흡수 빛이 없음',!m.some(x=>/self-absorb/.test(x[0])),m);
 const h=[...draw(1.45)];ok('닿는 순간 흡수 빛',h.some(x=>/self-absorb/.test(x[0])),h);ok('흡수 빛이 몸을 덮지 않음(.666 아래)',h.length>0&&h.every(x=>x[2]<=.67),h);ok('다 끝나면 아무것도 안 그림',draw(2.6).length===0);
 ok('흡수 빛 시트 있음',!!fs.existsSync(path.join(R,'runtime-text','assets','r2100','self-absorb10.webp'))&&/self-absorb10\.webp/.test(read(path.join(R,'runtime-manifest.json'))||''));}
console.log(JSON.stringify({passed:pass,failed:fail}));process.exitCode=fail?1:0;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
