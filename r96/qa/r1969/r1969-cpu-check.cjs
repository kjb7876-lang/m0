// R1969 부정의 잔영(ep1a10) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 두 손으로 가린 얼굴(쏘는 순간에만 손을 뗌), 뒤로 길게 날리는 자락.
require('../mob3d/lib.cjs')({round:'R1969',kind:'denialRemnant',name:'부정의 잔영',zone:'ep1a10',glb:'assets/r1969/ep1a10-denial-remnant.glb',art:'assets/r1395/213-denial-remnant/',others:['인장 잔류체','초자아 잠식체','오만의 흰 가면'],eye:[8,18],turn:28,H:[1.45,1.75],float:.05},
 require('../mob3d/flo.cjs')({reach:.6,quick:.8,up:.12},({M,dur,rest,mm,span,ok})=>{
  const hand=P=>P.filter((p,i)=>rest[i][2]>.36&&rest[i][1]>1.25);
  ok(hand(rest).length>60,'얼굴 앞의 두 손 '+hand(rest).length);const y=mm(hand(rest),1);ok(y[1]>1.45,'손이 얼굴 높이 '+y[1].toFixed(2));
  const A=M.pose('Attack',dur.Attack*.5),d=mm(hand(A),2)[1]-mm(hand(rest),2)[1];ok(d>.6,'쏘는 순간 얼굴에서 손을 떼어 밀어냄 '+d.toFixed(2));
  ok(mm(rest,2)[0]<-.65,'뒤로 날리는 자락 '+mm(rest,2)[0].toFixed(2));
 }));
