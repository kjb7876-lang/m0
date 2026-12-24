// R1984 최초명령 훈련파동 우두머리(kair01) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 다리 대신 시계추 하나, 어깨판이 넓은 갑옷 몸, 도끼를 머리 위로 들었다가 앞으로 내려찍음, 찍을 때 추가 뒤로 솟음.
require('../mob3d/lib.cjs')({round:'R1984',kind:'drillWave',name:'최초명령 훈련파동 우두머리',zone:'kair01',glb:'assets/r1984/kair01-first-order-drill-wave.glb',art:'assets/r1395/104-kair01-first-order-drill-wave/',others:['최초명령 훈련파동','시간핵의 명령 파동 1','시간수문장 01'],eye:[8,18],turn:28,H:[1.6,1.85],float:.1},
 require('../mob3d/flo.cjs')({up:.12,reach:.5,quick:.35},({M,dur,rest,range,mm,span,ok})=>{
  const pend=P=>P.filter((p,i)=>rest[i][1]<.5&&Math.hypot(rest[i][0],rest[i][2])<.14),q=pend(rest);// 추: 몸 가운데 아래의 공
  ok(q.length>200,'추 '+q.length);ok(span(q,0)>.18&&span(q,0)<.3,'추 굵기 '+span(q,0).toFixed(2));
  const pad=rest.filter(p=>p[1]>1.4&&p[1]<1.6);ok(span(pad,0)>.55,'어깨판 너비 '+span(pad,0).toFixed(2));
  const top=range('Attack',P=>mm(P,1)[1]);ok(Math.max(...top.slice(5,9))>top[0]+.35,'도끼를 머리 위로 '+(Math.max(...top.slice(5,9))-top[0]).toFixed(2));
  const pz=range('Attack',P=>{const a=pend(P);return a.reduce((s,p)=>s+p[2],0)/a.length;});ok(pz[10]<pz[0]-.18,'찍을 때 추가 뒤로 '+(pz[10]-pz[0]).toFixed(2));
  const y=range('Walk',P=>{const a=pend(P);return a.reduce((s,p)=>s+p[2],0)/a.length;});ok(Math.max(...y)-Math.min(...y)>.08,'움직일 때 추가 흔들림 '+(Math.max(...y)-Math.min(...y)).toFixed(2));
 }));
