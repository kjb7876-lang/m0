// R2039 기계화 기억 공백 망령(u204) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 속이 빈 두건 껍데기, 옆으로 벌린 집게팔과 광선팔, 아래로 늘어진 칼날 다섯. 팔을 접었다가 닿는 순간 앞으로 곧게 찌르고, 뒤로 넘어가 뒹군다.
require('../mob3d/lib.cjs')({round:'R2039',kind:'mechVoidShell',name:'기계화 기억 공백 망령',zone:'u204',locked:true,glb:'assets/r2039/u204-mech-memory-void-shell.glb',art:'assets/r1480/b92-mech-void-wraith/',others:['기억 공백 망령','기계화 첫 기억 청람잔영','기계화 문턱 관측거미','이동문 공허잔영'],eye:[8,18],rim:true,turn:50,H:[1.35,1.8],float:.015,low:.2,flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.52&&p[1]>.25&&p[1]<.75),'옆으로 벌린 팔');ok(rest.filter(p=>p[1]<.42&&Math.abs(p[0])<.3).length>20,'아래로 늘어진 칼날');ok(!rest.some(p=>Math.abs(p[0])<.10&&p[2]>.10&&Math.abs(p[1]-1.15)<.08),'앞이 뚫린 두건');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.55)[1]);ok(z[10]>z[8]+.3&&z[10]>=Math.max(...z)-.12,'닿는 순간 앞으로 찌름 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
