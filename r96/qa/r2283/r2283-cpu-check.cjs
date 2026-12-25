// R2283 CPU 검사: 방벽 돌진체(사몽 S-06) — 원화 그대로 소라 껍데기·겹친 등판·땅까지 내려온 쟁기 머리·넓적한 발 넷. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs.
// reach: 게임에서 잰 영웅 자리는 모델 0.80 m 앞(px 160 이라 다른 몹보다 크게 그려짐), 영웅 앞면은 약 0.6 m. 처음 판의 1.05~1.55 는 영웅 뒤까지 지나가는 값이라 같은 폭으로 옮겼다.
require('../mob3d/lib.cjs')({round:'R2283',kind:'bulwarkCharger',name:'방벽 돌진체',zone:'u201',samong:'sz115-S06-1',glb:'assets/r2283/s06-bulwark-charger.glb',art:'assets/r380/mobs/',artFile:'dys-bulwark-v2.webp',others:['막익 급습체','낫팔 잠복체','외계 침공군'],eye:[8,16],turn:14,rim:true,H:[1.05,1.3],low:.08,deathLow:.09,flat:.9,reach:[.72,1.22],hitY:[.05,.75]},
({M,dur,rest,range,mm,span,ok})=>{
 const z=mm(rest,2),x=mm(rest,0);ok(z[1]-z[0]>1.5*(x[1]-x[0]),'앞뒤로 긴 몸 '+((z[1]-z[0])/(x[1]-x[0])).toFixed(2));
 // 발 넷: 네 귀퉁이에 디디고 배 밑은 비어 있다
 for(const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,1]])ok(rest.some(p=>p[1]<.03&&p[0]*a>.2&&(p[2]+.15)*b>.25),'발 '+a+' '+b);ok(!rest.some(p=>p[1]<.12&&Math.abs(p[0])<.1&&p[2]<.55),'배 밑은 비어 있음');
 // 걷기: 네 발이 차례로 들린다
 {const L=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>rest.map((p,i)=>i).filter(i=>rest[i][1]<.04&&rest[i][0]*a>.2&&(rest[i][2]+.15)*b>.25)),up=L.map(I=>Math.max(...range('Walk',P=>Math.min(...I.map(i=>P[i][1])),24)));ok(up.every(u=>u>.05),'네 발이 모두 들림 '+up.map(u=>u.toFixed(2)));}
 // 들이받기: 웅크리며 뒤로 물러났다가 .5초에 온몸이 앞으로
 {const R=t=>mm(M.pose('Attack',t),2)[1],hit=R(.5),pre=R(.38);ok(hit-pre>.35,'물러났다가 들이받음 '+(hit-pre).toFixed(2));const B=t=>mm(M.pose('Attack',t),2)[0];ok(B(.5)-B(.38)>.3,'몸통째 나아감 '+(B(.5)-B(.38)).toFixed(2));}
});
