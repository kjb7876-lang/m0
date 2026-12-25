// R1963 백의 구속자(ep1a08) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 발목까지 오는 흰 외투.
require('../mob3d/lib.cjs')({round:'R1963',kind:'coatRestrainer',name:'백의 구속자',zone:'ep1a08',glb:'assets/r1963/ep1a08-white-coat-restrainer.glb',art:'assets/r1395/209-white-coat-restrainer/',others:['격리실 감염 의료인', '구속자', '안정화 집행체'],eye:[8,18],turn:28,H:[1.55,1.75]},
 require('../mob3d/hum.cjs')({reach:.35,quick:.3},({M,dur,rest,range,mm,span,ok})=>{
  const c=rest.filter(p=>p[1]>.3&&p[1]<.6&&p[2]<-.12);ok(c.length>40,'뒤로 늘어진 외투 자락 '+c.length);
 }));
