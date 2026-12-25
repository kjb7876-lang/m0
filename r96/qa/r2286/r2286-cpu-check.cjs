// R2286 CPU 검사: 심해 연산거수(사몽 S-06) — 원화 그대로 배양 탑·세 다리·집게 팔과 포신 팔·등 방열판. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs.
// reach: 게임에서 잰 값. 근접 몹은 영웅에서 0.74~1.42칸(열다섯 번)에 멈춰 치고, 이 몹 크기로는 .66~1.27 m 다. 처음 범위 1.0~1.5 은 영웅 뒤까지 지나가는 값이었다.
require('../mob3d/lib.cjs')({round:'R2286',kind:'abyssBehemoth',name:'심해 연산거수',zone:'u201',samong:'sz115-S06-1',glb:'assets/r2286/s06-abyss-behemoth.glb',art:'assets/r380/mobs/',artFile:'dys-behemoth-v1.webp',others:['전선 절단자','변이된 사냥개 괴수','외계 침공군'],eye:[8,16],turn:14,rim:true,H:[1.95,2.2],low:.05,flat:.66,reach:[.66,1.16],hitY:[.7,1.4]},
({M,dur,rest,range,mm,span,ok})=>{
 // 다리 셋: 앞·뒤·왼쪽 세 곳만 땅을 짚는다
 const g=rest.filter(p=>p[1]<.04),near=(x,z)=>g.filter(p=>Math.hypot(p[0]-x,p[2]-z)<.36).length;const F=[[-.25,-.61],[-.25,.6],[.5,0]],n=F.map(([x,z])=>near(x,z));ok(n.every(k=>k>8),'세 발 '+n);ok(n.reduce((a,b)=>a+b)===g.length,'그 밖에는 땅에 닿지 않음 '+(g.length-n.reduce((a,b)=>a+b)));
 {const L=F.map(([x,z])=>rest.map((p,i)=>i).filter(i=>rest[i][1]<.04&&Math.hypot(rest[i][0]-x,rest[i][2]-z)<.36)),T=Array.from({length:25},(_,k)=>M.pose('Walk',dur.Walk*k/24)),up=T.map(P=>L.map(I=>Math.min(...I.map(i=>P[i][1]))));ok(L.every((_,k)=>Math.max(...up.map(u=>u[k]))>.08),'세 발이 모두 들림');ok(up.every(u=>u.filter(v=>v>.05).length<=1),'한 번에 한 발만 들어 둘은 늘 짚음');}
 // 공격: 탑을 뒤로 젖혔다가 앞으로 숙이며 집게와 포신을 함께 내민다
 {const R=t=>mm(M.pose('Attack',t),2)[1],top=t=>{const P=M.pose('Attack',t),h=mm(P,1)[1],q=P.filter(p=>p[1]>h-.2);return q.reduce((a,p)=>a+p[2],0)/q.length;};ok(R(.5)-R(.38)>.4,'젖혔다가 내밂 '+(R(.5)-R(.38)).toFixed(2));ok(top(.5)-top(.38)>.6,'탑이 앞으로 숙음 '+(top(.5)-top(.38)).toFixed(2));}
});
