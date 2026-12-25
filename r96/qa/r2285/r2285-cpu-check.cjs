// R2285 CPU 검사: 변이된 사냥개 괴수(사몽 S-06) — 원화 그대로 뼈가 드러난 네발 짐승·등판과 초록 유리통·이빨 드러난 해골 머리. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs.
// reach: 게임에서 잰 값. 근접 몹은 영웅에서 0.74~1.42칸(열다섯 번)에 멈춰 치고, 이 몹 크기로는 .44~.84 m 다. 처음 범위 .8~1.5 은 영웅 뒤까지 지나가는 값이었다.
require('../mob3d/lib.cjs')({round:'R2285',kind:'mutantHound',name:'변이된 사냥개 괴수',zone:'u201',samong:'sz115-S06-1',glb:'assets/r2285/s06-mutant-hound.glb',art:'assets/r375/mobs/',artFile:'plague-hound.webp',others:['막익 급습체','낫팔 잠복체','외계 침공군'],eye:[8,16],turn:14,rim:true,H:[.8,1.35],low:.08,deathLow:.09,flat:.75,reach:[.44,.84],hitY:[.35,1.25]},
({M,dur,rest,range,mm,span,ok})=>{
 const z=mm(rest,2),x=mm(rest,0);ok(z[1]-z[0]>1.8*(x[1]-x[0]),'앞뒤로 긴 몸 '+((z[1]-z[0])/(x[1]-x[0])).toFixed(2));
 // 발 넷: 네 귀퉁이에 디디고 배 밑은 비어 있다
 const c=(()=>{const f=rest.filter(p=>p[1]<.03).map(p=>p[2]);return (Math.min(...f)+Math.max(...f))/2;})();
 const foot=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>rest.map((p,i)=>i).filter(i=>rest[i][1]<.04&&rest[i][0]*a>.03&&(rest[i][2]-c)*b>.1));foot.forEach((I,i)=>ok(I.length>3,'발 '+(i+1)));ok(!rest.some(p=>p[1]<.15&&Math.abs(p[2]-c)<.08),'배 밑은 비어 있음');
 // 걷기: 네 발이 차례로 들린다
 {const up=foot.map(I=>Math.max(...range('Walk',P=>Math.min(...I.map(i=>P[i][1])),24)));ok(up.every(u=>u>.05),'네 발이 모두 들림 '+up.map(u=>u.toFixed(2)));}
 // 물기: 엉덩이를 낮춰 물러났다가 .5초에 온몸이 앞으로 뛰어든다. 뛰어드는 동안 앞발이 뜬다
 {const R=t=>mm(M.pose('Attack',t),2)[1];ok(R(.5)-R(.38)>.35,'물러났다가 뛰어듦 '+(R(.5)-R(.38)).toFixed(2));const P=M.pose('Attack',.48);ok([1,3].every(k=>Math.min(...foot[k].map(i=>P[i][1]))>.12),'앞발이 뜸');}
});
