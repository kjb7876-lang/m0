// R1967 소환진 순례악마(dist05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 등에 멘 초승달 고리.
require('../mob3d/lib.cjs')({round:'R1967',kind:'pilgrimDemon',name:'소환진 순례악마',zone:'dist05',glb:'assets/mob3d/r2784-dist05-summoning-pilgrim-demon.glb',art:'assets/r1395/204-summoning-pilgrim-demon/',others:['소환진 타락천사', '지옥문 파수악마', '순례악마'],eye:[8,18],turn:28,H:[1.55,1.8],flat:.74},
 require('../mob3d/hum.cjs')({reach:.5,quick:.45},({M,dur,rest,range,mm,span,ok})=>{
  const t=rest.filter(p=>p[1]>1.45&&p[2]<.0);ok(t.length>40,'머리 뒤로 솟은 고리 '+t.length);const w=[0,2].map(a=>span(rest,a,p=>p[1]>1.25));ok(Math.hypot(...w)>.5,'고리 너비(비스듬히 섬) '+Math.hypot(...w).toFixed(2));
 }));
