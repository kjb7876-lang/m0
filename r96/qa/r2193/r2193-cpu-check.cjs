// R2193 합일 주파수 결정(cult02) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몸의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 옆에서 보면 초승달처럼 굽은 납작한 결정이라 앞뒤가 좌우보다 길고, 가장 앞은 낮은 부리 끝이다.
require('../mob3d/lib.cjs')({round:'R2193',kind:'unionCrystal',name:'합일 주파수 결정',zone:'cult02',glb:'assets/r2193/c102-e2-union-frequency-crystal.glb',art:'assets/r1392/06-union-frequency-crystal/',others:['본능 추출 결정','신경 케이블 포식체','과열 시냅스 점액체'],rim:true,eye:[8,18],turn:28,H:[1.55,1.95],float:.05},
 require('../mob3d/flo.cjs')({up:.12,bob:.04,tail:.01,reach:.35,quick:.3,lie:1.1},({M,dur,rest,range,mm,span,ok})=>{
  ok(span(rest,2)>span(rest,0)*1.4,'옆으로 납작한 초승달 '+span(rest,2).toFixed(2)+'/'+span(rest,0).toFixed(2));
  const z=mm(rest,2)[1],tip=rest.filter(p=>p[2]>z-.05),y=tip.reduce((s,p)=>s+p[1],0)/tip.length,h=mm(rest,1);ok(y<h[0]+(h[1]-h[0])*.62,'부리 끝이 몸 아래쪽 '+y.toFixed(2));
  const m=[...Array(21)].map((_,i)=>M.pose('Attack',dur.Attack*i/20));ok(m.every(P=>mm(P,1)[0]>-.04),'찌를 때도 바닥 위');
 }));
