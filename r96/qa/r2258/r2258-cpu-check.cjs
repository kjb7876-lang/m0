// R2258 SUPER EGO 절개결정(cult03) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 떠다니는 몹의 모습은 ../mob3d/flo.cjs.
//  이 몹만의 모습: 뒤쪽의 큰 뼈 날개판과 앞쪽 깃 칼날 다발 사이의 어두운 골, 아래로 가늘어지는 꼬리, 칼날 다발만 앞으로 부채처럼 펴서 찌르기.
require('../mob3d/lib.cjs')({round:'R2258',kind:'incisionCrystal',name:'SUPER EGO 절개결정',zone:'cult03',glb:'assets/mob3d/r2789-cult03-superego-incision-crystal.glb',art:'assets/r1392/10-superego-incision-crystal/',old:['r1322:superEgo'],oldGlb:'assets/r1322/mob-super-ego-incision-crystal-3d.glb',others:['SUPER EGO 판결인장','아마겟돈 계산결정'],eye:[8,18],turn:25,H:[1.6,1.95],float:.03},
 require('../mob3d/flo.cjs')({up:.05,reach:.8,quick:.5,tail:.02,lie:1.2},({rest,range,mm,span,ok})=>{
  ok(span(rest,2)>.55,'앞뒤로 넓은 판 '+span(rest,2).toFixed(2));const t=rest.filter(p=>p[1]<.4);ok(span(t,0)<.2,'가늘어지는 꼬리 '+span(t,0).toFixed(2));
  const back=P=>P.filter((p,i)=>rest[i][2]<-.2&&rest[i][1]>1.1),z=range('Attack',P=>mm(back(P),2)[1]),f=range('Attack',P=>mm(P,2)[1]);ok(f[10]-z[10]>1.0,'몸은 뒤에 두고 칼날만 앞으로 '+(f[10]-z[10]).toFixed(2));
  const h=range('Attack',P=>{const m=mm(P,2)[1];return span(P.filter(p=>p[2]>m-.45),1);});ok(h[10]>.3,'부채처럼 벌어진 칼날 '+h[10].toFixed(2));
 }));
