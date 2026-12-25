// R2009 끓어오르는 검은 소화액(ep1b04) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 앞이 트인 초승달 몸, 위아래로 앞쪽을 향한 갈고리, 안쪽의 얼굴, 뒤로 감았다가 갈고리를 앞으로 풀어 내리침, 쓰러지면 웅덩이로 녹음.
require('../mob3d/lib.cjs')({round:'R2009',kind:'bileCrescent',name:'끓어오르는 검은 소화액',zone:'ep1b04',glb:'assets/r2009/ep1b04-black-digestive-fluid.glb',art:'assets/r1395/068-ep1b04-black-digestive-fluid/',old:['r1330:digestiveFluid'],oldGlb:'assets/r1330/sw-sin7-06-black-digestive-fluid.glb',others:['버려진 최고급 식재료','살아 있는 거대한 위장'],eye:[8,18],turn:25,H:[1.25,1.55],float:.02},
 ({M,dur,rest,range,mm,span,ok})=>{
  const H=mm(rest,1),mid=(H[0]+H[1])/2,hi=mm(rest,2,p=>p[1]>mid+.35)[1],lo=mm(rest,2,p=>p[1]<mid-.35)[1],bk=mm(rest,2)[0];ok(hi>bk+.75&&lo>bk+.75,'위아래 갈고리가 앞으로 나온 초승달 '+(hi-bk).toFixed(2)+'/'+(lo-bk).toFixed(2));
  const in_=mm(rest,2,p=>Math.abs(p[1]-(mid-.12))<.06)[1];ok(in_<Math.min(hi,lo)-.2,'가운데가 앞으로 트임 '+(Math.min(hi,lo)-in_).toFixed(2));
  const nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.08);ok(k>=9&&k<=12,'가장 앞으로 뻗는 닿는 순간 '+k/20);ok(m>nose[0]+.4,'갈고리를 앞으로 풀어 침 '+(m-nose[0]).toFixed(2));ok(nose[0]-Math.min(...nose.slice(0,9))>.12,'먼저 뒤로 감음 '+(nose[0]-Math.min(...nose.slice(0,9))).toFixed(2));
  const w=range('Idle',P=>mm(P,2)[1]);ok(Math.max(...w)-Math.min(...w)>.01,'가만히 있어도 출렁임 '+(Math.max(...w)-Math.min(...w)).toFixed(3));
  const E=M.pose('Death',dur.Death*.99);ok(mm(E,1)[1]<.40,'웅덩이로 녹음 '+mm(E,1)[1].toFixed(2));
 });
