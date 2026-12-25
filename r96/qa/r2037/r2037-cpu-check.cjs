// R2037 가짜 자비 수집가(u202) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 앞으로 불룩한 유리 항아리, 등에 솟은 약병, 두 새 다리와 짚은 지팡이, 집게 팔을 당겼다가 닿는 순간 곧게 뻗음, 앞으로 엎어짐.
require('../mob3d/lib.cjs')({round:'R2037',kind:'mercyJar',name:'가짜 자비 수집가',zone:'u202',glb:'assets/r2037/u202-false-mercy-collector.glb',art:'assets/r380/mobs/',artFile:'u2-false-mercy-collector-walk-d1.webp',src:['assets/sw0014/u2-false-mercy-collector-walk-d1-attack.webp'],others:['기계화 망각거미','감옥 공명기사','역전기록 수집가','태엽 수집자'],eye:[8,18],rim:true,turn:36,H:[1.65,2.0],flat:.76},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1])ok(rest.some(p=>p[1]<.03&&p[0]*s>.05&&p[0]*s<.35),'두 발이 바닥에');ok(rest.some(p=>p[1]<.04&&p[0]>.45),'지팡이가 바닥에');
  ok(mm(rest,2,p=>p[1]>.9&&p[1]<1.3&&Math.abs(p[0])<.15)[1]>.40,'앞으로 불룩한 항아리');ok(mm(rest,1,p=>p[2]<-.28&&Math.abs(p[0])<.2)[1]>1.45,'등에 솟은 약병');
  const z=range('Attack',P=>mm(P,2,p=>p[0]<-.05&&p[1]>.35)[1]);ok(z[10]>1.3&&z[10]>=Math.max(...z)-.08&&z[8]<.7,'당겼다가 닿는 순간 곧게 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const w=range('Walk',P=>mm(P,1,p=>p[0]>.05&&p[0]<.3&&p[1]<.4)[0]);ok(Math.max(...w)>.03,'걸을 때 발을 듦 '+Math.max(...w).toFixed(2));
 });
