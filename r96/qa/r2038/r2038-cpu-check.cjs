// R2038 기계화 첫 기억 청람잔영(u204) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 두 발 없이 떠서 뒤로 길게 흐르는 꼬리와 케이블, 뒤로 뻗은 볏 투구, 두 팔을 모았다가 닿는 순간 손톱을 앞으로 뻗음, 앞으로 떨어져 누움.
require('../mob3d/lib.cjs')({round:'R2038',kind:'mechBlueEcho',name:'기계화 첫 기억 청람잔영',zone:'u204',locked:true,glb:'assets/r2038/u204-mech-first-blue-remnant.glb',art:'assets/r2187/mech-first-blue-remnant/',artFile:'walk_side6.webp',others:['첫 기억 청람잔영','기계화 기억 공백 망령','기계화 문턱 관측거미','입양기억 청람잔영'],eye:[8,18],rim:true,turn:36,H:[1.35,1.75],float:.015,low:.06,flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(mm(rest,2,p=>p[1]<.6)[0]<-.75,'뒤로 흐르는 꼬리 '+mm(rest,2)[0].toFixed(2));ok(mm(rest,2,p=>p[1]>1.4)[0]<-.15,'뒤로 뻗은 볏');for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.38&&p[1]>.25&&p[1]<.6),'늘어뜨린 손');
  const w=range('Attack',P=>span(P,0,p=>p[1]>.3)),z=range('Attack',P=>mm(P,2,p=>p[1]>.25)[1]);ok(z[10]>z[8]+.35&&z[10]>=Math.max(...z)-.12,'닿는 순간 앞으로 할큄 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
