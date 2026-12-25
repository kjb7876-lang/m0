// R2033 참호 공명기사(u201) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 등 뒤로 두건보다 높이 솟은 관, 오른쪽으로만 튀어나온 관 지팡이, 발 없이 떠 있음, 닿는 순간 지팡이를 앞으로 내리찍음.
require('../mob3d/lib.cjs')({round:'R2033',kind:'trenchEcho',name:'참호 공명기사',zone:'u201',glb:'assets/r2033/u201-trench-echo-knight.glb',art:'assets/r1395/089-u201-trench-echo-knight/',others:['전쟁기억 정찰드론','감옥 공명기사','최종문 공명기사'],eye:[8,18],rim:true,turn:34,H:[1.6,2.0],float:-.02,flat:.62},
 ({M,dur,rest,range,mm,span,ok})=>{
  const top=rest.reduce((a,p)=>p[1]>a[1]?p:a);ok(top[0]<-.08&&top[2]<.03,'가장 높은 곳은 오른쪽 등 뒤의 관 '+top.map(v=>v.toFixed(2)).join());ok(mm(rest,0,p=>p[1]>.7&&p[1]<1.5)[0]<-.42,'오른손 지팡이');
  const z=range('Attack',P=>mm(P,2)[1]),y=range('Attack',P=>P.reduce((a,p)=>p[2]>a[2]?p:a)[1]);ok(z[10]>z[8]+.5,'지팡이를 앞으로 내리찍음 '+z[8].toFixed(2)+'→'+z[10].toFixed(2));ok(z[10]>=Math.max(...z)-.1,'닿는 순간이 가장 앞 '+z.map(v=>v.toFixed(2)).join());ok(y[10]>.7&&y[10]<1.4,'영웅 몸 높이에 닿음 '+y[10].toFixed(2));
  const h=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...h)-Math.min(...h)>.03,'둥실거림');
 });
