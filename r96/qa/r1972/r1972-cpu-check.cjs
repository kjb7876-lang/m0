// R1972 초자아 잠식체(ep1a11) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 크게 펼친 날개, 걸을 때 날갯짓, 쏘는 순간 손을 내밂.
require('../mob3d/lib.cjs')({round:'R1972',kind:'superegoEroded',name:'초자아 잠식체',zone:'ep1a11',glb:'assets/r1972/ep1a11-superego-eroded.glb',art:'assets/r1395/216-superego-eroded/',others:['부정의 잔영','오만의 흰 가면','치료거부의 가면'],eye:[8,18],turn:28,H:[1.85,2.15],float:.05,flat:.7},
 require('../mob3d/flo.cjs')({up:.07,reach:.6,quick:.7},({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.7,'펼친 날개 '+span(rest,0).toFixed(2));
  const tip=rest.map((p,i)=>[Math.abs(p[0]),i]).filter(a=>a[0]>.7).map(a=>a[1]),h=range('Walk',P=>tip.reduce((s,i)=>s+P[i][1],0)/tip.length);ok(tip.length>20&&Math.max(...h)-Math.min(...h)>.12,'날갯짓 '+(Math.max(...h)-Math.min(...h)).toFixed(2));
 }));
