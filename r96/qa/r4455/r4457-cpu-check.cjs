'use strict';
/* R4457 그룹 회장의 교회(ep1b08)의 두 보스를 둘만의 싸움으로. 약속은 r4097/duel-check.cjs. 닿는 거리는 새 몸을 받기 전 어림값.
 *  시체경호체 = 되풀이: 넉넉히 베이면 쓰러지지만 일곱 갈래 신호가 팽팽해지며 일으켜 세우고, 일어서자마자 친다. 쓰러진 동안이 가장 큰 틈.
 *  그룹 회장 = 거둠: 맞으면 기술 하나가 한동안 잠긴다(영웅 머리 위에 그의 얼굴이 뜬 화면). 둘까지. 받아치면 모두 풀린다. 정본 "내 인장을 지우고 눈과 몸을 봉인했다"·"타인의 선택을 빼앗아"
 * 쓰는 법: node r4457-cpu-check.cjs [mb|boss] */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__';
const PARRY=`(()=>{const a=window.__e.attack;player.guard=false;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`;
const MB={zone:'ep1b08',id:'mb-ep1b08',keep:'일곱 갈래 장면 공격',tips:{chop:1.88,sweep:1.82,twin:[2.15,1.82],crush:1.7},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),cut=v=>run(`hitEnemy(window.__e,window.__e.maxHp*${v},{})`),line=()=>run(`(()=>{const L=${SC}.kit.strands.filter(q=>q.kind==='cable');return L.reduce((s,q)=>s+q.p[1][1],0)/L.length})()`);T(st().trait==='puppet','고유 특성 되풀이 '+st().trait);
 await play(4,()=>{hold();return true;});T(!st().fallen,'가만두면 쓰러지지 않음');T(run(SC+".kit.strands.filter(q=>q.kind==='cable').length")===7&&run(SC+".kit.things.filter(q=>q.kind==='pane').length")===0,'일곱 갈래 신호만 있고 회장의 얼굴은 없음');
 const h0=line();let n=0;await G.step(20,()=>{run('player.hp=maxHP()');hold();if(n++%6===0)cut(.01);return !st().fallen;});T(st().fallen,'넉넉히 베면 쓰러짐');
 let down=0,pull=0,strike=0,open=true,low=9,high=0,after=null,t1=0;await G.step(8,()=>{run('player.hp=maxHP()');hold();const s=st();if(s.fallen){down+=1/30;low=Math.min(low,line());if(run('!!window.__e.attack'))strike++;if(!run(D+'.inspect().open'))open=false;return true;}if(s.pulled){pull+=1/30;high=Math.max(high,line());if(run('!!window.__e.attack'))strike++;t1=run('time');return true;}const m=run('window.__e.attack?.r4093?.move||""');if(m){after=[m,run('time')-t1];return false;}return run('time')-t1<3;});
 T(down>=1.6&&down<=2.5&&open&&strike===0,'쓰러진 동안 오래 비고 치지 않음 '+down.toFixed(2)+' '+open+' '+strike);T(pull>=.4&&pull<=1,'신호가 당겨 일으키는 때가 보임 '+pull.toFixed(2));T(low<h0-.3&&high>h0+.1,'줄이 늘어졌다가 팽팽해짐 '+[h0,low,high].map(v=>v.toFixed(2)));
 T(after&&after[1]<.5,'일어서자마자 침 '+JSON.stringify(after));T(st().raised>=1,'다시 일어남');
 const d0=st();let par=0;await play(60,()=>{hold();run(PARRY);if(run(D+'.inspect().stagger')>.8&&par>=0){par++;return !st().fallen&&par<400;}return !st().fallen;});run('player.guard=false');T(st().fallen||st().falls>d0.falls,'받아치기만 해도 쓰러뜨릴 수 있음 '+st().falls);
 T(st().errors===0,'오류 없음 '+st().lastError);}};
const BOSS={zone:'ep1b08',id:'b08-boss',keep:'일곱 갈래 장면 공격',tips:{chop:2.41,sweep:1.84,twin:[2.03,2.31],crush:2.04},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),held=()=>run(SC+".kit.things.filter(q=>q.kind==='r4457-held').length"),left=()=>JSON.parse(run(`(()=>{const o={q:+player.specialCD||0};for(const k of ['w','e','r'])o[k]=Math.max(0,(+player.storyWER?.ready?.[player.hero+':'+k]||0)-time);return JSON.stringify(o)})()`)),locked=()=>Object.values(left()).filter(v=>v>.3&&v<300).length;T(st().trait==='seize','고유 특성 거둠 '+st().trait);
 const ready=()=>run("player.specialCD=0;player.storyWER=player.storyWER||{ready:{},buffs:{}};for(const k of ['w','e','r'])player.storyWER.ready[player.hero+':'+k]=0");
 /* 네 기술을 다 배운 영웅 */run("player.level=30;for(const k of 'QWER')window.__STORYWORLD_PROGRESSION_R62__.state(player).ranks['skill'+k+'R663']=1");
 /* 안 맞으면 안 잃는다 */await G.step(8,()=>{hold();run('player.hp=maxHP();player.invincible=1;player.invReason="블링크 회피"');ready();return true;});run('player.invincible=0');T(st().held===''&&locked()===0,'안 맞으면 아무것도 안 잠김 '+st().held);
 ready();await play(20,()=>{hold();return !st().held;});await play(.2,()=>{hold();return true;});T(st().held==='r'&&locked()===1,'맞으면 가장 아끼는 기술부터 하나 잠김 '+st().held+' '+JSON.stringify(left()));T(held()===1,'머리 위에 그의 얼굴이 뜬 화면 '+held());const l=left().r;T(l>4.5&&l<=6.1,'여섯 초쯤 잠김 '+l.toFixed(1));
 let most=0;await play(25,()=>{hold();most=Math.max(most,st().held.length);return most<2;});T(most===2,'또 맞으면 둘까지 '+most);
 /* 받아치면 모두 풀린다 */let par=null,had='';await play(60,()=>{hold();if(had&&run(D+'.inspect().stagger')>.8){par=[st().held,locked()];return false;}had=st().held;if(had)run(PARRY);return true;});run('player.guard=false');T(had&&par&&par[0]===''&&par[1]===0&&held()===0,'받아치면 모두 풀림 '+JSON.stringify(par));
 /* 제 재사용 시간은 건드리지 않는다 */run("player.storyWER.ready[player.hero+':r']=time+50");await play(25,()=>{hold();return st().held.length<1;});T(!st().held.includes('r')&&left().r>20,'제가 쓴 기술의 재사용 시간은 그대로 '+st().held+' '+left().r.toFixed(0));
 await G.step(8,()=>{hold();run('player.hp=maxHP();player.invincible=1;player.invReason="블링크 회피"');return !!st().held;});run('player.invincible=0');T(st().held===''&&held()===0,'때가 지나면 풀림');
 T(st().errors===0,'오류 없음 '+st().lastError);}};
require('../r4097/duel-check.cjs')(process.argv[2]==='mb'?MB:BOSS);
