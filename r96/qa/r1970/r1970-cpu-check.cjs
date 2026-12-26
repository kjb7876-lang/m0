// R1970 오만의 흰 가면(ep1a10) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 몸 폭보다 큰 흰 가면, 머리 뒤에서 S자로 드리운 붉고 검은 자락, 쏘기 전에 가면을 뒤로 젖힘.
require('../mob3d/lib.cjs')({round:'R1970',kind:'prideMask',name:'오만의 흰 가면',zone:'ep1a10',glb:'assets/mob3d/r2784-ep1a10-white-mask-of-pride.glb',art:'assets/r1452/14-white-mask-of-pride/',others:['부정의 잔영','초자아 잠식체','치료거부의 가면'],eye:[8,18],turn:44,H:[1.45,1.65],float:.03},
 require('../mob3d/flo.cjs')({up:.03,reach:.3,quick:.7},({M,dur,rest,range,mm,span,ok})=>{
  const face=P=>P.filter((p,i)=>rest[i][1]>1.12&&rest[i][2]>.02),f=face(rest);// 얼굴 앞면(목깃 위, 얼굴 가운데보다 앞)
  ok(f.length>120,'얼굴 앞면 '+f.length);ok(span(f,1)>.4&&span(f,0)>.34,'가면 세로·가로 '+span(f,1).toFixed(2)+'·'+span(f,0).toFixed(2));ok(mm(rest,2)[0]<-.3&&mm(rest,1)[0]<.35,'머리 뒤에서 아래로 길게 드리운 자락 '+mm(rest,2)[0].toFixed(2)+'·'+mm(rest,1)[0].toFixed(2));
  const z=range('Attack',P=>mm(face(P),2)[1]);ok(z[0]-Math.min(...z.slice(0,9))>.25,'쏘기 전에 뒤로 젖힘 '+(z[0]-Math.min(...z.slice(0,9))).toFixed(2));
 }));
