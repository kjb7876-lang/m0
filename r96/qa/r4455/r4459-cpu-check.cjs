'use strict';
/* R4459 생체 부트로더(ep1b09)의 두 보스를 둘만의 싸움으로. 약속은 r4097/duel-check.cjs. 닿는 거리는 새 몸을 받기 전 어림값.
 *  연산핵 = 불러오기: 머리 위의 여덟 칸 막대가 차면 전선이 솟구치고, 다 쓰면 빈다. 베면 막대가 밀린다.
 *  사이보그 회장 = 읽기: 같은 기술로 거푸 베이면 읽혀서 얕아지고, 다른 기술이나 받아치기로 지운다. 마지막에는 손을 멈추고 곁에 머물기만 해도 이어져 무너진다. 정본 "공격 방식까지 학습하여 같은 기술이 두 번 통하지 않게 했다"·"나는 검을 내려놓았다"
 * 쓰는 법: node r4459-cpu-check.cjs [mb|boss] */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__',N='window.__STORYWORLD_SCENE_ATTACKS_R3050__';
const PARRY=`(()=>{const a=window.__e.attack;player.guard=false;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`;
const MB={zone:'ep1b09',id:'mb-ep1b09',keep:'생체 부트로더 장면 공격',tips:{chop:2.44,sweep:2.51,twin:[2.41,2.18],crush:2.39},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),cut=v=>run(`hitEnemy(window.__e,window.__e.maxHp*${v},{})`),bar=()=>run(SC+".kit.things.filter(q=>q.kind==='r4459-bar').length"),lit=()=>run(SC+".kit.things.filter(q=>q.kind==='r4459-bar'&&q.tint[1]>.8).length");T(st().trait==='boot','고유 특성 불러오기 '+st().trait);
 await play(30,()=>{hold();return !(st().load<1&&!st().booting&&!st().empty);});T(bar()===8&&run(SC+".kit.strands.filter(q=>q.kind==='leg').length")===0,'머리 위에 여덟 칸, 기계 다리는 아직 없음 '+bar());
 const t0=run('time');let top=0;await play(16,()=>{hold();const s=st();if(s.load>2&&s.load<6)top=Math.max(top,Math.abs(lit()-Math.floor(s.load)));return !s.booting;});const full=run('time')-t0;T(st().booting&&full>=6&&full<=14,'안 베면 아홉 초쯤 뒤 다 참 '+full.toFixed(1));T(top<=1,'켜진 칸이 막대와 같음 '+top);T(run(N+'.kit.now()?.name')==='솟구치는 전선','차면 전선이 솟구침 '+run(N+'.kit.now()?.name'));
 let strike=0,open=0;await play(8,()=>{hold();const s=st();if(s.booting){if(run('!!window.__e.attack'))strike++;return true;}if(s.empty){if(run(D+'.inspect().open'))open+=1/30;return true;}return false;});T(strike===0,'불러오는 동안 치지 않음 '+strike);T(open>=1.4&&open<=2.2&&st().load<1,'다 쓰면 막대가 비고 오래 빔 '+open.toFixed(2)+' '+st().load.toFixed(1));
 /* 베면 밀린다 */await play(12,()=>{hold();return st().load<4;});const l0=st().load;run('window.__e.hp=window.__e.maxHp*.97');for(let i=0;i<3;i++){await play(.15,()=>true);cut(.05);}const l1=st().load;T(l1<l0-1.2,'베면 막대가 밀림 '+l0.toFixed(1)+'→'+l1.toFixed(1));
 let boots=st().boots,i=0;await play(20,()=>{hold();if(i++%5===0)cut(.02);return true;});T(st().boots===boots,'쉬지 않고 베면 못 불러옴 '+(st().boots-boots));
 await play(20,()=>{hold();return st().load<5;});let par=null;await play(30,()=>{hold();const b=st().load;run(PARRY);if(run(D+'.inspect().stagger')>.8){par=[b,st().load];return false;}return !st().booting;});run('player.guard=false');T(par===null||par[1]<=par[0],'받아치면 밀림 '+JSON.stringify(par));
 T(st().errors===0,'오류 없음 '+st().lastError);}};
const BOSS={zone:'ep1b09',id:'b09-boss',keep:'생체 부트로더 장면 공격',tips:{chop:1.96,sweep:1.81,twin:[1.77,1.84],crush:1.78},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),hit=(v=.012)=>run(`(()=>{const e=window.__e,h=e.hp=e.maxHp*.97;hitEnemy(e,e.maxHp*${v},{});return h-e.hp})()`),copy=()=>run(SC+".kit.things.filter(q=>q.kind==='r4459-copy').length"),use=k=>run(k==='q'?'player.specialCD=8':"(player.storyWER=player.storyWER||{ready:{},buffs:{}}).ready[player.hero+':"+k+"']=time+8"),shut=()=>run('(()=>{const a=window.__e.attack;return !!a?.r4093&&a.elapsed>.15&&a.elapsed<.6})()');T(st().trait==='learn','고유 특성 읽기 '+st().trait);
 /* 네 기술을 다 배운 영웅 */run("player.level=30;for(const k of 'QWER')window.__STORYWORLD_PROGRESSION_R62__.state(player).ranks['skill'+k+'R663']=1");
 const atShut=async f=>{let r=null;await play(14,()=>{hold();if(!shut())return true;r=f();return false;});return r;};
 run("player.specialCD=0;player.storyWER=player.storyWER||{ready:{},buffs:{}};for(const k of ['w','e','r'])player.storyWER.ready[player.hero+':'+k]=0");let par=false;await play(40,()=>{hold();run(PARRY);par=run(D+'.inspect().stagger')>.8;return !par;});run('player.guard=false');T(par&&st().known===null&&copy()===0,'받아치면 읽은 것을 잊음 '+st().known);
 await play(3,()=>{hold();return true;});const fresh=await atShut(()=>hit());let k=0;await play(40,()=>{hold();if(k++%5===0)hit(.03);return !st().known;});await play(.1,()=>{hold();return true;});T(st().known==='a'&&copy()===1,'기본 공격만 거푸 하면 읽힘, 내 움직임의 환영이 뜸 '+st().known+' '+copy());
 const read=await atShut(()=>hit());T(read/fresh>=.4&&read/fresh<=.7,'읽힌 공격은 얕아짐 '+(read/fresh).toFixed(2));
 /* 다른 기술 */use('w');await G.step(.07,()=>{hold();run('player.hp=maxHP()');return true;});for(let i=0;i<9&&st().known;i++){hit(.03);await G.step(.05,()=>true);}T(st().known===null&&copy()===0,'다른 기술을 섞으면 잊음 '+st().known);
 /* 검을 내려놓음: 마지막 국면에서만 */await play(5,()=>{hold();return true;});T(!st().linked,'첫 국면에서는 손을 멈춰도 그대로 싸움');
 await G.step(14,()=>{run('window.__e.hp=window.__e.maxHp*.24;player.hp=maxHP()');return run(SC+'.kit.S.stage')<2;});T(run(SC+'.kit.S.stage')===2,'마지막 국면 '+run(SC+'.kit.S.stage'));
 let linked=0,t0=0,strike=0;const near=()=>run(`(()=>{const e=window.__e,d=Math.hypot(e.x-player.x,e.y-player.y);if(d>1.9)window.__toward(d,.08)})()`);await G.step(40,()=>{run('player.hp=maxHP()');near();if(!st().linked)run('window.__e.hp=Math.max(window.__e.hp,window.__e.maxHp*.22)');else return false;return true;});T(st().linked,'마지막 국면에서 손을 멈추고 곁에 있으면 이어짐');
 const h0=run('window.__e.hp/window.__e.maxHp');await G.step(2,()=>{run('player.hp=maxHP()');near();if(st().linked)linked+=1/30;if(run('!!window.__e.attack'))strike++;return true;});const h1=run('window.__e.hp/window.__e.maxHp');T(linked>=1.8&&strike===0,'이어진 동안 치지 않음 '+linked.toFixed(1)+' '+strike);T(h0-h1>.03,'이어진 동안 저절로 무너짐 '+h0.toFixed(2)+'→'+h1.toFixed(2));
 run('hitEnemy(window.__e,5,{})');await G.step(.3,()=>{run('player.hp=maxHP()');return true;});T(!st().linked,'다시 베면 끊어짐');
 let dead=false;await G.step(60,()=>{run('player.hp=maxHP()');near();dead=run('window.__e.hp<=0');return !dead;});T(dead,'검을 내려놓은 채로 끝낼 수 있음');
 T(st().errors===0,'오류 없음 '+st().lastError);}};
require('../r4097/duel-check.cjs')(process.argv[2]==='mb'?MB:BOSS);
