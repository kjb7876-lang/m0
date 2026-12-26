// R1803 보라검 추격천사(dist03) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 칼을 든 두 날개.
require('../mob3d/lib.cjs')({round:'R1803',kind:'pursuerAngel',name:'보라검 추격천사',zone:'dist03',glb:'assets/mob3d/r2783-dist03-violet-pursuer-angel.glb',art:'assets/r1452/04-violet-blade-pursuer-angel/',others:['피냄새 추적자', '쓰러진 수호병', '추격천사'],eye:[8,18],turn:28,H:[1.6,1.8]},
 require('../mob3d/hum.cjs')({reach:.8,quick:.6},({M,dur,rest,range,mm,span,ok})=>{
  const w=mm(rest,0,p=>p[2]<-.2&&p[1]>.6&&p[1]<1.5);ok(w[0]<-.28&&w[1]>.28,'등 뒤 두 날개 '+w.map(v=>v.toFixed(2)));const E=M.pose('Death',dur.Death*.99);ok(span(E,0)>span(rest,0)+.6,'쓰러지면 날개가 양옆으로 펼쳐짐 '+span(E,0).toFixed(2));
 }));
