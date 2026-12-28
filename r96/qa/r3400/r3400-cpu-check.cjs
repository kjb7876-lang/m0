'use strict';
// R3400 스토리 모드 '헬': 표가 하드의 3배인지, 난이도를 이름으로 적은 곳에 빠짐없이 들어갔는지, 회복도 벽·보스 초당 상한·가장 낮은 난이도·깬 순간 알림이 맞는지(가짜 세계). 실제 엔진은 r3400-play-check.cjs.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=f=>rd('client-source/'+f);
let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,500)));},near=(a,b,t=1e-9)=>Math.abs(a-b)<=t;
const html=rd('runtime-text/index.html'),FILE='story-hell-r3400.js',S=src(FILE);
// ── 표 ──
{const m=/const PRIOR_HP=[\s\S]*?const TIERS=Object\.freeze\(\{[\s\S]*?\n \}\);/.exec(html);const T=vm.runInNewContext(m[0].replace(/const /g,'var ')+';TIERS');
 ok('헬: 적 체력·받는 피해·첫 클리어 포인트가 하드의 3배',near(T.hell.hp,T.hard.hp*3)&&near(T.hell.incoming,T.hard.incoming*3)&&T.hell.reward===T.hard.reward*3&&T.hell.name==='헬',T.hell);
 ok('이지·노말·하드 값은 그대로',JSON.stringify(['easy','normal','hard'].map(k=>[T[k].hp,T[k].incoming,T[k].reward]))==='[[0.2,0.4,1],[0.25,1,3],[0.4,1.2,7]]');
 ok('난이도 창의 숫자가 엔진 값과 같다',html.includes("hell:['헬','일반 적 기본 체력 "+(T.hell.hp*166).toFixed(1)+"%','받는 피해 "+Math.round(T.hell.incoming*100)+"%','첫 클리어 +"+T.hell.reward+"점']"));}
{const a=html.indexOf('const POINT_DROP_BOSS_CHANCE='),b=html.indexOf('const validPointId',a),t=vm.runInNewContext("var validTier=k=>['easy','normal','hard','hell'].includes(k)?k:'normal';"+html.slice(a,b).replace(/const |let /g,'var ')+';({c:pointDropChance,r:rollPointDrop,max:POINT_DROP_MAX})');
 const seq=v=>{let i=0;return()=>v[i++];};ok('떨어지는 포인트: 확률은 하드와 같고 양은 3배',[true,false].every(k=>t.c('hell',k)===t.c('hard',k))&&[0,.3,.6,.999].every(x=>t.r('hell',true,seq([0,x])).amount===3*t.r('hard',true,seq([0,x])).amount)&&t.r('hell',true,seq([0,.9999])).amount===t.max);
 ok('줍기·저장이 21 까지 받는다',/amount<1\|\|amount>21\|\|/.test(html)&&!/amount>7\b/.test(html)&&!/amount<=7\b/.test(html));}
const table=(f,re)=>{const m=re.exec(src(f));return m&&vm.runInNewContext('('+m[1]+')');};
{const w=table('memory-replay-r3355.js',/REWARD=Object\.freeze\((\{[^}]*\})\)/);ok('다시 깨기 보상 레벨 +9·포인트 +21',w.hell.join()==='9,21'&&w.hell.every((v,i)=>v===w.hard[i]*3),w);
 const c=table('growth-r103.js',/CHEST=Object\.freeze\((\{[^}]*\})\)/),s=table('samong-rooms-r511.js',/SHARD=Object\.freeze\((\{[^}]*\})\)/),g=table('gear-r1032.js',/DIFF=Object\.freeze\((\{[^}]*\})\)/);
 ok('상자·꿈 조각·장비 조각도 하드의 3배',c.hell.every((v,i)=>v===c.hard[i]*3)&&s.hell===s.hard*3&&g.hell===g.hard*3,[c.hell,s.hell,g.hell]);}
ok('보스 체력은 하드 보스의 3배',/HARD_BOSS=1\.3,HELL_BOSS=HARD_BOSS\*3/.test(src('combat-r170.js')));
ok('권장 자아 회복도 90%',/hell:90/.test(src('self-recovery-r2100.js')));
// ── 난이도를 이름으로 적은 곳 ── easy·normal·hard 를 나란히 적고 hell 이 없는 줄은 여기 적힌 까닭이 있어야 한다
{const why={'survival-coop-r1149.js':'무한생존','survival-r600.js':'무한생존','survival-tower-progression-r1477.js':'무한생존','tower-full3d-r1487.js':'탑(DIFF3D)','ui-craft-r2293.js':'무한생존 창','self-recovery-r2100.js':'EXTRA 노말 줄'},bad=[];
 for(const f of fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')))src(f).split('\n').forEach((l,i)=>{if(/^\s*(\/\/|\*)/.test(l)||l.length>20000)return;for(const m of l.matchAll(/easy['"]?\s*[:,]|['"]easy['"]\s*(?:,|\|\|)/g)){const near=l.slice(m.index,m.index+700);if(/hard/.test(near)&&!/hell/.test(near)&&!why[f])bad.push(f+':'+(i+1));}});
 ok('난이도 이름을 나란히 적은 곳에 헬이 빠지지 않았다',!bad.length,bad);}
// ── 규칙 ──
function env(o={}){const ev=[],sb={console,Math,JSON,Object,Array,Set,Map,WeakMap,WeakSet,Number,String,Promise,RegExp,window:{}};const W=sb.window;W.dispatchEvent=e=>{ev.push(e);};sb.CustomEvent=class{constructor(t,d){this.type=t;this.detail=d.detail;}};
 let rec=o.rec??90,on=true;sb.rec=v=>{rec=v;};sb.wall=v=>{on=v;};W.__STORYWORLD_SELF_RECOVERY_R2100__={of:()=>rec,party:()=>rec,value:()=>rec,inspect:()=>({prefs:{on}}),pure:{show:String}};
 W.__STORYWORLD_CAMPAIGN_R63R1__={incomingDamageFactor:s=>s&&(s.boss!==undefined||s.owner||s.foe)?3.6:1};W.__STORYWORLD_STORY_HALF_DMG_R1225__={INSTAKILL:['r1144-laser']};
 if(o.survival)W.__STORYWORLD_SURVIVAL_R600__={active:()=>true};if(o.cinema)W.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};if(o.replay)W.__STORYWORLD_MEMORY_REPLAY_R3355__={inspect:()=>({live:'dist00',tier:o.replay})};
 vm.createContext(sb);vm.runInContext(`var time=10,layer='STORY',zone='dist00',loading=false,modal=null,storyScene=null,player={hp:100,hero:'hwando',level:80},progress={STORY:{},DREAM:{}},took=[],toasts=[];
  var room=${JSON.stringify({id:'dist00',difficultyR63:'hell',enemies:[],...o.room})},world={'STORY:dist00':room};function layerKey(i,l){return l+':'+i;}function toast(t){toasts.push(t);}function tick(){}
  function killEnemy(e){e.hp=0;e.deadRecorded=true;}function hitEnemy(e,v){if(!e||!(e.hp>0))return false;const h=e.hp;e.hp-=Math.min(e.hp,v);took.push(h-e.hp);if(e.hp<=0)killEnemy(e);return true;}
  function hurt(v){took.push(v);return 'hit';}function completeRegion(id){progress[layer][id]=true;}function serializeSave(){return {v:1};}async function restoreSave(){return true;}`,sb);
 vm.runInContext(S,sb,{filename:FILE});sb.run=c=>vm.runInContext(c,sb);sb.ev=ev;sb.A=W.__STORYWORLD_STORY_HELL_R3400__;
 sb.foe=(x={})=>{const e=sb.run(`(()=>{const e=${JSON.stringify({id:'e'+Math.random(),hp:1000,maxHp:1000,spawnState:'active',...x})};room.enemies.push(e);return e;})()`);return e;};
 sb.hit=(e,v,s)=>{sb.run('hitEnemy')(e,v,s);const t=sb.run('took');return t[t.length-1];};sb.bite=s=>{sb.run('hurt')(10,s);const t=sb.run('took');return t[t.length-1]/10;};return sb;}
const P=env().A.pure;
ok('90% 부터는 주는 피해가 줄지 않고, 받는 피해도 90% 에서 1 이고 그 위로 덜 아프다',[90,95,100].every(p=>P.short(p)===1)&&near(P.harm(90),1)&&P.harm(95)<1&&P.harm(100)<P.harm(95)&&P.harm(100)>.75);
ok('90% 아래는 낮을수록 더 어렵다',[0,20,40,60,70,80,90].every(p=>(p>=90||P.short(p)<P.short(p+10))&&P.harm(p)>P.harm(p+10)&&P.capOf(p)<P.capOf(p+10)));
ok('90% 위로도 조금씩 쉬워진다',P.capOf(100)>P.capOf(90));
ok('이상한 회복도에도 유한한 양수',[NaN,-5,undefined,null,'x',1e9,Infinity].every(p=>[P.short(p),P.harm(p),P.capOf(p)].every(v=>Number.isFinite(v)&&v>0)));
ok('광폭화 재생(초당 0.3%)을 60% 는 못 이기고 90% 는 넉넉히 이긴다',P.capOf(60)<.003&&P.capOf(90)>.003*3,[P.capOf(60),P.capOf(90)]);
// ── 때리기 ──
{const g=env({rec:90}),b=g.foe({boss:true,hp:1e6,maxHp:1e6});let n=0;for(let i=0;i<50;i++){g.run('time+=.02');n+=g.hit(b,1e5);}ok('보스는 1초에 상한까지만 깎인다',near(n/1e6,P.CAP,1e-6),n);g.run('time+=1.1');ok('1초 뒤에는 다시 깎인다',near(g.hit(b,1e9)/1e6,P.CAP,1e-6));
 ok('때린 뒤 체력은 보통 값으로 돌아온다',(()=>{const d=Object.getOwnPropertyDescriptor(b,'hp');return d.writable===true&&d.value===b.hp;})());b.hp*=.5;b.hp*=2;ok('저장할 때 체력을 줄였다 되돌리는 길은 막지 않는다',near(b.hp,1e6-2*P.CAP*1e6,1));
 b.hp=100;g.run('time+=2');g.hit(b,1e9);ok('남은 체력이 상한보다 적으면 쓰러진다',b.hp===0&&b.deadRecorded===true);}
{const g=env({rec:90}),a=g.foe({boss:true,hp:1e6,maxHp:1e6});g.foe({midboss:true});g.foe({boss:true,spawnState:'hidden'});ok('보스 둘이 나와 있으면 상한도 두 배(숨은 보스는 세지 않음)',near(g.hit(a,1e9)/1e6,P.CAP*2,1e-6));}
{const g=env({rec:50}),m=g.foe({hp:1e6,maxHp:1e6});ok('일반 몹은 상한 없이 모자란 만큼만 덜 들어간다',near(g.hit(m,1e5),1e5*P.short(50),1));const k=g.foe({hp:10});g.hit(k,10,{kind:'r1144-laser'});ok('일반 몹 즉사 효과는 그대로',k.hp===0);g.wall(false);g.run('time+=1');ok('자아 회복도를 끈 사람은 벽도 없다',near(g.hit(m,1e4),1e4,1));}
for(const [n,o] of [['하드',{room:{difficultyR63:'hard'}}],['무한생존',{survival:true}],['무한의 탑',{room:{towerR1431:true}}],['영화 모드',{cinema:true}]]){const g=env({rec:0,...o}),b=g.foe({boss:true,hp:1e6,maxHp:1e6});ok(n+'에서는 아무 일도 하지 않는다',near(g.hit(b,5e5),5e5)&&near(g.bite(b),1)&&!g.A.active());}
{const g=env({rec:90}),b=g.foe({boss:true,id:'B'}),m=g.foe({id:'M',foe:true});ok('보스가 치면 더 아프고, 일반 몹은 3배 그대로',near(g.bite(b),P.BITE)&&near(g.bite(m),1)&&near(g.bite({owner:'B'}),P.BITE)&&near(g.bite({owner:'M'}),1));ok('적이 아닌 피해는 그대로',near(g.bite({kind:'awakening-shock'}),1)&&near(g.bite(undefined),1));g.rec(45);ok('모자란 만큼 더 아프다',near(g.bite(m),P.harm(45),1e-6),[g.bite(m),P.harm(45)]);}
// ── 깬 순간 ──
{const g=env({rec:93}),b=g.foe({boss:true,id:'B',nativeId:'dist00-boss',name:'문지기'}),got=[];g.A.onClear(d=>got.push(d));const off=g.A.onClear(()=>got.push('x'));off();g.hit(b,1);g.run('killEnemy')(b);g.run("completeRegion('dist00')");g.run("completeRegion('dist00')");
 ok('헬로 깨면 한 번만 알린다',got.length===1&&g.ev.length===1&&g.ev[0].type==='r3400:hell-clear',got);const d=got[0];ok('무엇을 깼는지 적혀 있다',d.id==='dist00'&&d.layer==='STORY'&&d.replay===false&&d.bosses[0].id==='dist00-boss'&&d.bosses[0].boss===true&&d.recovery===93&&d.level===80,d);ok('첫 클리어 포인트는 헬로 준다',g.A.paid('dist00','STORY')==='hell');}
{const g=env(),b=g.foe({boss:true});g.run("room.difficultyR63='easy'");g.hit(b,1);g.run("room.difficultyR63='hell'");g.hit(b,1);g.run("completeRegion('dist00')");ok('쉽게 치다가 헬로 바꾸면 헬 보상도 알림도 없다',g.A.paid('dist00','STORY')==='easy'&&!g.ev.length,g.A.paid('dist00','STORY'));}
{const g=env();g.run("room.difficultyR63='easy'");g.run('tick()');g.run("room.difficultyR63='hell'");ok('아직 아무도 치지 않았으면 바꿔도 헬',g.A.paid('dist00','STORY')==='hell');}
{const g=env({room:{id:'last301'}});g.run("completeRegion('last301')");ok('져야 끝나는 싸움은 알리지 않는다',!g.ev.length);}
{const g=env({replay:'hell'});g.run("completeRegion('dist00')");ok('다시 깨기도 알린다',g.ev.length===1&&g.ev[0].detail.replay===true);const h=env({replay:'easy'});h.run("completeRegion('dist00')");ok('다시 깨기를 쉽게 시작했으면 알리지 않는다',!h.ev.length);}
(async()=>{const g=env(),b=g.foe({boss:true});g.run("room.difficultyR63='normal'");g.hit(b,1);g.run("room.difficultyR63='hell'");const s=JSON.parse(JSON.stringify(g.run('serializeSave()')));ok('섞어 싸운 맵은 저장에 남는다',s.storyHellR3400?.low?.['STORY:dist00']==='normal',s);
 const h=env();h.sv=s;await h.run('restoreSave')(s);ok('이어 해도 섞어 싸운 맵이다',h.A.paid('dist00','STORY')==='normal');await h.run('restoreSave')({});const c=env();ok('헬로만 싸운 저장에는 아무것도 더하지 않는다',!('storyHellR3400' in c.run('serializeSave()')));
 {const q=env({rec:60});q.foe();q.run('tick()');q.run('tick()');ok('모자란 사람에게 들어설 때 한 번 알린다',q.run('toasts').length===1&&/90%/.test(q.run('toasts')[0]));const z=env({rec:95});z.foe();z.run('tick()');ok('넉넉하면 조용하다',!z.run('toasts').length);}
 // ── 연결 ──
 const site=path.join(R,'hospital-three-pc/site',FILE);ok('원본·실행본·빌드가 같다',S===rd('runtime-text/'+FILE)&&(!fs.existsSync(site)||S===fs.readFileSync(site,'utf8')));
 ok('자아 회복도·다시 하기 뒤에 실린다',html.indexOf('self-recovery-r2100.js"')<html.indexOf(FILE+'"')&&html.indexOf('memory-replay-r3355.js"')<html.indexOf(FILE+'"')&&html.split('src="./'+FILE+'"').length===2);
 ok('배포 목록에 있다',rd('runtime-manifest.json').includes('"'+FILE+'"')&&fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8').includes(FILE));
 ok('pages.yml 이 이 검사를 돌린다',/r96\/qa\/r3400\/r3400-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')));
 const {miss}=require('../r2066/cmap.cjs'),A=path.join(R,'runtime-text/assets/r2066');ok("'헬' 이 붓글씨·본문 글꼴에 있다",miss(path.join(A,'ink.woff2'),'이지노말하드헬')===''&&miss(path.join(A,'face.woff2'),'온전한 자아만이 버팁니다헬')==='');
 console.log(JSON.stringify({passed:pass,failed:fail}));process.exitCode=fail?1:0;})();
