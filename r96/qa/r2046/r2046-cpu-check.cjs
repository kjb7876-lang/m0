// R2046 입양기억 청람잔영(u206) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 얼굴 없는 알 머리, 앞으로 내민 손 하나(왼손), 뒤로 끌리며 뾰족해지는 옷자락, 떠 있음. 손을 거두고 뒤로 떴다가 닿는 순간 앞으로 뻗고, 주저앉아 눕는다.
require('../mob3d/lib.cjs')({round:'R2046',kind:'adoptedEcho',name:'입양기억 청람잔영',zone:'u206',glb:'assets/r2046/u206-adopted-memory-remnant.glb',art:'assets/r1395/095-u206-adopted-memory-blue-remnant/',others:['이동문 청람잔영','기계화 첫 기억 청람잔영','이동문 공허잔영'],eye:[8,18],rim:true,mirror:true,turn:42,H:[1.45,1.85],float:.08,low:.3,flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(rest.filter(p=>p[1]>1.5&&p[2]>.15).length>30,'알 머리');ok(rest.some(p=>p[0]>.36&&p[2]>.36&&p[1]>1.05),'앞으로 내민 왼손');ok(!rest.some(p=>p[0]<-.36&&p[2]>.25),'오른쪽에는 손이 없음');
  const lo=mm(rest,1)[0];ok(rest.filter(p=>p[1]<lo+.06).every(p=>Math.abs(p[0])<.25),'아래로 좁아지는 옷자락');
  const z=range('Attack',P=>mm(P,2,p=>p[1]>.7)[1]);ok(z[8]<z[10]-.6&&z[10]>.95&&z[10]>=Math.max(...z)-.12,'닿는 순간 손이 앞으로 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
