// R2006 추녀의 한탄(ep1b03) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 떠 있는 두건 천, 등 뒤로 둥근 천 고리, 뒤로 끌리는 치마, 움츠렸다가 닿는 순간 몸 전체가 앞으로 쏟아지며 낮아짐, 쓰러지면 천이 납작하게 깔림.
require('../mob3d/lib.cjs')({round:'R2006',kind:'lamentShroud',name:'추녀의 한탄',zone:'ep1b03',glb:'assets/r2006/ep1b03-lament-phantom.glb',art:'assets/r1395/065-ep1b03-lament-phantom/',old:['r1330:lamentingWoman'],oldGlb:'assets/r1330/sw-sin7-03-lamenting-woman.glb',others:['질투로 얼룩진 망령','긴 뱀의 그림자'],eye:[8,18],turn:25,H:[1.6,1.9],float:.03},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.0&&span(rest,2)<1.6,'앞뒤 '+span(rest,2).toFixed(2));const hd=mm(rest,2,p=>p[1]>1.5),bk=mm(rest,2,p=>p[1]>.8&&p[1]<1.4);ok(hd[1]>bk[0]+.7,'고리가 등 뒤로 나옴 '+(hd[1]-bk[0]).toFixed(2));
  const nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.08);ok(k>=9&&k<=11,'가장 앞으로 덮치는 닿는 순간 '+k/20);ok(m>nose[0]+.5,'앞으로 덮침 '+(m-nose[0]).toFixed(2));ok(nose[0]-Math.min(...nose.slice(0,9))>.10,'먼저 움츠림 '+(nose[0]-Math.min(...nose.slice(0,9))).toFixed(2));
  const top=range('Attack',P=>mm(P,1)[1]);ok(top[10]<top[0]-.25,'몸을 앞으로 쏟으며 낮아짐 '+(top[0]-top[10]).toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.62,'납작하게 깔림 '+mm(E,1)[1].toFixed(2));
 });
