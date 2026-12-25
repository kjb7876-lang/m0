// R2047 이동문 청람잔영(u203) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 기둥 하나와 들보 둘로 된 앞이 트인 문, 들보 끝 사이에 걸린 막, 떠 있음. 들보를 크게 벌렸다가 닿는 순간 다물며 막을 앞으로 내쏘고, 옆으로 넘어가 눕는다.
require('../mob3d/lib.cjs')({round:'R2047',kind:'portalFrame',name:'이동문 청람잔영',zone:'u203',glb:'assets/r2047/u203-portal-blue-remnant.glb',art:'assets/r1395/096-u203-portal-blue-remnant/',others:['이동문 공허잔영','입양기억 청람잔영','기계화 첫 기억 청람잔영'],eye:[8,18],rim:true,mirror:true,turn:28,H:[1.45,1.75],float:.08,low:.3,flat:.62},
 ({M,dur,rest,range,mm,span,ok,api})=>{
  // 옆이 트인 얇은 문이라 앞·뒤를 보면 막대로 보인다 → 카메라에서 본 각이 늘 45~135도 안에 들어 열린 면이 보인다. 왼쪽은 거울, 다른 몹은 그대로.
  {const A=api,C=Math.PI/4,D=180/Math.PI,rel=(y,f)=>{let a=(y+A.turn('portalFrame',y)+A.wide('portalFrame',y,f)-C)*D;a=((a+180)%360+360)%360-180;return a;};
   for(let d=-720;d<=720;d+=3){const y=C+d/D,f=A.flipped('portalFrame',y,false),a=rel(y,f);ok(Math.abs(a)>=44.9&&Math.abs(a)<=135.1,'열린 면이 보임 '+d+'도에서 '+a.toFixed(0));ok(f?a<0:a>0,'보는 쪽이 뒤바뀌지 않음 '+d);}
   for(const d of [45,90,120]){const r=rel(C+d/D,false),l=rel(C-d/D,true);ok(Math.abs(r+l)<1e-6,'왼쪽은 오른쪽의 거울 '+d);}ok(Math.abs(rel(C+Math.PI/2,false)-62)<1e-6,'옆모습은 예전 그대로');
   for(let d=20;d<160;d+=2)ok(Math.abs(rel(C+(d+2)/D,false)-rel(C+d/D,false))<4,'돌아설 때 뚝 끊기지 않음 '+d);ok(A.wide('portalFrame',NaN,false)===0,'깨진 방향');ok(A.wide('portalWraith',C,false)===0&&A.wide('없는것',C,false)===0,'다른 몹은 그대로');}
  const z0=mm(rest,2)[0],D=span(rest,2);ok(D>.9,'앞뒤로 선 문');ok(!rest.some(p=>p[1]>.62&&p[1]<1.02&&p[2]>z0+D*.42&&p[2]<z0+D*.66),'문 가운데가 뚫림');
  ok(rest.filter(p=>p[1]>.62&&p[1]<1.02&&p[2]>z0+D*.66).length>30,'앞에 걸린 막');ok(rest.some(p=>p[1]>1.6),'위로 솟은 뿔');
  const front=(t,d)=>{const P=range('Attack',Q=>Q)[t],f=P.filter(p=>p[2]>mm(P,2)[1]-d);return span(f,1);};   // 맨 앞 d(m) 안의 위아래 폭
  const z=range('Attack',P=>mm(P,2)[1]);ok(z[8]<z[10]-.4&&z[10]>=Math.max(...z)-.12,'닿는 순간 막이 앞으로 나감 '+z.map(v=>v.toFixed(2)).join());ok(front(8,.45)>.70,'준비 때 두 들보가 크게 벌어짐 '+front(8,.45).toFixed(2));ok(front(10,.16)<.45,'닿는 순간 막이 한 점으로 모임 '+front(10,.16).toFixed(2));
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
