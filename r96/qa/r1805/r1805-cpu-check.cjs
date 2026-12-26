// R1805 이름 잃은 전우(dist04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 맨손으로 덮치는 전우.
require('../mob3d/lib.cjs')({round:'R1805',kind:'namelessComrade',name:'이름 잃은 전우',zone:'dist04',glb:'assets/mob3d/r2783-dist04-nameless-comrade.glb',art:'assets/r1452/05-nameless-comrade/',others:['이름 없던 공포', '전우', '늪에서 되살아난 전우'],eye:[8,18],turn:28,H:[1.55,1.75]},
 require('../mob3d/hum.cjs')({reach:.6,quick:.6},({M,dur,rest,range,mm,span,ok})=>{
  const h=rest.filter(p=>p[1]>1.45);ok(mm(h,2)[1]>.12,'머리를 앞으로 숙임 '+mm(h,2)[1].toFixed(2));
 }));
