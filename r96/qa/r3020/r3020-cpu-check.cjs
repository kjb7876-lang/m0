// R3020 CPU 검사: 무한생존과 무한의 탑이 레벨·스킬·패시브 포인트를 함께 쓴다(사용자 2026-12-26 07:53Z
//  "무한의탑이랑 스킬등 레벨및 패시브포인트등 공유되게"). 헤드리스 논리 검사 — 화면·실플레이 검증 아님.
//  실제 파일을 vm 에 올려 확인한다: R1025·R1275·R663·R237·R169·R1477·정령수·완전 3D pure, 그리고 R600 에서 잘라 온 성장 부분.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
let pass=0,fail=0;const ok=(n,c,x)=>{if(c){pass++;console.log('PASS',n);}else{fail++;console.log('FAIL',n,x!==undefined?JSON.stringify(x).slice(0,300):'');}};
const near=(a,b,e=1e-9)=>Math.abs(a-b)<=e,T=(n,f)=>{try{f();}catch(e){ok(n+' (예외 '+String(e.message).slice(0,140)+')',false);}};
const seg=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error('조각 없음: '+a.slice(0,50));return s.slice(i,j);};
for(const f of ['survival-r600.js','tower-3d-r1431.js','tower-full3d-r1487.js','survival-tower-progression-r1477.js','passive-unlock-r1025.js','skill-growth-r663.js','auto-levelup-r237.js','upgrades-r169.js','spirit-beast-passive.js'])ok(f+': runtime-text 사본 = client-source',C(f)===RT(f));

// ── ① 성장 하나: R600 의 credit·towerXp·inRun·runLevel (실제 코드 조각) ──
const sv=C('survival-r600.js');
function run600({multi=false,guest=false,diff='normal',lv=1,xp=0,where='base',cheat=false,level=1,points=0}={}){
 const base={id:'b',survivalR600:{}},tower={id:'t',towerR1431:true},story={id:'s'};
 const c={console,Math,Number,Object,Array,String,isFinite,JSON,started:true,layer:'STORY',time:5,stageRoom:base,room:{base,tower,story}[where],base,tower,story,
  S:{active:true,over:false,multi,guest,diff,lv,xp,core:{lv:{}}},stats:{gems:0,levels:0},choiceQ:0,fails:[],snd(){},fail(e){c.fails.push(String(e));},fx(){},VFX:{},
  player:{hero:'hwando',level,points,hp:100,x:0,y:0,upgrades:{}},maxHP:()=>260+(c.player.level-1)*5,eachHero:f=>f(),mpHost:()=>c.S.multi,MP:()=>({pure:{autoCore:()=>null},onLevel(){}}),
  HERO_LEVEL_CAP:777,HEROES:{hwando:{power:10}},rank:id=>c.player.upgrades[id]||0,attackPower:()=>2*10*(1+.12*(c.player.upgrades.power||0)+.04*(c.player.level-1)),toast(){}};
 c.window=c;c.__STORYWORLD_CHEAT777__={active:()=>cheat};
 c.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__={pure:{reqLevel:f=>[1,3,5,8,11,14,18,22,26,30][f-1]||30}};vm.createContext(c);
 vm.runInContext('const G=(f,d)=>{try{const v=f();return v==null?d:v;}catch(_){return d;}};',c);
 return c;}
function load600(o){const c=run600(o);const one=re=>{const m=sv.match(re);return m?m[0]+'\n':'';};
 vm.runInContext(seg(sv,'const DIFFS=','const diffOf=')+one(/^const diffOf=.*$/m)+one(/^const xpNeed=.*$/m)+one(/^function levelUps.*$/m)+one(/^const live=.*$/m)+one(/^const here=.*$/m)+one(/^function baseAtk.*$/m)+one(/^const CAP=.*$/m)+seg(sv,'// ── R3020 성장 공유','// ── R3020 끝')+seg(sv,'function credit(v)','// ── 3택 강화 ──')+';this.api={credit,inRun,inTower,runLevel,towerXp,towerGain,towerGrowth,growthOf,towerTough,TOWER_TUNE,tuneAt};',c);return c;}
T('R600 성장 공유 조각',()=>{
 let c=load600({where:'tower'});ok('탑 안(무한생존 판): inRun 참·here 거짓',c.api.inRun()===true&&vm.runInContext('here()',c)===false);
 ok('본진: inRun 참',load600({where:'base'}).api.inRun()===true);ok('스토리 방: inRun 거짓',load600({where:'story'}).api.inRun()===false);
 c=load600({where:'tower'});c.S.active=false;ok('판이 끝난(혼자 여는 시험용) 탑: inRun 거짓',c.api.inRun()===false);
 ok('멀티·손님은 탑 공유 대상 아님',load600({where:'tower',multi:true}).api.inTower()===false&&load600({where:'tower',guest:true}).api.inTower()===false);
 c=load600({where:'base'});c.api.credit(52);ok('무한생존 레벨업: 레벨 2·패시브 포인트 +1·강화 +1',c.S.lv===2&&c.player.level===2&&c.player.points===1&&c.choiceQ===1,{lv:c.S.lv,p:c.player});
 c.api.credit(10);ok('레벨이 안 오르면 포인트 그대로(거듭 불려도 안 불어남)',c.player.points===1);
 c=load600({where:'base'});c.api.credit(52+74+96);ok('한 번에 세 레벨: 포인트 +3',c.S.lv===4&&c.player.points===3,{lv:c.S.lv,pt:c.player.points});
 c=load600({where:'base',multi:true});c.api.credit(52);ok('멀티 무한생존은 예전 그대로(포인트 없음)',c.S.lv===2&&c.player.points===0);
 ok('탑 경험치: 처음 깬 층 = 그 층 권장 레벨 한 번 오를 만큼(보스 경험치가 더 크면 그것)',c.api.towerGain(90,1,true)===90&&c.api.towerGain(90,30,true)===30+22*30);
 ok('다시 깬 층 = 보스 경험치 60%',c.api.towerGain(90,30,false)===54);
 ok('경계: 0·음수·NaN 경험치는 0',[0,-5,NaN,undefined].every(v=>c.api.towerGain(v,5,true)===0&&c.api.towerGain(v,5,false)===0));
 c=load600({where:'tower'});const g=c.api.towerXp(90,1,true);ok('탑에서 레벨업 → 무한생존 레벨·영웅 레벨·포인트가 바로 오름',g===90&&c.S.lv===2&&c.player.level===2&&c.player.points===1&&c.choiceQ===1,{g,lv:c.S.lv});
 ok('탑에서 쌓인 강화가 창을 저절로 띄우지 않음(층을 이어 오르는 길을 막지 않게)',!c.S.forceChoice&&c.choiceQ===1);
 c=load600({where:'base'});ok('본진·스토리에서 탑 경험치 거절',c.api.towerXp(90,1,true)===0&&c.S.lv===1&&load600({where:'story'}).api.towerXp(90,1,true)===0);
 c=load600({where:'tower'});c.S.over=true;ok('끝난 판에는 탑 경험치 없음',c.api.towerXp(90,1,true)===0);
 ok('판 레벨: 이어 온 영웅 레벨이 아니라 무한생존 레벨',load600({lv:4,level:40}).api.runLevel()===4);
 ok('777 이면 적은 레벨을 씀',load600({lv:4,level:300,cheat:true}).api.runLevel()===300);
 c=load600({where:'tower',lv:1,level:1});let q=c.api.towerGrowth(1);ok('성장 없음: 완전 3D 배율 1',q.hit===1&&q.vital===1,q);
 c.player.level=9;c.player.upgrades.power=3;q=c.api.towerGrowth(1);ok('레벨 9·공격 3단계: 완전 3D 공격 배율 = 1+.36+.32',near(q.hit,1.68,1e-6),q);
 c.player.level=700;c.player.upgrades.power=20;q=c.api.towerGrowth(1);ok('배율 상한 공격 2·체력 1.6',q.hit===2&&q.vital===1.6,q);
 // 실제 게임은 최대 체력이 늘 777 이고(R71) 체력 성장은 받는 피해 감소로 나타난다 → 777 을 그대로 견주면 성장이 없어도 1.6배가 된다.
 const real=o=>{const k=load600(o);k.maxHP=()=>777*(k.relic||1);k.__STORYWORLD_HEALTH_R71__={maxHP:777,legacyMaxHP:()=>260+35*(k.player.upgrades.vital||0)+5*(k.player.level-1)};return k;};
 let h=real({where:'tower',lv:1,level:1});q=h.api.towerGrowth(1);ok('최대 체력 777 고정: 성장 없으면 체력 배율 1',q.vital===1&&q.hit===1,q);
 h.player.level=30;Object.assign(h.player.upgrades,{power:7,vital:6});q=h.api.towerGrowth(10);ok('777 고정: 권장 레벨의 보통 성장이면 공격·체력 배율 1',near(q.hit,1,1e-6)&&near(q.vital,1,1e-6),q);
 h.player.upgrades={};q=h.api.towerGrowth(10);ok('보통 성장보다 덜 커도 1 아래로 안 내려감',q.hit===1&&q.vital===1,q);
 h.player.level=50;h.player.upgrades={power:8,vital:6};q=h.api.towerGrowth(10);ok('권장보다 더 키우면 배율이 오름',q.hit>1.2&&q.vital>1.1,q);
 c=load600({where:'tower'});const TN=c.api.TOWER_TUNE,rows=['quarter','full3d'];ok('난이도 맞춤 표: 칸 수가 같고 모두 .5~4',rows.every(r=>TN[r].length===TN.lv.length&&TN[r].every(v=>v>=.5&&v<=4)),TN);
 ok('맞춤 값: 권장 레벨 칸에서 표 값, 표 너머는 끝값',c.api.towerTough(10)===TN.quarter[TN.lv.indexOf(30)]&&c.api.tuneAt(999,TN.quarter)===TN.quarter.at(-1)&&c.api.towerTough(1,'full3d')===TN.full3d[0]);
 ok('맞춤 값: 사이는 직선',near(c.api.tuneAt(3,[1,3],[1,5]),2)&&c.api.tuneAt(NaN,[1,3],[1,5])===1&&c.api.tuneAt(9,[1,3],[1,5])===3);
 ok('무한생존 판 밖(시험용 탑)·멀티·본진은 맞춤 없음',[{where:'base'},{where:'story'},{where:'tower',multi:true}].every(o=>load600(o).api.towerTough(10)===1));
 h=real({where:'tower',lv:1,level:1});h.relic=1.2;q=h.api.towerGrowth(1);ok('777 고정: 최대 체력 유물 20% 도 반영',near(q.vital,1.2,1e-6),q);
 c.player.level=1;c.player.upgrades={};q=c.api.towerGrowth(10);ok('권장 레벨보다 낮아도 1 아래로는 안 내려감(예전보다 어려워지지 않음)',q.hit===1&&q.vital===1,q);
});
ok('강화 고르기 창이 탑에서도 열림(showChoice·renderChoice 가 inRun 을 봄)',/function showChoice\(\)\{if\(choosing\|\|!inRun\(\)/.test(sv)&&/pickRem>0&&inRun\(\)/.test(sv));
ok('API: inRun·runLevel·towerXp·towerGrowth 공개, pool·apply 이름 그대로',/\binRun,runLevel,towerXp,towerGrowth\b/.test(sv)&&/^function pool\(\)/m.test(sv)&&/^function apply\(o\)/m.test(sv));

// ── ② 탑에서도 무한생존 해금표 (R1025·R1275·R663·R237) ──
function mk(o={}){const L={},st={ranks:{...o.ranks},clears:{},pointDropClaimsR64:{'r64:skillgrowth-r663':true}},defs=[];
 const c={console,JSON,Math,Number,Object,Array,String,Set,WeakMap,Map,isFinite,Date,started:true,modal:null,loading:false,storyScene:null,time:0,layer:'STORY',
  UPGRADES:o.UP||[],rank:id=>c.player.upgrades[id]||0,upgradeKey:u=>u.id,player:{hero:'hwando',hp:100,level:o.level||1,points:o.points||0,upgrades:{},storyWER:{ready:{},buffs:{}}},visited:new Set(),progress:{STORY:{},DREAM:{}},
  HEROES:{hwando:{special:'정화 연참',name:'환도'}},toast(){},updateHUD(){},saveGame(){},localStorage:{getItem:()=>null,setItem(){}},maxHP:()=>300,sound(){},
  document:{readyState:'complete',getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},classList:{add(){},remove(){},toggle(){}}}),head:{appendChild(){}},body:{classList:{contains:()=>false}}},setTimeout:()=>0,setInterval:()=>0,window:{}};
 const W=c.window;W.window=W;W.addEventListener=(t,f)=>{(L[t]=L[t]||[]).push(f);};c.addEventListener=W.addEventListener;
 const s={where:o.where||'tower',lv:o.lv||1};W.__STORYWORLD_SURVIVAL_R600__={here:()=>s.where==='base',active:()=>s.where!=='story',state:()=>s.where!=='story'?{lv:s.lv}:null,inRun:()=>s.where!=='story',runLevel:()=>s.lv,wings:{S:()=>({lv:s.lv})}};
 if(o.coop)W.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};
 if(o.kills!=null){const need=JSON.parse(JSON.stringify({blink:1,special:3}));W.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__={filterOffers:a=>s.where==='story'?a:a.filter(x=>(need[x.key||x.id]||0)<=o.kills),pure:{needSkill:k=>need[k]||0}};}
 W.__STORYWORLD_WER__=Object.freeze({defs:{hwando:{w:['a',5],e:['b',5],r:['c',5]}},cast(){return true;}});const ranks=id=>Number(st.ranks[id])||0;
 W.__STORYWORLD_PROGRESSION_R62__=Object.freeze({defs,state:()=>st,ranks,purchase(id){const d=defs.find(x=>x.id===id);if(!d)return false;const k=Number(d.cost)||1;if(c.player.points<k||ranks(id)>=(d.maxRank??99))return false;c.player.points-=k;st.ranks[id]=ranks(id)+1;return true;}});
 vm.createContext(c);vm.runInContext('var special=function(){return true;};var tick=function(){},hitEnemy=function(){},fx=function(){},makeShot=function(){},delay=function(){},moveActor=function(){},clearLine=function(){},blocked=function(){},findPath=function(){},killEnemy=function(){};var serializeSave=function(){return {};};',c);
 const errs=[];for(const f of ['passive-growth-r971.js','passive-unlock-r1025.js','skill-unlock-r1275.js','skill-growth-r663.js','upgrades-r169.js','auto-levelup-r237.js','spirit-beast-passive.js'])try{vm.runInContext('var window=this.window;'+C(f),c,{filename:f});}catch(e){errs.push(f+': '+e.message);}
 (L.load||[]).forEach(f=>{try{f();}catch(e){errs.push(e.message);}});
 return{c,W,st,s,errs,u:W.__STORYWORLD_PASSIVE_UNLOCK_R1025__,l:W.__STORYWORLD_SKILL_UNLOCK_R1275__,g:W.__STORYWORLD_SKILL_GROWTH_R663__,a:W.__STORYWORLD_AUTOLEVEL_R237__,b:W.__STORYWORLD_UPGRADES_R169__};}
T('해금표',()=>{
 let m=mk({where:'tower',lv:5,level:5});ok('모듈이 오류 없이 올라옴',m.errs.length===0,m.errs);
 ok('탑: 무한생존 해금표를 씀',m.u.mode()==='survival'&&m.l.mode()==='survival'&&m.u.level()===5);
 ok('탑 Lv5: Q·W·E·R 모두 열림(포인트로 다시 배우지 않음)',['q','w','e','r'].every(k=>!m.g.locked(k)));
 ok('열린 칸은 1단계로 배운 것으로 적힘',['skillQR663','skillWR663','skillER663','skillRR663'].every(k=>m.st.ranks[k]===1),m.st.ranks);
 m=mk({where:'tower',lv:1});ok('탑 Lv1: Q 잠김(무한생존과 같음)',m.g.locked('q')===true&&!(m.st.ranks.skillQR663>0));m.s.lv=2;ok('탑에서 Lv2 가 되면 바로 Q 열림·W 잠김',m.g.locked('q')===false&&m.g.locked('w')===true);
 m.s.where='base';ok('본진으로 돌아와도 같은 상태',m.g.locked('q')===false&&m.g.locked('w')===true&&m.st.ranks.skillQR663===1);
 m=mk({where:'tower',lv:30,level:30});ok('탑 Lv30: 확률 패시브 1 열림·2 잠김(30·31·32)',!m.l.locked('p1')&&m.l.locked('p2')&&m.u.levels('survival')[0]===30&&m.u.unlocked('hwando','moon')&&!m.u.unlocked('hwando','clones'));
 m=mk({where:'base',lv:5,level:5,ranks:{skillQR663:4}});m.g.locked('q');ok('이미 올린 단계는 안 낮춤',m.st.ranks.skillQR663===4);
 m=mk({where:'story',level:5});m.g.locked('q');ok('스토리는 예전 그대로: 점수로 배우기 전엔 잠김·77·78·79',m.u.mode()==='story'&&m.g.locked('q')===true&&!(m.st.ranks.skillQR663>0)&&m.l.at('p1')===77,m.st.ranks);
 m=mk({where:'base',lv:5,coop:true});m.g.locked('q');ok('멀티: 잠금은 문턱만·배운 표시 안 씀(예전 그대로)',m.g.locked('q')===false&&!(m.st.ranks.skillQR663>0));
});
T('포인트 쓰기',()=>{const UP=[{id:'power',name:'공격',text:'',max:5},{id:'blink',name:'블링크',text:'',max:5}];
 for(const where of ['base','tower']){const m=mk({where,lv:5,level:5,points:40,UP});['q','w','e','r'].forEach(k=>m.g.locked(k));for(let i=0;i<12;i++)m.a.step?m.a.step(true):null;
  ok(where+': 포인트로 기술 단계가 오름',['skillQR663','skillWR663','skillER663','skillRR663'].some(k=>m.st.ranks[k]>=2),m.st.ranks);}
 let m=mk({where:'tower',lv:5,level:5,points:3,UP,kills:0});ok('탑 보스로 여는 강화는 포인트로 앞질러 못 삼',m.b.buyTalent('blink')===false&&m.c.player.points===3&&m.b.buyTalent('power')===true&&m.c.player.points===2);
 m=mk({where:'tower',points:3,UP,kills:1});ok('보스를 잡아 열린 뒤에는 삼',m.b.buyTalent('blink')===true);
 m=mk({where:'story',points:3,UP,kills:0});ok('스토리는 그대로 삼',m.b.buyTalent('blink')===true);});

// ── ③ R1477: 층을 깨면 경험치 한 번 ──
T('R1477 경험치',()=>{const S={active:true,over:false,ready:true,lv:9,diff:'normal'},base={id:'b',survivalR600:{}},got=[];const c={console,S,room:base,layer:'STORY',loading:false,player:{hp:9},localStorage:{getItem:()=>null}};c.window=c;
 c.__STORYWORLD_SURVIVAL_R600__={here:()=>c.room===base,coop:{multi:()=>false},wings:{S:()=>S,on:()=>true,busy:()=>false},towerXp:(...a)=>{got.push(a);return a[0];}};c.__STORYWORLD_HERO_DEFENSE_R720__={give:()=>true};
 vm.createContext(c);vm.runInContext(C('survival-tower-progression-r1477.js'),c);const P=c.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__;
 const go=f=>{const t=P.begin();const st={towerR1431:true,towerInfoR1431:{floor:f}};c.room=st;const boss={towerR1431:true,hp:0,deadRecorded:true,xpR3020:93};const r=[P.clear(t,st,boss),P.clear(t,st,boss)];c.room=base;P.returned(t,st);return r;};
 let r=go(1);ok('1층 처음: 경험치 한 번만(권장 레벨·처음 표시 전달)',r[0]===true&&r[1]===false&&got.length===1&&got[0][0]===93&&got[0][1]===1&&got[0][2]===true,got);
 go(2);go(1);ok('2층 권장 레벨 3, 다시 깬 1층은 처음 아님',got[1]?.[1]===3&&got[1]?.[2]===true&&got[2]?.[2]===false,got);});
ok('탑이 보스 경험치를 버리지 않고 보스에 적어 둠',/gainXP=function\(v?,?\.\.\.a\)\{if\(here\(\)&&inKill\)\{[^}]*xpR3020/.test(C('tower-3d-r1431.js')));

// ── ④ 완전 3D: 공격·체력·기술 단계·잠금이 같은 성장을 따름 ──
T('완전 3D',()=>{const c={console,Math,Number,Object,Array,String,JSON,Set,Map,WeakMap,isFinite,localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>0,setTimeout:()=>0,clearInterval(){},addEventListener(){},location:{search:''},performance:{now:()=>0},navigator:{}};c.window=c;vm.createContext(c);vm.runInContext(C('tower-full3d-r1487.js'),c);
 const p=c.__STORYWORLD_TOWER_FULL3D_R1487__.pure,S=p.SKILLS.melee.w;
 ok('기술 1단계 = 예전 그대로',p.rankSkill(S,1)===S&&p.rankSkill(S,0)===S);const q=p.rankSkill(S,7);ok('기술 7단계: 피해·범위 ×1.48, 이름·재사용 그대로',near(q.dmg,S.dmg*1.48)&&near(q.range,S.range*1.48)&&q.cd===S.cd&&q.name===S.name);
 ok('이상한 단계는 1·7 로 자름',p.rankSkill(S,NaN)===S&&near(p.rankSkill(S,99).dmg,S.dmg*1.48));
 const s=C('tower-full3d-r1487.js');ok('diffNow 가 성장(공격·체력)을 곱함·1초 상한 .06 은 그대로',/function diffNow\(\)\{[^\n]*towerGrowth/.test(s)&&/BOSS_DPS=\{cap:\.06,win:1\}/.test(s));
 ok('Q·W·E·R 입력이 같은 잠금을 물음',/lock3d\('q'\)/.test(s)&&/lock3d\(k\)/.test(s));});
console.log('R3020 cpu:',pass,'pass',fail,'fail');process.exit(fail?1:0);
