// R2001 이름 없던 공포(ep1b01) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 떠 있는 천 덩어리, 닿는 순간 갈고리 혀가 몸 앞으로 뻗고 입이 벌어짐, 먼저 뒤로 움츠림, 쓰러지면 납작하게 꺼짐.
require('../mob3d/lib.cjs')({round:'R2001',kind:'namelessDread',name:'이름 없던 공포',zone:'ep1b01',glb:'assets/r2001/ep1b01-nameless-dread.glb',art:'assets/r1395/060-ep1b01-nameless-dread/',old:['r1317:nameless'],oldGlb:'assets/r1317/sw-glb-orb.glb',others:['외부 신호','일흔두 번째 인장 잔류체','검은 실의 외부 신호'],eye:[8,18],turn:25,H:[1.4,1.65],reach:[.95,1.3],hitY:[.6,1.3],float:.05},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.2&&span(rest,0)<1.6,'너비 '+span(rest,0).toFixed(2));ok(span(rest,2)>1.3&&span(rest,2)<1.8,'앞뒤 '+span(rest,2).toFixed(2));
  const nose=P=>mm(P,2)[1],z=range('Attack',nose),m=Math.max(...z),k=z.findIndex(v=>v>m-.08);ok(k>=9&&k<=11,'혀가 가장 앞에 있는 닿는 순간 '+k/20);ok(m-Math.min(...z.slice(0,9))>.55,'움츠린 자리에서 혀가 뻗음 '+(m-Math.min(...z.slice(0,9))).toFixed(2));ok(z[0]-Math.min(...z.slice(0,9))>.2,'먼저 뒤로 움츠림 '+(z[0]-Math.min(...z.slice(0,9))).toFixed(2));ok(z[10]-z[8]>.6,'빠르게 튐 '+(z[10]-z[8]).toFixed(2));
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.04,'둥실거림');
  const E=M.pose('Death',dur.Death*.99);ok(span(E,1)<.85,'납작하게 꺼짐 '+span(E,1).toFixed(2));
 });
