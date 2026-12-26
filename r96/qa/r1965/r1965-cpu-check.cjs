// R1965 복도 비명잔영(ep1a08) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 등 뒤로 날리는 띠.
require('../mob3d/lib.cjs')({round:'R1965',kind:'corridorScream',name:'복도 비명잔영',zone:'ep1a08',glb:'assets/mob3d/r2786-ep1a08-corridor-scream.glb',art:'assets/r1395/214-corridor-scream/',others:['비명잔영', '복도의 잔영', '부정의 잔영'],eye:[8,18],turn:28,H:[1.55,1.8]},
 require('../mob3d/hum.cjs')({reach:.6,quick:.6},({M,dur,rest,range,mm,span,ok})=>{
  ok(mm(rest,2)[0]<-.45,'등 뒤로 날리는 띠 '+mm(rest,2)[0].toFixed(2));const z=range('Idle',P=>mm(P,2)[0]);ok(Math.max(...z)-Math.min(...z)>.01,'띠가 흔들림 '+(Math.max(...z)-Math.min(...z)).toFixed(3));
 }));
