'use strict';
/* R4454 눈보라 속의 소년(ep1b06b)의 두 보스를 둘만의 싸움으로. 약속은 r4097/duel-check.cjs. 닿는 거리는 새 몸을 받기 전 어림값.
 *  겨울숲 파수 = 껍데기: 얼음을 두른 동안 빈틈 밖에서는 거의 안 베인다. 빈틈에 세 번 베거나 받아치면 깨지고, 맨몸인 동안에는 빈틈 밖에서도 깊다. 얼마 뒤 다시 언다.
 *  소년 맘몬 = 되받음: 쉬지 않고 몰아치면 웅크렸다가 눈보라로 밀어낸다(피해 없음). 손을 멈추고 기다리면 붙든 손이 풀려 오래 빈다. 정본 "어머니를 붙든 작은 손은 좀처럼 떨어지지 않았다"·"다시는 빼앗기지 않으려고 언제나 먼저 빼앗는 사람".
 * 쓰는 법: node r4454-cpu-check.cjs [mb|boss] */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__';
const cutter=run=>(v=40)=>run(`(()=>{const e=window.__e;e.hp=e.maxHp*.9;const h=e.hp;hitEnemy(e,${v},{});return h-e.hp})()`),shut=run=>run('(()=>{const a=window.__e.attack;return !!a?.r4093&&a.elapsed>.2&&a.elapsed<.5})()');
const MB={zone:'ep1b06b',id:'mb-ep1b06b',keep:'겨울숲 장면 공격',tips:{chop:2.05,sweep:2,twin:[2,2.17],crush:2.17},extra:async({run,play,T})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),ice=()=>run(SC+".kit.things.filter(q=>q.kind==='r4454-crust').length"),cut=cutter(run);T(st().trait==='crust','고유 특성 껍데기 '+st().trait);
 const wait=async(sec,f)=>play(sec,()=>{hold();return !f();});await wait(20,()=>st().crust===3);await play(.5,()=>{hold();return true;});T(st().crust===3&&ice()===3,'얼음 셋을 두름 '+st().crust+' '+ice());
 let a=0;await wait(12,()=>{if(shut(run)&&st().crust===3)a=cut();return a;});
 const seq=[];for(let k=0;k<3;k++){await wait(14,()=>{if(run(D+'.inspect().open')){cut(run('window.__e.maxHp')*.03);seq.push(st().crust);return true;}return false;});await wait(4,()=>!run(D+'.inspect().open'));}
 T(seq.join()==='2,1,0','빈틈에 벨 때마다 하나씩 깨짐 '+seq);T(st().bare>0&&ice()===0,'셋이 깨지면 맨몸 '+st().bare);
 let b=0;await wait(5,()=>{if(shut(run)&&st().bare>0)b=cut();return b;});T(a>0&&b/a>=2.5&&b/a<=6,'맨몸은 얼음을 둘렀을 때보다 훨씬 깊음 '+(b/a).toFixed(2));
 let back=false;await wait(14,()=>{back=st().crust===3;return back;});T(back,'얼마 뒤 다시 언다');
 let par=null;await play(40,()=>{hold();run(`(()=>{const a=window.__e.attack;player.guard=false;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`);if(run(D+'.inspect().stagger')>.8){par=st();return false;}return true;});run('player.guard=false');T(par&&par.crust===0&&par.bare>0,'받아치면 한꺼번에 깨짐 '+JSON.stringify(par&&[par.crust,par.bare]));
 T(st().errors===0,'오류 없음 '+st().lastError);}};
const BOSS={zone:'ep1b06b',id:'b06b-boss',keep:'눈보라 장면 공격',tips:{chop:2.42,sweep:2.68,twin:[2.41,2.43],crush:2.42},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97;player.hp=maxHP()'),dist=()=>run('Math.hypot(window.__e.x-player.x,window.__e.y-player.y)');T(st().trait==='repay','고유 특성 되받음 '+st().trait);
 const look=()=>run(SC+'.kit.S.repay||0');
 /* 쉬지 않고 몰아침: 초당 네 번 */let curl=0,far=0,at=null,hurtIn=0,strike=0,tell=0,lift=0,t0=0,jump=0,p0=null;run('window.__hurts=[]');
 await G.step(25,i=>{hold();const s=st();if(!s.curl&&at===null){if(dist()>1.9)run('window.__toward('+dist()+',.08)');if(i%8===0)run('hitEnemy(window.__e,2,{})');return true;}if(at===null){at=dist();t0=run('time');run('window.__hurts=[]');}if(s.curl){curl++;if(run('!!window.__e.attack'))strike++;lift=Math.max(lift,look());const p=JSON.parse(run('JSON.stringify([player.x,player.y])'));if(p0)jump=Math.max(jump,Math.hypot(p[0]-p0[0],p[1]-p0[1]));p0=p;if(dist()>at+.3&&!tell)tell=run('time')-t0;far=Math.max(far,dist());return true;}hurtIn=run('window.__hurts.reduce((s,q)=>s+q[1],0)');return false;});
 T(curl>0,'몰아치면 웅크림');T(tell>=.6&&tell<=1.3,'밀어내기 전에 웅크리는 때가 보임 '+tell.toFixed(2));T(far-at>=1.2,'눈보라가 멀리 밀어냄 '+(at||0).toFixed(1)+'→'+far.toFixed(1));T(jump<.5,'튀지 않고 밀림 한 장면 '+jump.toFixed(2)+'칸');T(strike===0&&hurtIn===0,'밀어내는 것은 아프지 않음 '+strike+' '+hurtIn);T(lift>.5,'둘레의 눈보라가 조여듦 '+lift.toFixed(2));
 /* 손을 멈추고 기다림 */await G.step(8,()=>{hold();return true;});await play(3,()=>{hold();return !!run('!!window.__e.attack');});/* 한 번 베고 손을 멈춘다 */run('hitEnemy(window.__e,2,{})');let open=0,wait0=run('time'),when=0,low=0,hit=0;await play(20,()=>{hold();const s=st();if(s.loose){if(!when)when=run('time')-wait0;open+=1/30;low=Math.min(low,look());if(run('!!window.__e.attack'))hit++;return true;}return open===0;});
 T(open>=1.7&&open<=2.6,'손을 멈추면 붙든 손이 풀려 오래 빔 '+open.toFixed(2)+'초');T(hit===0,'풀린 동안에는 치지 않음');T(low<-.5,'눈보라와 그림자가 가라앉음 '+low.toFixed(2));
 /* 경계: 보스가 제 자리 끝(가운데에서 4.5칸)에 있고 영웅이 그 바깥에 서 있을 때. 보스는 가운데에서 5칸 밖으로 못 나가므로(R431), 영웅을 그 너머로 밀면 둘이 못 만나 싸움이 안 끝났다 */
 await G.step(8,()=>{hold();return true;});run(`(()=>{const e=window.__e,c=__STORYWORLD_BOSS_ARENA_R431__.arena(e);window.__c={x:c.x,y:c.y};const at=(k,d)=>({x:c.x+Math.cos(k)*d,y:c.y+Math.sin(k)*d});let k=0;for(let i=0;i<24;i++){const q=i*Math.PI/12;if([4.5,5.5,6.5,7.5,8.5].every(d=>{const p=at(q,d);return !blocked(p.x,p.y,.52);})){k=q;break;}}window.__k=k;})()`);
 const put=()=>run(`(()=>{const e=window.__e,c=window.__c,k=window.__k;e.x=c.x+Math.cos(k)*4.5;e.y=c.y+Math.sin(k)*4.5;player.x=c.x+Math.cos(k)*5.9;player.y=c.y+Math.sin(k)*5.9;e.nav=[];})()`);let went=0,gone=0,end=0;
 await G.step(30,i=>{hold();const s=st();if(s.curl)went=1;else if(went){end=run('Math.hypot(player.x-window.__c.x,player.y-window.__c.y)');gone=dist();return false;}if(!went){put();if(i%8===0)run('hitEnemy(window.__e,2,{})');}return true;});
 T(went===1&&gone>=1.9,'무대 끝에서도 밀어냄 '+gone.toFixed(1)+'칸');T(went===1&&end<=6.2,'보스가 따라갈 수 있는 곳 안으로 밀어냄(가운데에서 '+end.toFixed(1)+'칸)'); T(st().errors===0,'오류 없음 '+st().lastError);}};
require('../r4097/duel-check.cjs')(process.argv[2]==='mb'?MB:BOSS);
