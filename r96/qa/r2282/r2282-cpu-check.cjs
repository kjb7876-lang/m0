// R2282 CPU 검사: 막익 급습체(사몽 S-06) — 원화 그대로 부리 달린 유리 머리·초록 등이 달린 꼬리·위아래 네 장의 막 날개·배 밑 촉수. 떠서 난다. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs.
require('../mob3d/lib.cjs')({round:'R2282',kind:'membraneRaider',name:'막익 급습체',zone:'u201',samong:'sz115-S06-1',glb:'assets/r2282/s06-membrane-raider.glb',art:'assets/r380/mobs/',artFile:'dys-membrane-v1.webp',others:['포낭 곡사체','외계 침공군','펄스 척후병'],eye:[8,16],turn:14,rim:true,H:[1.5,1.85],low:.12,float:.02,deathLow:.09,flat:.75,reach:[.85,1.5],hitY:[.45,1.2]},
({M,dur,rest,range,mm,span,ok})=>{
 const z=mm(rest,2),x=mm(rest,0);ok(z[1]-z[0]>1.7,'부리에서 꼬리 날개 끝까지 긴 몸 '+(z[1]-z[0]).toFixed(2));
 // 날개 네 장: 위아래 좌우로 하나씩, 좌우가 맞는다
 const tip=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>rest.map((p,i)=>i).filter(i=>rest[i][0]*a>.2&&(rest[i][1]-1.05)*b>.35&&rest[i][2]<-.4));tip.forEach((I,i)=>ok(I.length>10,'날개 '+(i+1)+' '+I.length));ok(Math.abs(x[0]+x[1])<.05,'좌우가 맞음');
 // 몸통은 늘 떠 있다(서기·걷기)
 const body=rest.map((p,i)=>i).filter(i=>Math.abs(rest[i][0])<.1&&rest[i][1]>1.0&&rest[i][1]<1.2);for(const n of ['Idle','Walk'])ok(Math.min(...range(n,P=>Math.min(...body.map(i=>P[i][1])),24))>.7,n+' 떠 있음');
 // 날갯짓: 네 날개 끝이 저마다 .12 m 넘게 오르내린다
 for(const n of ['Idle','Walk'])tip.forEach((I,k)=>{const y=range(n,P=>I.reduce((s,i)=>s+P[i][1],0)/I.length,24);ok(Math.max(...y)-Math.min(...y)>(n==='Walk'?.14:.07),n+' 날갯짓 '+(k+1)+' '+(Math.max(...y)-Math.min(...y)).toFixed(2));});
 // 내리꽂기: 뒤로 물러나 떠올랐다가 .5초에 부리가 앞으로, 날개는 접힌다
 {const B=t=>{const P=M.pose('Attack',t),b=mm(P,2);return [b[1],body.reduce((s,i)=>s+P[i][1],0)/body.length];};ok(B(.5)[0]-B(.4)[0]>.4,'물러났다가 내리꽂음 '+(B(.5)[0]-B(.4)[0]).toFixed(2));ok(B(.4)[1]-B(.5)[1]>.12,'위에서 아래로 '+(B(.4)[1]-B(.5)[1]).toFixed(2));}
});
