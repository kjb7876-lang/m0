// R2196 생체기계 악몽(cult05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  이 몹만의 모습: 오른쪽(-X)에는 팔 대신 무릎까지 늘어진 신경선 다발, 왼쪽은 갑옷 팔. 공격은 왼주먹을 어깨 높이로 곧게 지르고 신경선은 뒤로 날린다.
require('../mob3d/lib.cjs')({round:'R2196',kind:'biomechNightmare',name:'생체기계 악몽',zone:'cult05',glb:'assets/r2196/c105-e2-biomech-nightmare.glb',art:'assets/r1392/16-biomech-nightmare/',others:['본능 추출 결정','ID 배양 점액체','시간핵의 기계 악몽'],rim:true,eye:[8,18],turn:28,H:[1.45,1.8]},
 require('../mob3d/hum.cjs')({reach:.35,quick:.3},({M,dur,rest,range,mm,span,ok})=>{
  const low=s=>rest.filter(p=>p[0]*s>.24&&p[1]<.62).length;ok(low(-1)>low(1)+150,'오른쪽에만 늘어진 신경선 '+low(-1)+'/'+low(1));
  const A=M.pose('Attack',.5*dur.Attack),[b,z]=mm(A,2),tip=A.filter(p=>p[2]>z-.10),y=tip.reduce((s,p)=>s+p[1],0)/tip.length;ok(y>.85&&y<1.55,'주먹이 가슴 높이 '+y.toFixed(2));
  ok(b<mm(rest,2)[0]-.3,'신경선이 뒤로 날림 '+b.toFixed(2));
 }));
