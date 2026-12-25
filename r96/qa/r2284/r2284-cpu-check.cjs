// R2284 CPU 검사: 배양 공병(사몽 S-06) — 원화 그대로 무한궤도 차체·배양 통 다섯·집게 팔. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs, 여기에는 이 몹만의 모습을 적는다.
require('../mob3d/lib.cjs')({round:'R2284',kind:'cultureEngineer',name:'배양 공병',zone:'u201',samong:'sz115-S06-1',glb:'assets/r2284/s06-culture-engineer.glb',art:'assets/r380/mobs/',artFile:'dys-engineer-v2.webp',others:['원반 포획체','펄스 척후병','외계 침공군'],eye:[8,16],turn:14,rim:true,H:[1.65,1.95],low:.09,flat:.72,reach:[1.05,1.55],hitY:[.75,1.25]},
({M,dur,rest,range,mm,span,ok})=>{
 // 바닥에 닿은 궤도: 앞뒤로 긴 차체, 걷는 동안 궤도 마디가 돌고 차체는 뜨지 않는다
 const foot=rest.filter(p=>p[1]<.06),w=mm(foot,0),z=mm(foot,2);ok(w[1]-w[0]>.6&&z[1]-z[0]>.75,'궤도 두 줄이 넓게 디딤 '+(w[1]-w[0]).toFixed(2)+' '+(z[1]-z[0]).toFixed(2));ok(foot.filter(p=>Math.abs(p[0])<.15).length===0,'두 궤도 사이는 비어 있음');
 const top=mm(rest,1)[1],crown=rest.filter(p=>p[1]>top-.25);ok(mm(crown,2)[1]<0,'가장 높은 통은 뒤쪽');
 {const a=M.pose('Walk',0),b=M.pose('Walk',dur.Walk/2);let m=0;a.forEach((p,i)=>{if(p[1]<.5)m=Math.max(m,Math.hypot(p[1]-b[i][1],p[2]-b[i][2]));});ok(m>.35,'걷는 동안 궤도 마디가 돎 '+m.toFixed(2));}
 // 공격: 감았던 팔이 .5초에 가장 멀리 뻗는다
 {const R=t=>mm(M.pose('Attack',t),2)[1],hit=R(.5),pre=R(.38),best=Math.max(...Array.from({length:41},(_,i)=>R(i/40)));ok(hit>best-.06,'닿는 순간 가장 멀리 '+hit.toFixed(2)+' '+best.toFixed(2));ok(hit-pre>.45,'감았다가 뻗음 '+(hit-pre).toFixed(2));}
});
