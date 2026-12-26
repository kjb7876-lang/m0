// R1964 격리실 감염 의료인(ep1a08) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 앞으로 굽은 몸.
require('../mob3d/lib.cjs')({round:'R1964',kind:'infectedMedic',name:'격리실 감염 의료인',zone:'ep1a08',glb:'assets/mob3d/r2784-ep1a08-quarantine-infected-medic.glb',art:'assets/r1395/208-quarantine-infected-medic/',others:['감염 의료인', '백의 구속자', '피로 물든 의사'],eye:[8,18],turn:28,H:[1.5,1.75]},
 require('../mob3d/hum.cjs')({reach:.4,quick:.45},({M,dur,rest,range,mm,span,ok})=>{
  const h=rest.filter(p=>p[1]>1.35);ok(mm(h,2)[1]>.22,'앞으로 굽은 머리 '+mm(h,2)[1].toFixed(2));
 }));
