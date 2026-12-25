// R2005 긴 뱀의 그림자(ep1b03) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 앞뒤로 긴 S 자 몸이 늘 땅에 닿아 있음, 목을 뒤로 말았다가 닿는 순간 바닥을 훑듯 낮고 길게 뻗음, 입은 닿는 순간 벌어짐, 쓰러지면 바닥에 길게 눕는다.
require('../mob3d/lib.cjs')({round:'R2005',kind:'serpentUmbra',name:'긴 뱀의 그림자',zone:'ep1b03',glb:'assets/r2005/ep1b03-long-snake-shadow.glb',art:'assets/r1395/063-ep1b03-long-snake-shadow/',old:['r1330:serpentShadow'],oldGlb:'assets/r1330/sw-sin7-02-long-serpent-shadow.glb',others:['질투로 얼룩진 망령','추녀의 한탄'],eye:[8,18],turn:25,rim:{width:.014,opacity:.32},H:[1.05,1.3],reach:[1.1,1.4],hitY:[.45,1.1]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.9&&span(rest,2)<2.5,'앞뒤 '+span(rest,2).toFixed(2));ok(span(rest,0)>.6,'S 자로 굽이침 '+span(rest,0).toFixed(2));
  const nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.08);ok(k>=9&&k<=11,'머리가 가장 앞에 있는 닿는 순간 '+k/20);ok(m-Math.min(...nose.slice(0,9))>.55,'움츠린 자리에서 앞으로 뻗음 '+(m-Math.min(...nose.slice(0,9))).toFixed(2));ok(nose[0]-Math.min(...nose.slice(0,9))>.25,'먼저 목을 뒤로 맒 '+(nose[0]-Math.min(...nose.slice(0,9))).toFixed(2));
  const top=range('Attack',P=>mm(P,1,p=>p[2]>.4)[1]);ok(top[10]<top[0]-.25,'닿는 순간 몸을 낮춤 '+(top[0]-top[10]).toFixed(2));
  const w=range('Walk',P=>mm(P,0)[0]);ok(Math.max(...w)-Math.min(...w)>.06,'걸을 때 몸이 좌우로 굽이침 '+(Math.max(...w)-Math.min(...w)).toFixed(2));
  const E=M.pose('Death',dur.Death*.99);ok(span(E,1)<.45,'바닥에 길게 누움 '+span(E,1).toFixed(2));
 });
