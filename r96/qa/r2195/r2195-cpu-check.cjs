// R2195 ID 배양 점액체(cult05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 기어다니는 더미의 모습은 ../mob3d/slug.cjs.
//  이 몹만의 모습: 등 쪽에 두른 배양조가 살보다 높음, 공격 때 앞쪽 살이 배양조를 두고 길게 뻗음, 죽으면 유리가 넘어진다.
require('../mob3d/lib.cjs')({round:'R2195',kind:'cultureSlime',name:'ID 배양 점액체',zone:'cult05',glb:'assets/r2195/c105-e1-id-culture-slime.glb',art:'assets/r1392/15-id-culture-slime/',old:['r1322:slimeCulture'],others:['과열 시냅스 점액체','생체기계 악몽','본능 추출 결정'],rim:true,eye:[8,18],turn:28,H:[.85,1.2],tri:[8000,30000]},
 require('../mob3d/slug.cjs')({reach:.4,back:.05,step:.08},({M,dur,rest,range,mm,span,ok})=>{
  const T=mm(rest,1)[1],hi=rest.map((p,i)=>i).filter(i=>rest[i][1]>T*.72),z=hi.reduce((s,i)=>s+rest[i][2],0)/hi.length;ok(z<-.2,'높은 유리는 등 쪽 '+z.toFixed(2));
  const C=M.pose('Attack',.5*dur.Attack),mv=hi.reduce((s,i)=>s+C[i][2]-rest[i][2],0)/hi.length,F=mm(C,2)[1]-mm(rest,2)[1];ok(F>mv+.25,'살만 뻗고 배양조는 뒤에 남음 '+F.toFixed(2)+' '+mv.toFixed(2));
  const tip=C.filter(p=>p[2]>mm(C,2)[1]-.12),y=tip.reduce((s,p)=>s+p[1],0)/tip.length;ok(y>.2&&y<.6,'뻗은 살은 몸통 높이 '+y.toFixed(2));
  const E=M.pose('Death',dur.Death*.99),t=hi.reduce((s,i)=>s+E[i][1],0)/hi.length,b=hi.reduce((s,i)=>s+rest[i][1],0)/hi.length;ok(t<b*.65,'유리가 넘어짐 '+t.toFixed(2)+'/'+b.toFixed(2));
 }));
