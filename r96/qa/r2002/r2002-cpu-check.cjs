// R2002 곰팡이와 오물 봉투(ep1b02) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 노끈으로 목을 묶은 떠 있는 자루, 먼저 뒤로 젖히고 닿는 순간 입을 활짝 벌려 앞으로 던짐, 쓰러지면 빈 자루처럼 납작해짐.
require('../mob3d/lib.cjs')({round:'R2002',kind:'moldSack',name:'곰팡이와 오물 봉투',zone:'ep1b02',glb:'assets/r2002/ep1b02-mold-waste-sack.glb',art:'assets/r1395/062-ep1b02-mold-waste-sack/',old:['r1316:refuse'],oldGlb:'assets/r1316/mob-mold-refuse-bag-3d.glb',others:['살아 움직이는 쓰레기들','이름 없던 공포'],eye:[8,18],turn:25,H:[1.35,1.6],float:.04},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>.8&&span(rest,0)<1.1,'너비 '+span(rest,0).toFixed(2));ok(span(rest,2)>1.1&&span(rest,2)<1.5,'앞뒤 '+span(rest,2).toFixed(2));
  const nose=P=>mm(P,2)[1],z=range('Attack',nose),m=Math.max(...z),k=z.findIndex(v=>v>m-.08);ok(k>=9&&k<=11,'입이 가장 앞에 있는 닿는 순간 '+k/20);ok(m>z[0]+.35,'앞으로 던짐 '+(m-z[0]).toFixed(2));ok(z[0]-Math.min(...z.slice(0,9))>.15,'먼저 뒤로 젖힘 '+(z[0]-Math.min(...z.slice(0,9))).toFixed(2));ok(z[10]-z[8]>.4,'빠르게 튐 '+(z[10]-z[8]).toFixed(2));
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
  const E=M.pose('Death',dur.Death*.99);ok(span(E,1)<.75,'납작하게 꺼짐 '+span(E,1).toFixed(2));
 });
