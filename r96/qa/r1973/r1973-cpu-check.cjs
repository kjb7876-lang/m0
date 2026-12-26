// R1973 소환진 타락천사(dist06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 늘어뜨린 오른 날개와 치켜든 왼 날개, 가슴 앞의 핵, 다리 대신 두 가닥 천, 왼 날개를 앞으로 후려치는 공격.
require('../mob3d/lib.cjs')({round:'R1973',kind:'circleAngel',name:'소환진 타락천사',zone:'dist06',glb:'assets/mob3d/r2783-dist06-summoning-fallen-angel.glb',art:'assets/r1395/206-summoning-fallen-angel/',others:['지옥문 파수악마','소독등 아래의 타락천사','보라검 추격천사'],eye:[8,18],turn:28,H:[1.8,2.05],float:.04,flat:.65},
 require('../mob3d/flo.cjs')({up:.06,reach:.6,quick:.7,drop:.55},({M,dur,rest,range,mm,span,ok})=>{
  const L=rest.filter(p=>p[0]>.5),R=rest.filter(p=>p[0]<-.45);ok(mm(L,1)[1]>1.8,'치켜든 왼 날개 '+mm(L,1)[1].toFixed(2));ok(mm(R,1)[0]<.6,'늘어뜨린 오른 날개 '+mm(R,1)[0].toFixed(2));
  const i=rest.map((p,i)=>i).filter(i=>rest[i][0]>.7),z=range('Attack',P=>i.reduce((s,k)=>s+P[k][2],0)/i.length);ok(z[10]>z[8]+.5,'왼 날개를 앞으로 후려침 '+(z[10]-z[8]).toFixed(2));ok(Math.min(...z.slice(0,9))<z[0]-.1,'먼저 뒤로 젖힘 '+(z[0]-Math.min(...z.slice(0,9))).toFixed(2));
  const y=range('Walk',P=>i.reduce((s,k)=>s+P[k][1],0)/i.length);ok(Math.max(...y)-Math.min(...y)>.12,'날갯짓 '+(Math.max(...y)-Math.min(...y)).toFixed(2));
 }));
