// R2035 복종 봉인구(u202) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 폭이 높이보다 넓은 자물쇠, 가운데가 빈 고리, 떠 있음, 공격 때 고리가 풀려 솟고 턱이 벌어졌다가 앞으로 덮침, 쓰러지면 등을 대고 누움.
require('../mob3d/lib.cjs')({round:'R2035',kind:'sealLock',name:'복종 봉인구',zone:'u202',glb:'assets/r2035/u202-obedience-seal-lock.glb',art:'assets/r1395/091-u202-obedience-seal-orb/',others:['기계화 망각거미','감옥 공명기사','가짜 자비 수집가','기계화 복종 봉인구'],eye:[8,18],rim:true,turn:40,H:[1.35,1.6],float:.02,flat:.7},
 ({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,0)>span(rest,1)*1.1,'넓적한 몸 '+span(rest,0).toFixed(2));ok(!rest.some(p=>p[1]>1.26&&p[1]<1.42&&Math.abs(p[0])<.32),'고리 가운데가 비어 있음');ok(rest.some(p=>p[1]>1.5&&Math.abs(p[0])<.3),'고리 윗대');
  const h=range('Attack',P=>mm(P,1)[1]);ok(h[8]>h[0]+.2,'고리가 풀려 솟음 '+h[8].toFixed(2));
  const z=range('Attack',P=>mm(P,2)[1]);ok(z[10]>z[8]+.45&&z[10]>=Math.max(...z)-.14,'닿는 순간 앞으로 덮침 '+z.map(v=>v.toFixed(2)).join());
  const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.03,'둥실거림');
 });
