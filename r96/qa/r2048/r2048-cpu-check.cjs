// R2048 이동문 공허잔영(u203) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 머리 뒤를 휘감은 큰 천 고리, 얼굴 없는 두건, 가슴의 자수정 빛, 사방으로 날리는 천 갈래. 갈래를 감았다가 채찍처럼 앞으로 길게 내지른다.
require('../mob3d/lib.cjs')({round:'R2048',kind:'portalWraith',name:'이동문 공허잔영',zone:'u203',glb:'assets/r2048/u203-portal-void-remnant.glb',art:'assets/r1395/097-u203-portal-void-remnant/',others:['이동문 청람잔영','최종문 공명기사','기계화 공허체'],eye:[8,18],rim:true,turn:42,H:[1.65,1.95],float:.06,low:.06,flat:.60},
 ({M,dur,rest,range,mm,span,ok})=>{
  const y1=mm(rest,1)[1],R=rest.filter(p=>p[1]>y1-.62&&p[2]<-.08);ok(span(R,0)>.85,'머리보다 훨씬 넓은 고리 '+span(R,0).toFixed(2));ok(!rest.some(p=>Math.abs(p[0])<.10&&p[1]>y1-.39&&p[1]<y1-.31),'고리 안쪽은 비어 있음');
  const tails=rest.filter(p=>p[1]<.95&&Math.hypot(p[0],p[2])>.42);ok(tails.some(p=>p[0]<-.45)&&tails.some(p=>p[0]>.35),'양옆으로 날리는 갈래');
  const z=range('Attack',P=>mm(P,2)[1]);ok(z[10]>z[8]+.7&&z[10]>1.3&&z[10]>=Math.max(...z)-.12,'닿는 순간 갈래가 길게 뻗음 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
