// R2281 CPU 검사: 두족류 생체기계 침공병(사몽 S-06) — 원화 그대로 초록 유리통 속 해골 머리·둥근 어깨갑옷·두 팔의 포·허리의 붉은 촉수·마디진 갑옷 다리. 공용 판정과 모델 검사는 qa/mob3d/lib.cjs.
require('../mob3d/lib.cjs')({round:'R2281',kind:'cephalopodSoldier',name:'두족류 생체기계 침공병',zone:'u201',samong:'sz115-S06-1',glb:'assets/r2281/s06-cephalopod-soldier.glb',art:'assets/r1188/shades/',artFile:'cephalopod-invader.webp',others:['막익 급습체','변이된 사냥개 괴수','외계 침공군'],eye:[8,16],turn:14,rim:true,H:[1.45,1.65],low:.06,deathLow:.08,flat:.55,reach:[.6,1.1],hitY:[.5,1.0]},
({M,dur,rest,range,mm,span,ok})=>{
 const top=mm(rest,1)[1];// 가장 높은 것은 유리통, 어깨가 통보다 훨씬 넓다
 const jar=rest.filter(p=>p[1]>top-.3&&Math.abs(p[0])<.2),sh=rest.filter(p=>p[1]>.95&&p[1]<1.15);ok(jar.length>30,'유리통 머리 '+jar.length);const wj=mm(jar.filter(p=>p[1]>top-.2),0),ws=mm(sh,0);ok(ws[1]-ws[0]>2*(wj[1]-wj[0]),'넓은 어깨 '+((ws[1]-ws[0])/(wj[1]-wj[0])).toFixed(2));
 for(const a of [-1,1]){ok(rest.some(p=>p[1]<.03&&p[0]*a>.12),'디딘 발 '+a);ok(rest.some(p=>p[2]>.42&&p[0]*a>.18&&p[1]>.5),'앞으로 겨눈 포 '+a);}ok(!rest.some(p=>p[1]<.25&&Math.abs(p[0])<.04),'다리 사이는 비어 있음');
 // 걷기: 두 발이 번갈아 들린다
 {const up=[-1,1].map(a=>{const I=rest.map((p,i)=>i).filter(i=>rest[i][1]<.05&&rest[i][0]*a>.08);return Math.max(...range('Walk',P=>Math.min(...I.map(i=>P[i][1])),24));});ok(up.every(u=>u>.05),'두 발이 모두 들림 '+up.map(u=>u.toFixed(2)));}
 // 쏘기: 포를 당겨 들었다가 .5초에 내밀며 겨누고, 바로 뒤에 되튄다
 {const R=t=>mm(M.pose('Attack',t),2)[1];ok(R(.5)-R(.42)>.2,'당겼다가 내밂 '+(R(.5)-R(.42)).toFixed(2));ok(R(.5)-R(.56)>.08,'쏜 뒤 되튐 '+(R(.5)-R(.56)).toFixed(2));}
});
