// R2012 공중을 가르는 립스틱 탄환(ep1b05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 허공에 뜬 길쭉한 둥근 통, 뒤로 물러나며 총구가 벌어짐, 닿는 순간 꽃잎이 활짝 펴지고 립스틱이 앞으로 길어짐, 쓰러지면 바닥에 떨어져 튐.
require('../mob3d/lib.cjs')({round:'R2012',kind:'lipstickSlug',name:'공중을 가르는 립스틱 탄환',zone:'ep1b05',glb:'assets/r2012/ep1b05-lipstick-bullet.glb',art:'assets/r1395/071-ep1b05-lipstick-bullet/',old:['r1330:lipstickBullet'],oldGlb:'assets/r1330/sw-sin7-08-lipstickbullet.glb',others:['붉은 하이힐 칼날','얼굴 없는 남자의 박수'],eye:[8,18],turn:25,H:[.58,.75],float:.30,reach:[1.0,1.35],hitY:[.55,1.0]},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>1.45&&span(rest,2)<1.8,'앞뒤로 긴 통 '+span(rest,2).toFixed(2));ok(span(rest,0)>.55&&span(rest,0)<.72,'너비 '+span(rest,0).toFixed(2));
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.06,'허공에서 둥실거림 '+(Math.max(...y)-Math.min(...y)).toFixed(2));
  const w=range('Attack',P=>span(P,1,p=>p[2]>.35));ok(w[10]>w[0]+.35,'닿는 순간 꽃잎이 활짝 벌어짐 '+w[0].toFixed(2)+'→'+w[10].toFixed(2));ok(w[20]<w[0]+.08,'다 쏘면 꽃잎을 접음');
  const nose=range('Attack',P=>mm(P,2)[1]),m=Math.max(...nose),k=nose.findIndex(v=>v>m-.06);ok(k>=9&&k<=11,'립스틱이 가장 멀리 나간 닿는 순간 '+k/20);ok(m-Math.min(...nose.slice(0,9))>.45,'뒤로 물러났다가 튀어 나감 '+(m-Math.min(...nose.slice(0,9))).toFixed(2));
  const d=range('Death',P=>mm(P,1)[0],30),i=d.findIndex(v=>v<.03);ok(i>3&&Math.max(...d.slice(i))>.06,'바닥에 떨어져 한 번 튐 '+Math.max(...d.slice(i)).toFixed(2));
 });
