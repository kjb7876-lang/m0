// R2197 본능 추출 결정(cult05) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몸의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 앞으로 숙인 부리(앞 끝이 낮음), 위로 선 가시 왕관, 닿기 전에 바늘을 세웠다가 찌르며 내린다.
require('../mob3d/lib.cjs')({round:'R2197',kind:'instinctCrystal',name:'본능 추출 결정',zone:'cult05',glb:'assets/r2197/c105-e3-instinct-extraction-crystal.glb',art:'assets/r1392/17-instinct-extraction-crystal/',old:['r1317:crystal'],others:['합일 주파수 결정','생체기계 악몽','ID 배양 점액체'],rim:true,eye:[8,18],turn:28,H:[1.4,1.8],float:.04},
 require('../mob3d/flo.cjs')({up:.12,bob:.04,tail:.01,reach:.35,quick:.3,lie:1.1,drop:.72},({M,dur,rest,range,mm,span,ok})=>{
  const z=mm(rest,2)[1],tip=rest.filter(p=>p[2]>z-.05),y=tip.reduce((s,p)=>s+p[1],0)/tip.length;ok(y<.5,'부리 끝이 낮게 숙음 '+y.toFixed(2));
  const top=rest.filter(p=>p[1]>1.35);ok(top.length>150&&span(top,0)>.4,'가시 왕관 '+top.length+' '+span(top,0).toFixed(2));
  const C=M.pose('Attack',.5*dur.Attack),cz=mm(C,2)[1],ct=C.filter(p=>p[2]>cz-.05),cy=ct.reduce((s,p)=>s+p[1],0)/ct.length;ok(cy>y+.15,'찌를 때 부리가 들려 몸을 겨눔 '+cy.toFixed(2));
 }));
