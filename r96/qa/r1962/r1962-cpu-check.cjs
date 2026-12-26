// R1962 검은기둥 주문사(dist05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 등에 멘 검은 기둥.
require('../mob3d/lib.cjs')({round:'R1962',kind:'pillarCaster',name:'검은기둥 주문사',zone:'dist05',glb:'assets/mob3d/r2783-dist05-black-pillar-spellcaster.glb',art:'assets/r1452/06-black-pillar-spellcaster/',others:['검은기둥 화염술사', '수렁 주문사', '검은기둥 가고일 수호자'],eye:[8,18],turn:28,H:[1.6,1.8],low:.06},
 require('../mob3d/hum.cjs')({reach:.2,quick:.3,robe:true},({M,dur,rest,range,mm,span,ok})=>{
  const t=rest.reduce((q,p)=>p[1]>q[1]?p:q);ok(t[2]<-.08&&t[1]>1.6,'가장 높은 곳은 등에 멘 기둥 '+t.map(v=>v.toFixed(2)));
 }));
