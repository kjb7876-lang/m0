// R1966 소독등 타락천사(ep1a08) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 두 날개와 손에 든 소독등.
require('../mob3d/lib.cjs')({round:'R1966',kind:'lampAngel',name:'소독등 타락천사',zone:'ep1a08',glb:'assets/mob3d/r2783-ep1a08-disinfection-lamp-angel.glb',art:'assets/r1452/13-disinfection-lamp-fallen-angel/',others:['소환진 타락천사', '타락천사 기사', '소독등'],eye:[8,18],turn:28,H:[1.6,1.85]},
 require('../mob3d/hum.cjs')({reach:.5,quick:.45},({M,dur,rest,range,mm,span,ok})=>{
  const w=mm(rest,0,p=>p[2]<-.2&&p[1]>.6&&p[1]<1.6);ok(w[0]<-.28&&w[1]>.28,'등 뒤 두 날개 '+w.map(v=>v.toFixed(2)));const E=M.pose('Death',dur.Death*.99);ok(span(E,0)>span(rest,0)+.5,'쓰러지면 날개가 펼쳐짐 '+span(E,0).toFixed(2));
 }));
