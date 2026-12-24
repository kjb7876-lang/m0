// R1804 되살아난 방패동료(dist04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 왼팔의 둥근 방패, 등 뒤 망토.
require('../mob3d/lib.cjs')({round:'R1804',kind:'bucklerComrade',name:'되살아난 방패동료',zone:'dist04',glb:'assets/r1804/dist04-revived-buckler-comrade.glb',art:'assets/r1394/23-revived-buckler-comrade/',others:['되살아난 전우', '방패동료', '늪에서 되살아난 전우'],eye:[8,18],turn:28,H:[1.55,1.8]},
 require('../mob3d/hum.cjs')({reach:.35,quick:.45},({M,dur,rest,range,mm,span,ok})=>{
  const s=rest.filter(p=>p[2]>.28&&p[1]>.7&&p[1]<1.4);ok(s.length>60&&mm(s,1)[1]-mm(s,1)[0]>.35,'몸 앞에 든 방패 '+s.length);const b=range('Attack',P=>mm(P,2)[1]);ok(b[0]-Math.min(...b.slice(0,9))>.12,'방패를 거두며 몸을 뺌 '+(b[0]-Math.min(...b.slice(0,9))).toFixed(2));
 }));
