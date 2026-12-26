// R1804 되살아난 방패동료(dist04) 새 3D CPU 검사(R2785 에서 부조 인형을 새로 지은 입체 모델로 바꿈). 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 뾰족한 투구, 앞에 든 큰 연꼴 방패. 방패로 들이받고, 맞으면 방패가 밀리고, 방패 위로 엎어진다.
require('../mob3d/lib.cjs')({round:'R1804',kind:'bucklerComrade',name:'되살아난 방패동료',zone:'dist04',glb:'assets/mob3d/r2785-dist04-revived-buckler-comrade.glb',art:'assets/r1394/23-revived-buckler-comrade/',others:['되살아난 전우','방패동료','늪에서 되살아난 전우'],eye:[8,18],turn:28,H:[1.6,1.95]},
 require('../mob3d/hum.cjs')({reach:.4,quick:.45},({M,dur,rest,range,mm,span,ok})=>{
  const top=rest.filter(p=>p[1]>mm(rest,1)[1]-.08);ok(span(top,0)<.22,'뾰족한 투구 끝 '+span(top,0).toFixed(2));
  const f=rest.filter(p=>p[2]>mm(rest,2)[1]-.18);ok(span(f,1)>.7,'앞에 세운 큰 방패 높이 '+span(f,1).toFixed(2));
 }));
