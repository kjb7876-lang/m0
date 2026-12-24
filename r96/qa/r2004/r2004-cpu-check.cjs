// R2004 질투로 얼룩진 망령(ep1b03) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 땅에서 떠 있는 길쭉한 비늘 껍데기, 머리가 앞으로 나오고 꼬리가 뒤로 빠진 비스듬한 등줄기, 닿는 순간 가슴의 칼날 잎이 앞으로 뻗음, 쉴 때는 접혀 있음.
require('../mob3d/lib.cjs')({round:'R2004',kind:'envyHusk',name:'질투로 얼룩진 망령',zone:'ep1b03',glb:'assets/r2004/ep1b03-envy-wraith.glb',art:'assets/r1395/064-ep1b03-envy-wraith/',old:['r1316:envy','r1343:jealousyWraith'],oldGlb:'assets/r1316/mob-jealousy-wraith-3d.glb',others:['긴 뱀의 그림자','추녀의 한탄','이름 없던 공포'],eye:[8,18],turn:25,H:[1.6,1.95],reach:[.95,1.25],hitY:[.7,1.6],float:.03},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>.45&&span(rest,0)<.8,'길쭉한 몸, 너비 '+span(rest,0).toFixed(2));
  const hd=mm(rest,2,p=>p[1]>1.35),tl=mm(rest,2,p=>p[1]<.45);ok(hd[1]>tl[1]+.35,'머리가 꼬리보다 앞에 있음 '+(hd[1]-tl[1]).toFixed(2));
  const nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.06);ok(k>=9&&k<=11,'칼날이 가장 멀리 뻗는 닿는 순간 '+k/20);ok(m>nose[0]+.45,'앞으로 뻗음 '+(m-nose[0]).toFixed(2));
  ok(nose[0]-Math.min(...nose.slice(0,9))>.10,'먼저 움츠림 '+(nose[0]-Math.min(...nose.slice(0,9))).toFixed(2));ok(nose[20]<nose[0]+.12,'다 치면 칼날을 접음');
  const lo=range('Walk',P=>mm(P,1)[0]);ok(Math.min(...lo)>-.02,'땅을 끌지 않고 떠다님 '+Math.min(...lo).toFixed(2));
 });
