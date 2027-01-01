'use strict';
// R4091 피격 번쩍임이 피해 크기를 따른다: 출혈 한 방울에 큰 일격처럼 화면이 붉어지지 않게. 진짜 게임을 켜서 맞은 뒤 그 겹의 진하기를 잰다. 색·손맛 검증은 아니다.
const {openGame}=require('../r1672/real-engine.cjs');let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,!c&&d!==undefined?JSON.stringify(d):'');};
(async()=>{const g=await openGame({seed:4091}),run=g.run;await g.go('dist03');await g.step(1);
 // 화면 시계(performance.now)를 직접 돌린다. 한 번 맞을 때마다 게임 시간을 2초 흘려 무적을 푼다. 피해 배율은 첫 타로 재서 맞춘다
 run('(()=>{let t=performance.now();window.__tock=ms=>{t+=ms;};performance.now=()=>t;})()');const EL="+(document.getElementById('hurtFlashR101')?.style.opacity||0)",show=ms=>run(`__tock(${ms});draw();`);
 let rate=1;const blow=async share=>{await g.step(2);run('room.enemies.length=0;');for(let i=0;i<12;i++)show(100);const rest=run(EL),lost=run(`(()=>{const M=maxHP();player.hp=M;hurt(M*${share/rate},{x:player.x+1,y:player.y,kind:'qa'});return(M-player.hp)/M;})()`);show(1);return{rest,lost:+lost.toFixed(4)};};
 rate=(await blow(.004)).lost/.004;
 const hit=async share=>{const q=await blow(share);q.peak=run(EL);show(100);q.mid=run(EL);for(let i=0;i<6;i++)show(100);q.end=run(EL);return q;};
 const a=await hit(.01),b=await hit(.06),c=await hit(.2),d=await hit(.5);console.log('     ',JSON.stringify({a,b,c,d}));
 ok(a.lost>0&&c.lost>.08&&c.lost>a.lost*4,'작은 피해와 큰 피해를 실제로 입혔다',{a,c});
 ok(a.peak>0&&a.peak<=.3,'체력 1% 남짓한 작은 피해는 옅게만 비친다',a.peak);ok(c.peak>=.6,'큰 일격은 지금처럼 진하다',c.peak);ok(d.peak<=.9&&d.peak>=c.peak-1e-6,'아무리 커도 지금의 최대값을 넘지 않는다',d.peak);
 ok(a.peak<b.peak+1e-6&&b.peak<=c.peak+1e-6,'피해가 클수록 진하다',[a.peak,b.peak,c.peak]);ok([a,b,c,d].every(q=>q.rest===0&&q.end===0),'모두 곧 사라진다',[a,b,c,d]);ok(c.mid<c.peak,'시간이 지나며 옅어진다');
 // 큰 일격이 가시기 전에 출혈이 한 번 스쳐도 번쩍임이 갑자기 꺼지지 않는다
 await blow(.2);const e=[run(EL)];run(`hurt(maxHP()*${.01/rate},{x:player.x+1,y:player.y,kind:'qa'})`);show(1);e.push(run(EL));ok(e[1]>=e[0]*.9,'큰 일격 곁의 작은 피해가 번쩍임을 끊지 않는다',e);
 console.log(`R4091 ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL 예외',e.stack);process.exit(1);});
