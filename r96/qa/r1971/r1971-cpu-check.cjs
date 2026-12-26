// R1971 유리 망령 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 납작하고 뾰족한 유리 조각 여럿으로 된 몸(정면을 크게 보여 주려고 돌려세우는 각이 큼), 닿는 순간 조각이 한꺼번에 앞으로 쏠림.
//  예전 3D 두 벌(R1316·R1343)은 이 몹이 새 모델을 가지면 비켜 준다.
require('../mob3d/lib.cjs')({round:'R1971',kind:'glassWraith2',name:'유리 망령',zone:'ep1a09',glb:'assets/mob3d/r2783-ep1a09-glass-wraith.glb',art:'assets/r1452/07-glass-wraith/',old:['r1316:glass','r1343:glassWraith'],oldGlb:'assets/r1343/glass-wraith.glb',others:['주사실 감시환각','갈망의 약병핵'],eye:[8,18],turn:48,H:[1.55,1.75],float:.02,flat:.6},
 require('../mob3d/flo.cjs')({up:.02,reach:.9,quick:.8,tail:0,lie:1.3},({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.25,'좌우로 벌어진 조각 '+span(rest,0).toFixed(2));ok(span(rest,2)<.8,'앞뒤로 얇음 '+span(rest,2).toFixed(2));
  const A=M.pose('Attack',dur.Attack*.5),n=rest.filter((p,i)=>A[i][2]-p[2]>.5).length/rest.length;ok(n>.15,'닿는 순간 앞으로 쏠린 조각 '+(n*100).toFixed(0)+'%');
 }));
