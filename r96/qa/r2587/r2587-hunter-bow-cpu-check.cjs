// R2587 헌터가 쉬거나 달릴 때 활과 시위가 몸을 꿰뚫지 않는다 — 계산 회귀(Node, 그래픽 없음)
//  사용자(12-25) "모션들 영웅 … 최대한 aaa급에 가깝게 … 버그만 없게". 고치기 전: 쉬는 자세는 시위와 윗고자가 배와 가슴을 300곳 넘게, 달리는 자세는 가슴을 한 바퀴 평균 125곳 꿰뚫었다
//  node r96/qa/r2587/r2587-hunter-bow-cpu-check.cjs
const bow=require('./bow.cjs'),{hypot,max,min,acos,PI}=Math;let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));},r2=v=>+v.toFixed(2);
const span=(a,b,k)=>Array.from({length:k},(_,i)=>a+(b-a)*i/k),avg=R=>R.reduce((s,x)=>s+x.n,0)/R.length,worst=R=>R.reduce((a,b)=>b.n>a.n?b:a),at=(q,name)=>{const k=q.rig.ix[name]*3;return[0,1,2].map(i=>q.rig.P[k+i]);},d=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const bend=(q,a,b)=>{const A=q.rig.ix[a]*4,B=q.rig.ix[b]*4,Q=q.rig.Q;let s=0;for(let i=0;i<4;i++)s+=Q[A+i]*Q[B+i];return 2*acos(min(1,Math.abs(s)))*180/PI;};
(async()=>{const calm=await bow([[0,{calm:true}]],span(.8,5.6,12)),ready=await bow([[0,{calm:false}]],[1,2,3]),run=await bow([[0,{calm:false}],[.5,{moving:true}]],span(1.5,2.09,16));
 let w=worst(calm);ok(w.n<=2,'쉬는 자세: 한 바퀴(4.8초) 내내 활과 시위가 몸을 안 뚫는다(손에 쥔 자리 빼고)',[w.n,w.hit]);
 w=worst(run);ok(avg(run)<=3&&w.n<=9,'달리기: 한 바퀴 평균 3곳, 가장 심해도 9곳 안쪽(시위가 팔 보호대를 스치는 것)',[r2(avg(run)),w.n,w.hit]);ok(run.every(q=>!/Spine|Pelvis/.test(q.hit)),'달리기: 시위가 가슴과 배를 지나지 않는다',run.map(q=>q.hit).filter(h=>/Spine|Pelvis/.test(h)).length);
 ok(ready.every(q=>/^Weapon_Socket_R:\d+$|^$/.test(q.hit)),'싸울 자세는 예전 그대로 시위에 건 손가락만 닿는다',ready.map(q=>q.hit));
 ok(calm.every(q=>q.low>.03&&q.low<.45),'쉬는 자세: 아랫고자가 땅에 안 묻히고 옆으로 내려 든다 [m]',r2(min(...calm.map(q=>q.low))));ok(run.every(q=>q.low>.10),'달리기: 활 끝이 땅에 안 끌린다 [m]',r2(min(...run.map(q=>q.low))));
 // 손이 활을 놓치지 않는다: 활 뿌리와 활 쥔 손 사이가 싸울 자세와 같다
 const grip=q=>min(d(at(q,'Weapon'),at(q,'Weapon_Socket_L')),d(at(q,'Weapon'),at(q,'Weapon_Socket_R'))),g0=grip(ready[0]);ok([...calm,...run].every(q=>Math.abs(grip(q)-g0)<.02),'활은 늘 손에 쥔 자리에 있다 [m]',[r2(g0),r2(max(...calm.map(grip))),r2(max(...run.map(grip)))]);
 const side=d(at(ready[0],'Weapon'),at(ready[0],'Weapon_Socket_L'))<d(at(ready[0],'Weapon'),at(ready[0],'Weapon_Socket_R'))?'L':'R',wr=q=>bend(q,'Forearm_'+side,'Weapon_Socket_'+side);ok([...calm,...run].every(q=>wr(q)<=max(...ready.map(wr))+3),'활 쥔 손목이 싸울 자세보다 더 돌아가지 않는다 [도: 싸울 자세, 쉬기, 달리기]',[Math.round(max(...ready.map(wr))),Math.round(max(...calm.map(wr))),Math.round(max(...run.map(wr)))]);
 // 자세가 바뀌는 사이: 쉬기 ↔ 달리기 ↔ 멈춤에서 잠깐 스치는 것까지
 const arms=q=>q.hit.split(' ').filter(h=>h&&!/^Weapon_Socket/.test(h)).reduce((s,h)=>s+ +h.split(':')[1],0),mean=R=>R.reduce((s,q)=>s+arms(q),0)/R.length;
 const stops=[];for(const t of[1.4,1.55,1.7,1.85])stops.push(mean(await bow([[0,{calm:true}],[.5,{moving:true}],[t,{moving:false}]],span(t+.03,t+.40,8))));ok(stops.every(v=>v<=30),'달리다가 멈춰 쉬기: 활이 가슴을 쓸고 지나가지 않는다(네 걸음 때, 평균 30곳 안쪽)',stops.map(r2));
 for(const [k,a,b]of[['쉬다가 달리기 시작',{calm:true},{moving:true}],['쉬다가 싸울 자세',{calm:true},{calm:false}],['싸울 자세에서 쉬기',{calm:false},{calm:true}]]){const v=mean(await bow([[0,a],[1.2,b]],span(1.22,1.70,8)));ok(v<=30,k+': 평균 30곳 안쪽',r2(v));}
 console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);})();
