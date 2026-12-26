// R1961 되살아난 수호기사(dist04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 칼과 등 뒤 망토.
require('../mob3d/lib.cjs')({round:'R1961',kind:'wardenKnight',name:'되살아난 수호기사',zone:'dist04',glb:'assets/mob3d/r2783-dist04-revived-warden-knight.glb',art:'assets/r1395/201-revived-warden-knight/',others:['수호기사', '쓰러진 수호병', '거미줄에 묶인 수호병'],eye:[8,18],turn:28,H:[1.55,1.8]},
 require('../mob3d/hum.cjs')({reach:.35,quick:.35},({M,dur,rest,range,mm,span,ok})=>{
  const c=rest.filter(p=>p[2]<-.18&&p[1]>.4&&p[1]<1.3);ok(c.length>60,'등 뒤 망토 '+c.length);
 }));
