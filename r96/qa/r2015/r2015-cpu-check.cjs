// R2015 모든 면이 뒷면인 동전(ep1b06) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 허공에 뜬 두툼하고 둥근 판, 앞으로 비스듬히 기울어 빙 도는 흔들림, 때리기 전에 한 바퀴 뒤집혀 솟았다가 위 테두리로 내리찍기, 쓰러지면 흔들리다 납작해짐.
require('../mob3d/lib.cjs')({round:'R2015',kind:'allBacksCoin',name:'모든 면이 뒷면인 동전',zone:'ep1b06',glb:'assets/mob3d/r2787-ep1b06-all-backs-coin.glb',art:'assets/r1395/074-ep1b06-all-backs-coin/',old:['r1330:backCoin'],oldGlb:'assets/r1330/sw-sin7-12-everysideisthebackcoin.glb',others:['칼날이 된 지폐','박제된 여우의 악마'],eye:[8,18],turn:45,H:[1.4,1.75],float:.12,reach:[1.0,1.3],hitY:[.9,1.3]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>1.3&&span(rest,0)<1.65,'둥근 판의 너비 '+span(rest,0).toFixed(2));ok(Math.abs(span(rest,0)-span(rest,1))<.12,'위아래와 너비가 같은 원 '+span(rest,1).toFixed(2));
  // 기울기: 맨 위 테두리와 맨 아래 테두리의 앞뒤 차이
  const lean=P=>{const y=mm(P,1),t=P.filter(p=>p[1]>y[1]-.05),b=P.filter(p=>p[1]<y[0]+.05),a=q=>q.reduce((s,p)=>s+p[2],0)/q.length;return a(t)-a(b);};
  const id=range('Idle',lean);ok(id[0]>.15,'앞으로 기울어 떠 있음 '+id[0].toFixed(2));ok(Math.max(...id)-Math.min(...id)>.10,'쓰러질 듯 빙 도는 흔들림 '+(Math.max(...id)-Math.min(...id)).toFixed(2));
  const thin=range('Attack',P=>span(P,1),40),up=range('Attack',P=>(mm(P,1)[0]+mm(P,1)[1])/2,40);ok(Math.min(...thin.slice(3,15))<.75,'때리기 전에 한 바퀴 뒤집힘(눕는 순간) '+Math.min(...thin.slice(3,15)).toFixed(2));ok(Math.max(...up.slice(8,18))>up[0]+.15,'뒤집히며 솟아오름 '+(Math.max(...up.slice(8,18))-up[0]).toFixed(2));ok(up[22]<up[16]-.25,'위에서 아래로 내리찍음 '+(up[16]-up[22]).toFixed(2));
  const d=range('Death',P=>span(P,1),30);ok(d[29]<.32,'바닥에 납작해짐 '+d[29].toFixed(2));ok(Math.max(...d.slice(10,18))>d[29]+.15,'납작해지기 전에 빙 돌며 흔들림');
 });
