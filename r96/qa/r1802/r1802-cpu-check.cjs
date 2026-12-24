// R1802 검은 실의 외부 신호(ep1b01) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 납작한 고리 안에 앞으로 불룩한 구슬, 떠 있음, 닿는 순간 구슬이 고리 앞으로 튀어나옴, 쓰러지면 뒤로 누움.
require('../mob3d/lib.cjs')({round:'R1802',kind:'signalOrb',name:'검은 실의 외부 신호',zone:'ep1b01',glb:'assets/r1802/ep1b01-black-thread-signal.glb',art:'assets/r1395/058-ep1b01-black-thread-signal/',old:['r1317:extSignal'],oldGlb:'assets/r1342/sw-r1342-02-external-signal.glb',others:['외부 신호','일흔두 번째 인장 잔류체','이름 없던 공포'],eye:[8,18],turn:50,H:[1.6,1.8],float:.05,flat:.5},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.25&&span(rest,0)<1.6,'고리 너비 '+span(rest,0).toFixed(2));ok(span(rest,2)<.85,'앞뒤로 얇음 '+span(rest,2).toFixed(2));
  const orb=P=>mm(P,2)[1],hub=P=>mm(P,1)[1];
  const z=range('Attack',orb),m=Math.max(...z),k=z.findIndex(v=>v>m-.06);ok(k>=9&&k<=11,'구슬이 가장 앞에 있는 닿는 순간 '+k/20);ok(m>z[0]+.45,'구슬이 튀어나옴 '+(m-z[0]).toFixed(2));ok(z[0]-Math.min(...z.slice(0,9))>.12,'먼저 뒤로 당김 '+(z[0]-Math.min(...z.slice(0,9))).toFixed(2));ok(z[10]-z[8]>.35,'빠르게 튐 '+(z[10]-z[8]).toFixed(2));
  const y=range('Idle',hub);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.85,'누운 높이 '+mm(E,1)[1].toFixed(2));ok(span(E,2)>1.1,'뒤로 눕혀짐 '+span(E,2).toFixed(2));
 });
