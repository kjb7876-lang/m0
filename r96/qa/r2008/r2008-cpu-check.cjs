// R2008 살아 있는 거대한 위장(ep1b04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 뚜껑 쓴 가마 같은 몸, 등 뒤 나무 발판, 앞 아래의 불빛 입, 뒤로 눌러 움츠렸다가 앞으로 쏟아지며 덮침, 쓰러지면 주저앉음.
require('../mob3d/lib.cjs')({round:'R2008',kind:'kilnStomach',name:'살아 있는 거대한 위장',zone:'ep1b04',glb:'assets/r2008/ep1b04-living-stomach.glb',art:'assets/r1395/066-ep1b04-living-stomach/',old:['r1330:giantStomach'],oldGlb:'assets/r1330/sw-sin7-05-living-giant-stomach.glb',others:['버려진 최고급 식재료','끓어오르는 검은 소화액'],eye:[8,18],turn:45,H:[1.6,2.0],float:.03},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>.9&&span(rest,0)<1.4,'좌우 폭 '+span(rest,0).toFixed(2));const up=mm(rest,0,p=>p[1]>1.5),lo=mm(rest,0,p=>p[1]<.6);ok(up[1]-up[0]<(lo[1]-lo[0])*.6,'위가 좁고 아래가 넓은 가마 모양 '+(up[1]-up[0]).toFixed(2)+'/'+(lo[1]-lo[0]).toFixed(2));
  const deck=mm(rest,2,p=>p[1]>.68&&p[1]<.86);ok(deck[0]<-.62,'나무 발판이 등 뒤로 나옴 '+deck[0].toFixed(2));
  const nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.08);ok(k>=9&&k<=12,'가장 앞으로 덮치는 닿는 순간 '+k/20);ok(m>nose[0]+.3,'앞으로 쏟아짐 '+(m-nose[0]).toFixed(2));
  const top=range('Attack',P=>mm(P,1)[1]);ok(Math.min(...top.slice(0,9))<top[0]*.88,'먼저 납작 눌려 움츠림 '+(Math.min(...top.slice(0,9))/top[0]).toFixed(2));ok(top[10]>top[0]*.95,'닿는 순간 다시 솟음 '+(top[10]/top[0]).toFixed(2));
  const br=range('Idle',P=>span(P,0));ok(Math.max(...br)-Math.min(...br)>.02,'숨 쉬듯 부풂 '+(Math.max(...br)-Math.min(...br)).toFixed(3));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.95,'주저앉음 '+mm(E,1)[1].toFixed(2));
 });
