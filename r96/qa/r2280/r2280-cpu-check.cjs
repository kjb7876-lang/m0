// R2280 CPU 검사: 낫팔 잠복체(사몽 S-06) — 원화 그대로 뒤로 길게 휜 등딱지 투구·유리 속 얼굴·촉수 팔 끝의 큰 낫 둘·새 발 같은 두 다리. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs.
require('../mob3d/lib.cjs')({round:'R2280',kind:'scytheLurker',name:'낫팔 잠복체',zone:'u201',samong:'sz115-S06-1',glb:'assets/r2280/s06-scythe-lurker.glb',art:'assets/r380/mobs/',artFile:'dys-scythe-v1.webp',others:['막익 급습체','포낭 곡사체','외계 침공군'],eye:[8,16],turn:14,rim:true,H:[1.5,1.85],low:.08,deathLow:.09,flat:.65,reach:[.85,1.4],hitY:[.35,1.2]},
({M,dur,rest,range,mm,span,ok})=>{
 const z=mm(rest,2);
 // 두 발은 앞뒤로 벌려 딛고, 가랑이 밑은 비어 있다
 for(const a of [-1,1])ok(rest.some(p=>p[1]<.03&&p[0]*a>.1),'디딘 발 '+a);ok(!rest.some(p=>p[1]<.25&&Math.abs(p[0])<.05),'다리 사이는 비어 있음');
 // 등딱지는 몸 뒤로, 낫은 몸 앞으로 길게
 ok(z[0]<-.6&&z[1]>.8,'등딱지와 낫이 앞뒤로 뻗음 '+z.map(v=>v.toFixed(2)));
 // 낫 둘: 왼쪽은 머리 높이, 오른쪽은 허리 아래까지
 const top=a=>Math.max(...rest.filter(p=>p[0]*a>.12&&p[2]>.5).map(p=>p[1])),lowY=a=>Math.min(...rest.filter(p=>p[0]*a>.12&&p[2]>.5).map(p=>p[1]));ok(top(1)>1.45,'위로 든 낫 '+top(1).toFixed(2));ok(lowY(-1)<.45,'내린 낫 '+lowY(-1).toFixed(2));
 // 걷기: 두 발이 번갈아 들린다
 {const L=[-1,1].map(a=>rest.map((p,i)=>i).filter(i=>rest[i][1]<.04&&rest[i][0]*a>.05)),up=L.map(I=>Math.max(...range('Walk',P=>Math.min(...I.map(i=>P[i][1])),24)));ok(up.every(u=>u>.06),'두 발이 모두 들림 '+up.map(u=>u.toFixed(2)));}
 // 베기: 웅크리며 위 낫을 뒤로 젖혔다가 .5초에 앞으로 내려친다
 {const I=rest.map((p,i)=>i).filter(i=>rest[i][0]>.12&&rest[i][2]>.85),Z=t=>{const P=M.pose('Attack',t);return I.reduce((s,i)=>s+P[i][2],0)/I.length;},Y=t=>{const P=M.pose('Attack',t);return I.reduce((s,i)=>s+P[i][1],0)/I.length;};
  ok(Z(.5)-Z(.40)>.5,'낫 끝이 뒤에서 앞으로 '+(Z(.5)-Z(.4)).toFixed(2));ok(Y(.40)-Y(.5)>.5,'위에서 아래로 '+(Y(.4)-Y(.5)).toFixed(2));}
});
